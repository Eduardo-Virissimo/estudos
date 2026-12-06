---
tipo: nota
importancia: media
tempo: 1h10
revisao: 15 min
pre-requisitos:
  - "[[Árvore Binária]]"
  - "[[Filas]]"
proximo: "[[Trie]]"
relacionados:
  - "[[Dijkstra]]"
  - "[[Heap Sort]]"
  - "[[Árvore Binária de Busca (BST)]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Heap (Estrutura de Dados)

> [!abstract] Por que isso importa
> "Dado um array com 10 milhões de vendas, devolva as 10 maiores" é pergunta clássica de entrevista, e a resposta esperada não é ordenar tudo. É um heap. Ele também está por trás de agendadores de tarefas, de filas de jobs com prioridade e do [[Dijkstra]], que calcula rotas. E o JavaScript não tem um pronto: quando você precisa, escreve o seu.

**Ao final, você consegue:**
- explicar a regra do heap e por que o menor (ou maior) está sempre no topo;
- inserir e extrair num heap guardado em array, em O(log n);
- resolver "os K maiores" com um min-heap de tamanho K, em O(n log k).

## Só o topo importa

No pronto-socorro, ninguém é atendido por ordem de chegada: quem chega infartando passa na frente de todo mundo. A cada paciente novo, a pergunta é a mesma: **quem é o mais urgente agora?**

Uma [[Filas|fila]] comum não serve, porque respeita a ordem de chegada. Um array ordenado serve, mas cada paciente novo precisa ser encaixado no lugar certo, empurrando os outros: O(n). O que o pronto-socorro precisa é de uma **fila de prioridade**: inserir qualquer coisa e tirar sempre a mais urgente, as duas rápidas. A estrutura que faz isso é o **heap**.

Um **min-heap** é uma [[Árvore Binária|árvore binária]] com uma regra: **todo pai é menor ou igual aos filhos**. (O max-heap é o contrário.) Consequência: o menor de todos está sempre na raiz.

```text
          1
        /   \
       3     2
      / \   /
     7   4 5
```

Repare no que a regra **não** diz. Ela não diz que a esquerda é menor que a direita: o 3 está à esquerda e o 2 à direita. E o 7 e o 4 não têm relação nenhuma com o 5. O heap é só "meio ordenado", e é justamente por isso que ele é barato de manter.

A segunda regra é de forma: o heap é uma árvore **completa**, preenchida andar por andar, da esquerda pra direita, sem buracos. Isso garante altura log n e permite o truque da próxima seção.

> [!warning] Erro comum
> Confundir heap com [[Árvore Binária de Busca (BST)|árvore de busca]] e esperar que percorrer a árvore dê os valores em ordem. Não dá: a travessia em-ordem do heap acima sai `7, 3, 4, 1, 5, 2`. Pra tirar tudo em ordem, você extrai o topo repetidamente, e isso é o [[Heap Sort]].

## A árvore que mora num array

Como a árvore é completa, dá pra guardá-la num array, andar por andar, e achar pai e filhos com contas:

```text
índice:  0  1  2  3  4  5
valor:  [1, 3, 2, 7, 4, 5]

filhos do nó i:  2i + 1  e  2i + 2
pai do nó i:     Math.floor((i - 1) / 2)
```

O índice 1 (valor 3) tem filhos nos índices 3 e 4 (valores 7 e 4). O pai do índice 5 (valor 5) é o índice 2 (valor 2). Confira no desenho. Nenhum ponteiro, nenhum objeto por nó: um array e três contas.

## Inserir sobe, extrair desce

Pra **inserir**, você põe o valor no fim do array (o próximo lugar livre da árvore completa) e deixa ele **subir**: enquanto for menor que o pai, troca com o pai.

Pra **extrair** o menor, você não pode simplesmente apagar a raiz, porque abriria um buraco no topo. Então tira o **último** elemento, coloca no lugar da raiz e deixa ele **descer**: enquanto for maior que algum filho, troca com o **menor** dos filhos.

```ts
export class MinHeap {
  private a: number[] = [];

  get tamanho(): number { return this.a.length; }
  topo(): number | undefined { return this.a[0]; }

  private trocar(i: number, j: number): void {
    [this.a[i], this.a[j]] = [this.a[j]!, this.a[i]!];
  }

  inserir(x: number): void {
    this.a.push(x);
    let i = this.a.length - 1;
    while (i > 0) {
      const pai = Math.floor((i - 1) / 2);
      if (this.a[pai]! <= this.a[i]!) break; // pai já é menor: chegou
      this.trocar(pai, i);
      i = pai;
    }
  }

  extrair(): number | undefined {
    if (this.a.length === 0) return undefined;
    const menor = this.a[0];
    const ultimo = this.a.pop()!;
    if (this.a.length > 0) {
      this.a[0] = ultimo; // o último tapa o buraco do topo...
      let i = 0;
      while (true) {     // ...e desce até o lugar certo
        const esq = 2 * i + 1;
        const dir = 2 * i + 2;
        let alvo = i;
        if (esq < this.a.length && this.a[esq]! < this.a[alvo]!) alvo = esq;
        if (dir < this.a.length && this.a[dir]! < this.a[alvo]!) alvo = dir;
        if (alvo === i) break; // menor que os dois filhos: chegou
        this.trocar(i, alvo);
        i = alvo;
      }
    }
    return menor;
  }
}
```

Cada operação anda no máximo a altura da árvore, uma troca por andar: **O(log n)**. Com um milhão de itens, são umas 20 trocas.

> [!warning] Erro comum
> Na descida, trocar com qualquer filho que seja menor, em vez do **menor** dos dois. Se o pai 9 tem filhos 3 e 2 e você troca com o 3, o 3 vira pai do 2, e a regra quebra. Por isso o código compara os dois filhos antes de escolher o `alvo`.

| Operação | Heap | Array ordenado | Array comum |
|---|---|---|---|
| Ver o menor | O(1) | O(1) | O(n) |
| Inserir | O(log n) | O(n) | O(1) |
| Tirar o menor | O(log n) | O(1) | O(n) |

No array ordenado, tirar o menor só é O(1) se ele estiver guardado do maior pro menor e você usar `pop`. Mesmo assim, inserir continua O(n). O heap é o único bom nas duas operações que a fila de prioridade precisa.

## Os K maiores com um heap de mínimo

Com prioridades de verdade, o heap guarda objetos e compara um campo. Basta trocar `number` por um tipo genérico e receber uma função de comparação, como o `sort` faz: `(a, b) => a.urgencia - b.urgencia`.

E aí vem a família de problemas mais famosa: **os K maiores**. Você tem 10 milhões de vendas e quer as 10 maiores. Ordenar tudo custa O(n log n). Com um min-heap de tamanho 10: percorra as vendas, insira cada uma e, se o heap passou de 10, extraia o topo. No fim sobram exatamente as 10 maiores, em O(n log k). Com k = 10, isso é quase O(n).

Parece estranho usar um heap de **mínimo** pra achar os **maiores**. Pense assim: o topo é sempre o "pior dos melhores", o primeiro a ser expulso quando chega alguém melhor.

## Resumo

- No min-heap, todo pai é menor ou igual aos filhos: o menor está sempre no topo, em O(1).
- Ele é só meio ordenado: não é árvore de busca, e percorrer não dá a ordem.
- Mora num array: filhos em `2i+1` e `2i+2`, pai em `floor((i-1)/2)`.
- Inserir sobe, extrair desce trocando com o **menor** filho; os dois são O(log n).
- Fila de prioridade e "os K maiores" (min-heap de tamanho K) são os usos clássicos.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (40 min).** No [[Estruturas de Dados do Zero]], transforme o `MinHeap` num `Heap<T>` genérico em `src/heap.ts`, que recebe a função de comparação no construtor (negativa quando o primeiro argumento deve sair antes). Depois escreva duas coisas: um teste que insere mil números aleatórios e extrai todos, conferindo que saem em ordem crescente; e uma função `kEsimoMaior(nums, k)` com o truque do min-heap de tamanho K (é o problema *Kth Largest Element in an Array* do LeetCode).

> [!todo] Pronto quando
> - o teste dos mil números passa com `npx tsx --test "testes/**/*.test.ts"`;
> - `kEsimoMaior([3, 2, 1, 5, 6, 4], 2)` devolve `5`;
> - com `new Heap<Paciente>((a, b) => b.urgencia - a.urgencia)`, os pacientes saem do mais urgente pro menos.

> [!tip]- Dica
> Troque todas as comparações `x < y` do `MinHeap` por `this.comparar(x, y) < 0`. O resto do código não muda.

> [!success]- Solução
> ```ts
> // src/heap.ts
> export class Heap<T> {
>   private a: T[] = [];
>   private comparar: (x: T, y: T) => number;
>
>   constructor(comparar: (x: T, y: T) => number) {
>     this.comparar = comparar; // negativo: x sai antes de y
>   }
>
>   get tamanho(): number { return this.a.length; }
>   topo(): T | undefined { return this.a[0]; }
>
>   private antes(i: number, j: number): boolean {
>     return this.comparar(this.a[i]!, this.a[j]!) < 0;
>   }
>
>   private trocar(i: number, j: number): void {
>     [this.a[i], this.a[j]] = [this.a[j]!, this.a[i]!];
>   }
>
>   inserir(x: T): void {
>     this.a.push(x);
>     let i = this.a.length - 1;
>     while (i > 0) {
>       const pai = Math.floor((i - 1) / 2);
>       if (!this.antes(i, pai)) break;
>       this.trocar(pai, i);
>       i = pai;
>     }
>   }
>
>   extrair(): T | undefined {
>     if (this.a.length === 0) return undefined;
>     const topo = this.a[0];
>     const ultimo = this.a.pop()!;
>     if (this.a.length > 0) {
>       this.a[0] = ultimo;
>       let i = 0;
>       while (true) {
>         const esq = 2 * i + 1;
>         const dir = 2 * i + 2;
>         let alvo = i;
>         if (esq < this.a.length && this.antes(esq, alvo)) alvo = esq;
>         if (dir < this.a.length && this.antes(dir, alvo)) alvo = dir;
>         if (alvo === i) break;
>         this.trocar(i, alvo);
>         i = alvo;
>       }
>     }
>     return topo;
>   }
> }
>
> export function kEsimoMaior(nums: number[], k: number): number | undefined {
>   const h = new Heap<number>((x, y) => x - y); // min-heap: o topo é o menor dos K
>   for (const n of nums) {
>     h.inserir(n);
>     if (h.tamanho > k) h.extrair(); // expulsa o pior dos melhores
>   }
>   return h.topo();
> }
> ```
> ```ts
> // testes/heap.test.ts
> import { test } from "node:test";
> import assert from "node:assert/strict";
> import { Heap, kEsimoMaior } from "../src/heap.js";
>
> test("extrai mil números em ordem crescente", () => {
>   const h = new Heap<number>((x, y) => x - y);
>   const nums = Array.from({ length: 1000 }, () => Math.floor(Math.random() * 10_000));
>   for (const n of nums) h.inserir(n);
>   const saida: number[] = [];
>   while (h.tamanho > 0) saida.push(h.extrair()!);
>   assert.deepEqual(saida, [...nums].sort((x, y) => x - y));
> });
>
> test("k-ésimo maior", () => {
>   assert.equal(kEsimoMaior([3, 2, 1, 5, 6, 4], 2), 5);
> });
> ```
> O teste compara com `sort((x, y) => x - y)` e não com `sort()` puro, porque o `sort` sem função ordena números como texto (`10` viria antes de `9`). O erro mais comum na classe é inverter o sinal do comparador e montar, sem querer, um max-heap.

## Me teste

> [!question]- Qual é a regra de um min-heap, e o que ela garante?
> Todo pai é menor ou igual aos filhos. Isso garante que o menor elemento está sempre na raiz, acessível em O(1).

> [!question]- Num heap guardado em array, onde ficam o pai e os filhos do índice i?
> Filhos em `2i + 1` e `2i + 2`; pai em `Math.floor((i - 1) / 2)`.

> [!question]- Como funciona extrair o topo?
> Guarda a raiz, coloca o último elemento no lugar dela e faz ele descer, trocando com o menor dos filhos, até não ser maior que nenhum deles. Custa O(log n).

> [!question]+ Pra achar os K maiores de uma lista enorme, qual estrutura e por quê?
> - a) Um max-heap com todos os itens, porque o maior fica no topo
> - b) Um min-heap de tamanho K, porque o topo é o menor dos K melhores e é o primeiro a sair
> - c) Um array ordenado de tamanho K, porque inserir é O(1)
> - d) Uma fila, porque mantém a ordem de chegada
>
> > [!check]- Resposta
> > **b)** Cada item novo entra e, se o heap passou de K, o topo (o pior dos melhores) sai. Custa O(n log k). A a) funciona, mas guarda os n itens e custa mais memória; a c) erra o custo, porque inserir num array ordenado é O(k).

> [!question]+ Um min-heap guarda `[1, 3, 2, 7, 4, 5]`. O que a travessia em-ordem da árvore devolve?
> - a) `[1, 2, 3, 4, 5, 7]`, ordenado
> - b) `[7, 4, 5, 3, 2, 1]`, decrescente
> - c) Uma ordem que não é crescente: o heap só garante que o topo é o menor
> - d) Dá erro, heap não pode ser percorrido
>
> > [!check]- Resposta
> > **c)** A em-ordem dá `[7, 3, 4, 1, 5, 2]`. Quem marca a a) está confundindo heap com árvore de busca. Pra tirar tudo em ordem, é preciso extrair o topo repetidamente.

## Consulta rápida

| Conta ou operação | Fórmula ou custo |
|---|---|
| Filho esquerdo / direito | `2 * i + 1` / `2 * i + 2` |
| Pai | `Math.floor((i - 1) / 2)` |
| Ver topo | O(1) |
| Inserir (sobe) / extrair (desce) | O(log n) |

## Conexões

**Antes:** [[Árvore Binária]], [[Filas]] · **Depois:** [[Trie]] · **Relacionados:** [[Dijkstra]], [[Heap Sort]], [[Árvore Binária de Busca (BST)]] · **Projeto:** [[Estruturas de Dados do Zero]]
