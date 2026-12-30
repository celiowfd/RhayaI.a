"""Model Gateway boundary for SHARKIA CORE (M2)."""

from dataclasses import dataclass
import os
from typing import Any, Protocol


class ModelProvider(Protocol):
    name: str
    external: bool  # True when the message leaves this machine.

    def generate(self, *, message: str, request_id: str) -> dict[str, Any]: ...


@dataclass(frozen=True)
class GatewayLimits:
    max_preview_chars: int = 240
    timeout_seconds: float = 10.0


class MockCarchaProvider:
    """Deterministic local mock provider representing CARCHA without external LLM calls."""

    name = "mock-carcha"
    external = False

    def __init__(self, limits: GatewayLimits | None = None):
        self.limits = limits or GatewayLimits()

    def generate(self, *, message: str, request_id: str) -> dict[str, str]:
        cleaned = " ".join(message.strip().split())
        cap = self.limits.max_preview_chars
        preview = cleaned[:cap] + ("..." if len(cleaned) > cap else "")
        return {
            "status": "mock",
            "provider": self.name,
            "agent": "CARCHA",
            "mode": "carcha-mock",
            "message": f"[CARCHA mock] Solicitacao recebida para planejamento: {preview}",
            "request_id": request_id,
        }


class ModelGateway:
    """Routes SHARKIA generation through an approved, bounded provider adapter."""

    def __init__(self, provider: ModelProvider):
        self.provider = provider

    @property
    def external(self) -> bool:
        return self.provider.external

    def generate(self, *, message: str, request_id: str) -> dict[str, Any]:
        return self.provider.generate(message=message, request_id=request_id)


def create_model_gateway(provider_name: str | None = None) -> ModelGateway:
    selected = (provider_name or os.getenv("RHAYA_LLM_PROVIDER") or "mock-carcha").strip()
    if selected == "mock-carcha":
        return ModelGateway(MockCarchaProvider())
    if selected == "claude":
        # Imported only when opted in, so the mock path never needs the SDK.
        from services.sharkia.claude_provider import ClaudeProvider

        return ModelGateway(ClaudeProvider(fallback=MockCarchaProvider()))
    raise ValueError(f"gateway_not_configured:{selected}")
