---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Dijkstra]]"
proximo: "[[Árvore Geradora Mínima (Kruskal e Prim)]]"
relacionados:
  - "[[Programação Dinâmica]]"
  - "[[Matrizes]]"
  - "[[BFS (Busca em Largura)]]"
projeto:
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Bellman-Ford e Floyd-Warshall

> [!abstract] Por que isso importa
> Um sistema de câmbio troca reais por dólares, dólares por euros e euros de volta por reais. Se a volta termina com mais reais do que começou, existe uma **arbitragem**, e o time de risco precisa saber disso antes do cliente. Esse problema é um grafo com pesos negativos, onde o [[Dijkstra]] erra calado. Esta nota pode esperar a primeira vaga: o objetivo é saber que esses dois algoritmos existem e quando chamar cada um.

**Ao final, você consegue:**
- usar o Bellman-Ford pra achar caminhos com pesos negativos e detectar um ciclo negativo;
- calcular a tabela de distâncias entre todos os pares com o Floyd-Warshall;
- escolher entre BFS, Dijkstra, Bellman-Ford e Floyd-Warshall pelo tipo de pergunta.

## Bellman-Ford: relaxe tudo, várias vezes

O Dijkstra é esperto: relaxa as arestas na ordem certa e olha cada uma uma vez. O Bellman-Ford é teimoso: **relaxa todas as arestas, rodada após rodada**, até nada melhorar.

Quantas rodadas? Um caminho mais curto sem ciclos tem no máximo V − 1 arestas. Na primeira rodada, ficam certos os vértices a uma aresta da origem; na segunda, a duas; depois de V − 1, todos.

```ts
type Aresta = { de: string; para: string; peso: number };

function bellmanFord(vertices: string[], arestas: Aresta[], origem: string) {
  const dist = new Map(vertices.map((v) => [v, Infinity]));
  dist.set(origem, 0);

  for (let rodada = 1; rodada < vertices.length; rodada++) {
    let mudou = false;
    for (const { de, para, peso } of arestas) {
      if (dist.get(de)! + peso < dist.get(para)!) {   // relaxar
        dist.set(para, dist.get(de)! + peso);
        mudou = true;
      }
    }
    if (!mudou) break;                                // rodada sem melhora: acabou
  }

  // Uma rodada a mais: se ainda melhora, há um ciclo negativo
  for (const { de, para, peso } of arestas) {
    if (dist.get(de)! + peso < dist.get(para)!) throw new Error("ciclo negativo");
  }
  return dist;
}
```

O custo é **O(V × E)**, bem mais que o Dijkstra. Em troca, ele aceita pesos negativos e **detecta ciclos negativos**: se depois de V − 1 rodadas alguma aresta ainda melhora, existe uma volta que deixa tudo mais barato a cada passagem. Aí "o caminho mais curto" nem existe, e o algoritmo avisa. É esse aviso que acha a arbitragem.

> [!info]- Aprofundamento: no máximo K escalas
> Limitar as rodadas dá o caminho mais barato com no máximo K arestas, que é o problema do voo mais barato com até K escalas (K + 1 voos). O cuidado: em cada rodada, calcule a partir de uma **cópia** das distâncias da rodada anterior, senão uma mesma rodada encadeia vários voos.

## Floyd-Warshall: todos contra todos

Agora você quer a tabela completa, a distância de cada vértice pra cada vértice. Numere os vértices de 0 a n − 1 e guarde tudo numa [[Matrizes|matriz]] n × n: o peso da aresta, `Infinity` onde não há aresta e 0 na diagonal.

A pergunta do algoritmo é: **"e se eu puder passar pelo vértice k no meio do caminho?"**. Pra cada k, e pra cada par (i, j), ir de i a j passando por k é melhor do que o que eu conhecia?

```ts
function floydWarshall(d: number[][]): number[][] {
  const n = d.length;
  for (let k = 0; k < n; k++)          // k DO LADO DE FORA: "agora posso passar por k"
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return d;                            // altera a matriz recebida
}
```

Três laços, **O(V³)**: bom até algumas centenas de vértices. Se no fim algum `d[i][i]` ficar negativo, o vértice i está num ciclo negativo. Cada rodada k é construída a partir da anterior, então isto é [[Programação Dinâmica]].

> [!warning] Erro comum
> Pôr o `k` por dentro, na ordem `i`, `j`, `k`. O código roda, não dá erro e devolve distâncias maiores do que deviam, porque usa caminhos por k antes de eles estarem prontos. É um bug silencioso que só um teste com resposta conhecida pega.

| Pergunta | Algoritmo | Custo |
|---|---|---|
| Sem pesos | [[BFS (Busca em Largura)]] | O(V + E) |
| Uma origem, pesos ≥ 0 | [[Dijkstra]] | O((V + E) log V) |
| Uma origem, pesos negativos ou achar ciclo negativo | Bellman-Ford | O(V × E) |
| Todos os pares, grafo pequeno | Floyd-Warshall | O(V³) |

## Resumo

- Pesos negativos ou ciclo negativo: Bellman-Ford. Todos os pares num grafo pequeno: Floyd-Warshall. Fora disso, Dijkstra ou BFS.
- Bellman-Ford relaxa todas as arestas V − 1 vezes; se uma rodada extra ainda melhora algo, há ciclo negativo.
- Floyd-Warshall pergunta "e se eu passar por k?" pra cada par, com o laço do `k` por fora.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/cambio/`.

**Desafio (30 min).** Monte o detector de arbitragem do sistema de câmbio. Em `praticas/cambio/arbitragem.ts`, crie as arestas a partir destas taxas e rode o `bellmanFord` da nota saindo de `BRL`:

```ts
const taxas: [string, string, number][] = [
  ["BRL", "USD", 0.2], ["USD", "EUR", 0.92], ["EUR", "BRL", 5.4],
  ["USD", "GBP", 0.79], ["GBP", "BRL", 6.3],
];
```

O truque pra transformar "multiplicar taxas" em "somar pesos" é usar `peso = -Math.log(taxa)`: uma volta cujo produto das taxas passa de 1 vira um ciclo de soma negativa.

> [!todo] Pronto quando
> - com as taxas acima, o programa imprime "sem arbitragem";
> - trocando a taxa `EUR -> BRL` pra `5.6`, imprime "arbitragem encontrada" (0,2 × 0,92 × 5,6 ≈ 1,03).

> [!tip]- Dica
> O `bellmanFord` lança um erro quando acha ciclo negativo. Chame dentro de um `try/catch` e decida a mensagem ali.

> [!success]- Solução
> ```ts
> // arbitragem.ts (cole a função bellmanFord da nota no topo)
> const arestas: Aresta[] = taxas.map(([de, para, taxa]) => ({ de, para, peso: -Math.log(taxa) }));
> const moedas = [...new Set(taxas.flatMap(([de, para]) => [de, para]))];
>
> try {
>   bellmanFord(moedas, arestas, "BRL");
>   console.log("sem arbitragem");
> } catch {
>   console.log("arbitragem encontrada");
> }
> ```
> Funciona porque log transforma produto em soma: log(a × b × c) = log a + log b + log c. Com o sinal trocado, "produto maior que 1" vira "soma menor que 0". O erro comum é usar a taxa direto como peso, e aí o algoritmo procura a menor soma de taxas, que não significa nada.

## Me teste

> [!question]- Por que o Bellman-Ford faz V − 1 rodadas?
> Porque um caminho mais curto sem ciclos tem no máximo V − 1 arestas, e cada rodada garante que os caminhos com uma aresta a mais fiquem corretos.

> [!question]- Como o Bellman-Ford detecta um ciclo negativo?
> Fazendo mais uma rodada depois das V − 1. Se alguma aresta ainda diminui uma distância, existe uma volta de soma negativa.

> [!question]- Quando o Floyd-Warshall é uma boa escolha?
> Quando você precisa da distância entre todos os pares e o grafo é pequeno, até algumas centenas de vértices, já que o custo é O(V³).

> [!question]+ No Floyd-Warshall, você escreveu os laços na ordem `i`, `j`, `k`. O que acontece?
> - a) Dá erro de índice
> - b) Funciona igual, a ordem dos laços não importa
> - c) Roda sem erro, mas pode devolver distâncias erradas
> - d) Fica mais rápido
>
> > [!check]- Resposta
> > **c)** O algoritmo depende de, na rodada k, os caminhos pelos vértices de 0 a k − 1 já estarem prontos. Com o `k` por dentro, isso não vale e algumas distâncias ficam maiores do que deviam. A b) é a armadilha: como nada quebra, parece funcionar.

## Conexões

**Antes:** [[Dijkstra]] · **Depois:** [[Árvore Geradora Mínima (Kruskal e Prim)]] · **Relacionados:** [[Programação Dinâmica]], [[Matrizes]], [[BFS (Busca em Largura)]]
