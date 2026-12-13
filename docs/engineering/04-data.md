# Modelo de dados e continuidade

**Autoridade dos dados:** PostgreSQL + pgvector como destino; nenhum banco de produção foi criado por este pacote.

## ERD proposto

```mermaid
erDiagram
 USER ||--o{ WORKSPACE_MEMBER : belongs
 WORKSPACE ||--o{ WORKSPACE_MEMBER : holds
 WORKSPACE ||--o{ CONVERSATION : owns
 CONVERSATION ||--o{ MESSAGE : contains
 WORKSPACE ||--o{ EXECUTION_TASK : owns
 EXECUTION_TASK ||--o{ AUDIT_EVENT : emits
 WORKSPACE ||--o{ MEMORY_RECORD : owns
 USER ||--o{ APPROVAL : decides
 EXECUTION_TASK ||--o{ APPROVAL : requests
```

## Regras

- IDs estáveis gerados no servidor; `created_at`, `updated_at`, `version` e `owner_workspace_id` quando aplicáveis.
- Segredos e tokens fora das tabelas públicas e nunca no browser.
- Isolamento: PostgreSQL RLS quando multi-tenant for ativado; filtros server-side e testes negativos adicionais sempre.
- MySQL/MariaDB, se adotados por compatibilidade, **não** oferecem RLS nativo equivalente; garantir escopo via aplicação e testes explícitos.
- Migrações versionadas e reversão planejada. Preferir expand/contract em versões coexistentes.
- Retenção e backup definidos por categoria de dados, finalidade e base legal; não presumir prazos jurídicos sem validação.
- Testar restauração de backups em ambiente isolado. Nunca sobrescrever produção para testar.

## Contratos de sincronização offline (somente se aprovados)

`operationId`, idempotency key, versão do registro, fila persistente e retries com backoff; conflitos resolvidos por regra de domínio, logout limpa caches privados. Evitar duplicar autoridade de escrita entre PostgreSQL, Firebase e IndexedDB.
