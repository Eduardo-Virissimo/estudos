---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Recursão]]"
  - "[[Merge Sort]]"
proximo: "[[Backtracking]]"
relacionados:
  - "[[Busca Binária]]"
  - "[[Quick Sort]]"
  - "[[Programação Dinâmica]]"
  - "[[Big O]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Divide and Conquer

> [!abstract] Por que isso importa
> Numa entrevista, o problema raramente vem com o nome do algoritmo. Vem como "conte quantos pares estão fora de ordem" ou "calcule x elevado a n rápido". Quem reconhece a receita de dividir e conquistar transforma um O(n²) num O(n log n) na hora. E é a mesma ideia que deixa processar dados em paralelo: dividir o trabalho em pedaços independentes.

**Ao final, você consegue:**
- escrever um algoritmo de dividir e conquistar com os três passos: caso base, dividir, combinar;
- estimar o Big O de um algoritmo recursivo desenhando a árvore de chamadas;
- dizer quando a técnica ajuda, quando não ajuda e quando o problema pede programação dinâmica.

## A receita em três passos

Você precisa calcular 3 elevado a 1.000.000. O jeito óbvio multiplica 3 por ele mesmo um milhão de vezes. Mas olhe de outro ângulo: 3¹⁰⁰⁰⁰⁰⁰ é (3⁵⁰⁰⁰⁰⁰)². Sabendo 3⁵⁰⁰⁰⁰⁰, falta **uma** multiplicação. E 3⁵⁰⁰⁰⁰⁰ é (3²⁵⁰⁰⁰⁰)². Em vez de um milhão de multiplicações, umas 20 elevações ao quadrado.

Esse jeito de pensar é **dividir e conquistar** (*divide and conquer*): quebre o problema em pedaços **menores do mesmo tipo**, resolva cada um do mesmo jeito, com [[Recursão]], e **combine** as respostas. Todo algoritmo assim tem a mesma forma:

1. **Caso base:** o problema é tão pequeno que a resposta é óbvia.
2. **Dividir:** quebre em subproblemas menores, do mesmo tipo.
3. **Conquistar e combinar:** resolva cada um recursivamente e junte as respostas.

A potência rápida, nessa receita:

```ts
function potencia(base: number, exp: number): number {
  if (exp === 0) return 1;                             // 1. caso base: x elevado a 0 é 1
  const metade = potencia(base, Math.floor(exp / 2)); // 2. um subproblema com metade do tamanho
  return exp % 2 === 0
    ? metade * metade                                  // 3. combinar: x^(2k) = (x^k)²
    : metade * metade * base;                          //    x^(2k+1) = (x^k)² · x
}

potencia(2, 10); // 1024, com 4 chamadas recursivas em vez de 10 multiplicações
```

Cada chamada corta o expoente ao meio e faz **uma** chamada só: são log₂ n níveis com trabalho constante, então **O(log n)**. (Com `number`, `potencia(3, 1_000_000)` dá `Infinity`, porque o resultado tem quase 500 mil dígitos. O que importa aqui é a contagem de multiplicações; com `BigInt` a ideia é a mesma.)

> [!warning] Erro comum
> Escrever `return potencia(b, e / 2) * potencia(b, e / 2)`, sem guardar numa variável. O mesmo subproblema é calculado duas vezes, as chamadas dobram a cada nível (1, 2, 4, 8...) e, ao longo de log n níveis, somam umas n chamadas. Você volta a O(n) sem perceber. Calcule uma vez e reutilize.

## Onde está o trabalho

Você já viu a receita funcionando sem o nome. A [[Busca Binária]] divide ao meio e descarta uma metade. O [[Merge Sort]] divide ao meio, ordena as duas e intercala. O [[Quick Sort]] particiona e ordena os dois lados. Comparar onde cada um põe o trabalho ajuda a entender:

| Algoritmo | Subproblemas | Dividir | Combinar | Custo |
|---|---|---|---|---|
| Busca binária | 1 de n/2 | O(1), e descarta a outra metade | nada | O(log n) |
| Potência rápida | 1 de n/2 | O(1) | uma multiplicação | O(log n) |
| Merge sort | 2 de n/2 | O(1) | O(n), intercalar | O(n log n) |
| Quick sort | 2 (médio: n/2) | O(n), particionar | nada | O(n log n) em média |

Pra estimar o custo de qualquer um, **desenhe a árvore de chamadas** e some o trabalho de cada andar. Merge sort: dividindo ao meio, são log n andares; em cada um, as intercalações somam O(n). Total: O(n log n). Busca binária: log n andares de uma chamada O(1) cada. Total: O(log n). Existe uma fórmula geral pra isso, o Teorema Mestre, mas o desenho resolve os casos que você vai encontrar.

## Quando dividir não ajuda

Pra praticar a receita, ache o maior número de uma lista dividindo e conquistando:

```ts
function maximo(a: number[], ini = 0, fim = a.length - 1): number {
  if (ini === fim) return a[ini];                    // um item só: ele é o máximo
  const meio = Math.floor((ini + fim) / 2);
  return Math.max(maximo(a, ini, meio), maximo(a, meio + 1, fim));
}
```

Funciona, e é O(n), igual a um `for` simples. Aqui a técnica **não ajudou**. A lição: dividir e conquistar só ganha quando dividir permite **descartar** coisas (busca binária) ou quando **combinar** pedaços resolvidos é mais barato que resolver tudo junto (intercalar duas listas ordenadas é muito mais fácil do que ordenar). Quando os pedaços não ajudam um ao outro, um laço resolve igual e mais simples.

Mas repare numa vantagem escondida: as duas metades são **independentes**. Poderiam rodar ao mesmo tempo, em dois processadores. É a base de muito processamento paralelo: o MapReduce, que o Google criou pra processar volumes enormes de dados, é essa ideia em escala de datacenter.

## Quando os pedaços se repetem

No merge sort, cada subproblema aparece uma vez só. Em alguns problemas, ao dividir, os **mesmos subproblemas** aparecem várias vezes. O exemplo clássico é o Fibonacci: `fib(5)` chama `fib(4)` e `fib(3)`, e `fib(4)` chama `fib(3)` de novo. Dividir e conquistar puro recalcula tudo e fica exponencial. A cura é anotar as respostas já calculadas, e isso tem nome: [[Programação Dinâmica]].

| Os subproblemas... | Técnica |
|---|---|
| são independentes e não se repetem | dividir e conquistar |
| se repetem | programação dinâmica |
| são escolhas a testar, voltando atrás | [[Backtracking]] |

## Resumo

- Dividir e conquistar: caso base, dividir em subproblemas menores do mesmo tipo, combinar.
- Busca binária, merge sort, quick sort e potência rápida são todos isso.
- Calcule cada subproblema uma vez; chamar o mesmo pedaço duas vezes destrói o ganho.
- Só compensa quando dividir permite descartar ou quando combinar é mais barato que resolver tudo junto.
- Se os subproblemas se repetem, o caso é de programação dinâmica.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/divisao/`.

**Desafio (35 min).** O time de busca lançou uma versão nova do ranking e quer medir o quanto ela mudou a ordem dos resultados. A versão nova chega como a lista das posições antigas: `[2, 0, 1]` quer dizer que o 1º de hoje era o 3º de ontem. A medida é o número de **inversões**: pares `i < j` com `a[i] > a[j]`. Em `praticas/divisao/inversoes.ts`, escreva `contarInversoes(a)` em O(n log n), adaptando o merge sort, e confira contra uma versão de força bruta O(n²). Rode com `npx tsx inversoes.ts`.

> [!todo] Pronto quando
> - `contarInversoes([2, 0, 1])` dá `2`, uma lista ordenada dá `0` e `[3, 2, 1, 0]` dá `6`;
> - em 200 listas aleatórias, o resultado bate com a força bruta;
> - com 100 mil itens, termina em menos de 1 segundo;
> - um comentário no topo diz os três passos da receita neste problema.

> [!tip]- Dica
> No `intercalar`, quando o item da **direita** é menor que o da esquerda, ele passa na frente de todos os itens que ainda sobram na esquerda. Cada um deles forma uma inversão com ele. Some quantos sobram, de uma vez.

> [!success]- Solução
> ```ts
> // inversoes.ts — rode com: npx tsx inversoes.ts
> // Caso base: 0 ou 1 item não tem inversão.
> // Dividir: duas metades, cada uma contada (e ordenada) recursivamente.
> // Combinar: intercalar as metades, somando as inversões que cruzam o meio.
> import assert from "node:assert/strict";
>
> function ordenarContando(a: number[]): { ordenado: number[]; inversoes: number } {
>   if (a.length <= 1) return { ordenado: a, inversoes: 0 };
>   const meio = Math.floor(a.length / 2);
>   const esq = ordenarContando(a.slice(0, meio));
>   const dir = ordenarContando(a.slice(meio));
>   const E = esq.ordenado;
>   const D = dir.ordenado;
>   let inversoes = esq.inversoes + dir.inversoes;
>   const saida: number[] = [];
>   let i = 0;
>   let j = 0;
>   while (i < E.length && j < D.length) {
>     if (E[i] <= D[j]) saida.push(E[i++]);
>     else {
>       inversoes += E.length - i; // D[j] passa na frente de todos os que sobram em E
>       saida.push(D[j++]);
>     }
>   }
>   while (i < E.length) saida.push(E[i++]);
>   while (j < D.length) saida.push(D[j++]);
>   return { ordenado: saida, inversoes };
> }
>
> const contarInversoes = (a: number[]) => ordenarContando(a).inversoes;
>
> function forcaBruta(a: number[]): number {
>   let total = 0;
>   for (let i = 0; i < a.length; i++)
>     for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) total++;
>   return total;
> }
>
> assert.equal(contarInversoes([2, 0, 1]), 2);
> assert.equal(contarInversoes([0, 1, 2, 3]), 0);
> assert.equal(contarInversoes([3, 2, 1, 0]), 6);
> for (let t = 0; t < 200; t++) {
>   const a = Array.from({ length: 60 }, () => Math.floor(Math.random() * 30));
>   assert.equal(contarInversoes(a), forcaBruta(a));
> }
>
> const grande = Array.from({ length: 100_000 }, () => Math.random());
> console.time("100 mil itens");
> contarInversoes(grande);
> console.timeEnd("100 mil itens");
> console.log("tudo certo");
> ```
> O erro mais comum é somar só 1 por vez (`inversoes++`) quando o da direita passa na frente: isso conta um par só, mas ele forma inversão com **todos** os que sobram na esquerda. A força bruta pega esse erro na hora, e é por isso que vale escrevê-la.

No [[Estruturas de Dados do Zero]], dois bons exercícios pro caderno usam esta receita: *Pow(x, n)* (a potência rápida; cuidado com n negativo) e *Maximum Subarray* resolvido dividindo ao meio.

## Me teste

> [!question]- Quais são os três passos de um algoritmo de dividir e conquistar?
> Caso base (resolve direto o problema pequeno), dividir em subproblemas menores do mesmo tipo, e conquistar recursivamente, combinando as respostas.

> [!question]- Por que a potência rápida é O(log n)?
> Porque cada chamada corta o expoente ao meio e faz uma chamada recursiva só, então são cerca de log₂ n níveis com trabalho constante em cada um.

> [!question]- Onde está o trabalho pesado no merge sort e no quick sort?
> No merge sort, no combinar (intercalar as metades). No quick sort, no dividir (particionar); não há combinação.

> [!question]- Qual a diferença entre dividir e conquistar e programação dinâmica?
> Em dividir e conquistar os subproblemas são independentes e não se repetem. Na programação dinâmica eles se repetem, e por isso as respostas são guardadas pra não recalcular.

> [!question]+ Uma potência escrita como `return potencia(b, e / 2) * potencia(b, e / 2)` custa quanto?
> - a) O(log n), como a versão com variável
> - b) O(n), porque cada nível dobra o número de chamadas
> - c) O(n²)
> - d) O(1)
>
> > [!check]- Resposta
> > **b)** Chamar o mesmo subproblema duas vezes dobra as chamadas a cada nível: 1, 2, 4... ao longo de log n níveis, o que soma umas n chamadas. A a) é a confusão comum: o código parece igual ao da versão rápida, mas sem a variável o ganho some.

> [!question]+ Achar o máximo de uma lista dividindo ao meio é mais rápido que um `for`?
> - a) Sim, é O(log n), como a busca binária
> - b) Sim, é O(n log n)
> - c) Não, os dois são O(n), porque nenhuma metade pode ser descartada
> - d) Não, dividir deixa O(n²)
>
> > [!check]- Resposta
> > **c)** Todo item precisa ser olhado, então nada é descartado e o total continua O(n). A a) confunde com a busca binária, que só é O(log n) porque joga uma metade fora a cada passo.

## Conexões

**Antes:** [[Recursão]], [[Merge Sort]] · **Depois:** [[Backtracking]] · **Relacionados:** [[Busca Binária]], [[Quick Sort]], [[Programação Dinâmica]], [[Big O]] · **Projeto:** [[Estruturas de Dados do Zero]]
