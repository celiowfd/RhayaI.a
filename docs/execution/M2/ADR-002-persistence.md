# ADR-002 — Persistência de tarefas e auditoria

**Estado:** `PROPOSED`  
**Data:** 2026-12-14

## Contexto

M2 precisa preservar tarefas, estados e eventos de auditoria. A fundação atual
usa memória para manter zero dependências e evitar fingir durabilidade.

## Opções

1. JSON local: simples, mas fraco para concorrência, locking e recuperação.
2. SQLite: adequado para bootstrap local, exige ADR de migração e estratégia de
   backup.
3. PostgreSQL: destino provável para produção, exige runtime, credenciais,
   backup e operação autorizada.

## Decisão provisória

Manter memória em M2 local. Nenhum dado real deve ser processado. A escolha
SQLite/PostgreSQL será feita antes de persistir sessões, memórias ou dados de
usuários.

## Critérios da decisão futura

- isolamento por usuário/workspace;
- transações e idempotência;
- retenção e exclusão LGPD;
- auditoria append-only verificável;
- backup/restauração testados;
- migração reversível;
- compatibilidade com ambiente local e deploy aprovado.
