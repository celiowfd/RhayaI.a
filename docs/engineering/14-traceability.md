# Rastreabilidade — esquema de IDs

Cadeia: `RF/RNF → UC → MOD → TASK → TEST → EVIDENCE → GATE`.

| Requisito | Caso | Módulo | Marco | Evidência atual (2026-12-30) |
|---|---|---|---|---|
| RF-001 | UC-001 | `apps/command-center` (`React+Vite+TS`) | M1 | `VERIFIED` (`App.test.tsx` Vitest + `web-ui.test.ts` + `vite build`) |
| RF-002 | UC-001/002 | `apps/api-node` (`TS`) + `services/sharkia` (`FastAPI`) | M0/M2 | `VERIFIED` (`http.test.ts`, `m2-security.test.ts`, `test_sharkia.py` Pytest) |
| RF-003 | UC-006 | `apps/command-center` + `brand/` | M1/M5 | `VERIFIED` (identidade 2D PRIME sem privilégios; 3D `PENDING`) |
| RF-004 | UC-004 | `apps/api-node/src/sessions.ts`, `voice.ts` | M3 | `IMPLEMENTED_UNVERIFIED` (`m3.test.ts`, `http.test.ts`; sem áudio real) |
| RF-005 | UC-005 | `apps/api-node/src/memory.ts`, `memory-store.ts` | M4 | `IMPLEMENTED_UNVERIFIED` (`m4.test.ts`, `m4-store.test.ts`; sem HTTP/DB) |
| RF-006 | UC-007 | SHARK AGENTS | M7 | `PENDING` |
| RF-007 | UC-008 | Vision | M8 | `PENDING` |
| RNF-001 | UC-003 | `auth.ts`, `http-utils.ts`, `server.ts`, `sharkia/app.py` | Todos | `VERIFIED` para escopo local M2 (`m2-security.test.ts`, `test_sharkia.py`) |
| RNF-003 | — | `package.json`, `.github/workflows/ci.yml` | M0 | `VERIFIED` (`npm run check`, `npm run build`, `npm test`) |
| RNF-004 | UC-009 | Deploy / Hosting | M9/M10 | `BLOCKED / NOT_RUN` |
| RNF-005 | — | `contracts/openapi.yaml`, `rhaya-sharkia.json` | M0–M2 | `VERIFIED` para contratos locais atuais |

Atualizar esta tabela somente com evidências reais após execução de comandos.
