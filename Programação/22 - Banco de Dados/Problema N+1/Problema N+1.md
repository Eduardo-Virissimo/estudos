---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Migrations e Seeds]]"
  - "[[ORM e Prisma]]"
  - "[[JOIN]]"
proximo: "[[Soft Delete]]"
relacionados:
  - "[[Logs]]"
  - "[[Profiling]]"
  - "[[Big O]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Problema N+1

> [!abstract] Por que isso importa
> É o bug de performance mais comum em aplicações que usam ORM, e ele é traiçoeiro: com 10 registros no seu banco de teste, a tela abre na hora; em produção, com 500, ela leva 8 segundos. O código parece inocente e não tem erro nenhum. Saber reconhecer o N+1 no log e resolver com uma linha é uma habilidade que aparece em entrevista e em todo code review de back-end.

**Ao final, você consegue:**
- reconhecer o padrão N+1 no código e no log de consultas;
- resolver com `include`, com uma consulta em lote ou com um JOIN;
- explicar por que ele passa despercebido no desenvolvimento.

## Uma viagem ao mercado por ingrediente

O gancho: N+1 é **ir ao mercado uma vez pra cada ingrediente** da receita. Você vai buscar a lista (1 viagem), e depois volta ao mercado pra cada item da lista (N viagens). Cada viagem é rápida, mas 50 viagens somam muito mais que uma viagem com tudo no carrinho.

Em código:

```ts
// 1 consulta: os 50 matches
const matches = await prisma.match.findMany({ where: { jogadorAId: id } });

// + N consultas: uma pra cada match
for (const m of matches) {
  const outro = await prisma.jogador.findUnique({ where: { id: m.jogadorBId } });
  resultado.push({ match: m, outro });
}
```

51 consultas. Cada uma leva uns 2 ms de ida e volta ao banco, e a rota que deveria levar 5 ms leva mais de 100 ms. Com 500 matches, passa de um segundo. É O(n) consultas onde deveria ser O(1) ([[Big O]]).

## Como perceber

O código não grita, mas o **log de consultas** grita. Ligue o log do Prisma em desenvolvimento:

```ts
const prisma = new PrismaClient({ log: ["query"] });
```

```text
prisma:query SELECT ... FROM "matches" WHERE "jogador_a_id" = $1
prisma:query SELECT ... FROM "jogadores" WHERE "id" = $1 LIMIT $2
prisma:query SELECT ... FROM "jogadores" WHERE "id" = $1 LIMIT $2
prisma:query SELECT ... FROM "jogadores" WHERE "id" = $1 LIMIT $2
... (mais 47 iguais)
```

A mesma consulta repetida, só mudando o parâmetro, é a assinatura do N+1. Os sinais no código: um `await` com consulta **dentro de um loop** ou de um `.map`.

## Três jeitos de resolver

**1. `include` (eager loading).** Pede a relação junto, e o Prisma busca tudo em uma ou duas consultas:

```ts
const matches = await prisma.match.findMany({
  where: { jogadorAId: id },
  include: { jogadorB: { select: { id: true, nick: true } } },
});
```

**2. Consulta em lote.** Junta todos os ids e busca de uma vez com `in`:

```ts
const matches = await prisma.match.findMany({ where: { jogadorAId: id } });
const outros = await prisma.jogador.findMany({ where: { id: { in: matches.map((m) => m.jogadorBId) } } });
const porId = new Map(outros.map((j) => [j.id, j]));
const resultado = matches.map((m) => ({ match: m, outro: porId.get(m.jogadorBId) }));
```

Duas consultas, qualquer que seja o tamanho da lista. O `Map` deixa a junção em memória rápida ([[Map e Set no JavaScript]]).

**3. JOIN em SQL**, quando você escreve a consulta à mão ([[JOIN]]): uma consulta só.

> [!warning] Erro comum
> "Resolver" com `Promise.all` no loop: `await Promise.all(matches.map((m) => prisma.jogador.findUnique(...)))`. Fica mais rápido porque as consultas vão em paralelo, mas continuam sendo 51, agora todas ao mesmo tempo, ocupando 51 conexões e sobrecarregando o banco. O problema é o número de consultas, não a ordem.

> [!warning] Erro comum
> O N+1 escondido em outra camada: o controller chama `service.listarMatches()`, que devolve os matches, e depois, num `.map`, chama `service.buscarJogador(id)` pra cada um. Nenhuma linha tem "consulta no loop" à vista, mas o log mostra as 51. Por isso o log é o detector, não a leitura do código.

## Por que passa despercebido

No desenvolvimento, o banco tem 5 registros e está no mesmo computador (ida e volta de 0,2 ms): 6 consultas não fazem diferença. Em produção, são 500 registros e o banco está em outro servidor (2 ms por ida e volta): 501 consultas viram um segundo. Por isso: **log de consultas ligado em dev**, e um seed com volume razoável ([[Migrations e Seeds]]).

## Resumo

- N+1 é ir ao mercado uma vez por ingrediente: 1 consulta pra lista e mais N, uma por item.
- O sinal no código é consulta com `await` dentro de loop ou `.map`; no log, a mesma consulta repetida.
- Resolva com `include`, com uma consulta em lote (`in` + `Map`) ou com JOIN.
- `Promise.all` não resolve: continuam sendo N consultas.
- Passa despercebido com poucos dados e banco local; deixe o log ligado e o seed com volume.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (25 min).** Escreva, de propósito, a rota `GET /jogadores/:id/matches` com N+1 (um loop buscando o outro jogador de cada match). Gere 200 matches pra um jogador no seed, ligue o log e conte as consultas. Depois corrija de dois jeitos (com `include` e com consulta em lote) e meça o tempo da rota antes e depois.

> [!todo] Pronto quando
> - o log mostra 201 consultas na versão com N+1;
> - as duas versões corrigidas fazem no máximo 2 consultas;
> - você anotou o tempo da rota antes e depois;
> - um teste de integração confere que a resposta das duas versões é a mesma.

> [!tip]- Dica
> Pra medir, `curl -w "%{time_total}\n" -o /dev/null -s http://localhost:3000/jogadores/1/matches`. Rode umas três vezes e use o tempo do meio.

> [!success]- Solução
> ```ts
> // jogadores.repository.prisma.ts
> async matchesDe(id: number) {
>   const matches = await prisma.match.findMany({
>     where: { OR: [{ jogadorAId: id }, { jogadorBId: id }] },
>     include: {
>       jogadorA: { select: { id: true, nick: true } },
>       jogadorB: { select: { id: true, nick: true } },
>     },
>     orderBy: { criadoEm: "desc" },
>   });
>   return matches.map((m) => ({
>     matchId: m.id,
>     outro: m.jogadorAId === id ? m.jogadorB : m.jogadorA,
>   }));
> }
> ```
> Com o banco local, a diferença costuma ser de algumas dezenas de milissegundos pra menos de 10; com o banco em outro servidor, ela cresce bastante, porque cada consulta paga a ida e volta pela rede. O erro mais comum é olhar só o tempo local e concluir que "não vale a pena".

## Me teste

> [!question]- O que é o problema N+1?
> Fazer uma consulta pra buscar uma lista e depois uma consulta a mais pra cada item da lista, em vez de buscar tudo de uma vez.

> [!question]- Como identificar um N+1 no log de consultas?
> A mesma consulta aparece repetida muitas vezes seguidas, mudando só o parâmetro (normalmente um id).

> [!question]- Por que `Promise.all` não resolve o N+1?
> Porque o número de consultas continua o mesmo; elas só passam a ir em paralelo, ocupando várias conexões ao mesmo tempo.

> [!question]- Por que o N+1 é um problema de complexidade, no sentido de [[Big O]]?
> Porque o número de consultas cresce linearmente com o tamanho da lista, O(n), enquanto a versão corrigida faz um número fixo de consultas, O(1), qualquer que seja o tamanho.

> [!question]+ Qual destes trechos tem um N+1?
> - a) `prisma.jogador.findMany({ include: { jogos: true } })`
> - b) `for (const j of jogadores) { j.jogos = await prisma.jogo.findMany({ where: { jogadorId: j.id } }) }`
> - c) `prisma.jogo.findMany({ where: { jogadorId: { in: ids } } })`
> - d) Uma consulta SQL com `JOIN jogos ON ...`
>
> > [!check]- Resposta
> > **b)** Uma consulta por jogador, dentro do loop. As outras opções buscam as relações de todos de uma vez: com `include` (a), em lote com `in` (c) ou com JOIN (d).

## Conexões

**Antes:** [[Migrations e Seeds]], [[ORM e Prisma]], [[JOIN]] · **Depois:** [[Soft Delete]] · **Relacionados:** [[Logs]], [[Profiling]], [[Big O]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
