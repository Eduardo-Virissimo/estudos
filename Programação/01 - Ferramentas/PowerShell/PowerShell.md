---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Terminal]]"
proximo: "[[VS Code]]"
relacionados:
  - "[[Bash]]"
  - "[[Regex]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# PowerShell

> [!abstract] Por que isso importa
> Se você programa no Windows, o PowerShell é o shell que abre por padrão no Windows Terminal e no VS Code. É nele que um `npm run build && npm start` copiado do README pode falhar, que um script `.ps1` é bloqueado na primeira vez e que um `ls -la` dá erro. Saber o básico evita perder a manhã com isso e ainda te dá uma ferramenta ótima pra automatizar tarefas do seu computador.

**Ao final, você consegue:**
- filtrar, ordenar e escolher dados no pipeline com `Where-Object`, `Sort-Object` e `Select-Object`;
- descobrir sozinho qualquer comando e as propriedades de qualquer objeto com `Get-Command`, `Get-Help` e `Get-Member`;
- traduzir os comandos de tutorial de Bash que não funcionam no PowerShell.

## O pipe passa objetos, não texto

Seu disco está enchendo e você quer os cinco maiores arquivos da pasta de projetos. No PowerShell:

```powershell
Get-ChildItem -Recurse -File |          # todos os arquivos, nas subpastas também
    Sort-Object Length -Descending |    # ordena pelo tamanho, do maior pro menor
    Select-Object -First 5 Name, Length # os 5 primeiros, só nome e tamanho
```

Dá pra ler em voz alta, e não tem recorte de texto nenhum. No [[Bash]], o `ls` imprime **texto** em colunas e você recorta a coluna do tamanho com outros comandos. No PowerShell, cada comando devolve **objetos**: um arquivo é um objeto com `Name`, `Length` (tamanho em bytes), `LastWriteTime` e outras propriedades. Você filtra direto pela propriedade:

```powershell
Get-ChildItem | Where-Object Length -gt 1MB              # -gt = maior que; 1MB é um número pronto
Get-Process | Where-Object { $_.WorkingSet -gt 200MB }   # $_ = o objeto passando no pipe agora
```

A forma curta (`Where-Object Length -gt 1MB`) serve pra uma condição simples. Com chaves e `$_`, cabe qualquer condição.

E como saber quais propriedades um objeto tem? Pergunte ao PowerShell:

```powershell
Get-ChildItem | Get-Member   # lista as propriedades e métodos de um arquivo
```

## Você não decora, você pergunta

Os comandos do PowerShell, os **cmdlets**, seguem o padrão `Verbo-Substantivo`: `Get-Process`, `Set-Location`, `New-Item`, `Remove-Item`. Os nomes são longos, mas dá pra **adivinhar**: buscar algo começa com `Get-`, criar com `New-`, apagar com `Remove-`. Quando não souber, pergunte:

```powershell
Get-Command *service*               # comandos com "service" no nome
Get-Help Get-ChildItem -Examples    # exemplos de uso de um cmdlet
```

Três perguntas resolvem quase tudo: `Get-Command` pra achar, `Get-Help` pra entender, `Get-Member` pra ver o que tem dentro.

Você digita `ls`, `cd` e `rm` e eles funcionam porque são **aliases**, apelidos dos cmdlets: `ls` aponta pro `Get-ChildItem`, `rm` pro `Remove-Item`. Mas as opções são as do cmdlet, não as do Linux.

> [!warning] Erro comum
> Copiar `ls -la` ou `rm -rf node_modules` de um tutorial de Linux. O PowerShell responde `A parameter cannot be found that matches parameter name 'la'` (ou `'rf'`). Use os cmdlets com as opções deles: `Get-ChildItem -Force` mostra os ocultos e `Remove-Item node_modules -Recurse -Force` apaga a pasta inteira.

## O que muda em relação aos tutoriais

Quase todo tutorial de Node é escrito pra Bash. No PowerShell, três coisas mudam com frequência:

```powershell
# Variável de ambiente: no Bash seria NODE_ENV=production npm start
$env:NODE_ENV = "production"
npm start

# Variáveis comuns começam com $ e aceitam espaço em volta do =
$pasta = "C:\projetos"
"Trabalhando em $pasta"     # string com aspas duplas troca a variável pelo valor

# Encadear comandos: && só existe no PowerShell 7
npm run build; if ($?) { npm start }   # no 5.1: roda o segundo só se o primeiro deu certo
```

Esse último é uma confusão de versões. O Windows vem com o **Windows PowerShell 5.1** (comando `powershell`), que não recebe mais novidades. O atual é o **PowerShell 7** (comando `pwsh`), que tem `&&` e `||`, é mais rápido e roda também no Linux e no macOS. Os dois convivem no mesmo computador. Instale o 7 e deixe-o como padrão no Windows Terminal.

> [!warning] Erro comum
> No 5.1, `npm run build && npm start` dá o erro `The token '&&' is not a valid statement separator in this version`. Não é o npm: é a versão do PowerShell. Use o 7 ou o `; if ($?) { ... }`.

## Scripts: o bloqueio e o ensaio

A primeira vez que você roda um script `.ps1` (ou um comando como o `npm`, que no Windows tem um `npm.ps1`), quase certeza que vê isto:

```text
... não pode ser carregado porque a execução de scripts foi desabilitada neste sistema.
```

Não é erro no seu script. É a **execution policy**, uma proteção do Windows que bloqueia scripts por padrão. Pra liberar os seus, rode uma vez:

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

O `RemoteSigned` libera scripts criados no seu computador e continua exigindo assinatura nos baixados da internet. O `-Scope CurrentUser` vale só pro seu usuário, sem precisar de administrador.

E um recurso que todo shell deveria ter: o **`-WhatIf`**, aceito pela maioria dos cmdlets que mudam coisas. Ele **simula** e mostra o que aconteceria, sem fazer nada:

```powershell
Remove-Item *.log -WhatIf
# What if: Performing the operation "Remove File" on target "C:\projetos\app.log".
```

Antes de apagar ou mover muita coisa de uma vez, rode com `-WhatIf`, leia a lista e só então rode de verdade.

Por fim, o seu **perfil** (`$PROFILE`) é um script que roda toda vez que o PowerShell abre. É lá que moram as suas funções e atalhos. Abra com `code $PROFILE` (ou `notepad $PROFILE`); depois de editar, recarregue com `. $PROFILE`.

## Resumo

- O pipe passa **objetos** com propriedades: filtre com `Where-Object`, ordene com `Sort-Object`, escolha com `Select-Object`.
- Não decore: `Get-Command` acha, `Get-Help -Examples` ensina, `Get-Member` mostra o que tem dentro.
- `ls`, `rm` e `cd` são aliases com as opções do PowerShell, não do Linux.
- Script bloqueado: `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`. `&&` só no PowerShell 7.
- `-WhatIf` antes de apagar ou mover em massa.

## Pratique

**Onde fazer:** no seu `$PROFILE` do PowerShell, que é onde a função precisa morar pra existir em todo terminal.

**Desafio (30 min).** Seus projetos de estudo em `~\lab` estão ocupando espaço com `node_modules`. Crie no seu `$PROFILE` uma função `Get-NodeModules` que, pra cada pasta direta de `~\lab` que tenha um `node_modules`, mostra o caminho e o tamanho em MB, do maior pro menor. Depois use o resultado pra simular, com `-WhatIf`, a remoção dos que passam de 100 MB.

> [!todo] Pronto quando
> - num terminal novo, `Get-NodeModules` funciona sem você carregar nada antes;
> - a saída é uma tabela com as colunas `Pasta` e `MB`, ordenada do maior pro menor;
> - o comando de remoção com `-WhatIf` lista as pastas certas e não apaga nada.

> [!tip]- Dica
> `Test-Path` diz se um caminho existe e `Join-Path` monta caminhos. Pra somar tamanhos, `Measure-Object Length -Sum`. E dá pra criar um objeto seu com `[pscustomobject]@{ Pasta = ...; MB = ... }`, que o PowerShell mostra como tabela.

> [!success]- Solução
> ```powershell
> # Abra o perfil (e crie se ainda não existir; -Force cria as pastas do caminho)
> if (-not (Test-Path $PROFILE)) { New-Item $PROFILE -ItemType File -Force }
> code $PROFILE
>
> # --- cole no perfil ---
> function Get-NodeModules {
>     Get-ChildItem ~\lab -Directory |                        # cada projeto em ~\lab
>         ForEach-Object { Join-Path $_.FullName "node_modules" } |
>         Where-Object { Test-Path $_ } |                     # só os que têm node_modules
>         ForEach-Object {
>             $bytes = (Get-ChildItem $_ -Recurse -File -Force | Measure-Object Length -Sum).Sum
>             [pscustomobject]@{ Pasta = $_; MB = [math]::Round($bytes / 1MB, 1) }
>         } |
>         Sort-Object MB -Descending
> }
> # --- fim ---
>
> # Num terminal novo:
> Get-NodeModules
> Get-NodeModules | Where-Object MB -gt 100 |
>     ForEach-Object { Remove-Item $_.Pasta -Recurse -Force -WhatIf }
> ```
> Funciona porque cada etapa recebe objetos e só olha propriedades, sem recortar texto. O erro mais comum é testar no mesmo terminal sem recarregar o perfil (`. $PROFILE`), e o segundo é esquecer o `-Force` no `Get-ChildItem`, que deixa os arquivos ocultos de fora da soma.

## Me teste

> [!question]- Qual a diferença principal entre o pipe do PowerShell e o do Bash?
> No PowerShell passam objetos com propriedades; no Bash passa texto. Por isso dá pra filtrar com `Where-Object Length -gt 1MB` sem recortar colunas.

> [!question]- Você não lembra o nome do comando que lista os serviços do Windows. Como descobrir e aprender a usar?
> `Get-Command *service*` acha os cmdlets com "service" no nome (como `Get-Service`), e `Get-Help Get-Service -Examples` mostra exemplos de uso.

> [!question]- O README manda rodar `NODE_ENV=production npm start`. Como fazer isso no PowerShell?
> Defina a variável antes, numa linha própria: `$env:NODE_ENV = "production"`, e depois rode `npm start`. A sintaxe `VAR=valor comando` é do Bash.

> [!question]- Aparece "a execução de scripts foi desabilitada neste sistema". O que é e como resolver?
> É a execution policy, a proteção do Windows que bloqueia scripts por padrão. Resolve com `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`, que libera os scripts locais só pro seu usuário.

> [!question]+ Você roda `rm -rf node_modules` no PowerShell e dá erro. Por quê?
> - a) O PowerShell não tem comando pra apagar pastas
> - b) Falta abrir o terminal como administrador
> - c) A pasta `node_modules` é protegida pelo npm
> - d) `rm` é um alias de `Remove-Item`, que não tem a opção `-rf`
>
> > [!check]- Resposta
> > **d)** O alias aponta pro cmdlet, e quem lê as opções é o `Remove-Item`. O certo é `Remove-Item node_modules -Recurse -Force`. A b) é a tentação comum, mas o erro é de parâmetro, não de permissão.

> [!question]+ Pra que serve `Remove-Item *.log -WhatIf`?
> - a) Mostra quais arquivos seriam apagados, sem apagar nenhum
> - b) Apaga e pergunta se você quer desfazer
> - c) Apaga só os arquivos que não estão em uso
> - d) Manda os arquivos pra lixeira
>
> > [!check]- Resposta
> > **a)** O `-WhatIf` simula a operação e lista o que aconteceria. A d) é a confusão comum: o `Remove-Item` nunca manda pra lixeira, apaga de vez, por isso o ensaio vale a pena.

## Consulta rápida

| Cmdlet ou sintaxe | O que faz | No Bash |
|---|---|---|
| `Get-ChildItem -Force` | Lista arquivos, inclusive ocultos | `ls -la` |
| `Set-Location pasta` | Muda de pasta | `cd` |
| `Remove-Item pasta -Recurse -Force` | Apaga uma pasta inteira | `rm -rf` |
| `Get-Content arq` | Mostra o conteúdo | `cat` |
| `Select-String "texto" *.ts` | Procura texto em arquivos | `grep` |
| `Where-Object` / `Sort-Object` / `Select-Object` | Filtra / ordena / escolhe | `grep` / `sort` / `head` |
| `$env:NOME = "valor"` | Define variável de ambiente | `export NOME=valor` |
| `Get-Command` / `Get-Help -Examples` / `Get-Member` | Acha / ensina / mostra propriedades | `--help`, `man` |
| `-WhatIf` | Simula sem executar | (não tem) |

- [Documentação do PowerShell (Microsoft Learn)](https://learn.microsoft.com/powershell/): a referência de cada cmdlet, com exemplos, e o guia de instalação do PowerShell 7.

## Conexões

**Antes:** [[Terminal]] · **Depois:** [[VS Code]] · **Relacionados:** [[Bash]], [[Regex]]
