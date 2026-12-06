---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[BFS (Busca em Largura)]]"
  - "[[Heap (Estrutura de Dados)]]"
proximo: "[[Bellman-Ford e Floyd-Warshall]]"
relacionados:
  - "[[Grafos]]"
  - "[[Greedy]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Dijkstra

> [!abstract] Por que isso importa
> Todo app de entrega calcula a rota mais rápida do restaurante até a sua casa, e todo GPS faz a mesma conta. A [[BFS (Busca em Largura)|BFS]] acha o caminho com menos trechos, mas aqui cada trecho tem um custo diferente, em minutos ou quilômetros. No dia a dia de web você quase nunca vai escrever um Dijkstra, mas reconhecer "isso é menor caminho com pesos" numa entrevista ou numa discussão de arquitetura evita reinventar a roda.

**Ao final, você consegue:**
- simular o Dijkstra à mão num grafo pequeno, fechando o vértice mais próximo a cada passo;
- escrever a versão simples em TypeScript e reconstruir a rota com o mapa de pais;
- explicar por que pesos negativos quebram o algoritmo.

## Sempre feche o mais próximo

Da sua casa (A) até a faculdade (B) existe a estrada direta, de 4 km, e um desvio por D, com 2 + 1 km. A BFS escolheria a direta, porque tem menos trechos. O Dijkstra escolhe o desvio, porque soma menos.

```text
        4
   A ───────── B
   │ \         │
 1 │   \ 2     │ 1
   │     \     │
   C ───── D ──┘
       5
```

No começo, você sabe que A está a 0 e o resto está a "infinito". Agora repita:

1. Pegue o vértice **ainda não fechado** com a menor distância conhecida e **feche**: essa distância é definitiva.
2. Pra cada vizinho dele, veja se passar por ele dá um caminho mais curto. Se der, atualize. Isso se chama **relaxar** a aresta.

```text
fecha A (0):   B = 4,  C = 1,  D = 2
fecha C (1):   D via C = 1 + 5 = 6, mas já tinha 2: não muda
fecha D (2):   B via D = 2 + 1 = 3, melhor que 4: B = 3
fecha B (3):   fim
```

O B começou com 4 e caiu pra 3. Por isso só se fecha quem é o **menor dos abertos**: qualquer outro caminho até ele passaria por um vértice aberto, que já está mais longe, e somar pesos não negativos só aumenta. Essa escolha gulosa, sempre o melhor do momento, é a ideia do [[Greedy]].

> [!warning] Erro comum
> Usar Dijkstra com **peso negativo** (um trecho que devolve tempo, um desconto). O argumento acima deixa de valer: um caminho longo pode "descontar" e ficar mais barato que um vértice já fechado, que nunca é revisto. O algoritmo não dá erro, só devolve a distância errada. Pra isso existe o [[Bellman-Ford e Floyd-Warshall|Bellman-Ford]].

## O código, com a rota

A versão mais simples procura o menor aberto com um laço. Fica O(V²), ótimo pra grafos de até algumas centenas de vértices:

```ts
type GrafoPeso = Map<string, { para: string; peso: number }[]>;

function dijkstra(g: GrafoPeso, origem: string) {
  const dist = new Map<string, number>([[origem, 0]]);
  const pai = new Map<string, string>();
  const fechados = new Set<string>();

  while (true) {
    let v: string | null = null;                 // 1. o aberto mais próximo
    for (const [vertice, d] of dist)
      if (!fechados.has(vertice) && (v === null || d < dist.get(v)!)) v = vertice;
    if (v === null) break;                       // nenhum aberto alcançável: acabou
    fechados.add(v);

    for (const { para, peso } of g.get(v) ?? []) {   // 2. relaxar
      const nova = dist.get(v)! + peso;
      if (nova < (dist.get(para) ?? Infinity)) {
        dist.set(para, nova);
        pai.set(para, v);                        // de onde vim, pra montar a rota
      }
    }
  }
  return { dist, pai };
}
```

Quem nunca foi alcançado nem entra no `dist`, então "infinito" é só a ausência da chave. A rota sai do `pai` igual à da BFS: volte do destino até a origem e inverta.

```ts
const mapa: GrafoPeso = new Map();
function estrada(a: string, b: string, km: number) {  // mão dupla: aresta nos dois sentidos
  mapa.set(a, [...(mapa.get(a) ?? []), { para: b, peso: km }]);
  mapa.set(b, [...(mapa.get(b) ?? []), { para: a, peso: km }]);
}
estrada("A", "B", 4); estrada("A", "C", 1); estrada("A", "D", 2);
estrada("B", "D", 1); estrada("C", "D", 5);

const { dist, pai } = dijkstra(mapa, "A");
dist.get("B"); // 3
pai.get("B");  // "D": a rota é A -> D -> B
```

> [!info]- Aprofundamento: a versão com heap
> Em grafos grandes, o laço que procura o menor aberto vira o gargalo. A versão de mercado usa um min-heap ([[Heap (Estrutura de Dados)]]): cada vez que uma distância melhora, insere `[distância, vértice]`; ao extrair, se o vértice já está fechado, é uma entrada velha e você pula (`if (fechados.has(v)) continue;`). O custo cai pra O((V + E) log V). O JavaScript não tem heap pronto, então você usa o seu ou uma biblioteca. E o A\* dos jogos e mapas é um Dijkstra que prioriza os vértices na direção do destino.

## Resumo

- Dijkstra acha o caminho de menor **custo total** quando os pesos não são negativos; a BFS só conta trechos.
- A cada passo, feche o aberto mais próximo: a distância dele é definitiva.
- Relaxar: se `dist[v] + peso < dist[vizinho]`, atualize a distância e guarde o pai.
- Peso negativo dá resposta errada sem aviso: use Bellman-Ford.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/dijkstra/`.

**Desafio (30 min).** Uma mensagem sai do servidor `sp` e é repassada pela rede da empresa. Cada ligação é de mão única e tem uma latência em ms. Em `praticas/dijkstra/rede.ts`, use o `dijkstra` da nota pra responder: quanto tempo até **todos** os servidores receberem? Se algum nunca recebe, devolva `-1`.

```ts
const ligacoes: [string, string, number][] = [
  ["sp", "rj", 30], ["sp", "bh", 50], ["rj", "bh", 10],
  ["bh", "poa", 40], ["rj", "poa", 90],
];
const servidores = ["sp", "rj", "bh", "poa"];
```

> [!todo] Pronto quando
> - com os dados acima, a resposta é `80` (o `poa` recebe por `sp -> rj -> bh -> poa`);
> - incluindo `"rec"` em `servidores` sem nenhuma ligação até ele, a resposta vira `-1`.

> [!tip]- Dica
> O tempo até todos receberem é a **maior** das menores distâncias. E se o `dist` tem menos chaves do que servidores, alguém ficou de fora.

> [!success]- Solução
> ```ts
> // rede.ts (cole a função dijkstra da nota no topo)
> const g: GrafoPeso = new Map();
> for (const [de, para, ms] of ligacoes) {
>   g.set(de, [...(g.get(de) ?? []), { para, peso: ms }]); // mão única
> }
>
> const { dist } = dijkstra(g, "sp");
> const todosRecebem = servidores.every((s) => dist.has(s));
> console.log(todosRecebem ? Math.max(...dist.values()) : -1); // 80
> ```
> Funciona porque cada servidor recebe pelo caminho mais rápido, e a rede só termina quando o último recebe. O erro comum é somar todas as distâncias: as mensagens viajam em paralelo, então vale a maior, não a soma.

No [[Estruturas de Dados do Zero]], o `grafo.ts` pode ganhar `dijkstra` e uma `rota(de, para)` com caminho e custo.

## Me teste

> [!question]- Por que a BFS não serve pra rotas com pesos?
> Porque a BFS minimiza o número de arestas, não a soma dos pesos. Um caminho com mais trechos curtos pode ser mais barato que um com poucos trechos longos.

> [!question]- O que significa "relaxar" uma aresta?
> Conferir se chegar ao vizinho passando pelo vértice atual é mais barato do que a melhor distância conhecida até ele. Se for, atualizar a distância e o pai.

> [!question]- Por que a distância do menor aberto já é definitiva?
> Porque qualquer outro caminho até ele passaria por algum vértice aberto, que já está a uma distância maior ou igual. Com pesos não negativos, somar mais trechos não pode deixar esse caminho mais barato.

> [!question]+ Em que situação o Dijkstra pode dar uma resposta errada?
> - a) Quando o grafo tem ciclos
> - b) Quando o grafo é dirigido
> - c) Quando há mais de um caminho com o mesmo custo
> - d) Quando há arestas com peso negativo
>
> > [!check]- Resposta
> > **d)** Com peso negativo, um caminho pode ficar mais barato depois que um vértice já foi fechado, e o Dijkstra nunca o revisita. Ciclos, grafos dirigidos e empates não atrapalham.

## Conexões

**Antes:** [[BFS (Busca em Largura)]], [[Heap (Estrutura de Dados)]] · **Depois:** [[Bellman-Ford e Floyd-Warshall]] · **Relacionados:** [[Grafos]], [[Greedy]] · **Projeto:** [[Estruturas de Dados do Zero]]
