---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Higher Order Functions e Currying]]"
  - "[[Recursão]]"
  - "[[Map e Set no JavaScript]]"
proximo: "[[Event Loop]]"
relacionados:
  - "[[Cache]]"
  - "[[Programação Dinâmica]]"
  - "[[Estado e Hooks]]"
tags:
  - programacao/funcional
nivel: escrito
revisado:
---

# Memoization

> [!abstract] Por que isso importa
> Algumas funções fazem uma conta cara e são chamadas várias vezes com a mesma entrada. Memoization é guardar o resultado da primeira vez e devolvê-lo nas seguintes. É a base da programação dinâmica (que transforma algoritmos exponenciais em lineares), é o que `useMemo` e `useCallback` fazem no React, e é um [[Cache]] em miniatura, com os mesmos cuidados: só funciona bem com funções puras e precisa de limite.

**Ao final, você consegue:**
- implementar uma função `memoizar` genérica com um `Map`;
- usar memoization pra transformar uma recursão exponencial em linear;
- dizer quando memoizar e quando é desperdício (e o que `useMemo` faz no React).

## A cola na prova de tabuada

O gancho: numa prova com várias contas repetidas, o aluno esperto **anota no canto da folha** o resultado de cada conta que já fez. Quando `7 × 8` aparece de novo, ele olha a anotação em vez de calcular. Memoization é essa **anotação no canto da folha**: entrada → resultado.

```ts
function memoizar<A, R>(fn: (arg: A) => R) {
  const anotacoes = new Map<A, R>();          // o canto da folha, guardado numa closure
  return (arg: A): R => {
    if (anotacoes.has(arg)) return anotacoes.get(arg)!;
    const resultado = fn(arg);
    anotacoes.set(arg, resultado);
    return resultado;
  };
}

const quadradoLento = (n: number) => { /* conta muito cara */ return n * n; };
const quadrado = memoizar(quadradoLento);
quadrado(9);   // calcula
quadrado(9);   // devolve da anotação, na hora
```

É uma função de ordem superior ([[Higher Order Functions e Currying]]) com uma closure guardando o `Map` ([[Map e Set no JavaScript]]).

## O caso que impressiona: Fibonacci

A versão recursiva ingênua de Fibonacci recalcula as mesmas coisas sem parar:

```ts
function fib(n: number): number {
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
// fib(5) chama fib(3) duas vezes, fib(2) três vezes...  fib(45) leva segundos: O(2ⁿ)
```

Com memoization, cada valor é calculado **uma vez**:

```ts
const fibMemo = memoizar((n: number): number => (n < 2 ? n : fibMemo(n - 1) + fibMemo(n - 2)));
fibMemo(90);   // instantâneo: O(n)
```

Repare que a recursão chama `fibMemo` (a versão memoizada), não a original: é isso que faz as chamadas internas também usarem as anotações. Essa ideia, guardar resultados de subproblemas repetidos, é o coração da [[Programação Dinâmica]].

## Quando memoizar

**Só funções puras.** Se a função depende do relógio, do banco ou de algo externo, a anotação fica errada: `memoizar(buscarSaldo)` devolveria o saldo de ontem pra sempre.

**Só quando compensa.** A anotação custa memória e uma busca no `Map`. Memoizar `n * 2` é mais lento que calcular.

**Com limite.** Um `Map` que só cresce, numa função chamada com entradas sempre diferentes (ids de usuários, por exemplo), é um vazamento de memória num servidor que roda por semanas. Limite o tamanho (descartando os mais antigos, um *LRU*) ou use o [[Cache]] com TTL.

> [!warning] Erro comum
> Memoizar uma função que recebe **objetos**. O `Map` compara objetos pela referência: `calcular({ id: 1 })` e `calcular({ id: 1 })` são dois objetos diferentes, então nunca acertam a anotação, e o `Map` só cresce. Use como chave algo primitivo (um id, um texto montado com `JSON.stringify` se os campos forem poucos e em ordem fixa).

## No React: `useMemo` e `useCallback`

O React recria tudo a cada renderização. O `useMemo` guarda o resultado de um cálculo enquanto as dependências não mudarem:

```tsx
const compativeis = useMemo(
  () => jogadores.filter((j) => j.jogos.includes(jogo)).toSorted(porAfinidade),
  [jogadores, jogo],   // só recalcula se um destes mudar
);
```

E o `useCallback` guarda a **mesma função** entre renderizações. Os dois são otimizações: use quando o cálculo é caro de verdade ou quando a referência estável importa (um filho memoizado, uma dependência de `useEffect`). Espalhar `useMemo` em tudo deixa o código mais pesado de ler sem ganho perceptível. (O React Compiler, quando ativado no projeto, faz muito disso automaticamente.)

## Resumo

- Memoization é a anotação no canto da prova: entrada → resultado, pra não recalcular.
- Implementação: função de ordem superior + `Map` numa closure.
- Em recursões com subproblemas repetidos (Fibonacci), vai de O(2ⁿ) a O(n): é a base da programação dinâmica.
- Só pra funções puras e caras, com limite de tamanho; chaves objeto não acertam o `Map`.
- `useMemo` e `useCallback` são memoization no React: pra cálculos caros e referências estáveis, não pra tudo.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/funcional/memo.ts`.

**Desafio (30 min).** Escreva `memoizar(fn, { max })`, genérica e com limite de entradas (ao passar do limite, descarta a mais antiga). Use-a pra resolver: de quantas formas um jogador pode subir uma escada de `n` degraus, dando passos de 1 ou 2? Compare o tempo com e sem memoization para `n = 40` e escreva testes pro limite.

> [!todo] Pronto quando
> - `escada(40)` com memoization responde em milissegundos, e sem ela leva visivelmente mais;
> - com `max: 3`, depois de 4 entradas diferentes, a primeira foi esquecida (a função original é chamada de novo);
> - a função original é chamada uma vez só por entrada enquanto ela está guardada;
> - os tipos de entrada e saída são preservados (sem `any`).

> [!tip]- Dica
> O `Map` lembra a ordem de inserção: a primeira chave de `map.keys()` é a mais antiga, então `map.delete(map.keys().next().value)` descarta ela. A escada é parecida com Fibonacci: pra chegar ao degrau `n`, você veio do `n-1` ou do `n-2`.

> [!success]- Solução
> ```ts
> export function memoizar<A, R>(fn: (arg: A) => R, { max = Infinity } = {}) {
>   const anotacoes = new Map<A, R>();
>   return (arg: A): R => {
>     if (anotacoes.has(arg)) return anotacoes.get(arg)!;
>     const r = fn(arg);
>     anotacoes.set(arg, r);
>     if (anotacoes.size > max) anotacoes.delete(anotacoes.keys().next().value!);
>     return r;
>   };
> }
>
> export const escada: (n: number) => number = memoizar((n: number) =>
>   n <= 1 ? 1 : escada(n - 1) + escada(n - 2),
> );
> ```
> Com `max` pequeno, a escada memoizada fica lenta de novo, porque descarta resultados que a recursão ainda vai usar: o limite certo depende do uso. O erro mais comum é a recursão chamar a função original em vez da memoizada, e as chamadas internas nunca acertam a anotação.

## Me teste

> [!question]- O que é memoization?
> Guardar o resultado de uma função pra cada entrada e devolver o resultado guardado quando a mesma entrada aparece de novo, sem recalcular.

> [!question]- Por que memoization só funciona bem com funções puras?
> Porque o resultado guardado só é válido se a mesma entrada sempre gerar o mesmo resultado; com dependências externas, a anotação fica desatualizada.

> [!question]- Por que memoizar uma função que recebe objetos como argumento costuma falhar?
> Porque o `Map` compara objetos pela referência; dois objetos iguais em conteúdo são chaves diferentes, e a anotação nunca é encontrada.

> [!question]- Como a memoization muda a complexidade da [[Recursão]] de Fibonacci?
> De O(2ⁿ) pra O(n): cada valor é calculado uma vez só, em vez de ser recalculado em vários ramos da árvore de chamadas.

> [!question]+ Em que situação o `useMemo` faz mais sentido?
> - a) Em todo valor calculado no componente, por garantia
> - b) Pra filtrar e ordenar uma lista grande que só muda quando os dados ou o filtro mudam
> - c) Pra somar dois números
> - d) Pra buscar dados da API
>
> > [!check]- Resposta
> > **b)** Um cálculo caro com dependências claras é o caso certo. Em contas baratas (c) ou em tudo (a), o custo do próprio `useMemo` não compensa; buscar dados (d) é efeito, não cálculo.

## Conexões

**Antes:** [[Higher Order Functions e Currying]], [[Recursão]], [[Map e Set no JavaScript]] · **Depois:** [[Event Loop]] · **Relacionados:** [[Cache]], [[Programação Dinâmica]], [[Estado e Hooks]]
