---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
proximo: "[[Async e Await]]"
relacionados:
  - "[[Event Loop]]"
  - "[[Fetch API]]"
  - "[[Ler e Escrever Arquivos]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Promises

> [!abstract] Por que isso importa
> Toda chamada a banco, API ou arquivo no Node devolve uma Promise. Quando um log mostra `Promise { <pending> }` onde devia ter um usuário, ou um servidor cai com uma rejeição não tratada, quem entende Promises acha o problema em minutos. E "qual a diferença entre `Promise.all` e `allSettled`?" é pergunta frequente em entrevista.

**Ao final, você consegue:**
- explicar por que aparece `Promise { <pending> }` e consertar com `.then` ou `await`;
- encadear `.then`, `.catch` e `.finally` sem perder valores nem erros;
- escolher entre `Promise.all`, `allSettled`, `race` e `any` pra rodar várias operações juntas.

## Uma senha, não o lanche

Olhe este código, que parece certo:

```ts
import { readFile } from "node:fs/promises";

const conteudo = readFile("tarefas.json", "utf-8");
console.log(conteudo); // Promise { <pending> }: não é o texto!
```

Não deu erro, mas também não veio o texto. Ler do disco **demora** (em tempo de computador, uma eternidade), e o JavaScript **não fica parado esperando**. Em vez do texto, o `readFile` devolveu na hora uma **Promise**: um objeto que representa um valor que **vai chegar depois**.

Pense numa lanchonete. Você pede e recebe uma **senha**. A senha não é o lanche, mas garante que ele vem. Enquanto isso, você não fica plantado no balcão: senta, mexe no celular. Quando fica pronto, chamam a sua senha. A Promise é a senha, e é por isso que um servidor Node atende muita gente ao mesmo tempo: ninguém trava o balcão.

Pra usar o valor quando ele chegar, você diz o que fazer com ele:

```ts
readFile("tarefas.json", "utf-8")
  .then((texto) => console.log(texto)); // roda quando o texto chegar
```

Então, quando aparecer `Promise { <pending> }` onde você esperava um valor, a explicação é sempre a mesma: você guardou a senha, não o lanche. Faltou um `.then` ou um `await` (o jeito do dia a dia, que você vê na próxima nota, [[Async e Await]]).

## Os três estados e o encadeamento

Toda Promise nasce **pendente** e termina de um de dois jeitos. Depois disso, não muda mais.

```text
            ┌──► resolvida (fulfilled) → tem o valor
pendente ───┤
            └──► rejeitada (rejected)  → tem o erro
```

Você reage a cada caso, e pode encadear passos:

```ts
readFile("tarefas.json", "utf-8")
  .then((texto) => JSON.parse(texto))        // recebe o valor e devolve outro
  .then((dados) => console.log(dados.length)) // recebe o que o anterior devolveu
  .catch((erro) => console.error("Falhou:", erro)) // erro de QUALQUER etapa acima
  .finally(() => console.log("Fim"));         // roda sempre, deu certo ou não
```

Dá pra encadear porque **cada `.then` devolve uma nova Promise**, que resolve com o que a função dele devolveu. Se o arquivo não existir ou o JSON estiver quebrado, a cadeia pula direto pro `.catch`, e um só no fim pega tudo.

> [!warning] Erro comum
> Esquecer o `return` num `.then` com chaves: `.then((t) => { JSON.parse(t) })` passa `undefined` pra próxima etapa, sem erro nenhum. É a mesma armadilha das arrow functions em [[Funções]]: com chaves, precisa de `return`.

> [!warning] Erro comum
> Uma Promise rejeitada que **ninguém trata** derruba o programa inteiro no Node: ele mostra o erro e sai com código 1. Num servidor, é a API fora do ar. Toda cadeia precisa terminar tratando o erro, com `.catch` (ou `try/catch` com `await`).

## Criando uma Promise

Na maioria das vezes você só **usa** Promises que o Node e as bibliotecas devolvem. Mas criar uma ajuda a entender como funcionam:

```ts
function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms)); // resolve depois de ms
}

function sortear(): Promise<number> {
  return new Promise((resolve, reject) => {
    const n = Math.random();
    if (n < 0.2) reject(new Error("Azar!")); // falhou: chama reject com o erro
    else resolve(n);                          // deu certo: chama resolve com o valor
  });
}

sortear().then((n) => console.log(n)).catch((e) => console.error(e.message));
```

Quem cria a Promise recebe duas funções: `resolve`, pra chamar com o valor, e `reject`, pra chamar com o erro. O tipo `Promise<number>` diz o que vem quando ela resolve.

> [!info]- Aprofundamento: o que veio antes das Promises
> Antes, código assíncrono era feito com callbacks aninhados, a "pirâmide do mal":
> ```ts
> lerArquivo("a.txt", (erro, a) => {
>   if (erro) return tratar(erro);
>   lerArquivo("b.txt", (erro, b) => {
>     if (erro) return tratar(erro);
>     salvar(a + b, (erro) => { /* ... */ });
>   });
> });
> ```
> As Promises achataram isso numa cadeia de `.then`, e o `async`/`await` deixou com cara de código normal. Você ainda encontra esse estilo em código antigo.

## Várias ao mesmo tempo

Esta é a parte que mais compensa. Se você precisa de três coisas que não dependem uma da outra, não faz sentido esperar uma terminar pra começar a próxima:

```ts
async function buscarUsuario(id: number) {
  await esperar(500); // finge ser uma chamada de rede de 500 ms
  return { id, nome: `usuario${id}` };
}

// Uma depois da outra: ~1500 ms
const a = await buscarUsuario(1);
const b = await buscarUsuario(2);

// Todas juntas: ~500 ms
const todos = await Promise.all([1, 2, 3].map(buscarUsuario));
```

O `await` ali quer dizer "espere esta Promise e me dê o valor", no lugar do `.then` (é o assunto de [[Async e Await]]). O **`Promise.all`** dispara todas de uma vez e espera **todas** terminarem: o tempo total vira o da mais lenta, não a soma. É a diferença entre pedir um lanche, esperar, pedir o segundo, esperar; ou pedir os três de uma vez.

| Função | Resolve quando | Rejeita quando |
|---|---|---|
| `Promise.all` | **todas** resolverem | **qualquer uma** falhar |
| `Promise.allSettled` | todas terminarem | nunca |
| `Promise.race` | a primeira terminar (se resolver) | a primeira terminar (se rejeitar) |
| `Promise.any` | a primeira **resolver** | todas falharem |

A diferença que mais importa é entre as duas primeiras. Com `all`, se uma de dez falhar, você perde o resultado das outras nove. Quando não pode perder, use **`allSettled`**, que conta o que aconteceu com cada uma:

```ts
const urls = ["https://github.com", "https://naoexiste.tld"];
const resultados = await Promise.allSettled(urls.map((u) => fetch(u)));

for (const r of resultados) {
  if (r.status === "fulfilled") console.log("ok", r.value.status);
  else console.error("falhou", r.reason);
}
```

> [!warning] Erro comum
> Paralelizar sem limite. Um `Promise.all` com dez mil requisições de uma vez sobrecarrega o servidor do outro lado, e você leva um bloqueio por [[Rate Limiting]]. Pra muitas operações, processe em lotes (de 10 em 10, por exemplo).

## Em que ordem as coisas acontecem

Tente prever:

```ts
console.log("1");
setTimeout(() => console.log("3 (timer)"), 0);
Promise.resolve().then(() => console.log("2 (promise)"));
console.log("1b");
// 1, 1b, 2 (promise), 3 (timer)
```

Mesmo com tempo **zero**, o timer roda por último. A regra: primeiro todo o código normal; depois, as continuações de Promises que já estão prontas; e só depois, os timers. O mecanismo inteiro está na nota [[Event Loop]].

## Resumo

- Uma Promise é a senha da lanchonete: o valor chega depois. `Promise { <pending> }` quer dizer que faltou `.then` ou `await`.
- Ela nasce pendente e termina resolvida (com valor) ou rejeitada (com erro), e não muda mais.
- Cada `.then` devolve uma Promise nova, por isso encadeia; um `.catch` no fim pega o erro de qualquer etapa.
- Rejeição sem tratamento derruba o programa no Node.
- Operações independentes: `Promise.all`. Não pode perder as que deram certo: `allSettled`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/promises/`.

**Desafio (30 min).** Um serviço instável de pagamentos falha às vezes, e você quer ver como cada estratégia se comporta. Em `praticas/promises/`:

1. Antes de rodar, escreva num papel a ordem em que as letras aparecem:
   ```ts
   console.log("A");
   setTimeout(() => console.log("B"), 0);
   Promise.resolve().then(() => console.log("C"));
   new Promise<void>((r) => { console.log("D"); r(); }).then(() => console.log("E"));
   console.log("F");
   ```
2. Crie `pagamento.ts` com uma função `tentar(id: number): Promise<string>` que, depois de 300 ms, resolve com `"pagamento <id> ok"` ou rejeita com um `Error`, com 30% de chance de falha. Rode dez com `Promise.allSettled` e mostre quantas deram certo e quantas falharam. Depois troque por `Promise.all` e veja o que muda.

> [!todo] Pronto quando
> - você acertou a ordem das letras e sabe explicar por que o `D` sai antes do `F`;
> - com `allSettled`, o script mostra algo como `7 ok, 3 falharam` e o tempo total fica perto de 300 ms, não 3 s;
> - com `Promise.all`, você viu que uma única falha faz o resultado inteiro cair no `catch`.

> [!tip]- Dica
> A função que você passa pro `new Promise` roda **na hora**, não depois. Pra contar, `resultados.filter((r) => r.status === "fulfilled").length`.

> [!success]- Solução
> A ordem é **A, D, F, C, E, B**. O `D` sai antes do `F` porque a função passada pro `new Promise` roda imediatamente, junto com o código normal. `C` e `E` são continuações de Promises (vêm depois do código normal), e `B` é timer (vem por último).
> ```ts
> // pagamento.ts — rode com: npx tsx pagamento.ts
> function tentar(id: number): Promise<string> {
>   return new Promise((resolve, reject) => {
>     setTimeout(() => {
>       if (Math.random() < 0.3) reject(new Error(`pagamento ${id} falhou`));
>       else resolve(`pagamento ${id} ok`);
>     }, 300);
>   });
> }
>
> const ids = Array.from({ length: 10 }, (_, i) => i + 1);
>
> const inicio = performance.now();
> const resultados = await Promise.allSettled(ids.map(tentar)); // todas juntas
> const ok = resultados.filter((r) => r.status === "fulfilled").length;
> console.log(`${ok} ok, ${ids.length - ok} falharam em ${Math.round(performance.now() - inicio)} ms`);
>
> // Com all: a primeira rejeição derruba tudo
> try {
>   await Promise.all(ids.map(tentar));
>   console.log("todas ok (sorte!)");
> } catch (erro) {
>   console.error("Promise.all caiu:", erro instanceof Error ? erro.message : erro);
> }
> ```
> O erro mais comum é chamar `tentar` dentro de um `for` com `await` e achar que está em paralelo: aí leva 3 s. O segundo é usar `Promise.all` quando precisa saber o resultado de cada um.

## Me teste

> [!question]- Por que `console.log(readFile(...))` mostra `Promise { <pending> }`?
> Porque `readFile` devolve na hora uma Promise, e o conteúdo só chega depois. Pra pegar o texto, use `.then` ou `await`.

> [!question]- Quais são os três estados de uma Promise?
> Pendente; resolvida (fulfilled), com o valor; e rejeitada (rejected), com o erro. Depois de resolver ou rejeitar, não muda mais.

> [!question]- Por que dá pra encadear `.then().then()`?
> Porque cada `.then` devolve uma nova Promise, que resolve com o valor que a função dele devolveu. Esse valor vira a entrada do próximo `.then`.

> [!question]- O que acontece no Node com uma Promise rejeitada que ninguém trata?
> O processo mostra o erro e termina com código 1. Num servidor, isso derruba a API, por isso toda cadeia precisa de um `.catch` ou `try/catch`.

> [!question]+ Você precisa de 3 requisições e quer o resultado de todas, mesmo que alguma falhe. Qual usar?
> - a) `Promise.all`
> - b) `Promise.race`
> - c) Três `await` seguidos
> - d) `Promise.allSettled`
>
> > [!check]- Resposta
> > **d)** `allSettled` espera todas e diz qual deu certo e qual falhou. A a) é a confusão comum: `Promise.all` rejeita na primeira falha, e você perde o resultado das outras.

> [!question]+ Em que ordem sai: `setTimeout(() => log("T"), 0); Promise.resolve().then(() => log("P")); log("S");`?
> - a) S, P, T
> - b) T, P, S
> - c) S, T, P
> - d) P, S, T
>
> > [!check]- Resposta
> > **a)** Primeiro o código normal (S), depois as continuações de Promises (P), e só então os timers (T), mesmo com tempo zero. A c) é o erro comum de achar que `0` ms quer dizer "agora".

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `Promise<T>` | Tipo: um valor futuro do tipo T |
| `p.then((v) => ...)` | Reage ao valor |
| `p.catch((e) => ...)` | Trata o erro |
| `p.finally(() => ...)` | Roda sempre |
| `new Promise((resolve, reject) => ...)` | Cria uma |
| `Promise.all([...])` | Todas; falha se uma falhar |
| `Promise.allSettled([...])` | Todas, com o status de cada |
| `Promise.race([...])` / `Promise.any([...])` | A primeira que terminar / que resolver |

- [MDN: Usando promises](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Using_promises): o guia oficial em português, com encadeamento e tratamento de erros em detalhe.
- [MDN: Promise](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Promise): a referência de todos os métodos, incluindo `all`, `allSettled`, `race` e `any`.

## Conexões

**Antes:** [[Funções]] · **Depois:** [[Async e Await]] · **Relacionados:** [[Event Loop]], [[Fetch API]], [[Ler e Escrever Arquivos]]
