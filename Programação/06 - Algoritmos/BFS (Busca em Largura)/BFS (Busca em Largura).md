---
tipo: nota
importancia: media
tempo: 55 min
revisao: 10 min
pre-requisitos:
  - "[[Grafos]]"
  - "[[Filas]]"
  - "[[DFS (Busca em Profundidade)]]"
proximo: "[[Dijkstra]]"
relacionados:
  - "[[Matrizes]]"
  - "[[Backtracking]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# BFS (Busca em Largura)

> [!abstract] Por que isso importa
> O LinkedIn mostra que uma pessoa é "conexão de 2º grau": vocês não se conhecem, mas têm alguém em comum. Calcular esse grau é achar o caminho com **menos passos** num grafo, e o algoritmo que faz isso é a BFS. Ela cai em entrevista disfarçada de labirinto, de rede social ou de "quantos minutos até tudo apodrecer", e quem reconhece o padrão resolve em 15 linhas.

**Ao final, você consegue:**
- escrever uma BFS com fila e `Map` de distâncias, sem os dois bugs clássicos (marcar tarde e usar `shift`);
- reconstruir o caminho mais curto, e não só a distância, com um mapa de pais;
- rodar uma BFS numa grade e com várias origens ao mesmo tempo.

## A onda que se espalha em camadas

Jogue uma pedra num lago parado. A onda atinge primeiro tudo que está a um palmo, depois a dois, depois a três. Ela nunca chega a algo distante antes de passar por tudo que está mais perto.

A **BFS** (*breadth-first search*, busca em largura) anda por um [[Grafos|grafo]] assim: primeiro todos os vizinhos do início, depois os vizinhos dos vizinhos. A [[DFS (Busca em Profundidade)|DFS]] mergulha fundo num caminho; a BFS se espalha por igual. O código é o mesmo da DFS iterativa com uma [[Filas|fila]] (o primeiro que entra é o primeiro que sai) no lugar da pilha.

Na rede do exemplo, cada pessoa é um vértice e cada conexão é uma aresta:

```ts
type Grafo = Map<string, string[]>;

const rede: Grafo = new Map([
  ["ana", ["bia", "caio"]],
  ["bia", ["ana", "duda"]],
  ["caio", ["ana", "duda"]],
  ["duda", ["bia", "caio", "eva"]],
  ["eva", ["duda"]],
]);

function bfs(g: Grafo, inicio: string): Map<string, number> {
  const distancia = new Map<string, number>([[inicio, 0]]); // também serve de "visitados"
  const fila = [inicio];
  let i = 0;                                   // índice do próximo a sair: nada de shift

  while (i < fila.length) {
    const v = fila[i++];
    for (const viz of g.get(v) ?? []) {
      if (!distancia.has(viz)) {               // primeira vez que alguém chega nele
        distancia.set(viz, distancia.get(v)! + 1);
        fila.push(viz);                        // marca AO ENFILEIRAR
      }
    }
  }
  return distancia;
}

bfs(rede, "ana"); // Map { ana: 0, bia: 1, caio: 1, duda: 2, eva: 3 }
```

O `Map` de **distância** faz dois papéis: guarda a resposta e serve de "visitados" (quem já tem distância já foi descoberto). Pra Ana, a Eva é conexão de 3º grau. O custo é **O(V + E)**, igual ao da DFS: cada vértice entra na fila uma vez e cada aresta é olhada uma vez.

> [!warning] Erro comum
> Marcar como visitado só ao **tirar** da fila. A Duda é vizinha da Bia e do Caio: se ninguém a marca ao enfileirar, ela entra na fila duas vezes. Num grafo denso, a fila explode e a busca fica muito mais lenta. A outra armadilha é `fila.shift()`: ele custa O(n), porque reposiciona o array inteiro, e a BFS toda vira O(V²). O índice `i` resolve as duas coisas de uma vez.

## Por que a primeira chegada é a mais curta

Pense na fila como camadas. Saem todos os vértices de distância 0, e eles enfileiram os de distância 1. Esses saem e enfileiram os de distância 2. A fila **nunca** processa alguém de distância 3 antes de terminar os de distância 2, porque eles entraram depois.

Então, quando a BFS descobre um vértice pela primeira vez, não existe caminho mais curto até ele: se existisse, ele teria sido descoberto numa camada anterior. Essa é a garantia que a DFS não tem.

> [!warning] Erro comum
> Usar BFS num grafo com **pesos**. A garantia vale quando toda aresta "custa" o mesmo, um passo. Num mapa com quilômetros, duas estradas de 10 km ganham de uma de 50 km, mas a BFS escolheria a de 50, porque tem menos arestas. Pra pesos diferentes, use o [[Dijkstra]].

## O caminho, não só a distância

Saber que a Eva está a 3 passos é bom; saber **por quem** passar é melhor. Pra isso, guarde de onde cada vértice foi descoberto, o **pai** dele. No fim, volte do destino até a origem seguindo os pais e inverta:

```ts
function caminhoMaisCurto(g: Grafo, de: string, para: string): string[] | null {
  const pai = new Map<string, string | null>([[de, null]]);
  const fila = [de];
  let i = 0;
  while (i < fila.length) {
    const v = fila[i++];
    if (v === para) break;                         // chegou: pode parar cedo
    for (const viz of g.get(v) ?? []) {
      if (!pai.has(viz)) { pai.set(viz, v); fila.push(viz); }
    }
  }
  if (!pai.has(para)) return null;                 // ninguém chegou: inalcançável

  const caminho: string[] = [];
  for (let v: string | null = para; v !== null; v = pai.get(v)!) caminho.push(v);
  return caminho.reverse();                        // montou de trás pra frente
}

caminhoMaisCurto(rede, "ana", "eva"); // ["ana", "bia", "duda", "eva"]
```

O `Map` de pais também serve de visitados, e devolver `null` deixa claro pra quem chama que não há caminho, em vez de uma lista vazia ambígua. Esse formato volta no Dijkstra e em qualquer algoritmo de rota.

## BFS na grade e com várias origens

Num labirinto de [[Matrizes|grade]], cada casa livre é um vértice e as quatro vizinhas são as arestas. Não precisa montar o grafo: um laço pelas quatro direções faz o papel da lista de adjacência.

```ts
function passos(mapa: string[], inicio: [number, number], fim: [number, number]): number {
  const L = mapa.length, C = mapa[0].length;
  const dist = Array.from({ length: L }, () => Array<number>(C).fill(-1)); // -1 = não visitado
  const fila: [number, number][] = [inicio];
  dist[inicio[0]][inicio[1]] = 0;
  let i = 0;
  while (i < fila.length) {
    const [l, c] = fila[i++];
    if (l === fim[0] && c === fim[1]) return dist[l][c];
    for (const [dl, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nl = l + dl, nc = c + dc;
      const livre = nl >= 0 && nl < L && nc >= 0 && nc < C && mapa[nl][nc] === "."; // borda antes de ler
      if (livre && dist[nl][nc] === -1) {
        dist[nl][nc] = dist[l][c] + 1;
        fila.push([nl, nc]);
      }
    }
  }
  return -1; // sem saída
}

passos(["..#", "#..", "..."], [0, 0], [2, 0]); // 4
```

O truque que mais aparece em entrevista é a **BFS com várias origens**: em vez de começar com uma casa na fila, comece com **todas** as origens, cada uma com distância 0. A onda sai de todas ao mesmo tempo, e cada casa termina com a distância até a origem **mais próxima**. "Quanto tempo até o fogo chegar em cada sala, se começou em três lugares?" é uma BFS só, e não três.

> [!info]- Aprofundamento: DFS ou BFS?
> Menor número de passos: BFS. Alcança ou não, contar grupos: qualquer uma (a DFS costuma ser mais curta de escrever). Ciclo e ordem de dependências: DFS. Grafo muito fundo: BFS, que não estoura a pilha de chamadas. Grafo muito largo (vértices com milhares de vizinhos): DFS gasta menos memória.

## Resumo

- BFS explora em camadas com uma fila; num grafo **sem pesos**, a primeira chegada a um vértice é pelo caminho com menos passos.
- Marque como visitado **ao enfileirar**, e ande na fila com um índice em vez de `shift`.
- Guarde o pai de cada vértice pra reconstruir o caminho de trás pra frente.
- Várias origens ao mesmo tempo: ponha todas na fila com distância 0.
- Com pesos diferentes nas arestas, a BFS erra: use Dijkstra.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/bfs/`.

**Desafio (35 min).** Você está fazendo o sistema de segurança de um galpão. A planta é uma grade de texto: `.` é corredor, `#` é parede e `S` é saída de emergência. Em `praticas/bfs/saidas.ts`, escreva `distanciasAteSaida(planta: string[]): number[][]`, que devolve, pra cada casa, quantos passos faltam até a saída **mais próxima** (`-1` em parede ou em casa sem saída alcançável). Imprima a grade de resultados com `console.table`.

```ts
const planta = [
  "S..#....",
  "...#.##.",
  "....#..S",
  "##......",
];
```

> [!todo] Pronto quando
> - as saídas aparecem com `0` e as paredes com `-1`;
> - a casa da linha 0, coluna 4 mostra `5` (vai pra saída da direita, não pra da esquerda);
> - o código roda **uma** BFS só, e não uma por saída.

> [!tip]- Dica
> Antes do laço, percorra a planta e enfileire todas as casas `S` com distância 0. O resto é a BFS da grade, igualzinha à da nota.

> [!success]- Solução
> ```ts
> // saidas.ts — rode com: npx tsx saidas.ts
> function distanciasAteSaida(planta: string[]): number[][] {
>   const L = planta.length, C = planta[0].length;
>   const dist = Array.from({ length: L }, () => Array<number>(C).fill(-1));
>   const fila: [number, number][] = [];
>
>   // Várias origens: todas as saídas começam na fila com distância 0
>   for (let l = 0; l < L; l++)
>     for (let c = 0; c < C; c++)
>       if (planta[l][c] === "S") { dist[l][c] = 0; fila.push([l, c]); }
>
>   let i = 0;
>   while (i < fila.length) {
>     const [l, c] = fila[i++];
>     for (const [dl, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
>       const nl = l + dl, nc = c + dc;
>       const dentro = nl >= 0 && nl < L && nc >= 0 && nc < C;
>       if (dentro && planta[nl][nc] === "." && dist[nl][nc] === -1) {
>         dist[nl][nc] = dist[l][c] + 1; // marca ao enfileirar
>         fila.push([nl, nc]);
>       }
>     }
>   }
>   return dist;
> }
>
> console.table(distanciasAteSaida([
>   "S..#....",
>   "...#.##.",
>   "....#..S",
>   "##......",
> ]));
> ```
> Funciona porque as ondas de todas as saídas avançam juntas, camada por camada: quem chega primeiro numa casa vem da saída mais próxima. O erro mais comum é rodar uma BFS por saída e ficar com o mínimo, que dá o resultado certo mas multiplica o custo pelo número de saídas.

No [[Estruturas de Dados do Zero]], o `grafo.ts` ganha `bfs` e `caminhoMaisCurto` com o código desta nota.

## Me teste

> [!question]- Qual a diferença entre BFS e DFS no código?
> A estrutura que guarda os vértices a visitar. A BFS usa fila (o primeiro descoberto sai primeiro) e a DFS usa pilha ou recursão (o último descoberto sai primeiro). O resto do código é praticamente igual.

> [!question]- Por que a BFS acha o caminho com menos passos?
> Porque processa os vértices em camadas de distância crescente. Quando um vértice é descoberto pela primeira vez, todos os de distância menor já foram processados, então não existe caminho mais curto até ele.

> [!question]- Por que marcar como visitado ao enfileirar, e não ao tirar da fila?
> Porque, marcando só ao tirar, o mesmo vértice pode entrar na fila várias vezes, uma por vizinho que o descobre antes de ele ser processado. Isso gasta tempo e memória à toa.

> [!question]- Como reconstruir o caminho, e não só a distância?
> Guardando, pra cada vértice, de qual vértice ele foi descoberto (o pai). No fim, segue os pais do destino até a origem e inverte a lista.

> [!question]+ Num mapa de estradas com distâncias em km, a BFS devolve o caminho com menos estradas. Ele é o mais curto em km?
> - a) Sim, a BFS sempre acha o caminho mais curto
> - b) Sim, desde que o grafo não tenha ciclos
> - c) Não necessariamente: com pesos, menos arestas não significa menor soma
> - d) Só se o grafo for dirigido
>
> > [!check]- Resposta
> > **c)** A BFS minimiza o número de arestas, não a soma dos pesos; pra isso existe o Dijkstra. Quem marca a a) esqueceu que a garantia da BFS só vale com todas as arestas custando o mesmo.

> [!question]+ Sua BFS usa `fila.shift()` pra tirar o próximo. Num grafo com 100 mil vértices, o que acontece?
> - a) Fica lenta: `shift` é O(n) e a BFS inteira tende a O(V²)
> - b) Nada, `shift` é O(1) como `pop`
> - c) Dá estouro de pilha
> - d) Ela vira uma DFS
>
> > [!check]- Resposta
> > **a)** `shift` remove do começo e reposiciona todos os outros elementos. Feito V vezes, o custo soma O(V²). A b) é a confusão comum: só o `pop`, que tira do fim, é O(1).

## Consulta rápida

| Problema | Padrão |
|---|---|
| Menor número de passos | BFS com `Map` de distâncias |
| Mostrar o caminho | BFS com `Map` de pais + inverter |
| Labirinto em grade | BFS com as 4 direções e conferência de borda |
| Distância até a origem mais próxima | BFS com várias origens na fila inicial |
| Arestas com pesos diferentes | Não é BFS: [[Dijkstra]] |

## Conexões

**Antes:** [[Grafos]], [[Filas]], [[DFS (Busca em Profundidade)]] · **Depois:** [[Dijkstra]] · **Relacionados:** [[Matrizes]], [[Backtracking]] · **Projeto:** [[Estruturas de Dados do Zero]]
