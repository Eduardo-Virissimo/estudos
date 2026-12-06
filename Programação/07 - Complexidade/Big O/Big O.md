---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Estruturas de Repetição]]"
  - "[[Arrays]]"
proximo: "[[Complexidade Amortizada]]"
relacionados:
  - "[[Busca Linear]]"
  - "[[Busca Binária]]"
  - "[[Hash Table]]"
  - "[[Trade-offs Tempo x Espaço]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/complexidade
nivel: escrito
revisado:
---

# Big O

> [!abstract] Por que isso importa
> Você escreve uma função que acha nomes repetidos numa lista de inscritos. Testa com 100 nomes: instantâneo. Um mês depois a lista tem 200 mil nomes e a página que chama a sua função leva minutos pra abrir, sem ninguém ter mexido no código. Big O é a ferramenta que prevê isso antes do deploy, e é a pergunta que aparece em toda entrevista técnica: "qual a complexidade da sua solução?".

**Ao final, você consegue:**
- dizer o Big O de tempo e de espaço de uma função só lendo o código, inclusive os laços escondidos em `includes` e `slice`;
- olhar o limite de n num enunciado e saber, antes de codar, se uma solução O(n²) vai passar;
- trocar uma solução O(n²) por uma O(n) com `Set` e explicar a troca numa entrevista.

## A pergunta certa: quando a entrada dobra, o que acontece com o custo?

Na história acima, o código não mudou. O que mudou foi o **tamanho da entrada**, e a função cresce de um jeito que com 200 mil itens fica inviável. Então a pergunta que importa é: quando a entrada dobra, o tempo dobra também? Quadruplica? Quase não muda?

Medir em segundos não responde isso, porque depende do computador, da linguagem e do que mais estava rodando. Em vez disso, você conta **quantos passos** o código dá em função do tamanho da entrada, que se chama **n**.

```ts
function primeiro(nomes: string[]) {
  return nomes[0];                     // 1 passo, não importa o tamanho
}

function contarLetras(nomes: string[]) {
  let total = 0;
  for (const nome of nomes) total += nome.length; // n passos
  return total;
}

function temRepetido(nomes: string[]) {
  for (let i = 0; i < nomes.length; i++)
    for (let j = i + 1; j < nomes.length; j++)
      if (nomes[i] === nomes[j]) return true;    // ~n²/2 comparações no pior caso
  return false;
}
```

O `primeiro` é **O(1)**: custo constante. O `contarLetras` é **O(n)**: dobrou a lista, dobrou o trabalho. O `temRepetido` faz cerca de n²/2 comparações e é **O(n²)**: dobrou a lista, **quadruplicou** o trabalho. É a função da história do começo.

Se esquecer todo o resto, lembre desta frase: **Big O não mede segundos, mede como o custo cresce quando a entrada cresce.**

## Jogue fora as constantes e os termos menores

Por que o `temRepetido` é O(n²) e não O(n²/2)? Porque Big O ignora duas coisas de propósito.

**Constantes multiplicando.** n²/2, 3n² e 100n² são todos O(n²). O que interessa é o **formato** do crescimento: os três quadruplicam quando n dobra. A constante depende da máquina e dos detalhes do código; o formato, não.

**Termos menores.** n² + n + 1000 é O(n²). Com n = 1 milhão, n² é um trilhão, e o "+ n" e o "+ 1000" viram migalha. Com entrada grande, o maior termo engole o resto.

```text
5n + 3          → O(n)
n²/2 + 10n      → O(n²)
3 log n + 7     → O(log n)
2ⁿ + n³         → O(2ⁿ)
```

O que isso mostra: Big O diz quem ganha **com entrada grande**. Com entrada pequena, a constante pode decidir.

> [!info]- Aprofundamento: quando o "pior" algoritmo ganha
> Um algoritmo O(n²) com constante pequena pode vencer um O(n log n) com constante grande quando n é pequeno. Por isso o `sort` do V8 (o motor do Node e do Chrome) usa o TimSort, que ordena os pedaços pequenos com insertion sort, um algoritmo O(n²) ([[Ordenações Simples (Bubble, Selection, Insertion)]]), e junta os pedaços com uma estratégia O(n log n).

## As classes que você vai ver, e a conta que evita desastre

Quase todo algoritmo cai numa destas classes, da mais rápida pra mais lenta:

| Big O | Nome | Exemplo | Passos com n = 1 milhão |
|---|---|---|---|
| O(1) | constante | `arr[i]`, `map.get(k)` | 1 |
| O(log n) | logarítmica | [[Busca Binária]] | ~20 |
| O(n) | linear | percorrer uma lista | 1 milhão |
| O(n log n) | "n log n" | [[Merge Sort]], `sort` | ~20 milhões |
| O(n²) | quadrática | laço dentro de laço | 1 trilhão |
| O(2ⁿ) | exponencial | testar todos os subconjuntos ([[Backtracking]]) | impossível |
| O(n!) | fatorial | testar todas as permutações | pior ainda |

A coluna da direita é a mais útil da nota. Um computador comum faz algo entre **100 milhões e 1 bilhão** de operações simples por segundo. Com 1 milhão de itens, O(n log n) termina num piscar de olhos, O(n²) leva de minutos a horas e O(2ⁿ) não termina nunca. Essa conta, de cabeça, diz se uma solução funciona **antes** de você escrevê-la.

Em entrevista e em juiz online (LeetCode, Beecrowd), use o limite de n do enunciado como pista:

| Limite de n | O que costuma passar |
|---|---|
| até ~20 | até O(2ⁿ) |
| até ~5 mil | até O(n²) |
| até ~1 milhão | O(n log n) ou O(n) |
| acima disso | O(n), O(log n) ou O(1) |

## Ler o Big O direto do código

Quatro regras resolvem quase tudo.

**Laços em sequência se somam.** Um `for` de n e depois outro de n: O(n + n) = O(n).

**Laços aninhados se multiplicam.** Um `for` de n dentro de outro de n: O(n × n) = O(n²). Se o de dentro percorre outra lista, de tamanho m, é O(n × m).

**Cortar o problema ao meio a cada passo dá log n.** Um laço em que a variável dobra (`i *= 2`) ou em que o intervalo cai pela metade roda cerca de log₂ n vezes. Com 1 milhão, são uns 20 passos.

**Chamada de método também conta.** É a regra que esconde os bugs. `includes`, `indexOf`, `find`, `filter`, `slice`, `shift`, `splice` e o spread `[...arr]` **são laços**, mesmo sem nenhum `for` à vista ([[Busca Linear]]).

```ts
for (const pedido of pedidos) {                  // n vezes
  if (bloqueados.includes(pedido.cliente)) {     // × m: o includes percorre a lista
    continue;
  }
}
// Total: O(n × m), não O(n)
```

O que o exemplo mostrou: o código tem um laço só à vista, mas o custo é de dois aninhados.

> [!warning] Erro comum
> Contar só os `for` visíveis. Numa revisão de código, `lista.includes(x)` dentro de um `map` ou de um `for` é a causa mais comum de "funcionava em dev e ficou lento em produção". A correção costuma ser montar um `Set` uma vez antes do laço: `const bloqueadosSet = new Set(bloqueados)` e depois `bloqueadosSet.has(pedido.cliente)`, que é O(1). O total cai pra O(n + m).

Pra funções que chamam a si mesmas ([[Recursão]]), desenhe a árvore de chamadas e some o trabalho de cada nível, como nas notas de [[Merge Sort]] e [[Divide and Conquer]].

## Pior caso, e a memória também conta

Quando se diz "a busca linear é O(n)", se fala do **pior caso**: o alvo está no fim ou não está na lista. Às vezes vale distinguir. O [[Quick Sort]] é O(n log n) no caso médio e O(n²) no pior; a [[Hash Table]] é O(1) em média e O(n) no pior. Na dúvida, use o pior caso, porque ele é a garantia.

Big O também mede **memória**: quanta memória **extra** o algoritmo usa em função de n, sem contar a entrada. Com isso dá pra resolver a história do começo:

```ts
function temRepetido(nomes: string[]) {
  const vistos = new Set<string>();      // guarda até n nomes: O(n) de espaço
  for (const nome of nomes) {            // um laço só: O(n) de tempo
    if (vistos.has(nome)) return true;   // has é O(1) em média
    vistos.add(nome);
  }
  return false;
}
```

A versão com dois laços era O(n²) de tempo e O(1) de espaço. Esta é O(n) de tempo e O(n) de espaço: você **pagou memória pra ganhar velocidade**, e com 200 mil nomes a página volta a abrir na hora. Decidir quando essa troca vale é o assunto de [[Trade-offs Tempo x Espaço]].

> [!warning] Erro comum
> Achar que recursão não gasta memória porque não cria array. Cada chamada que ainda não terminou ocupa um espaço na pilha de chamadas. Uma recursão de profundidade n usa O(n) de espaço, e com profundidade grande demais o Node para com `RangeError: Maximum call stack size exceeded`.

## Resumo

- Big O mede como o custo cresce quando a entrada cresce, não quantos segundos leva.
- Ignore constantes e termos menores: 3n² + 5n é O(n²).
- Em sequência soma, aninhado multiplica, cortar ao meio é log n.
- `includes`, `find`, `slice` e `shift` são laços escondidos; um `Set` montado antes costuma resolver.
- Com 1 milhão de itens, n log n é instantâneo e n² leva horas: faça a conta antes de codar.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/big-o/`.

**Desafio (40 min).** Você vai ver a história do começo acontecer com os próprios olhos. Em `praticas/big-o/medir.ts`, escreva três versões de `temRepetido(nums: number[])`: uma O(n²) com dois laços, uma O(n log n) que ordena uma cópia e compara vizinhos, e uma O(n) com `Set`. Meça o tempo de cada uma com n = 1.000, 10.000 e 100.000 usando `performance.now()` e mostre tudo com `console.table`. Rode com `npx tsx medir.ts`.

> [!todo] Pronto quando
> - a tabela mostra as três versões nos três tamanhos;
> - de 10 mil pra 100 mil, a O(n²) fica perto de 100 vezes mais lenta, enquanto as outras duas continuam na casa de poucos milissegundos;
> - você consegue explicar, sem olhar a nota, por que a lista de teste não pode ter repetidos.

> [!tip]- Dica
> Teste o pior caso: uma lista **sem** repetidos, como `Array.from({ length: n }, (_, i) => i)`. Se houver um repetido no começo, as três funções param cedo e a medição não mostra nada. Com n = 1.000 os tempos são tão pequenos que oscilam; olhe a diferença entre 10 mil e 100 mil.

> [!success]- Solução
> ```ts
> // medir.ts — rode com: npx tsx medir.ts
> function quadratica(nums: number[]) {
>   for (let i = 0; i < nums.length; i++)
>     for (let j = i + 1; j < nums.length; j++)
>       if (nums[i] === nums[j]) return true;
>   return false;
> }
>
> function ordenando(nums: number[]) {
>   const ord = nums.toSorted((a, b) => a - b); // cópia ordenada: O(n log n)
>   for (let i = 1; i < ord.length; i++)
>     if (ord[i] === ord[i - 1]) return true;    // repetidos ficam vizinhos
>   return false;
> }
>
> function comSet(nums: number[]) {
>   const vistos = new Set<number>();
>   for (const x of nums) {
>     if (vistos.has(x)) return true;
>     vistos.add(x);
>   }
>   return false;
> }
>
> function medirMs(f: (nums: number[]) => boolean, nums: number[]) {
>   const inicio = performance.now();
>   f(nums);
>   return Math.round(performance.now() - inicio);
> }
>
> const linhas = [1_000, 10_000, 100_000].map((n) => {
>   const nums = Array.from({ length: n }, (_, i) => i); // pior caso: nenhum repetido
>   return {
>     n,
>     "O(n²) ms": medirMs(quadratica, nums),
>     "O(n log n) ms": medirMs(ordenando, nums),
>     "O(n) ms": medirMs(comSet, nums),
>   };
> });
> console.table(linhas);
> ```
> Com 100 mil, a quadrática leva segundos enquanto as outras levam milissegundos. O erro mais comum é testar com números aleatórios entre 0 e 100: aparece um repetido logo no começo, todas terminam na hora e parece que Big O não importa. `toSorted` precisa de Node 20 ou mais novo.

No [[Estruturas de Dados do Zero]], o README termina com uma tabela de 30 exercícios com o Big O de tempo e de espaço de cada solução: é exatamente esta leitura de código, repetida até virar hábito.

## Me teste

> [!question]- O que o Big O mede?
> Como o custo de um algoritmo, em tempo ou em memória, cresce quando o tamanho da entrada cresce. Ele não mede segundos, que dependem da máquina.

> [!question]- Por que 3n² + 5n + 2 é O(n²)?
> Porque Big O ignora constantes multiplicando e termos menores. Com n grande, o n² domina, e o formato do crescimento é quadrático.

> [!question]- O enunciado diz que n pode chegar a 1 milhão. Uma solução O(n²) serve?
> Não. Seriam cerca de 1 trilhão de operações, de minutos a horas de execução. Você precisa de O(n log n) ou melhor.

> [!question]- Por que uma função recursiva pode usar O(n) de memória sem criar nenhum array?
> Porque cada chamada que ainda não terminou ocupa espaço na pilha de chamadas. Uma profundidade de n chamadas usa O(n) de memória.

> [!question]+ Qual o Big O de `for (const x of a) { if (b.includes(x)) total++; }`, com `a` de tamanho n e `b` de tamanho m?
> - a) O(n), porque só tem um laço
> - b) O(n + m)
> - c) O(n × m), porque o `includes` percorre `b` pra cada item de `a`
> - d) O(log m)
>
> > [!check]- Resposta
> > **c)** O `includes` percorre `b` inteiro no pior caso, uma vez pra cada item de `a`. Quem marcou a a) contou só o laço visível. Com `const setB = new Set(b)` antes do laço e `setB.has(x)` dentro, aí sim vira O(n + m), a b).

> [!question]+ Qual o Big O de `for (let i = 1; i < n; i *= 2) { console.log(i); }`?
> - a) O(n), porque é um laço até n
> - b) O(n²)
> - c) O(1)
> - d) O(log n), porque `i` dobra a cada volta
>
> > [!check]- Resposta
> > **d)** Como `i` dobra a cada volta (1, 2, 4, 8...), ele chega em n em cerca de log₂ n passos: com n = 1 milhão, uns 20. A a) é a confusão mais comum: o laço vai até n, mas não passa por todos os valores até n.

## Consulta rápida

| Padrão no código | Big O |
|---|---|
| Acesso por índice, `Map.get`, `Set.has` | O(1) |
| Corta o problema ao meio a cada passo | O(log n) |
| Um laço sobre a entrada; `includes`, `find`, `slice` | O(n) |
| `sort` | O(n log n) |
| Laço dentro de laço | O(n²) |
| Testar todos os subconjuntos | O(2ⁿ) |

## Conexões

**Antes:** [[Estruturas de Repetição]], [[Arrays]] · **Depois:** [[Complexidade Amortizada]] · **Relacionados:** [[Busca Linear]], [[Busca Binária]], [[Hash Table]], [[Trade-offs Tempo x Espaço]] · **Projeto:** [[Estruturas de Dados do Zero]]
