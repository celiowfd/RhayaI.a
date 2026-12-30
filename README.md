# NEEXUS / RHAYA

Fundação local M0–M2 do produto RHAYA e do orquestrador SHARKIA sob governança
`MASTER-PROMPT.md` (GTG 3.1.0).

## Estado

`VERIFIED` apenas para o protótipo local zero-dependências (API Node + SHARKIA
Python + UI HTML estática). Aprovação humana (`G-M0`/`G-M1`/`G-M2`), stack alvo
React/Vite/TS + FastAPI, ADR-002 de banco, integrações externas e deploy
permanecem pendentes.

## Executar localmente

Requisitos: Node.js >= 20 e Python 3.x.

```powershell
# Terminal 1 — Orquestrador SHARKIA (127.0.0.1:8788)
npm run start:sharkia

# Terminal 2 — Application API Node (127.0.0.1:8787)
npm run start:api

# Terminal 3 — UI local (ex.: porta 4173)
python -m http.server 4173
```

Abra `http://127.0.0.1:4173/apps/web/` e informe o token dev configurado em
`RHAYA_DEV_TOKEN` (padrão local fora de produção: `rhaya-local-dev`).

## Verificação

```powershell
npm run check
npm test
```

## Contratos e governança

- Master canônico: `MASTER-PROMPT.md` (GTG 3.1.0)
- Brand System: `BRAND-BOOK.md` e `brand/final/`
- Contratos: `contracts/openapi.yaml` e `contracts/rhaya-sharkia.json`
- Estado do projeto: `docs/engineering/15-project-state.md`
