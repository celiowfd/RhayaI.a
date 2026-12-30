# M2 — Resultado e Gate parcial local

**Atualização:** 2026-12-30 | **Estado:** `IN_PROGRESS` (migração TS + FastAPI verificada; memória RAM mantida; pendente LLM opt-in, approvals e ADR-002)

## Artefatos implementados/verificados

- `apps/api-node/src/*.ts`, `apps/api-node/test/*.ts`, `apps/api-node/tsconfig.json`, `package.json`
- `apps/command-center/src/*`, `apps/command-center/vite.config.ts`, `tsconfig.json`, `package.json`
- `services/sharkia/app.py`, `gateway.py`, `test_sharkia.py`, `requirements.txt`
- `contracts/openapi.yaml`, `contracts/rhaya-sharkia.json`
- `scripts/run-python.mjs`, `.github/workflows/ci.yml`

## Próximos incrementos sugeridos para fechar M2

1. Adicionar fluxo `WAITING_APPROVAL -> POST /v1/tasks/{taskId}/approvals` para ações sensíveis.
2. Integrar provedor LLM local/cloud opt-in no `ModelGateway` (ex.: Ollama local ou endpoint HTTP configurável por env).
3. Retomar `ADR-002-persistence.md` quando decidir sair da memória RAM.
