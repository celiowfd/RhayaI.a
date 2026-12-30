# M2 — Testes e evidências locais

**Atualização:** 2026-12-29

## Execução verificada

- `npm run check` -> `exit code 0`
- `npm test` -> `21/21` testes Node + `4/4` testes Python `unittest`, `exit code 0`

## Cenários cobertos

- Fluxo autenticado `POST /v1/assist` -> Python SHARKIA -> mock `CARCHA` -> `GET /v1/tasks/:id`.
- Idempotência válida e conflito `409` em payload divergente.
- Negativos de autenticação (`401`), capability insuficiente (`403`) e IDOR entre sujeitos distintos (`404` / `409`).
- CORS local permitido (`204`) e origem externa negada (`403`).
- JSON malformado (`400`), Content-Type inválido (`415`), ID inválido (`400`) e rate limit (`429`).
- Falha segura `503 sharkia_unavailable` + registro `FAILED` quando SHARKIA está fora do ar.
