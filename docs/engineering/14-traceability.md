# Rastreabilidade — esquema de IDs

Cadeia: `RF/RNF → UC → MOD → TASK → TEST → EVIDENCE → GATE`.

| Requisito | Caso | Módulo | Marco | Evidência atual (2026-12-29) |
|---|---|---|---|---|
| RF-001 | UC-001 | `apps/web` | M1 | `VERIFIED` (protótipo local HTML/JS: `web-ui.test.mjs`; pendente React+Vite+TS / `G-M1`) |
| RF-002 | UC-001/002 | `apps/api-node` + `services/sharkia` | M0/M2 | `VERIFIED` (mock local CARCHA via SHARKIA: `http.test.mjs`, `m2-security.test.mjs`, `test_sharkia.py`; pendente Model Gateway / `G-M2`) |
| RF-003 | UC-006 | `apps/web` + `brand/` | M1/M5 | `VERIFIED` (identidade 2D PRIME sem privilégios; 3D `PENDING`) |
| RF-004 | UC-004 | `apps/api-node/src/sessions.mjs`, `voice.mjs` | M3 | `IMPLEMENTED_UNVERIFIED` (mock sem hardware: `m3.test.mjs`, `http.test.mjs`) |
| RF-005 | UC-005 | `apps/api-node/src/memory.mjs`, `memory-store.mjs` | M4 | `IMPLEMENTED_UNVERIFIED` (store JSON local: `m4.test.mjs`, `m4-store.test.mjs`; sem HTTP/DB) |
| RF-006 | UC-007 | SHARK AGENTS | M7 | `PENDING` |
| RF-007 | UC-008 | Vision | M8 | `PENDING` |
| RNF-001 | UC-003 | `auth.mjs`, `http-utils.mjs`, `server.mjs` | Todos | `VERIFIED` para escopo local M2 (`m2-security.test.mjs`); pendente auth prod/SAST |
| RNF-003 | — | `package.json`, `.github/workflows/ci.yml` | M0 | `VERIFIED` (`npm run check` + `npm test`, exit code 0) |
| RNF-004 | UC-009 | Deploy / Hosting | M9/M10 | `BLOCKED / NOT_RUN` |
| RNF-005 | — | `contracts/openapi.yaml`, `rhaya-sharkia.json` | M0–M2 | `VERIFIED` para contratos locais atuais |

Atualizar esta tabela somente com evidências reais após execução de comandos.
