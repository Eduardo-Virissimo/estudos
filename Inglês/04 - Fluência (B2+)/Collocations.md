---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Escrever Parágrafos]]"
  - "[[Sentence Mining]]"
proximo: "[[Connected Speech]]"
relacionados:
  - "[[Phrasal Verbs]]"
  - "[[Vocabulário Técnico]]"
  - "[[Leitura Extensiva]]"
tags:
  - ingles/vocabulario
nivel: escrito
revisado:
---

# Collocations

> [!abstract] Por que isso importa
> *Do a mistake* está gramaticalmente certo e qualquer nativo entende, mas soa estranho: o natural é *make a mistake*. Collocations são as combinações de palavras que os nativos usam juntas por costume. No B2, a gramática já está quase toda lá; o que separa o inglês "correto" do inglês **natural** é justamente isso. E o vocabulário técnico também é cheio delas: *run a test, raise an error, open a PR, fix a bug*.

**Ao final, você consegue:**
- explicar o que é uma collocation e por que não segue uma lógica de tradução;
- usar as collocations mais comuns com *make, do, take, have* e as do trabalho de dev;
- aprender novas collocations de forma eficiente, em blocos.

## Feijão com arroz

O gancho: em português, dizemos "**arroz e feijão**", "**chuva forte**", "**tomar** uma decisão". Ninguém diz "feijão e arroz", "chuva pesada" ou "pegar uma decisão", mesmo que a gramática permita e dê pra entender. Não há regra: é o costume. Um estrangeiro que diz "pegar uma decisão" é entendido, mas soa estrangeiro na hora. Collocations em inglês são isso: *heavy rain* (não *strong rain*), *make a decision* (não *take a decision*, no inglês americano), *fast food* (não *quick food*).

## Make, do, take, have

Os verbos mais "vazios" são os que mais formam collocations, e os que mais confundem brasileiro:

| make (criar, produzir) | do (atividade, tarefa) | take | have |
|---|---|---|---|
| make a mistake | do your homework | take a break | have a meeting |
| make a decision | do a task | take a look | have a problem |
| make a change | do research | take notes | have lunch |
| make progress | do the dishes | take a risk | have a look (RU) |
| make sense | do your best | take time | have fun |
| make a call | do business | take a photo | have an idea |

Uma tendência que ajuda: ***make*** pra **criar** algo novo (*make a plan, make a change*); ***do*** pra **realizar** uma atividade ou tarefa (*do a review, do the work*).

## As do trabalho de dev

| Collocation | Sentido |
|---|---|
| **run** a test / a script / a query | executar |
| **fix** a bug / **file** a bug report | corrigir / registrar |
| **raise** / **throw** an error (an exception) | lançar um erro |
| **open** / **merge** / **close** a pull request | abrir / mesclar / fechar |
| **push** / **pull** changes | enviar / trazer |
| **meet** a deadline / **miss** a deadline | cumprir / perder o prazo |
| **reach** a decision / **reach** an agreement | chegar a |
| **make** a trade-off | fazer uma escolha com custo |
| **heavy** traffic / **high** load / **low** latency | intensidade |
| **strong** typing / **loose** coupling / **tight** coupling | qualidades técnicas |
| **raise** a concern / **raise** a question | levantar uma preocupação |

## Como aprender

- **Em blocos, não palavras soltas**: em vez de anotar *deadline*, anote ***meet** the deadline* e ***miss** the deadline* ([[Sentence Mining]]).
- **Leia muito**: collocations se fixam por exposição repetida ([[Leitura Extensiva]]).
- **Use um dicionário de collocations** ou busque a combinação entre aspas: se *"take a decision"* aparece muito menos que *"make a decision"*, você tem a resposta.
- **Repare nos adjetivos e verbos** que acompanham os substantivos que você já conhece.

> [!warning] Erro comum
> Traduzir o verbo do português: *take a mistake*, *make a question*, *do a decision*, *win time*. Em inglês é *make a mistake*, *ask a question*, *make a decision*, *save time*. Quando o verbo vier da tradução, desconfie e confira o bloco inteiro.

## Resumo

- Feijão com arroz: combinações fixas por costume, não por lógica nem tradução.
- *Make* pra criar (*make a decision, make a mistake*); *do* pra tarefas (*do research, do the work*).
- Dev: *run a test, fix a bug, raise an error, open a PR, meet/miss a deadline, high load*.
- Aprenda em blocos, leia muito e confira a combinação buscando entre aspas.
- Desconfie do verbo que veio da tradução.

## Pratique

### Exercícios

**1. Make ou do?** ___ a mistake · ___ research · ___ a decision · ___ your best · ___ progress · ___ a task · ___ sense · ___ a change

> [!success]- Gabarito
> make · do · make · do · make · do · make · make

**2. Complete com a collocation técnica:**
1. Please ___ the tests before merging.
2. The function ___ an error when the input is empty.
3. We almost ___ the deadline, but we finished on time.
4. Can you ___ a look at my PR?
5. The server is under ___ load tonight.

> [!success]- Gabarito
> 1. run · 2. throws (ou raises) · 3. missed · 4. take · 5. heavy (ou high)

**3. Corrija:** *Can I make a question?* · *I took a mistake in the query.* · *We need to win time.* · *There was strong rain yesterday.*

> [!success]- Gabarito
> *Can I ask a question?* · *I made a mistake in the query.* · *We need to save time.* · *There was heavy rain yesterday.*

### Desafio

**Desafio (20 min).** Leia uma página de documentação técnica ou um README em inglês e garimpe 10 collocations (verbo + substantivo ou adjetivo + substantivo). Escreva uma frase sua com cada uma, sobre o Duos.

> [!todo] Pronto quando
> - você tem 10 collocations reais, tiradas do texto, com a frase original;
> - cada uma tem uma frase nova sua, usando o bloco inteiro;
> - pelo menos três são combinações que você antes diria de outro jeito.

> [!tip]- Dica
> Procure os verbos ao lado dos substantivos técnicos que você já conhece: o que se faz com um *request*? (*send, handle, reject*). Com um *cache*? (*clear, warm up, invalidate*).

> [!success]- Solução
> Exemplos de garimpo e uso:
> - *handle a request* → *The API handles about 50 requests per second.*
> - *invalidate the cache* → *We invalidate the cache when a player blocks someone.*
> - *establish a connection* → *The chat establishes a WebSocket connection on login.*
>
> O erro mais comum é anotar só o substantivo ("cache"), perdendo justamente o verbo que torna o uso natural.

## Me teste

> [!question]- O que é uma collocation?
> Uma combinação de palavras que os nativos usam juntas por costume, como *make a decision* ou *heavy rain*.

> [!question]- Qual a tendência de uso de *make* e de *do*?
> *Make* pra criar ou produzir algo (*make a plan*); *do* pra realizar uma atividade ou tarefa (*do research*).

> [!question]- Como conferir se uma combinação é natural?
> Buscando entre aspas e comparando a frequência, ou num dicionário de collocations.

> [!question]- Por que o [[Sentence Mining]] é ideal para aprender collocations?
> Porque guarda a frase inteira, com as palavras que andam juntas, em vez de palavras soltas.

> [!question]+ Qual frase soa natural?
> - a) *I did a mistake in the code.*
> - b) *I made a mistake in the code.*
> - c) *I took a mistake in the code.*
> - d) *I had a mistake in the code.*
>
> > [!check]- Resposta
> > **b)** A collocation é *make a mistake*.

> [!question]+ "Cumprir o prazo" em inglês é:
> - a) *do the deadline*
> - b) *meet the deadline*
> - c) *win the deadline*
> - d) *make the deadline happen*
>
> > [!check]- Resposta
> > **b)** *Meet a deadline* (cumprir) e *miss a deadline* (perder).

## Consulta rápida

| Verbo | Com |
|---|---|
| make | a mistake, a decision, a change, progress, sense, a trade-off |
| do | research, a task, your best, the work |
| take | a break, a look, notes, a risk |
| run | a test, a script, a query |
| meet / miss | a deadline |
| raise | an error, a concern, a question |

- [Cambridge Dictionary](https://dictionary.cambridge.org/): os exemplos de cada verbete mostram as combinações mais comuns.

## Conexões

**Antes:** [[Escrever Parágrafos]], [[Sentence Mining]] · **Depois:** [[Connected Speech]] · **Relacionados:** [[Phrasal Verbs]], [[Vocabulário Técnico]], [[Leitura Extensiva]]
