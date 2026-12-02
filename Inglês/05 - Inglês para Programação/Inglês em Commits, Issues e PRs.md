---
tipo: nota
importancia: alta
tempo: 55 min
revisao: 15 min
pre-requisitos:
  - "[[Imperativo]]"
  - "[[Ler Documentação]]"
proximo: "[[Inglês em Reuniões e Daily]]"
relacionados:
  - "[[Conventional Commits]]"
  - "[[GitHub e Pull Requests]]"
  - "[[Siglas Técnicas]]"
  - "[[Code Review]]"
tags:
  - ingles/programacao
nivel: escrito
revisado:
---

# Inglês em Commits, Issues e PRs

> [!abstract] Por que isso importa
> Muitos times pedem commits, issues e pull requests em inglês, e o seu GitHub é uma das primeiras coisas que um recrutador abre. A boa notícia é que esse é um inglês curto e repetitivo: sempre o mesmo formato, sempre os mesmos verbos. Dominando meia dúzia de estruturas, você escreve como um dev de time internacional, e dá pra treinar já nos seus projetos, sem esperar o emprego.

**Ao final, você consegue:**
- escrever mensagens de commit no imperativo que passam no teste "If applied, this commit will...";
- abrir uma issue de bug que qualquer pessoa consegue reproduzir sem te perguntar nada;
- comentar num code review sugerindo mudanças sem soar rude.

## O commit, no imperativo

Um teste resolve qualquer dúvida: a mensagem tem que completar a frase **"If applied, this commit will \_\_\_"** ("se aplicado, este commit vai...").

- *If applied, this commit will **fix login bug**.* (certo)
- *If applied, this commit will **fixed login bug**.* (errado)

Por isso o verbo vai na forma básica, como uma ordem ([[Imperativo]]): *Add*, *Fix*, *Remove*. Curto e sem ponto final. É a convenção do próprio projeto Git e da maioria dos projetos grandes. O prefixo (`fix:`, `feat:`) vem do padrão [[Conventional Commits]].

| Evite | Prefira |
|---|---|
| `Fixed the bug` | `fix: handle empty task title` |
| `Adding filter` | `feat: add priority filter to list command` |
| `changes` | `refactor: extract JSON storage into its own module` |
| `update readme` | `docs: add usage examples to README` |

Poucos verbos resolvem a maioria das mensagens: *Add* (algo novo), *Fix* (corrigir), *Remove* (tirar), *Update* / *Bump* (atualizar / subir versão), *Rename* / *Move*, *Extract* (separar em partes), *Handle* (tratar um caso ou erro), *Prevent* / *Allow* (impedir / permitir), *Replace X with Y* (trocar X por Y).

> [!warning] Erro comum
> Usar o passado (*Fixed*, *Added*), porque em português a gente diria "corrigi o bug". Outro erro é traduzir o que você fez palavra por palavra: "arrumei o bug do login" não é *Arranged the login bug* (*arrange* é arrumar no sentido de organizar). Descreva **o que mudou**: `fix: reject login with expired token`.

## Uma issue que qualquer um reproduz

Uma issue de bug boa deixa **qualquer pessoa reproduzir** o problema sem te perguntar nada. A estrutura é a mesma em qualquer projeto:

```markdown
**Title:** `list` crashes when tasks.json is empty

### Steps to reproduce
1. Create an empty `tasks.json`
2. Run `tasks list`

### Expected behavior
A message saying "No tasks yet".

### Actual behavior
The app crashes with `SyntaxError: Unexpected end of JSON input`.

### Environment
- Node 22, Windows 11
- tasks v1.1.0
```

O **título** descreve o sintoma no presente: *crashes*, *fails*, *shows*. **Expected** é o que deveria acontecer; **Actual** é o que aconteceu. E a mensagem de erro vai **exata**, copiada e colada: "deu um erro de JSON" não ajuda ninguém.

Pra pedir uma funcionalidade nova, troque passos e erro por problema e proposta:

```markdown
**Title:** Add due dates to tasks

### Problem
I can't tell which tasks are urgent.

### Proposal
Add a `--due YYYY-MM-DD` option to `add` and highlight overdue tasks on `list`.
```

Nenhum dos dois exige inglês avançado. São frases curtas, quase listas. O que dá trabalho é a estrutura, e ela é sempre a mesma.

## O pull request: o quê, por quê e como testar

A descrição de um PR responde três perguntas. O revisor lê isso antes de abrir o código, então é o que decide se a revisão vai ser rápida:

```markdown
## What
Adds a `--priority` option to `add` and `list`.

## Why
With 30+ tasks it's hard to find the urgent ones. Closes #12.

## How to test
1. `npm run dev -- add "Test" --priority high`
2. `npm run dev -- list --priority high` shows only the new task

## Notes
Old tasks without priority default to `medium`.
```

O *Closes #12* no texto faz o GitHub fechar a issue 12 automaticamente quando o PR entra na branch principal ([[GitHub e Pull Requests]]).

## Revisar com educação

Aqui o inglês de quem fala português pode soar rude sem querer. Em inglês, **pergunta suaviza**: um comentário em forma de afirmação soa como ataque, e o mesmo conteúdo como pergunta soa como colaboração.

- *Wrong.* (ofende)
- *I think this might not handle an empty list. What do you think?* (convida)

As duas apontam o mesmo problema; a segunda abre conversa. Estas frases cobrem quase tudo:

| Intenção | Frase |
|---|---|
| sugerir | *What do you think about extracting this into a function?* |
| perguntar | *What happens if the list is empty here?* |
| detalhe pequeno | *nit: typo in "recieve" (should be "receive")* |
| bloquear com motivo | *This would break existing JSON files. Could we add a migration?* |
| elogiar | *Nice catch!* · *This is much cleaner, thanks!* |
| aprovar | *LGTM* |

***nit*** (de *nitpick*, implicar com detalhe) marca algo pequeno que não bloqueia o PR. ***LGTM*** é *looks good to me* ([[Siglas Técnicas]] tem outras).

Quando é você que recebe a revisão:

| Situação | Frase |
|---|---|
| concordou e corrigiu | *Good point, fixed in a1b2c3d.* |
| discorda com educação | *I considered that, but it would require X. Happy to change it if you feel strongly.* |
| vai fazer depois | *Agreed. I'll handle it in a follow-up PR.* |
| não entendeu | *Could you clarify what you mean by...?* |

> [!warning] Erro comum
> Exagerar no *please* e no *sorry*. Um *could you* já é educado, e pedir desculpas por revisar o código de alguém soa estranho: revisar é o seu trabalho. Outras expressões que você vai ver toda hora: *out of scope* (fora do escopo deste PR), *edge case* (caso de borda), *breaking change* (mudança que quebra compatibilidade), *blocked by #12* (depende da issue 12).

## Resumo

- Commit no imperativo, completando "If applied, this commit will...": *Fix*, *Add*, nunca *Fixed*.
- Descreva o que mudou, não traduza o que você fez.
- Issue de bug: Steps to reproduce, Expected, Actual (com o erro exato), Environment.
- PR: What, Why, How to test.
- Review em forma de pergunta (*What do you think about...?*) e *nit:* pra detalhe que não bloqueia.

## Pratique

**Desafio (40 min).** Passe um projeto seu pro inglês, como faria num time internacional. Pegue as últimas 10 mensagens de commit de um projeto seu e reescreva-as em inglês, no imperativo e no padrão Conventional Commits (no papel; não precisa mexer no histórico). Depois escreva, em inglês, uma issue de bug de algo real seu e a descrição de um PR que a corrigiria.

> [!todo] Pronto quando
> - as 10 mensagens passam no teste "If applied, this commit will..." e têm prefixo (`feat:`, `fix:`, `docs:`...);
> - a issue tem Steps to reproduce, Expected, Actual (com o erro exato) e Environment;
> - o PR tem What, Why e How to test, e cita a issue com *Closes #N*.

> [!tip]- Dica
> Pra cada commit antigo, pergunte "o que mudou no código?" e comece pelo verbo da lista: *Add*, *Fix*, *Remove*, *Extract*, *Handle*. Se não souber como escrever algo, procure um PR parecido num projeto grande (TypeScript, Node.js, VS Code) e imite a construção.

> [!success]- Solução
> Exemplos de reescrita: "arrumei o bug do título vazio" vira `fix: reject empty task title` · "coloquei filtro" vira `feat: add --priority filter to list` · "mudanças no readme" vira `docs: add install instructions to README` · "separei o código do arquivo" vira `refactor: move file storage into storage.ts`.
> Issue: *Title: `done` accepts an id that doesn't exist* · *Steps: 1. Run `tasks done 99`* · *Expected: an error saying "Task 99 not found"* · *Actual: the command exits with no message* · *Environment: Node 22, Windows 11*.
> PR: *What: Validates the id in `done` and `remove`. Why: Wrong ids failed silently. Closes #3. How to test: run `tasks done 99` and check the error message.*
> O erro mais comum é sair no passado por hábito (*Fixed*, *Added*). Releia cada mensagem com "If applied, this commit will..." na frente.

No [[Gerenciador de Tarefas no Terminal]], faça todos os commits, issues e PRs em inglês desde o primeiro dia: o projeto vira treino e portfólio ao mesmo tempo.

## Me teste

> [!question]- Em que forma verbal se escreve uma mensagem de commit em inglês, e qual o teste pra conferir?
> No imperativo: *Add*, *Fix*, *Remove*. O teste é completar "If applied, this commit will...": *will fix* funciona, *will fixed* não.

> [!question]- Quais são as partes de uma boa issue de bug?
> Steps to reproduce (passos), Expected behavior (o esperado), Actual behavior (o que aconteceu, com a mensagem de erro exata) e Environment (versões e sistema).

> [!question]- O que vai na descrição de um PR?
> *What* (o que muda), *Why* (por quê, citando a issue) e *How to test* (como o revisor confere).

> [!question]- Como responder a um revisor depois de corrigir o que ele pediu?
> *Good point, fixed in a1b2c3d.* (com o hash do commit da correção).

> [!question]+ Qual mensagem de commit segue a convenção?
> - a) `Fixed login bug`
> - b) `fixing the bug of login`
> - c) `I fixed the login`
> - d) `fix: redirect to login when the session expires`
>
> > [!check]- Resposta
> > **d)** Imperativo (*fix*, *redirect*), com prefixo do Conventional Commits e dizendo **o que** mudou. A a) é o erro mais comum: passado, como se diria em português.

> [!question]+ Qual comentário de review soa colaborativo em inglês?
> - a) *What happens if the list is empty here?*
> - b) *Wrong.*
> - c) *Sorry, sorry, but please, please change this.*
> - d) *You forgot the empty list.*
>
> > [!check]- Resposta
> > **a)** A pergunta aponta o problema e abre conversa. A b) e a d) soam como ataque, e a c) exagera no *sorry* e no *please*, o que soa inseguro.

## Consulta rápida

| Onde | Fórmula |
|---|---|
| Commit | `tipo: verbo no imperativo + o quê` |
| Issue de bug | Steps to reproduce · Expected · Actual · Environment |
| Issue de feature | Problem · Proposal |
| PR | What · Why · How to test |
| Sugerir | *What do you think about...?* |
| Corrigiu | *Good point, fixed in abc123.* |
| Aprovar | *LGTM* |

- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): a especificação oficial dos prefixos (`feat:`, `fix:`...), curta e cheia de exemplos de mensagem.
- [GitHub Docs: Linking a pull request to an issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue): todas as palavras (*Closes*, *Fixes*, *Resolves*) que fecham uma issue pelo PR.

## Conexões

**Antes:** [[Imperativo]], [[Ler Documentação]] · **Depois:** [[Inglês em Reuniões e Daily]] · **Relacionados:** [[Conventional Commits]], [[GitHub e Pull Requests]], [[Siglas Técnicas]], [[Code Review]]
