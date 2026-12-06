---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Árvore Binária]]"
proximo: "[[Grafos]]"
relacionados:
  - "[[Árvore Geradora Mínima (Kruskal e Prim)]]"
  - "[[BFS (Busca em Largura)]]"
  - "[[Árvore Binária de Busca (BST)]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Union-Find (Disjoint Set)

> [!abstract] Por que isso importa
> Numa rede social, as amizades chegam uma de cada vez, milhões delas, e a cada uma alguém pergunta: "a Ana e o Caio estão ligados por alguma corrente de amigos?". Rodar uma busca no grafo inteiro a cada pergunta é lento demais. O Union-Find responde isso em tempo praticamente constante, com quinze linhas de código. É aprofundamento (pode ficar pra depois da primeira vaga), mas resolve uma família de exercícios de entrevista com elegância.

**Ao final, você consegue:**
- implementar `encontrar` e `unir` com os dois truques que deixam tudo quase O(1);
- contar quantos grupos isolados existem depois de uma série de ligações;
- detectar se uma ligação nova fecha um ciclo.

## Cada grupo tem um representante

O **Union-Find** (ou conjuntos disjuntos) faz só duas coisas: **unir** dois grupos e **descobrir** a que grupo alguém pertence. A ideia: cada grupo elege um **representante**, e duas pessoas estão no mesmo grupo se, e só se, têm o mesmo representante.

Pra organizar, cada pessoa aponta pra um "pai". Seguindo os pais, você chega no representante, que aponta pra si mesmo:

```text
ana  -> ana     (representante)
bia  -> ana
caio -> bia     (caio -> bia -> ana: o representante é ana)
duda -> duda    (outro grupo)
edu  -> duda
```

Isso forma uma floresta: uma árvore por grupo, guardada num simples array de pais. Numerando as pessoas de 0 a n-1:

```ts
class UnionFind {
  private pai: number[];
  private tamanho: number[];
  grupos: number;

  constructor(n: number) {
    this.pai = Array.from({ length: n }, (_, i) => i); // cada um começa sozinho
    this.tamanho = Array(n).fill(1);
    this.grupos = n;
  }

  encontrar(x: number): number {
    if (this.pai[x] !== x) {
      this.pai[x] = this.encontrar(this.pai[x]); // compressão de caminho
    }
    return this.pai[x];
  }

  unir(a: number, b: number): boolean {
    let ra = this.encontrar(a);
    let rb = this.encontrar(b);
    if (ra === rb) return false;                         // já estavam juntos
    if (this.tamanho[ra] < this.tamanho[rb]) [ra, rb] = [rb, ra];
    this.pai[rb] = ra;                                   // o grupo menor entra no maior
    this.tamanho[ra] += this.tamanho[rb];
    this.grupos--;
    return true;
  }
}
```

`encontrar` sobe pelos pais até o representante. `unir` acha os dois representantes e pendura um embaixo do outro. E "estão no mesmo grupo?" é só `encontrar(a) === encontrar(b)`.

## Os dois truques que deixam tudo instantâneo

Sem cuidado, as árvores podem virar correntes longas (o mesmo problema da [[Árvore Binária de Busca (BST)|BST]] que degenera), e `encontrar` vira O(n). Dois truques, os dois já no código acima, evitam isso.

**União por tamanho.** Ao unir, o grupo **menor** é pendurado no **maior**. Assim, menos gente fica um nível mais longe do representante, e as árvores ficam baixas.

**Compressão de caminho.** A linha `this.pai[x] = this.encontrar(this.pai[x])` faz, enquanto sobe, **cada nó do caminho apontar direto pro representante**. Da próxima vez, é um passo só. É como perguntar o caminho pra três pessoas até achar uma sala e anotar o número dela pra nunca mais perguntar.

Com os dois juntos, cada operação custa O(α(n)), em que α é uma função que cresce tão devagar que, pra qualquer n que caiba num computador, vale no máximo 4. Na prática, **O(1)**.

> [!warning] Erro comum
> Comparar os pais diretos em vez dos representantes: `pai[a] === pai[b]`. No exemplo, `caio` aponta pra `bia` e `bia` aponta pra `ana`; os pais diretos diferem, mas os dois estão no mesmo grupo. Sempre compare `encontrar(a) === encontrar(b)`.

## Pra que serve, e o que não faz

**Contar grupos.** Comece com n grupos e chame `unir` pra cada ligação. O contador `grupos` diz quantas "ilhas" sobraram: grupos de amigos, redes de computadores isoladas.

**Detectar ciclo.** Se você vai ligar `a` e `b` e eles **já** têm o mesmo representante, essa ligação fecha um ciclo. É por isso que `unir` devolve `false` nesse caso.

**Kruskal.** Pra ligar todas as cidades com o menor custo de estrada, você pega as estradas da mais barata pra mais cara e aceita cada uma que **não** fecha ciclo. "Fecha ciclo?" é o Union-Find. A nota [[Árvore Geradora Mínima (Kruskal e Prim)]] faz isso inteiro.

E o que ele **não** faz: separar grupos (não existe "desunir") nem dizer o caminho entre duas pessoas, só se elas estão ligadas. Pra caminho, use [[BFS (Busca em Largura)]].

## Resumo

- Union-Find guarda grupos que só se juntam: `unir(a, b)` e `encontrar(x)`.
- Cada grupo é uma árvore; o representante é a raiz, e mesmo representante significa mesmo grupo.
- União por tamanho e compressão de caminho deixam cada operação praticamente O(1).
- Usos: contar grupos, detectar ciclo, algoritmo de Kruskal.
- Não separa grupos e não dá o caminho: só responde "estão ligados?".

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/union-find/`.

**Desafio (25 min).** Você cuida da rede de um escritório com 6 computadores (numerados de 0 a 5) e recebe a lista de cabos instalados: `[[0, 1], [1, 2], [3, 4], [2, 0]]`. Em `praticas/union-find/rede.ts`, use a classe da nota pra responder: quantas redes isoladas existem, quais cabos são redundantes (ligam dois computadores que já se falavam) e se os computadores 0 e 4 conseguem se comunicar. Rode com `npx tsx rede.ts`.

> [!todo] Pronto quando
> - o programa diz que há 3 redes isoladas ({0, 1, 2}, {3, 4} e {5});
> - o cabo `2-0` aparece como redundante, e nenhum outro;
> - a pergunta "0 e 4 se comunicam?" responde `false`.

> [!tip]- Dica
> Passe por cada cabo chamando `unir`. O valor que ele devolve já diz se o cabo era redundante. No fim, o contador `grupos` é a resposta da primeira pergunta.

> [!success]- Solução
> ```ts
> // rede.ts — rode com: npx tsx rede.ts
> class UnionFind {
>   private pai: number[];
>   private tamanho: number[];
>   grupos: number;
>
>   constructor(n: number) {
>     this.pai = Array.from({ length: n }, (_, i) => i);
>     this.tamanho = Array(n).fill(1);
>     this.grupos = n;
>   }
>
>   encontrar(x: number): number {
>     if (this.pai[x] !== x) this.pai[x] = this.encontrar(this.pai[x]);
>     return this.pai[x];
>   }
>
>   unir(a: number, b: number): boolean {
>     let ra = this.encontrar(a);
>     let rb = this.encontrar(b);
>     if (ra === rb) return false;
>     if (this.tamanho[ra] < this.tamanho[rb]) [ra, rb] = [rb, ra];
>     this.pai[rb] = ra;
>     this.tamanho[ra] += this.tamanho[rb];
>     this.grupos--;
>     return true;
>   }
>
>   conectados(a: number, b: number): boolean {
>     return this.encontrar(a) === this.encontrar(b);
>   }
> }
>
> const cabos: [number, number][] = [[0, 1], [1, 2], [3, 4], [2, 0]];
> const rede = new UnionFind(6);
>
> for (const [a, b] of cabos) {
>   if (!rede.unir(a, b)) console.log(`cabo ${a}-${b} é redundante: fecha um ciclo`);
> }
> console.log(`${rede.grupos} redes isoladas`);            // 3
> console.log("0 e 4 se comunicam?", rede.conectados(0, 4)); // false
> ```
> O computador 5 não aparece em nenhum cabo, mas conta como uma rede: é por isso que o contador começa em n e só diminui a cada união que deu certo. O erro mais comum é contar redes pelo número de cabos, esquecendo os computadores sozinhos.

## Me teste

> [!question]- Como saber se duas pessoas estão no mesmo grupo?
> Comparando os representantes: `encontrar(a) === encontrar(b)`. Comparar os pais diretos não basta, porque o caminho até o representante pode ter vários passos.

> [!question]- O que a compressão de caminho faz?
> Durante o `encontrar`, faz cada nó do caminho apontar direto pro representante, pra que as próximas buscas levem um passo só.

> [!question]- Como o Union-Find detecta um ciclo num grafo?
> Ao processar uma ligação (a, b), se a e b já têm o mesmo representante, eles já estavam conectados, então essa ligação fecha um ciclo.

> [!question]+ Na união por tamanho, qual grupo vira filho de qual?
> - a) Sempre o segundo argumento vira filho do primeiro
> - b) O maior é pendurado embaixo do menor
> - c) O menor é pendurado embaixo do maior
> - d) Os dois viram filhos de um representante novo
>
> > [!check]- Resposta
> > **c)** Pendurar o menor no maior faz menos nós ficarem um nível mais longe do representante, o que mantém as árvores baixas. A a) funciona, mas sem garantia: as árvores podem virar correntes, e `encontrar` vira O(n).

## Conexões

**Antes:** [[Árvore Binária]] · **Depois:** [[Grafos]] · **Relacionados:** [[Árvore Geradora Mínima (Kruskal e Prim)]], [[BFS (Busca em Largura)]], [[Árvore Binária de Busca (BST)]]
