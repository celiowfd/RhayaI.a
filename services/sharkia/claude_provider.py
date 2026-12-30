"""Opt-in Claude provider for the Model Gateway.

Sends the user's message to Anthropic, so SHARKIA only calls it after an explicit
approval. Every call is bounded in time, output tokens and accumulated cost, and
falls back to the local mock (clearly labelled) when it cannot answer.
"""

import logging
import os
import threading
from typing import Any

import anthropic

logger = logging.getLogger("sharkia.claude")

DEFAULT_MODEL = "claude-opus-5-6"
# USD per million tokens (input, output). Cached 2026-12; check the pricing page before relying on it.
PRICES = {
    "claude-opus-5-6": (4.0, 20.0),
    "claude-opus-4-8": (5.0, 25.0),
    "claude-sonnet-5-6": (2.0, 10.0),
}
# Server-side refusal fallbacks may serve another model, so reservations assume the priciest one.
CEILING_PRICE = (max(p[0] for p in PRICES.values()), max(p[1] for p in PRICES.values()))
SYSTEM_PROMPT = (
    "Você é CARCHA, o agente de planejamento da assistente RHAYA. Responda em português do Brasil, "
    "de forma objetiva. Você não executa ações nem acessa sistemas: apenas planeja e orienta."
)


def _cost(model: str, input_tokens: int, output_tokens: int) -> float:
    price_in, price_out = PRICES.get(model, CEILING_PRICE)
    return (input_tokens * price_in + output_tokens * price_out) / 1_000_000


class ClaudeProvider:
    name = "claude"
    external = True

    def __init__(
        self,
        fallback: Any,
        client: anthropic.Anthropic | None = None,
        model: str | None = None,
        max_tokens: int | None = None,
        timeout_seconds: float | None = None,
        budget_usd: float | None = None,
    ):
        self.model = model or os.getenv("RHAYA_LLM_MODEL") or DEFAULT_MODEL
        if self.model not in PRICES:
            raise ValueError(f"unpriced_model:{self.model}")
        self.max_tokens = int(max_tokens or os.getenv("RHAYA_LLM_MAX_TOKENS") or 4000)
        timeout = float(timeout_seconds or os.getenv("RHAYA_LLM_TIMEOUT_SECONDS") or 60)
        raw_budget = budget_usd if budget_usd is not None else os.getenv("RHAYA_LLM_BUDGET_USD", "1.00")
        self.budget_usd = float(raw_budget)
        self.spent_usd = 0.0  # Per process: it restarts at zero with the service.
        self.fallback = fallback
        # No retries: the timeout stays a real upper bound and a request is never billed twice.
        self.client = (client or anthropic.Anthropic()).with_options(timeout=timeout, max_retries=0)
        self._lock = threading.Lock()

    def _reserve(self, message: str) -> float | None:
        # A token is at least one byte, so the byte length bounds the input token count.
        input_bound = len((SYSTEM_PROMPT + message).encode("utf-8")) + 100
        price_in, price_out = CEILING_PRICE
        worst = (input_bound * price_in + self.max_tokens * price_out) / 1_000_000
        with self._lock:
            if self.spent_usd + worst > self.budget_usd:
                return None
            self.spent_usd += worst
        return worst

    def _settle(self, reserved: float, actual: float) -> None:
        with self._lock:
            self.spent_usd += actual - reserved

    def _degrade(self, reason: str, message: str, request_id: str) -> dict[str, Any]:
        logger.warning("claude fallback request_id=%s reason=%s", request_id, reason)
        result = self.fallback.generate(message=message, request_id=request_id)
        return {**result, "fallback_reason": reason}

    def generate(self, *, message: str, request_id: str) -> dict[str, Any]:
        reserved = self._reserve(message)
        if reserved is None:
            return self._degrade("budget_exceeded", message, request_id)
        try:
            response = self.client.beta.messages.create(
                model=self.model,
                max_tokens=self.max_tokens,
                system=SYSTEM_PROMPT,
                output_config={"effort": "medium"},
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
                messages=[{"role": "user", "content": message}],
            )
        except anthropic.APITimeoutError:
            return self._degrade("timeout", message, request_id)  # May still be billed: keep the reservation.
        except anthropic.APIConnectionError:
            self._settle(reserved, 0.0)
            return self._degrade("unreachable", message, request_id)
        except anthropic.APIStatusError as error:
            if error.status_code < 500:
                self._settle(reserved, 0.0)
            return self._degrade(f"api_error_{error.status_code}", message, request_id)
        except anthropic.AnthropicError:
            self._settle(reserved, 0.0)
            return self._degrade("client_error", message, request_id)

        usage = response.usage
        input_tokens = (
            usage.input_tokens
            + (usage.cache_creation_input_tokens or 0)
            + (usage.cache_read_input_tokens or 0)
        )
        cost = _cost(response.model, input_tokens, usage.output_tokens)
        self._settle(reserved, cost)
        logger.info(
            "claude request_id=%s model=%s input_tokens=%s output_tokens=%s cost_usd=%.6f",
            request_id, response.model, input_tokens, usage.output_tokens, cost,
        )

        if response.stop_reason == "refusal":
            return self._degrade("refusal", message, request_id)
        text = "".join(block.text for block in response.content if block.type == "text").strip()
        if not text:
            return self._degrade("empty_response", message, request_id)
        return {
            "status": "llm",
            "provider": self.name,
            "model": response.model,
            "agent": "CARCHA",
            "message": text,
            "truncated": response.stop_reason == "max_tokens",
            "cost_usd": round(cost, 6),
            "request_id": request_id,
        }
