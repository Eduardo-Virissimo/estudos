---
tipo: nota
importancia: media
tempo: 1h05
revisao: 15 min
pre-requisitos:
  - "[[Arrays]]"
  - "[[Pilhas]]"
proximo: "[[Deque]]"
relacionados:
  - "[[BFS (Busca em Largura)]]"
  - "[[Heap (Estrutura de Dados)]]"
  - "[[Listas Ligadas]]"
  - "[[Complexidade Amortizada]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Filas

> [!abstract] Por que isso importa
> Numa promoção, a loja recebe mil pedidos por minuto, mas só consegue emitir nota fiscal de dez por segundo. O que segura o sistema de pé é uma fila. Ela também é o motor da busca em largura, que cai em entrevista. E no JavaScript existe uma armadilha: o jeito óbvio de fazer fila com array fica lento justamente quando o volume cresce.

**Ao final, você consegue:**
- explicar por que `push` com `shift` vira O(n²) numa fila grande e medir isso;
- escrever uma `Fila<T>` com enfileirar e desenfileirar em O(1);
- reconhecer quando um problema pede fila (ordem de chegada, BFS, produtor e consumidor).

## Primeiro a chegar, primeiro a sair

Fila de padaria: quem chegou primeiro é atendido primeiro, quem chega agora vai pro fim, e ninguém fura. A regra se chama **FIFO** (*first in, first out*), o espelho da [[Pilhas|pilha]], que é LIFO (o último a entrar sai primeiro).

Com um array, a fila parece pronta: `push` põe no fim, `shift` tira do começo.

```ts
const pedidos: string[] = [];
pedidos.push("pedido 1");
pedidos.push("pedido 2");
pedidos.push("pedido 3");

pedidos.shift(); // "pedido 1": o primeiro que chegou
```

Funciona, e com algumas dezenas de itens está ótimo. O problema é o que a nota de [[Arrays]] mostrou: tirar do **começo** obriga a puxar todo mundo uma casa pra trás. Cada `shift` é O(n), e esvaziar uma fila de n itens custa O(n²).

> [!warning] Erro comum
> Achar que "com poucos itens funcionou, então está bom". Medindo no Node 24: esvaziar 100 mil itens com `shift` levou cerca de 0,4 segundo; com 300 mil (três vezes mais), cerca de 10 segundos, umas 25 vezes mais. É o O(n²) aparecendo. O dia em que o volume cresce em produção é o dia em que o processamento trava.

## A fila com um índice de início

O conserto é simples: **não tire nada do array**. Guarde um índice que diz onde a fila começa e ande com ele.

```ts
export class Fila<T> {
  private itens: (T | undefined)[] = [];
  private inicio = 0;

  enfileirar(item: T): void {
    this.itens.push(item);
  }

  desenfileirar(): T | undefined {
    if (this.vazia()) return undefined;
    const item = this.itens[this.inicio];
    this.itens[this.inicio] = undefined; // solta a referência pro coletor de lixo
    this.inicio++;
    // quando mais da metade do array já foi consumida, joga essa parte fora
    if (this.inicio > 1000 && this.inicio * 2 > this.itens.length) {
      this.itens = this.itens.slice(this.inicio);
      this.inicio = 0;
    }
    return item;
  }

  frente(): T | undefined {
    return this.vazia() ? undefined : this.itens[this.inicio];
  }

  get tamanho(): number {
    return this.itens.length - this.inicio;
  }

  vazia(): boolean {
    return this.tamanho === 0;
  }
}
```

Desenfileirar agora é ler uma posição e somar 1: O(1). O `if` do meio separa a versão de exercício da versão de verdade. Sem ele, a parte já atendida fica no array pra sempre, ocupando memória. Com ele, a cópia (O(n)) só acontece quando metade é lixo, então é rara e o custo médio continua O(1). É o mesmo raciocínio do array que dobra de tamanho, a [[Complexidade Amortizada]].

O outro jeito clássico é uma [[Listas Ligadas|lista ligada]] com cabeça e cauda: enfileira na cauda, desenfileira na cabeça, tudo O(1) sem truque. É mais elegante, mas cada item vira um objeto, o que costuma ser um pouco mais lento.

## A fila que deixa o sistema respirar

Filas aparecem tanto em sistemas porque **desacoplam** quem produz trabalho de quem faz o trabalho. Voltando à promoção: sem fila, os pedidos se perdem ou o sistema cai. Com fila, eles esperam a vez.

```ts
const fila = new Fila<Pedido>();

// quem produz: chega a qualquer hora, em qualquer quantidade
function receberPedido(p: Pedido) {
  fila.enfileirar(p);
}

// quem consome: no próprio ritmo, um de cada vez
async function trabalhador() {
  while (true) {
    const p = fila.desenfileirar();
    if (p) await emitirNota(p);
    else await new Promise((r) => setTimeout(r, 100)); // fila vazia: espera 100 ms
  }
}
```

No mundo real essa fila não fica na memória do programa (se ele reiniciar, perde tudo), e sim num serviço feito pra isso, como Redis ou RabbitMQ. A ideia, porém, é exatamente esta.

A fila também tem uma propriedade importante pra algoritmos: ela processa as coisas **na ordem em que foram descobertas**. É isso que faz a [[BFS (Busca em Largura)]] explorar um grafo nível por nível e achar o caminho com menos passos. A BFS é, no fundo, uma fila e um laço.

## Variações que você vai encontrar

A **fila de duas pontas**, que deixa entrar e sair pelos dois lados, é o [[Deque]]. A **fila de prioridade**, em que sai primeiro quem é mais urgente e não quem chegou antes (o pronto-socorro), é feita com um [[Heap (Estrutura de Dados)|heap]].

E uma terceira cai em entrevista: a **fila com duas pilhas**. Você empilha tudo numa pilha de entrada. Quando precisa tirar e a pilha de saída está vazia, despeja a entrada inteira na saída: a ordem se inverte e vira FIFO. Cada item é movido uma vez só, então o custo médio é O(1).

## Resumo

- Fila é FIFO, e `array.shift()` é O(n): esvaziar uma fila grande com `shift` fica O(n²).
- Fila eficiente: array com índice de início (limpando de vez em quando) ou lista ligada com cabeça e cauda.
- Filas desacoplam quem produz de quem consome e deixam o sistema aguentar picos.
- BFS usa fila; prioridade usa heap; duas pontas é deque.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (35 min).** No [[Estruturas de Dados do Zero]], coloque a `Fila<T>` desta nota em `src/fila.ts` e crie `benchmark.ts` na raiz: enfileire n números e desenfileire todos, uma vez com a sua `Fila` e outra com `push`/`shift` num array puro, medindo cada um com `performance.now()`. Rode com n = 100 mil e n = 300 mil (`npx tsx benchmark.ts`) e anote os quatro tempos no README.

> [!todo] Pronto quando
> - o benchmark imprime uma tabela com n, o tempo da `Fila` e o tempo do `shift`;
> - de 100 mil pra 300 mil, o tempo da `Fila` cresce perto de 3 vezes e o do `shift` cresce bem mais que isso;
> - um teste em `testes/fila.test.ts` cobre desenfileirar de uma fila vazia e enfileirar de novo depois de esvaziar.

> [!tip]- Dica
> Escreva uma função `medir(nome, fn)` que guarda `performance.now()` antes e depois de chamar `fn` e devolve os milissegundos. Assim cada cenário vira uma linha.

> [!success]- Solução
> ```ts
> // benchmark.ts — rode com: npx tsx benchmark.ts
> import { Fila } from "./src/fila.js";
>
> function medir(fn: () => void): number {
>   const inicio = performance.now();
>   fn();
>   return Math.round(performance.now() - inicio);
> }
>
> const linhas = [];
> for (const n of [100_000, 300_000]) {
>   const comFila = medir(() => {
>     const f = new Fila<number>();
>     for (let i = 0; i < n; i++) f.enfileirar(i);
>     while (!f.vazia()) f.desenfileirar();
>   });
>   const comShift = medir(() => {
>     const a: number[] = [];
>     for (let i = 0; i < n; i++) a.push(i);
>     while (a.length) a.shift(); // cada shift move todo o resto
>   });
>   linhas.push({ n, "Fila (ms)": comFila, "shift (ms)": comShift });
> }
> console.table(linhas);
> ```
> A `Fila` faz um trabalho constante por item, então triplicar n triplica o tempo (ou menos, de tão rápido). O `shift` move todos os restantes a cada chamada: triplicar n multiplica o trabalho por cerca de 9, e na prática pode ser até pior. O erro mais comum é medir com poucos itens (mil, dez mil): aí os dois parecem iguais e o benchmark não prova nada.

## Me teste

> [!question]- Qual a diferença entre fila e pilha?
> A fila é FIFO: o primeiro a entrar sai primeiro, como na padaria. A pilha é LIFO: o último a entrar sai primeiro, como pratos empilhados.

> [!question]- Como funciona a fila com índice de início, e por que ela precisa de limpeza?
> Ela nunca remove do array, só avança o índice `inicio`. Sem limpeza, a parte já consumida ocuparia memória pra sempre; por isso, quando mais da metade é lixo, copia-se só o trecho ativo.

> [!question]- Por que sistemas põem uma fila entre quem recebe e quem processa o trabalho?
> Pra desacoplar os ritmos: um pico de entrada espera na fila em vez de derrubar o sistema ou se perder, e o consumidor processa no próprio ritmo.

> [!question]+ Qual estrutura faz a BFS explorar um grafo nível por nível?
> - a) Uma fila
> - b) Uma pilha
> - c) Um heap
> - d) Um Set
>
> > [!check]- Resposta
> > **a)** A fila processa os nós na ordem em que foram descobertos: primeiro todos os vizinhos do início, depois os vizinhos deles. Com uma pilha, você teria uma DFS. O Set até aparece na BFS, mas pra marcar visitados, não pra definir a ordem.

## Conexões

**Antes:** [[Arrays]], [[Pilhas]] · **Depois:** [[Deque]] · **Relacionados:** [[BFS (Busca em Largura)]], [[Heap (Estrutura de Dados)]], [[Listas Ligadas]], [[Complexidade Amortizada]] · **Projeto:** [[Estruturas de Dados do Zero]]
