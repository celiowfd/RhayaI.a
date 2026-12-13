# M2 — SHARKIA, identidade e primeiro fluxo autorizado

**Estado:** `PLANNED`  
**Dependência:** M1 aprovado e interface local validada.

## Objetivo

Introduzir identidade e autorização server-side, mantendo SHARKIA como único
orquestrador e impedindo que a UI ou PRIME concedam privilégios.

## Ordem de desenvolvimento

1. Definir modelo de sessão e identidade.
2. Definir autorização mínima por capacidade.
3. Adicionar correlação, idempotência e estados de tarefa.
4. Implementar gateway interno SHARKIA mockado.
5. Adicionar testes de acesso permitido, negado e escopo incorreto.
6. Só depois avaliar provedor de identidade ou persistência.

## Não escopo automático

OAuth real, credenciais, banco gerenciado, provedor externo, ferramentas de
sistema, execução de shell, MCPs e deploy.

## Gate

M2 só avança para integração externa após contrato, threat model, testes
negativos e aprovação humana específica.
