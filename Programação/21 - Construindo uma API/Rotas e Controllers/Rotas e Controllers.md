---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Servidor HTTP com Node.js]]"
  - "[[REST]]"
proximo: "[[Middlewares]]"
relacionados:
  - "[[Modularização]]"
  - "[[Organização de Pastas de um Projeto]]"
  - "[[MVC e Arquitetura em Camadas]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Rotas e Controllers

> [!abstract] Por que isso importa
> Com cinco rotas num arquivo só, tudo bem. Com trinta, o `server.ts` vira um arquivo de mil linhas onde ninguém acha nada. Separar as rotas por recurso e tirar a lógica de dentro delas é o primeiro passo de qualquer API que cresce, e é o formato que você vai encontrar em quase todo projeto Express de empresa.

**Ao final, você consegue:**
- agrupar rotas por recurso com `express.Router` e montar com um prefixo;
- separar a rota (o endereço) do controller (quem trata a requisição);
- desenhar as rotas de um recurso seguindo as convenções de REST.

## A recepção e os departamentos

O gancho: a **rota** é a **recepcionista**, que só sabe dizer "pedido de jogador? departamento de jogadores, sala 3". O **controller** é o **funcionário da sala**: ele lê o pedido, faz o trabalho (ou chama quem faz) e devolve a resposta. A recepcionista não resolve nada; o funcionário não decide quem atende o quê.

```ts
// src/jogadores/jogadores.routes.ts
import { Router } from "express";
import * as controller from "./jogadores.controller.js";

export const jogadoresRouter = Router();

jogadoresRouter.get("/", controller.listar);
jogadoresRouter.get("/:id", controller.buscarPorId);
jogadoresRouter.post("/", controller.criar);
jogadoresRouter.patch("/:id", controller.atualizar);
jogadoresRouter.delete("/:id", controller.remover);
```

```ts
// src/app.ts
import { jogadoresRouter } from "./jogadores/jogadores.routes.js";
import { matchesRouter } from "./matches/matches.routes.js";

app.use("/jogadores", jogadoresRouter);   // tudo do router fica sob /jogadores
app.use("/matches", matchesRouter);
```

Com o prefixo no `app.use`, o router só escreve `/` e `/:id`. Mudar `/jogadores` pra `/v1/jogadores` é uma linha.

## O controller: traduzir HTTP

O controller traduz entre o mundo HTTP e o resto do código: tira os dados da requisição, chama quem faz o trabalho e transforma o resultado em resposta.

```ts
// src/jogadores/jogadores.controller.ts
import type { Request, Response } from "express";
import * as service from "./jogadores.service.js";

export async function buscarPorId(req: Request, res: Response) {
  const jogador = await service.buscarPorId(Number(req.params.id));
  if (!jogador) {
    res.status(404).json({ erro: "Jogador não encontrado" });
    return;
  }
  res.json(jogador);
}

export async function criar(req: Request, res: Response) {
  const jogador = await service.criar(req.body);
  res.status(201).location(`/jogadores/${jogador.id}`).json(jogador);
}
```

A regra de negócio (pode ou não criar, o que calcular) fica no **service**, que não sabe nada de `req` e `res`. Essa divisão é o assunto de [[Organização de Pastas de um Projeto]], e é o que deixa a regra testável sem HTTP.

> [!warning] Erro comum
> O controller gordo: validação, regra de negócio, SQL e formatação da resposta, tudo dentro da função da rota. Funciona, mas a regra não pode ser reusada (nem por outra rota, nem por um job) e só dá pra testar subindo um servidor. Se o controller tem mais de 15 linhas, provavelmente tem regra que deveria estar num service.

## Desenhando as rotas de um recurso

As convenções de [[REST]], aplicadas:

| Ação | Verbo e caminho | Sucesso |
|---|---|---|
| listar | `GET /jogadores` | 200 |
| buscar um | `GET /jogadores/:id` | 200 (404 se não existe) |
| criar | `POST /jogadores` | 201 + `Location` |
| alterar parte | `PATCH /jogadores/:id` | 200 |
| remover | `DELETE /jogadores/:id` | 204 |
| sub-recurso | `GET /jogadores/:id/matches` | 200 |
| ação que não é CRUD | `POST /jogadores/:id/curtidas` | 201 |

Substantivos no plural, sem verbo no caminho: não `/criarJogador` nem `/getJogadores`. O verbo HTTP já diz a ação.

> [!warning] Erro comum
> A ordem das rotas importa no Express: ele usa a **primeira** que combina. `router.get("/:id", ...)` declarada antes de `router.get("/ranking", ...)` faz `/jogadores/ranking` cair na rota de id, com `id = "ranking"`. Declare as rotas fixas antes das com parâmetro.

## Resumo

- A rota é a recepcionista (diz quem atende); o controller é o funcionário (traduz o HTTP e chama o service).
- `express.Router` agrupa as rotas de um recurso; `app.use("/jogadores", router)` dá o prefixo.
- Controller magro: tira dados da requisição, chama o service, monta a resposta. A regra fica no service.
- Rotas REST: substantivo no plural, verbo HTTP dizendo a ação, status certo pra cada uma.
- O Express usa a primeira rota que combina: rotas fixas antes de `/:id`.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (35 min).** Reorganize a API da nota anterior: uma pasta por recurso (`jogadores/`, `curtidas/`) com `*.routes.ts`, `*.controller.ts` e `*.service.ts` (o service ainda usa o array em memória). Acrescente `POST /jogadores/:id/curtidas`, que registra a curtida e responde `{ match: true }` se o outro jogador já tinha curtido de volta, e `GET /jogadores/:id/matches`.

> [!todo] Pronto quando
> - o `app.ts` só monta os routers, sem nenhuma rota escrita nele;
> - nenhum service importa `express` nem recebe `req` ou `res`;
> - curtir A → B e depois B → A faz a segunda resposta ter `match: true`;
> - `GET /jogadores/2/matches` mostra o jogador 1 depois do match.

> [!tip]- Dica
> Guarde as curtidas como pares `{ de, para }`. Há match quando existe `{ de: para, para: de }`. A regra de "é match?" é perfeita pra um teste unitário no service, sem HTTP.

> [!success]- Solução
> ```ts
> // curtidas/curtidas.service.ts
> const curtidas: { de: number; para: number }[] = [];
>
> export function curtir(de: number, para: number) {
>   if (!curtidas.some((c) => c.de === de && c.para === para)) curtidas.push({ de, para });
>   return { match: curtidas.some((c) => c.de === para && c.para === de) };
> }
>
> export function matchesDe(id: number) {
>   return curtidas
>     .filter((c) => c.de === id && curtidas.some((v) => v.de === c.para && v.para === id))
>     .map((c) => c.para);
> }
>
> // curtidas/curtidas.controller.ts
> export function curtir(req: Request, res: Response) {
>   const resultado = service.curtir(Number(req.params.id), Number(req.body.para));
>   res.status(201).json(resultado);
> }
>
> // jogadores/jogadores.routes.ts
> jogadoresRouter.get("/:id/matches", controller.matches);
> jogadoresRouter.post("/:id/curtidas", curtidasController.curtir);
> ```
> Repare que curtir duas vezes não cria duas curtidas (a checagem antes do `push`): uma ação repetida não deve duplicar dados. O erro mais comum é esquecer isso e ter matches duplicados na lista.

## Me teste

> [!question]- Qual a diferença entre rota e controller?
> A rota liga o verbo e o caminho a uma função; o controller é essa função, que lê a requisição, chama o service e monta a resposta.

> [!question]- O que fica no service e não no controller?
> A regra de negócio: decidir o que pode, calcular, chamar o banco. O service não conhece `req` nem `res`, e por isso pode ser reusado e testado sem HTTP.

> [!question]- Por que `/jogadores/ranking` pode cair na rota `/jogadores/:id`?
> Porque o Express usa a primeira rota que combina, e `:id` aceita qualquer texto; se a rota de id foi declarada antes, `ranking` vira o id.

> [!question]- Que ideia de [[Modularização]] aparece ao dividir as rotas por recurso?
> Cada módulo tem uma responsabilidade e esconde os detalhes: o `app.ts` só conhece os routers, sem saber como cada recurso trata as requisições.

> [!question]+ Qual destas rotas segue as convenções de REST pra criar um jogador?
> - a) `GET /criarJogador?nick=sova`
> - b) `POST /jogadores/criar`
> - c) `POST /jogadores`
> - d) `PUT /jogador/novo`
>
> > [!check]- Resposta
> > **c)** O caminho é o recurso, no plural, e o verbo POST já diz "criar". Verbos no caminho (a, b, d) repetem o que o método HTTP já informa.

## Conexões

**Antes:** [[Servidor HTTP com Node.js]], [[REST]] · **Depois:** [[Middlewares]] · **Relacionados:** [[Modularização]], [[Organização de Pastas de um Projeto]], [[MVC e Arquitetura em Camadas]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
