# Rastreabilidade — esquema de IDs

Cadeia: `RF/RNF → UC → MOD → TASK → TEST → EVIDENCE → GATE`.

| Requisito | Caso | Módulo candidato | Marco | Evidência |
|---|---|---|---|---|
| RF-001 | UC-001 | MOD-UI | M1 | NOT_RUN |
| RF-002 | UC-001/007 | MOD-ORCHESTRATION | M2 | NOT_RUN |
| RF-003 | UC-006 | MOD-PRIME | M1/M5 | NOT_RUN |
| RF-004 | UC-004 | MOD-VOICE | M3 | NOT_RUN |
| RF-005 | UC-005 | MOD-MEMORY | M4 | NOT_RUN |
| RF-006 | UC-007 | MOD-AGENTS | M7 | NOT_RUN |
| RF-007 | UC-008 | MOD-VISION | M8 | NOT_RUN |
| RNF-001 | UC-003 | MOD-SECURITY | Todos | NOT_RUN |
| RNF-004 | UC-009 | MOD-DEPLOY | M9/M10 | NOT_RUN |

Atualizar TASK/TEST/commit/exit code/evidence quando houver execução real. Não copiar métricas e resultados de protótipos de outro repositório.
