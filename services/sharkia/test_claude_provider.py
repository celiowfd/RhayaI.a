"""Claude provider tests: the real SDK against a local fake server, never the network."""

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import anthropic
import pytest
from fastapi.testclient import TestClient

from services.sharkia.app import create_sharkia_app, orchestrate
from services.sharkia.claude_provider import ClaudeProvider
from services.sharkia.gateway import MockCarchaProvider, ModelGateway

REPLY = {"status": 200, "stop_reason": "end_turn", "text": "Plano em três passos."}


@pytest.fixture
def server():
    state = {**REPLY, "requests": []}

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers["content-length"])))
            state["requests"].append({"body": body, "beta": self.headers.get("anthropic-beta")})
            if state["status"] == 200:
                payload = {
                    "id": "msg_1",
                    "type": "message",
                    "role": "assistant",
                    "model": body["model"],
                    "content": [{"type": "text", "text": state["text"]}],
                    "stop_reason": state["stop_reason"],
                    "stop_sequence": None,
                    "usage": {"input_tokens": 100, "output_tokens": 50},
                }
            else:
                payload = {"type": "error", "error": {"type": "api_error", "message": "boom"}}
            raw = json.dumps(payload).encode()
            self.send_response(state["status"])
            self.send_header("content-type", "application/json")
            self.send_header("content-length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def log_message(self, *args):
            pass

    httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    state["url"] = f"http://127.0.0.1:{httpd.server_address[1]}"
    yield state
    httpd.shutdown()


def provider_for(server, **options):
    client = anthropic.Anthropic(api_key="test-key", base_url=server["url"])
    return ClaudeProvider(fallback=MockCarchaProvider(), client=client, **options)


def test_sends_a_bounded_request_and_accounts_cost(server):
    provider = provider_for(server, max_tokens=500)
    result = provider.generate(message="Organizar backlog", request_id="r1")

    assert result["status"] == "llm"
    assert result["message"] == "Plano em três passos."
    assert result["cost_usd"] == pytest.approx((100 * 4 + 50 * 20) / 1_000_000)
    assert provider.spent_usd == pytest.approx(result["cost_usd"])
    sent = server["requests"][0]
    assert sent["body"]["model"] == "claude-opus-5-6"
    assert sent["body"]["max_tokens"] == 500
    assert sent["body"]["fallbacks"] == "default"
    assert "server-side-fallback-2026-07-01" in sent["beta"]


def test_budget_blocks_the_call_before_it_is_made(server):
    result = provider_for(server, budget_usd=0.0001).generate(message="x", request_id="r2")
    assert result["status"] == "mock"
    assert result["fallback_reason"] == "budget_exceeded"
    assert server["requests"] == []


@pytest.mark.parametrize(
    ("change", "reason"),
    [({"status": 500}, "api_error_500"), ({"stop_reason": "refusal"}, "refusal"), ({"text": ""}, "empty_response")],
)
def test_falls_back_to_the_labelled_mock_without_retrying(server, change, reason):
    server.update(change)
    result = provider_for(server).generate(message="x", request_id="r3")
    assert result["status"] == "mock"
    assert result["fallback_reason"] == reason
    assert len(server["requests"]) == 1


def test_nothing_is_sent_before_approval(server):
    gateway = ModelGateway(provider_for(server))
    payload = {"request_id": "r4", "subject": "u", "capability": "assist:mock", "message": "x"}

    status, body = orchestrate(payload, gateway=gateway)
    assert (status, body["status"]) == (200, "WAITING_APPROVAL")
    assert server["requests"] == []

    status, body = orchestrate({**payload, "approved": True}, gateway=gateway)
    assert body["status"] == "COMPLETED"
    assert len(server["requests"]) == 1

    # A string is not an approval.
    assert orchestrate({**payload, "approved": "yes"}, gateway=gateway)[0] == 400


def test_external_provider_requires_the_internal_token(server):
    gateway = ModelGateway(provider_for(server))
    with pytest.raises(RuntimeError):
        create_sharkia_app(internal_token="", gateway=gateway)
    assert TestClient(create_sharkia_app(internal_token="s", gateway=gateway)).get("/health").status_code == 200
