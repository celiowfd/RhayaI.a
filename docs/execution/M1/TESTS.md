# M1 — Testes e resultado (React + Vite + TypeScript)

**Atualização:** 2026-12-30 | **Estado:** `VERIFIED` em `apps/command-center` (protótipo anterior homologado; nova UI React aguarda confirmação final `G-M1` / Playwright E2E)

## Verificado

- `npm run typecheck --workspace=@rhaya/command-center` (`tsc --noEmit`): `exit code 0`.
- `npm run build --workspace=@rhaya/command-center` (`vite build`): `exit code 0`.
- `npm run test:ui` (`vitest run` + `@testing-library/react`): **4/4 testes PASS** (`App.test.tsx`).
- `apps/api-node/test/web-ui.test.ts`: verifica `lang="pt-BR"`, `aria-live="polite"`, `role="status"`, ausência de `dangerouslySetInnerHTML` e ausência de tokens hardcoded.
- Tokens visuais e assets oficiais copiados para `apps/command-center/public/brand/`.

## Pendente para fechamento completo M1

- E2E em navegador real (Playwright) e auditoria manual de acessibilidade WCAG 2.2 AA em 360px+.
