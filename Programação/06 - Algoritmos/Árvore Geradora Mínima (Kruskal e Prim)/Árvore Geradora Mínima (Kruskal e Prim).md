---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Grafos]]"
  - "[[Union-Find (Disjoint Set)]]"
proximo: "[[Divide and Conquer]]"
relacionados:
  - "[[Dijkstra]]"
  - "[[Greedy]]"
  - "[[Heap (Estrutura de Dados)]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Árvore Geradora Mínima (Kruskal e Prim)

> [!abstract] Por que isso importa
> Uma empresa quer ligar todas as filiais numa rede privada, e cada link possível tem um preço mensal. Não precisa ligar todo mundo com todo mundo: basta que todas se alcancem, gastando o mínimo. Esse é o problema da árvore geradora mínima. Ele aparece pouco fora da faculdade e pode ficar pra depois da primeira vaga, mas é o melhor exemplo de algoritmo guloso que **funciona**, e ensina a não confundi-lo com o [[Dijkstra]].

**Ao final, você consegue:**
- dizer a diferença entre árvore geradora mínima e caminho mais curto;
- montar a árvore mínima com Kruskal, usando Union-Find pra pular arestas que fecham ciclo;
- apontar a única linha que separa o Prim do Dijkstra.

## O que é a árvore geradora mínima

O Dijkstra pergunta "qual o jeito mais barato de ir de A até B?". Aqui a pergunta é "qual o conjunto mais barato de ligações que conecta **todo mundo**?". A resposta é uma **árvore geradora mínima** (MST, *minimum spanning tree*):

- **árvore** porque não tem ciclo: num ciclo sempre sobra uma ligação que dá pra tirar sem desconectar ninguém;
- **geradora** porque alcança todos os vértices;
- **mínima** porque a soma dos pesos é a menor possível.

Com n vértices, toda árvore tem exatamente **n − 1 arestas**. Esse número serve de critério de parada e de conferência.

## Kruskal: a ligação mais barata que não fecha ciclo

Ordene todas as arestas da mais barata pra mais cara e pegue cada uma, **desde que ela não feche um ciclo**. Se as duas pontas já estão conectadas por arestas escolhidas antes, a nova seria redundante: pule.

"As duas pontas já estão conectadas?" é exatamente o que o [[Union-Find (Disjoint Set)]] responde em tempo quase constante. O `unir` da classe daquela nota devolve `false` quando os dois já estavam no mesmo grupo:

```ts
type Aresta = { a: number; b: number; custo: number };

function kruskal(n: number, arestas: Aresta[]): { custo: number; escolhidas: Aresta[] } {
  const uf = new UnionFind(n);                          // a classe da nota de Union-Find
  const escolhidas: Aresta[] = [];
  let custo = 0;

  for (const e of arestas.toSorted((x, y) => x.custo - y.custo)) {
    if (!uf.unir(e.a, e.b)) continue;                   // já estavam juntos: fecharia ciclo
    escolhidas.push(e);
    custo += e.custo;
    if (escolhidas.length === n - 1) break;             // árvore completa
  }
  if (escolhidas.length < n - 1) throw new Error("o grafo não é conectado");
  return { custo, escolhidas };
}
```

O custo é dominado pela ordenação: **O(E log E)**, com E o número de arestas. O `throw` cobre o caso de um vértice sem nenhuma ligação possível: aí não existe árvore que alcance todos.

## Prim: crescer a partir de um ponto

O Prim começa num vértice qualquer e, a cada passo, pega a **aresta mais barata que liga a parte já conectada a um vértice de fora**. A árvore cresce como uma mancha. "A aresta mais barata que sai da mancha" é trabalho pra um min-heap ([[Heap (Estrutura de Dados)]]), e o código fica quase igual ao do Dijkstra com heap.

A diferença está em **uma linha**: o que vai pro heap. No Dijkstra, a prioridade é a **distância total desde a origem** (`distancia + peso`). No Prim, é **só o custo da aresta**, porque importa o preço de ligar aquele vértice à mancha, não a distância até o ponto de partida.

> [!warning] Erro comum
> Copiar o Dijkstra e esquecer de trocar essa linha. O código roda sem erro e devolve um número, mas é a soma de distâncias desde a origem, não o custo da árvore. Se o resultado parece alto demais, confira o que você está inserindo no heap.

> [!info]- Aprofundamento: por que o guloso funciona aqui
> Gulosos costumam falhar (a nota de [[Greedy]] tem exemplos). Estes funcionam pela **propriedade do corte**: divida os vértices em dois grupos quaisquer; a aresta mais barata que cruza de um grupo pro outro sempre pode fazer parte de uma árvore mínima. Kruskal e Prim só escolhem arestas assim. Na comparação prática, o Kruskal é mais simples quando as arestas já vêm numa lista; o Prim, com heap, é O(E log V) e combina com lista de adjacência.

## Resumo

- Árvore geradora mínima: conecta todos os vértices, sem ciclos, com a menor soma de pesos.
- Não é caminho mais curto: o Dijkstra liga dois pontos, a MST liga todo mundo.
- Kruskal: ordena as arestas e pega cada uma que não fecha ciclo, com Union-Find.
- Prim: cresce de um vértice pegando a aresta mais barata que sai da mancha; a prioridade é o custo da aresta, não a distância total.
- Uma árvore com n vértices tem n − 1 arestas.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/mst/`.

**Desafio (30 min).** Você precisa ligar 5 filiais (numeradas de 0 a 4) numa rede privada. Os links possíveis e o custo mensal de cada um, em milhares de reais, estão abaixo. Em `praticas/mst/rede.ts`, implemente o Kruskal e mostre quais links contratar e o custo total. Antes de codar, resolva à mão no papel.

```ts
const links = [
  { a: 0, b: 1, custo: 4 }, { a: 0, b: 2, custo: 3 }, { a: 1, b: 2, custo: 1 },
  { a: 1, b: 3, custo: 2 }, { a: 2, b: 3, custo: 4 }, { a: 3, b: 4, custo: 2 },
  { a: 2, b: 4, custo: 5 },
];
```

> [!todo] Pronto quando
> - o resultado tem 4 links e custo total 8;
> - o resultado à mão bate com o do programa;
> - tirando os dois links da filial 4, o programa avisa que a rede não é conectada.

> [!tip]- Dica
> Se não quiser copiar a classe da nota de Union-Find, um array `pai` resolve: cada filial começa sendo pai de si mesma, e a raiz de um grupo é quem é pai de si mesmo.

> [!success]- Solução
> ```ts
> // rede.ts — rode com: npx tsx rede.ts
> type Aresta = { a: number; b: number; custo: number };
>
> function kruskal(n: number, arestas: Aresta[]) {
>   const pai = Array.from({ length: n }, (_, i) => i);    // cada um começa sozinho
>   const raiz = (x: number): number => (pai[x] === x ? x : (pai[x] = raiz(pai[x])));
>   const escolhidas: Aresta[] = [];
>   let total = 0;
>
>   for (const e of arestas.toSorted((x, y) => x.custo - y.custo)) {
>     const ra = raiz(e.a), rb = raiz(e.b);
>     if (ra === rb) continue;            // já conectadas: esse link fecharia ciclo
>     pai[ra] = rb;                       // une os dois grupos
>     escolhidas.push(e);
>     total += e.custo;
>   }
>   if (escolhidas.length !== n - 1) throw new Error("rede não conectada");
>   return { total, escolhidas };
> }
>
> const links: Aresta[] = [
>   { a: 0, b: 1, custo: 4 }, { a: 0, b: 2, custo: 3 }, { a: 1, b: 2, custo: 1 },
>   { a: 1, b: 3, custo: 2 }, { a: 2, b: 3, custo: 4 }, { a: 3, b: 4, custo: 2 },
>   { a: 2, b: 4, custo: 5 },
> ];
> const { total, escolhidas } = kruskal(5, links);
> console.table(escolhidas);
> console.log(`custo total: ${total}`); // 8: links 1-2, 1-3, 3-4 e 0-2
> ```
> Funciona porque cada link mais barato que liga dois grupos separados entra, e os que só repetiriam uma ligação existente são pulados. O erro mais comum é testar `pai[e.a] === pai[e.b]` em vez de comparar as **raízes**: dois vértices podem estar no mesmo grupo com pais diferentes.

## Me teste

> [!question]- Qual a diferença entre árvore geradora mínima e caminho mais curto?
> O caminho mais curto liga dois vértices com o menor custo. A árvore geradora mínima conecta todos os vértices com a menor soma total, sem se importar com a distância entre dois pontos específicos.

> [!question]- Qual o papel do Union-Find no Kruskal?
> Responder rápido se as duas pontas de uma aresta já estão conectadas. Se estiverem, a aresta fecharia um ciclo e é descartada.

> [!question]- Quantas arestas tem uma árvore geradora de um grafo com n vértices, e pra que isso serve no Kruskal?
> Exatamente n − 1. Serve pra parar cedo, quando a árvore fica completa, e pra conferir no fim: menos que isso significa que o grafo não é conectado.

> [!question]+ Qual a diferença, no código, entre o Prim e o Dijkstra com heap?
> - a) O Prim usa pilha, o Dijkstra usa heap
> - b) No Prim a prioridade é o custo da aresta; no Dijkstra é a distância total desde a origem
> - c) O Prim só funciona em grafos dirigidos
> - d) Não há diferença, são o mesmo algoritmo
>
> > [!check]- Resposta
> > **b)** Os dois crescem a partir de um vértice com um min-heap, mas o Dijkstra soma a distância acumulada e o Prim usa só o peso da aresta que liga o vértice novo à árvore. A d) é a confusão mais comum: o código é quase igual, mas essa linha muda o que é calculado.

## Conexões

**Antes:** [[Grafos]], [[Union-Find (Disjoint Set)]] · **Depois:** [[Divide and Conquer]] · **Relacionados:** [[Dijkstra]], [[Greedy]], [[Heap (Estrutura de Dados)]] · **Projeto:** [[Estruturas de Dados do Zero]]
