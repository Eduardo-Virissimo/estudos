---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Git Básico]]"
  - "[[SSH]]"
proximo: "[[Branches, Merge e Conflitos]]"
relacionados:
  - "[[Conventional Commits]]"
  - "[[Code Review]]"
  - "[[Inglês em Commits, Issues e PRs]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# GitHub e Pull Requests

> [!abstract] Por que isso importa
> Num time, quase nenhum código entra na `main` sem passar por um pull request: você propõe a mudança, alguém revisa, você ajusta, e só então ela entra. Na primeira semana de trabalho você vai abrir PRs e revisar os dos outros. E o seu perfil no GitHub é onde o recrutador olha o seu código antes da entrevista.

**Ao final, você consegue:**
- ligar um projeto local ao GitHub e manter os dois sincronizados com `push`, `pull` e `fetch`;
- abrir um PR pequeno, com descrição que responde o quê, por quê e como testar, e fechar a issue sozinho no merge;
- contribuir num repositório que não é seu, com fork e PR.

## Local e remoto não se sincronizam sozinhos

Até aqui o seu repositório morava só no seu computador. Se o disco morre, o histórico vai junto. O **GitHub** guarda uma cópia na internet: vira backup, portfólio e lugar onde o time colabora.

Depois de ligar os dois, o repositório existe no **local** (seu computador) e no **remoto** (GitHub), que por convenção se chama `origin`. E eles **não se sincronizam sozinhos**: você manda e busca mudanças com comandos.

```bash
# Crie um repositório VAZIO no site (sem README) e então:
git remote add origin git@github.com:usuario/tarefas.git
git push -u origin main   # -u liga a main local à remota (só na primeira vez)

# Ou, com o GitHub CLI, cria o repositório e envia de uma vez:
gh repo create tarefas --public --source=. --push
```

No dia a dia, quatro comandos:

```bash
git push        # envia os seus commits
git pull        # baixa os commits dos outros E junta com os seus
git fetch       # só baixa, sem mexer nos seus arquivos
git remote -v   # mostra pra onde o origin aponta
```

O `pull` é um `fetch` seguido de um merge: baixa e já junta. O `fetch` só traz as novidades, pra você olhar antes de decidir.

Pra entrar, o GitHub não aceita mais senha no terminal. Você usa uma chave **SSH** cadastrada no site ([[SSH]]) ou o **GitHub CLI** (`gh auth login`, que guarda um token por você).

> [!warning] Erro comum
> Trabalhar a tarde toda e o `push` ser recusado:
> ```text
>  ! [rejected]        main -> main (fetch first)
> hint: Updates were rejected because the remote contains work that you do not
> hint: have locally.
> ```
> O GitHub tem commits que você não tem. Rode `git pull`, resolva conflitos se houver, e tente o `push` de novo. Pra não chegar nisso, rode `git pull` **antes** de começar a trabalhar.

> [!info]- Aprofundamento: "Need to specify how to reconcile divergent branches"
> Se o `git pull` parar com essa mensagem, é porque você e o remoto têm commits diferentes e o Git quer saber como juntar. Diga uma vez: `git config --global pull.rebase false` (junta com merge, o mais simples pra começar). A alternativa com rebase está em [[Rebase e Cherry Pick]].

## O caminho de um pull request

Em projeto de time, ninguém commita direto na `main`. O caminho é este:

```bash
git switch main && git pull               # parte da main atualizada
git switch -c feat/filtro-prioridade      # 1. branch nova
# ... edita e commita ...
git push -u origin feat/filtro-prioridade # 2. envia a branch
gh pr create --fill                       # 3. abre o PR (ou pelo botão no site)
```

O **pull request** é uma página onde o time vê exatamente o que mudou, comenta linhas específicas, pede ajustes e aprova. Você faz os ajustes **na mesma branch**, com novos commits e `git push`, e o PR se atualiza sozinho. Aprovado, alguém faz o merge na `main` e a branch é apagada.

Depois do merge, atualize o seu computador:

```bash
git switch main && git pull               # traz o merge pra sua main local
git branch -d feat/filtro-prioridade      # apaga a branch local
```

Por que tanto processo? Porque **um segundo par de olhos pega bugs que você não viu**, e porque a `main` fica sempre funcionando. Pra ninguém pular a etapa sem querer, o time protege a `main` no GitHub exigindo PR, como mostra [[Git Flow]].

Se a `main` andou enquanto você trabalhava, o PR pode ficar com conflito. Você traz a `main` pra sua branch e resolve lá, como em [[Branches, Merge e Conflitos]].

## Um PR que dá vontade de revisar

Abrir um PR é fácil. Abrir um que alguém consegue revisar de verdade pede quatro coisas.

Seja **pequeno**: até umas 300 linhas mudadas. PR de 2.000 linhas não é revisado, é aprovado no cansaço. Tenha **um assunto só**: correção e refatoração vão em PRs separados. Dê um **título claro**, como `feat: adiciona filtro por prioridade` ([[Conventional Commits]]). E escreva uma descrição que responda **o quê, por quê e como testar**:

```markdown
## O que muda
Adiciona `--prioridade alta|média|baixa` ao comando `list`.

## Por quê
Com 30+ tarefas, ficou difícil achar as urgentes.

## Como testar
1. `npm run dev -- add "Teste" --prioridade alta`
2. `npm run dev -- list --prioridade alta` → só a tarefa nova aparece

Closes #12
```

O `Closes #12` fecha a issue 12 automaticamente quando o PR entra na branch principal. Uma **issue** é um item da lista de tarefas e bugs do repositório.

> [!warning] Erro comum
> Escrever "Fecha #12" em português e esperar que a issue feche. O GitHub só entende as palavras em inglês: `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves`, `resolved`. Com "Fecha", o número vira só um link, e a issue fica aberta.

Quando for a sua vez de revisar, comente o **código**, nunca a pessoa, e prefira perguntas: "o que acontece se a lista vier vazia?" funciona melhor que "isso está errado". Separe o que **bloqueia** (bug, segurança) do que é **sugestão**; um `nit:` no começo avisa que é detalhe de gosto. A nota [[Code Review]] aprofunda.

## Contribuindo no que não é seu

Num projeto de outra pessoa, você não pode criar branches no repositório dela. A saída é o **fork**: uma cópia do repositório inteiro na **sua** conta.

```bash
gh repo fork dono/projeto --clone   # cópia na sua conta + clone local
# branch → commits → push no SEU fork → PR pro repositório original
```

Antes de mandar um PR grande num projeto alheio, abra ou comente uma issue pra combinar a ideia com quem cuida dele. Ninguém gosta de receber um PR enorme sobre algo que não estava nos planos.

E capriche no **README**, a capa do repositório: o que é, como instalar, como usar e um print. É a primeira coisa que um recrutador vê ([[Portfólio e GitHub]]).

> [!warning] Erro comum
> Subir um `.env` ou um token num repositório público. Robôs varrem o GitHub o tempo todo atrás de chaves, e encontram em minutos. O primeiro passo é **revogar** a chave no serviço de onde ela veio e gerar outra. Apagar o commit não resolve: alguém pode já ter copiado. Mais em [[Gestão de Secrets]].

## Resumo

- PR é o caminho do código num time: branch, push, PR, revisão, ajustes na mesma branch, merge.
- Local e `origin` não se sincronizam sozinhos: `push` envia, `pull` baixa e junta, `fetch` só baixa.
- `git pull` antes de começar; push recusado com `fetch first` pede um `pull` primeiro.
- PR bom: pequeno, um assunto, título claro, descrição com o quê, por quê e como testar; `Closes #N` em inglês.
- Segredo vazado: revogue primeiro. Apagar o commit não basta.

## Pratique

**Onde fazer:** no repositório próprio `modelo-ts`, de [[Configurando um Projeto TypeScript]], publicado no GitHub.

**Desafio (40 min).** Publique no GitHub o seu `modelo-ts` (o projeto modelo de [[Configurando um Projeto TypeScript]]) e faça o ciclo completo de um PR sozinho. Crie uma issue "Adicionar seção Como usar no README". Numa branch `docs/como-usar`, faça dois commits e abra o PR com descrição no formato da nota e `Closes #1`. Comente uma linha do seu próprio PR, corrija com um novo commit e faça o merge pelo site. Por fim, atualize a `main` local e apague a branch.

> [!todo] Pronto quando
> - a issue #1 aparece como fechada pelo PR, sem você fechar à mão;
> - o PR mostra o comentário e o commit de correção depois dele;
> - `git status` na `main` local diz `Your branch is up to date with 'origin/main'` e `git branch` não lista mais `docs/como-usar`.

> [!tip]- Dica
> A issue só fecha sozinha se o PR for juntado na branch principal do repositório, e se a palavra-chave estiver em inglês. Depois do merge pelo site, a sua `main` local ainda não sabe de nada: falta um `pull`.

> [!success]- Solução
> ```bash
> cd ~/projetos/modelo-ts
> gh repo create modelo-ts --public --source=. --push   # cria e envia a main
> gh issue create --title "Adicionar seção Como usar no README" --body "Explicar como rodar."
>
> git switch -c docs/como-usar
> echo "## Como usar" >> README.md && git commit -am "docs: adiciona seção Como usar"
> echo "Rode os comandos no terminal." >> README.md && git commit -am "docs: explica como rodar"
> git push -u origin docs/como-usar
> gh pr create --title "docs: adiciona seção Como usar" --body "Explica como rodar o projeto. Closes #1"
>
> # comente uma linha pelo site, depois corrija:
> echo "Exemplo: npm run dev" >> README.md && git commit -am "docs: adiciona exemplo"
> git push                                  # o PR se atualiza sozinho
>
> # merge pelo botão do site, então:
> git switch main && git pull
> git branch -d docs/como-usar
> ```
> O erro mais comum é abrir um PR novo pra cada correção. Não precisa: todo push na mesma branch entra no mesmo PR.

No [[Gerenciador de Tarefas no Terminal]], as etapas 5 e 6 usam isto: publicar a 1.0.0 com README e fazer cada extra entrar por PR.

## Me teste

> [!question]- Qual a diferença entre `git fetch` e `git pull`?
> `fetch` só baixa os commits do remoto, sem mexer nos seus arquivos. `pull` baixa e já junta na sua branch atual (é um `fetch` seguido de merge).

> [!question]- O que faz o `-u` em `git push -u origin feat/x`?
> Liga a branch local à remota, pra os próximos `push` e `pull` funcionarem sem dizer os nomes.

> [!question]- O revisor pediu um ajuste no seu PR. Você abre outro PR?
> Não. Você commita o ajuste na mesma branch e dá `git push`; o PR se atualiza sozinho.

> [!question]- Qual a diferença entre fork e branch?
> Branch é uma linha de trabalho dentro do mesmo repositório. Fork é uma cópia do repositório inteiro na sua conta, usada pra contribuir onde você não tem permissão de escrita.

> [!question]+ Qual linha na descrição do PR fecha a issue 12 quando ele for juntado na `main`?
> - a) `Fecha #12`
> - b) `Issue: 12`
> - c) `Closes #12`
> - d) `#12 done`
>
> > [!check]- Resposta
> > **c)** O GitHub reconhece palavras-chave em inglês (`closes`, `fixes`, `resolves` e variações) seguidas do número. A a) é a armadilha: em português, o `#12` vira só um link e a issue continua aberta.

> [!question]+ Você subiu um token sem querer num repositório público. Qual o primeiro passo?
> - a) Revogar o token e gerar outro
> - b) Apagar o commit com `reset` e `push --force`
> - c) Deixar o repositório privado
> - d) Adicionar o arquivo no `.gitignore`
>
> > [!check]- Resposta
> > **a)** Robôs acham tokens em minutos, então ele pode já ter sido copiado. Reescrever o histórico ou esconder o repositório vem depois, se vier: o que protege é revogar.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git remote add origin url` | Liga ao GitHub |
| `git push -u origin nome` | Primeiro envio de uma branch |
| `git push` / `git pull` / `git fetch` | Envia / baixa e junta / só baixa |
| `gh repo create nome --source=. --push` | Cria o repositório e envia |
| `gh pr create --fill` | Abre um PR com os dados dos commits |
| `gh pr checkout 12` | Baixa o PR 12 pra testar |
| `gh repo fork dono/repo --clone` | Fork + clone |

- [GitHub Docs: Sobre pull requests](https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests): o processo inteiro, em português.
- [GitHub Docs: Vincular um PR a uma issue](https://docs.github.com/pt/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue): a lista oficial das palavras-chave que fecham issues.

## Conexões

**Antes:** [[Git Básico]], [[SSH]] · **Depois:** [[Branches, Merge e Conflitos]] · **Relacionados:** [[Conventional Commits]], [[Code Review]], [[Inglês em Commits, Issues e PRs]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
