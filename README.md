# NEEXUS / RHAYA

Monorepo local do produto RHAYA e do orquestrador SHARKIA sob governança
`MASTER-PROMPT.md` (GTG 3.1.0), utilizando a stack alvo:

- `apps/command-center`: **React + Vite + TypeScript** estrito + Vitest
- `apps/api-node`: **Node.js + TypeScript** estrito
- `services/sharkia`: **Python + FastAPI + Pydantic + Uvicorn** + Pytest
- Persistência mantida em memória RAM (`ADR-002` adiado por decisão humana)

## Executar localmente

Requisitos: Node.js 22.22+, 24.15+ ou 26+ e Python 3.x (com venv em `services/sharkia/.venv`).

```powershell
# Terminal 1 — Orquestrador SHARKIA FastAPI (127.0.0.1:8788)
npm run start:sharkia

# Terminal 2 — Application API Node+TS (127.0.0.1:8787)
npm run start:api

# Terminal 3 — Command Center React+Vite (127.0.0.1:5173)
npm run start:ui
```

Abra `http://127.0.0.1:5173` e informe o token dev configurado em
`RHAYA_DEV_TOKEN` (padrão local fora de produção: `rhaya-local-dev`).

## Modelo externo (opcional)

O padrão é o mock local. Para usar o Claude, instale
`services/sharkia/requirements.txt` na venv, autentique com `ant auth login`
(ou defina `ANTHROPIC_API_KEY`) e suba os serviços com:

| Variável | Onde | Padrão |
|---|---|---|
| `RHAYA_LLM_PROVIDER=claude` | SHARKIA | `mock-carcha` |
| `SHARKIA_INTERNAL_TOKEN` | SHARKIA e API (mesmo valor) | obrigatório com `claude` |
| `RHAYA_LLM_MODEL` | SHARKIA | `claude-opus-5-6` |
| `RHAYA_LLM_MAX_TOKENS` | SHARKIA | `4000` |
| `RHAYA_LLM_TIMEOUT_SECONDS` | SHARKIA | `60` |
| `RHAYA_LLM_BUDGET_USD` | SHARKIA | `1.00` por processo |
| `SHARKIA_APPROVED_TIMEOUT_MS` | API | `65000` |

Cada mensagem pede sua aprovação antes de ser enviada. Ver `docs/engineering/adr/ADR-003-external-model-provider.md`.

## Verificação completa (Duplo Verde)

```powershell
npm run check
npm run build
npm test
npm run test:e2e   # requer: npx playwright install chromium
```

## Contratos e governança

- Master canônico: `MASTER-PROMPT.md` (GTG 3.1.0)
- Brand System: `BRAND-BOOK.md` e `brand/final/`
- Contratos: `contracts/openapi.yaml` e `contracts/rhaya-sharkia.json`
- Estado do projeto: `docs/engineering/15-project-state.md`
