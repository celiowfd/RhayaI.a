# M4 — Memória, consentimento e dados

**Estado:** `IMPLEMENTED_UNVERIFIED` (protótipo isolado sem HTTP/DB; aguardando `G-M2` e aprovação de `ADR-002`)

## Entregue como protótipo local

- Módulos `apps/api-node/src/memory.mjs` e `memory-store.mjs` com consentimento obrigatório, ownership por sujeito, expiração, exclusão, exportação e auditoria em JSON local com escrita atômica via `.tmp`.
- Testes unitários (`m4.test.mjs`, `m4-store.test.mjs`) passando na suíte Node.

## Pendências obrigatórias

- Aprovação de `ADR-002` (SQLite bootstrap vs PostgreSQL + pgvector).
- Endpoints HTTP autenticados, RAG/embeddings, proveniência documental e sanitização anti-prompt-injection.
- Fechamento prévio de `G-M0`, `G-M1` e `G-M2`.
