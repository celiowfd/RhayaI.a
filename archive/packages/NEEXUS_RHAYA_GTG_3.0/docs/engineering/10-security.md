# Security Policy e Threat Model inicial

**Situação:** exigências de segurança documentadas, ainda sem auditoria executada no repositório local.

## Cinco portas (obrigatórias)

1. Escopo e isolamento por usuário/workspace/tenant quando aplicável.
2. Autorização exclusivamente server-side para operações sensíveis.
3. Proteção anti-IDOR/BOLA em toda leitura/escrita de recursos.
4. Segredos protegidos e ausentes de cliente, logs e repositório.
5. Entrada/saída segura (XSS, SQL injection, command injection, prompt injection).

## STRIDE adaptado

| Ameaça | Controles planejados | Teste negativo |
|---|---|---|
| Spoofing | Sessão verificada, autenticação e MFA administrativo condicional | Token inválido/expirado |
| Tampering | Schemas, integridade, idempotência | Payload modificado |
| Repudiation | Audit trail com correlação | Operação sem registro |
| Information disclosure | Autorização, minimização, logs sanitizados | Acesso cruzado por workspace |
| Denial of service | Rate limit, timeout e quotas | Abuso de requisições |
| Elevation | Permissões, allowlists, approvals | Ação PRIME/LLM sem capability grant |

## LGPD e dados de voz/visão

Base legal e finalidade documentadas para memória, áudio e câmera; captura sob consentimento/autorização pertinente com indicador visível e desativação. Retenção, exportação e exclusão sob contrato. Não enviar material pessoal a provedores externos sem política e aviso adequados.

## CI/QA e operações

SAST, SCA, secret scanning, SBOM se disponível, DAST em ambiente próprio/autorizado; nenhuma vulnerabilidade crítica/alta sem correção ou exceção formal adequada a release; auditoria de segredos seguida de rotação quando expostos. Sandbox não-root quando viável; aprovação humana para ações destrutivas e infraestrutura.

## Perfil Mano Davin

**NOT_IMPORTED:** o prompt de origem exige localizar material original autorizado; não há conteúdo desse perfil nesta entrega. Não alegar autoria, conformidade ou controles específicos não fornecidos.
