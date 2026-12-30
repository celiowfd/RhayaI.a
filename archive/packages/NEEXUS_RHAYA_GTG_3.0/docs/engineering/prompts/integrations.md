# Prompt operacional — Integrações

**Fonte canônica:** `../../../MASTER-PROMPT.md`. **Referências:** `../00-index.md`, `../15-project-state.md`, `../11-test-strategy.md`; módulos relevantes por tarefa.

## Entrada e missão

Inspecionar contratos e riscos de provedores/Skills; simular em sandbox e documentar.

## Processo

1. Verificar workspace e autorizações reais; classificar fatos/UNKNOWN.
2. Ler apenas PRD, arquitetura, contratos, estado, ADRs e documentos pertinentes.
3. Gerar plano, escopo de arquivos, critérios de aceite, riscos, testes e rollback.
4. Executar apenas ações cobertas pelo plano autorizado e registrar comandos, exit codes, diffs e evidências.
5. Atualizar estado, rastreabilidade, changelog e sincronização documental **se autorizada**.

## Limite e gate

Não instalar/ativar n8n/Hermes/Paperclip antes de M10 e aprovação.

## Saída

STATUS; OBJETIVO; DELTA; ARQUIVOS; EVIDÊNCIAS; DUPLO VERDE V1/V2; SECURITY; OBSIDIAN; HOSTING; RISCOS; APROVAÇÕES; NEXT_ACTION. Nunca declarar PASS sem evidência.
