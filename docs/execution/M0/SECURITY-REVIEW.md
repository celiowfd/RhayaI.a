# M0 — Revisão de segurança da fundação

**Estado:** `PARTIAL / LOCAL_ONLY`  
**Escopo:** API Node local e contrato RHAYA → SHARKIA.

## Controles verificados

- Bind local em `127.0.0.1` por padrão.
- Limite de payload de 256 KiB.
- JSON obrigatório no endpoint de assistência.
- Limites de `request_id` e `message`.
- `context` restrito a objeto não-array.
- Respostas sem cache.
- `nosniff`, `DENY` e `no-referrer` presentes.
- Nenhum segredo ou credencial no código.
- Resposta mock não executa comandos nem acessa rede externa.

## Pendências

- Autenticação e autorização reais.
- Rate limiting persistente.
- CORS/CSP para a interface final.
- Auditoria de logs, retenção e PII.
- Threat model completo RHAYA/SHARKIA.
- SAST/SCA/secret scan em pipeline aprovado.

## Conclusão

A fundação é adequada apenas para smoke tests locais. Não está autorizada para
produção, exposição pública ou processamento de dados reais.
