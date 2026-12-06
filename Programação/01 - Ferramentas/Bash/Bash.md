---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Terminal]]"
proximo: "[[PowerShell]]"
relacionados:
  - "[[Regex]]"
  - "[[PowerShell]]"
  - "[[SSH]]"
  - "[[Linter]]"
  - "[[Docker]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Bash

> [!abstract] Por que isso importa
> Servidor, container [[Docker]] e pipeline de CI rodam Linux, e quase todo script que você vai encontrar num repositório de time (`deploy.sh`, `setup.sh`, o passo de build do CI) é Bash. No primeiro mês você vai precisar ler um desses e mudar uma linha sem quebrar nada. Saber as quatro ou cinco regras que causam estrago de verdade é o que te deixa fazer isso com segurança.

**Ao final, você consegue:**
- transformar uma sequência de comandos que você repete toda semana num script executável;
- escrever variáveis com aspas e um `set -euo pipefail` que impedem o script de apagar o arquivo errado;
- mandar a saída e os erros de um comando pra um arquivo de log sem perder o histórico.

## Seu primeiro script

Toda sexta você faz a mesma coisa: cria uma pasta de backup, compacta a pasta de projetos com a data de hoje no nome e confere se o arquivo apareceu. Na terceira semana, já no automático, você erra a data e sobrescreve o backup anterior. Boa regra: **se você digitou a mesma sequência duas vezes, ela merece virar um script.**

Um script Bash é um arquivo de texto com comandos, um por linha. Crie `ola.sh`:

```bash
#!/usr/bin/env bash
# A linha acima é o "shebang": diz ao sistema qual programa lê o arquivo.
echo "Olá, mundo!"
```

Rode com `./ola.sh` e o primeiro resultado provavelmente é `Permission denied`. Arquivo novo não tem permissão de execução. Libere uma vez:

```bash
chmod +x ola.sh   # adiciona (+) permissão de execução (x)
./ola.sh          # o ./ diz "este arquivo, desta pasta"
```

Sem o `./`, o Bash procura `ola.sh` nas pastas do sistema (o PATH), não na pasta atual. No Windows, você usa Bash pelo **Git Bash** (vem com o Git) ou pelo WSL.

> [!warning] Erro comum
> No Windows, o script dá `$'\r': command not found` ou fala em `^M`. O editor salvou com quebras de linha do Windows (CRLF), e o Bash só entende as do Linux (LF). No VS Code, clique em `CRLF` no canto inferior direito e troque pra `LF`.

## Variáveis, e o espaço que apaga o arquivo errado

No Bash, **a primeira palavra de uma linha é sempre um comando**. Por isso `nome = "Ana"` dá `nome: command not found`: ele tentou rodar o comando `nome` com os argumentos `=` e `"Ana"`. Pra guardar, tudo colado:

```bash
nome="Ana"                    # guardar: sem espaço e sem $
echo "Olá, $nome"             # ler: com $
hoje="$(date +%Y%m%d)"        # $( ) roda o comando e usa o que ele imprimiu
echo "$hoje"                  # 20261130
```

Agora a parte que causa estrago. Antes de rodar um comando, o Bash troca `$variavel` pelo valor e **quebra o resultado nos espaços**:

```bash
arquivo="meu relatório.txt"
rm $arquivo     # vira: rm meu relatório.txt  -> DOIS argumentos: "meu" e "relatório.txt"
rm "$arquivo"   # um argumento só: "meu relatório.txt"
```

Sem aspas, se existir um arquivo chamado `meu` na pasta, ele some. Hábito pra vida toda: **variável sempre entre aspas**. Num vault com pastas como `Inglês/01 - Técnicas`, esquecer isso não é risco teórico.

## Pra onde vai o que o comando imprime

Todo comando tem duas saídas: a **normal** (stdout, canal 1) e a de **erros** (stderr, canal 2). No terminal elas aparecem misturadas, mas você pode mandar cada uma pra um lugar:

```bash
./backup.sh > log.txt         # saída normal pro arquivo, APAGANDO o que tinha
./backup.sh >> log.txt        # saída normal pro FIM do arquivo
./backup.sh 2> erros.txt      # só os erros pro arquivo
./backup.sh >> log.txt 2>&1   # as duas pro fim do mesmo arquivo
grep "ERRO" log.txt | wc -l   # | manda a saída de um comando pra outro: conta as linhas com ERRO
```

O `2>&1` se lê em voz alta: "mande o canal 2 pro mesmo lugar do canal 1". Como o canal 1 já vai pro `log.txt`, os erros vão junto. E o pipe (`|`) é o que deixa o Bash poderoso: cada comando faz uma coisa só, e você monta a sequência.

> [!warning] Erro comum
> Usar `>` em log de tarefa agendada. `>` apaga o arquivo antes de escrever: daqui a um ano, o log do backup tem só a última execução. Pra log, quase sempre é `>>`.

## Faça o script parar quando algo der errado

Esta é a regra mais importante e a menos óbvia: **por padrão, quando um comando falha, o Bash ignora e segue pro próximo.**

```bash
cd /pasta/de/temporarios   # se a pasta não existir, falha...
rm -rf *                   # ...e isto roda na pasta onde você ESTAVA
```

Por isso, a segunda linha de todo script seu é esta:

```bash
set -euo pipefail
```

O `-e` para o script no primeiro comando que falhar (salvaria o exemplo acima). O `-u` dá erro quando você usa uma variável que não existe, em vez de fingir que está vazia: com nome digitado errado, `rm -rf "$pasta/"` viraria `rm -rf /`. O `-o pipefail` faz um `a | b` falhar se o `a` falhar, e não só quando o último falha.

Com isso, o backup de sexta fica assim:

```bash
#!/usr/bin/env bash
set -euo pipefail

origem="$HOME/projetos"
destino="$HOME/backups/projetos_$(date +%Y%m%d).tar.gz"

mkdir -p "$HOME/backups"       # -p: cria se não existir, sem reclamar se já existe
tar -czf "$destino" "$origem"  # compacta a origem no arquivo de destino
echo "Backup criado em $destino"
```

Uma segunda rede de segurança é o **ShellCheck**, um [[Linter]] pra Bash: tem extensão no VS Code e aponta variável sem aspas, `cd` sem tratamento e quase tudo que esta nota manda evitar.

> [!info]- Aprofundamento: argumento opcional com `set -u`
> Com `-u`, ler `$1` quando ninguém passou argumento dá `unbound variable`. Pra ter um valor padrão, use `${1:-valor}`: `pasta="${1:-.}"` usa o primeiro argumento ou a pasta atual.

## Decidir e repetir

Pra tomar decisões e repetir, o Bash tem `if` e `for`, com uma sintaxe de outra época:

```bash
if [ -f "$destino" ]; then        # -f: é um arquivo que existe? (-d: é uma pasta?)
  echo "Backup ok"
else
  echo "Backup não apareceu" >&2  # >&2 manda a mensagem pro canal de erros
  exit 1                          # código de saída diferente de 0 = falhou
fi                                # fi = if ao contrário

for arq in *.txt; do              # percorre todos os .txt da pasta
  echo "Processando $arq"
done
```

Os espaços dentro dos colchetes são obrigatórios: `[` é um comando, e `[-f` não existe. O que vem depois do nome do script chega como `$1`, `$2`, e `$@` é a lista inteira.

Por fim, o `~/.bashrc` é um script que roda sozinho toda vez que você abre o Bash. É lá que ficam seus atalhos, como `alias gs='git status'`. Depois de editar, `source ~/.bashrc` relê o arquivo sem fechar o terminal. No macOS o padrão é o Zsh, muito parecido; pra scripts, Bash continua sendo o que roda em todo lugar.

## Resumo

- `set -euo pipefail` na segunda linha de todo script: sem ele, o Bash segue em frente depois de um erro.
- Variável sempre entre aspas (`"$arquivo"`); sem aspas, o valor quebra nos espaços.
- `nome="valor"` sem espaços; o `$` só entra pra ler.
- `>` apaga e escreve, `>>` acrescenta, `2>&1` junta os erros com a saída normal.
- Script começa com `#!/usr/bin/env bash` e precisa de `chmod +x` pra rodar com `./`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/organizar/`.

**Desafio (30 min).** Sua pasta de Downloads virou um depósito. Crie `praticas/organizar/organizar.sh`, que recebe uma pasta como argumento (ou usa `~/Downloads` se não vier nada) e move cada arquivo pra uma subpasta com o nome da extensão: `pdf/`, `png/`, `zip/`. Arquivo sem extensão fica onde está. Teste numa pasta de mentira antes:

```bash
mkdir -p praticas/organizar/teste && cd praticas/organizar/teste
touch "relatorio final.pdf" foto.png backup.zip LEIAME
```

> [!todo] Pronto quando
> - `./organizar.sh praticas/organizar/teste` deixa `relatorio final.pdf` dentro de `pdf/`, com o espaço no nome intacto;
> - `LEIAME` continua na pasta, fora de qualquer subpasta;
> - rodar de novo não dá erro nem cria pasta estranha;
> - o ShellCheck não aponta nenhum problema.

> [!tip]- Dica
> `${arq##*.}` devolve o que vem depois do último ponto. Se o resultado for igual ao nome inteiro, o arquivo não tem extensão. Use `[ -f "$arq" ]` pra pular as pastas.

> [!success]- Solução
> ```bash
> #!/usr/bin/env bash
> set -euo pipefail
>
> pasta="${1:-$HOME/Downloads}"   # argumento, ou Downloads se não vier nada
> cd "$pasta"                     # com -e, se a pasta não existir o script para aqui
>
> for arq in *; do
>   if [ ! -f "$arq" ]; then continue; fi     # pula pastas (inclusive as que criamos)
>   ext="${arq##*.}"                          # "relatorio final.pdf" -> "pdf"
>   if [ "$ext" = "$arq" ]; then continue; fi # sem ponto no nome: sem extensão
>   mkdir -p "$ext"
>   mv -- "$arq" "$ext/"                      # -- protege nome que começa com "-"
>   echo "$arq -> $ext/"
> done
> ```
> Funciona porque toda variável está entre aspas e o `cd` não segue em frente se falhar. O erro mais comum é `mv $arq $ext/` sem aspas: o `relatorio final.pdf` vira dois argumentos e o `mv` reclama que `relatorio` não existe.

## Me teste

> [!question]- Por que `nome = "Ana"` dá `command not found`?
> Porque a primeira palavra da linha é sempre um comando. Com espaços, o Bash tenta rodar `nome` com os argumentos `=` e `"Ana"`. O certo é `nome="Ana"`, tudo colado.

> [!question]- Num script sem `set -e`, o `cd` falha logo antes de um `rm -rf *`. O que acontece?
> O Bash ignora a falha do `cd` e roda o `rm -rf *` na pasta onde o script estava, apagando os arquivos errados. Com `set -e`, o script para no `cd`.

> [!question]- Por que `rm $arquivo` é perigoso quando o nome tem espaço?
> O Bash quebra o valor nos espaços: `meu relatório.txt` vira dois argumentos, `meu` e `relatório.txt`. Se existir um arquivo `meu`, ele é apagado. Com `"$arquivo"`, vai um argumento só.

> [!question]- O script dá `$'\r': command not found`, mas o código parece certo. O que checar?
> As quebras de linha do arquivo. Ele foi salvo com CRLF (Windows), e o Bash só entende LF. Troque pra LF no canto inferior direito do VS Code.

> [!question]+ Qual destas linhas guarda "Ana" na variável `nome`?
> - a) `nome = "Ana"`
> - b) `$nome="Ana"`
> - c) `set nome "Ana"`
> - d) `nome="Ana"`
>
> > [!check]- Resposta
> > **d)** Sem espaço em volta do `=` e sem `$` na hora de guardar. A a) é o erro mais comum de quem vem de outra linguagem: com espaço, o Bash acha que `nome` é um comando. O `$` só entra pra ler (`"$nome"`).

> [!question]+ Você roda `./backup.sh >> log.txt` duas vezes. Como fica o `log.txt`?
> - a) Com a saída das duas execuções, uma depois da outra
> - b) Só com a saída da segunda execução
> - c) Dá erro porque o arquivo já existe
> - d) Com a saída e os erros das duas execuções
>
> > [!check]- Resposta
> > **a)** `>>` acrescenta no fim. Quem apaga antes de escrever é o `>`, que daria a b). A d) é a pegadinha: sem `2>&1`, os erros continuam indo pra tela, não pro arquivo.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `#!/usr/bin/env bash` | Diz qual programa roda o script |
| `chmod +x script.sh` | Libera o arquivo pra ser executado |
| `set -euo pipefail` | Para o script no primeiro erro |
| `nome="valor"` / `"$nome"` | Guarda / lê uma variável |
| `$(comando)` | Usa a saída de um comando como valor |
| `$1`, `$@`, `${1:-padrao}` | Primeiro argumento / todos / com valor padrão |
| `if [ -f "x" ]; then ... fi` | Condicional (`-f` arquivo, `-d` pasta) |
| `for x in *.txt; do ... done` | Repetição |
| `>` / `>>` / `2>&1` / `\|` | Apaga e escreve / acrescenta / junta erros / passa pra outro comando |

- [Manual do GNU Bash](https://www.gnu.org/software/bash/manual/): a referência oficial, pra quando você precisar do comportamento exato de algo.
- [ShellCheck](https://www.shellcheck.net/): cole o script e veja cada problema explicado, com o código do erro e a correção.

## Conexões

**Antes:** [[Terminal]] · **Depois:** [[PowerShell]] · **Relacionados:** [[Regex]], [[SSH]], [[Linter]], [[Docker]]
