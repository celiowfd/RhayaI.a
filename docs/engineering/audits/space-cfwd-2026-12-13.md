# Auditoria segmentada — `E:\GITHUB\Space_CFWD`

**Data:** 2026-12-13  
**Estado:** `READ_ONLY / NOT_IMPORTED`  
**Escopo:** descoberta de candidatos para RHAYA; nenhum script foi executado.

## Candidatos avaliados

| Origem | Evidência | Licença/versão | Decisão |
|---|---|---|---|
| `skills/` | catálogo amplo com Skills de API, segurança, arquitetura, testes, UI e marca | não consolidada | `NOT_IMPORTED` |
| `agency-agents/` | áreas engineering, security, testing, product e strategy; `tools.json` | licença presente no diretório, revisão não fixada | `NOT_IMPORTED` |
| `awesome-mcp-servers-main/` | catálogo documental de servidores MCP | licença presente; implementação não auditada | `REFERENCE_ONLY` |
| `open-design-main/` | projeto com apps, packages, plugins, scripts e Skills | licença presente; dependências não auditadas | `REFERENCE_ONLY` |
| `open-webui/` | backend/frontend Python e JS; manifests presentes | licença presente; superfície ampla | `REFERENCE_ONLY` |
| `ruflo/` | projeto Node/Rust com plugins, scripts e agentes | licença presente; execução não autorizada | `NOT_IMPORTED` |
| `everything-claude-code/` | agentes, Skills, hooks, MCP configs e scripts | revisão não fixada | `NOT_IMPORTED` |
| `ECC/` | múltiplos adaptadores de agentes e plataformas | revisão/licença a confirmar | `NOT_IMPORTED` |

## Seleção preliminar para auditoria aprofundada

Prioridade baixa e controlada, sem importação automática:

1. Skills: `architecture`, `api-design-principles`, `api-security`,
   `accessibility-compliance-accessibility-audit`, `brand-guidelines`,
   `ai-prompt-regression-testing`.
2. Agentes: codebase onboarding, backend architect, frontend developer,
   security architect, appsec engineer, API tester e accessibility auditor.
3. Referências: `awesome-mcp-servers-main` somente para catálogo; nenhum MCP
   será conectado sem contrato, allowlist e aprovação específica.

## Bloqueios e riscos

- O repositório agregado não tem `HEAD` resolvível na raiz observada.
- A árvore contém muitos diretórios e cópias; origem e proveniência precisam ser
  fixadas por candidato.
- Licença presente não equivale a autorização de redistribuição ou ativação.
- Scripts e configurações podem executar rede, shell, instalação ou telemetria;
  permanecem dados não confiáveis.

## Próxima ação

Fixar hash/revisão e ler somente os arquivos de definição dos candidatos
selecionados. Depois produzir uma matriz de admissão com licença, dependências,
permissões, rede, custo, sandbox, rollback e decisão humana.
