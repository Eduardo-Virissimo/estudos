---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Terminal]]"
proximo: "[[GitHub e Pull Requests]]"
relacionados:
  - "[[VS Code]]"
  - "[[Conventional Commits]]"
  - "[[Desfazendo Mudanças (Reset e Revert)]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Git Básico

> [!abstract] Por que isso importa
> No primeiro dia num time, alguém vai te passar o link de um repositório e dizer "clona aí e abre uma branch". Todo time usa Git, em qualquer linguagem, e o seu histórico de commits é a primeira coisa que um revisor ou recrutador lê. Dominar o ciclo `add`/`commit` e o `.gitignore` te poupa do erro mais caro de iniciante: subir uma senha ou um commit gigante chamado "ajustes".

**Ao final, você consegue:**
- criar um repositório e fazer commits pequenos, de um assunto só, com mensagem clara;
- usar o staging pra separar mudanças de assuntos diferentes em commits diferentes;
- montar um `.gitignore` antes do primeiro commit e tirar do Git um arquivo que entrou sem querer.

## Commits são fotos numa linha do tempo

Todo mundo já viu esta pasta: `trabalho.docx`, `trabalho_final.docx`, `trabalho_final_AGORA_VAI.docx`. Ninguém sabe o que mudou entre uma e outra. Com código é pior, porque dezenas de arquivos mudam juntos.

O **Git** troca as cópias por uma pasta só e uma linha do tempo de **commits**. Cada commit é uma foto de todos os arquivos num momento, com uma mensagem dizendo o que mudou. Com essas fotos você volta no tempo ("funcionava ontem, o que eu mudei?"), descobre quem mudou uma linha e por quê, e experimenta sem medo.

```bash
git log --oneline
# 3f2a9c1 Adiciona comando de listar tarefas
# 9a8f7d3 Cria projeto com README e gitignore
```

Cada commit ganha um **hash** (`3f2a9c1...`), o número de série da foto. Os primeiros sete caracteres bastam pra se referir a ele.

O Git é **distribuído**: cada cópia do repositório tem o histórico inteiro, então você trabalha offline e o servidor é só mais uma cópia.

> [!warning] Erro comum
> Achar que Git e GitHub são a mesma coisa. O Git é o programa que roda no seu computador. O GitHub é um site que guarda cópias de repositórios Git na internet ([[GitHub e Pull Requests]]). Dá pra usar Git sem nunca abrir o GitHub.

## As três áreas: estúdio, palco e foto

Este é o conceito que mais confunde, e o mais importante. Uma mudança passa por três lugares antes de virar história:

```text
 pasta de trabalho  ──git add──►  staging (índice)  ──git commit──►  repositório (.git)
 (o que você edita)              (o que vai na foto)                (o histórico)
```

Pense numa sessão de fotos. A **pasta de trabalho** é o estúdio, onde você mexe em tudo. O **staging** é o palco: você escolhe quem sobe pra próxima foto. E o **commit** é o clique, que registra exatamente quem estava no palco.

Por que existe o palco? Pra você **escolher**. Você mexeu em cinco arquivos: dois corrigem um bug, três criam uma funcionalidade. Sobe os dois, commita "Corrige validação de título"; sobe os três, commita "Adiciona comando de listar". Se a funcionalidade der problema daqui a três meses, dá pra desfazer só ela.

O `git status` mostra em que área cada arquivo está, com três palavras:

```bash
git status
# Changes to be committed:        ← staged: está no palco
#   modified:   src/regras.ts
# Changes not staged for commit:  ← modified: mudou, mas não subiu
#   modified:   src/cli.ts
# Untracked files:                ← untracked: arquivo novo, o Git não conhece
#   src/formatar.ts
```

O exemplo mostrou os três estados: `regras.ts` vai na próxima foto, `cli.ts` mudou mas fica de fora, e `formatar.ts` o Git nem rastreia ainda.

## O ciclo do dia a dia

Configure o Git uma vez por computador, antes do primeiro commit:

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
git config --global init.defaultBranch main     # a branch inicial se chama main
git config --global core.editor "code --wait"   # VS Code pra mensagens longas
```

Agora digite este exemplo do começo ao fim. Ele é o começo do seu gerenciador de tarefas:

```bash
mkdir tarefas && cd tarefas
git init                         # transforma a pasta num repositório
echo "node_modules/" > .gitignore
echo "# Tarefas" > README.md
git status                       # 2 arquivos untracked
git add .                        # sobe tudo da pasta atual pra baixo no palco
git commit -m "Cria projeto com README e gitignore"
```

E pra enxergar o que mudou antes de commitar:

```bash
git diff                  # o que mudou e AINDA NÃO está no palco
git diff --staged         # o que VAI entrar no próximo commit
git add src/regras.ts     # sobe só um arquivo
git log --oneline --graph --all   # histórico, com as branches desenhadas
git show 3f2a9c1          # o que um commit específico mudou
```

O ritmo é sempre o mesmo: `status`, `diff`, `add` do que interessa, `diff --staged` pra conferir, `commit`.

Um **commit bom** tem três coisas. É **pequeno e de um assunto só**. Tem **mensagem no imperativo**, dizendo o que ele faz: "Corrige cálculo de XP", não "corrigi" nem "mudanças" (o padrão de mercado está em [[Conventional Commits]]). E deixa o projeto **funcionando**, pra ficar fácil achar em qual commit algo quebrou.

> [!warning] Erro comum
> `git add .` sem olhar. Ele põe no palco **tudo**: o `.env` com senhas, arquivos gigantes, lixo temporário. Rode `git status` antes, sempre. O irmão desse erro é o commit gigante no fim do dia, cinco assuntos numa foto só chamada "ajustes": ninguém entende depois, e não dá pra desfazer só uma parte.

> [!info]- Aprofundamento: abriu o vim e você não sai
> Se você rodar `git commit` sem `-m` e não tiver configurado o editor, abre o **vim** no terminal. Pra sair salvando: `Esc`, depois `:wq` e Enter. A linha `core.editor "code --wait"` acima evita isso de vez.

## O que fica fora do Git

Algumas coisas **nunca** devem entrar no histórico. O `.gitignore`, na raiz do projeto, lista o que o Git deve fingir que não existe:

```gitignore
# recriados por comandos (npm install, build)
node_modules/
dist/
# senhas e chaves: NUNCA no repositório
.env
*.log
.DS_Store
```

No `.gitignore`, comentário só vale em linha própria, começando com `#`. Um `#` no fim da linha vira parte do padrão e quebra a regra.

Crie o `.gitignore` **antes do primeiro commit**, por causa de um detalhe que pega todo mundo: ele só vale pra arquivos que o Git **ainda não rastreia**.

```bash
# O .env já foi commitado. Pôr no .gitignore agora não adianta. Faça:
git rm --cached .env          # para de rastrear; o arquivo continua no disco
echo ".env" >> .gitignore
git commit -m "Remove .env do repositório"
```

O `--cached` tira o arquivo só do Git, não do seu disco. Mas o `.env` antigo continua no **histórico**: se tinha senha dentro, **troque a senha**.

## Desfazendo o básico

Pros erros mais comuns antes de commitar ou logo depois:

```bash
git restore src/cli.ts            # descarta a mudança no arquivo (volta pro último commit)
git restore --staged src/cli.ts   # tira do palco; a mudança continua no arquivo
git commit --amend -m "Nova msg"  # refaz o último commit
```

O `git restore` descarta **de verdade**: uma mudança que nunca foi commitada não volta. E o `--amend` só pode ser usado enquanto o commit **não foi enviado** pro GitHub, porque ele troca o commit por outro. O resto da história está em [[Desfazendo Mudanças (Reset e Revert)]].

Se preferir botões, a aba **Source Control** do [[VS Code]] (`Ctrl + Shift + G`) faz tudo isso com cliques. Aprenda pelo terminal primeiro, pra saber o que cada botão faz.

## Resumo

- Fluxo: pasta de trabalho, `git add` (palco), `git commit` (foto). O palco existe pra você escolher o que vai em cada commit.
- `git status` toda hora; nada de `git add .` sem olhar.
- Commit bom: pequeno, um assunto, funcionando, mensagem no imperativo.
- `.gitignore` antes do primeiro commit; arquivo já rastreado só sai com `git rm --cached`.
- `restore` descarta de verdade; `--amend` só antes do push.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/git-basico`, fora do repositório de estudos (o desafio cria um repositório Git próprio).

**Desafio (30 min).** Em `~/lab/git-basico`, crie um repositório com `.gitignore` (incluindo `.env`) e `README.md`, e faça o primeiro commit. Crie três arquivos (`regras.ts`, `cli.ts`, `formatar.ts`) com uma linha cada e faça **dois commits separados**: um com `regras.ts` e `cli.ts`, outro com `formatar.ts`. Antes de cada commit, confira `git diff --staged`. Depois faça um commit com a mensagem errada de propósito e corrija com `--amend`. Por fim, crie um `.env`, commite ele "sem querer" com `git add -f .env` e tire do Git sem apagar do disco.

> [!todo] Pronto quando
> - `git log --oneline` mostra pelo menos quatro commits, todos com mensagem no imperativo;
> - `git show --stat` do segundo commit lista só `regras.ts` e `cli.ts`;
> - `git status` não mostra o `.env`, e `ls` mostra que ele continua na pasta.

> [!tip]- Dica
> Pra commitar só alguns arquivos, use `git add` com o nome de cada um em vez de `git add .`. O `-f` força adicionar um arquivo ignorado, por isso serve pra simular o acidente.

> [!success]- Solução
> ```bash
> mkdir -p ~/lab/git-basico && cd ~/lab/git-basico
> git init
> printf "node_modules/\n.env\n" > .gitignore
> echo "# Lab" > README.md
> git add . && git commit -m "Cria projeto com README e gitignore"
>
> echo "// regras" > regras.ts; echo "// cli" > cli.ts; echo "// formatar" > formatar.ts
> git add regras.ts cli.ts               # só os dois
> git diff --staged                      # confere
> git commit -m "Adiciona regras e cli"
> git add formatar.ts
> git commit -m "Adicona formatar"       # erro de digitação de propósito
> git commit --amend -m "Adiciona formatar"
>
> echo "SENHA=123" > .env
> git add -f .env && git commit -m "Adiciona configuração"   # o acidente
> git rm --cached .env                   # sai do Git, fica no disco
> git commit -m "Remove .env do repositório"
> ```
> Funciona porque o palco deixa você escolher arquivo por arquivo. O erro mais comum é rodar `git rm .env` sem o `--cached`: aí o arquivo some do disco também.

No [[Gerenciador de Tarefas no Terminal]], a etapa 1 é exatamente isto: repositório e `.gitignore` antes do primeiro código, e um commit por assunto desde o começo.

## Me teste

> [!question]- Quais são as três áreas do Git e o que vive em cada uma?
> Pasta de trabalho (o que você edita), staging ou índice (o que vai no próximo commit) e repositório `.git` (o histórico de commits).

> [!question]- Qual a diferença entre `git diff` e `git diff --staged`?
> `git diff` mostra o que mudou e ainda não está no palco. `git diff --staged` mostra o que já está no palco e vai entrar no próximo commit.

> [!question]- Por que existe o staging, em vez de commitar tudo direto?
> Pra escolher o que entra em cada commit. Assim mudanças de assuntos diferentes viram commits diferentes, que dá pra entender e desfazer separadamente.

> [!question]- Quando não usar `git commit --amend`?
> Depois de enviar o commit pro GitHub. O `--amend` troca o commit por outro, e quem já baixou o antigo fica com uma história diferente da sua.

> [!question]+ Você pôs `.env` no `.gitignore`, mas ele continua aparecendo como modificado. Por quê?
> - a) O `.gitignore` está com a sintaxe errada
> - b) Precisa reiniciar o terminal
> - c) O `.gitignore` só vale depois do push
> - d) O `.env` já tinha sido commitado, e o Git continua rastreando
>
> > [!check]- Resposta
> > **d)** O `.gitignore` só ignora arquivos ainda não rastreados. Rode `git rm --cached .env` e commite; se tinha senha, troque a senha. A a) é a suspeita mais comum, mas `.env` numa linha sozinha é a sintaxe certa.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git init` / `git clone url` | Cria / baixa um repositório |
| `git status` | Mostra o estado de cada arquivo |
| `git add arquivo` / `git add .` | Põe no palco |
| `git commit -m "msg"` | Tira a foto |
| `git diff` / `git diff --staged` | Mudanças fora / dentro do palco |
| `git log --oneline --graph --all` | Histórico desenhado |
| `git show hash` | O que um commit mudou |
| `git restore arquivo` | Descarta a mudança |
| `git restore --staged arquivo` | Tira do palco |
| `git rm --cached arquivo` | Para de rastrear, mantém no disco |
| `git commit --amend` | Refaz o último commit (antes do push) |

- [Pro Git, capítulos 1 e 2](https://git-scm.com/book/pt-br/v2): o livro oficial, gratuito e em português, com desenhos das três áreas.

## Conexões

**Antes:** [[Terminal]] · **Depois:** [[GitHub e Pull Requests]] · **Relacionados:** [[VS Code]], [[Conventional Commits]], [[Desfazendo Mudanças (Reset e Revert)]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]], [[Estruturas de Dados do Zero]]
