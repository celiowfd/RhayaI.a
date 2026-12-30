# M0 — Gate humano

**Atualização:** 2026-12-30 | **Estado:** `HUMAN_APPROVED` (baseline local M0)

A fundação local M0 foi reconciliada sob **GTG 3.1.0**, validada ponta a ponta
entre API Node e SHARKIA Python (mock CARCHA) e homologada pelo responsável em
2026-12-30 antes da migração de stack.

## Decisões registradas

1. Reconciliação documental e arquivamento reversível em `archive/` homologados.
2. Fundação local M0 (`G-M0`) aprovada com `npm run check` (`exit 0`) e
   `npm test` (`21/21` Node + `4/4` Python, `exit 0`).
3. Autorizada a instalação local de dependências da stack alvo (`React + Vite + TS`
   e `FastAPI`) em ambiente do projeto (sem instalação global nem deploy).
