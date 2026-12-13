# Revisão de transposição: Master Genérico 3.0 → GTG RHAYA 3.0

| Regra no documento recebido | Resultado RHAYA | Decisão |
|---|---|---|
| MASTER-PROMPT + AGENTS + CLAUDE | Adotada | Master na raiz; aliases curtos sem cópia |
| SDD, TDD, Antivibe, Duplo Verde | Adotada | Requisito transversal M0–M10 |
| Documentação 00–22 | Adotada | Documentos-proprietários em `docs/engineering/` |
| F00–F11 | Mapeada | Manter M0–M10 como roadmap oficial |
| Android Java | Condicional | Apenas quando aprovado por ADR de produto |
| Java/Spring Boot backend | Não importada como obrigação | Manter Node API + Python SHARKIA |
| Firebase, MariaDB, WordPress | Condicional | Não duplicar fontes de dados nem substituir PostgreSQL por padrão |
| Hostinger discovery | Adotada | H00–H05 como subgates; conta real não verificada |
| Obsidian vault | Adotada condicional | Espelho read-first, path literal, status PENDING |
| NeexusSkill E:\GITHUB\Space_CFWD | Candidata | Registro e auditoria sem instalar/ativar |
| Perfil Mano Davin | NOT_IMPORTED | Fonte original ausente, não inventar regras |
| Skills públicas Skill Prime | Não migrada como identidade do produto | RHAYA não é Nexus Q Prime |
| Invisibilidade tecnológica | Adaptada | UI acessível; diagnósticos explícitos para admins permitidos |
| PRIME Shark | Integrada como papel de produto | Mascote/escudeiro, não substitui SHARKIA |
| Integrações Hermes/n8n/Paperclip | Preservadas M10 | Backend, opt-in, contratos, sem duplicação da orquestração |

## Bloqueios que não impedem documentação

- Sem acesso à unidade `E:`; não declarar inventário Git real.
- Sem aprovação de instalação, uso do vault ou conta Hostinger.
- Ausência do conteúdo do perfil Mano Davin; registrar NOT_IMPORTED.
- Compatibilidade Android/Hostinger/WordPress e custo permanecem UNKNOWN até necessidade e discovery.

## Contrato da próxima sessão

Ler este relatório e o `MASTER-PROMPT.md`. Executar `START` e `PLAN M0` localmente. Não migrar sem revisão do diff se o repositório já contiver GTG 2.0 ou estados humanos.
