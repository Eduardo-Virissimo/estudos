---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Merge Sort]]"
  - "[[Recursão]]"
proximo: "[[Heap Sort]]"
relacionados:
  - "[[Divide and Conquer]]"
  - "[[Big O]]"
  - "[[Ordenações Simples (Bubble, Selection, Insertion)]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Quick Sort

> [!abstract] Por que isso importa
> "Qual o pior caso do quick sort e quando ele acontece?" é pergunta clássica de entrevista, e a resposta surpreende: com dados **já ordenados**. O quick sort é o algoritmo de ordenação mais rápido na prática na maioria dos casos, e entender a partição dele te dá de brinde um truque pra achar o k-ésimo menor sem ordenar tudo. Você não vai escrevê-lo no trabalho, mas vai saber por que o `sort` da sua linguagem é como é.

**Ao final, você consegue:**
- particionar um array em torno de um pivô e dizer onde o pivô termina;
- explicar por que um array já ordenado vira O(n²) com o pivô fixo, e corrigir isso sorteando o pivô;
- comparar quick sort e merge sort em tempo, memória e estabilidade.

## Particionar: o trabalho de verdade

Uma turma precisa fazer fila por altura. A professora escolhe um aluno, o Caio, e diz: "quem é mais baixo que o Caio vai pra esquerda, quem é mais alto vai pra direita". Em um minuto a turma está dividida, e o Caio já está **no lugar exato** da fila final. Depois ela repete o truque em cada grupo.

Esse é o **quick sort**. O aluno escolhido é o **pivô**, e mandar cada um pro seu lado é **particionar**. Como o [[Merge Sort]], é dividir e conquistar ([[Divide and Conquer]]), mas ao contrário: o merge sort divide sem pensar e trabalha na hora de juntar; o quick sort trabalha na hora de dividir e não precisa juntar nada.

O jeito mais fácil de particionar é o de Lomuto, que usa o **último** elemento como pivô:

```ts
function particionar(a: number[], ini: number, fim: number): number {
  const pivo = a[fim];
  let fronteira = ini;                  // tudo antes da fronteira é menor que o pivô
  for (let i = ini; i < fim; i++) {
    if (a[i] < pivo) {
      [a[i], a[fronteira]] = [a[fronteira], a[i]]; // traz o menor pra área dos menores
      fronteira++;
    }
  }
  [a[fronteira], a[fim]] = [a[fim], a[fronteira]]; // o pivô vai pro lugar definitivo
  return fronteira;                     // a posição final do pivô
}
```

A `fronteira` separa "já sei que é menor" do resto. No fim, o pivô é trocado pra fronteira e nunca mais sai dali:

```text
pivô = 3       [5, 2, 4, 6, 1, 3]
i=0: 5 >= 3    [5, 2, 4, 6, 1, 3]   fronteira=0
i=1: 2 < 3     [2, 5, 4, 6, 1, 3]   fronteira=1
i=4: 1 < 3     [2, 1, 4, 6, 5, 3]   fronteira=2
fim: pivô      [2, 1, 3, 6, 5, 4]   o 3 está no lugar definitivo
```

## O resto é recursão

Com a partição pronta, o quick sort é: particione, depois ordene a esquerda e a direita do pivô.

```ts
function quickSort(a: number[], ini = 0, fim = a.length - 1): number[] {
  if (ini >= fim) return a;             // trecho de 0 ou 1 item: pronto
  const p = particionar(a, ini, fim);
  quickSort(a, ini, p - 1);             // os menores
  quickSort(a, p + 1, fim);             // os maiores (o pivô já ficou)
  return a;
}
```

Tudo acontece **dentro do mesmo array**, só trocando posições: nada de `slice`, nada de array novo. Por isso ele usa quase nenhuma memória extra, só a pilha da recursão, O(log n) em média.

> [!warning] Erro comum
> Chamar `quickSort(a, ini, p)` em vez de `p - 1`. O pivô entra de novo no trecho, a partição pode devolver a mesma posição pra sempre e o programa termina com `RangeError: Maximum call stack size exceeded`. O pivô já está no lugar: deixe-o de fora das duas chamadas.

## Quando o pivô é ruim

O quick sort é rápido quando o pivô divide o trecho **mais ou menos ao meio**: são log n níveis com O(n) de trabalho cada, **O(n log n)**.

E se o pivô for sempre o **maior** do trecho? A partição não divide nada: sobra um lado com n − 1 itens e o outro vazio. Depois n − 2, e assim por diante. São n níveis em vez de log n, e o total vira n + (n − 1) + ... = **O(n²)**, tão ruim quanto o bubble sort.

Quando isso acontece com o pivô no último elemento? Quando o array **já está ordenado**: o último é sempre o maior. O caso que parece o mais fácil é o pior do quick sort ingênuo. E dados ordenados ou quase ordenados são comuns: uma lista que veio do banco com `ORDER BY`, um log em ordem de data.

A cura é escolher o pivô de um jeito que não dependa da ordem dos dados. O mais simples é **sortear**:

```ts
// antes de particionar: troca um elemento aleatório pro fim, e ele vira o pivô
const r = ini + Math.floor(Math.random() * (fim - ini + 1));
[a[r], a[fim]] = [a[fim], a[r]];
```

Com pivô aleatório, o pior caso ainda existe em teoria, mas a chance de acontecer é desprezível pra qualquer entrada. Outra opção clássica é a **mediana de três**: olhar o primeiro, o do meio e o último, e usar o do meio dos três.

> [!info]- Aprofundamento: muitos valores repetidos
> Um array de um milhão de zeros e uns também derruba o Lomuto: os iguais ao pivô vão todos pro mesmo lado e volta o O(n²). As implementações de biblioteca usam uma partição em três partes (menores, iguais, maiores) pra resolver isso.

## Quick sort contra merge sort

| | Quick Sort | Merge Sort |
|---|---|---|
| Tempo médio | O(n log n), em geral o mais rápido na prática | O(n log n) |
| Pior caso | O(n²), raro com pivô aleatório | O(n log n), sempre |
| Memória extra | O(log n), ordena no lugar | O(n) |
| Estável | não | sim |

Se os dois são O(n log n), por que o quick costuma ganhar? Porque mexe no array no lugar, sem criar arrays novos, e acessa posições vizinhas da memória, o que o processador adora. O [[Big O]] diz como o custo cresce, não as constantes.

E o `sort` do JavaScript usa qual? Nenhum dos dois puro. O V8 (Chrome e Node) usa o **TimSort**, um híbrido de merge sort com insertion sort, escolhido por ser estável e muito rápido em dados parcialmente ordenados. O quick sort vive em outros lugares, como o *introsort* (quick sort que troca de estratégia quando a recursão fica funda demais), usado nas implementações mais comuns do `std::sort` do C++.

> [!info]- Aprofundamento: quickselect, o k-ésimo menor em O(n)
> A partição sozinha acha o k-ésimo menor sem ordenar tudo. Você particiona e olha onde o pivô caiu: se é a posição k, achou; se k está à esquerda, desce só pra esquerda; senão, só pra direita. Como cada passo descarta um lado inteiro, a média é O(n). É o *quickselect*.

## Resumo

- Quick sort: escolha um pivô, particione (menores à esquerda, maiores à direita) e ordene cada lado.
- Depois de particionar, o pivô está no lugar definitivo; não existe etapa de juntar.
- Pivô que divide ao meio: O(n log n). Pivô sempre no extremo: O(n²).
- Com o último elemento como pivô, array já ordenado é o pior caso: sorteie o pivô.
- Ordena no lugar (pouca memória) e não é estável; o `sort` do JavaScript usa TimSort.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/quicksort/`.

**Desafio (35 min).** Seu time vai ordenar relatórios que chegam do banco quase sempre já ordenados por data, e alguém sugeriu um quick sort "simples". Prove com números por que o pivô importa. Em `praticas/quicksort/medir.ts`, escreva o quick sort da nota com um contador de comparações e uma opção de pivô fixo (o último) ou aleatório. Rode as duas versões num array de 5 mil números **já ordenado** e num **embaralhado**, e mostre o resultado com `console.table`.

> [!todo] Pronto quando
> - o pivô fixo no array ordenado passa de 12 milhões de comparações;
> - o pivô aleatório no mesmo array fica abaixo de 150 mil;
> - no array embaralhado, as duas versões ficam na mesma faixa;
> - os arrays saem ordenados (confira comparando com `toSorted((x, y) => x - y)`).

> [!tip]- Dica
> Uma variável `comparacoes` fora das funções, zerada antes de cada medição, e um `comparacoes++` dentro do `for` da partição. Ordene sempre uma cópia (`[...dados]`), senão a segunda medição recebe o array já ordenado pela primeira.

> [!success]- Solução
> ```ts
> // medir.ts — rode com: npx tsx medir.ts
> let comparacoes = 0;
>
> function particionar(a: number[], ini: number, fim: number, aleatorio: boolean): number {
>   if (aleatorio) {
>     const r = ini + Math.floor(Math.random() * (fim - ini + 1));
>     [a[r], a[fim]] = [a[fim], a[r]];       // o sorteado vira o pivô
>   }
>   const pivo = a[fim];
>   let fronteira = ini;
>   for (let i = ini; i < fim; i++) {
>     comparacoes++;
>     if (a[i] < pivo) {
>       [a[i], a[fronteira]] = [a[fronteira], a[i]];
>       fronteira++;
>     }
>   }
>   [a[fronteira], a[fim]] = [a[fim], a[fronteira]];
>   return fronteira;
> }
>
> function quickSort(a: number[], aleatorio: boolean, ini = 0, fim = a.length - 1): void {
>   if (ini >= fim) return;
>   const p = particionar(a, ini, fim, aleatorio);
>   quickSort(a, aleatorio, ini, p - 1);
>   quickSort(a, aleatorio, p + 1, fim);
> }
>
> function medir(dados: number[], aleatorio: boolean): number {
>   comparacoes = 0;
>   const copia = [...dados];                 // não estraga a entrada da próxima medição
>   quickSort(copia, aleatorio);
>   const esperado = dados.toSorted((x, y) => x - y); // ordena uma vez só, fora do every
>   if (!copia.every((v, i) => v === esperado[i])) throw new Error("saiu fora de ordem");
>   return comparacoes;
> }
>
> const ordenado = Array.from({ length: 5000 }, (_, i) => i);
> const embaralhado = Array.from({ length: 5000 }, () => Math.floor(Math.random() * 1_000_000));
>
> console.table([
>   { entrada: "ordenado", fixo: medir(ordenado, false), aleatorio: medir(ordenado, true) },
>   { entrada: "embaralhado", fixo: medir(embaralhado, false), aleatorio: medir(embaralhado, true) },
> ]);
> ```
> No ordenado com pivô fixo, cada partição tira um elemento só: 4999 + 4998 + ... = 12.497.500 comparações. Com pivô sorteado, as partições ficam equilibradas e o total cai pra algumas dezenas de milhares. O erro mais comum é medir sem copiar o array: a segunda medição recebe dados já ordenados e o resultado engana.

No [[Estruturas de Dados do Zero]], leve o quick sort com pivô aleatório pra `src/ordenacoes.ts`, ao lado das outras ordenações, com um teste que compara a saída com `toSorted`.

## Me teste

> [!question]- O que a partição do quick sort faz, e onde o pivô termina?
> Reorganiza o trecho pra que os menores que o pivô fiquem à esquerda e os maiores à direita. O pivô termina na sua posição final, a mesma que ele teria no array ordenado.

> [!question]- Por que o quick sort não precisa de uma etapa de juntar, como o merge sort?
> Porque, depois da partição, tudo à esquerda já é menor que tudo à direita. Ordenando cada lado no próprio lugar, o array inteiro fica ordenado.

> [!question]- Se quick e merge sort são O(n log n), por que o quick costuma ser mais rápido?
> Porque ordena no próprio array, sem criar arrays novos, e acessa memória vizinha, o que deixa as constantes menores. O Big O não mostra essas constantes.

> [!question]+ Quick sort com o último elemento como pivô, num array de 10 mil números já ordenado. O que acontece?
> - a) É o melhor caso: O(n), porque já está ordenado
> - b) É o caso médio: O(n log n)
> - c) É o pior caso: O(n²), porque o pivô é sempre o maior e as partições ficam desequilibradas
> - d) Dá erro, porque não há o que trocar
>
> > [!check]- Resposta
> > **c)** Com o array ordenado, o último é sempre o maior do trecho: cada partição tira só um elemento, e são n níveis em vez de log n. A a) confunde com o insertion sort, esse sim O(n) em array ordenado.

> [!question]+ Qual destas afirmações sobre o quick sort é verdadeira?
> - a) Ele não é estável: dois itens iguais podem trocar de ordem
> - b) Ele precisa de O(n) de memória extra, como o merge sort
> - c) Com pivô aleatório, o pior caso O(n²) deixa de existir
> - d) É o algoritmo do `Array.prototype.sort` no V8
>
> > [!check]- Resposta
> > **a)** As trocas da partição saltam itens por cima de outros, então iguais podem mudar de ordem. A c) é a confusão mais comum: o pivô aleatório torna o pior caso **improvável**, não impossível. E o `sort` do V8 é TimSort.

## Consulta rápida

| Pivô | Risco |
|---|---|
| Último (ou primeiro) | O(n²) em dados ordenados ou invertidos |
| Aleatório | pior caso praticamente impossível |
| Mediana de três | bom e sem sorteio |
| Muitos repetidos | use partição em três partes |

- [MDN: Array.prototype.sort](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/sort): confirma que o `sort` do JavaScript é estável e mostra a função de comparação que você vai usar no dia a dia, em vez de escrever o seu.

## Conexões

**Antes:** [[Merge Sort]], [[Recursão]] · **Depois:** [[Heap Sort]] · **Relacionados:** [[Divide and Conquer]], [[Big O]], [[Ordenações Simples (Bubble, Selection, Insertion)]] · **Projeto:** [[Estruturas de Dados do Zero]]
