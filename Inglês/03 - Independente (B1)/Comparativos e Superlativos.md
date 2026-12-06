---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Condicionais]]"
  - "[[Palavras de Alta Frequência]]"
proximo: "[[Listening com Podcasts e Séries]]"
relacionados:
  - "[[Entrevista Técnica em Inglês]]"
  - "[[Collocations]]"
  - "[[Escrever Parágrafos]]"
tags:
  - ingles/gramatica
nivel: escrito
revisado:
---

# Comparativos e Superlativos

> [!abstract] Por que isso importa
> Decisões técnicas são comparações: *Postgres is more reliable than MongoDB for this. This query is faster. Redis is the simplest option.* Em entrevistas e discussões, você vai comparar tecnologias, abordagens e resultados o tempo todo. A regra é curta (palavra curta ganha *-er*, palavra longa ganha *more*), e as poucas exceções são justamente as mais usadas.

**Ao final, você consegue:**
- formar comparativos e superlativos de adjetivos curtos e longos;
- usar os irregulares (*better, worse, further*) e *as ... as*;
- comparar tecnologias e abordagens numa discussão técnica.

## Medalhas no pódio

O gancho: num pódio, você compara **dois** atletas (*faster than*) e aponta **o melhor de todos** (*the fastest*). Comparativo é a régua entre dois; superlativo é a medalha de ouro de um grupo. E o inglês decide a forma pelo **tamanho da palavra**: palavras curtas ganham uma terminação (*fast → faster → the fastest*), palavras longas ganham uma palavra antes (*reliable → more reliable → the most reliable*).

## A regra do tamanho

| Adjetivo | Comparativo | Superlativo |
|---|---|---|
| curto (1 sílaba): fast, slow, big | **-er** + than: faster, slower, bigger | **the -est**: the fastest, the biggest |
| terminado em -y: easy, busy | **-ier**: easier, busier | **the -iest**: the easiest |
| longo (2+ sílabas): reliable, expensive, complex | **more** + than: more reliable | **the most**: the most reliable |

Ortografia: consoante-vogal-consoante dobra a última (*big → bigger*, *hot → hotter*); terminado em *e* só ganha *-r* (*large → larger*).

- *Redis is **faster than** Postgres for this, but Postgres is **more reliable**.*
- *This is **the simplest** solution, not **the most efficient**.*

> [!warning] Erro comum
> Dobrar a marca: *more faster*, *the most fastest*, *more easier*. É uma **ou** outra: ***faster***, ***the fastest***, ***easier***. E o "do que" é ***than***, não *that* nem *then*: *faster **than** before*.

## Os irregulares

São poucos e muito usados:

| | Comparativo | Superlativo |
|---|---|---|
| good | **better** | **the best** |
| bad | **worse** | **the worst** |
| far | **further** / farther | **the furthest** / farthest |
| many / much | **more** | **the most** |
| little | **less** | **the least** |

- *The new version is **better** but uses **more** memory.*
- *This is **the worst** bug we've had this year.*

## Igualdade e graus

- **Igual**: *as + adjetivo + as*: *Bun is **as fast as** Node for this?*
- **Não tão**: *not as ... as*: *SQLite is **not as scalable as** Postgres.*
- **Diferença pequena**: *slightly / a bit faster*. **Grande**: *much / far / a lot faster*: *The new query is **much faster**.*
- **Progressão**: *it's getting **slower and slower***; ***the more** users we have, **the slower** it gets*.

## Comparando numa discussão técnica

Uma comparação boa traz o **critério** e o **contexto**:

```text
"For our case, Postgres is a better choice than MongoDB, because our data is relational
and we need transactions. MongoDB would be simpler to start with, but it'd be harder
to keep the matches consistent."
```

Evite o absoluto (*X is the best database*); em tecnologia quase tudo depende, e quem compara com contexto soa mais experiente ([[Entrevista Técnica em Inglês]]).

## Resumo

- Comparativo é a régua entre dois (*than*); superlativo é o ouro do grupo (*the*).
- Curto: *-er / the -est*; terminado em *-y*: *-ier / -iest*; longo: *more / the most*.
- Nunca dobrar a marca (*more faster*); "do que" é *than*.
- Irregulares: *better/best, worse/worst, further/furthest, more/most, less/least*.
- *As ... as*, *not as ... as*, *much faster*, *slightly faster*; compare com critério e contexto.

## Pratique

### Exercícios

**1. Comparativo e superlativo:** fast · easy · reliable · big · good · bad · simple · expensive

> [!success]- Gabarito
> faster / the fastest · easier / the easiest · more reliable / the most reliable · bigger / the biggest · better / the best · worse / the worst · simpler / the simplest · more expensive / the most expensive

**2. Complete:**
1. This query is ___ (slow) than the old one.
2. It's ___ (good) solution we have.
3. TypeScript is ___ (safe) than plain JavaScript.
4. This bug is ___ (bad) than I thought.
5. SQLite is not ___ powerful ___ Postgres.

> [!success]- Gabarito
> 1. slower · 2. the best · 3. safer · 4. worse · 5. as / as

**3. Corrija:** *Redis is more faster than Postgres.* · *This is the most easiest way.* · *It's better that the old version.* · *It's the more reliable option.*

> [!success]- Gabarito
> *Redis is faster than Postgres.* · *This is the easiest way.* · *It's better than the old version.* · *It's the most reliable option.*

### Desafio

**Desafio (15 min).** Escreva um parágrafo comparando duas escolhas que você fez no Duos (por exemplo, sessão em Redis × JWT, ou Postgres × MongoDB), com critério e contexto. Use pelo menos dois comparativos, um superlativo, um irregular e uma estrutura *as ... as* ou *not as ... as*.

> [!todo] Pronto quando
> - o parágrafo tem o critério da comparação e o contexto do projeto;
> - aparecem os cinco tipos pedidos, todos com a forma certa;
> - nenhuma marca dobrada (*more faster*).

> [!tip]- Dica
> Pense em três critérios (simplicidade, segurança, desempenho) e compare cada um numa frase.

> [!success]- Solução
> *For Duos, I chose sessions in Redis instead of JWT. JWT is simpler to start with and doesn't need a store, but sessions are safer for us, because we need to log out banned players immediately. Redis is not as simple as keeping everything in the token, but it's fast enough, and it's the most reliable way to revoke access. The trade-off is one more service to run, which is worse for a tiny project, but better for ours.*
>
> O erro mais comum é afirmar que algo "é o melhor" sem dizer para quê.

## Me teste

> [!question]- Quando usar *-er* e quando usar *more*?
> *-er* em adjetivos curtos (uma sílaba ou terminados em *-y*); *more* em adjetivos longos.

> [!question]- Quais os comparativos e superlativos de *good* e *bad*?
> *Better / the best* e *worse / the worst*.

> [!question]- Como dizer "não tão rápido quanto"?
> *Not as fast as.*

> [!question]- Por que os irregulares *better*, *worse* e *more* aparecem entre as [[Palavras de Alta Frequência]]?
> Porque *good*, *bad* e *much* estão entre as palavras mais usadas da língua, e palavras muito usadas tendem a guardar formas irregulares; por isso aparecem o tempo todo e valem ser fixadas primeiro.

> [!question]+ Qual frase está correta?
> - a) *This approach is more simple than that.*
> - b) *This approach is simpler than that.*
> - c) *This approach is more simpler than that.*
> - d) *This approach is simpler that that.*
>
> > [!check]- Resposta
> > **b)** *Simple* aceita *-er*; não se dobra a marca, e "do que" é *than*.

> [!question]+ "É a pior solução" em inglês é:
> - a) *It's the baddest solution.*
> - b) *It's the worse solution.*
> - c) *It's the worst solution.*
> - d) *It's the most bad solution.*
>
> > [!check]- Resposta
> > **c)** *Bad* é irregular: *worse* (comparativo) e *the worst* (superlativo).

## Consulta rápida

| | Comparativo | Superlativo |
|---|---|---|
| curto | faster than | the fastest |
| -y | easier than | the easiest |
| longo | more reliable than | the most reliable |
| good / bad | better / worse | the best / the worst |
| igualdade | as fast as · not as fast as | |

- [Cambridge Dictionary: Grammar](https://dictionary.cambridge.org/grammar/british-grammar/): procure "comparison: adjectives".

## Conexões

**Antes:** [[Condicionais]], [[Palavras de Alta Frequência]] · **Depois:** [[Listening com Podcasts e Séries]] · **Relacionados:** [[Entrevista Técnica em Inglês]], [[Collocations]], [[Escrever Parágrafos]]
