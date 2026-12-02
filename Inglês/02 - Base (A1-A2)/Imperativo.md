---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Presente Simples]]"
proximo: "[[Passado Simples]]"
relacionados:
  - "[[Ler Documentação]]"
  - "[[Inglês em Commits, Issues e PRs]]"
  - "[[Pedir Ajuda e Esclarecimento]]"
tags:
  - ingles/base
nivel: escrito
revisado:
---

# Imperativo

> [!abstract] Por que isso importa
> Abra o README de qualquer projeto no GitHub: *Clone the repository. Install the dependencies. Run the app.* A mensagem de erro diz *Try again later*, o commit diz *Fix login bug*. Você lê imperativo o dia inteiro, e no primeiro emprego vai escrever também: passos de README, mensagens de commit, pedidos no chat do time. É a forma mais simples do inglês, e o único cuidado de verdade é o tom.

**Ao final, você consegue:**
- seguir e escrever passos de instalação no imperativo, com *First*, *Then* e *Finally*;
- escrever mensagens de commit no padrão do mercado (*Fix login bug*, não *Fixed*);
- transformar uma ordem seca num pedido educado a um colega com *Could you...?*.

## Só o verbo, sem sujeito

O **imperativo** é o jeito de dar instruções, ordens e conselhos. Ele é o verbo na forma básica e mais nada: **sem sujeito**, **sem -s**, **sem *to***. Quem recebe a instrução é um "você" escondido, como no português "abra o arquivo".

| | Exemplo |
|---|---|
| Afirmativa | ***Open** the terminal.* · ***Be** careful.* |
| Negativa | ***Don't** run this in production.* · ***Never** share your token.* |
| Com a gente | ***Let's** start.* · ***Let's not** change it now.* |

A negativa é sempre ***Don't*** + verbo, não importa com quem você fala. E ***Let's*** (de *let us*) é o "vamos": um convite que inclui você na ação.

- *Let's deploy after lunch.* (Vamos fazer o deploy depois do almoço.)
- *Don't merge it yet.* (Não faça o merge ainda.)

O exemplo mostrou as duas formas que mais aparecem no chat de um time: sugerir algo pra todos e pedir pra alguém não fazer.

> [!warning] Erro comum
> Colocar coisa demais no verbo. *Don't to touch it* e *No touch it*: o certo é ***Don't touch it***. *Let's to go* e *Let's going*: o certo é ***Let's go***. *Clicks here* ou *You click here*, numa instrução: o certo é ***Click** here*.

## Os verbos da documentação

Documentação técnica é escrita quase inteira no imperativo, e um punhado de verbos aparece em toda parte:

| Verbo | Exemplo real |
|---|---|
| *run* | *Run `npm test`.* |
| *install* | *Install the dependencies.* |
| *click* / *select* | *Select a file and click Upload.* |
| *enter* / *type* | *Enter your email.* |
| *make sure* / *ensure* | *Make sure Node is installed.* |
| *note* | *Note that this is case-sensitive.* |
| *see* | *See the docs for more details.* |
| *set* | *Set the `PORT` environment variable.* |
| *add* / *remove* | *Add this line to your config.* |
| *try* | *Try again later.* |

Preste atenção especial no ***Make sure***: "garanta que", "confira que". É um dos mais comuns em documentação e um dos mais pulados. Muita gente lê como um aviso qualquer e passa meia hora depois descobrindo que era exatamente o passo que faltava.

Pra uma sequência de passos, o inglês usa uma escadinha: *First, ... Then, ... Next, ... Finally, ...*

```text
First, clone the repository.            Primeiro, clone o repositório.
Then, install the dependencies.         Depois, instale as dependências.
Make sure port 3000 is free.            Confira que a porta 3000 está livre.
Finally, run `npm run dev`.             Por fim, rode `npm run dev`.
```

O exemplo mostrou um *Getting started* completo: cada linha é um verbo no imperativo, e as palavras de sequência dão a ordem.

## Mensagens de commit no imperativo

O padrão do mercado pra mensagem de commit é o imperativo: *Fix login bug*, e não *Fixed* nem *Fixes*. O motivo é que a mensagem completa a frase "se aplicado, este commit vai...":

```text
(If applied, this commit will) fix login bug          certo
(If applied, this commit will) fixed login bug        não encaixa
```

É também o estilo que o próprio Git usa nas mensagens que ele gera, como *Merge branch 'main'* e *Revert "Add cache"*. Com o padrão Conventional Commits, o imperativo continua depois do prefixo: *feat: add dark mode*, *fix: handle empty task title*. A nota [[Inglês em Commits, Issues e PRs]] aprofunda.

> [!warning] Erro comum
> Escrever o commit no passado, como se contasse o que você fez: *Added tests*, *Fixed the bug*. Não quebra nada, mas destoa do histórico de qualquer projeto profissional. Pense "este commit vai..." e escreva ***Add tests***, ***Fix the bug***.

## Do direto ao educado

Na documentação, o imperativo puro é perfeito: ninguém se ofende com *Run the tests*. Falando com uma **pessoa**, a mesma frase pode soar como ordem. O tom sobe assim:

| Situação | Forma |
|---|---|
| Instrução escrita, documentação | *Run the tests.* |
| Colega próximo, informal | *Please run the tests.* · *Run the tests, please.* |
| Pedido educado | *Could you run the tests?* |
| Muito educado | *Would you mind running the tests?* |

Repare que a forma educada vira **pergunta**: *Could you...?*, "você poderia...?". E repare no *Would you mind*: depois dele, o verbo vai com *-ing*.

É aqui que muito brasileiro soa rude sem querer. "Me manda o arquivo" é normal entre colegas no Brasil. Traduzido ao pé da letra, *Send me the file*, pra alguém de outro time ou de fora da empresa, soa seco. Até *Please send me the file* ainda soa como ordem. O natural é ***Could you send me the file?***

> [!info]- Aprofundamento: o *please* não conserta tudo
> Em português, "por favor" suaviza quase qualquer frase. Em inglês, *please* + imperativo continua sendo uma instrução educada, que soa bem em placa e em formulário (*Please enter your email*). Num pedido a uma pessoa, a pergunta com *Could you* é o que deixa o tom de pedido.

## Resumo

- O imperativo é o verbo puro, sem sujeito: *Run the tests*. Negativa: *Don't* + verbo. "Vamos": *Let's* + verbo.
- Nada de *to*, *-s* ou *no*: *Don't do it*, *Let's go*, *Click here*.
- *Make sure* = garanta que. Passos: *First, Then, Next, Finally*.
- Commit no imperativo: *Fix login bug*, porque completa "este commit vai...".
- Pedido a uma pessoa: *Could you...?* O imperativo puro pode soar seco.

## Pratique

### Exercícios

Escreva as respostas **antes** de abrir o gabarito. Errou 3 ou mais num bloco? Releia a seção daquele assunto e refaça o bloco amanhã.

**1. Complete com:** *run · don't forget · make sure · enter · don't use · let's*
1. ___ your password and press Enter.
2. ___ the tests before you push.
3. ___ to save your work.
4. ___ `var`; use `let` or `const`.
5. ___ Docker is running.
6. ___ take a break.

> [!success]- Gabarito
> 1. Enter · 2. Run · 3. Don't forget · 4. Don't use · 5. Make sure · 6. Let's

**2. Corrija o erro.**
1. Don't to touch the config.
2. Let's to start the meeting.
3. No run this command.
4. Clicks the button.
5. Fixed typo in README. (mensagem de commit)

> [!success]- Gabarito
> 1. Don't touch the config. · 2. Let's start the meeting. · 3. Don't run this command. · 4. Click the button. · 5. Fix typo in README

**3. Deixe educado com *Could you...?***
1. Send me the link.
2. Review my PR.
3. Repeat that.
4. Speak more slowly.

> [!success]- Gabarito
> 1. Could you send me the link? · 2. Could you review my PR? · 3. Could you repeat that? · 4. Could you speak more slowly?

**4. Escreva a mensagem de commit em inglês.**
1. Corrigi o cálculo do total.
2. Adicionei validação no título da tarefa.
3. Removi o código que não era usado.

> [!success]- Gabarito
> 1. Fix total calculation · 2. Add validation to task title · 3. Remove unused code

### Desafio

**Desafio (30 min).** Escreva a seção *Getting started* do README de um projeto seu, em inglês: de cinco a oito passos no imperativo, com *First*, *Then* e *Finally*, pelo menos um *Don't*, um *Make sure* e um *Note that*. Depois siga os seus próprios passos numa pasta nova (`~/lab/teste-readme`), do zero, como se fosse outra pessoa.

> [!todo] Pronto quando
> - a seção tem de 5 a 8 passos, todos começando com verbo (ou com *First*/*Then*/*Finally* + verbo);
> - tem pelo menos um *Don't*, um *Make sure* e um *Note that*;
> - seguindo só os passos, numa pasta limpa, o projeto roda sem você consultar mais nada.

> [!tip]- Dica
> Escreva enquanto faz: clone o projeto numa pasta nova e anote cada comando que você digita. Cada comando vira um passo. Se você travou em algum ponto, faltou um passo ali.

> [!success]- Solução
> ````markdown
> ## Getting started
>
> 1. First, make sure you have Node 22 or later installed (`node -v`).
> 2. Clone the repository and open the folder.
> 3. Then, install the dependencies with `npm install`.
> 4. Copy `.env.example` to `.env`. Don't commit the `.env` file.
> 5. Note that the app uses port 3000 by default. Set `PORT` in `.env` to change it.
> 6. Finally, run `npm run dev` and open http://localhost:3000.
> ````
> O erro mais comum é pular o passo que "todo mundo sabe", como copiar o `.env`. Quem chega ao projeto pela primeira vez não sabe, e é por isso que você testa numa pasta limpa.

No [[Gerenciador de Tarefas no Terminal]], a etapa de publicar a 1.0.0 pede um README com instalação e uso: é este mesmo *Getting started*, e os commits do projeto todo seguem o padrão imperativo.

## Me teste

> [!question]- Como se forma o imperativo negativo?
> *Don't* + verbo na forma básica, pra qualquer pessoa: *Don't run this in production*.

> [!question]- Por que uma mensagem de commit fica *Fix bug* e não *Fixed bug*?
> Porque a convenção é o imperativo: a mensagem completa a frase "If applied, this commit will...". *Will fix bug* encaixa; *will fixed bug* não.

> [!question]- O que significa *Make sure* numa documentação, e por que não pular?
> "Garanta que", "confira que": *Make sure Node is installed*. Costuma ser um pré-requisito real; pular a linha é o jeito mais comum de travar na instalação.

> [!question]- Como pedir o arquivo a alguém de outro time sem soar seco?
> *Could you send me the file?* Num pedido a uma pessoa, a pergunta com *Could you* soa natural; *Send me the file*, e até *Please send me the file*, soam como ordem.

> [!question]+ Qual é o imperativo negativo certo?
> - a) *No push to main.*
> - b) *Not push to main.*
> - c) *Don't push to main.*
> - d) *Doesn't push to main.*
>
> > [!check]- Resposta
> > **c)** A negativa do imperativo é sempre *Don't* + verbo. A a) é a tradução literal de "não" e não existe como instrução; a d) usa o *does* da terceira pessoa, que não entra no imperativo.

> [!question]+ Qual mensagem de commit segue o padrão?
> - a) *Fixed the login redirect*
> - b) *Fix the login redirect*
> - c) *Fixes the login redirect*
> - d) *Fixing the login redirect*
>
> > [!check]- Resposta
> > **b)** O padrão é o imperativo, que completa "this commit will...". A a) é o erro mais comum: escrever no passado, como quem conta o que fez.

## Consulta rápida

| Forma | Exemplo |
|---|---|
| Verbo puro | *Run the tests.* |
| Don't + verbo | *Don't push to main.* |
| Let's + verbo | *Let's deploy.* |
| Pedido educado | *Could you...?* · *Would you mind + -ing?* |
| Sequência | *First, Then, Next, Finally* |
| Commit | *Fix bug* · *Add tests* · *Remove unused code* |

- [Google developer documentation style guide: Procedures](https://developers.google.com/style/procedures): como escrever passos de instrução que qualquer pessoa consegue seguir; um ótimo modelo pro seu README.

## Conexões

**Antes:** [[Presente Simples]] · **Depois:** [[Passado Simples]] · **Relacionados:** [[Ler Documentação]], [[Inglês em Commits, Issues e PRs]], [[Pedir Ajuda e Esclarecimento]]
