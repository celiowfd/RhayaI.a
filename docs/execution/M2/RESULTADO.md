# M2 — Resultado e Gate parcial local

**Atualização:** 2026-12-29 | **Estado:** `IN_PROGRESS` (endurecimento local concluído; pendente Model Gateway, auth real e `ADR-002`)

## Artefatos implementados/verificados

- `apps/api-node/src/auth.mjs`, `tasks.mjs`, `sharkia-client.mjs`, `http-utils.mjs`, `session-store.mjs`, `server.mjs`
- `services/sharkia/app.py`, `services/sharkia/test_sharkia.py`
- `apps/api-node/test/m2-security.test.mjs`, `http.test.mjs`, `server.test.mjs`
- `contracts/openapi.yaml`, `contracts/rhaya-sharkia.json`

## Gate M2 (`G-M2`)

O controle de acesso, anti-IDOR, rate limit, idempotência e comunicação real `Node -> SHARKIA Python -> mock CARCHA` estão verificados em testes automatizados locais (`21/21` Node + `4/4` Python PASS). A conclusão integral do M2 aguarda aprovação de `ADR-002-persistence.md`, Model Gateway para LLMs e provedor de identidade real.
