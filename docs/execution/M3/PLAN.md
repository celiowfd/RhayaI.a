# M3 — Voz PT-BR e controle de sessão

**Estado:** `IMPLEMENTED_UNVERIFIED` (rascunho/mock local protegido por API; aguardando fechamento formal `G-M2` e `PLAN M3`)

## Entregue como protótipo local

- Ciclo `CREATED -> ACTIVE <-> PAUSED -> ENDED` e `EXPIRED`.
- Consentimento de voz separado do estado da sessão, com revogação automática na expiração.
- `MockAsrAdapter` e `MockTtsAdapter` em `pt-BR` sem hardware físico (`captured: false`, `generated: false`).
- Endpoints `/v1/sessions*` e `/v1/voice/*` agora exigem capability, ownership por `subject`, sessão `ACTIVE` e `consent.voice === true`.
- Checkbox `#voice-consent` da UI local conectado ao endpoint real de sessão.

## Não escopo / pendências para G-M3

- Microfone real, ASR/VAD/TTS reais, barge-in, medição de latência em hardware e gravação/streaming.
- Fechamento prévio de `G-M0`, `G-M1` e `G-M2`.
