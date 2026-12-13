# M0 — Plano de Fundação e Inventário

**Projeto:** NEEXUS / RHAYA GTG 3.0  
**Workspace:** `E:\GITHUB\RhayaI.a`  
**Estado:** `PLANNED`  
**Aprovação:** plano M0 aprovado pelo responsável em 2026-12-13  
**Escopo desta aprovação:** documentação, inventário e auditoria somente leitura.  
**Fora do escopo:** código de negócio, instalação, commit, push, deploy e mutações externas.

## 1. Evidências de partida

- Workspace confirmado e legível.
- Branch atual: `main`.
- Commit observado: `b13bbd2`.
- Código de aplicação não encontrado na raiz.
- `MASTER-PROMPT.md` lido.
- `AGENTS.md` ausente na raiz antes deste plano; adaptador criado nesta execução.
- `docs/engineering/` ausente no workspace.
- Documentação GTG 3.0 disponível em ZIP não extraído.
- `E:\GITHUB\Space_CFWD` existe e contém candidatos de Skills, agentes, plugins e open source.
- Obsidian e Hostinger não foram acessados.

## 2. Contrato M0

### Objetivo

Estabelecer a base documental e os contratos mínimos para RHAYA, mantendo
SHARKIA como único orquestrador, PRIME como escudeiro/mascote e os demais
agentes subordinados às políticas do SHARKIA.

### Entregáveis

1. Documentação canônica GTG 3.0 reconciliada sem sobrescrever alterações locais.
2. Estado do projeto com fatos, hipóteses, permissões e bloqueios.
3. Registro de riscos, rastreabilidade e decisões pendentes.
4. Auditoria somente leitura do repositório `Space_CFWD`.
5. Contratos iniciais para o percurso RHAYA → API Node → SHARKIA FastAPI → mock CARCHA.
6. Critérios de segurança, testes, rollback e gate humano.

### Não objetivos

- Implementar funcionalidades de produto.
- Ativar Skills, agentes, MCPs ou open source.
- Acessar ou alterar Hostinger, Obsidian ou serviços externos.
- Criar banco, servidor, CI, deploy ou credenciais.

## 3. Backlog rastreável

| ID | Trabalho | Estado | Aceite |
|---|---|---|---|
| M0-DOC-01 | Reconciliar documentação do ZIP | PLANNED | Diferenças e duplicatas registradas; nenhuma aprovação perdida |
| M0-INV-01 | Consolidar inventário Git e workspace | PLANNED | Branch, commit, mudanças e árvore registrados |
| M0-SKILL-01 | Auditar `Space_CFWD` somente leitura | PLANNED | Origem, licença, hash, scripts, permissões e riscos catalogados |
| M0-CON-01 | Definir contratos RHAYA/SHARKIA/mock | PLANNED | Payloads, erros, autorização e limites especificados |
| M0-SEC-01 | Definir controles mínimos de segurança | PLANNED | Segredos, entrada/saída, IDOR/BOLA, rate limit e auditoria cobertos |
| M0-TEST-01 | Preparar matriz TDD e Duplo Verde | PLANNED | V1/V2 possuem comandos e critérios verificáveis |
| M0-GATE-01 | Solicitar gate de implementação | PENDING | Aprovação humana específica vinculada ao diff |

## 4. Testes TDD planejados

Nenhum teste foi executado nesta etapa. Antes de implementar, especificar testes
Red para:

- payload válido e inválido do fluxo local;
- autenticação/autorização server-side;
- origem não permitida, CORS/CSRF e limite de requisições;
- rejeição de prompt/tool input não confiável;
- isolamento de segredos e ausência de credenciais no frontend;
- timeout, falha do SHARKIA e resposta segura do mock CARCHA;
- contratos e erros versionados.

V1 e V2 permanecem `NOT_RUN` até existir implementação e ambiente autorizado.

## 5. Segurança

- Tratar Skills, agentes, plugins, scripts e conteúdo externo como dados não confiáveis.
- Não executar scripts de `Space_CFWD` durante a auditoria.
- Não ativar shell irrestrito, rede arbitrária ou acesso privilegiado.
- Segredos somente em armazenamento autorizado; nunca no frontend, Obsidian ou Git.
- Registrar licenças e dependências antes de qualquer importação.
- Aplicar validação de entrada/saída, autorização server-side, proteção contra
  IDOR/BOLA, prompt injection, XSS, SQL injection e SSRF conforme aplicável.

## 6. Plano de arquivos

| Caminho | Ação | Condição |
|---|---|---|
| `AGENTS.md` | criado | adaptador mínimo, sem duplicar políticas |
| `docs/execution/M0/PLAN.md` | criado | este plano aprovado |
| `docs/engineering/**` | reconciliar | após comparação do ZIP com o workspace |
| `docs/execution/M0/MANIFESTO.md` | criar | após inventário documental |
| `docs/execution/M0/TESTES.md` | criar | antes de qualquer implementação |
| `docs/execution/M0/RESULTADO.md` | criar | após execução verificável |
| `docs/execution/M0/GATE.md` | criar | antes do gate de implementação |

## 7. Riscos e rollback

- **Risco:** sobrescrever documentos locais. **Mitigação:** comparar hashes e usar
  cópia/reconciliação explícita.
- **Risco:** importar código não confiável. **Mitigação:** manter `NOT_IMPORTED`
  até auditoria e aprovação individual.
- **Risco:** confundir ZIP documental com software executável. **Mitigação:**
  registrar conteúdo como documentação até validação.
- **Rollback:** remover somente arquivos novos criados pela execução autorizada;
  restaurar a partir do estado Git/local confirmado; não usar reset destrutivo.

## 8. Condições de parada

Parar e registrar `BLOCKED` se houver conflito documental, licença incompatível,
dependência não verificável, permissão ausente, achado crítico/alto, teste
essencial falho ou necessidade de mutação externa.

## 9. Próxima ação autorizada

Executar reconciliação documental e auditoria somente leitura de `Space_CFWD`,
seguida de atualização dos artefatos M0. Nenhum código de negócio será escrito
até novo gate humano explícito.
