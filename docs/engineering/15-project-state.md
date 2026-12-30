# Project State — RHAYA

**Atualização:** 2026-12-30 | **Fonte:** inspeção local e execução na stack alvo em `E:\GITHUB\RhayaI.a`.

- **Classificação:** `EXISTING` (branch `main`, checkpoint anterior `08d2681`).
- **Master canônico:** `MASTER-PROMPT.md` (**GTG 3.1.0**); legado/duplicatas preservados em `archive/` (incluindo `archive/legacy-web/`).
- **Brand System canônico:** `BRAND-BOOK.md` / GTG 3.1 (`#885BFF`, `#299FFF`, `#42D9F5`, `#101629`, `#34205C`; PRIME tubarão).
- **Stack ativa instalada e verificada:**
  - `apps/command-center`: `React 19 + Vite 6 + TypeScript 5` estrito + `Vitest 3` + `@testing-library/react`.
  - `apps/api-node`: `Node.js + TypeScript 5` estrito (`tsc` -> `dist/`).
  - `services/sharkia`: `FastAPI + Pydantic + Uvicorn + Pytest` em `.venv` isolada (`services/sharkia/gateway.py` com `ModelGateway` mock CARCHA).
  - **Persistência:** mantida em memória RAM (`ADR-002` adiado por decisão humana em 2026-12-30).
- **Estado dos marcos:**
  - **M0 (Fundação local):** `HUMAN_APPROVED` em 2026-12-30 (baseline local); migrado para TS + FastAPI mantendo contratos.
  - **M1 (Command Center):** `VERIFIED` na nova base `React + Vite + TypeScript` (`tsc`, `vite build`, `4/4` testes Vitest); pendente apenas homologação da nova versão React (`G-M1` atualizado) e E2E Playwright se exigido.
  - **M2 (SHARKIA / Model Gateway / Auth):** `IN_PROGRESS` (`FastAPI`, `ModelGateway` mock CARCHA, API TS estrito, `19/19` Node + `4/4` Pytest PASS); faltam adapter LLM real opt-in, auth de produção e decisão futura de `ADR-002`.
  - **M3 (Voz / Sessões mock):** `IMPLEMENTED_UNVERIFIED` como stub protegido por consentimento/sessão.
  - **M4 (Memória local):** `IMPLEMENTED_UNVERIFIED` em módulo isolado; pendente `ADR-002`.
  - **M5–M10:** `PENDING` / `NOT_STARTED`.
- **Obsidian:** `SYNC_PENDING` (`D:\CWFD\Obsidian\CFWD Obisidian` não acessado).
- **Space_CFWD:** todos os itens permanecem `NOT_IMPORTED`.
- **Hostinger / Deploy:** `UNKNOWN` / `BLOCKED` (produção bloqueada).
- **Próxima ação:** revisar diff da migração TS/React/FastAPI, decidir commit local e definir o próximo incremento M2 (conector LLM real opt-in, fluxo `WAITING_APPROVAL -> approvals` ou `ADR-002`).
