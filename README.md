# NEEXUS / RHAYA

Monorepo local do produto RHAYA e do orquestrador SHARKIA sob governança
`MASTER-PROMPT.md` (GTG 3.1.0), utilizando a stack alvo:

- `apps/command-center`: **React + Vite + TypeScript** estrito + Vitest
- `apps/api-node`: **Node.js + TypeScript** estrito
- `services/sharkia`: **Python + FastAPI + Pydantic + Uvicorn** + Pytest
- Persistência mantida em memória RAM (`ADR-002` adiado por decisão humana)

## Executar localmente

Requisitos: Node.js >= 20 e Python 3.x (com venv em `services/sharkia/.venv`).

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

## Verificação completa (Duplo Verde)

```powershell
npm run check
npm run build
npm test
```

## Contratos e governança

- Master canônico: `MASTER-PROMPT.md` (GTG 3.1.0)
- Brand System: `BRAND-BOOK.md` e `brand/final/`
- Contratos: `contracts/openapi.yaml` e `contracts/rhaya-sharkia.json`
- Estado do projeto: `docs/engineering/15-project-state.md`
