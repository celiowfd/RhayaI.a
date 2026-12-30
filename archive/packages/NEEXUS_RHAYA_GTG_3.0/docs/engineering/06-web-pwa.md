# RHAYA Web e PWA

## Web inicial (M1)

React + Vite + TypeScript estrito, UI responsiva e tokens RHAYA. Componentes: `RhayaHeader`, `RhayaChat`, `RhayaAvatarFallback`, `PrimeCompanion`, `TaskStatus`, `PermissionPrompt`, `ErrorState`. O PRIME não deve confundir o usuário: a função de escudeiro é assistiva e nunca substitui controles de consentimento.

## Estados obrigatórios

`idle`, `listening` (quando real), `processing`, `speaking`, `awaiting_approval`, `error`, `offline`. Simulações devem exibir aviso claro. Controles falsos ou efeitos não implementados não são permitidos.

## PWA (condicional)

Apenas se PRD justificar: manifest e service worker sob HTTPS, cache versionado, estratégia de atualização, IndexedDB, fila offline, política de dados sensíveis, logout e troca de tenant. Nunca cachear por padrão gravações, segredos ou memórias privadas. Testar modo offline, retorno de rede, múltiplas abas e conflitos.

## Critérios

WCAG 2.2 AA como objetivo verificável, keyboard-only, leitores de tela, foco, contraste, reflow, responsividade, proteção XSS e ausência de credenciais no bundle.
