# M1 — Produto e domínio

**Estado:** `PLANNED`  
**Dependência:** M0 local validado; homologação humana ainda pendente.

## Objetivo

Transformar a visão RHAYA em requisitos funcionais e contratos de domínio
verificáveis, mantendo SHARKIA como único orquestrador e PRIME como escudeiro
visual subordinado.

## Backlog

| ID | Entrega | Critério de aceite |
|---|---|---|
| M1-PRD-01 | PRD funcional RHAYA | casos de uso, não objetivos e prioridades definidos |
| M1-DOM-01 | Modelo de domínio | entidades, estados, invariantes e ownership documentados |
| M1-ADR-01 | ADR de identidade e autorização | RBAC/ABAC, sessão e limites decididos |
| M1-ADR-02 | ADR de persistência | SQLite bootstrap vs PostgreSQL justificado |
| M1-API-01 | Contratos de sessão e conversa | schemas, erros e versionamento definidos |
| M1-UX-01 | Fluxos principais | onboarding, conversa, erro e consentimento descritos |
| M1-TEST-01 | Matriz de aceites | RF/RNF → UC → TEST rastreável |

## Fora do escopo

- Deploy e compra de infraestrutura.
- Integrações de terceiros.
- Importação automática de Skills/agentes.
- Modelos locais, voz e Android.

## Gate M1

Só iniciar implementação após PRD, domínio, ADRs e critérios de aceite
aprovados. Qualquer mudança de identidade entre RHAYA, SHARKIA e PRIME exige
decisão humana registrada.
