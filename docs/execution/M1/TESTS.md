# M1 — Testes e resultado (React + Vite + TypeScript)

**Atualização:** 2026-12-30 | **Estado:** `HUMAN_APPROVED` em `apps/command-center` (ver `GATE.md`)

## Verificado

- `npm run typecheck --workspace=@rhaya/command-center` (`tsc --noEmit`): `exit code 0`.
- `npm run build --workspace=@rhaya/command-center` (`vite build`): `exit code 0`.
- `npm run test:ui` (`vitest run` + `@testing-library/react`): **4/4 testes PASS** (`App.test.tsx`).
- `apps/api-node/test/web-ui.test.ts`: verifica `lang="pt-BR"`, `aria-live="polite"`, `role="status"`, ausência de `dangerouslySetInnerHTML` e ausência de tokens hardcoded.
- Tokens visuais e assets oficiais copiados para `apps/command-center/public/brand/`.

## E2E e acessibilidade

- `npm run test:e2e`: 10/10 (desktop e 360px), com axe WCAG 2.2 AA.
- Não verificado: leitor de tela manual e navegadores além de Chromium.
