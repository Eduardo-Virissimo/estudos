---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Monólito e Microsserviços]]"
  - "[[Redis]]"
  - "[[Event Loop]]"
proximo: "[[Object Storage]]"
relacionados:
  - "[[Retry, Timeout e Fallback]]"
  - "[[Recuperação de Senha]]"
  - "[[Event Driven e CQRS]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Filas e Background Jobs

> [!abstract] Por que isso importa
> Enviar um e-mail leva 1 segundo; processar um vídeo, um minuto; gerar um relatório, dez. Se a requisição esperar tudo isso, o usuário fica olhando uma tela carregando e, se o provedor de e-mail cair, o cadastro inteiro falha. Filas tiram o trabalho lento ou instável da requisição: a API anota a tarefa e responde na hora, e um worker faz o trabalho depois, com retry se falhar. Está em quase todo back-end de verdade.

**Ao final, você consegue:**
- explicar fila, producer, worker e por que isso desacopla e protege a API;
- implementar uma fila com BullMQ e Redis, com retries e backoff;
- escrever jobs idempotentes e tratar os que falham de vez.

## A comanda da cozinha

O gancho: numa lanchonete, o atendente **não vai pra chapa** fazer o seu lanche enquanto a fila do caixa cresce. Ele anota a **comanda**, pendura no varal da cozinha, te dá uma senha e atende o próximo. A cozinha pega as comandas na ordem e prepara. Se a chapa estragar, as comandas ficam esperando no varal, e ninguém perde o pedido.

- **Fila**: o varal de comandas (aqui, guardada no [[Redis]]).
- **Producer**: o atendente, a API, que coloca a tarefa (o *job*) na fila e responde na hora.
- **Worker**: a cozinha, outro processo que pega os jobs e executa.

## Com BullMQ

```ts
// fila.ts: compartilhado entre a API e o worker
import { Queue } from "bullmq";
export const filaEmails = new Queue("emails", { connection: { url: env.REDIS_URL } });

// na API (producer): anota e segue
await filaEmails.add(
  "boas-vindas",
  { usuarioId: usuario.id },
  { attempts: 5, backoff: { type: "exponential", delay: 2000 } },   // até 5 tentativas: 2 s, 4 s, 8 s...
);
res.status(201).json(usuario);   // responde sem esperar o e-mail
```

```ts
// worker.ts: outro processo (outro container no Compose)
import { Worker } from "bullmq";

new Worker("emails", async (job) => {
  const usuario = await repo.buscarPorId(job.data.usuarioId);
  if (!usuario) return;                          // apagado nesse meio-tempo: nada a fazer
  await provedorEmail.enviar({ para: usuario.email, modelo: job.name });
}, { connection: { url: env.REDIS_URL }, concurrency: 5 });
```

Repare: o job leva o **id**, não o usuário inteiro. O worker busca os dados atuais quando executa, e a fila não guarda dados pessoais à toa.

O que você ganha:
- **Resposta rápida**: a requisição não espera o trabalho lento.
- **Resiliência**: o provedor de e-mail caiu? O job falha, espera e tenta de novo ([[Retry, Timeout e Fallback]]); o cadastro já deu certo.
- **Controle de carga**: mil cadastros num minuto viram mil jobs, processados 5 por vez, sem derrubar o provedor.
- **Event loop livre**: trabalho pesado de CPU sai do processo da API ([[Event Loop]]).

## Idempotência: o job vai rodar duas vezes

Filas garantem, em geral, "**pelo menos uma vez**": se o worker cai no meio de um job, ele volta pra fila e roda de novo. Então todo job precisa ser **idempotente**: rodar duas vezes tem o mesmo efeito que rodar uma.

```ts
// Não idempotente: duas execuções = duas cobranças
await cobrar(usuario, 30);

// Idempotente: marca o que já foi feito, com uma chave única
const jaFeito = await repo.registrarSeNovo(`cobranca:${job.data.pedidoId}`);   // INSERT com UNIQUE
if (!jaFeito) return;
await cobrar(usuario, 30, { chaveIdempotencia: job.data.pedidoId });
```

> [!warning] Erro comum
> Colocar o job na fila **dentro** de uma transação do banco que ainda pode ser desfeita. O job roda (às vezes em milissegundos), busca o usuário que ainda não foi gravado, e não acha; ou a transação é desfeita e o e-mail de boas-vindas vai pra um cadastro que não existe. Enfileire **depois** do commit. (Pra garantia total, existe o padrão *outbox*: grava o evento numa tabela na mesma transação, e um processo o publica na fila depois.)

## Quando falha de vez

Depois de esgotar as tentativas, o job vai pra lista de **falhos** (o equivalente da *dead letter queue*). Não o ignore: monitore a quantidade ([[Observabilidade]]), investigue a causa e reprocesse quando corrigir. O BullMQ tem painéis (como o Bull Board) pra ver filas, jobs e erros.

Filas também servem pra **jobs agendados** (o relatório toda madrugada, a limpeza de sessões) com `repeat: { pattern: "0 3 * * *" }`, rodando só em um worker mesmo com várias instâncias.

## Resumo

- A fila é o varal de comandas: a API anota e responde; o worker faz depois.
- Producer → fila (Redis) → worker em outro processo; o job leva ids, não objetos inteiros.
- Ganhos: resposta rápida, retry com backoff, controle de carga, event loop livre.
- Pelo menos uma vez: jobs precisam ser idempotentes.
- Enfileire depois do commit; monitore e reprocesse os jobs falhos.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), com um serviço `worker` novo no Compose.

**Desafio (45 min).** Tire do caminho da requisição os e-mails do Duos (boas-vindas e [[Recuperação de Senha]]) e a notificação de "novo match": crie as filas com BullMQ, um processo `worker` separado (mesma imagem da API, outro comando), com 5 tentativas e backoff exponencial. Simule o provedor fora do ar (lançando erro nas 2 primeiras tentativas) e confira que o e-mail sai na terceira.

> [!todo] Pronto quando
> - o cadastro responde na hora, mesmo com o envio de e-mail levando 3 segundos;
> - com o provedor "fora" nas 2 primeiras tentativas, o e-mail sai na terceira, e o log mostra as tentativas;
> - derrubar o worker não derruba a API; os jobs esperam e são processados quando ele volta;
> - rodar o mesmo job de "novo match" duas vezes manda uma notificação só.

> [!tip]- Dica
> No Compose, o worker é outro serviço com a mesma imagem: `command: node dist/worker.js`. Pra testar a falha, use `job.attemptsMade` (quantas tentativas já houve) dentro do processador: `if (job.attemptsMade < 2) throw new Error("provedor fora")`.

> [!success]- Solução
> ```ts
> // worker.ts
> new Worker("notificacoes", async (job) => {
>   if (job.name === "novo-match") {
>     const { matchId } = job.data;
>     const primeiraVez = await redis.set(`notificado:match:${matchId}`, "1", { NX: true, EX: 86400 });
>     if (!primeiraVez) return;                  // já notificado: idempotente
>     await notificar(matchId);
>   }
> }, { connection, concurrency: 5 });
>
> // no service de curtidas, DEPOIS da transação que criou o match
> await filaNotificacoes.add("novo-match", { matchId: match.id }, { attempts: 5, backoff: { type: "exponential", delay: 2000 } });
> ```
> ```yaml
>   worker:
>     build: ./api
>     command: npm run worker
>     env_file: ./api/.env
>     depends_on:
>       redis: { condition: service_healthy }
> ```
> O erro mais comum é o worker importar o `server.ts` (pra reaproveitar a configuração) e acabar subindo também o servidor HTTP, brigando pela mesma porta. Separe a configuração compartilhada em módulos que nenhum dos dois "executa" ao importar.

## Me teste

> [!question]- Pra que serve uma fila de background jobs?
> Pra tirar da requisição trabalhos lentos ou instáveis: a API registra a tarefa e responde na hora, e um worker a executa depois, com retries.

> [!question]- O que significa um job ser idempotente, e por que isso é necessário?
> Executá-lo várias vezes tem o mesmo efeito que uma vez; é necessário porque filas entregam pelo menos uma vez e podem repetir jobs depois de falhas.

> [!question]- Por que não enfileirar o job dentro da transação que ainda não foi confirmada?
> Porque o worker pode executar antes do commit (e não achar os dados) ou a transação pode ser desfeita depois de o job ter rodado.

> [!question]- Como o backoff exponencial, visto em [[Retry, Timeout e Fallback]], ajuda um job que chama um serviço fora do ar?
> Espaçando as tentativas cada vez mais, dá tempo pro serviço voltar sem bombardeá-lo com repetições imediatas.

> [!question]+ Por que o job deve levar `{ usuarioId: 7 }` em vez do objeto completo do usuário?
> - a) Porque o BullMQ não aceita objetos
> - b) Porque o worker busca os dados atuais na hora de executar, e a fila não guarda dados pessoais desnecessários
> - c) Porque ids são mais rápidos de enviar por e-mail
> - d) Não faz diferença
>
> > [!check]- Resposta
> > **b)** Entre enfileirar e executar, o usuário pode ter mudado o e-mail ou sido apagado; buscando na hora, o worker usa o dado certo, e o Redis não acumula cópias de dados pessoais.

## Conexões

**Antes:** [[Monólito e Microsserviços]], [[Redis]], [[Event Loop]] · **Depois:** [[Object Storage]] · **Relacionados:** [[Retry, Timeout e Fallback]], [[Recuperação de Senha]], [[Event Driven e CQRS]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
