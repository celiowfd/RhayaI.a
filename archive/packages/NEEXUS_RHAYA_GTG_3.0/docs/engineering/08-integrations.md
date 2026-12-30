# Integrações — NEEXUS/RHAYA

## Limites

- M0–M2: adaptadores mock/locais, interfaces tipadas e contratos testáveis.
- M10: n8n (VPS quando contratado), Hermes (local conforme avaliação) e Paperclip (posterior), sempre por adaptadores backend e autorização explícita.
- Skill registry NeexusSkill: candidato de referência informado no prompt de origem `E:\GITHUB\Space_CFWD`; **não verificado**, leitura somente após permissão.
- Provedores de LLM: via Model Gateway, política de dados, timeout, rate limit, custo e logs sanitizados.
- Integrações PrimeSoft, WordPress, Firebase ou outros sistemas: não presumir endpoints nem escopo; exigir contrato de identidade/autorização e ADR.

## Invariantes

SHARKIA é único ponto lógico de orquestração. Hermes, n8n e Paperclip não substituem SHARKIA nem aparecem como produtos visuais RHAYA. `PRIME` é o companheiro/escudeiro da RHAYA e não confere acesso administrativo, inclusive quando solicita ações por voz.

## Prontidão por conector

Origem, versão, licença, contrato de entrada/saída, escopos e secrets, caso de erro, audit trail, rate limits, testes positivos/negativos, rollback e autorização humana antes da ativação externa.
