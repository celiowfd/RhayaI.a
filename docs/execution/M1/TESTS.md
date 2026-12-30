# M1 — Testes e resultado do protótipo local

**Atualização:** 2026-12-29 | **Estado:** `VERIFIED` (protótipo HTML/CSS/JS local; pendente stack React/Vite/TS e `G-M1`)

## Verificado

- `apps/api-node/test/web-ui.test.mjs`: valida helpers puros, rótulo `SHARKIA/CARCHA (mock)`, mensagens de erro sem vazamento, `lang="pt-BR"`, `aria-live="polite"`, `role="status"`, ausência de `innerHTML` e ausência de tokens dev hardcoded no código público.
- Tokens e assets atualizados para `BRAND-BOOK.md` (`rhaya-official.jpg`, `rhaya-mark.svg`, `prime-mark.svg`).
- Controle `#voice-consent` conectado de verdade aos endpoints `/v1/sessions` e `/v1/sessions/:id/voice-consent`.
- `node --check apps/web/app.js` executado com `exit code 0`.

## Pendente para G-M1 completo

- Migrar interface local para `React + Vite + TypeScript` estrito quando autorizado.
- Testes E2E em navegador real (Playwright) e auditoria WCAG 2.2 AA automatizada/manual em 360px+.
