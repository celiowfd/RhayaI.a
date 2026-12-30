# M2 — SHARKIA, identidade e primeiro fluxo autorizado

**Atualização:** 2026-12-30 | **Estado:** `IN_PROGRESS` (API TS estrito + FastAPI + `ModelGateway` mock verificados; persistência em RAM por adiamento do ADR-002)

## Entregue e verificado localmente

- `apps/api-node/src/*.ts`: código migrado para TypeScript estrito (`auth.ts`, `tasks.ts`, `sharkia-client.ts`, `http-utils.ts`, `session-store.ts`, `sessions.ts`, `voice.ts`, `memory.ts`, `memory-store.ts`, `server.ts`).
- `services/sharkia/app.py` + `gateway.py`: serviço **FastAPI** com `Pydantic` (`extra="forbid"`), token interno (`hmac.compare_digest`), policy allowlist (`assist:mock`), `ModelGateway` (`MockCarchaProvider`) e tratamento `400`/`401`/`403`/`413`/`415`.
- Suítes automatizadas: `node --test` (`19/19`) e `pytest` (`4/4`) integrando Node TS -> FastAPI SHARKIA -> mock CARCHA.

## Incremento de 2026-12-30

- Fluxo `WAITING_APPROVAL -> POST /v1/tasks/{taskId}/approvals` (uso único, expira em 5 min).
- Adaptador Claude opt-in com timeout, teto de tokens, orçamento e fallback (`ADR-003`, proposto).
- Testes: API 29, SHARKIA 11, UI 4, E2E 12.

## Pendente antes do gate G-M2 completo

- Validação humana do `ADR-003` e um teste com a API real.
- Decisão futura de persistência (`ADR-002-persistence.md`) quando sair do modo memória RAM.
- Provedor de identidade real para produção.
