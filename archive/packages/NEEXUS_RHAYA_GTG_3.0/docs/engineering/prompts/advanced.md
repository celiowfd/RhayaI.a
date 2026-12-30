# Prompt operacional — Execução avançada

**Fonte canônica:** `../../../MASTER-PROMPT.md`. **Referências:** `../00-index.md`, `../15-project-state.md`, `../11-test-strategy.md`; módulos relevantes por tarefa.

## Entrada e missão

Planejar execução paralelizável sem escrita concorrente, com limites de orçamento/tempo e checkpoints.

## Processo

1. Verificar workspace e autorizações reais; classificar fatos/UNKNOWN.
2. Ler apenas PRD, arquitetura, contratos, estado, ADRs e documentos pertinentes.
3. Gerar plano, escopo de arquivos, critérios de aceite, riscos, testes e rollback.
4. Executar apenas ações cobertas pelo plano autorizado e registrar comandos, exit codes, diffs e evidências.
5. Atualizar estado, rastreabilidade, changelog e sincronização documental **se autorizada**.

## Limite e gate

Autonomia limitada à autorização específica.

## Saída

STATUS; OBJETIVO; DELTA; ARQUIVOS; EVIDÊNCIAS; DUPLO VERDE V1/V2; SECURITY; OBSIDIAN; HOSTING; RISCOS; APROVAÇÕES; NEXT_ACTION. Nunca declarar PASS sem evidência.
