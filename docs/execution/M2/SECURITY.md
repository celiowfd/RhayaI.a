# M2 — Segurança e auditoria local

**Atualização:** 2026-12-29

## Controles verificados por testes (`m2-security.test.mjs`, `test_sharkia.py`)

- Autenticação server-side por `x-rhaya-dev-token` com `timingSafeEqual` (desabilitada por padrão em `NODE_ENV=production`).
- Autorização explícita via `canUse(auth, capability)` em todas as rotas protegidas (`assist:mock`, `tasks:read`, `tasks:cancel`, `sessions:manage`, `voice:mock`).
- Proteção anti-IDOR/BOLA: `GET /v1/tasks/:id`, `POST /v1/tasks/:id/cancel`, `GET /v1/sessions/:id` e `POST /v1/sessions/:id/*` exigem `resource.subject === auth.subject`.
- Idempotência com detecção de conflito (`409 idempotency_conflict`) por hash SHA-256.
- `POST /v1/voice/*` exige sessão `ACTIVE` do próprio sujeito e `consent.voice === true`.
- `parseBody` protegido globalmente por `try/catch` (`400 invalid_json`, `413 payload_too_large`), `415 content_type_required` e validação de IDs (`400`).
- CORS local restrito a `localhost`/`127.0.0.1` (`403` em preflight externo).
- Rate limiting por sujeito (`429 rate_limited`).
- SHARKIA Python valida token interno opcional (`hmac.compare_digest`) e bloqueia capacidades fora da allowlist (`403 capability_denied`).

## Pendências para produção

- Provedor de identidade real, rotação de credenciais, MFA administrativo e RLS PostgreSQL.
- Auditoria append-only persistida em banco.
- SAST/SCA e testes de carga/concorrência.
