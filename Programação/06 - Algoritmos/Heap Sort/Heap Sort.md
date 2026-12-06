---
tipo: nota
importancia: baixa
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Heap (Estrutura de Dados)]]"
  - "[[Merge Sort]]"
proximo: "[[Ordenações sem Comparação (Counting, Radix)]]"
relacionados:
  - "[[Quick Sort]]"
  - "[[Ordenações Simples (Bubble, Selection, Insertion)]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Heap Sort

> [!abstract] Por que isso importa
> Você quase nunca vai escrever um heap sort no trabalho. Mas numa entrevista, quando perguntam "qual ordenação é O(n log n) no pior caso e não usa memória extra?", ele é a resposta. E entender como ele funciona fecha o assunto de [[Heap (Estrutura de Dados)|heap]]: é a prova de que o heap cabe dentro de um array comum.

**Ao final, você consegue:**
- explicar as duas fases do heap sort: montar o max-heap e extrair o maior repetidamente;
- implementar a operação de descer um elemento num max-heap guardado em array;
- comparar heap sort, merge sort e quick sort em pior caso, memória e estabilidade.

## A ideia: um selection sort com a estrutura certa

Se você fez o desafio do heap, já ordenou com ele: inseriu números num min-heap e extraiu um por um, e eles saíram em ordem. Funciona, mas usa um heap separado, com memória extra do tamanho da lista.

O **heap sort** faz o mesmo truque **dentro do próprio array**. Ele transforma o array num **max-heap** (o maior no topo, em `a[0]`), troca o topo com o último elemento (o maior foi pro fim, no lugar certo), conserta o heap no que sobrou e repete. O array vai ficando ordenado da direita pra esquerda.

É a mesma ideia do selection sort, de [[Ordenações Simples (Bubble, Selection, Insertion)]]: escolher o maior e mandar pro fim. A diferença é que o heap acha o maior em O(log n), e não em O(n).

## A peça: descer um elemento

Num heap guardado em array, os filhos do índice `i` estão em `2i + 1` e `2i + 2`. Tudo no heap sort usa uma operação só: um elemento **desce**, trocando com o maior dos filhos, até ficar maior que os dois. Ela recebe até onde o heap vai, porque o fim do array vai sendo ocupado pelos já ordenados.

```ts
function descer(a: number[], i: number, tamanho: number): void {
  while (true) {
    const esq = 2 * i + 1;
    const dir = 2 * i + 2;
    let maior = i;
    if (esq < tamanho && a[esq] > a[maior]) maior = esq;
    if (dir < tamanho && a[dir] > a[maior]) maior = dir;
    if (maior === i) return;            // já é maior que os filhos: parou
    [a[i], a[maior]] = [a[maior], a[i]];
    i = maior;                          // continua descendo de onde chegou
  }
}

function heapSort(a: number[]): number[] {
  const n = a.length;
  // fase 1: monta o max-heap, do último pai até a raiz
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) descer(a, i, n);
  // fase 2: o maior vai pro fim e o heap encolhe
  for (let fim = n - 1; fim > 0; fim--) {
    [a[0], a[fim]] = [a[fim], a[0]];
    descer(a, 0, fim);
  }
  return a;
}
```

Na fase 1, as folhas (a metade final do array) já são heaps de um elemento, por isso o laço começa no último pai. Na fase 2, cada volta tira o maior e encolhe o heap em um:

```text
[5, 2, 4, 6, 1, 3]
fase 1 →  [6, 5, 4, 2, 1, 3]        max-heap: 6 no topo
troca  →  [3, 5, 4, 2, 1 | 6]       o 6 foi pro lugar dele
desce  →  [5, 3, 4, 2, 1 | 6]
troca  →  [1, 3, 4, 2 | 5, 6]
  ...
          [1, 2, 3, 4, 5, 6]
```

A barra separa o heap, que encolhe à esquerda, da parte ordenada, que cresce à direita.

> [!warning] Erro comum
> Chamar `descer(a, 0, n)` na fase 2 em vez de `descer(a, 0, fim)`. O elemento desce pra dentro da parte já ordenada e bagunça o fim do array. O tamanho do heap tem que encolher a cada volta.

## Onde ele ganha e onde perde

A fase 2 faz n descidas de O(log n): **O(n log n)**. A fase 1 parece custar o mesmo, mas é **O(n)**: a maioria dos nós está perto das folhas e desce pouquíssimo, e só a raiz desce log n andares. Somando tudo, são menos de n trocas. Vale saber, porque "montar um heap a partir de um array é linear" aparece em entrevista.

| | Merge | Quick | Heap |
|---|---|---|---|
| Pior caso | O(n log n) | O(n²) | O(n log n) |
| Memória extra | O(n) | O(log n) | O(1) |
| Estável | sim | não | não |
| Na prática | rápido | o mais rápido | mais lento |

Ele é o único que junta **pior caso garantido** com **memória O(1)**. Então por que é o mais lento? Porque `2i + 1` pula pra posições distantes da memória a cada nível, e o processador não consegue antecipar o próximo acesso. E não é estável: a troca do topo com o fim joga elementos de um lado pro outro sem respeitar a ordem dos iguais.

Onde ele aparece de verdade é como **plano B**: o *introsort*, usado no `std::sort` do C++ nas implementações mais comuns, começa com quick sort e troca pro heap sort se a recursão ficar funda demais.

## Resumo

- Heap sort: monte um max-heap no próprio array e, repetidamente, troque o topo com o fim e desça.
- Montar o heap de baixo pra cima é O(n); as n extrações custam O(n log n).
- É o único rápido que junta O(n log n) garantido com O(1) de memória extra.
- Não é estável e, na prática, é mais lento que o quick e o merge sort.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/ordenacao/`.

**Desafio (25 min).** Em `praticas/ordenacao/heap.ts`, escreva o `heapSort` da nota sem olhar e prove que ele funciona: compare com `toSorted` em 200 arrays aleatórios, incluindo os casos de borda (vazio, um item, todos iguais, negativos). Depois confira a afirmação da nota: conte as trocas da fase 1 com 100 mil números. Rode com `npx tsx heap.ts`.

> [!todo] Pronto quando
> - os 200 arrays e os casos de borda saem iguais ao `toSorted((a, b) => a - b)`;
> - com 100 mil números, a fase 1 faz menos de 100 mil trocas;
> - você explica, sem olhar, por que o laço da fase 1 começa em `Math.floor(n / 2) - 1`.

> [!tip]- Dica
> Pra contar, ponha um contador de trocas fora das funções, zere antes da fase 1 e leia logo depois dela. Os casos de borda pegam o erro de laço: um array vazio não pode quebrar.

> [!success]- Solução
> ```ts
> // heap.ts — rode com: npx tsx heap.ts
> import assert from "node:assert/strict";
>
> let trocas = 0;
>
> function descer(a: number[], i: number, tamanho: number): void {
>   while (true) {
>     const esq = 2 * i + 1;
>     const dir = 2 * i + 2;
>     let maior = i;
>     if (esq < tamanho && a[esq] > a[maior]) maior = esq;
>     if (dir < tamanho && a[dir] > a[maior]) maior = dir;
>     if (maior === i) return;
>     [a[i], a[maior]] = [a[maior], a[i]];
>     trocas++;
>     i = maior;
>   }
> }
>
> function montarHeap(a: number[]): void {
>   // a partir de n/2 só tem folha, que já é um heap
>   for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) descer(a, i, a.length);
> }
>
> function heapSort(a: number[]): number[] {
>   montarHeap(a);
>   for (let fim = a.length - 1; fim > 0; fim--) {
>     [a[0], a[fim]] = [a[fim], a[0]];
>     descer(a, 0, fim);
>   }
>   return a;
> }
>
> const crescente = (a: number, b: number) => a - b;
> const bordas: number[][] = [[], [7], [3, 3, 3, 3], [-5, 2, -1, 0, -5]];
> const aleatorios = Array.from({ length: 200 }, () =>
>   Array.from({ length: Math.floor(Math.random() * 50) }, () => Math.floor(Math.random() * 200) - 100));
> for (const arr of [...bordas, ...aleatorios]) {
>   assert.deepEqual(heapSort([...arr]), arr.toSorted(crescente));
> }
>
> const grande = Array.from({ length: 100_000 }, () => Math.random());
> trocas = 0;
> montarHeap(grande);
> console.log(`fase 1: ${trocas} trocas para 100000 itens`);
> assert.ok(trocas < 100_000);
> console.log("tudo certo");
> ```
> A fase 1 começa em `Math.floor(n / 2) - 1` porque esse é o último índice com pelo menos um filho; dali pra frente só há folhas. O erro mais comum é usar `descer(a, 0, a.length)` na fase 2, o que desfaz a parte já ordenada.

## Me teste

> [!question]- Quais são as duas fases do heap sort?
> Primeiro, transformar o array num max-heap. Depois, repetidamente, trocar o topo (o maior) com o último elemento do heap, encolher o heap em um e descer o novo topo.

> [!question]- Por que montar o heap de baixo pra cima é O(n), e não O(n log n)?
> Porque a maioria dos nós está perto das folhas e desce muito pouco; só os poucos nós do topo descem muitos andares. A soma total fica linear.

> [!question]- Se o heap sort tem as melhores garantias, por que costuma ser mais lento na prática?
> Porque o acesso aos filhos (`2i + 1`, `2i + 2`) salta pra posições distantes da memória, o que atrapalha o cache do processador.

> [!question]+ Qual ordenação é O(n log n) no pior caso **e** usa O(1) de memória extra?
> - a) Merge sort
> - b) Quick sort
> - c) Insertion sort
> - d) Heap sort
>
> > [!check]- Resposta
> > **d)** O merge sort tem pior caso O(n log n), mas usa O(n) de memória, e é a confusão mais comum. O quick sort ordena quase no lugar, mas tem pior caso O(n²). O insertion sort usa O(1), mas é O(n²).

## Conexões

**Antes:** [[Heap (Estrutura de Dados)]], [[Merge Sort]] · **Depois:** [[Ordenações sem Comparação (Counting, Radix)]] · **Relacionados:** [[Quick Sort]], [[Ordenações Simples (Bubble, Selection, Insertion)]]
