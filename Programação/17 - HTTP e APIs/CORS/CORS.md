---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[REST]]"
  - "[[HTTP]]"
proximo: "[[Webhooks]]"
relacionados:
  - "[[Middlewares]]"
  - "[[Fetch API]]"
  - "[[CSRF]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# CORS

> [!abstract] Por que isso importa
> Você sobe o front em `localhost:5173`, a API em `localhost:3000`, faz o primeiro `fetch`, e o console fica vermelho: *blocked by CORS policy*. No Postman funciona, no navegador não. É o erro mais comum de quem junta front e back pela primeira vez, e a correção errada (liberar tudo pra todo mundo) é uma brecha de segurança. Entender o porquê resolve em cinco minutos, do jeito certo.

**Ao final, você consegue:**
- explicar o que é uma origem e por que o navegador bloqueia chamadas entre origens;
- liberar o seu front na API com o header certo, sem abrir pra qualquer site;
- reconhecer uma requisição de preflight (`OPTIONS`) e por que ela acontece.

## O porteiro do prédio

O navegador é o **porteiro de um prédio**: por padrão, um morador (o site em `duos.dev`) não pode entrar no apartamento de outro (a API em `api.outro.com`) e sair com as coisas de lá. Pra isso, o dono do outro apartamento precisa deixar escrito na porta "pode deixar entrar quem vem do `duos.dev`". Esse bilhete é o CORS. Esse é o gancho: **quem libera é o servidor, e quem bloqueia é o navegador**.

Uma **origem** é a combinação de protocolo, domínio e porta:

```text
http://localhost:5173   e   http://localhost:3000   → origens diferentes (porta)
https://duos.dev        e   https://api.duos.dev    → origens diferentes (domínio)
https://duos.dev        e   http://duos.dev         → origens diferentes (protocolo)
```

A regra de segurança por trás se chama **mesma origem** (*same-origin policy*). Ela existe pra um site malicioso, aberto numa aba, não conseguir ler os dados do seu banco, que está logado em outra aba, usando os seus cookies.

## Liberar do jeito certo

O servidor libera dizendo, num header da resposta, quais origens podem ler:

```http
Access-Control-Allow-Origin: http://localhost:5173
```

No Express, o pacote `cors` faz isso:

```ts
import cors from "cors";

const origensPermitidas = (process.env.ORIGENS_PERMITIDAS ?? "").split(","); // vem do .env
app.use(cors({ origin: origensPermitidas, credentials: true }));
```

A lista de origens vem de uma [[Variáveis de Ambiente|variável de ambiente]], porque em desenvolvimento é `http://localhost:5173` e em produção é `https://duos.dev`.

> [!warning] Erro comum
> Resolver com `Access-Control-Allow-Origin: *` (ou `cors()` sem opções) numa API com login. Isso libera **qualquer site** a chamar a sua API pelo navegador do usuário. E se a API usa cookies, o `*` nem funciona junto com `credentials`. Libere só as origens que são suas.

> [!warning] Erro comum
> Tentar resolver CORS no front-end (um header no `fetch`, uma extensão do navegador). CORS é decidido pela resposta do **servidor**; nada no front libera. A extensão "desliga CORS" só esconde o problema no seu computador, e ele volta pra todo usuário.

## O preflight: a pergunta antes da pergunta

Pra algumas requisições, o navegador manda **antes** uma requisição `OPTIONS` perguntando se pode. É o **preflight**. Ele acontece quando a requisição não é "simples": um método como `PUT`, `PATCH` ou `DELETE`, um `Content-Type: application/json`, ou um header como `Authorization`. Ou seja, quase toda chamada de API moderna.

```http
OPTIONS /jogadores/7 HTTP/1.1
Origin: http://localhost:5173
Access-Control-Request-Method: PATCH
Access-Control-Request-Headers: authorization, content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE
Access-Control-Allow-Headers: authorization, content-type
```

Se a resposta autoriza, o navegador manda o `PATCH` de verdade. O pacote `cors` já responde os preflights sozinho. Na aba Network, você vê as duas requisições, e é ali que se descobre qual header faltou.

> [!info]- Aprofundamento: por que o Postman não reclama
> CORS é uma proteção **do navegador**, pra proteger o usuário de sites maliciosos. O Postman, o `curl` e outro servidor não aplicam essa regra, por isso a mesma chamada funciona neles. Isso também mostra que CORS não protege a sua API de ataques diretos: pra isso existem autenticação e [[Rate Limiting]].

## Resumo

- O navegador é o porteiro: bloqueia leitura entre origens, e quem libera é o servidor, com um header.
- Origem é protocolo + domínio + porta; mudar qualquer um muda a origem.
- Libere só as suas origens, vindas de variável de ambiente; nunca `*` numa API com login.
- Nada no front resolve CORS; a correção é sempre na resposta do servidor.
- Requisição com JSON, `Authorization` ou PUT/PATCH/DELETE gera um preflight `OPTIONS` antes.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/cors`, fora do repositório de estudos (você vai instalar o Express e o pacote `cors`).

**Desafio (30 min).** Crie uma API mínima com Express na porta 3000 com `GET /ping` e `PATCH /ping`. Crie um `index.html` servido em outra porta (`npx serve -l 5173`) que chama as duas rotas com `fetch`, mandando `Content-Type: application/json`. Veja o erro de CORS no console, depois libere **só** `http://localhost:5173` com o pacote `cors`. Abra a aba Network e ache o preflight do `PATCH`.

> [!todo] Pronto quando
> - antes da correção, o console mostra o erro de CORS e o Postman funciona normalmente;
> - depois, as duas chamadas funcionam no navegador;
> - servindo o HTML numa terceira porta (por exemplo, 8080), ele volta a ser bloqueado;
> - você achou a requisição `OPTIONS` na aba Network e viu os headers `Access-Control-Allow-*`.

> [!tip]- Dica
> `npm init -y && npm install express cors`. Pra a API rodar em ESM, adicione `"type": "module"` no `package.json` (ou use `npx tsx`). O `fetch` do HTML precisa usar a URL completa: `http://localhost:3000/ping`.

> [!success]- Solução
> ```js
> // api.js
> import express from "express";
> import cors from "cors";
>
> const app = express();
> app.use(cors({ origin: ["http://localhost:5173"] }));
> app.use(express.json());
> app.get("/ping", (req, res) => res.json({ ok: true }));
> app.patch("/ping", (req, res) => res.json({ recebido: req.body }));
> app.listen(3000, () => console.log("API em http://localhost:3000"));
> ```
> ```html
> <!-- index.html -->
> <script type="module">
>   console.log(await (await fetch("http://localhost:3000/ping")).json());
>   const r = await fetch("http://localhost:3000/ping", {
>     method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ a: 1 }),
>   });
>   console.log(await r.json());
> </script>
> ```
> O erro mais comum é registrar o `cors()` depois das rotas: o Express roda os middlewares na ordem, e as rotas respondem sem os headers. O `app.use(cors(...))` vem antes ([[Middlewares]]).

## Me teste

> [!question]- O que é uma origem?
> A combinação de protocolo, domínio e porta. `http://localhost:3000` e `http://localhost:5173` são origens diferentes.

> [!question]- Quem bloqueia e quem libera no CORS?
> O navegador bloqueia; o servidor libera, com o header `Access-Control-Allow-Origin` na resposta.

> [!question]- O que é o preflight e quando ele acontece?
> Uma requisição `OPTIONS` que o navegador manda antes da real, perguntando se pode. Acontece em requisições não simples: métodos como PUT, PATCH e DELETE, corpo JSON ou headers como `Authorization`.

> [!question]- Por que a lista de origens permitidas deve vir de uma [[Variáveis de Ambiente|variável de ambiente]]?
> Porque muda entre ambientes (localhost em desenvolvimento, o domínio real em produção), e o mesmo código precisa funcionar nos dois sem edição.

> [!question]+ A chamada funciona no Postman e falha no navegador com erro de CORS. Onde está a correção?
> - a) No `fetch` do front, adicionando um header
> - b) Numa extensão do navegador que desliga o CORS
> - c) No servidor, liberando a origem do front na resposta
> - d) Trocando GET por POST
>
> > [!check]- Resposta
> > **c)** CORS é decidido pela resposta do servidor. O Postman funciona porque não aplica a regra, que é do navegador. A extensão (b) só esconde o problema no seu computador.

## Conexões

**Antes:** [[REST]], [[HTTP]] · **Depois:** [[Webhooks]] · **Relacionados:** [[Middlewares]], [[Fetch API]], [[CSRF]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
