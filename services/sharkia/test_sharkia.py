from fastapi.testclient import TestClient

from services.sharkia.app import create_sharkia_app, orchestrate
from services.sharkia.gateway import create_model_gateway


def test_orchestrate_unit_carcha_mock():
    status, body = orchestrate(
        {
            "request_id": "req-1",
            "message": "Organizar backlog",
            "subject": "local-user",
            "capability": "assist:mock",
        },
        correlation_id="corr-1",
    )
    assert status == 200
    assert body["orchestrator"] == "SHARKIA"
    assert body["agent"] == "CARCHA"
    assert body["status"] == "COMPLETED"
    assert body["correlation_id"] == "corr-1"
    assert body["result"]["status"] == "mock"
    assert body["result"]["provider"] == "mock-carcha"


def test_orchestrate_denies_forbidden_capability():
    status, body = orchestrate(
        {
            "request_id": "req-2",
            "message": "executar shell",
            "subject": "local-user",
            "capability": "shell:execute",
        },
        correlation_id="corr-2",
    )
    assert status == 403
    assert body["error"] == "capability_denied"


def test_fastapi_health_and_internal_auth_and_validation():
    app = create_sharkia_app(internal_token="secret-xyz")
    client = TestClient(app)

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["service"] == "sharkia"
    assert health.json()["framework"] == "fastapi"

    unauth = client.post("/internal/orchestrate", json={})
    assert unauth.status_code == 401
    assert unauth.json()["error"] == "unauthorized"

    wrong_ct = client.post(
        "/internal/orchestrate",
        content="plain",
        headers={"content-type": "text/plain", "x-sharkia-internal-token": "secret-xyz"},
    )
    assert wrong_ct.status_code == 415

    invalid = client.post(
        "/internal/orchestrate",
        json={"request_id": "", "subject": "u1", "capability": "assist:mock", "message": "   "},
        headers={"x-sharkia-internal-token": "secret-xyz", "x-correlation-id": "corr-bad"},
    )
    assert invalid.status_code == 400
    assert invalid.json()["error"] == "invalid_request"
    assert invalid.headers.get("x-correlation-id") == "corr-bad"

    too_big = client.post(
        "/internal/orchestrate",
        content=("x" * (256 * 1024 + 10)),
        headers={"content-type": "application/json", "x-sharkia-internal-token": "secret-xyz"},
    )
    assert too_big.status_code == 413

    ok = client.post(
        "/internal/orchestrate",
        json={
            "request_id": "py-http-1",
            "subject": "local-user",
            "capability": "assist:mock",
            "message": "Planejar dia",
        },
        headers={"x-sharkia-internal-token": "secret-xyz", "x-correlation-id": "corr-http"},
    )
    assert ok.status_code == 200
    data = ok.json()
    assert data["agent"] == "CARCHA"
    assert ok.headers.get("x-correlation-id") == "corr-http"


def test_model_gateway_enforces_budget_and_opt_in_external():
    gateway = create_model_gateway()
    res = gateway.generate(message="Resumir plano", request_id="gw-1")
    assert res["provider"] == "mock-carcha"
    assert "Resumir plano" in res["message"]

    try:
        create_model_gateway(provider_name="external-unset")
        raised = False
    except ValueError as exc:
        raised = "gateway_not_configured" in str(exc)
    assert raised is True
