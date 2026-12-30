# M2 — Testes e evidências locais

**Atualização:** 2026-12-30

## Execução verificada (stack React + Vite + TS + FastAPI)

- `npm run check` (`run-python.mjs` + `tsc --noEmit` em API e UI + `ast.parse` Python) -> `exit code 0`
- `npm run build` (`tsc -p tsconfig.json` + `vite build`) -> `exit code 0`
- `npm test`:
  - `@rhaya/api-node` (`node --test dist/test/*.test.js`): **19/19 PASS**
  - `@rhaya/command-center` (`vitest run`): **4/4 PASS**
  - `services/sharkia` (`pytest services/sharkia/test_sharkia.py`): **4/4 PASS**

## Cenários cobertos

- Fluxo autenticado Node TS -> FastAPI SHARKIA -> `ModelGateway` (`mock-carcha`) -> `GET /v1/tasks/:id`.
- Idempotência e conflito `409`; anti-IDOR entre sujeitos (`404`/`409`); capability check (`403`).
- FastAPI `401` sem token interno, `415` Content-Type inválido, `413` payload > 256 KiB, `400` validação Pydantic.
- CORS local vs origem externa (`403`), rate limit (`429`) e falha segura `503 sharkia_unavailable`.
