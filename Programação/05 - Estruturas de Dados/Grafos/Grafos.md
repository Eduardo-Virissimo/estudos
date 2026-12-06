---
tipo: nota
importancia: media
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Árvore Binária]]"
  - "[[Hash Table]]"
proximo: "[[Busca Linear]]"
relacionados:
  - "[[DFS (Busca em Profundidade)]]"
  - "[[BFS (Busca em Largura)]]"
  - "[[Dijkstra]]"
  - "[[Matrizes]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Grafos

> [!abstract] Por que isso importa
> O `node_modules` do seu projeto é um grafo: pacotes ligados por "depende de". Rotas de entrega, quem segue quem numa rede social e a ordem das etapas de um build também são. Em entrevista, o enunciado quase nunca diz "grafo": fala de ilhas num mapa ou de matérias com pré-requisito. Quem enxerga o grafo e sabe montá-lo no código já resolveu metade do problema.

**Ao final, você consegue:**
- classificar um grafo (dirigido ou não, com peso ou não, com ciclo ou não) a partir de um problema real;
- montar uma lista de adjacência com `Map` sem o bug da aresta de mão única;
- reconhecer um problema de grafo escondido num enunciado e dizer quem são os vértices e as arestas.

## Coisas e as ligações entre elas

Pense no mapa do metrô. Estações são bolinhas, os trilhos são linhas. Perguntas que alguém faz olhando esse mapa: dá pra ir da Sé até o Butantã? Qual o caminho com menos estações? Se uma estação fechar, alguma parte fica isolada?

Isso é um **grafo**: **vértices** (as bolinhas) ligados por **arestas** (as linhas). Listas e [[Árvore Binária|árvores]] são casos particulares, com regras a mais. O grafo é o caso geral: qualquer um liga com qualquer um, pode ter ciclo, pode ter pedaços soltos. Quatro perguntas classificam qualquer grafo, e vale fazê-las de cara:

- **Dirigido ou não?** Um trilho vale nos dois sentidos: **não dirigido**. Seguir alguém no Instagram não faz a pessoa te seguir: a aresta tem direção, é **dirigido**.
- **Com peso ou sem?** Se só importa "está ligado ou não", é sem peso. Se cada estrada tem uma distância, as arestas têm **peso**, e o caminho mais curto passa a ser o de menor soma, não o de menos passos.
- **Tem ciclo?** Um **ciclo** é um caminho que volta pro começo. Um grafo dirigido sem ciclos (um **DAG**) é o formato das dependências: se A depende de B e B depende de A, ninguém instala nada.
- **É conectado?** Se dá pra chegar de qualquer vértice a qualquer outro, é. Senão, ele tem **componentes**, as "ilhas" isoladas.

E uma palavra a mais: o **grau** de um vértice é quantas arestas ele tem. Uma estação de baldeação tem grau alto.

## Lista de adjacência: o jeito padrão

A forma mais usada de guardar um grafo é a **lista de adjacência**: pra cada vértice, a lista dos vizinhos. Em TypeScript, um `Map` de vértice pra array:

```ts
type Grafo = Map<string, string[]>;

function criarGrafo(arestas: [string, string][], dirigido = false): Grafo {
  const g: Grafo = new Map();
  for (const [a, b] of arestas) {
    if (!g.has(a)) g.set(a, []);
    if (!g.has(b)) g.set(b, []);
    g.get(a)!.push(b);
    if (!dirigido) g.get(b)!.push(a); // não dirigido: liga nos dois sentidos
  }
  return g;
}

const metro = criarGrafo([
  ["Sé", "Liberdade"],
  ["Sé", "São Bento"],
  ["Sé", "Anhangabaú"],
  ["Anhangabaú", "República"],
  ["São Bento", "Luz"],
  ["República", "Luz"],
]);

metro.get("Sé");  // ["Liberdade", "São Bento", "Anhangabaú"]
metro.get("Luz"); // ["São Bento", "República"]
```

Buscar os vizinhos é um `get` no `Map`, O(1) em média ([[Hash Table]]), e a memória é proporcional a vértices mais arestas. Com peso, cada vizinho vira um par: `Map<string, { para: string; peso: number }[]>`.

> [!warning] Erro comum
> Num grafo não dirigido, esquecer a linha comentada e registrar a aresta num sentido só. A Liberdade passa a "não conhecer" a Sé, e uma busca que começa na Liberdade não chega a lugar nenhum. O outro bug é o vértice sem aresta nenhuma: ele não aparece no `Map`, porque só se cria vértice ao ver uma aresta. Se o problema dá a lista de vértices separada, crie todos antes.

## Matriz de adjacência: quando vale

O outro jeito é uma [[Matrizes|matriz]] n×n em que `m[i][j]` é 1 (ou o peso) se existe aresta de i pra j, e 0 se não:

```ts
//        A  B  C
const m = [
  [0, 1, 1], // A liga com B e C
  [1, 0, 0], // B liga com A
  [1, 0, 0], // C liga com A
];
m[0][2] === 1; // A e C estão ligados? O(1)
```

A vantagem é responder "i e j estão ligados?" em O(1). A desvantagem é a memória: n² sempre, mesmo quase sem arestas. Uma rede com 1 milhão de pessoas viraria uma matriz de 1 trilhão de casas, quase todas zero. E listar os vizinhos de alguém custa O(n), porque você percorre a linha toda.

A maioria dos grafos reais é **esparsa** (cada vértice tem poucos vizinhos perto do total), e por isso a lista de adjacência é o padrão.

| | Lista de adjacência | Matriz de adjacência |
|---|---|---|
| Memória | O(V + E) | O(V²) |
| "i e j estão ligados?" | O(grau de i) | O(1) |
| Listar vizinhos de i | O(grau de i) | O(V) |
| Melhor pra | grafos esparsos (quase todos) | grafos pequenos e densos |

V é o número de vértices e E o de arestas. É a notação que você vai ver em todo lugar: a [[BFS (Busca em Largura)|BFS]] custa O(V + E), por exemplo.

## O grafo escondido no problema

A parte difícil de grafos não é a estrutura, é **perceber** que o problema é um grafo. O enunciado diz outra coisa:

- "Dada uma grade com terra e água, conte as ilhas": cada casa é um vértice, casas vizinhas de terra são arestas, e cada ilha é um componente.
- "Dada a lista de matérias e pré-requisitos, dá pra se formar?": grafo dirigido, e a pergunta é "tem ciclo?".
- "Transforme 'gato' em 'rato' trocando uma letra por vez": cada palavra é um vértice, duas se ligam se diferem em uma letra, e a pergunta é o caminho mais curto.

Quando um problema fala de **coisas** e **relações entre elas** e pergunta sobre alcançar, conectar, caminhos ou dependências, pense em grafo. A receita é sempre a mesma: decida quem são os vértices e as arestas, monte a lista de adjacência e escolha o algoritmo: [[DFS (Busca em Profundidade)|DFS]] pra explorar e achar ciclos, BFS pra menos passos, [[Dijkstra]] pra menor soma de pesos.

## Resumo

- Grafo são vértices ligados por arestas; pergunte sempre: dirigido? com peso? tem ciclo? conectado?
- Lista de adjacência (`Map<vértice, vizinhos[]>`) é o padrão, com memória O(V + E).
- Não dirigido: registre a aresta nos dois sentidos.
- Matriz só vale pra grafos pequenos e densos, ou quando "estão ligados?" é a pergunta principal.
- O difícil é enxergar o grafo: coisas + relações + alcançar, caminho ou dependência.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (40 min).** No [[Estruturas de Dados do Zero]], crie `src/grafo.ts` com uma classe `Grafo` que recebe `dirigido` no construtor e tem `adicionarVertice`, `adicionarAresta(a, b)`, `removerAresta(a, b)`, `vizinhos(v)`, `grau(v)` e `vertices()`. Depois, em `dependencias.ts`, leia o `package-lock.json` de um projeto seu, monte o grafo dirigido "pacote → dependência" e imprima os 5 pacotes de que mais pacotes dependem (o grau de **entrada**). No `package-lock.json` atual, a chave `packages` tem entradas como `"node_modules/debug"`, cada uma com um objeto `dependencies` opcional.

> [!todo] Pronto quando
> - adicionar a mesma aresta duas vezes não duplica o vizinho;
> - num grafo não dirigido, `removerAresta("a", "b")` tira `b` dos vizinhos de `a` e `a` dos vizinhos de `b`;
> - `npx tsx dependencias.ts` imprime 5 pacotes com o número de dependentes de cada um.

> [!tip]- Dica
> Guarde os vizinhos num `Set` em vez de array: duplicata e remoção ficam de graça. Pro grau de entrada, percorra todos os vértices e conte quantas vezes cada um aparece como vizinho de alguém.

> [!success]- Solução
> ```ts
> // src/grafo.ts
> export class Grafo {
>   private adj = new Map<string, Set<string>>();
>   private dirigido: boolean;
>
>   constructor(dirigido = false) {
>     this.dirigido = dirigido;
>   }
>
>   adicionarVertice(v: string): void {
>     if (!this.adj.has(v)) this.adj.set(v, new Set());
>   }
>
>   adicionarAresta(a: string, b: string): void {
>     this.adicionarVertice(a);
>     this.adicionarVertice(b);
>     this.adj.get(a)!.add(b);                    // Set: aresta repetida não duplica
>     if (!this.dirigido) this.adj.get(b)!.add(a); // não dirigido: volta também
>   }
>
>   removerAresta(a: string, b: string): void {
>     this.adj.get(a)?.delete(b);
>     if (!this.dirigido) this.adj.get(b)?.delete(a);
>   }
>
>   vizinhos(v: string): string[] {
>     return [...(this.adj.get(v) ?? [])];
>   }
>
>   grau(v: string): number {
>     return this.adj.get(v)?.size ?? 0;
>   }
>
>   vertices(): string[] {
>     return [...this.adj.keys()];
>   }
> }
> ```
> ```ts
> // dependencias.ts — rode com: npx tsx dependencias.ts
> import { readFileSync } from "node:fs";
> import { Grafo } from "./src/grafo.js";
>
> type Lock = { packages: Record<string, { dependencies?: Record<string, string> }> };
> const lock: Lock = JSON.parse(readFileSync("package-lock.json", "utf-8"));
>
> const g = new Grafo(true); // dirigido: "depende de" tem sentido
> for (const [caminho, info] of Object.entries(lock.packages)) {
>   if (caminho === "") continue; // a entrada "" é o próprio projeto
>   const nome = caminho.split("node_modules/").pop()!; // "node_modules/a/node_modules/b" → "b"
>   g.adicionarVertice(nome);
>   for (const dep of Object.keys(info.dependencies ?? {})) g.adicionarAresta(nome, dep);
> }
>
> // grau de entrada: quantos pacotes apontam pra cada um
> const dependentes = new Map<string, number>();
> for (const v of g.vertices()) {
>   for (const viz of g.vizinhos(v)) dependentes.set(viz, (dependentes.get(viz) ?? 0) + 1);
> }
>
> const top5 = [...dependentes].sort((x, y) => y[1] - x[1]).slice(0, 5);
> console.table(top5.map(([pacote, n]) => ({ pacote, dependentes: n })));
> ```
> O `grau` da classe conta as arestas que **saem** (de quem o pacote depende); a pergunta pede as que **chegam**, por isso a contagem separada. O erro mais comum é montar o grafo como não dirigido: aí "A depende de B" vira também "B depende de A" e a contagem dobra sem sentido.

## Me teste

> [!question]- Qual a diferença entre grafo dirigido e não dirigido? Dê um exemplo de cada.
> No dirigido, a aresta tem sentido (seguir alguém no Instagram, "depende de" num `package-lock.json`). No não dirigido, vale pros dois lados (trilho de metrô, amizade).

> [!question]- O que é um DAG e onde ele aparece?
> Um grafo dirigido sem ciclos. Aparece em dependências: pacotes, pré-requisitos de matérias, etapas de um build.

> [!question]- Quando usar matriz de adjacência em vez de lista?
> Em grafos pequenos e densos, ou quando a operação principal é perguntar se dois vértices estão ligados (O(1) na matriz). Pra grafos grandes e esparsos, a matriz desperdiça O(V²) de memória.

> [!question]- Como perceber que um problema é de grafo, se o enunciado não fala em grafo?
> Quando ele fala de coisas e relações entre elas e pergunta sobre alcançar, conectar, caminhos ou dependências: grades com ilhas, palavras que viram outras, pré-requisitos.

> [!question]+ Num grafo não dirigido montado só com `g.get(a)!.push(b)` pra cada aresta, uma busca que começa em `b` não chega a lugar nenhum. Qual o bug?
> - a) A busca precisa de pesos nas arestas
> - b) O `Map` não serve pra guardar grafos
> - c) `b` precisa ser o primeiro vértice inserido
> - d) Faltou registrar a aresta no sentido contrário: `g.get(b)!.push(a)`
>
> > [!check]- Resposta
> > **d)** Num grafo não dirigido, cada aresta precisa entrar na lista dos dois vértices. Do jeito que está, `b` não tem vizinho nenhum registrado. A a) confunde com caminho de menor custo: peso não tem nada a ver com alcançar um vértice.

## Conexões

**Antes:** [[Árvore Binária]], [[Hash Table]] · **Depois:** [[Busca Linear]] · **Relacionados:** [[DFS (Busca em Profundidade)]], [[BFS (Busca em Largura)]], [[Dijkstra]], [[Matrizes]] · **Projeto:** [[Estruturas de Dados do Zero]]
