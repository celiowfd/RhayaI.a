"""SHARKIA CORE local orchestrator boundary (stdlib-only M0-M2 mock)."""

from http.server import BaseHTTPRequestHandler, HTTPServer
import hmac
import json
import os
import re

MAX_BODY_BYTES = 256 * 1024
MAX_ID_LENGTH = 128
MAX_MESSAGE_LENGTH = 10000
ALLOWED_CAPABILITIES = frozenset({"assist:mock"})
SAFE_CORRELATION_RE = re.compile(r"^[a-zA-Z0-9._:-]{1,128}$")


def _sanitize_correlation_id(value):
    if isinstance(value, str) and SAFE_CORRELATION_RE.match(value):
        return value
    return "sharkia-local"


def _valid_orchestrate_payload(payload):
    if not isinstance(payload, dict):
        return False
    req_id = payload.get("request_id")
    message = payload.get("message")
    subject = payload.get("subject")
    capability = payload.get("capability")
    context = payload.get("context")
    if not isinstance(req_id, str) or not (1 <= len(req_id) <= MAX_ID_LENGTH):
        return False
    if not isinstance(message, str) or not (1 <= len(message.strip()) <= MAX_MESSAGE_LENGTH):
        return False
    if not isinstance(subject, str) or not subject:
        return False
    if not isinstance(capability, str) or not capability:
        return False
    if context is not None and not isinstance(context, dict):
        return False
    return True


def _run_mock_carcha(message, request_id):
    cleaned = " ".join(message.strip().split())
    preview = cleaned[:240] + ("..." if len(cleaned) > 240 else "")
    return {
        "status": "mock",
        "agent": "CARCHA",
        "mode": "carcha-mock",
        "message": f"[CARCHA mock] Solicitacao recebida para planejamento: {preview}",
        "request_id": request_id,
    }


def orchestrate(payload, correlation_id="sharkia-local"):
    """Validate orchestration payload, enforce policy allowlist, and delegate to mock CARCHA."""
    corr = _sanitize_correlation_id(correlation_id)
    if not _valid_orchestrate_payload(payload):
        return 400, {"error": "invalid_request", "correlation_id": corr}

    capability = payload["capability"]
    if capability not in ALLOWED_CAPABILITIES:
        return 403, {"error": "capability_denied", "correlation_id": corr}

    result = _run_mock_carcha(payload["message"], payload["request_id"])
    return 200, {
        "task_id": payload["request_id"],
        "status": "COMPLETED",
        "orchestrator": "SHARKIA",
        "agent": "CARCHA",
        "result": result,
        "correlation_id": corr,
    }


def _check_internal_token(headers, expected_token):
    if not expected_token:
        return True
    provided = headers.get("x-sharkia-internal-token")
    if not isinstance(provided, str):
        return False
    return hmac.compare_digest(expected_token.encode("utf-8"), provided.encode("utf-8"))


def create_sharkia_server(host="127.0.0.1", port=None, internal_token=None):
    """Build a bounded local HTTP server for SHARKIA."""
    listen_port = int(os.getenv("PORT", "8788")) if port is None else int(port)
    expected = os.getenv("SHARKIA_INTERNAL_TOKEN") if internal_token is None else internal_token

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, format, *args):  # noqa: A002
            return

        def do_GET(self):
            if self.path == "/health":
                self._send(200, {"service": "sharkia", "status": "ok"})
            else:
                self._send(404, {"error": "not_found"})

        def do_POST(self):
            corr = _sanitize_correlation_id(self.headers.get("x-correlation-id"))
            if self.path != "/internal/orchestrate":
                self._send(404, {"error": "not_found", "correlation_id": corr}, corr)
                return

            if not _check_internal_token(self.headers, expected):
                self._send(401, {"error": "unauthorized", "correlation_id": corr}, corr)
                return

            content_type = str(self.headers.get("content-type", ""))
            if not content_type.startswith("application/json"):
                self._send(415, {"error": "content_type_required", "correlation_id": corr}, corr)
                return

            try:
                length = int(self.headers.get("content-length", "0"))
            except ValueError:
                self._send(400, {"error": "invalid_content_length", "correlation_id": corr}, corr)
                return

            if length < 0 or length > MAX_BODY_BYTES:
                self._send(413, {"error": "payload_too_large", "correlation_id": corr}, corr)
                return

            raw = self.rfile.read(length)
            try:
                payload = json.loads(raw.decode("utf-8") or "{}")
            except (UnicodeDecodeError, json.JSONDecodeError):
                self._send(400, {"error": "invalid_json", "correlation_id": corr}, corr)
                return

            status, body = orchestrate(payload, correlation_id=corr)
            self._send(status, body, corr)

        def _send(self, status, payload, correlation_id=None):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            if correlation_id:
                self.send_header("x-correlation-id", correlation_id)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    return HTTPServer((host, listen_port), Handler)


if __name__ == "__main__":
    server = create_sharkia_server()
    host, actual_port = server.server_address
    print(f"SHARKIA_LISTENING=http://{host}:{actual_port}", flush=True)
    server.serve_forever()
