---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Conversação]]"
  - "[[Output com Correção]]"
proximo: "[[Collocations]]"
relacionados:
  - "[[Escrita Técnica]]"
  - "[[Inglês em Commits, Issues e PRs]]"
  - "[[Registro Formal e Informal]]"
tags:
  - ingles/habilidades
nivel: escrito
revisado:
---

# Escrever Parágrafos

> [!abstract] Por que isso importa
> Uma descrição de PR, uma resposta numa issue, um e-mail pra um recrutador, um README: tudo isso é feito de parágrafos. No B1, as frases já saem; o que falta é **organizar** as ideias de um jeito que o leitor acompanhe. Um parágrafo bem montado (ideia principal, apoio, conclusão) com bons conectores faz o seu inglês escrito parecer muito mais avançado do que o vocabulário sozinho faria.

**Ao final, você consegue:**
- montar um parágrafo com frase-tópico, frases de apoio e conclusão;
- ligar as ideias com conectores (*however, because, so, for example*);
- revisar o próprio parágrafo em inglês, procurando os erros mais comuns.

## O hambúrguer

O gancho: um parágrafo é um **hambúrguer**. O **pão de cima** é a frase-tópico: diz do que o parágrafo trata. O **recheio** são as frases de apoio: explicações, exemplos, dados. O **pão de baixo** é a conclusão: fecha a ideia ou leva à próxima. Sem o pão de cima, o leitor não sabe o que está comendo; sem o recheio, é só pão; sem o pão de baixo, tudo escorre.

## A estrutura

```text
[Frase-tópico]    I chose PostgreSQL as the main database for Duos.
[Apoio 1]         First, our data is relational: players, matches and messages are connected.
[Apoio 2]         Second, we need transactions, because a match must be created for both players at once.
[Exemplo]         For example, when two players like each other, we save the match and two notifications together.
[Conclusão]       For these reasons, a relational database was the safest choice for the project.
```

- **Uma ideia principal por parágrafo.** Mudou de ideia, novo parágrafo.
- A **frase-tópico** vem primeiro: em inglês, o leitor espera a ideia logo no começo (o português tolera mais "rodeios") ([[Escrita Técnica]]).
- **Frases curtas e claras** valem mais que frases longas com erros.

## Os conectores

Eles mostram **a relação** entre as ideias:

| Função | Conectores | Exemplo |
|---|---|---|
| adicionar | *also, in addition, moreover* | *It's fast. **Also**, it's easy to set up.* |
| contrastar | *but, however, although, on the other hand* | *It's fast. **However**, it uses a lot of memory.* |
| causa | *because, since, as* | *I used Redis **because** we need fast sessions.* |
| consequência | *so, therefore, as a result* | *The test failed, **so** I checked the logs.* |
| exemplo | *for example, for instance, such as* | *Some games, **such as** Valorant, ...* |
| sequência | *first, then, after that, finally* | ***First**, ... **Then**, ... **Finally**, ...* |
| concluir | *in short, overall, to sum up* | ***Overall**, it was the best option.* |

Pontuação: *however* e *therefore* no começo da frase vêm seguidos de vírgula (*However, it ...*); *but* e *so* ligam duas partes da mesma frase (*It's fast, but it uses memory*).

> [!warning] Erro comum
> Começar a frase com *Because* sem completar a ideia: *Because the server was slow.* (frase incompleta). *Because* precisa das duas partes: *We added a cache **because** the server was slow.* Ou: ***Because** the server was slow, we added a cache.*

## Revisando em inglês

Antes de enviar, procure os erros que brasileiros mais cometem ao escrever:
- **Sujeito faltando**: *Is a good tool* → ***It** is a good tool* (em inglês o sujeito é obrigatório).
- **-s da terceira pessoa**: *The API return* → *The API return**s***.
- **Falsos cognatos**: *actually* não é "atualmente" (é "na verdade"); *eventually* não é "eventualmente" (é "no fim") ([[Falsos Cognatos]]).
- **Ordem do adjetivo**: *a database relational* → *a **relational database***.
- **Frases longas demais**: quebre em duas.

Ferramentas de correção (corretores ortográficos, IA) ajudam a **achar** os erros; peça pra explicar a correção e anote o padrão ([[Output com Correção]]).

## Resumo

- O hambúrguer: frase-tópico em cima, apoio e exemplos no meio, conclusão embaixo.
- Uma ideia por parágrafo, a ideia principal primeiro, frases curtas e claras.
- Conectores mostram a relação: *also, however, because, so, for example, first/then, overall*.
- *Because* precisa das duas partes da ideia; *however* no começo vem com vírgula.
- Revise sujeito, -s da terceira pessoa, falsos cognatos, ordem do adjetivo e tamanho das frases.

## Pratique

### Exercícios

**1. Escolha o conector:** however · because · so · for example · also
1. The query was slow, ___ I added an index.
2. I like TypeScript ___ it catches errors early.
3. Redis is fast. ___, it keeps data in memory, which is expensive.
4. Some features, ___ the chat, need WebSockets.
5. The app is responsive. It ___ works offline.

> [!success]- Gabarito
> 1. so · 2. because · 3. However · 4. for example (ou *such as*, sem vírgula) · 5. also

**2. Corrija:** *Is very important to test.* · *The function return a list.* · *Actually, I work with React* (querendo dizer "atualmente"). · *We need a server faster.* · *Because the cache.*

> [!success]- Gabarito
> *It is very important to test.* · *The function returns a list.* · *Currently, I work with React.* · *We need a faster server.* · *Because of the cache.* (ou uma frase completa com *because* + sujeito e verbo)

**3. Ordene as frases num parágrafo:** (a) *For example, it shows the build status on every PR.* (b) *Overall, it saves us a lot of time.* (c) *GitHub Actions automates our workflow.* (d) *It also deploys the app automatically.*

> [!success]- Gabarito
> c, a, d, b

### Desafio

**Desafio (25 min).** Escreva dois parágrafos em inglês para a seção "About the project" do README do Duos: o primeiro sobre o que o projeto faz e para quem; o segundo sobre uma decisão técnica e o motivo. Cada um com frase-tópico, apoio, um exemplo e conclusão, usando pelo menos cinco conectores diferentes.

> [!todo] Pronto quando
> - cada parágrafo tem frase-tópico, apoio, exemplo e conclusão identificáveis;
> - há pelo menos cinco conectores diferentes, com a pontuação certa;
> - você revisou os cinco erros da lista e corrigiu o que achou;
> - você pediu correção (a um professor, parceiro ou ferramenta) e anotou um padrão de erro seu.

> [!tip]- Dica
> Escreva primeiro só as frases-tópico dos dois parágrafos. Se elas sozinhas já contam a história, a estrutura está boa.

> [!success]- Solução
> *Duos helps gamers find a partner to play with. Many players want to climb in ranked matches, but they don't have friends with the same rank or schedule. The app matches players by game, rank, playing hours and style. For example, a Gold player who plays at night will see other Gold players who are online at the same time. In short, Duos makes it easier to find a good duo.*
>
> *I chose server sessions stored in Redis instead of JWT. Although JWT is simpler, sessions can be revoked immediately, which is important for moderation. For instance, when a toxic player is banned, all their sessions end at once. Redis is also very fast, so the extra request costs almost nothing. Therefore, sessions were the safest option for Duos.*
>
> O erro mais comum é juntar as duas ideias num parágrafo só, e o leitor não saber o que é o projeto e o que é a decisão técnica.

## Me teste

> [!question]- Quais as três partes de um parágrafo?
> Frase-tópico (a ideia principal), frases de apoio (explicações e exemplos) e conclusão.

> [!question]- Qual a diferença de uso entre *however* e *but*?
> *But* liga duas partes da mesma frase; *however* costuma começar uma nova frase, seguido de vírgula.

> [!question]- Por que *Is a good tool* está errado em inglês?
> Porque em inglês o sujeito é obrigatório: *It is a good tool.*

> [!question]- Que princípio da [[Escrita Técnica]] também vale pra parágrafos em inglês?
> Colocar a ideia principal primeiro, porque o leitor tem pouco tempo e espera a conclusão no começo.

> [!question]+ Qual frase está correta?
> - a) *Because the API was slow.*
> - b) *We added a cache because the API was slow.*
> - c) *Because slow API, we added cache.*
> - d) *We added a cache, because of the API was slow.*
>
> > [!check]- Resposta
> > **b)** *Because* + sujeito + verbo, ligado à ideia principal. A a) é uma frase incompleta.

> [!question]+ Qual o melhor começo para um parágrafo sobre a escolha do banco de dados?
> - a) *There are many databases in the world, and each one has its history...*
> - b) *I chose PostgreSQL as the main database for Duos.*
> - c) *Databases.*
> - d) *Actually, I think maybe...*
>
> > [!check]- Resposta
> > **b)** É a frase-tópico: diz logo a ideia principal do parágrafo.

## Consulta rápida

| Função | Conectores |
|---|---|
| adicionar | also, in addition, moreover |
| contrastar | but, however, although |
| causa | because, since |
| consequência | so, therefore, as a result |
| exemplo | for example, for instance, such as |
| concluir | in short, overall, to sum up |

## Conexões

**Antes:** [[Conversação]], [[Output com Correção]] · **Depois:** [[Collocations]] · **Relacionados:** [[Escrita Técnica]], [[Inglês em Commits, Issues e PRs]], [[Registro Formal e Informal]]
