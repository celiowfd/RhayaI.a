# Deploy / Hosting — contratos de release

**Preferência:** Hostinger (Business/Unlimited informado anteriormente), **capacidade real não verificada**; VPS em avaliação. Consultar `hosting/00-index.md` e documentação oficial atual antes de decidir.

## Componentes

- SPA React/Vite: artefato estático `dist/` **somente se script/build real confirmar**.
- Next.js SSR: requer runtime apropriado, não tratar `.next` como export estático.
- Node API/Python FastAPI/worker PostgreSQL/modelos locais: validar suporte separado; VPS é candidato quando processo persistente, filas, WebSocket, workers ou containers não forem suportados no plano web.
- Android: artefatos APK/AAB construídos localmente/CI autorizado, não no hosting web.

## Gates H00–H05

`H00` inventário e conta/provedor; `H01` compatibilidade/ADR; `H02` build e ficha de deploy; `H03` staging e testes, backup/restauração; `H04` GO/NO-GO humano; `H05` monitoramento pós-deploy. H00–H05 são subgates M9/M10, **não** substituem os gates de marco.

## Política

Segredos em secret store; banco protegido sem porta pública; SSH chaves, menor privilégio, TLS, backup e restauração testados, rollback documentado. Não implantar/alterar DNS/comprar recursos/rodar `hostinger up` sem aprovação explícita e confirmação de destino. Build com lockfile e evidência de exit code. Código, UI estática e documentos têm políticas de publicação separadas.
