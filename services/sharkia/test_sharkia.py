import json
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from services.sharkia.app import create_sharkia_server, orchestrate


class SharkiaOrchestrateTests(unittest.TestCase):
    def test_orchestrates_mock_carcha_for_valid_assist_request(self):
        status, body = orchestrate(
            {
                "request_id": "req-1",
                "message": "Organizar backlog",
                "subject": "local-user",
                "capability": "assist:mock",
            },
            correlation_id="corr-1",
        )
        self.assertEqual(status, 200)
        self.assertEqual(body["orchestrator"], "SHARKIA")
        self.assertEqual(body["agent"], "CARCHA")
        self.assertEqual(body["status"], "COMPLETED")
        self.assertEqual(body["correlation_id"], "corr-1")
        self.assertEqual(body["result"]["status"], "mock")

    def test_denies_forbidden_capability(self):
        status, body = orchestrate(
            {
                "request_id": "req-2",
                "message": "executar shell",
                "subject": "local-user",
                "capability": "shell:execute",
            },
            correlation_id="corr-2",
        )
        self.assertEqual(status, 403)
        self.assertEqual(body["error"], "capability_denied")

    def test_rejects_invalid_payload(self):
        status, body = orchestrate({"request_id": "", "message": ""}, correlation_id="corr-3")
        self.assertEqual(status, 400)
        self.assertEqual(body["error"], "invalid_request")


class SharkiaHttpTests(unittest.TestCase):
    def setUp(self):
        self.server = create_sharkia_server(host="127.0.0.1", port=0, internal_token="secret-xyz")
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.server.server_address[1]}"

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()

    def test_health_and_internal_auth(self):
        with urlopen(f"{self.base}/health") as res:
            self.assertEqual(res.status, 200)
            self.assertEqual(json.loads(res.read().decode("utf-8"))["service"], "sharkia")

        req_unauth = Request(
            f"{self.base}/internal/orchestrate",
            data=b"{}",
            headers={"content-type": "application/json"},
            method="POST",
        )
        with self.assertRaises(HTTPError) as ctx:
            urlopen(req_unauth)
        self.assertEqual(ctx.exception.code, 401)
        ctx.exception.close()

        req_ok = Request(
            f"{self.base}/internal/orchestrate",
            data=json.dumps(
                {
                    "request_id": "py-http-1",
                    "subject": "local-user",
                    "capability": "assist:mock",
                    "message": "Status",
                }
            ).encode("utf-8"),
            headers={
                "content-type": "application/json",
                "x-sharkia-internal-token": "secret-xyz",
                "x-correlation-id": "corr-http",
            },
            method="POST",
        )
        with urlopen(req_ok) as res:
            self.assertEqual(res.status, 200)
            data = json.loads(res.read().decode("utf-8"))
            self.assertEqual(data["agent"], "CARCHA")
            self.assertEqual(res.headers.get("x-correlation-id"), "corr-http")


if __name__ == "__main__":
    unittest.main()
