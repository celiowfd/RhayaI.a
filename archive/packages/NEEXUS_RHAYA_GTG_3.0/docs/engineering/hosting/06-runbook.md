# Runbook de publicação (proposta)

H00 identificar conta/plano → H01 comprovar compatibilidade/ADR → H02 build limpo+hash/ficha → H03 staging+contratos/TLS/backup/rollback → H04 GO/NO-GO humano → H05 smoke test/monitoramento.

Nunca publicar diretamente com `START`, `RESUME`, `hostinger up`, CLI/API, push com auto-deploy ou mudanças DNS sem aprovação. Confirmar destino e segredos, reduzir acesso e preservar release anterior.
