---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Arrays]]"
proximo: "[[Merge Sort]]"
relacionados:
  - "[[Big O]]"
  - "[[Quick Sort]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Ordenações Simples (Bubble, Selection, Insertion)

> [!abstract] Por que isso importa
> Um dia alguém do time ordena uma lista de preços com `precos.sort()` e o relatório sai com R$ 100 antes de R$ 9. O bug não está no algoritmo, está em não saber como o `sort` compara. Esta nota resolve isso primeiro e depois abre a caixa: as três ordenações didáticas mostram, com código que cabe na cabeça, o que O(n²) significa na prática, uma pergunta clássica de entrevista.

**Ao final, você consegue:**
- escrever a função de comparação do `sort` pra números, textos e dois critérios de desempate;
- explicar a diferença entre bubble, selection e insertion sort em uma frase cada;
- prever quanto uma ordenação O(n²) demora quando os dados crescem 10 vezes.

## O sort do JavaScript ordena como texto

Rode isto no `node`:

```js
[10, 9, 1, 100].sort(); // [1, 10, 100, 9]
```

Sem argumento, o `sort` converte tudo em **texto** e ordena como dicionário: "10" vem antes de "9" porque o caractere "1" vem antes do "9". Pra ordenar de verdade, você passa uma **função de comparação**, que recebe dois itens e devolve um número: negativo se `a` vem antes, positivo se `b` vem antes, zero se tanto faz.

```ts
nums.sort((a, b) => a - b);                       // crescente
nums.sort((a, b) => b - a);                       // decrescente
nomes.sort((a, b) => a.localeCompare(b, "pt-BR")); // texto com acento no lugar certo
// prioridade primeiro; empate, decide pelo prazo (datas ISO ordenam como texto)
tarefas.sort((a, b) => a.peso - b.peso || a.prazo.localeCompare(b.prazo));
```

O `||` só usa o segundo critério quando o primeiro dá zero. E o `sort` **altera o array original**; se não quiser isso, use `toSorted`, que devolve uma cópia.

> [!warning] Erro comum
> Devolver booleano: `sort((a, b) => a > b)`. `true` e `false` viram 1 e 0, e nunca sai negativo, então o resultado depende do motor e pode sair fora de ordem sem erro nenhum. Devolva sempre um número.

## Três jeitos de ordenar na mão

O exemplo que volta: uma mão de cartas, `[5, 2, 4, 6, 1, 3]`.

O **bubble sort** compara vizinhos e troca se estiverem fora de ordem. Cada passada empurra o maior até o fim, como uma bolha subindo. É o mais famoso e o pior dos três: existe pra ser ensinado.

O **selection sort** procura o menor de todos e põe na primeira posição, depois o menor do que sobrou na segunda, e assim por diante. Faz poucas trocas (no máximo n − 1), mas sempre olha tudo, mesmo com o array já ordenado.

O **insertion sort** é o que você faz com cartas na mão: pega uma por vez e encaixa entre as que já estão em ordem, empurrando as maiores pro lado.

```ts
function insertionSort(a: number[]): number[] {
  for (let i = 1; i < a.length; i++) {
    const carta = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > carta) {
      a[j + 1] = a[j]; // empurra a maior uma casa pra direita
      j--;
    }
    a[j + 1] = carta;  // encaixa no buraco que sobrou
  }
  return a;
}
```

```text
[5 | 2, 4, 6, 1, 3]   à esquerda da barra, já ordenado
[2, 5 | 4, 6, 1, 3]   o 2 entrou antes do 5
[2, 4, 5 | 6, 1, 3]   o 4 entrou entre o 2 e o 5
[2, 4, 5, 6 | 1, 3]   o 6 já estava no lugar
[1, 2, 4, 5, 6 | 3]   o 1 empurrou todo mundo
[1, 2, 3, 4, 5, 6]
```

Se o array já está **quase ordenado**, cada carta anda só um pouquinho e o insertion fica perto de O(n). Por isso ele não é só didático: o `sort` do V8 (o motor do Node e do Chrome) usa o TimSort, que ordena pedaços pequenos com insertion sort.

## O que O(n²) significa na prática

Os três têm dois laços aninhados e, no pior caso, fazem umas n²/2 comparações. Isso é **O(n²)** (a notação de [[Big O]]):

| n | comparações (n²/2) | tempo aproximado |
|---|---|---|
| 1.000 | 500 mil | instantâneo |
| 100.000 | 5 bilhões | segundos |
| 1.000.000 | 500 bilhões | horas |

Dez vezes mais dados, **cem vezes** mais tempo. O [[Merge Sort]] e o [[Quick Sort]] fazem umas n log n comparações: com 1 milhão de itens, uns 20 milhões. É a diferença entre horas e uma fração de segundo.

Falta um conceito: uma ordenação é **estável** quando itens empatados mantêm a ordem em que estavam. Bubble e insertion são estáveis; selection não é, porque a troca de longe pode pular um igual. O `sort` do JavaScript é estável desde o ES2019, então dá pra ordenar por prazo e depois por prioridade sem perder a ordem dos prazos.

| | Bubble | Selection | Insertion |
|---|---|---|---|
| Pior caso | O(n²) | O(n²) | O(n²) |
| Já ordenado | O(n), se parar quando uma passada não troca nada | O(n²) | O(n) |
| Estável | sim | não | sim |
| Memória extra | O(1) | O(1) | O(1) |

## Resumo

- `sort()` sem argumento ordena como texto; pra números, `sort((a, b) => a - b)`.
- A comparação devolve negativo (a antes), positivo (b antes) ou zero; `||` encadeia critérios.
- Bubble troca vizinhos, selection escolhe o menor, insertion encaixa cada carta no lugar.
- Os três são O(n²): 10 vezes mais dados, 100 vezes mais tempo.
- Insertion brilha em dados quase ordenados; estável mantém a ordem dos empates.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/ordenacao/`.

**Desafio (25 min).** No [[Gerenciador de Tarefas no Terminal]], o `list` precisa mostrar as tarefas de prioridade alta primeiro e, dentro da mesma prioridade, o prazo mais próximo. Em `praticas/ordenacao/simples.ts`, escreva um `insertionSort` genérico que recebe a função de comparação, como o `sort` de verdade (`insertionSort(lista, (a, b) => a - b)`), e use-o pra ordenar uma lista de tarefas `{ titulo, prioridade: "alta" | "media" | "baixa", prazo: "2026-12-05" }`. Rode com `npx tsx simples.ts`.

> [!todo] Pronto quando
> - em 100 arrays aleatórios de números, o resultado é igual ao de `toSorted((a, b) => a - b)` (conferido com `assert.deepEqual`);
> - as tarefas saem alta, media, baixa e, no empate, pelo prazo;
> - duas tarefas com mesma prioridade e mesmo prazo mantêm a ordem original.

> [!tip]- Dica
> Prioridade em texto não ordena direito (`"alta" < "baixa" < "media"`). Converta pra número com um objeto de pesos e compare os pesos. Pra estabilidade, só empurre a carta quando a anterior for **estritamente** maior.

> [!success]- Solução
> ```ts
> // simples.ts — rode com: npx tsx simples.ts
> import assert from "node:assert/strict";
>
> type Comparar<T> = (a: T, b: T) => number;
>
> function insertionSort<T>(a: T[], cmp: Comparar<T>): T[] {
>   for (let i = 1; i < a.length; i++) {
>     const carta = a[i];
>     let j = i - 1;
>     while (j >= 0 && cmp(a[j], carta) > 0) { // > 0, e não >= 0: empate não anda (estável)
>       a[j + 1] = a[j];
>       j--;
>     }
>     a[j + 1] = carta;
>   }
>   return a;
> }
>
> // 1. Confere contra o sort de verdade
> for (let t = 0; t < 100; t++) {
>   const nums = Array.from({ length: 50 }, () => Math.floor(Math.random() * 100));
>   assert.deepEqual(insertionSort([...nums], (a, b) => a - b), nums.toSorted((a, b) => a - b));
> }
>
> // 2. Tarefas: prioridade, e prazo no empate
> type Tarefa = { titulo: string; prioridade: "alta" | "media" | "baixa"; prazo: string };
> const peso = { alta: 0, media: 1, baixa: 2 };
> const tarefas: Tarefa[] = [
>   { titulo: "Revisar PR", prioridade: "media", prazo: "2026-12-05" },
>   { titulo: "Corrigir login", prioridade: "alta", prazo: "2026-12-03" },
>   { titulo: "Atualizar README", prioridade: "baixa", prazo: "2026-12-01" },
>   { titulo: "Deploy", prioridade: "alta", prazo: "2026-12-01" },
>   { titulo: "Escrever testes", prioridade: "media", prazo: "2026-12-05" },
> ];
> insertionSort(tarefas, (a, b) => peso[a.prioridade] - peso[b.prioridade] || a.prazo.localeCompare(b.prazo));
> assert.deepEqual(tarefas.map((t) => t.titulo),
>   ["Deploy", "Corrigir login", "Revisar PR", "Escrever testes", "Atualizar README"]);
> console.log("tudo certo");
> ```
> "Revisar PR" continua antes de "Escrever testes" porque as duas empatam em tudo e o `> 0` não troca empates. O erro mais comum é usar `>= 0`: a ordem continua certa, mas os empates se invertem e a ordenação deixa de ser estável.

## Me teste

> [!question]- Por que `[10, 9, 1].sort()` dá `[1, 10, 9]`?
> Porque, sem função de comparação, o `sort` converte os itens em texto e compara como dicionário: "10" vem antes de "9" porque "1" vem antes de "9".

> [!question]- Como ordenar por idade e, no empate, por nome?
> `pessoas.sort((a, b) => a.idade - b.idade || a.nome.localeCompare(b.nome))`. O `||` só avalia o segundo critério quando o primeiro dá zero.

> [!question]- Por que o insertion sort é rápido em arrays quase ordenados?
> Porque cada item novo só anda poucas posições até o seu lugar; o laço de dentro quase não roda, e o total fica perto de O(n).

> [!question]- O que é uma ordenação estável?
> Uma que mantém a ordem original entre itens empatados. Importa quando você ordena por um critério e quer preservar uma ordem anterior dentro dos empates.

> [!question]+ Uma ordenação O(n²) leva 1 segundo pra 10 mil itens. Mais ou menos quanto leva pra 100 mil?
> - a) 10 segundos
> - b) 2 segundos
> - c) 1.000 segundos
> - d) 100 segundos
>
> > [!check]- Resposta
> > **d)** Em O(n²), multiplicar n por 10 multiplica o tempo por 10² = 100. A a) seria o comportamento de um algoritmo O(n), e é o chute mais comum.

## Consulta rápida

| Quero | Código |
|---|---|
| Números crescente | `nums.sort((a, b) => a - b)` |
| Números decrescente | `nums.sort((a, b) => b - a)` |
| Texto em português | `nomes.sort((a, b) => a.localeCompare(b, "pt-BR"))` |
| Dois critérios | `(a, b) => a.x - b.x \|\| a.y - b.y` |
| Sem alterar o original | `lista.toSorted((a, b) => a - b)` |

- [MDN: Array.prototype.sort](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/sort): explica a ordenação como texto, a função de comparação e a garantia de estabilidade.

## Conexões

**Antes:** [[Arrays]] · **Depois:** [[Merge Sort]] · **Relacionados:** [[Big O]], [[Quick Sort]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
