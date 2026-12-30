"""SHARKIA CORE FastAPI orchestrator service (M2 local)."""

import hmac
import os
import re
import socket
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator
import uvicorn

from services.sharkia.gateway import ModelGateway, create_model_gateway

MAX_BODY_BYTES = 256 * 1024
MAX_ID_LENGTH = 128
MAX_MESSAGE_LENGTH = 10000
ALLOWED_CAPABILITIES = frozenset({"assist:mock"})
SAFE_CORRELATION_RE = re.compile(r"^[a-zA-Z0-9._:-]{1,128}$")


class OrchestrateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    request_id: str = Field(min_length=1, max_length=MAX_ID_LENGTH)
    subject: str = Field(min_length=1, max_length=MAX_ID_LENGTH)
    workspace: str = Field(default="local", min_length=1, max_length=MAX_ID_LENGTH)
    capability: str = Field(min_length=1, max_length=MAX_ID_LENGTH)
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)
    context: dict[str, Any] | None = None
    approved: StrictBool = False

    @field_validator("message")
    @classmethod
    def message_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("message_blank")
        return value


def _sanitize_correlation_id(value: str | None) -> str:
    if isinstance(value, str) and SAFE_CORRELATION_RE.match(value):
        return value
    return "sharkia-local"


def _check_internal_token(provided: str | None, expected_token: str | None) -> bool:
    if not expected_token:
        return True
    if not isinstance(provided, str) or not provided:
        return False
    return hmac.compare_digest(expected_token.encode("utf-8"), provided.encode("utf-8"))


def _requires_approval(gateway: ModelGateway) -> bool:
    return gateway.external or os.getenv("RHAYA_APPROVAL_POLICY") == "always"


def orchestrate(
    payload: dict[str, Any],
    correlation_id: str = "sharkia-local",
    gateway: ModelGateway | None = None,
) -> tuple[int, dict[str, Any]]:
    """Validate payload, enforce SHARKIA capability policy, and execute via ModelGateway."""
    corr = _sanitize_correlation_id(correlation_id)
    try:
        parsed = OrchestrateRequest.model_validate(payload)
    except Exception:
        return 400, {"error": "invalid_request", "correlation_id": corr}

    if parsed.capability not in ALLOWED_CAPABILITIES:
        return 403, {"error": "capability_denied", "correlation_id": corr}

    active_gateway = gateway or create_model_gateway()
    # Policy: a message only leaves the machine after its owner approved that request.
    if not parsed.approved and _requires_approval(active_gateway):
        return 200, {
            "task_id": parsed.request_id,
            "status": "WAITING_APPROVAL",
            "orchestrator": "SHARKIA",
            "agent": "CARCHA",
            "requires_approval": True,
            "message": (
                "Sua mensagem será enviada a um modelo externo (Anthropic) e pode gerar custo. Confirmar?"
                if active_gateway.external
                else "Confirme para executar esta solicitação."
            ),
            "result": {},
            "correlation_id": corr,
        }
    result = active_gateway.generate(message=parsed.message, request_id=parsed.request_id)
    return 200, {
        "task_id": parsed.request_id,
        "status": "COMPLETED",
        "orchestrator": "SHARKIA",
        "agent": "CARCHA",
        "result": result,
        "correlation_id": corr,
    }


def _json_with_headers(status_code: int, payload: dict[str, Any], corr: str) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content=payload,
        headers={
            "cache-control": "no-store",
            "x-content-type-options": "nosniff",
            "x-correlation-id": corr,
        },
    )


def create_sharkia_app(
    internal_token: str | None = None,
    gateway: ModelGateway | None = None,
) -> FastAPI:
    """Create a FastAPI SHARKIA instance with strict request, auth, and policy boundaries."""
    expected_token = os.getenv("SHARKIA_INTERNAL_TOKEN") if internal_token is None else internal_token
    active_gateway = gateway or create_model_gateway()
    if active_gateway.external and not expected_token:
        # Without it any local process could claim approval and spend money.
        raise RuntimeError("SHARKIA_INTERNAL_TOKEN is required for an external model provider")
    service = FastAPI(title="SHARKIA CORE", version="0.2.0", docs_url=None, redoc_url=None)

    @service.exception_handler(RequestValidationError)
    async def validation_error_handler(request: Request, _exc: RequestValidationError):
        corr = _sanitize_correlation_id(request.headers.get("x-correlation-id"))
        return _json_with_headers(400, {"error": "invalid_request", "correlation_id": corr}, corr)

    @service.middleware("http")
    async def security_and_size_middleware(request: Request, call_next):
        corr = _sanitize_correlation_id(request.headers.get("x-correlation-id"))
        if request.url.path == "/internal/orchestrate" and request.method == "POST":
            if not _check_internal_token(request.headers.get("x-sharkia-internal-token"), expected_token):
                return _json_with_headers(401, {"error": "unauthorized", "correlation_id": corr}, corr)

            content_type = request.headers.get("content-type", "")
            if not content_type.startswith("application/json"):
                return _json_with_headers(415, {"error": "content_type_required", "correlation_id": corr}, corr)

            raw = await request.body()
            if len(raw) > MAX_BODY_BYTES:
                return _json_with_headers(413, {"error": "payload_too_large", "correlation_id": corr}, corr)

        response = await call_next(request)
        response.headers.setdefault("cache-control", "no-store")
        response.headers.setdefault("x-content-type-options", "nosniff")
        response.headers.setdefault("x-correlation-id", corr)
        return response

    @service.get("/health")
    def health() -> dict[str, str]:
        return {"service": "sharkia", "status": "ok", "framework": "fastapi"}

    @service.post("/internal/orchestrate")
    def internal_orchestrate(payload: OrchestrateRequest, request: Request):
        corr = _sanitize_correlation_id(request.headers.get("x-correlation-id"))
        status_code, body = orchestrate(payload.model_dump(), correlation_id=corr, gateway=active_gateway)
        return _json_with_headers(status_code, body, corr)

    return service


app = create_sharkia_app()


def main() -> None:
    host = "127.0.0.1"
    port = int(os.getenv("PORT", "8788"))
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind((host, port))
    sock.listen(128)
    actual_port = sock.getsockname()[1]
    print(f"SHARKIA_LISTENING=http://{host}:{actual_port}", flush=True)
    config = uvicorn.Config(app, host=host, port=actual_port, log_level="warning")
    uvicorn.Server(config).run(sockets=[sock])


if __name__ == "__main__":
    main()
