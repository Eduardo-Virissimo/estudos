---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Closures]]"
  - "[[map, filter e reduce]]"
proximo: "[[Memoization]]"
relacionados:
  - "[[Middlewares]]"
  - "[[Padrões Estruturais (Adapter, Facade e Decorator)]]"
  - "[[Generics]]"
tags:
  - programacao/funcional
nivel: escrito
revisado:
---

# Higher Order Functions e Currying

> [!abstract] Por que isso importa
> Você já usou dezenas de *higher order functions* sem dar esse nome: `map` recebe uma função, `exigir("permissao")` devolve uma. Dar nome ao padrão ajuda a criar as suas: um `comRetry(fn)` que envolve qualquer chamada, um `logarTempo(fn)` que mede qualquer função. Currying é um primo menos usado no dia a dia, mas aparece em entrevistas e em bibliotecas, e ensina a montar funções aos poucos.

**Ao final, você consegue:**
- reconhecer e escrever funções que recebem e que devolvem funções;
- criar "envoltórios" (decorators de função) que adicionam comportamento sem mexer na original;
- explicar currying e aplicação parcial, e quando valem a pena.

## A furadeira e as brocas

O gancho: uma **furadeira** não é útil sozinha: você encaixa uma **broca** e ela passa a furar madeira, ou concreto, ou azulejo. A furadeira é uma *higher order function*: uma função que **recebe outra função** (a broca) e muda o que faz conforme a que recebeu. E uma **fábrica de brocas** seria a função que **devolve** uma função.

Uma função de ordem superior faz uma destas duas coisas (ou as duas):
- **recebe** uma função como argumento: `map`, `filter`, `addEventListener`, `setTimeout`, `app.use`;
- **devolve** uma função: `criarContador()`, `exigir("permissao")`, `debounce(fn, 300)`.

Isso só é possível porque, em JavaScript, funções são **valores** como qualquer outro: cabem em variáveis, em arrays, em argumentos e em retornos.

## Envoltórios: comportamento extra sem mexer na original

Uma das utilidades mais práticas: pegar uma função e devolver uma versão dela com algo a mais.

```ts
function comTempo<A extends unknown[], R>(nome: string, fn: (...args: A) => Promise<R>) {
  return async (...args: A): Promise<R> => {
    const inicio = performance.now();
    try {
      return await fn(...args);
    } finally {
      logger.info({ nome, ms: Math.round(performance.now() - inicio) }, "tempo");
    }
  };
}

const buscarJogadores = comTempo("buscarJogadores", repo.buscarJogadores);
await buscarJogadores({ regiao: "br" });   // funciona igual, e ainda mede o tempo
```

O mesmo molde serve pra `comRetry(fn)` ([[Retry, Timeout e Fallback]]), `comCache(fn)` ([[Memoization]]) e o `asyncHandler` que envolve rotas do Express pra repassar erros. É o padrão Decorator, em versão de função ([[Padrões Estruturais (Adapter, Facade e Decorator)]]). Os [[Generics]] (`A`, `R`) fazem o envoltório manter os tipos dos argumentos e do retorno da função original.

## Currying e aplicação parcial

**Currying** é transformar uma função de vários argumentos numa sequência de funções de **um** argumento cada:

```ts
const somar = (a: number, b: number) => a + b;
const somarCurry = (a: number) => (b: number) => a + b;

somar(2, 3);          // 5
somarCurry(2)(3);     // 5
const mais10 = somarCurry(10);   // uma função nova, com o 10 "guardado" (closure)
mais10(5);            // 15
```

A utilidade real é a **aplicação parcial**: fixar alguns argumentos agora e o resto depois, criando funções especializadas.

```ts
const temRegiao = (regiao: string) => (j: Jogador) => j.regiao === regiao;
const temJogo = (jogo: string) => (j: Jogador) => j.jogos.includes(jogo);

jogadores.filter(temRegiao("br")).filter(temJogo("valorant"));   // lê como uma frase
```

O `.bind` também faz aplicação parcial: `const logErro = log.bind(null, "error")`.

> [!warning] Erro comum
> Encher o código de currying e composição "porque é funcional": `pipe(filtrar(online), mapear(prop("nick")), ordenar(asc))`. Fica elegante pra quem escreveu e difícil pro time, e as mensagens de erro do TypeScript ficam enormes. Use quando deixa o código **mais legível** (como os filtros acima); senão, uma função comum com dois argumentos é melhor.

## Resumo

- Furadeira e brocas: a função de ordem superior recebe ou devolve funções.
- Isso funciona porque funções são valores em JavaScript.
- Envoltórios adicionam comportamento (tempo, retry, cache, erro) sem mexer na função original; com generics, mantêm os tipos.
- Currying: `f(a, b)` vira `f(a)(b)`; o útil no dia a dia é a aplicação parcial, que cria funções especializadas.
- Use quando melhora a leitura, não pra parecer funcional.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Quais são funções de ordem superior? (a) `setTimeout`; (b) `Math.max`; (c) `array.find`; (d) `function criarSaudacao(nome) { return () => "Oi, " + nome; }`.
2. Escreva `temNivelMinimo(min)`, que devolve uma função pra usar no `filter`.
3. Escreva o envoltório `silenciar(fn)`, que chama `fn` e, se ela lançar erro, devolve `undefined` em vez de propagar.
4. Converta pra currying: `const multiplicar = (a, b, c) => a * b * c`. Como chamar com 2, 3 e 4?
5. Por que o `asyncHandler(fn)` do Express é um exemplo de função de ordem superior?

> [!success]- Gabarito
> 1. (a), (c) e (d). O `Math.max` só recebe números.
> 2. `const temNivelMinimo = (min: number) => (j: Jogador) => j.nivel >= min;` e uso: `jogadores.filter(temNivelMinimo(20))`.
> 3. Assim:
>    ```ts
>    const silenciar = <A extends unknown[], R>(fn: (...a: A) => R) =>
>      (...a: A): R | undefined => { try { return fn(...a); } catch { return undefined; } };
>    ```
> 4. `const multiplicar = (a) => (b) => (c) => a * b * c;` e chama com `multiplicar(2)(3)(4)`, que dá 24.
> 5. Porque recebe a função da rota e devolve outra função (o middleware) que chama a original e repassa os erros pro `next`.

## Me teste

> [!question]- O que é uma higher order function?
> Uma função que recebe outra função como argumento, devolve uma função, ou as duas coisas.

> [!question]- O que é currying?
> Transformar uma função de vários argumentos numa sequência de funções que recebem um argumento cada.

> [!question]- Qual a vantagem de um envoltório como `comTempo(fn)`?
> Adicionar um comportamento (medir tempo) a qualquer função sem alterar o código dela, reaproveitando o mesmo envoltório em vários lugares.

> [!question]- Que conceito da nota de [[Closures]] faz `somarCurry(10)` lembrar do 10?
> A closure: a função devolvida leva o `a = 10` na mochila e o usa quando for chamada com o `b`.

> [!question]+ O que `[5, 15, 25].filter(((min) => (n) => n > min)(10))` devolve?
> - a) `[5]`
> - b) `[15, 25]`
> - c) `[5, 15, 25]`
> - d) Um erro
>
> > [!check]- Resposta
> > **b)** A expressão aplica `min = 10` e devolve a função `n => n > 10`, que o `filter` usa. Ficam 15 e 25.

## Conexões

**Antes:** [[Closures]], [[map, filter e reduce]] · **Depois:** [[Memoization]] · **Relacionados:** [[Middlewares]], [[Padrões Estruturais (Adapter, Facade e Decorator)]], [[Generics]]
