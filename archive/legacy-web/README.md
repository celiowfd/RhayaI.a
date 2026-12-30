# RHAYA Command Center — M1 Local

Interface estática local sem dependências de frontend, alinhada aos tokens
canônicos do `BRAND-BOOK.md` (GTG 3.1).

## Como executar localmente

1. Suba o orquestrador SHARKIA Python:
   `npm run start:sharkia` (ou `python -B services/sharkia/app.py`)
2. Em outro terminal, suba a API Node:
   `npm run start:api` (ou `node apps/api-node/src/server.mjs`)
3. Sirva a raiz do repositório por HTTP local (ex.: `python -m http.server 4173`)
   e abra `http://127.0.0.1:4173/apps/web/`.
4. No campo **Token local de desenvolvimento**, informe `rhaya-local-dev` (ou
   o valor configurado em `RHAYA_DEV_TOKEN`). Nunca usar token de dev em
   produção.

O fluxo é explicitamente mock/demo (SHARKIA -> mock CARCHA) e não acessa
microfone físico nem executa ações externas.
