---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
proximo: "[[Bash]]"
relacionados:
  - "[[PowerShell]]"
  - "[[VS Code]]"
  - "[[Git Básico]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Terminal

> [!abstract] Por que isso importa
> No primeiro dia num time, o README do projeto vai dizer: "clone o repositório, rode `npm install` e depois `npm run dev`". Tudo isso acontece no terminal, e o Git, os testes e o deploy também. Quem se sente em casa ali resolve sozinho um "command not found" em dois minutos; quem não se sente trava antes de escrever a primeira linha de código.

**Ao final, você consegue:**
- andar entre pastas e achar arquivos sem abrir o explorador, usando `pwd`, `cd`, `ls` e o `Tab`;
- ler qualquer comando de tutorial separando comando, opções e argumentos;
- diagnosticar "command not found" e "Permission denied" e parar um programa que não termina.

## Terminal, shell e por que o tutorial não funcionou

O **terminal** é a janela onde você digita: o Windows Terminal, o terminal do VS Code, o iTerm2 no Mac. O **shell** é o programa que lê o que você digitou e executa: o Bash, o Zsh, o PowerShell.

Pense num telefone. O terminal é o aparelho; o shell é a pessoa que atende do outro lado. O mesmo Windows Terminal pode "ligar" pro PowerShell ou pro Git Bash, e cada um entende os pedidos de um jeito um pouco diferente.

É por isso que um comando de tutorial às vezes falha sem você ter errado nada:

```text
PS C:\projetos> ls -la
Get-ChildItem : A parameter cannot be found that matches parameter name 'la'.
```

O tutorial foi escrito pro **Bash** (Linux, macOS ou o Git Bash no Windows), e você digitou no **PowerShell**. Quase todo tutorial de Node, Git e servidor assume Bash, então no Windows vale ter o Git Bash instalado (ele vem junto com o Git). As diferenças estão nas notas do [[Bash]] e do [[PowerShell]].

Os exemplos desta nota são de Bash.

## Você está sempre em alguma pasta

A ideia mais importante do terminal: **você está sempre dentro de uma pasta**, a "pasta atual". Todo comando age nela, a menos que você diga outra.

```bash
pwd             # "onde estou?" (print working directory)
ls              # o que tem aqui?
ls -la          # com detalhes e arquivos ocultos (os que começam com ponto, como .gitignore)
cd projetos     # entra na pasta projetos
cd ..           # sobe um nível
cd ~            # vai pra sua pasta de usuário (a "home")
cd -            # volta pra pasta onde você estava antes
```

Metade dos "arquivo não encontrado" do começo é isso: você está na pasta errada. Na dúvida, `pwd`.

Pra apontar um arquivo existem dois tipos de caminho. O **absoluto** é o endereço completo desde a raiz, e funciona de qualquer lugar: `/home/ana/projetos` ou `C:\Users\ana\projetos`. O **relativo** parte da pasta atual: `src/index.ts`, `./src` (o `.` é "aqui") ou `../fotos` (sobe um nível e entra em `fotos`). É como dar direção: "Rua das Flores, 100" serve pra qualquer um; "segunda à direita" depende de onde a pessoa está.

Dois atalhos mudam a sua vida desde o primeiro dia. O **`Tab`** completa nomes de pastas e arquivos: digite `cd proj`, aperte `Tab`, e o resto aparece, sem erro de digitação. A **seta pra cima** traz os comandos anteriores, e `Ctrl + R` busca no histórico por um trecho (digite `npm` e ele acha o último comando com `npm`).

> [!warning] Erro comum
> Nome de pasta com espaço. `cd Obsidian Vault` tenta entrar numa pasta chamada `Obsidian` e ignora o resto. Use aspas: `cd "Obsidian Vault"`. O `Tab` já completa com o escape certo (`Obsidian\ Vault`), mais um motivo pra usar ele sempre.

## A forma de um comando

Quase todo comando segue o mesmo formato. Quando você enxerga as três partes, qualquer comando de tutorial fica legível:

```bash
ls -la /home/ana
# ls         → o comando (o que fazer)
# -la        → as opções, ou flags (como fazer): -l (detalhes) e -a (ocultos) juntas
# /home/ana  → o argumento (em quê fazer)

git commit -m "corrige login"
# git commit → o comando, com subcomando
# -m         → opção que recebe um valor...
# "corrige login" → ...o valor dela, entre aspas por causa do espaço
```

Opções curtas têm um traço e uma letra (`-m`); as longas têm dois traços e uma palavra (`--message`). Muitas vezes são a mesma coisa escrita de dois jeitos.

E quando você não sabe quais opções existem, pergunte ao próprio comando: `git commit --help` ou `npm install --help`. No Linux e no macOS, `man ls` abre o manual completo (sai com `q`).

## Juntar comandos

A parte mais poderosa do terminal é encaixar comandos pequenos pra fazer coisas maiores:

```bash
grep -rn "TODO" src            # procura "TODO" em src e subpastas, com o número da linha
grep -rn "TODO" src | wc -l    # | (pipe): a saída do grep vira entrada do wc, que conta linhas
echo "PORT=3000" > .env        # > grava a saída num arquivo (APAGA o que tinha antes)
echo "DEBUG=true" >> .env      # >> acrescenta no fim, sem apagar
npm test && git push           # && roda o segundo só se o primeiro deu certo
```

O `|` é o **pipe** (cano): liga a saída de um comando na entrada do próximo. Cada comando faz uma coisa pequena, e você monta o resto encaixando, como peças de Lego.

O `&&` é o que você mais vai ver em `package.json` e READMEs. Em `npm test && git push`, se algum teste falhar, o push nem acontece.

> [!warning] Erro comum
> Confundir `>` com `>>`. O `>` **substitui** o arquivo inteiro: um `echo "X=1" > .env` distraído apaga todas as outras variáveis do `.env`. Pra acrescentar uma linha, é `>>`.

## Quando algo dá errado

Os erros do começo têm causas previsíveis. Aprenda a ler cada um.

**"command not found"** (no Windows: "não é reconhecido como nome de cmdlet, função, arquivo de script ou programa operável"). O shell procurou o programa e não achou. Confira, nesta ordem: o nome está certo? O programa está instalado? Se está, o problema é o **PATH**, a lista de pastas onde o sistema procura programas. E a pegadinha clássica: programa recém-instalado só aparece em terminais **abertos depois** da instalação. Feche e abra o terminal antes de qualquer outra coisa.

**"Permission denied"**. O comando existe, mas você não pode fazer aquilo naquele arquivo ou pasta. `ls -l` mostra as permissões. No Linux e no macOS, `sudo` na frente roda como administrador, mas use só sabendo o que o comando faz: como administrador você também tem permissão pra estragar o sistema.

**O comando não termina.** Um `npm run dev` fica rodando de propósito (é um servidor esperando requisições). Pra parar, `Ctrl + C`. Isso também vale pra qualquer comando travado.

E todo comando, ao terminar, devolve um **código de saída**: `0` se deu certo, outro número se falhou. É assim que o `&&` sabe se continua, e é assim que um pipeline de CI sabe se o build quebrou. Pra ver o do último comando:

```bash
npm test
echo $?        # 0 = passou, qualquer outro número = falhou
```

> [!warning] Erro comum
> No terminal, `rm` **não manda pra lixeira**: apaga de vez, sem desfazer. E `rm -rf pasta` apaga a pasta inteira, com tudo dentro, sem perguntar. Antes de apertar Enter num `rm`, leia o caminho duas vezes, principalmente se ele tiver `*` ou começar com `/`.

> [!info]- Aprofundamento: por que se chama "terminal"
> Nos anos 1960 e 70, terminais eram aparelhos físicos (teletipos, depois monitores como o DEC VT100) ligados a um computador central do tamanho de uma sala. Os terminais de hoje são programas que imitam esses aparelhos, e o jeito de funcionar continua o mesmo: texto entra, texto sai.

## Resumo

- Você está sempre numa pasta: `pwd` mostra qual, `cd` anda, `ls` lista. Na dúvida, `pwd`.
- O terminal é a janela; o shell (Bash, PowerShell) é quem entende. Tutorial de Bash pode falhar no PowerShell.
- Comando, opções e argumento: `git commit -m "msg"`. Na dúvida, `--help`.
- `|` liga comandos, `>` substitui o arquivo, `>>` acrescenta, `&&` só segue se deu certo.
- "command not found": nome, instalação, PATH e reabrir o terminal. `Ctrl + C` para o que está rodando. `rm` apaga de vez.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/laboratorio/`.

**Desafio (20 min).** Faça tudo no Git Bash (ou no terminal do Linux/macOS), sem abrir o explorador de arquivos nenhuma vez. Em `praticas/laboratorio`: crie os arquivos `a.txt`, `b.txt` e `c.txt`; escreva `teste` dentro do `a.txt` com `echo`; acrescente uma segunda linha `mais um` sem apagar a primeira; copie o `a.txt` pra `d.txt` (`cp origem destino`); apague `b.txt` e `c.txt`. Por fim, entre na pasta de um projeto seu (ou do vault) e conte quantos arquivos têm a palavra `TODO`.

> [!todo] Pronto quando
> - `ls -la` em `praticas/laboratorio` mostra só `a.txt` e `d.txt`;
> - `cat d.txt` mostra duas linhas: `teste` e `mais um`;
> - você contou os arquivos com `TODO` com um único comando, usando `|`.

> [!tip]- Dica
> `mkdir -p` cria a pasta e as pastas do caminho que ainda não existem. `touch` cria arquivos vazios, vários de uma vez. Pra contar **arquivos** (não linhas), o `grep` tem a opção `-l`, que lista só o nome de cada arquivo que casou.

> [!success]- Solução
> ```bash
> mkdir -p praticas/laboratorio && cd praticas/laboratorio   # cria e entra (só entra se criou)
> touch a.txt b.txt c.txt
> echo "teste" > a.txt          # > cria/substitui
> echo "mais um" >> a.txt       # >> acrescenta
> cp a.txt d.txt
> rm b.txt c.txt
> ls -la
> cat d.txt
>
> cd "/c/Users/voce/Documents/meu projeto"   # aspas por causa do espaço
> grep -rl "TODO" . | wc -l                  # -l: um nome por arquivo; wc -l conta as linhas
> ```
> O erro mais comum é usar `>` na segunda linha e perder o `teste`. O segundo é usar `grep -rn` na contagem: ele conta **ocorrências**, e um arquivo com três `TODO` conta três vezes. No Git Bash, o disco `C:` aparece como `/c/`.

## Me teste

> [!question]- Qual a diferença entre terminal e shell?
> O terminal é a janela onde você digita (Windows Terminal, iTerm2, o terminal do VS Code). O shell é o programa que interpreta os comandos (Bash, Zsh, PowerShell). Por isso o mesmo comando pode funcionar no Git Bash e falhar no PowerShell, dentro do mesmo terminal.

> [!question]- Você acabou de instalar o Node, digita `node -v` e aparece "command not found". O que fazer?
> Primeiro, fechar e abrir o terminal: ele só enxerga programas que estavam no PATH quando foi aberto. Se continuar, conferir se a instalação terminou e se a pasta do programa está no PATH.

> [!question]- O que acontece em `npm test && git push` se um teste falhar?
> O `git push` não roda. O `&&` só executa o segundo comando se o primeiro terminar com código de saída `0` (sucesso), e um teste falhando devolve outro código.

> [!question]- Qual a diferença entre `echo "X=1" > .env` e `echo "X=1" >> .env`?
> O `>` substitui o arquivo inteiro pela linha nova, apagando o que havia. O `>>` acrescenta a linha no fim e mantém o resto.

> [!question]+ Em `git commit -m "fix" --amend`, o que é `-m`?
> - a) O comando
> - b) O argumento principal
> - c) Uma opção (flag), que recebe o valor `"fix"`
> - d) Uma variável de ambiente
>
> > [!check]- Resposta
> > **c)** `git commit` é o comando (com subcomando), `-m` e `--amend` são opções que mudam o comportamento, e `"fix"` é o valor da opção `-m`. A confusão comum é a b): `"fix"` não é um argumento solto, ele pertence ao `-m`.

> [!question]+ Você está em `/home/ana/projetos` e roda `cd ../fotos`. Onde vai parar?
> - a) `/home/ana/projetos/fotos`
> - b) `/fotos`
> - c) `/home/fotos`
> - d) `/home/ana/fotos`
>
> > [!check]- Resposta
> > **d)** O `..` sobe um nível (pra `/home/ana`) e de lá entra em `fotos`. É um caminho relativo: o resultado depende de onde você está. A a) é o erro de ignorar o `..`.

## Consulta rápida

| Comando                                   | O que faz                                        |
| ----------------------------------------- | ------------------------------------------------ |
| `pwd`                                     | Mostra a pasta atual                             |
| `ls` / `ls -la`                           | Lista / com detalhes e ocultos                   |
| `cd pasta` / `cd ..` / `cd ~` / `cd -`    | Entra / sobe / vai pra home / volta pra anterior |
| `mkdir -p a/b` / `touch arq`              | Cria pastas / cria arquivo vazio                 |
| `cp origem destino` / `mv origem destino` | Copia / move ou renomeia                         |
| `rm arq` / `rm -rf pasta`                 | Apaga arquivo / pasta inteira (sem volta)        |
| `cat arq`                                 | Mostra o conteúdo                                |
| `grep -rn "texto" .`                      | Procura um texto nos arquivos, com a linha       |
| `cmd1 \| cmd2`                            | A saída de um vira entrada do outro              |
| `>` / `>>`                                | Grava substituindo / acrescentando               |
| `cmd1 && cmd2`                            | Roda o segundo só se o primeiro deu certo        |
| `echo $?`                                 | Código de saída do último comando                |
| `Ctrl + C` / `Ctrl + R` / `Tab`           | Para o comando / busca no histórico / completa   |

- [Windows Terminal (Microsoft Learn)](https://learn.microsoft.com/windows/terminal/): como escolher o shell padrão, criar perfis e dividir painéis.
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/): a referência oficial do Bash, pra quando precisar do detalhe de um operador.

## Conexões

**Antes:** nenhum, é por aqui que se começa · **Depois:** [[Bash]] · **Relacionados:** [[PowerShell]], [[VS Code]], [[Git Básico]]
