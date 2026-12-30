# M1 — Manifesto, resultado e gate

**Atualização:** 2026-12-30 | **Estado:** `HUMAN_APPROVED` (protótipo local M1; migrando para React + Vite + TS)

## Artefatos

- `apps/web/index.html`, `apps/web/styles.css`, `apps/web/app.js`, `apps/web/README.md`
- `brand/final/design-tokens.css`, `design-tokens.json`, `brand-guidelines.md`, `logos/*.svg`, `characters/*`
- `apps/api-node/test/web-ui.test.mjs`
- `.impeccable/config.json` (triagem visual: contrast/glow/typography corrigidos; exceção de fontes `Space Grotesk` e `Inter` registrada)

## Gate M1

Protótipo local M1 homologado em 2026-12-30. Próxima etapa autorizada: migrar a
interface para `apps/command-center` (`React + Vite + TypeScript` estrito) com
testes Vitest mantendo os tokens e controles aprovados.

## Homologação G-M1 da versão React (2026-12-30)

- **Decisão:** `HUMAN_APPROVED`, dada pelo responsável do projeto na sessão de 2026-12-30,
  ao selecionar o item "Homologar o G-M1 na versão React" da lista de próximos passos.
- **Base avaliada:** branch `feat/m2-stack-ts-fastapi`, `apps/command-center`.
- **Evidência:** Vitest (componentes) e Playwright + axe (`apps/command-center/e2e`),
  10/10 em Chromium desktop e 360px, tags WCAG 2.0 a 2.2 A/AA sem violações.
- **Fora da verificação:** leitor de tela manual, outros navegadores e dispositivos físicos.
- **Rollback:** `git revert` dos commits da branch; a UI estática segue em `archive/legacy-web/`.
