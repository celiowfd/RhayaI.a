# AGENTS.md — Adaptador de execução RHAYA

Leia `MASTER-PROMPT.md` (GTG 3.1.0) como fonte canônica de engenharia. Consulte
`docs/engineering/00-index.md`, `docs/engineering/15-project-state.md` e o
marco ativo em `docs/prompts/marcos/`.

Este arquivo não duplica políticas. Conflitos devem ser registrados como ADR e
submetidos à decisão humana. Nenhum comando `START`, `RESUME` ou `PLAN` autoriza
deploy, instalação global, operações destrutivas ou alteração de serviços
externos.

Estado atual: `G-M0` e `G-M1` locais homologados em 2026-12-30; autorizada a
migração para stack alvo local (`React + Vite + TypeScript` e `FastAPI`) com
persistência mantida em memória RAM (`ADR-002` adiado). Produção, integrações
externas e deploy continuam bloqueados.
