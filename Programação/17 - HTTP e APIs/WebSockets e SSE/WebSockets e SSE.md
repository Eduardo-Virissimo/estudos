---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[HTTP]]"
  - "[[Webhooks]]"
proximo: "[[Rate Limiting]]"
relacionados:
  - "[[DOM e Eventos]]"
  - "[[Padrões Comportamentais (Strategy, Observer e Command)]]"
  - "[[Event Loop]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# WebSockets e SSE

> [!abstract] Por que isso importa
> Chat, notificação de "deu match!", placar ao vivo, a barra de progresso de um upload processando: tudo que aparece na tela sem você recarregar precisa que o **servidor** fale primeiro. O HTTP comum não faz isso, porque só o cliente pergunta. WebSocket e SSE resolvem, cada um num cenário, e escolher o mais simples que serve é a decisão que mais importa.

**Ao final, você consegue:**
- explicar por que o HTTP comum não serve pra tempo real e o que cada alternativa faz;
- criar um endpoint de Server-Sent Events e consumir com `EventSource`;
- criar um chat simples com WebSocket e decidir quando usar um ou outro.

## Rádio e telefone

O gancho: **SSE é um rádio**, o servidor transmite e o navegador só escuta. **WebSocket é um telefone**: os dois falam e ouvem ao mesmo tempo, numa linha que fica aberta.

No HTTP comum, cada informação nova exige o cliente perguntar de novo. Antes dessas tecnologias, o truque era o **polling**: perguntar a cada poucos segundos "tem novidade?", gastando requisições quase sempre vazias e chegando atrasado.

| | Polling | SSE | WebSocket |
|---|---|---|---|
| Quem fala | cliente pergunta | servidor → cliente | os dois lados |
| Protocolo | HTTP comum | HTTP comum, resposta que não termina | protocolo próprio (`ws://`, `wss://`) |
| Reconexão | — | automática no navegador | você implementa |
| Bom pra | atualização rara | notificações, progresso, feed | chat, jogo, edição colaborativa |

## SSE: o servidor transmite

Server-Sent Events é uma resposta HTTP que **não termina**: o servidor vai escrevendo eventos nela. Como é HTTP comum, funciona com proxies, cookies e autenticação normais:

```ts
// Express: o cliente se inscreve e recebe "match" quando acontecer
app.get("/eventos", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();

  const cancelar = matches.inscrever(req.usuarioId, (match) => {
    res.write(`event: match\ndata: ${JSON.stringify(match)}\n\n`); // formato: linhas + linha vazia
  });
  req.on("close", cancelar); // o navegador fechou a aba: pare de enviar
});
```

```ts
// No navegador
const fonte = new EventSource("/eventos");
fonte.addEventListener("match", (e) => mostrarAviso(JSON.parse(e.data)));
```

O `EventSource` reconecta sozinho se a conexão cair. E o `inscrever` com cancelar é o Observer de [[Padrões Comportamentais (Strategy, Observer e Command)]].

## WebSocket: conversa nos dois sentidos

O WebSocket começa como uma requisição HTTP que pede pra "trocar de protocolo" e, a partir daí, vira uma conexão aberta onde os dois lados mandam mensagens quando quiserem. No Node, a biblioteca mais usada é a `ws`:

```ts
import { WebSocketServer, WebSocket } from "ws";

const servidor = new WebSocketServer({ port: 8080 });
servidor.on("connection", (socket) => {
  socket.on("message", (dados) => {
    // repassa a mensagem pra todos os conectados (um chat de sala única)
    for (const cliente of servidor.clients) {
      if (cliente.readyState === WebSocket.OPEN) cliente.send(dados.toString());
    }
  });
});
```

```ts
// No navegador
const ws = new WebSocket("ws://localhost:8080");
ws.addEventListener("message", (e) => adicionarNaTela(e.data));
formulario.addEventListener("submit", () => ws.send(campo.value));
```

> [!warning] Erro comum
> Escolher WebSocket pra algo em que só o servidor fala (notificações, progresso). Você ganha a complexidade de um protocolo separado (reconexão manual, proxies que precisam de configuração, autenticação fora do fluxo HTTP) sem precisar da conversa nos dois sentidos. Se o cliente só escuta, comece por SSE.

> [!warning] Erro comum
> Esquecer que a conexão é longa. Cada usuário conectado segura uma conexão aberta no servidor. Se você guarda os ouvintes num array e não remove quando a conexão fecha, a memória cresce até o servidor cair. Trate sempre o `close`.

## Resumo

- SSE é o rádio (servidor transmite, cliente escuta); WebSocket é o telefone (os dois falam).
- Polling é perguntar de tempos em tempos: simples, mas gasta requisições e chega atrasado.
- SSE é HTTP comum com resposta que não termina, com reconexão automática no navegador.
- WebSocket é um protocolo próprio, bidirecional: bom pra chat e jogos.
- Comece pelo mais simples que serve, e sempre trate o fechamento da conexão.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/tempo-real`, fora do repositório de estudos (você vai instalar o Express e a `ws`).

**Desafio (40 min).** Faça duas coisas pequenas no mesmo servidor. (1) Um endpoint SSE `/relogio` que manda a hora atual a cada segundo, e uma página que mostra o relógio atualizando sozinho. (2) Um chat com WebSocket: duas abas abertas, o que se digita numa aparece nas duas. Feche uma aba e confira no servidor que o ouvinte dela foi removido.

> [!todo] Pronto quando
> - o relógio atualiza sem recarregar a página, e volta sozinho se você reiniciar o servidor;
> - a mensagem digitada numa aba aparece na outra;
> - ao fechar uma aba, o servidor registra no console que a conexão fechou;
> - você sabe explicar por que o relógio usa SSE e o chat usa WebSocket.

> [!tip]- Dica
> No SSE, o `setInterval` precisa ser cancelado no `req.on("close")`, senão ele continua escrevendo numa conexão morta. Sirva a página HTML com `express.static`.

> [!success]- Solução
> ```js
> import express from "express";
> import { WebSocketServer, WebSocket } from "ws";
>
> const app = express();
> app.use(express.static("public"));
> app.get("/relogio", (req, res) => {
>   res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
>   res.flushHeaders();
>   const id = setInterval(() => res.write(`data: ${new Date().toLocaleTimeString("pt-BR")}\n\n`), 1000);
>   req.on("close", () => { clearInterval(id); console.log("relógio: conexão fechada"); });
> });
> app.listen(3000);
>
> const chat = new WebSocketServer({ port: 8080 });
> chat.on("connection", (s) => {
>   s.on("message", (m) => { for (const c of chat.clients) if (c.readyState === WebSocket.OPEN) c.send(m.toString()); });
>   s.on("close", () => console.log("chat: conexão fechada"));
> });
> ```
> O erro mais comum é esquecer a linha em branco no fim de cada evento SSE (`\n\n`): sem ela o navegador acha que o evento não terminou e não mostra nada.

## Me teste

> [!question]- Por que o HTTP comum não serve pra tempo real?
> Porque só o cliente inicia a conversa: o servidor não tem como mandar uma novidade sem que o cliente pergunte. O polling contorna isso perguntando o tempo todo, com desperdício e atraso.

> [!question]- Qual a diferença entre SSE e WebSocket?
> SSE é só do servidor pro cliente, sobre HTTP comum, com reconexão automática. WebSocket é bidirecional, num protocolo próprio, com os dois lados mandando mensagens quando quiserem.

> [!question]- Quando escolher SSE em vez de WebSocket?
> Quando só o servidor precisa falar: notificações, progresso de tarefa, feed de atualizações. É mais simples e aproveita tudo do HTTP.

> [!question]- Que padrão de [[Padrões Comportamentais (Strategy, Observer e Command)]] aparece quando cada conexão SSE se inscreve pra receber os matches?
> O Observer: cada conexão é um ouvinte inscrito; quando um match acontece, o servidor emite e todos os inscritos recebem; ao fechar, a inscrição é cancelada.

> [!question]+ Um painel mostra o progresso de um vídeo sendo processado no servidor. O navegador não manda nada, só recebe. O que usar?
> - a) WebSocket
> - b) SSE
> - c) Polling a cada 100 ms
> - d) Webhook pro navegador
>
> > [!check]- Resposta
> > **b)** Só o servidor fala, e SSE resolve sobre HTTP comum, com reconexão automática. WebSocket (a) funcionaria, mas com complexidade à toa; polling a cada 100 ms (c) faria dez requisições por segundo por usuário; e o navegador não tem uma URL pública pra receber webhook (d).

## Conexões

**Antes:** [[HTTP]], [[Webhooks]] · **Depois:** [[Rate Limiting]] · **Relacionados:** [[DOM e Eventos]], [[Padrões Comportamentais (Strategy, Observer e Command)]], [[Event Loop]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
