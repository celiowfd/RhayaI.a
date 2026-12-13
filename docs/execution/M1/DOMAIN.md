# M1 — Recorte de domínio

## Objetos usados na interface

- `SessionView`: estado visual sem autoridade de segurança.
- `ConversationDraft`: texto ainda não enviado.
- `MessageView`: mensagem sanitizada e marcada como `mock` ou `real`.
- `TaskView`: estado somente leitura de uma execução autorizada.
- `PersonaView`: RHAYA/PRIME, sem permissões implícitas.

## Invariantes

1. A UI nunca presume que PRIME tem privilégio.
2. Demo/mock é sempre identificado na resposta.
3. Erros mostram orientação segura, não detalhes internos.
4. O cliente não decide autorização, tenant ou identidade.
5. Toda ação futura deve ser associada a uma tarefa e a uma política SHARKIA.
