---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Perguntas e Negativas]]"
  - "[[Imperativo]]"
proximo: "[[Present Perfect]]"
relacionados:
  - "[[Conversação]]"
  - "[[Inglês em Reuniões e Daily]]"
  - "[[Inglês em Commits, Issues e PRs]]"
tags:
  - ingles/base
nivel: escrito
revisado:
---

# Pedir Ajuda e Esclarecimento

> [!abstract] Por que isso importa
> Numa call, o tech lead explica uma tarefa em inglês, rápido, e você pega uns 70%. No fim ele pergunta: *Does that make sense?* Com vergonha, você diz *Yes!* e sai da chamada sem saber o que fazer. Nenhuma conversa em outra língua flui 100%, nem pra quem é fluente. O que separa quem trava de quem segue é ter **frases prontas** pra quando não entende.

**Ao final, você consegue:**
- pedir pra repetir ou falar mais devagar sem soar brusco;
- perguntar o que uma palavra significa e confirmar com as suas palavras o que entendeu;
- escrever um pedido de ajuda técnica que dá pra responder de primeira, sem idas e vindas.

## Pedir pra repetir sem soar brusco

| Frase | Quando |
|---|---|
| *Sorry?* | não ouviu, rápido |
| *Sorry, could you say that again?* | o padrão, serve sempre |
| *Could you speak a bit more slowly, please?* | rápido demais |
| *Sorry, I didn't catch that.* | perdeu uma parte |
| *Sorry, the connection is bad. Could you repeat that?* | numa call |

O *Sorry* que abre quase todas não é um pedido de desculpas de verdade: é como o "oi, desculpa" do português, que suaviza o pedido. E *I didn't catch that*, literalmente "não peguei isso", é dos mais naturais: nativos usam o tempo todo.

Duas formas soam mal. *Repeat, please* é o [[Imperativo]] puro e soa como ordem. *What?* sozinho soa brusco, quase rude. A frase que nunca falha é ***Sorry, could you say that again?***

> [!warning] Erro comum
> O pior erro não é de inglês: é **fingir que entendeu**. Balançar a cabeça e depois entregar a coisa errada custa dias. Ninguém espera que você entenda tudo de primeira, e perguntar mostra que você está prestando atenção.

## O que significa, e o que você quis dizer

| Frase | Exemplo |
|---|---|
| *What does ___ mean?* | *What does "flaky" mean?* (o que significa "flaky"?) |
| *What do you mean by ___?* | *What do you mean by "ship it"?* (o que você quer dizer com "ship it"?) |
| *How do you spell that?* | pra nomes e termos que você precisa escrever |
| *How do you say ___ in English?* | *How do you say "prazo" in English?* (é *deadline*) |

As duas primeiras perguntam coisas diferentes. *What does X mean?* pergunta o **significado da palavra**, o do dicionário. *What do you mean by X?* pergunta o que **aquela pessoa quis dizer** naquele contexto. Você pode saber que *ship* é "enviar" e ainda não entender o *let's ship it* do colega; aí é *What do you mean by "ship it"?* (é "vamos lançar").

> [!warning] Erro comum
> *What means X?*, montado como "o que significa X?". Falta o ajudante: ***What does X mean?*** A nota [[Perguntas e Negativas]] explica a fórmula.

## Confirmar com as suas palavras

Repetir, com as suas palavras, o que a pessoa disse parece sinal de inglês fraco. É o contrário: é hábito de gente experiente. Em reunião, até entre nativos, é assim que se evita que cada um saia entendendo uma coisa diferente.

- *So you mean...?* (então você quer dizer...?)
- *Just to make sure I understand: ...?* (só pra ter certeza de que entendi: ...?)
- *So you're saying that the deploy should wait until Monday, right?*

Se você entendeu certo, a pessoa diz *Exactly* e todo mundo segue. Se entendeu errado, ela corrige na hora, antes de você passar dois dias fazendo a coisa errada.

Pra ganhar uns segundos sem aquele silêncio constrangedor enquanto monta a frase: *Let me think...* · *Good question.* · *Give me a second.*

## Pedir ajuda técnica com contexto

Você travou e precisa de um colega. Uma boa pergunta técnica tem quatro partes: **o que você quer** + **o que tentou** + **o que aconteceu** + **uma pergunta clara**.

```
Hi! I'm trying to connect my app to the database.
I tried changing the port to 5432 and restarting the server,
but I still get "connection refused".
Do you know what else I could check?
```

Quem lê já tem tudo pra ajudar, sem perguntar nada de volta. As frases de cada parte:

| Parte | Frases |
|---|---|
| Abrir | *Could you help me with something?* · *Do you have a minute?* |
| Travou | *I'm stuck on...* · *I can't figure out why...* |
| Tentou | *I tried...* · *I already checked...* |
| Esperava × aconteceu | *I expected X, but I got Y.* |
| Pergunta | *Do you know why...?* · *What should I check next?* |
| Agradecer | *Thanks a lot!* · *That fixed it, thanks!* |

> [!warning] Erro comum
> Mandar só *Can you help me?* e esperar. A pessoa responde "claro, com o quê?", você explica, ela pergunta o que já tentou, e meia hora some. No mundo dev isso tem nome: ***don't ask to ask, just ask*** ("não pergunte se pode perguntar, pergunte"). Mande o problema completo na primeira mensagem.

E não peça desculpas demais. Um *sorry* basta; *Sorry, sorry, my English is bad...* cansa quem ouve e não ajuda. O seu inglês está bom o suficiente pra fazer a pergunta.

## Resumo

- Nunca finja que entendeu: *Sorry, could you say that again?* resolve quase tudo.
- Significado da palavra: *What does X mean?* (nunca *What means X?*). O que a pessoa quis dizer: *What do you mean by X?*
- Confirme com as suas palavras: *So you mean...?* É hábito de gente experiente.
- Pedido de ajuda: o que quer, o que tentou, o que aconteceu e uma pergunta clara, tudo na primeira mensagem.

## Pratique

### Exercícios

Escreva as respostas **antes** de abrir o gabarito. Errou 3 ou mais num bloco? Releia a seção daquele assunto e refaça o bloco amanhã.

**1. O que você diz?**
1. Numa call, a pessoa falou rápido e você não pegou nada.
2. O colega usou a palavra *blocker* e você não conhece.
3. Você precisa anotar o nome de um cliente que acabou de ouvir.
4. Você acha que entendeu a tarefa e quer confirmar.
5. Fizeram uma pergunta difícil e você precisa de uns segundos.

> [!success]- Gabarito (há outras formas certas)
> 1. *Sorry, could you say that again a bit more slowly?* · 2. *What does "blocker" mean?* · 3. *How do you spell that?* · 4. *Just to make sure I understand: you want me to...?* · 5. *Good question. Let me think...*

**2. Corrija o erro:** *What means "deploy"?* · *Repeat, please.* · *How you spell your name?* · *Sorry, I not understand.* · *What you mean?*

> [!success]- Gabarito
> *What does "deploy" mean?* · *Could you say that again, please?* · *How do you spell your name?* · *Sorry, I don't understand.* · *What do you mean?*

**3. Confirme começando com *So...*:**
1. *"We need the new login page ready by Friday, but the tests can wait until next week."*
2. *"Don't merge it yet, Ana still needs to review the database part."*
3. *"The bug only happens on mobile, when the user is not logged in."*

> [!success]- Gabarito (há outras formas certas)
> 1. *So the page needs to be ready by Friday, and the tests can wait until next week, right?* · 2. *So I should wait for Ana's review before merging?* · 3. *So it only happens on mobile, for logged-out users?*

### Desafio

**Desafio (25 min).** Você roda `npm install` num projeto novo e recebe `EACCES: permission denied`. Já tentou rodar de novo e apagar a `node_modules`, e o erro continua. Escreva a mensagem pro canal do time com as quatro partes. Depois escolha quatro frases desta nota (uma de repetir, uma de significado, uma de confirmar, uma de ganhar tempo), cole num post-it perto do monitor e use as quatro na próxima conversa em inglês que tiver (call, tandem ou conversa por voz com uma IA).

> [!todo] Pronto quando
> - a mensagem tem o que você queria fazer, o que tentou, o erro exato e uma pergunta no fim;
> - quem lê consegue responder sem perguntar nada de volta;
> - as quatro frases do post-it foram usadas numa conversa real.

> [!tip]- Dica
> Escreva a mensagem e depois finja ser o colega: qual seria a primeira pergunta dele? Se for "o que você já tentou?" ou "qual o erro?", falta uma parte.

> [!success]- Solução
> *Hi! I'm trying to install the dependencies with `npm install`, but I get `EACCES: permission denied`. I already tried running it again and deleting `node_modules`, but I still get the same error. Do you know what I should check next?*
>
> Funciona porque responde de antemão o que qualquer pessoa perguntaria. O erro mais comum é parafrasear o erro (*it gives a permission problem*): cole a mensagem exata, que é o que alguém procura no Google.

## Me teste

> [!question]- Qual a diferença entre *What does X mean?* e *What do you mean by X?*
> A primeira pergunta o significado da palavra, o do dicionário. A segunda pergunta o que aquela pessoa quis dizer com ela naquele contexto.

> [!question]- Quais as quatro partes de um bom pedido de ajuda técnica?
> O que você quer fazer, o que já tentou, o que aconteceu (com o erro exato) e uma pergunta clara.

> [!question]- O que significa *don't ask to ask, just ask*?
> Não mande só "alguém pode me ajudar?": mande o problema completo de uma vez, pra quem puder ajudar já responder.

> [!question]- Por que repetir com as suas palavras (*So you mean...?*) é um bom hábito?
> Porque pega mal-entendidos na hora. Se você entendeu certo, a pessoa confirma; se entendeu errado, ela corrige antes de você trabalhar na coisa errada.

> [!question]+ Qual é o jeito mais educado de pedir pra alguém repetir?
> - a) *Repeat, please.*
> - b) *What?*
> - c) *Sorry, could you say that again?*
> - d) *Say again.*
>
> > [!check]- Resposta
> > **c)** *Sorry* + *could you* suaviza o pedido. A a) é a confusão mais comum: parece educada por causa do *please*, mas o imperativo puro soa como ordem. E *What?* sozinho soa brusco.

## Consulta rápida

| Preciso... | Frase |
|---|---|
| que repita | *Sorry, could you say that again?* |
| que fale devagar | *Could you speak a bit more slowly?* |
| do significado | *What does X mean?* |
| que soletre | *How do you spell that?* |
| confirmar | *So you mean...?* |
| de tempo | *Let me think...* |
| de ajuda | *I'm stuck on X. I tried Y, but I got Z. Any idea?* |

- [Stack Overflow: How do I ask a good question?](https://stackoverflow.com/help/how-to-ask): o guia oficial do site, e o modelo clássico de pedido de ajuda técnica em inglês.

## Conexões

**Antes:** [[Perguntas e Negativas]], [[Imperativo]] · **Depois:** [[Present Perfect]] · **Relacionados:** [[Conversação]], [[Inglês em Reuniões e Daily]], [[Inglês em Commits, Issues e PRs]]
