# M0 — Matriz de testes

**Atualização:** 2026-12-29

## V1 — funcional, integração e contratos

- `node --test apps/api-node/test/*.test.mjs`: **21/21 PASS** (`exit code 0`, `979.96 ms`).
- `python -B -m unittest services/sharkia/test_sharkia.py`: **4/4 PASS** (`exit code 0`, `0.564 s`).
- Cobertura executada:
  - Percurso HTTP completo `Node API -> SHARKIA Python -> mock CARCHA` (`http.test.mjs`, `m2-security.test.mjs`).
  - Timeout/indisponibilidade segura `503 sharkia_unavailable` sem stack trace.
  - Validação de payload, `415`, `400`, `413`, CORS local vs origem externa bloqueada (`403`).

## V2 — engenharia e segurança

- `npm run check` (`node --check` em todos os `.mjs`/`.js` + `ast.parse` Python): **PASS** (`exit code 0`).
- Scan regex de segredos em `apps/`, `services/`, `contracts/`, `brand/`: **0 achados**.
- Runner `npm test`: corrigido para não travar no import de `server.mjs`.
- Pendente para stack alvo GTG 3.1: lint dedicado, TypeScript `tsc`, SAST/SCA formal em CI com lockfile após instalação de dependências.
