# M1 — PRD executável inicial

**Estado:** `PROPOSED / READY_FOR_HUMAN_REVIEW`

## Objetivo

Entregar a primeira experiência visual local da RHAYA: uma interface de chat
acessível, responsiva e segura, distinguindo claramente simulação de execução
real. PRIME comunica estados e ajuda contextual; SHARKIA continua invisível
como orquestrador.

## Requisitos M1

- `M1-RF-001`: exibir identidade RHAYA e estado da sessão.
- `M1-RF-002`: enviar mensagem para o endpoint local mock.
- `M1-RF-003`: mostrar estados `idle`, `sending`, `success` e `error`.
- `M1-RF-004`: indicar quando uma resposta é mock/demo.
- `M1-RF-005`: PRIME pode orientar, mas não aprova nem executa ações.
- `M1-RNF-001`: teclado, foco, labels e contraste compatíveis com WCAG 2.2 AA.
- `M1-RNF-002`: nenhuma credencial ou segredo no cliente.
- `M1-RNF-003`: falhas da API não expõem stack trace ou dados internos.

## Não escopo

Autenticação real, voz, memória persistente, câmera, agentes externos, dados
reais, pagamento, publicação e deploy.

## Aceite

O M1 será aceito quando o fluxo de chat local passar os testes funcionais,
negativos, acessibilidade manual planejada e contrato, com V1/V2 registrados e
aprovação humana vinculada ao diff.
