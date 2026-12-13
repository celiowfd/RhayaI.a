# NEEXUS / RHAYA

Fundação local M0 do produto RHAYA e do orquestrador SHARKIA.

## Estado

`IMPLEMENTED_UNVERIFIED` — base técnica local criada; produto funcional,
integrações e deploy ainda não homologados.

## Executar localmente

Requisito: Node.js 20 ou superior.

```powershell
npm test
node apps/api-node/src/server.mjs
```

Health check: `GET http://127.0.0.1:8787/health`  
Assistência mock: `POST http://127.0.0.1:8787/v1/assist`

Contrato OpenAPI: `contracts/openapi.yaml`.

O serviço Python em `services/sharkia/app.py` é apenas uma fronteira M0
stdlib-only e não representa a implementação final do SHARKIA.

## Governança

Consulte `MASTER-PROMPT.md`, `AGENTS.md` e `docs/engineering/`. Skills, agentes,
MCPs e open source externos permanecem não importados até auditoria e aprovação.
