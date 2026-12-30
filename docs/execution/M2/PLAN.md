# M2 — SHARKIA, identidade e primeiro fluxo autorizado

**Atualização:** 2026-12-29 | **Estado:** `IN_PROGRESS` (protótipo local endurecido e verificado; faltam Model Gateway LLM, auth de produção e ADR-002)

## Entregue e verificado localmente

- `apps/api-node/src/auth.mjs`: autenticação dev server-side com `timingSafeEqual` e capability checks (`canUse`).
- `apps/api-node/src/tasks.mjs`: estados `PENDING -> VALIDATING -> RUNNING -> COMPLETED | FAILED | CANCELLED`, idempotência por hash SHA-256 (`409 idempotency_conflict`), ownership anti-IDOR e auditoria.
- `apps/api-node/src/sharkia-client.mjs` + `services/sharkia/app.py`: integração HTTP local Node -> Python SHARKIA (`POST /internal/orchestrate`), policy allowlist (`assist:mock`), delegação mock para `CARCHA`, token interno opcional e tratamento seguro `503`.
- `apps/api-node/src/http-utils.mjs` + `server.mjs`: validação estrita de IDs, `415`, `400`, `413`, CORS local restrito (`403` em origem externa), rate limiting (`429`) e proteção contra crashes em JSON malformado.

## Pendente antes do gate G-M2 completo

- Decidir e aprovar `ADR-002-persistence.md` (SQLite bootstrap vs PostgreSQL + pgvector).
- Implementar Model Gateway com adapters de LLM reais, budgets/limites e avaliação.
- Substituir token estático de dev por autenticação real + RBAC/ABAC persistido.
