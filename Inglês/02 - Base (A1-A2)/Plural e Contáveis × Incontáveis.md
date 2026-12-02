---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Artigos (a, an, the)]]"
proximo: "[[Palavras de Alta Frequência]]"
relacionados:
  - "[[There Is e There Are]]"
  - "[[Collocations]]"
tags:
  - ingles/base
nivel: escrito
revisado:
---

# Plural e Contáveis × Incontáveis

> [!abstract] Por que isso importa
> Você termina uma revisão de código e escreve no PR: *Thanks for the feedbacks! I changed the codes and added some informations.* Três erros numa frase, todos do mesmo tipo: plural em palavras que, em inglês, não têm plural. E repare que são justamente as palavras que um dev usa o dia inteiro. Acertar isso deixa o seu PR, o seu README e o seu e-mail com cara de quem escreve inglês de verdade.

**Ao final, você consegue:**
- escrever *feedback*, *code*, *information*, *advice* e *software* sem *-s* e sem *a/an*;
- contar um incontável quando precisar (*a line of code*, *a piece of advice*);
- escolher entre *many*, *much*, *a lot of*, *a few* e *a little* conforme a palavra.

## Dá pra contar?

Todo substantivo em inglês é de um de dois tipos. **Contável** dá pra contar: *one bug, two bugs*, *a file, three files*. Tem plural e aceita *a/an*. **Incontável** é visto como uma massa: *information*, *water*, *time*, *code*. Não tem plural e não aceita *a/an*.

Pense em "moedas" e "dinheiro". Moedas você conta: *three coins*. Dinheiro é uma quantidade; ninguém diz "três dinheiros". Em inglês, *coins* é contável e *money* é incontável.

O plural dos contáveis segue poucas regras:

| Termina em | Regra | Exemplo |
|---|---|---|
| a maioria | + s | bugs, files, users |
| -s, -sh, -ch, -x | + es | classes, branches, boxes |
| consoante + y | o y vira ies | queries, libraries, dependencies |
| vogal + y | + s | keys, arrays, days |

Alguns plurais são irregulares e se aprendem pelo uso: *person → people*, *child → children*, *man → men*, *woman → women*. Em código, *index* costuma virar *indexes* (*indices* também existe), e *criterion* vira *criteria*.

## Os incontáveis que pegam dev brasileiro

O problema é que várias palavras contáveis em português ("as informações", "os códigos") são **incontáveis** em inglês. Quando precisar falar de "um" deles, use a expressão da direita:

| Incontável em inglês | Como contar |
|---|---|
| *information* | *a piece of information* |
| *advice* | *a piece of advice*, *a tip* |
| *feedback* | *a comment*, *some feedback* |
| *code* | *a line of code*, *a snippet* |
| *software* / *hardware* | *a program*, *an app*, *a tool* |
| *equipment* | *a piece of equipment* |
| *homework* / *research* | *a task*, *a study* |
| *news* | *a piece of news* |

*I wrote many codes* é provavelmente o erro mais comum de dev brasileiro escrevendo em inglês. O certo é *I wrote **a lot of code***, e se quiser contar, conte as linhas: *I wrote fifty lines of code*.

> [!warning] Erro comum
> *informations*, *advices*, *feedbacks*, *softwares*, *codes*: nenhum deles tem plural. E pelo mesmo motivo *an advice* está errado, porque incontável não leva *a/an*. É ***some advice*** ou ***a piece of advice***, e *Thanks for **the feedback***.

Duas palavras enganam no sentido contrário. ***People*** já é plural (de *person*): *people **are***, nunca *people is*. E ***news*** parece plural, mas é singular e incontável: *the news **is** good*.

O ***data*** é um caso à parte. Na origem é plural de *datum*, mas em tecnologia é tratado quase sempre como incontável: ***The data is** stored in the database.* Em código e documentação, *data is* domina.

## Muito, pouco, quanto

As palavras de quantidade mudam conforme o tipo:

| | Contável (plural) | Incontável |
|---|---|---|
| Muito | *many bugs* | *much time* |
| Pouco, alguns | *a few bugs* | *a little time* |
| Quanto? | *How **many** files?* | *How **much** memory?* |
| Serve pros dois | *a lot of bugs* | *a lot of time* |

Se guardar uma coisa só, guarde o ***a lot of***: funciona com os dois tipos e é o mais natural em frase afirmativa. *I have much time* soa formal e esquisito; diga *I have a lot of time*. O *much* fica natural em pergunta e negativa: *I don't have **much** time*.

O *a* na frente de *few* e *little* muda o sentido:

- *I have **a few** questions.* (tenho algumas perguntas: sentido positivo)
- *Few people use this library.* (pouca gente usa: quase ninguém, sentido negativo)

> [!warning] Erro comum
> *How many money?* *Money* é incontável, então é ***How much money?*** O mesmo com tempo e memória: *How much time*, *How much memory*.

## Resumo

- *Information, advice, feedback, code* e *software* são incontáveis: sem *-s* e sem *a/an*.
- Contável dá pra contar (*a bug, two bugs*); incontável é massa (*code*, *money*).
- Pra contar um incontável: *a piece of advice*, *a line of code*.
- *Many* com contável, *much* com incontável; na dúvida, *a lot of*, que serve pros dois.
- *People are*, *the news is*, *the data is*.

## Pratique

### Exercícios

Escreva as respostas **antes** de abrir o gabarito. Errou 3 ou mais num bloco? Releia a seção daquele assunto e refaça o bloco amanhã.

**1. Contável (C) ou incontável (I)?** file · information · advice · bug · software · app · feedback · comment · code · snippet · money · dollar

> [!success]- Gabarito
> C: file, bug, app, comment, snippet, dollar · I: information, advice, software, feedback, code, money

**2. much, many, a few ou a little?**
1. How ___ tests are there?
2. How ___ memory does it use?
3. I don't have ___ experience with Docker.
4. There are ___ bugs left, but nothing serious.
5. She speaks ___ Spanish. (um pouco)

> [!success]- Gabarito
> 1. many · 2. much · 3. much · 4. a few · 5. a little

**3. Corrija o erro:** *Thanks for the feedbacks!* · *Can you give me an advice?* · *I wrote many codes today.* · *The news are bad.* · *I need some informations.* · *We installed three softwares.*

> [!success]- Gabarito
> *Thanks for the feedback!* · *Can you give me some advice?* (ou *a piece of advice*) · *I wrote a lot of code today.* · *The news is bad.* · *I need some information.* · *We installed three programs.*

### Desafio

**Desafio (20 min).** Você acabou de receber uma revisão de código e vai responder no PR. Escreva uma resposta de 6 frases: agradeça o feedback, diga o que mudou no código, peça uma informação que falta, peça um conselho sobre uma decisão e pergunte quanto tempo a revisão costuma levar. Use *feedback*, *code*, *information*, *advice*, *a lot of* e *how much* pelo menos uma vez.

> [!todo] Pronto quando
> - nenhum incontável tem *-s* ou *a/an*;
> - *how much* está com incontável e *many*, se aparecer, com contável no plural;
> - a resposta soa como algo que você realmente postaria num PR.

> [!tip]- Dica
> Antes de escrever cada substantivo, pergunte: dá pra dizer "two ___"? Se soa estranho (*two informations*), é incontável.

> [!success]- Solução
> *Thanks for the feedback! I changed a lot of code in the parser and removed two unused functions. I added a few lines of code to handle empty files. I need some information about the API limits: is there a doc for that? I'd also like some advice: should I split this PR into two? How much time does a review usually take here?*
>
> O erro mais comum aqui é *a few codes* ou *an information*: conte linhas (*a few lines of code*) e use *some information*.

## Me teste

> [!question]- Por que *I wrote many codes* está errado?
> Porque *code*, no sentido de código-fonte, é incontável: não tem plural e não usa *many*. O certo é *I wrote a lot of code* ou, contando, *many lines of code*.

> [!question]- Cite cinco incontáveis que brasileiro costuma pôr no plural.
> *Information, advice, feedback, software, code* (também *news*, *equipment*, *homework*, *research*).

> [!question]- Quando usar *much* e quando *many*?
> *Many* com contáveis no plural (*many files*); *much* com incontáveis (*much time*), mais natural em pergunta e negativa. Em frase afirmativa, *a lot of* serve pros dois.

> [!question]+ Qual frase está certa?
> - a) *I wrote many codes today.*
> - b) *I wrote many code today.*
> - c) *I wrote a code today.*
> - d) *I wrote a lot of code today.*
>
> > [!check]- Resposta
> > **d)** *Code* é incontável: sem plural, sem *a*, com *a lot of* em vez de *many*. A a) é o erro mais comum de dev brasileiro, traduzindo "muitos códigos".

> [!question]+ *There are ___ bugs left, we're almost done.* Qual completa com o sentido de "alguns"?
> - a) *few*
> - b) *a few*
> - c) *much*
> - d) *a little*
>
> > [!check]- Resposta
> > **b)** *A few* é "alguns", sentido positivo. A a), *few*, quer dizer "quase nenhum" e soa negativo. *Much* e *a little* são pra incontáveis.

## Consulta rápida

| | Contável | Incontável |
|---|---|---|
| Plural | bugs, queries, children | sem plural |
| Artigo | a bug | sem *a/an*; use *some* |
| Muito | many / a lot of | much / a lot of |
| Pouco | a few | a little |
| Quanto? | How many? | How much? |
| Os traiçoeiros | | information · advice · feedback · code · software · news |

- [Cambridge Dictionary: Grammar](https://dictionary.cambridge.org/grammar/british-grammar/): procure "countable and uncountable nouns" para listas maiores e casos específicos.

## Conexões

**Antes:** [[Artigos (a, an, the)]] · **Depois:** [[Palavras de Alta Frequência]] · **Relacionados:** [[There Is e There Are]], [[Collocations]]
