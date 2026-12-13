# M0 — Revisão do contrato da API

O contrato OpenAPI em `contracts/openapi.yaml` cobre os endpoints locais
`/health` e `/v1/assist`. O schema JSON complementar está em
`contracts/rhaya-sharkia.json`.

Estado: `LOCAL_CONTRACT_READY`.

Ainda pendentes para uma API de produção: autenticação, autorização, versioning
policy, rate limiting distribuído, tracing, idempotência e contrato real com o
SHARKIA.
