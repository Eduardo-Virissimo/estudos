---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Funções Puras e Imutabilidade]]"
  - "[[Escopo]]"
proximo: "[[Higher Order Functions e Currying]]"
relacionados:
  - "[[Estado e Hooks]]"
  - "[[Middlewares]]"
  - "[[Memoization]]"
tags:
  - programacao/funcional
nivel: escrito
revisado:
---

# Closures

> [!abstract] Por que isso importa
> Closure é uma das perguntas mais clássicas de entrevista de JavaScript, e um conceito que você já usa sem saber: todo hook do React, todo middleware configurável do Express, todo `setTimeout` que lê uma variável. Entender closures explica o bug do `var` no laço, o "estado velho" dentro de um `useEffect` e como criar dados privados sem classe.

**Ao final, você consegue:**
- explicar o que é uma closure e por que a função "lembra" das variáveis de onde nasceu;
- usar closures pra criar fábricas de funções e estado privado;
- diagnosticar o bug do `var` no laço e o valor velho capturado num callback.

## A mochila da função

O gancho: quando uma função é criada dentro de outra, ela sai pro mundo levando uma **mochila** com as variáveis do lugar onde nasceu. Mesmo que a função de fora já tenha terminado, a de dentro continua com a mochila nas costas, e pode abrir e usar (e até alterar) o que está lá.

```ts
function criarContador() {
  let total = 0;                 // vai pra mochila
  return () => {
    total += 1;
    return total;
  };
}

const contar = criarContador();  // criarContador já terminou...
contar();   // 1
contar();   // 2  ← ...mas o total continua vivo, na mochila do contar

const outro = criarContador();
outro();    // 1  ← cada chamada de criarContador faz uma mochila NOVA
```

Uma **closure** é isso: a função mais o ambiente (as variáveis) em que ela foi criada. Pelas regras de [[Escopo]], a função de dentro enxerga as variáveis de fora; a closure faz esse acesso continuar valendo depois que a função de fora terminou.

## Pra que serve

**Estado privado.** Ninguém de fora consegue mexer no `total`, só através da função. É encapsulamento sem classe:

```ts
function criarCarteira(saldoInicial: number) {
  let saldo = saldoInicial;
  return {
    depositar: (v: number) => { if (v > 0) saldo += v; },
    saldo: () => saldo,
  };
}
const c = criarCarteira(100);
c.depositar(50);
c.saldo();      // 150; c.saldo = 999 não altera a variável interna
```

**Fábricas de funções configuradas.** Você já usou isso nos middlewares ([[Middlewares]]):

```ts
function exigir(permissao: string) {            // recebe a configuração
  return (req, res, next) => {                   // devolve o middleware, que LEMBRA da permissão
    if (!pode(res.locals.usuario.papel, permissao)) throw new ErroApp(403, "SEM_PERMISSAO", "Sem permissão");
    next();
  };
}
router.delete("/jogadores/:id", exigir("jogador:banir"), controller.banir);
```

**Callbacks que lembram do contexto**: um `setTimeout`, um `addEventListener` ou um `.then` usam variáveis da função onde foram criados, mesmo executando muito depois.

## O bug clássico do `var` no laço

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// imprime 3, 3, 3
```

O `var` tem escopo de **função**, não de bloco: existe **um único** `i` pro laço inteiro, e as três funções levam na mochila **a mesma** variável. Quando os `setTimeout` rodam, o laço já terminou e `i` vale 3. Com `let`, cada volta do laço tem o seu próprio `i`, e cada função leva o seu:

```js
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 100);   // 0, 1, 2
```

Repare: a closure guarda a **variável**, não uma foto do valor. Se a variável muda depois, a função vê o valor novo.

## O estado velho no React

No React, cada renderização cria funções novas, cada uma com a mochila daquela renderização. Um callback criado numa renderização antiga continua vendo os valores antigos:

```tsx
function Cronometro() {
  const [segundos, setSegundos] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSegundos(segundos + 1), 1000);   // segundos é SEMPRE 0 aqui
    return () => clearInterval(id);
  }, []);   // o efeito roda uma vez só: a mochila é a da primeira renderização
}
```

O contador vai a 1 e para. A correção é não depender do valor capturado: `setSegundos((s) => s + 1)` recebe o valor atual na hora ([[Estado e Hooks]]).

> [!warning] Erro comum
> Achar que a closure "tira uma foto" do valor. Ela guarda a variável viva: no laço com `var`, a variável mudou e todas veem o valor final; no React, a variável não muda (cada renderização tem a sua), e o callback antigo vê o valor antigo pra sempre. As duas confusões têm a mesma origem.

## Resumo

- Closure é a mochila: a função leva as variáveis de onde nasceu e continua usando depois.
- Cada chamada da função de fora cria uma mochila nova.
- Serve pra estado privado, fábricas de funções configuradas (middlewares) e callbacks com contexto.
- `var` no laço: uma variável compartilhada (3, 3, 3); `let`: uma por volta.
- No React, callbacks antigos veem o estado antigo; use a forma com função `setX((v) => ...)`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/funcional/closures.ts`.

**Desafio (30 min).** Escreva, só com closures (sem classes): (1) `criarLimitador(max, janelaMs)`, que devolve uma função `permitir()` que retorna `true` até `max` vezes dentro da janela de tempo e `false` depois; (2) `uma(fn)`, que devolve uma versão da função que só executa na primeira chamada e repete o resultado nas seguintes; (3) `criarHistorico()`, com `registrar(texto)`, `desfazer()` e `listar()`, sem expor o array interno. Teste com o Vitest (use `vi.useFakeTimers()` pro limitador).

> [!todo] Pronto quando
> - o limitador permite exatamente `max` chamadas por janela e volta a permitir depois dela;
> - `uma(fn)` chama a função original uma única vez, mesmo chamada dez vezes;
> - alterar o array devolvido por `listar()` não muda o histórico interno;
> - dois limitadores criados separadamente não interferem um no outro.

> [!tip]- Dica
> No limitador, guarde na mochila a lista dos horários das chamadas permitidas e, a cada chamada, descarte os que já saíram da janela. Em `listar()`, devolva uma cópia (`[...itens]`), senão quem recebe o array tem acesso direto ao interno.

> [!success]- Solução
> ```ts
> export function criarLimitador(max: number, janelaMs: number) {
>   let chamadas: number[] = [];
>   return function permitir() {
>     const agora = Date.now();
>     chamadas = chamadas.filter((t) => agora - t < janelaMs);
>     if (chamadas.length >= max) return false;
>     chamadas.push(agora);
>     return true;
>   };
> }
>
> export function uma<T>(fn: () => T) {
>   let chamou = false;
>   let resultado: T;
>   return () => {
>     if (!chamou) { resultado = fn(); chamou = true; }
>     return resultado;
>   };
> }
>
> export function criarHistorico() {
>   const itens: string[] = [];
>   return {
>     registrar: (t: string) => { itens.push(t); },
>     desfazer: () => itens.pop(),
>     listar: () => [...itens],
>   };
> }
> ```
> Repare que o limitador é o mesmo princípio do [[Rate Limiting]], com o estado guardado numa closure em vez do Redis. O erro mais comum é declarar `chamadas` fora de `criarLimitador`: aí todos os limitadores dividem a mesma lista, e um bloqueia o outro.

## Me teste

> [!question]- O que é uma closure?
> Uma função junto com as variáveis do escopo onde ela foi criada; ela continua acessando essas variáveis mesmo depois que a função de fora terminou.

> [!question]- Por que o laço com `var` e `setTimeout` imprime 3, 3, 3?
> Porque o `var` cria uma única variável pro laço inteiro, e todas as funções guardam essa mesma variável; quando executam, ela já vale 3. Com `let`, cada volta tem a sua.

> [!question]- Por que um `setInterval` dentro de um `useEffect` com `[]` vê sempre o estado inicial?
> Porque a função foi criada na primeira renderização e carrega a variável daquela renderização; as novas renderizações criam variáveis novas que ela não vê.

> [!question]- Que regra de [[Escopo]] torna as closures possíveis?
> O escopo léxico: uma função enxerga as variáveis do lugar onde foi escrita, incluindo as das funções que a envolvem.

> [!question]+ O que este código imprime? `const fs = []; for (let i = 0; i < 3; i++) fs.push(() => i); console.log(fs.map((f) => f()));`
> - a) `[3, 3, 3]`
> - b) `[0, 1, 2]`
> - c) `[undefined, undefined, undefined]`
> - d) Um erro
>
> > [!check]- Resposta
> > **b)** Com `let`, cada volta do laço tem o próprio `i`, e cada função guarda o seu. Com `var`, seria `[3, 3, 3]` (a).

## Conexões

**Antes:** [[Funções Puras e Imutabilidade]], [[Escopo]] · **Depois:** [[Higher Order Functions e Currying]] · **Relacionados:** [[Estado e Hooks]], [[Middlewares]], [[Memoization]]
