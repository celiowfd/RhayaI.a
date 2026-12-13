# M0 — Matriz de testes

## Estado atual

A fundação mínima possui testes Node executados: **2 passaram, 0 falharam,
exit code 0**. O smoke test local também confirmou `/health=200`, assistência
mock SHARKIA e rejeição de payload inválido (`400`). A sintaxe Python do
SHARKIA foi compilada em memória com sucesso. Os testes de aplicação completa
permanecem `NOT_RUN`.

## V1 — funcional e contratos

- Payload válido do fluxo RHAYA → API → SHARKIA → mock CARCHA: `NOT_RUN`.
- Payload inválido e erros versionados: `NOT_RUN`.
- Autorização server-side e origem não permitida: `NOT_RUN`.
- Timeout/falha segura do SHARKIA: `NOT_RUN`.

## V2 — engenharia e segurança

- Build, lint e typecheck: `NOT_RUN`.
- SAST, SCA e secret scan: `NOT_RUN`.
- CSP/CORS/CSRF, IDOR/BOLA e rate limit: `NOT_RUN`.
- Auditoria de Skills/agentes/open source: `IN_PROGRESS_READ_ONLY`.

Nenhum `NOT_RUN`, `BLOCKED` ou `FAIL` é contado como PASS.
