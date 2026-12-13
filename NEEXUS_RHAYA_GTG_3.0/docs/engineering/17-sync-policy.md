# Política de sincronização — Obsidian

**Fonte autoritativa:** repositório RHAYA. **Espelho opcional:** vault informado `D:\CWFD\Obsidian\CFWD Obisidian`, **não verificado**. WSL candidato `/mnt/d/CWFD/Obsidian/CFWD Obisidian`, sujeito à montagem real.

## Escopo e segurança

- Escrever apenas em `Projetos/<slug>--<id-estavel>/`, com autorização específica. Canonicalizar paths, recusar symlink/junction escape e não alterar `.obsidian` nem outros projetos.
- Inventariar exclusões: `.git`, `.env*`, `node_modules`, dumps, credenciais, keystores, tokens, PII, logs confidenciais, código integral por padrão.
- Enviar do projeto para o vault; notas pessoais do vault ficam em `inbox/` e só retornam via revisão.
- Lock → ler manifesto anterior → comparar hashes SHA-256 de origem e destino → staging na mesma unidade → verificar → snapshot → publicar arquivos atomicamente quando suportado → manifesto por último.
- Conflito de edição gera cópias separadas em `conflicts/`, status `CONFLICT` e reconciliação humana. Nunca perder uma edição concorrente silenciosamente.
- Não propagar exclusões sem aprovação. Snapshot anterior recuperável. Testar restauração em diretório temporário.
- Se o vault estiver ausente: `SYNC_PENDING`, sem fingir sucesso. Trabalho local seguro pode continuar; gate final exige reconciliação ou exceção humana registrada.

## Organização de referência dentro do vault

`00-Dashboard.md`; `01-Planejamento/`, `02-Engenharia/`, `03-Arquitetura/`, `04-Desenvolvimento/`, `05-Modulos/`, `06-UX-UI/`, `07-Seguranca/`, `08-Banco-de-Dados/`, `09-Prompts/`, `10-Skills/`, `11-Testes-QA/`, `12-Deploy/`, `13-Continuidade/`, `14-Historico/`, `15-Licoes-Aprendidas/`, `16-Backup-Documental/`, `17-Referencias/`. Não criar automaticamente sem acesso verificado e autorização.

## Manifesto

`project_id`, checkpoint, commit, arquivos/hashes, exclusões, timestamps, estados, versão. Excluir o próprio manifesto/recibo do conjunto hash, registrar recibo separado e publicar manifesto somente após arquivos verificados.
