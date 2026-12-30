# Domínio — RHAYA / SHARKIA

## Entidades propostas

- `User`: identidade verificada e preferências.
- `Workspace`: escopo individual ou organizacional.
- `Conversation` e `Message`: histórico e contexto.
- `ExecutionTask`: objetivo, estado, owner, idempotency key, limites e auditoria.
- `AgentInvocation`: especialista delegado, ferramentas concedidas, resultado.
- `MemoryRecord`: conteúdo, proveniência, consentimento, retenção e owner.
- `Approval`: ação sensível, autoridade, validade e decisão.
- `CapabilityGrant`: permissão temporária/limitada de ferramenta.
- `AvatarPersona`: representação RHAYA/PRIME, sem privilégios implícitos.
- `AuditEvent`: quem, o quê, quando, resultado e correlação sanitizada.

## Invariantes

1. `SHARKIA CORE` autoriza/coordena; PRIME não executa operações privilegiadas por identificação visual.
2. Todo recurso protegido possui escopo de usuário e workspace quando pertinente.
3. Aprovação humana é vinculada a operação/recurso específicos, não é autorização geral.
4. `ExecutionTask` tem estados `PENDING, VALIDATING, RUNNING, WAITING_APPROVAL, COMPLETED, FAILED, CANCELLED` e transições verificáveis.
5. Memórias não são gravadas de forma silenciosa sem base/controle aplicáveis; exclusão e revisão devem ser possíveis.
6. Conteúdo de ferramentas/LLMs é não confiável até validado por schema e política.

## Casos de uso

`UC-001` enviar mensagem; `UC-002` consultar estado de execução; `UC-003` aprovar ação; `UC-004` ativar/desativar voz; `UC-005` consultar/editar/excluir memória; `UC-006` acionar assistente PRIME dentro de permissão limitada; `UC-007` delegar a SHARK AGENT; `UC-008` conceder acesso temporário à tela; `UC-009` exportar dados e auditar ações.

**Não concluído:** modelo de domínio é proposta. Validar com casos reais e requisitos M0–M2.
