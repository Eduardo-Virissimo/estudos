---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Documentação]]"
  - "[[Funções]]"
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[Funções Puras e Imutabilidade]]"
relacionados:
  - "[[Estruturas de Repetição]]"
  - "[[Map e Set no JavaScript]]"
  - "[[Big O]]"
tags:
  - programacao/funcional
nivel: escrito
revisado:
---

# map, filter e reduce

> [!abstract] Por que isso importa
> Abra qualquer código JavaScript ou TypeScript moderno e você vai encontrar `.map()`, `.filter()` e `.reduce()` em quase todo arquivo: renderizar uma lista no React, montar a resposta de uma API, calcular um total. Eles substituem a maioria dos `for` que criam arrays novos, deixando claro **o que** está sendo feito em vez de **como**. E saber quando o `reduce` deixa o código pior é tão importante quanto saber usá-lo.

**Ao final, você consegue:**
- transformar, filtrar e resumir arrays com `map`, `filter` e `reduce`;
- encadear essas operações e usar `find`, `some`, `every` e `flatMap` quando forem mais adequados;
- reconhecer quando um `reduce` (ou um encadeamento) piorou a leitura.

## A linha de produção de suco

O gancho: pense numa **linha de produção de suco**. As laranjas entram numa esteira.
- **filter** é o funcionário que **tira as podres**: passam só as que atendem a condição.
- **map** é a máquina que **espreme cada uma**: cada laranja vira um copo de suco (uma entrada, uma saída).
- **reduce** é a jarra que **junta tudo num resultado só**: vários copos viram um litro.

```ts
const jogadores = [
  { nick: "Sova_do_Sul", regiao: "br", nivel: 32, online: true },
  { nick: "Ana_Suporte", regiao: "br", nivel: 18, online: false },
  { nick: "Mid_or_Feed", regiao: "na", nivel: 45, online: true },
];

const onlineBr = jogadores.filter((j) => j.online && j.regiao === "br");   // tira as podres
const nicks = jogadores.map((j) => j.nick);                                // espreme cada uma
const somaNiveis = jogadores.reduce((total, j) => total + j.nivel, 0);     // junta na jarra
```

Nenhum dos três altera o array original: devolvem um **novo** (ou, no `reduce`, um valor).

## map: um pra um

O `map` sempre devolve um array do **mesmo tamanho**, com cada elemento transformado:

```ts
const cartoes = jogadores.map((j) => ({ titulo: j.nick, subtitulo: `nível ${j.nivel}` }));

// no React, é assim que se renderiza uma lista
<ul>{jogadores.map((j) => <li key={j.nick}>{j.nick}</li>)}</ul>
```

> [!warning] Erro comum
> Usar `map` só pra repetir uma ação, sem usar o array que ele devolve: `jogadores.map((j) => enviarConvite(j))`. Funciona, mas engana quem lê (parece que um array novo importa) e cria um array de lixo. Pra efeitos colaterais, use `for...of` ou `forEach`. E com funções assíncronas, `map` devolve um array de Promises: precisa de `await Promise.all(...)` ([[Promises]]).

## filter: quem passa

O `filter` recebe uma função que devolve verdadeiro ou falso e mantém só os verdadeiros. O tamanho pode diminuir, nunca aumentar.

E os parentes que você vai usar o tempo todo:

```ts
jogadores.find((j) => j.nick === "Ana_Suporte");   // o PRIMEIRO que passa, ou undefined
jogadores.some((j) => j.online);                    // ALGUM passa? true/false
jogadores.every((j) => j.nivel >= 10);              // TODOS passam? true/false
jogadores.findIndex((j) => j.nick === "x");         // a posição, ou -1
```

Se você só quer um elemento, `find` em vez de `filter(...)[0]`: para no primeiro e diz a intenção.

## reduce: tudo num só

O `reduce` percorre o array carregando um **acumulador**: começa no valor inicial (o segundo argumento) e, a cada elemento, a função devolve o novo acumulador.

```ts
const total = [10, 20, 30].reduce((acumulado, n) => acumulado + n, 0);
// passo a passo: 0 + 10 = 10 → 10 + 20 = 30 → 30 + 30 = 60
```

Ele brilha pra **agrupar** e **contar**:

```ts
const porRegiao = jogadores.reduce<Record<string, number>>((contagem, j) => {
  contagem[j.regiao] = (contagem[j.regiao] ?? 0) + 1;
  return contagem;
}, {});
// { br: 2, na: 1 }
```

(Pra agrupar listas inteiras, hoje existe o `Object.groupBy(jogadores, (j) => j.regiao)`.)

> [!warning] Erro comum
> Esquecer o valor inicial. `[].reduce((a, b) => a + b)` lança um erro com array vazio, e sem o inicial o primeiro elemento vira o acumulador, o que dá resultados estranhos com objetos. Sempre passe o valor inicial.

## Encadear, e quando parar

As operações se encaixam, porque cada uma devolve um array:

```ts
const nicksOnlineOrdenados = jogadores
  .filter((j) => j.online)
  .map((j) => j.nick)
  .toSorted();             // toSorted devolve cópia; sort() alteraria o array
```

Lê-se como uma frase: "dos jogadores, os online; deles, os nicks; ordenados". Mas tem limite:

```ts
// Ilegível: um reduce fazendo o trabalho de três operações
const r = jogadores.reduce((acc, j) => (j.online ? [...acc, j.nick.toUpperCase()] : acc), [] as string[]);

// Claro
const r2 = jogadores.filter((j) => j.online).map((j) => j.nick.toUpperCase());
```

Regra prática: se um `reduce` precisa de mais de alguns segundos pra ser entendido, um `filter` + `map`, ou um `for...of` simples, é melhor. E cada operação encadeada percorre o array de novo: com milhões de itens num caminho quente, um laço único pode valer a pena ([[Big O]] continua O(n), mas o fator conta).

`flatMap` é o `map` que achata um nível: `jogadores.flatMap((j) => j.jogos)` junta os jogos de todos numa lista só.

## Resumo

- Linha de suco: `filter` tira as podres, `map` espreme cada uma, `reduce` junta na jarra.
- Nenhum altera o original; `map` mantém o tamanho, `filter` pode diminuir, `reduce` vira um valor.
- `find`, `some`, `every` e `flatMap` dizem a intenção melhor que um `filter` improvisado.
- `map` não é pra efeito colateral; com `async`, combine com `Promise.all`.
- `reduce` sempre com valor inicial; se ficou difícil de ler, troque por `filter` + `map` ou `for...of`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/funcional/colecoes.ts`.

**Desafio (35 min).** Dada uma lista de 20 partidas (`{ jogador, jogo, resultado: "vitoria" | "derrota", duracaoMin }`), escreva, **sem nenhum `for`**, funções que devolvem: (1) os nicks distintos de quem jogou "valorant"; (2) a taxa de vitória de cada jogador, como `{ [nick]: porcentagem }`; (3) o jogador com mais vitórias; (4) se algum jogo durou mais de 60 minutos; (5) a duração média por jogo. Teste cada uma com o Vitest.

> [!todo] Pronto quando
> - as cinco funções passam nos testes, inclusive com a lista vazia;
> - nenhuma delas altera a lista recebida;
> - você usou `find`/`some`/`every` onde a intenção é encontrar ou conferir, não `filter(...).length`;
> - nenhum `reduce` faz o trabalho que um `filter` + `map` faria mais claramente.

> [!tip]- Dica
> Pra os distintos: `[...new Set(lista.map(...))]` ([[Map e Set no JavaScript]]). Pra a taxa de vitória, primeiro agrupe (com `Object.groupBy` ou `reduce`) e depois transforme cada grupo. Na lista vazia, cuidado com divisões por zero.

> [!success]- Solução
> ```ts
> type Partida = { jogador: string; jogo: string; resultado: "vitoria" | "derrota"; duracaoMin: number };
>
> export const jogadoresDe = (ps: Partida[], jogo: string) =>
>   [...new Set(ps.filter((p) => p.jogo === jogo).map((p) => p.jogador))];
>
> export function taxaDeVitoria(ps: Partida[]) {
>   const grupos = Object.groupBy(ps, (p) => p.jogador);
>   return Object.fromEntries(
>     Object.entries(grupos).map(([nick, lista = []]) => [
>       nick,
>       Math.round((lista.filter((p) => p.resultado === "vitoria").length / lista.length) * 100),
>     ]),
>   );
> }
>
> export function maisVitorias(ps: Partida[]) {
>   const vitorias = ps.filter((p) => p.resultado === "vitoria")
>     .reduce<Record<string, number>>((c, p) => ({ ...c, [p.jogador]: (c[p.jogador] ?? 0) + 1 }), {});
>   return Object.entries(vitorias).toSorted(([, a], [, b]) => b - a)[0]?.[0];
> }
>
> export const algumaLonga = (ps: Partida[]) => ps.some((p) => p.duracaoMin > 60);
> ```
> O erro mais comum é usar `sort()` em vez de `toSorted()` no meio do encadeamento: o `sort` altera o array no lugar, e se ele for o array recebido, a função passa a ter um efeito colateral escondido.

## Me teste

> [!question]- Qual a diferença entre `map`, `filter` e `reduce`?
> O `map` transforma cada elemento e devolve um array do mesmo tamanho; o `filter` mantém só os que passam numa condição; o `reduce` combina todos num único valor.

> [!question]- Quando usar `find` em vez de `filter`?
> Quando você quer só o primeiro elemento que atende a condição; o `find` para nele e devolve o elemento (ou `undefined`), sem criar um array.

> [!question]- Por que não usar `map` pra executar uma ação em cada item, como enviar e-mails?
> Porque o `map` existe pra criar um array novo; usá-lo só pelo efeito engana quem lê. Pra efeitos, `for...of` ou `forEach` (e, se for assíncrono, `Promise.all` com `map` de propósito).

> [!question]- Como o `for` de [[Estruturas de Repetição]] continua útil mesmo conhecendo `map` e `reduce`?
> Pra efeitos colaterais, pra parar no meio com `break`, pra laços com `await` em sequência, e quando um `reduce` complicado ficaria menos legível que um laço simples.

> [!question]+ O que `[1, 2, 3, 4].filter((n) => n % 2 === 0).map((n) => n * 10)` devolve?
> - a) `[10, 20, 30, 40]`
> - b) `[20, 40]`
> - c) `60`
> - d) `[2, 4]`
>
> > [!check]- Resposta
> > **b)** O `filter` deixa os pares `[2, 4]`, e o `map` multiplica cada um por 10. `60` (c) seria uma soma com `reduce`.

## Conexões

**Antes:** [[Documentação]], [[Funções]], [[Objetos e Arrays no JavaScript]] · **Depois:** [[Funções Puras e Imutabilidade]] · **Relacionados:** [[Estruturas de Repetição]], [[Map e Set no JavaScript]], [[Big O]]
