# Atualização oficial do workspace — RHAYA GTG 3.0

**Workspace informado mais recentemente pelo responsável pelo projeto:** `E:\GITHUB\RhayaI.a`  
**Estado de acesso:** `NOT_VERIFIED` — esta conversa não possui acesso à unidade `E:`.  
**Tipo:** atualização de referência de caminho, **não** migração de código ou comprovação de Git.

## Regras de precedência

1. Este caminho substitui `E:\GITHUB\Rhaya` como endereço de referência **a partir deste registro**.
2. Não assumir que os dois caminhos apontam para a mesma pasta, branch ou repositório remoto.
3. Uma IA executora **deve validar** a existência e inspecionar o conteúdo do novo endereço antes de aplicar qualquer prompt, criar arquivos ou concluir que está em greenfield.
4. Não copiar dados entre os dois caminhos sem autorização, inspeção do diff e plano de reversão.
5. Registrar no próximo `15-project-state.md` o caminho real resolvido, branch/commit, alterações não commitadas e evidências de inventário.
6. As decisões comerciais/arquiteturais ficam preservadas: NEEXUS → RHAYA → SHARKIA CORE, PRIME como escudeiro e SHARK AGENTS subordinados.

## Pré-verificação somente leitura no Windows

Abra o PowerShell e execute:

```powershell
$project = 'E:\GITHUB\RhayaI.a'
Test-Path -LiteralPath $project -PathType Container
Set-Location -LiteralPath $project
Get-ChildItem -Force | Select-Object Name, Mode, Length
if (Test-Path -LiteralPath '.git') {
    git status --short --branch
    git remote -v
    git rev-parse HEAD
}
```

`Test-Path = False` bloqueia a execução no caminho informado até corrigir a configuração. Falhas de `git` podem indicar um projeto ainda não inicializado; **não** executar `git init` automaticamente para esconder essa diferença.

## Integração segura da documentação

Extraia o ZIP em uma pasta temporária e compare o conteúdo com os documentos presentes em `E:\GITHUB\RhayaI.a`. Preserve estado, aprovações humanas e ADRs. A raiz do ZIP contém `MASTER-PROMPT.md`, `AGENTS.md`, `CLAUDE.md`, `docs/engineering/` e `docs/prompts/`. Só depois de aprovar a reconciliação, copie os arquivos de documentação necessários.

## Próximo comando

Use [docs/prompts/START-RHAYA.md](docs/prompts/START-RHAYA.md) para pedir ao agente com acesso local: `START → INVENTORY → PLAN M0`, **sem modificar código de negócio**.
