# ADR-003 — Provedor externo de modelo (Claude)

**Estado:** `PROPOSED` (aguarda validação humana) | **Data:** 2026-12-30

## Decisão

O `ModelGateway` ganha um adaptador opcional para a API da Anthropic. O padrão continua sendo o mock.

- Opt-in por `RHAYA_LLM_PROVIDER=claude`; exige `SHARKIA_INTERNAL_TOKEN`.
- Cada mensagem só sai da máquina após aprovação do dono (`WAITING_APPROVAL`, validade de 5 minutos).
- Limites: `max_tokens` (4000), timeout (60 s, sem retentativas) e orçamento por processo (US$ 1,00).
- Falha, recusa ou orçamento esgotado devolvem o mock, com `fallback_reason` visível.
- `context` não é enviado ao modelo.

## Limitações

- O orçamento é zerado a cada reinício e não substitui o limite de gasto no console do provedor.
- Os preços estão fixos no código e precisam de revisão quando mudarem.
- Nenhuma chamada à API real foi feita; os testes usam um servidor local.
