---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Next.js]]"
  - "[[HTTP]]"
  - "[[Node.js]]"
proximo: "[[Rotas e Controllers]]"
relacionados:
  - "[[REST]]"
  - "[[Event Loop]]"
  - "[[Logs]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Servidor HTTP com Node.js

> [!abstract] Por que isso importa
> Até aqui você consumiu APIs; agora vai construir uma. Todo back-end em Node segue o mesmo ciclo: chega uma requisição, o servidor decide o que fazer e devolve uma resposta. O Express é o framework mais usado pra isso há mais de dez anos, aparece na maioria dos tutoriais e vagas de Node, e entender ele facilita aprender qualquer outro (Fastify, NestJS, Hono).

**Ao final, você consegue:**
- explicar o ciclo requisição → resposta e o que o servidor faz em cada etapa;
- subir uma API com Express 5 e TypeScript que responde JSON;
- ler o corpo, os parâmetros e os headers da requisição e responder com o status certo.

## O balcão de atendimento

O gancho: um servidor HTTP é um **balcão de atendimento** que fica aberto esperando. Chega alguém com um pedido (a **requisição**: verbo, endereço, headers e talvez um corpo), o atendente vê qual é o pedido, resolve e devolve um papel (a **resposta**: status, headers e corpo). E volta a esperar o próximo ([[HTTP]]).

Sem framework, o Node já faz isso:

```ts
import { createServer } from "node:http";

createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }
  res.writeHead(404).end();
}).listen(3000);
```

Funciona, mas com dez rotas, ler o corpo em JSON, parâmetros na URL e tratamento de erro, vira um emaranhado de `if`. O **Express** organiza isso.

## A primeira API com Express

```bash
npm install express
npm install -D @types/express tsx
```

```ts
// src/server.ts
import express from "express";

const app = express();
app.use(express.json());   // lê o corpo JSON e põe em req.body

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/jogadores", (req, res) => {
  const { nick, jogo } = req.body;
  // (validação vem na nota de erros; por ora, confie)
  res.status(201).json({ id: 1, nick, jogo });
});

const porta = Number(process.env.PORT ?? 3000);
app.listen(porta, () => console.log(`API em http://localhost:${porta}`));
```

```json
// package.json
"scripts": { "dev": "tsx watch src/server.ts" }
```

`npm run dev` sobe o servidor e reinicia sozinho a cada mudança. Teste com o navegador (`/health`), com `curl` ou com o Insomnia.

## O que vem na requisição, o que sai na resposta

```ts
app.get("/jogadores/:id", (req, res) => {
  req.params.id;           // "7" em /jogadores/7 (sempre texto)
  req.query.jogo;          // "lol" em ?jogo=lol
  req.headers.authorization; // "Bearer abc..."
  req.body;                // o JSON enviado (com express.json())

  res.status(404).json({ erro: "Jogador não encontrado" });
});
```

| Pra | Use |
|---|---|
| responder JSON | `res.json(obj)` (status 200) |
| mudar o status | `res.status(201).json(obj)` |
| responder sem corpo | `res.status(204).end()` |
| mandar um header | `res.set("Location", "/jogadores/7")` |

> [!warning] Erro comum
> Responder duas vezes: um `res.json(...)` dentro de um `if` sem `return`, e outro `res.json(...)` depois. O Express lança "Cannot set headers after they are sent", porque a resposta já foi embora. Depois de responder, `return`.

> [!warning] Erro comum
> Esquecer o `app.use(express.json())`: o `req.body` chega `undefined` e o erro aparece longe, num "cannot read properties of undefined". E do lado do cliente, sem o header `Content-Type: application/json`, o Express também não lê o corpo.

## Um atendente, muitos clientes

O Node tem **uma** thread rodando o seu código ([[Event Loop]]). Enquanto uma requisição espera o banco responder (`await`), o atendente atende outras. Por isso o Node aguenta muitas conexões com pouca memória, **desde que** ninguém trave o balcão: um laço que calcula por 2 segundos bloqueia **todas** as requisições nesse tempo.

> [!info]- Aprofundamento: Express 5 e async
> No Express 4, um erro lançado dentro de uma rota `async` não era capturado: a requisição ficava pendurada até dar timeout. O Express 5 (atual) captura promessas rejeitadas e manda pro tratador de erros. Se você ler código antigo com `express-async-errors` ou `try/catch` em toda rota, é por isso.

## Resumo

- O servidor é um balcão: recebe a requisição, resolve e devolve status, headers e corpo.
- Express organiza as rotas: `app.get`, `app.post`, e `express.json()` pra ler o corpo.
- Requisição: `req.params`, `req.query`, `req.headers`, `req.body`. Resposta: `res.status(...).json(...)`.
- Responda uma vez só e dê `return`; sem `express.json()`, `req.body` é `undefined`.
- Uma thread atende tudo: espera com `await` é de graça, cálculo pesado trava todo mundo.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (35 min).** Crie a API do Duos com Express 5 e TypeScript, guardando os jogadores num array em memória por enquanto. Rotas: `GET /health`, `GET /jogadores` (com filtro opcional `?jogo=`), `GET /jogadores/:id` (404 se não existir), `POST /jogadores` (201 com o jogador criado e o header `Location`) e `DELETE /jogadores/:id` (204). Teste cada uma com `curl` ou Insomnia.

> [!todo] Pronto quando
> - `npm run dev` sobe a API e reinicia ao salvar;
> - cada rota devolve o status certo (200, 201, 204 e 404);
> - `GET /jogadores?jogo=lol` só traz jogadores de LoL;
> - o front do Duos, pelo proxy do Vite, mostra o `/health`.

> [!tip]- Dica
> O `id` dos parâmetros chega como texto: `Number(req.params.id)`. E pra gerar ids no array em memória, um contador simples (`let proximoId = 1`) resolve até o banco chegar.

> [!success]- Solução
> ```ts
> import express from "express";
>
> type Jogador = { id: number; nick: string; jogo: string };
> const jogadores: Jogador[] = [];
> let proximoId = 1;
>
> const app = express();
> app.use(express.json());
>
> app.get("/health", (_req, res) => { res.json({ status: "ok" }); });
>
> app.get("/jogadores", (req, res) => {
>   const jogo = typeof req.query.jogo === "string" ? req.query.jogo : undefined;
>   res.json(jogo ? jogadores.filter((j) => j.jogo === jogo) : jogadores);
> });
>
> app.get("/jogadores/:id", (req, res) => {
>   const jogador = jogadores.find((j) => j.id === Number(req.params.id));
>   if (!jogador) { res.status(404).json({ erro: "Jogador não encontrado" }); return; }
>   res.json(jogador);
> });
>
> app.post("/jogadores", (req, res) => {
>   const jogador = { id: proximoId++, nick: String(req.body.nick), jogo: String(req.body.jogo) };
>   jogadores.push(jogador);
>   res.status(201).location(`/jogadores/${jogador.id}`).json(jogador);
> });
>
> app.delete("/jogadores/:id", (req, res) => {
>   const i = jogadores.findIndex((j) => j.id === Number(req.params.id));
>   if (i === -1) { res.status(404).json({ erro: "Jogador não encontrado" }); return; }
>   jogadores.splice(i, 1);
>   res.status(204).end();
> });
>
> app.listen(Number(process.env.PORT ?? 3000));
> ```
> O `req.query.jogo` pode vir como texto, lista (`?jogo=a&jogo=b`) ou nem vir: por isso o `typeof`. O erro mais comum é tratar como texto direto e quebrar quando alguém manda o parâmetro repetido.

## Me teste

> [!question]- O que tem numa requisição HTTP e numa resposta?
> A requisição tem verbo, caminho, headers e às vezes um corpo. A resposta tem status, headers e às vezes um corpo.

> [!question]- Pra que serve o `app.use(express.json())`?
> Pra ler o corpo das requisições com `Content-Type: application/json` e colocar o objeto em `req.body`; sem ele, `req.body` fica `undefined`.

> [!question]- O que causa o erro "Cannot set headers after they are sent"?
> Responder duas vezes à mesma requisição, normalmente por faltar um `return` depois de uma resposta dentro de um `if`.

> [!question]- Por que um cálculo pesado numa rota trava a API inteira, segundo o [[Event Loop]]?
> Porque o Node roda o seu código numa thread só; enquanto o cálculo não termina, o event loop não consegue atender nenhuma outra requisição.

> [!question]+ Uma rota cria um jogador com sucesso. Qual resposta segue as convenções?
> - a) `res.json(jogador)` com status 200
> - b) `res.status(201).location("/jogadores/7").json(jogador)`
> - c) `res.status(204).json(jogador)`
> - d) `res.status(302).json(jogador)`
>
> > [!check]- Resposta
> > **b)** 201 Created, com o endereço do recurso novo no `Location` e o recurso no corpo. O 204 (c) é "sem conteúdo": não leva corpo.

## Consulta rápida

| Pra | Express |
|---|---|
| rota | `app.get/post/put/patch/delete(caminho, (req, res) => ...)` |
| parâmetro | `/jogadores/:id` → `req.params.id` |
| query | `?jogo=lol` → `req.query.jogo` |
| corpo JSON | `app.use(express.json())` → `req.body` |
| status + JSON | `res.status(201).json(obj)` |
| sem corpo | `res.status(204).end()` |

- [Guia do Express](https://expressjs.com/en/guide/routing.html): rotas, parâmetros e o objeto de resposta, com exemplos curtos.

## Conexões

**Antes:** [[Next.js]], [[HTTP]], [[Node.js]] · **Depois:** [[Rotas e Controllers]] · **Relacionados:** [[REST]], [[Event Loop]], [[Logs]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
