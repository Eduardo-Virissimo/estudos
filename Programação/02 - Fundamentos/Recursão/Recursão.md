---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
proximo: "[[Modularização]]"
relacionados:
  - "[[Pilhas]]"
  - "[[Árvore Binária]]"
  - "[[Backtracking]]"
  - "[[Programação Dinâmica]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Recursão

> [!abstract] Por que isso importa
> Você vai escrever pouca recursão no dia a dia, mas ela aparece justo onde o resto trava: mostrar comentários com respostas de respostas, percorrer pastas, ler um JSON aninhado. E é a base de árvores, grafos e backtracking, que caem em quase toda entrevista técnica. Quem entende recursão também entende o erro `Maximum call stack size exceeded` quando ele aparece no terminal.

**Ao final, você consegue:**
- escrever uma função recursiva com caso base e passo recursivo, a partir da pergunta "e se eu já soubesse resolver o problema menor?";
- explicar o que é a pilha de chamadas e diagnosticar um `Maximum call stack size exceeded`;
- decidir entre recursão e laço olhando o formato do dado.

## Caso base e passo recursivo

Você está numa fila enorme e quer saber sua posição, mas só consegue falar com quem está logo à frente. Você pergunta; a pessoa também não sabe e pergunta pra da frente; e assim vai até a primeira da fila, que **sabe** sem perguntar: "sou a primeira". Aí a resposta volta: "então sou a segunda", "então sou a terceira", até chegar em você.

Isso é **recursão**: uma função que chama a si mesma pra resolver uma versão **menor** do mesmo problema. Toda função recursiva tem duas partes: o **caso base**, o problema tão pequeno que a resposta é óbvia (a primeira da fila), e o **passo recursivo**, que chama de novo com um problema menor e usa a resposta.

O exemplo clássico é o fatorial: 5! é 5 × 4 × 3 × 2 × 1.

```ts
function fatorial(n: number): number {
  if (n <= 1) return 1;         // caso base: para aqui
  return n * fatorial(n - 1);   // passo: 5! = 5 × 4!
}

fatorial(5); // 120
```

Uma pergunta monta qualquer recursão: **"se eu já soubesse resolver o problema um pouco menor, como resolveria este?"** Pro fatorial: se eu já sei quanto é 4!, então 5! é só 5 × 4!. A recursão está escrita.

> [!warning] Erro comum
> Três erros aparecem sempre. **Caso base que nunca chega**: com `if (n === 1)`, chamar `fatorial(-1)` desce pra -2, -3... pra sempre; por isso o `n <= 1`. **Problema que não diminui**: uma `f(n)` que chama `f(n)` é um laço infinito com outro nome. E **esquecer o `return`**: escrever só `fatorial(n - 1)` calcula o valor e joga fora. É a pessoa da frente responder e você não repassar.

## A pilha de chamadas

Quando uma função chama outra, a primeira **fica esperando** a segunda terminar. O programa guarda essas esperas numa **pilha**, a *call stack*, uma em cima da outra, como pratos empilhados:

```text
fatorial(4)
  └ 4 * fatorial(3)
        └ 3 * fatorial(2)
              └ 2 * fatorial(1)
                    └ 1            ← caso base: começa a voltar
              └ 2 * 1 = 2
        └ 3 * 2 = 6
  └ 4 * 6 = 24
```

Primeiro a pilha **cresce**, com cada chamada esperando a próxima. No caso base, ela **desmonta**: cada chamada recebe a resposta, termina a conta e devolve. É a fila: as perguntas vão pra frente, as respostas voltam. A estrutura em si é o assunto de [[Pilhas]].

Essa pilha tem tamanho limitado. Num caso simples, o Node estoura na casa dos milhares de chamadas, com um erro que você vai ver muitas vezes:

```text
RangeError: Maximum call stack size exceeded
```

"Tamanho máximo da pilha de chamadas excedido." A primeira suspeita é sempre um caso base que não está sendo atingido. A segunda é usar recursão num dado comprido demais, como uma lista com dezenas de milhares de itens, em que cada item vira uma chamada esperando.

## Onde a recursão é natural

Fatorial é ótimo pra aprender, mas um `for` resolve melhor. A recursão brilha quando **o dado contém a si mesmo**, sem saber quantos níveis tem. Pense nos comentários de um post que a sua API devolve: cada comentário tem respostas, e cada resposta pode ter respostas.

```ts
type Comentario = { autor: string; texto: string; respostas: Comentario[] };

function contarComentarios(c: Comentario): number {
  let total = 1;                                          // o próprio comentário
  for (const r of c.respostas) total += contarComentarios(r); // mais cada thread de resposta
  return total;
}
```

Leia em voz alta: "o total de um comentário é ele mesmo mais o total de cada resposta". O código tem **o mesmo formato do dado**, por isso é fácil de ler. E o caso base? Está escondido: um comentário sem respostas não entra no `for`, então não chama a função de novo. A recursão para sozinha.

Com um laço também dá, mas você teria que controlar uma pilha à mão, anotando quais respostas ainda faltam visitar. Com recursão, a linguagem faz isso por você.

| Use recursão | Use laço |
|---|---|
| árvores, pastas, comentários, JSON aninhado | listas e contagens simples |
| problema que se divide ao meio ([[Merge Sort]]) | dado que pode ter profundidade enorme |
| testar combinações ([[Backtracking]]) | quando a versão com laço é igualmente clara |

## A recursão bonita e lenta

Um cuidado famoso, e pergunta clássica de entrevista. A sequência de Fibonacci (0, 1, 1, 2, 3, 5, 8...) tem uma definição recursiva linda: cada número é a soma dos dois anteriores.

```ts
function fib(n: number): number {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}
fib(40); // certo, mas demora segundos
```

Está certa e é muito lenta. O `fib(40)` chama `fib(39)` e `fib(38)`, mas o `fib(39)` **também** chama `fib(38)`, e cada um desses chama outros repetidos. Os mesmos valores são calculados milhões de vezes.

A solução é anotar o que já foi calculado e consultar antes de calcular de novo. Isso se chama **memoization** ([[Memoization]]):

```ts
function fibRapido(n: number, memo = new Map<number, number>()): number {
  if (n < 2) return n;
  const anotado = memo.get(n);
  if (anotado !== undefined) return anotado;      // já calculei: devolve a anotação
  const r = fibRapido(n - 1, memo) + fibRapido(n - 2, memo);
  memo.set(n, r);                                 // anota pra próxima vez
  return r;
}
fibRapido(40); // instantâneo
```

Cada valor agora é calculado uma vez só. Essa ideia de "não recalcular" é o ponto de partida da [[Programação Dinâmica]].

## Resumo

- Toda recursão tem caso base (quando parar) e passo recursivo (o mesmo problema, menor), e a resposta precisa voltar com `return`.
- Pra montar: "se eu soubesse resolver o problema menor, como resolveria este?".
- `Maximum call stack size exceeded`: suspeite primeiro do caso base.
- Recursão pra dado que contém a si mesmo (comentários, pastas, árvores); laço pra listas.
- Recursão que recalcula os mesmos valores se resolve com memoization.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/recursao/`.

**Desafio (40 min).** Em `praticas/recursao/recursao.ts`, escreva três funções recursivas, do simples ao útil. Antes de cada uma, anote num comentário qual é o caso base e como o problema diminui.

1. `somarAte(n)`: soma de 1 até n. `somarAte(4)` dá `10`.
2. `inverterTexto(t)`: o primeiro caractere vai pro fim do inverso do resto. `inverterTexto("abc")` dá `"cba"`.
3. `achatar(lista)`: uma API devolveu categorias em listas aninhadas, e você precisa de uma lista simples. `achatar([1, [2, [3, 4]], 5])` dá `[1, 2, 3, 4, 5]`.

> [!todo] Pronto quando
> - os três exemplos acima dão o resultado indicado;
> - os casos de borda funcionam: `somarAte(0)` dá `0`, `inverterTexto("")` dá `""`, `achatar([])` dá `[]`;
> - cada função tem o comentário com o caso base.

> [!tip]- Dica
> Pro `achatar`, percorra a lista com `for...of`. Pra cada item, pergunte com `Array.isArray(item)`: se for lista, achate ela e junte o resultado; se não, junte o item.

> [!success]- Solução
> ```ts
> // Caso base: n <= 0 soma nada. Diminui: n - 1.
> function somarAte(n: number): number {
>   if (n <= 0) return 0;
>   return n + somarAte(n - 1);
> }
>
> // Caso base: texto vazio. Diminui: tira o primeiro caractere.
> function inverterTexto(t: string): string {
>   if (t === "") return "";
>   return inverterTexto(t.slice(1)) + t[0];
> }
>
> // Lista que pode ter listas dentro, em qualquer profundidade.
> type Aninhada = (number | Aninhada)[];
>
> // Caso base: item que não é lista entra direto. Diminui: cada sublista é menor que a lista.
> function achatar(lista: Aninhada): number[] {
>   const resultado: number[] = [];
>   for (const item of lista) {
>     if (Array.isArray(item)) resultado.push(...achatar(item)); // achata a sublista e junta
>     else resultado.push(item);
>   }
>   return resultado;
> }
>
> console.log(somarAte(4), inverterTexto("abc"), achatar([1, [2, [3, 4]], 5]));
> ```
> O erro mais comum no `achatar` é escrever `resultado.push(achatar(item))`, sem os `...`: a sublista entra inteira como um item só, e a lista continua aninhada. No mundo real existe o `lista.flat(Infinity)`, mas escrever na mão é o que ensina.

## Me teste

> [!question]- Quais são as duas partes obrigatórias de uma função recursiva?
> O caso base, em que ela para sem chamar a si mesma, e o passo recursivo, em que ela chama a si mesma com um problema menor e usa a resposta.

> [!question]- Apareceu `Maximum call stack size exceeded`. O que você checa primeiro?
> Se o caso base está sendo atingido: se ele existe, se cobre todos os casos pequenos (`n <= 1` em vez de `n === 1`) e se o problema realmente diminui a cada chamada. Se tudo isso está certo, o dado pode ser profundo demais pra recursão, e um laço resolve.

> [!question]- Por que o Fibonacci recursivo ingênuo é lento, e o que resolve?
> Porque recalcula os mesmos valores muitas vezes: `fib(39)` e `fib(40)` calculam `fib(38)` cada um, e isso se repete pra baixo. Memoization resolve: anotar cada resultado num `Map` e consultar antes de calcular.

> [!question]+ `function f(n: number): number { return n * f(n - 1); }`. O que acontece com `f(3)`?
> - a) Devolve `6`
> - b) Devolve `0`
> - c) Devolve `undefined`
> - d) Estoura com "Maximum call stack size exceeded"
>
> > [!check]- Resposta
> > **d)** Falta o caso base (`if (n <= 1) return 1`). Sem ele, a função chama a si mesma pra sempre, com 2, 1, 0, -1..., até estourar a pilha. A a) é o que a pessoa espera porque imagina o fatorial completo, mas nada manda a recursão parar.

> [!question]+ Qual destas tarefas pede recursão naturalmente?
> - a) Somar os preços de uma lista de 50 produtos
> - b) Contar todas as respostas de um comentário, com respostas de respostas sem limite de nível
> - c) Mostrar os números de 1 a 100
> - d) Achar o maior valor de uma lista
>
> > [!check]- Resposta
> > **b)** O dado contém a si mesmo (cada resposta é um comentário com respostas), e você não sabe quantos níveis tem. As outras são listas simples, em que um laço é mais claro e não corre risco de estourar a pilha.

## Consulta rápida

| Parte | Exemplo |
|---|---|
| Caso base | `if (n <= 1) return 1;` |
| Passo recursivo | `return n * f(n - 1);` |
| Percorrer algo aninhado | `for (const filho of no.filhos) total += f(filho);` |
| Memoization | `memo.get(n)` antes, `memo.set(n, r)` depois |
| Erro típico | `RangeError: Maximum call stack size exceeded` |

## Conexões

**Antes:** [[Funções]] · **Depois:** [[Modularização]] · **Relacionados:** [[Pilhas]], [[Árvore Binária]], [[Backtracking]], [[Programação Dinâmica]]
