# ADR-001 — Fundação local RHAYA/SHARKIA

**Estado:** `ACCEPTED_FOR_M0 / PENDING_HUMAN_HOMOLOGATION`  
**Data:** 2026-12-13

## Contexto

O workspace não possuía código de aplicação. M0 exige uma fronteira local
testável entre RHAYA, API Node e SHARKIA sem instalar dependências ou publicar
serviços.

## Decisão

- API local: Node.js stdlib em `apps/api-node/`.
- Orquestrador: fronteira Python stdlib em `services/sharkia/`.
- Contratos: JSON Schema e OpenAPI em `contracts/`.
- Bind padrão: `127.0.0.1`.
- Persistência: adiada até ADR de dados em M1.
- Provedores externos e Skills: não fazem parte da fundação M0.

## Consequências

Positivas: baixo acoplamento, execução local, zero dependências novas e testes
reprodutíveis. Negativas: não há autenticação, persistência, observabilidade
completa nem capacidade de produção.

## Reversão

Remover os diretórios `apps/api-node/`, `services/sharkia/` e `contracts/`,
preservando a documentação e o estado Git anterior.
