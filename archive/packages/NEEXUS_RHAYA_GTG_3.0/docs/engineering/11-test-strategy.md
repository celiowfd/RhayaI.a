# Estratégia de qualidade, TDD e Duplo Verde

## Execução

Para cada requisito: teste RED (falha relevante observada), implementação GREEN, REFACTOR, contrato/evidência. Não existem resultados de teste de software desta entrega: são especificações e checks documentais.

## Verde 1 — comportamento

Unitários em domínios críticos, integração API↔SHARKIA, contratos OpenAPI, isolamento, permissões, idempotência, persistência, E2E web, voz/visão sob permissão. Android/PWA somente se entrar no escopo. Cobertura de referência ~80% do domínio após baseline aprovada; qualidade de cenários críticos tem prioridade.

## Verde 2 — engenharia

Typecheck strict, lint, format, build limpo com lockfile, testes SAST/SCA, segredos, dependências, threat model atualizado, logs sem PII. Estado sempre `PASS | FAIL | NOT_RUN | BLOCKED`; indisponibilidade de ferramenta não é PASS.

## Gauntlet QA

No máximo cinco iterações por subtarefa, diagnóstico após duas falhas equivalentes; registrar comando, versão, ambiente, exit code, testes, diff, falhas, mitigação e reteste. Não apagar ou flexibilizar testes para alcançar green. Teste só em ambiente autorizado.

## Evidências e gates

`docs/execution/Mx/PLAN.md`, `MANIFESTO.md`, `TESTES.md`, `RESULTADO.md`, `GATE.md`, `evidence/`; evidência pode apontar para logs/artefatos sob acesso seguro em vez de copiá-los com dados sensíveis. A aprovação humana precisa identificar autoridade, data, commit, versão, critérios e riscos aceitos.
