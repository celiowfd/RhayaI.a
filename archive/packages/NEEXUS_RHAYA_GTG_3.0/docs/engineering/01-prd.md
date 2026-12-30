# PRD — Produto RHAYA (especificação inicial)

**Estado:** baseline proposta a confirmar na homologação M0/M1.

## Problema

Pessoas e organizações precisam de uma interface assistiva unificada que compreenda linguagem natural, ajude a planejar e execute ações **autorizadas**, em diferentes plataformas, mantendo transparência, segurança e continuidade.

## Proposta de valor

RHAYA é a assistente inteligente do NEEXUS; **SHARKIA CORE** coordena a inteligência. **PRIME** é seu agente companheiro e escudeiro visual, que ajuda a comunicar tarefas, cuidado e orientação, **sem autoridade superior**. Subagentes SHARK AGENTS especializam as operações.

## Públicos

Usuários individuais, profissionais e empreendedores inicialmente; equipes e organizações com identidade/tenant quando a necessidade B2B for contratada. Não presumir volume, orçamento nem multi-tenant já implementado.

## Escopo de marcos

- M0: engenharia e ambiente local, API/mock funcional, testes e aprovação da fundação.
- M1: interface RHAYA/PRIME, chat, estados, design system, responsividade.
- M2: SHARKIA, Model Gateway, autenticação e primeiro fluxo autorizado.
- M3: voz PT-BR e controle de sessão.
- M4: memória/Second Brain, consentimento e gestão de dados.
- M5: avatar RHAYA e PRIME visual, animações progressivas.
- M6: desktop Windows supervisionado.
- M7: agentes especializados.
- M8: visão com consentimento explícito.
- M9: web/cloud e ambiente de homologação.
- M10: integrações finais e release readiness.

## Não escopo do M0

Automação irrestrita do sistema, deploy de produção, captura contínua da câmera, acesso ao vault, integração real com Hermes/n8n/Paperclip, modelo 3D completo, Android nativo ou dados reais de clientes.

## Requisitos (iniciais, rastreados)

- `RF-001` Interface RHAYA fornece chat acessível e distingue demo de execução real.
- `RF-002` SHARKIA aceita operações autenticadas e aplica escopo/permissões.
- `RF-003` PRIME aparece como mascote companheiro com ações limitadas às capacidades concedidas.
- `RF-004` Voz PT-BR requer ativação e indicador explícito de captação.
- `RF-005` Second Brain oferece leitura, edição, exclusão e retenção controladas.
- `RF-006` Agentes executam ferramentas somente via política SHARKIA.
- `RF-007` Câmera/tela exigem autorização granular e indicação ativa.
- `RF-008` Sessões e tarefas possuem estados auditáveis.
- `RNF-001` Segurança desde o backend, segredos protegidos e proteção a dados.
- `RNF-002` Acessibilidade alvo WCAG 2.2 AA, verificada por testes.
- `RNF-003` Execução reprodutível local com relatório de comandos/exit codes.
- `RNF-004` Deploy requer compatibilidade comprovada e aprovação humana.
- `RNF-005` Contratos versionados e documentação reconciliada.

## Critério de produto

Um recurso é entregue somente com evidência de funcionamento em seu ambiente, testes pertinentes, ausência de bloqueadores críticos e aprovação humana do marco.
