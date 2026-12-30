# Registro inicial de riscos

| ID | Risco | Probabilidade/impacto propostos | Mitigação | Gate |
|---|---|---|---|---|
| R-001 | Stack genérica substituir a arquitetura RHAYA | Média / Alta | ADR para qualquer troca; baseline de stack | M0 |
| R-002 | Exposição de segredos via frontend/LLM | Média / Crítica | API privada, scans e limites | Todos |
| R-003 | SHARKIA duplicado por Hermes/n8n | Média / Alta | Adapter, contratos e teste de orquestração | M10 |
| R-004 | PRIME adquirir permissões indevidas | Média / Alta | Capability grant por ferramenta, sandbox | M1/M2/M6 |
| R-005 | Hostinger não suportar workers/serviços | Alta / Alta | Inventário real, matrix e VPS candidato | M9 |
| R-006 | Obsidian sobrescrever notas pessoais | Média / Alta | Espelho unidirecional, locks, hashes | M0/M10 |
| R-007 | Alucinar homologações de outro pacote | Alta / Alta | Comandos/exit code, revalidação local | Todos |
| R-008 | Uso indevido de imagem do PRIME | Desconhecida / Média | Autoria/licença e validação dos ativos | M1/M5 |
| R-009 | Vazamento de áudio/tela | Média / Crítica | Captura opt-in, indicadores, retenção | M3/M8 |
| R-010 | Escopo multi-plataforma inviável no MVP | Alta / Alta | Roadmap incremental e ADR por plataforma | M0/M1 |
