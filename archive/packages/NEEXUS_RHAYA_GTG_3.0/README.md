# NEEXUS / RHAYA — GTG 3.0

**Tipo:** pacote de especificações, prompts e governança (Markdown).  
**Status:** proposta técnica para revisão; não instalada nem homologada no repositório local.  
**Origem:** adaptação do texto fornecido “NEEXUS SKILL PRIME — MASTER APP DEVELOPMENT ENGINE”, versão 3.0.0, para o produto RHAYA, preservando a autoridade humana e o roadmap M0–M10.  
**Workspace de referência (informado):** `E:\GITHUB\RhayaI.a` (não acessível nesta sessão).

## Instalação sem sobrescrita

1. Extraia este ZIP **em uma pasta temporária**.
2. Execute `git status` no workspace real e salve um backup antes da integração.
3. Compare os arquivos existentes. Trate `docs/prompts/ESTADO.json`, aprovações e ADRs pré-existentes como dados históricos: **nunca substitua automaticamente**.
4. Copie os arquivos aprovados para a raiz do repositório, preservando a estrutura relativa.
5. Abra `MASTER-PROMPT.md` e leia `docs/engineering/00-index.md`.
6. Envie o comando de início de `docs/prompts/START-RHAYA.md` ao agente com acesso local.

Este pacote é **documentação para orientar executores de código**, não uma implementação funcional da RHAYA. A existência de documentos não demonstra que testes, builds ou deploys tenham ocorrido.

## Autoridade e conflitos

1. Políticas do ambiente e aprovações humanas explícitas.
2. Decisões humanas registradas/ADRs aprovadas e requisitos oficiais.
3. `MASTER-PROMPT.md` (protocolo canônico).
4. Documentos proprietários em `docs/engineering/`.
5. Prompts M0–M10 e adaptadores de ferramenta, sempre subordinados.

Em conflito substantivo, interrompa somente a alteração afetada; produza ADR e solicite decisão.

## Identidade preservada

NEEXUS = ecossistema; RHAYA = assistente multimodal e interface; SHARKIA CORE = único orquestrador; PRIME = personagem/escudeiro integrado à experiência; CARCHA/TIGRA/SPHYRA/MAKO/AZURA = agentes especializados. Hermes/n8n/Paperclip = integrações internas **futuras**. O texto de origem é uma metodologia reutilizável; não transfere a marca PrimeSoft, Nexus Q Prime ou o produto Skill Prime para a interface RHAYA.

## Conteúdo

- `MASTER-PROMPT.md`: política canônica e contrato de execução.
- `AGENTS.md`, `CLAUDE.md`, `.agent/prompts/master-starter.md`: apontadores, sem duplicar regras.
- `docs/engineering/00-index.md` a `22-references.md`: engenharia e continuidade.
- `docs/engineering/hosting/`: documentação de compatibilidade e deploy.
- `docs/prompts/marcos/M0.md` a `M10.md`: prompts por marco.
- `docs/engineering/prompts/`: prompts operacionais por atividade.
- `docs/engineering/adr/`: propostas de ADR para decisões ainda não ratificadas.
- `docs/engineering/reference/MASTER-ENGINE-ORIGINAL.md`: transcrição da especificação fornecida para rastreabilidade.
- `docs/engineering/REVISAO-GTG3.md`: matriz de transposição, conflitos e pendências.

**Próximo comando:** `START` em modo inventário/bootstrap M0, sem escrita destrutiva ou publicação.

## Atualização do caminho local

Leia [`WORKSPACE-ATUALIZADO.md`](WORKSPACE-ATUALIZADO.md) antes de começar. O caminho oficial de referência informado é `E:\GITHUB\RhayaI.a`; o estado do repositório precisa ser verificado no Windows.
