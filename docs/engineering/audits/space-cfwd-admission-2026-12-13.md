# Matriz de admissão — Space_CFWD

**Data:** 2026-12-13  
**Modo:** somente leitura  
**Regra:** leitura de definições; nenhum script ou ferramenta de terceiros executado.

| Candidato | Risco observado | Licença/origem | Decisão M0 |
|---|---|---|---|
| `architecture` | baixo; orientação documental | community, licença não declarada no arquivo | `REVIEWED_READ_ONLY` |
| `api-design-principles` | baixo; orientação de contratos | community, licença não declarada no arquivo | `REVIEWED_READ_ONLY` |
| `api-security` | alto se usado ofensivamente; exige autorização escrita e gate por alvo | MIT declarado; origem externa identificada | `DEFENSIVE_GUIDANCE_ONLY` |
| `accessibility-compliance-accessibility-audit` | baixo; exige UI e escopo WCAG | community, licença não declarada no arquivo | `REVIEWED_READ_ONLY` |
| `brand-guidelines` | referência a ativos upstream Anthropic; não é identidade RHAYA | upstream externo declarado | `REFERENCE_ONLY` |
| `ai-prompt-regression-testing` | baixo; modelo de matriz de avaliação | self/community, revisão não fixada | `REVIEWED_READ_ONLY` |
| `Backend Architect` | texto prescritivo; requer adaptação ao escopo RHAYA | licença do conjunto, revisão não fixada | `REFERENCE_ONLY` |
| `Security Architect` | pode induzir escopo de segurança excessivo; útil como referência | licença do conjunto, revisão não fixada | `REFERENCE_ONLY` |
| `API Tester` | exemplos exigem credenciais/ambiente; não executar | licença do conjunto, revisão não fixada | `REFERENCE_ONLY` |
| `Accessibility Auditor` | requer ferramentas e testes manuais reais | licença do conjunto, revisão não fixada | `REFERENCE_ONLY` |

## Resultado

Nenhum candidato foi copiado para runtime, ativado como agente ou adicionado às
dependências. O conteúdo revisado pode orientar documentos M0, mas não é uma
prova de licença de redistribuição nem substitui revisão jurídica.

## Decisão operacional

- Admissão para implementação: `BLOCKED` até revisão de licença/hash e aprovação individual.
- Uso defensivo de princípios: permitido dentro do código/documentação RHAYA,
  sem importar o pacote externo.
- `api-security`: proibido executar testes ativos sem alvo, escopo e autorização escrita explícitos.
- `brand-guidelines`: não usar cores/ativos Anthropic; o Brand Kit RHAYA é a fonte própria do produto.

## Próxima etapa

Fixar revisão Git e hashes dos candidatos que receberem aprovação individual,
criar manifesto de origem e só então importar cópias mínimas e auditadas.
