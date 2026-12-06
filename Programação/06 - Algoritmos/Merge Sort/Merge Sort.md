---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Recursão]]"
  - "[[Ordenações Simples (Bubble, Selection, Insertion)]]"
proximo: "[[Quick Sort]]"
relacionados:
  - "[[Divide and Conquer]]"
  - "[[Two Pointers]]"
  - "[[Trade-offs Tempo x Espaço]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Merge Sort

> [!abstract] Por que isso importa
> "Implemente uma ordenação O(n log n)" é pergunta comum de entrevista, e o merge sort é a resposta que você consegue escrever sem decorar. A peça central dele, juntar duas listas ordenadas, aparece sozinha em problemas reais: mesclar dois feeds por data, juntar resultados paginados de duas APIs, ordenar um arquivo que não cabe na memória. Entendendo essa peça, você resolve todos eles.

**Ao final, você consegue:**
- escrever a função que intercala duas listas ordenadas em O(n), sem perder os itens que sobram;
- implementar o merge sort recursivo e desenhar a árvore de chamadas dele;
- explicar por que ele é O(n log n) em todos os casos, e o que ele cobra em memória.

## Juntar duas pilhas ordenadas

Uma professora tem 400 provas pra pôr em ordem alfabética. Ela divide a pilha entre monitores, que dividem de novo, até cada um ter uma prova só. Uma prova sozinha já está em ordem. Aí começa a volta: cada um **junta** duas pilhas ordenadas numa só, até a professora receber tudo pronto.

O passo esperto é o juntar. Com duas pilhas **já ordenadas**, você olha a prova do topo de cada uma, pega a que vem antes e repete. Nunca precisa reencaixar nada. Esse passo se chama **intercalar** (*merge*):

```ts
function intercalar(a: number[], b: number[]): number[] {
  const saida: number[] = [];
  let i = 0; // posição na lista a
  let j = 0; // posição na lista b
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) saida.push(a[i++]); // <= : no empate, a esquerda vai primeiro
    else saida.push(b[j++]);
  }
  // uma das duas acabou: o resto da outra já está em ordem
  while (i < a.length) saida.push(a[i++]);
  while (j < b.length) saida.push(b[j++]);
  return saida;
}

intercalar([2, 5, 8], [1, 3, 9, 10]); // [1, 2, 3, 5, 8, 9, 10]
```

São dois ponteiros, um em cada lista, comparando os da frente: o padrão de [[Two Pointers]]. Cada item é olhado uma vez só, então intercalar custa **O(n)**.

> [!warning] Erro comum
> Esquecer os dois `while` do fim. O laço principal para quando **uma** lista acaba, e o resto da outra nunca entra: `intercalar([1, 2], [3, 4, 5])` devolveria só `[1, 2]`. A ordem do que saiu continua certa, por isso o bug passa despercebido em testes com listas do mesmo tamanho.

E repare no `<=`. Quando os dois da frente empatam, ele pega o da esquerda, que veio antes na lista original. É isso que torna o merge sort **estável** (mantém a ordem dos empates, como visto em [[Ordenações Simples (Bubble, Selection, Insertion)]]).

## Dividir até não dar mais

Com o `intercalar` pronto, o merge sort inteiro cabe em quatro linhas. Ele é o exemplo clássico de [[Divide and Conquer]]: quebra o problema em pedaços menores do mesmo tipo, resolve cada um com [[Recursão]] e combina.

```ts
function mergeSort(lista: number[]): number[] {
  if (lista.length <= 1) return lista;              // caso base: já está em ordem
  const meio = Math.floor(lista.length / 2);
  const esquerda = mergeSort(lista.slice(0, meio)); // ordena cada metade
  const direita = mergeSort(lista.slice(meio));
  return intercalar(esquerda, direita);             // e junta
}
```

Leia em voz alta: "pra ordenar uma lista, ordene as duas metades e intercale". O caso base é a professora percebendo que uma prova sozinha já está em ordem. Veja a árvore de chamadas:

```text
             [5, 2, 4, 6, 1, 3]
              /              \
        [5, 2, 4]          [6, 1, 3]
         /     \            /     \
      [5]    [2, 4]      [6]    [1, 3]
             /   \              /   \
           [2]   [4]          [1]   [3]
     ───────────── volta intercalando ─────────────
      [5]    [2, 4]      [6]    [1, 3]
        [2, 4, 5]          [1, 3, 6]
              \              /
             [1, 2, 3, 4, 5, 6]
```

> [!warning] Erro comum
> Escrever o caso base como `lista.length === 0`. Uma lista de 1 item divide em `[]` e `[x]`, e o `[x]` divide de novo em `[]` e `[x]`, pra sempre. O resultado é `RangeError: Maximum call stack size exceeded`. O caso base precisa cobrir o 0 **e** o 1: `<= 1`.

## Por que é n log n, sempre

O desenho responde. Quantos **andares** tem a árvore? Cada andar divide ao meio, então de n até 1 são **log₂ n** andares (a mesma conta da [[Busca Binária]]). E quanto trabalho tem **cada andar**? Somando todas as intercalações de um andar, cada um dos n itens é copiado uma vez: O(n).

**log n andares × O(n) por andar = O(n log n).**

Com 1 milhão de itens, são uns 20 andares de 1 milhão de cópias: 20 milhões de passos, contra 500 bilhões das ordenações simples. E isso vale **em qualquer caso**: ordenado, invertido ou embaralhado, a divisão é sempre ao meio. Essa previsibilidade é a vantagem do merge sort sobre o [[Quick Sort]], que costuma ser mais rápido, mas tem um pior caso O(n²).

## O preço: memória extra

Os `slice` e as listas `saida` criam arrays novos o tempo todo. O merge sort usa **O(n) de memória extra**, enquanto as ordenações simples e o quick sort ordenam dentro do próprio array. Na maioria dos programas isso não importa; com dados enormes ou memória curta, importa (é o assunto de [[Trade-offs Tempo x Espaço]]).

Essa mesma característica faz o merge sort brilhar em **ordenação externa**: ordenar um arquivo de 100 GB com 8 GB de memória. Você corta o arquivo em pedaços que cabem na memória, ordena cada um e salva. Depois intercala todos, lendo um pouquinho de cada arquivo por vez. Bancos de dados fazem isso quando um `ORDER BY` não cabe na memória.

| | Merge Sort |
|---|---|
| Tempo (melhor, médio, pior) | O(n log n) |
| Memória extra | O(n) |
| Estável | sim |
| Bom pra | pior caso garantido, estabilidade, dados que não cabem na memória |

> [!info]- Aprofundamento: o `intercalar` sozinho resolve problemas
> Mesclar dois feeds já ordenados por data é um `intercalar` com comparação de datas. Contar quantos pares estão fora de ordem num array (as **inversões**) dá pra fazer durante o merge: toda vez que um item da direita passa na frente, ele passa na frente de todos os que sobraram na esquerda. A nota de [[Divide and Conquer]] usa isso no desafio.

## Resumo

- Merge sort: divida ao meio, ordene cada metade recursivamente e intercale.
- Intercalar duas listas ordenadas é O(n) com dois ponteiros; não esqueça o resto da lista que sobrou.
- São log n andares com O(n) de trabalho cada: O(n log n) em qualquer caso.
- Custa O(n) de memória extra e é estável graças ao `<=`.
- Brilha quando os dados não cabem na memória (ordenação externa).

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/ordenacao/`.

**Desafio (35 min).** Em `praticas/ordenacao/merge.ts`, escreva um `mergeSort<T>(lista, comparar)` genérico, que recebe a função de comparação como o `sort` de verdade e **não altera** a lista recebida. Conte quantas comparações ele faz e rode com 5 mil números em três situações: aleatórios, já ordenados e invertidos. Depois prove a estabilidade: ordene tarefas por prioridade e confira que as de mesma prioridade continuam na ordem de criação. Rode com `npx tsx merge.ts`.

> [!todo] Pronto quando
> - nos três casos, o resultado é igual ao de `toSorted` e a contagem fica abaixo de 62 mil (n log₂ n, com n = 5 mil);
> - a lista original continua igual depois de ordenar;
> - tarefas `A(2) B(1) C(2) D(1)` ordenadas por prioridade saem `B D A C`.

> [!tip]- Dica
> A função de comparação devolve um número; no `intercalar`, a esquerda vai primeiro quando `comparar(a[i], b[j]) <= 0`. Pra não alterar a original, repare que o merge sort com `slice` já devolve listas novas; o único cuidado é o caso base, que devolve a própria lista.

> [!success]- Solução
> ```ts
> // merge.ts — rode com: npx tsx merge.ts
> import assert from "node:assert/strict";
>
> type Comparar<T> = (a: T, b: T) => number;
> let comparacoes = 0;
>
> function intercalar<T>(a: T[], b: T[], cmp: Comparar<T>): T[] {
>   const saida: T[] = [];
>   let i = 0;
>   let j = 0;
>   while (i < a.length && j < b.length) {
>     comparacoes++;
>     if (cmp(a[i], b[j]) <= 0) saida.push(a[i++]); // empate: esquerda primeiro (estável)
>     else saida.push(b[j++]);
>   }
>   return saida.concat(a.slice(i), b.slice(j)); // o que sobrou já está em ordem
> }
>
> function mergeSort<T>(lista: T[], cmp: Comparar<T>): T[] {
>   if (lista.length <= 1) return [...lista]; // cópia: quem chamou nunca recebe a original
>   const meio = Math.floor(lista.length / 2);
>   return intercalar(mergeSort(lista.slice(0, meio), cmp), mergeSort(lista.slice(meio), cmp), cmp);
> }
>
> const crescente = (a: number, b: number) => a - b;
> const nums = Array.from({ length: 5000 }, () => Math.floor(Math.random() * 1_000_000));
> const casos: [string, number[]][] = [
>   ["aleatório", nums],
>   ["ordenado", nums.toSorted(crescente)],
>   ["invertido", nums.toSorted((a, b) => b - a)],
> ];
> for (const [nome, entrada] of casos) {
>   const copia = [...entrada];
>   comparacoes = 0;
>   const saida = mergeSort(entrada, crescente);
>   assert.deepEqual(saida, entrada.toSorted(crescente));
>   assert.deepEqual(entrada, copia); // a original não mudou
>   assert.ok(comparacoes < 62_000);
>   console.log(`${nome}: ${comparacoes} comparações`);
> }
>
> type Tarefa = { titulo: string; prioridade: number };
> const tarefas: Tarefa[] = [
>   { titulo: "A", prioridade: 2 }, { titulo: "B", prioridade: 1 },
>   { titulo: "C", prioridade: 2 }, { titulo: "D", prioridade: 1 },
> ];
> const ordenadas = mergeSort(tarefas, (a, b) => a.prioridade - b.prioridade);
> assert.deepEqual(ordenadas.map((t) => t.titulo), ["B", "D", "A", "C"]);
> console.log("tudo certo");
> ```
> Os ordenados e os invertidos fazem menos comparações que os aleatórios, porque uma das metades acaba cedo no `intercalar`. O erro mais comum é trocar o `<= 0` por `< 0`: a ordem dos números continua certa, mas as tarefas empatadas se invertem (`D B C A`) e a ordenação deixa de ser estável.

No [[Estruturas de Dados do Zero]], o `intercalar` resolve direto exercícios como *Merge Sorted Array* e *Merge Two Sorted Lists*, do LeetCode.

## Me teste

> [!question]- Quais são os três passos do merge sort?
> Dividir a lista ao meio, ordenar cada metade recursivamente e intercalar as duas metades ordenadas.

> [!question]- Por que intercalar duas listas ordenadas é O(n)?
> Porque basta comparar os itens da frente de cada lista e pegar o menor; cada item é olhado e copiado uma única vez.

> [!question]- Por que o merge sort é O(n log n) mesmo no pior caso?
> Porque a divisão é sempre ao meio, o que dá log n andares, e cada andar faz O(n) de trabalho somando as intercalações. Isso não depende da ordem dos dados.

> [!question]- Qual a principal desvantagem do merge sort, e em que situação ela vira vantagem?
> A memória extra O(n), porque ele monta listas novas em vez de ordenar no lugar. A mesma ideia de ordenar pedaços e intercalar permite ordenar arquivos que não cabem na memória.

> [!question]+ No `intercalar`, o que acontece se você esquecer os dois `while` do final?
> - a) Nada, a lista sai certa do mesmo jeito
> - b) O resultado sai fora de ordem
> - c) O laço vira infinito
> - d) Os itens que sobraram na outra lista somem do resultado
>
> > [!check]- Resposta
> > **d)** Quando uma lista acaba, os itens restantes da outra nunca são copiados: `intercalar([1, 2], [3, 4, 5])` devolveria `[1, 2]`. Quem marca b) pensa que a ordem quebra, mas o que saiu continua em ordem; o problema é o que ficou de fora.

> [!question]+ O que torna o merge sort estável?
> - a) Usar `<=` no `intercalar`, pegando o da esquerda no empate
> - b) Dividir sempre exatamente ao meio
> - c) Usar `slice` em vez de mexer no array original
> - d) O caso base `length <= 1`
>
> > [!check]- Resposta
> > **a)** No empate, o da esquerda veio antes na lista original, e pegá-lo primeiro preserva essa ordem. Com `<`, o da direita passaria na frente. A b) garante o O(n log n), não a estabilidade.

## Conexões

**Antes:** [[Recursão]], [[Ordenações Simples (Bubble, Selection, Insertion)]] · **Depois:** [[Quick Sort]] · **Relacionados:** [[Divide and Conquer]], [[Two Pointers]], [[Trade-offs Tempo x Espaço]] · **Projeto:** [[Estruturas de Dados do Zero]]
