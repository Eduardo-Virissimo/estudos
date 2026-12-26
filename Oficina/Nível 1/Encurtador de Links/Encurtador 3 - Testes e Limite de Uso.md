---
tipo: etapa
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Encurtador 2 - API HTTP]]"
  - "[[Testes de Integração]]"
proximo: "[[Encurtador 4 - Docker e Deploy]]"
relacionados:
  - "[[Rate Limiting]]"
  - "[[TDD (Test Driven Development)]]"
projeto:
  - "[[Encurtador de Links]]"
tags:
  - oficina/encurtador
nivel: escrito
revisado:
---

# Encurtador 3 - Testes e Limite de Uso

> [!abstract] Por que isso importa
> Um encurtador aberto na internet vira ferramenta de spam em poucos dias. Esta etapa põe um freio e, antes disso, uma rede: testes que sobem a API de verdade e conferem o que sai por ela.

**Ao final, você consegue:**
- testar uma API pela rede, sem porta fixa;
- limitar pedidos por IP;
- explicar quando esse limite deixa de funcionar.

## O limite

**`src/limite.ts`**

```ts
import type { RequestHandler } from "express";

/** Aceita `maximo` pedidos por IP a cada `janelaMs`. Passou disso, responde 429. */
export function limitar(maximo: number, janelaMs: number): RequestHandler {
  const contagem = new Map<string, { pedidos: number; fim: number }>();

  return (req, res, next) => {
    const agora = Date.now();
    // Sem esta limpeza, o Map guardaria todo IP que já passou por aqui.
    if (contagem.size > 10_000) for (const [ip, c] of contagem) if (c.fim <= agora) contagem.delete(ip);

    const ip = req.ip ?? "desconhecido";
    let atual = contagem.get(ip);
    if (!atual || atual.fim <= agora) {
      atual = { pedidos: 0, fim: agora + janelaMs };
      contagem.set(ip, atual);
    }
    atual.pedidos++;

    if (atual.pedidos > maximo) {
      res.set("Retry-After", String(Math.ceil((atual.fim - agora) / 1000)));
      res.status(429).json({ erro: "Muitos links em pouco tempo. Tente de novo daqui a pouco." });
      return;
    }
    next();
  };
}
```

É a **janela fixa**: um contador por IP que zera quando a janela acaba. O defeito conhecido é a virada: dá pra gastar o limite no último segundo de uma janela e de novo no primeiro da seguinte. Pra conter abuso, basta. Outras formas estão em [[Rate Limiting]].

Duas consequências de guardar na memória: reiniciar zera a contagem, e com **duas cópias** do serviço cada uma conta sozinha. Nesse ponto, o contador precisa ir pra um lugar comum, como o Redis.

## Ligar na rota

Em `src/app.ts`, o limite entra só na criação. Redirecionar continua livre, porque é o uso normal.

```ts
import { limitar } from "./limite.ts";

export interface Opcoes {
  links: Links;
  base: string;
  /** Quantos links um IP pode criar por minuto. */
  porMinuto?: number;
}

export function criarApp({ links, base, porMinuto = 20 }: Opcoes): Express {
```

```ts
app.post("/api/links", limitar(porMinuto, 60_000), (req, res) => {
```

## Testar pela rede

**`test/api.test.ts`**

```ts
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { criarApp } from "../src/app.ts";
import { Links } from "../src/links.ts";

let servidor: Server;
let links: Links;
let base: string;

before(async () => {
  links = new Links(":memory:");
  servidor = criarApp({ links, base: "https://curto.test", porMinuto: 5 }).listen(0); // 0 = qualquer porta livre
  await new Promise((pronto) => servidor.once("listening", pronto));
  base = `http://localhost:${(servidor.address() as AddressInfo).port}`;
});

after(() => {
  servidor.close();
  links.fechar();
});

const criar = (corpo: string) =>
  fetch(`${base}/api/links`, { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo });

test("cria, redireciona e conta o acesso", async () => {
  const resposta = await criar(JSON.stringify({ url: "https://exemplo.com/pagina" }));
  assert.equal(resposta.status, 201);
  const link = await resposta.json();
  assert.equal(link.curto, `https://curto.test/${link.codigo}`);

  const ida = await fetch(`${base}/${link.codigo}`, { redirect: "manual" });
  assert.equal(ida.status, 302);
  assert.equal(ida.headers.get("location"), "https://exemplo.com/pagina");

  const consulta = await fetch(`${base}/api/links/${link.codigo}`);
  assert.equal((await consulta.json()).acessos, 1);
});

test("url inválida é 422 e JSON quebrado é 400", async () => {
  assert.equal((await criar(JSON.stringify({ url: "javascript:alert(1)" }))).status, 422);
  assert.equal((await criar("{url:")).status, 400);
});

test("código que não existe é 404", async () => {
  assert.equal((await fetch(`${base}/nada`)).status, 404);
  assert.equal((await fetch(`${base}/api/links/nada`)).status, 404);
});

test("passou do limite: 429 com Retry-After", async () => {
  let ultima = await criar("{}");
  for (let i = 0; i < 5; i++) ultima = await criar("{}");
  assert.equal(ultima.status, 429);
  assert.ok(Number(ultima.headers.get("retry-after")) > 0);
});
```

- **`listen(0)`** pede ao sistema uma porta livre. Com porta fixa, o teste falha se o `npm run dev` estiver aberto.
- **`redirect: "manual"`** impede o `fetch` de seguir o redirecionamento e bater no site de verdade.
- **O limite é 5 no teste**, pra não precisar de vinte pedidos.

O teste do limite vem por último de propósito: ele esgota a cota do IP, e um teste de criação depois dele receberia 429.

## Confira

- `npm test` mostra 15 testes passando, em menos de um segundo.
- Apague o `limitar(...)` da rota: só o teste do 429 pode falhar. Desfaça e faça o commit.
- Troque o 302 por 301 e rode de novo. O teste acusa, e essa decisão deixa de depender da memória de alguém.

## Me teste

> [!question]- Por que `listen(0)` e não `listen(3000)` no teste?
> O zero pede qualquer porta livre. Uma porta fixa falha se já houver algo nela, e impede rodar dois testes ao mesmo tempo.

> [!question]- O serviço passou a rodar em três cópias. O que acontece com o limite de 20 por minuto?
> Cada cópia conta na própria memória, então um IP pode chegar a 60. O contador precisa ficar num lugar compartilhado, como o Redis.

> [!question]+ Pra que serve o cabeçalho `Retry-After`?
> - a) diz em quantos segundos tentar de novo
> - b) bloqueia o IP
> - c) repete o pedido sozinho
> - d) identifica o servidor
>
> > [!check]- Resposta
> > **a)** Um cliente educado lê o valor e espera. A c) não acontece: o cabeçalho só informa, e quem decide é o cliente.

## Conexões

**Antes:** [[Encurtador 2 - API HTTP]], [[Testes de Integração]] · **Depois:** [[Encurtador 4 - Docker e Deploy]] · **Relacionados:** [[Rate Limiting]], [[TDD (Test Driven Development)]] · **Projeto:** [[Encurtador de Links]]
