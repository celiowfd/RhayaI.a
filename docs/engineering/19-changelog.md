# Changelog documental e técnico

## 2026-12-30 (Lote 2) — Migração para React + Vite + TypeScript e FastAPI

- Criado `apps/command-center` em `React 19 + Vite 6 + TypeScript 5` estrito com testes `Vitest` e `@testing-library/react`; antigo `apps/web` arquivado em `archive/legacy-web/`.
- Migrado `apps/api-node` de `.mjs` para TypeScript estrito (`src/*.ts`, `test/*.ts`) compilado para `dist/` com `tsc`.
- Migrado `services/sharkia` para `FastAPI + Pydantic + Uvicorn + Pytest` com `ModelGateway` em `services/sharkia/gateway.py` (adapter `mock-carcha` padrão e falha explícita para provedores não configurados).
- Atualizados `package.json`, `scripts/run-python.mjs` e `.github/workflows/ci.yml` para `npm run check`, `npm run build` e `npm test`.
- Persistência mantida em memória RAM (`ADR-002` adiado).

## 2026-12-30 — Homologação local M0/M1 e autorização da stack alvo

- Registrada aprovação humana de `G-M0` e `G-M1` locais (`M0/GATE.md`, `M1/GATE.md`).
- Adicionado `.gitignore` e autorizado commit local de checkpoint antes da migração para `React + Vite + TypeScript` e `FastAPI`.
- Mantida persistência em memória RAM no escopo atual (`ADR-002` adiado por decisão humana).

## 2026-12-29 — Reconciliação GTG 3.1.0 e estabilização M0–M2

- Promovido `RHAYA_PROMPT_COMPLETO_GTG_3.1.md` para `MASTER-PROMPT.md` (GTG 3.1.0).
- Arquivados duplicados `(1)`/`(2)`, ZIPs extras, `NEEXUS_RHAYA_GTG_3.0/` e previews legados em `archive/` de forma reversível.
- Reconciliado o Brand System (`BRAND-BOOK.md`, `docs/brand/BRAND-BOOK.md`, `brand/final/`, `apps/web/`) para a paleta `#885BFF`, `#299FFF`, `#42D9F5`, `#101629`, `#34205C` e PRIME tubarão com infinito.
- Corrigido travamento do runner `node --test` / CI (`server.mjs` não escuta porta no import; adicionado `python -B -m unittest` ao `npm test` e `ci.yml`).
- Integrada chamada HTTP real `apps/api-node` -> `services/sharkia/app.py` (`/internal/orchestrate` -> mock CARCHA) com timeout, `x-correlation-id` e falha segura `503`.
- Corrigidas vulnerabilidades e lacunas locais em `apps/api-node`: anti-IDOR/BOLA por `subject`, checks `canUse`, `try/catch` global de `parseBody`, validação de IDs, CORS local estrito, rate limit, idempotência por hash de payload e validação de sessão `ACTIVE` + `voice-consent` antes de `/v1/voice/*`.
- Atualizada UI `apps/web/` conectando `#voice-consent` à API de sessões e removendo controles sem ação real.
- Reconciliados `contracts/openapi.yaml`, `contracts/rhaya-sharkia.json`, `docs/engineering/15-project-state.md`, `14-traceability.md` e artefatos `docs/execution/M0`–`M4`.

## 2026-12-13 — GTG 3.0.0-rhaya (proposta)

- Tradução das diretrizes transversais da especificação “NEEXUS SKILL PRIME — MASTER APP DEVELOPMENT ENGINE 3.0.0” para RHAYA.
- Preservação do roadmap M0–M10 e SHARKIA como orquestrador único.
- Registro de PRIME como mascote/escudeiro separado do conceito de Skill Prime.
- Inclusão de documentação viva de engenharia, hosting, Skills, Obsidian e prompts operacionais.

## 2026-12-30 — branch `feat/m2-stack-ts-fastapi`

- Corrige cancelamento, expiração de sessão, escopo de memória, `request_id` e limite de corpo.
- Adiciona aprovação de tarefas, adaptador Claude opt-in (`ADR-003`) e E2E com acessibilidade.
- Atualiza Vitest 5 e jsdom 31 (`npm audit`: 0); Node mínimo passa a 22.22.
