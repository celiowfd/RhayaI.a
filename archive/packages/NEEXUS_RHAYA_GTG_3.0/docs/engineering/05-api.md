# API e contratos (proposta, não implementação)

**Versão alvo:** `/v1` | **Autenticação:** token/sessão verificado no servidor | **tenant/workspace:** inferir de credenciais verificadas, nunca confiar em IDs arbitrários no body.

## Conversa

`POST /v1/conversations/{conversationId}/messages`

```json
{
  "message": "Organize minhas tarefas de hoje",
  "idempotencyKey": "uuid-gerado-no-cliente"
}
```

Resposta proposta `202 Accepted`, com tarefa de processamento assíncrono:

```json
{
  "taskId": "uuid",
  "status": "PENDING",
  "conversationId": "uuid"
}
```

`GET /v1/tasks/{taskId}` retorna estado e resultado somente se autorizado; `POST /v1/tasks/{taskId}/approvals` exige credenciais e aprovação específica.

## Erros

Padrão **Problem Details** com códigos sem revelar logs internos, tokens ou prompts. `400/422` entrada inválida, `401` autenticação ausente, `403` acesso negado, `404` recurso inexistente ou não visível, `409` idempotência/conflito, `429` limite, `5xx` falha. `correlationId` sanitizado para suporte.

## Controles

- Versionamento explícito; schema validation; paginação; rate limiting; cancelamento; idempotência; timeout.
- Integração entre Application API e SHARKIA via contrato interno tipado; não expor endpoint SHARKIA diretamente à internet.
- WebSocket/SSE, se aprovados, revalidam autorização em sessão e eventos; não autenticar somente a conexão inicial e esquecer expiração.
- Antes de implementação, consolidar `openapi.yaml`, testes de contrato e ADRs conforme o repositório existente.
