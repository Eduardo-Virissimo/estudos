---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Memoization]]"
  - "[[Promises]]"
  - "[[Async e Await]]"
proximo: "[[Concorrência e Paralelismo]]"
relacionados:
  - "[[Node.js]]"
  - "[[Profiling]]"
  - "[[Connection Pooling]]"
tags:
  - programacao/concorrencia
nivel: escrito
revisado:
---

# Event Loop

> [!abstract] Por que isso importa
> O JavaScript roda numa thread só, e mesmo assim um servidor Node atende milhares de requisições ao mesmo tempo. O segredo é o event loop. Entendê-lo explica por que `setTimeout(fn, 0)` não roda na hora, por que um `.then` roda antes dele, e por que um único laço pesado trava a API inteira pra todos os usuários. É pergunta clássica de entrevista ("qual a ordem destes logs?") e a causa de muitos problemas reais de desempenho.

**Ao final, você consegue:**
- explicar a call stack, as filas de tarefas e de microtarefas, e como o event loop as alterna;
- prever a ordem de execução entre código síncrono, Promises e `setTimeout`;
- reconhecer e corrigir código que bloqueia o event loop.

## O garçom único

O gancho: o Node é um restaurante com **um garçom só**. Ele anota o pedido da mesa 1, leva pra cozinha e **não fica parado esperando** o prato: vai anotar a mesa 2, a 3. Quando a cozinha toca a campainha ("prato da mesa 1 pronto"), ele leva quando estiver livre. Um garçom atende o salão inteiro porque **nunca espera de braços cruzados**.

A cozinha é o sistema operacional e a biblioteca do Node (libuv): leitura de disco, rede, banco, temporizadores. O garçom é a **thread do JavaScript**. E o problema é quando um cliente pede pro garçom **descascar mil batatas na mesa**: enquanto ele descasca, ninguém mais é atendido.

## As peças

- **Call stack (pilha de chamadas)**: o que está executando **agora**. Uma função de cada vez.
- **Fila de tarefas (macrotasks)**: callbacks de `setTimeout`, `setInterval`, I/O (resposta do banco, requisição chegando).
- **Fila de microtarefas (microtasks)**: continuações de Promises (`.then`, o código depois de um `await`) e `queueMicrotask`.

O ciclo do event loop:

```text
1. Executa o código da pilha até ela esvaziar.
2. Esvazia a fila de MICROtarefas inteira (inclusive as que surgirem no caminho).
3. Pega UMA tarefa da fila de tarefas e a executa.
4. Volta ao passo 2.
```

A regra que resolve quase todo exercício: **síncrono primeiro, depois todas as microtarefas, depois uma tarefa.**

```ts
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
// 1, 4, 3, 2
```

`1` e `4` são síncronos. O `.then` é microtarefa: roda assim que a pilha esvazia. O `setTimeout`, mesmo com 0 ms, é tarefa: espera as microtarefas. O "0" significa "no mínimo 0 ms", não "agora".

## O `await` por dentro

Tudo que vem **depois** de um `await` é uma microtarefa: a função pausa ali, devolve o controle, e continua quando a Promise resolver.

```ts
async function buscar() {
  console.log("A");
  await null;            // pausa: o resto vira microtarefa
  console.log("B");
}
buscar();
console.log("C");
// A, C, B
```

É por isso que, enquanto uma rota espera o banco com `await`, o garçom atende outras requisições.

## Bloquear o event loop

```ts
app.get("/relatorio", (req, res) => {
  let soma = 0;
  for (let i = 0; i < 5_000_000_000; i++) soma += i;   // 5 segundos de CPU
  res.json({ soma });
});
```

Durante esses 5 segundos, **nenhuma outra requisição é atendida**: nem o `/saude`, nem o login de outra pessoa. Tudo trava. Os culpados mais comuns:

- laços enormes ou algoritmos ruins em dados grandes ([[Big O]]);
- funções `*Sync` (`readFileSync`, `bcrypt.hashSync`) dentro de rotas;
- `JSON.parse` de arquivos gigantes, regex com backtracking catastrófico ([[Regex]]).

> [!warning] Erro comum
> Achar que colocar `async` na função resolve. `async function calcular() { for (...) {} }` continua rodando o laço inteiro na thread do JavaScript; `async` só muda o retorno pra Promise. Trabalho pesado de CPU precisa sair da thread principal: dividir em pedaços, mandar pra um *worker thread* ([[Concorrência e Paralelismo]]) ou pra uma fila em segundo plano ([[Filas e Background Jobs]]).

E o oposto também trava: microtarefas que geram microtarefas sem parar. Como o loop esvazia a fila inteira antes de qualquer tarefa, um `.then` recursivo infinito deixa os timers e o I/O esperando pra sempre.

## Resumo

- O Node é o garçom único: atende todos porque nunca espera parado; a cozinha (SO, libuv) faz o I/O.
- Pilha (o que roda agora), microtarefas (Promises, depois do `await`) e tarefas (timers, I/O).
- Regra: síncrono → todas as microtarefas → uma tarefa → repete. Por isso `.then` vem antes de `setTimeout(0)`.
- Depois de cada `await`, o resto da função é microtarefa; enquanto espera, outras requisições são atendidas.
- CPU pesada na thread principal trava todo mundo; `async` não resolve. Worker threads ou filas.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/concorrencia/event-loop.ts`.

**Desafio (30 min).** Monte uma mini API Express com duas rotas: `GET /rapida` (responde na hora) e `GET /lenta` (um laço que leva uns 3 segundos). Com `curl` em dois terminais, prove que chamar `/lenta` faz `/rapida` esperar. Depois, corrija a `/lenta` movendo o cálculo pra um `Worker` (`node:worker_threads`), e prove que agora `/rapida` responde na hora enquanto `/lenta` calcula.

> [!todo] Pronto quando
> - antes da correção, `time curl localhost:3000/rapida` leva uns 3 segundos se disparado logo depois de `/lenta`;
> - depois da correção, `/rapida` responde em milissegundos enquanto `/lenta` ainda calcula;
> - você consegue explicar, com as palavras pilha, tarefa e microtarefa, por que a primeira versão travava;
> - o resultado da `/lenta` é o mesmo nas duas versões.

> [!tip]- Dica
> O worker é um arquivo separado que recebe a mensagem com `parentPort.on("message")` e responde com `parentPort.postMessage`. Na rota, embrulhe numa Promise que resolve quando o worker mandar a mensagem de volta. Pra cronometrar no Windows sem `time`, use `Measure-Command { curl.exe localhost:3000/rapida }` no PowerShell.

> [!success]- Solução
> ```ts
> // calculo.worker.ts
> import { parentPort } from "node:worker_threads";
> parentPort!.on("message", (limite: number) => {
>   let soma = 0;
>   for (let i = 0; i < limite; i++) soma += i;
>   parentPort!.postMessage(soma);
> });
>
> // server.ts
> import { Worker } from "node:worker_threads";
> function calcularEmWorker(limite: number) {
>   return new Promise<number>((resolve, reject) => {
>     const w = new Worker(new URL("./calculo.worker.ts", import.meta.url));
>     w.once("message", (r) => { resolve(r); w.terminate(); });
>     w.once("error", reject);
>     w.postMessage(limite);
>   });
> }
> app.get("/lenta", async (_req, res) => res.json({ soma: await calcularEmWorker(3_000_000_000) }));
> ```
> Em produção, criar um worker por requisição é caro; usa-se um conjunto fixo (pool) de workers, como o da biblioteca `piscina`. O erro mais comum é trocar o laço por `await new Promise(r => setTimeout(r, 0))` no meio e achar que resolveu: alivia, mas o cálculo continua todo na thread principal.

## Me teste

> [!question]- Como o Node atende várias requisições com uma thread só?
> Delegando o I/O (rede, disco, banco) pro sistema e pra libuv; enquanto espera, a thread do JavaScript executa outros callbacks, e o event loop entrega as respostas quando ficam prontas.

> [!question]- Qual a diferença entre a fila de tarefas e a de microtarefas?
> Microtarefas (Promises, continuações de `await`) são executadas todas logo que a pilha esvazia; tarefas (timers, I/O) são executadas uma por volta do loop, depois das microtarefas.

> [!question]- Por que um laço pesado dentro de uma rota trava a API inteira?
> Porque ocupa a única thread do JavaScript; enquanto ele roda, o event loop não consegue executar nenhum outro callback, inclusive de outras requisições.

> [!question]- O que acontece com a função `async` no ponto do `await`, segundo o que você viu em [[Async e Await]]?
> Ela pausa e devolve o controle ao event loop; o restante dela vira uma microtarefa que roda quando a Promise esperada resolver.

> [!question]+ Qual a ordem impressa? `setTimeout(() => log("T"), 0); queueMicrotask(() => log("M")); log("S");`
> - a) T, M, S
> - b) S, M, T
> - c) S, T, M
> - d) M, S, T
>
> > [!check]- Resposta
> > **b)** Síncrono primeiro (S), depois todas as microtarefas (M), depois a tarefa do timer (T).

## Conexões

**Antes:** [[Memoization]], [[Promises]], [[Async e Await]] · **Depois:** [[Concorrência e Paralelismo]] · **Relacionados:** [[Node.js]], [[Profiling]], [[Connection Pooling]]
