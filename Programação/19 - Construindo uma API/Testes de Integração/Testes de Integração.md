---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Upload de Arquivos]]"
  - "[[Vitest]]"
  - "[[Organização de Pastas de um Projeto]]"
proximo: "[[Documentação com OpenAPI]]"
relacionados:
  - "[[Testes Automatizados]]"
  - "[[Testes E2E com Playwright]]"
  - "[[Docker Compose]]"
  - "[[CI e CD com GitHub Actions]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Testes de Integração

> [!abstract] Por que isso importa
> O teste unitário do service prova que a regra está certa. Mas a API pode estar quebrada mesmo assim: a rota não foi registrada, o middleware de login ficou de fora, o esquema do Zod não bate com o que o front manda, o status volta 200 em vez de 201. O teste de integração faz uma requisição HTTP de verdade contra o seu app e confere a resposta, pegando exatamente esses erros de encaixe.

**Ao final, você consegue:**
- testar rotas com Supertest, sem abrir uma porta, conferindo status e corpo;
- deixar cada teste independente, com dados próprios e o estado limpo;
- decidir o que fica no teste de integração e o que fica no unitário.

## O ensaio geral

O gancho: o teste unitário é o **ensaio de cada músico** sozinho; o de integração é o **ensaio geral** com a banda inteira tocando junta. O violinista pode estar perfeito e a música sair errada porque entrou no tempo errado. No teste de integração, a requisição passa por tudo: middlewares, validação, controller, service e repository.

```bash
npm install -D supertest @types/supertest
```

```ts
// test/jogadores.test.ts
import request from "supertest";
import { describe, expect, test } from "vitest";
import { criarApp } from "../src/app.js";

describe("POST /jogadores", () => {
  test("cria o jogador e devolve 201 com Location", async () => {
    const app = criarApp({ jogadoresRepo: criarJogadoresRepositoryMemoria() });

    const res = await request(app)
      .post("/jogadores")
      .send({ nick: "Sova_do_Sul", jogo: "valorant" });

    expect(res.status).toBe(201);
    expect(res.headers.location).toBe(`/jogadores/${res.body.id}`);
    expect(res.body).toMatchObject({ nick: "Sova_do_Sul", jogo: "valorant" });
  });

  test("devolve 400 com os campos inválidos", async () => {
    const app = criarApp({ jogadoresRepo: criarJogadoresRepositoryMemoria() });
    const res = await request(app).post("/jogadores").send({ nick: "x" });

    expect(res.status).toBe(400);
    expect(res.body.erro.codigo).toBe("DADOS_INVALIDOS");
    expect(res.body.erro.detalhes.map((d: { campo: string }) => d.campo)).toEqual(expect.arrayContaining(["nick", "jogo"]));
  });
});
```

O Supertest recebe o `app` do Express e faz a requisição **sem abrir porta**: por isso a separação de `app.ts` e `server.ts` da nota [[Organização de Pastas de um Projeto]]. E o `criarApp` recebendo as dependências deixa cada teste escolher o repository.

## Cada teste com o seu mundo

O problema número um dos testes de integração é **um teste afetar o outro**: o teste A cria o nick "sova", e o teste B, que espera criar "sova" com sucesso, falha só quando roda depois do A. Regras:

- Cada teste cria os dados de que precisa (o "arrange").
- O estado é limpo entre os testes: um app novo com repository novo, ou, com banco real, apagar as tabelas no `beforeEach`.
- Nenhum teste depende da ordem dos outros.

```ts
let app: Express;
beforeEach(() => {
  app = criarApp({ jogadoresRepo: criarJogadoresRepositoryMemoria() });
});

async function criarJogador(nick = "Sova_do_Sul") {   // um ajudante pra preparar dados
  const res = await request(app).post("/jogadores").send({ nick, jogo: "valorant" });
  return res.body as Jogador;
}
```

> [!warning] Erro comum
> Testes de integração contra o banco de **desenvolvimento**. O `beforeEach` que limpa as tabelas apaga os dados que você estava usando, e os testes falham ou passam conforme o que você criou na mão ontem. Use um banco separado só pra testes (outro banco no mesmo Postgres do [[Docker Compose]], com `DATABASE_URL` própria no ambiente `test`).

## Com banco de verdade

Quando o Duos tiver PostgreSQL, o teste de integração ganha mais valor rodando contra um banco real (o repository em memória não pega um erro de SQL ou uma constraint esquecida). O fluxo:

1. Um banco `duos_test`, criado pelo Docker Compose.
2. Antes de todos os testes, rodar as migrations nele ([[Migrations e Seeds]]).
3. Antes de cada teste, apagar os dados (`TRUNCATE ... RESTART IDENTITY CASCADE`).

No CI, o GitHub Actions sobe um Postgres como serviço, e os mesmos testes rodam em cada push ([[CI e CD com GitHub Actions]]).

## O que testar aqui

| Teste de integração | Teste unitário do service |
|---|---|
| a rota existe e responde o status certo | as regras com todos os casos (compatibilidade, limites) |
| validação: 400 com os campos | cálculos e transformações |
| autenticação: 401 sem token, 403 sem permissão | |
| o formato da resposta que o front usa | |
| um caso feliz e os erros principais de cada rota | |

Não repita no teste de integração os 15 casos da regra de compatibilidade: um caso feliz e os erros de encaixe bastam. Os casos da regra ficam no unitário, que roda em milissegundos.

## Resumo

- Integração é o ensaio geral: a requisição passa por middlewares, validação, controller, service e repository.
- Supertest testa o `app` sem abrir porta; por isso `app.ts` separado de `server.ts`.
- Cada teste cria seus dados e começa com o estado limpo; nenhum depende da ordem.
- Banco real só de teste, com migrations e limpeza entre testes, nunca o de desenvolvimento.
- Integração confere status, validação, autenticação e formato; os casos da regra ficam no unitário.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/test/`.

**Desafio (40 min).** Escreva testes de integração pras rotas de jogadores e curtidas do Duos: criar (201 e 400), buscar (200 e 404), apagar (204, 401 sem token e 403 sendo outro jogador), e o fluxo do match (A curte B, B curte A, a segunda resposta tem `match: true`, e `GET /jogadores/:id/matches` mostra o outro). Use um ajudante pra criar jogadores.

> [!todo] Pronto quando
> - `npx vitest run` passa todos os testes, em qualquer ordem (`--sequence.shuffle`);
> - nenhum teste usa dados criados por outro teste;
> - tirar o `exigirLogin` da rota de apagar faz um teste falhar;
> - os testes rodam sem a API estar no ar.

> [!tip]- Dica
> O `--sequence.shuffle` do Vitest embaralha a ordem dos testes: se algum passar só numa ordem, ele depende de outro. Pro token falso da nota de middlewares, `.set("Authorization", "Bearer 1")`.

> [!success]- Solução
> ```ts
> describe("curtidas e match", () => {
>   let app: Express;
>   beforeEach(() => { app = criarApp({ jogadoresRepo: criarJogadoresRepositoryMemoria() }); });
>
>   const criar = async (nick: string) =>
>     (await request(app).post("/jogadores").send({ nick, jogo: "valorant" })).body as Jogador;
>
>   test("curtida mútua vira match", async () => {
>     const a = await criar("Ana_Suporte");
>     const b = await criar("Sova_do_Sul");
>
>     const primeira = await request(app).post(`/jogadores/${a.id}/curtidas`).set("Authorization", `Bearer ${a.id}`).send({ para: b.id });
>     expect(primeira.body.match).toBe(false);
>
>     const segunda = await request(app).post(`/jogadores/${b.id}/curtidas`).set("Authorization", `Bearer ${b.id}`).send({ para: a.id });
>     expect(segunda.status).toBe(201);
>     expect(segunda.body.match).toBe(true);
>
>     const matches = await request(app).get(`/jogadores/${a.id}/matches`).set("Authorization", `Bearer ${a.id}`);
>     expect(matches.body.map((j: Jogador) => j.id)).toEqual([b.id]);
>   });
>
>   test("não deixa apagar o perfil de outro jogador", async () => {
>     const a = await criar("Ana_Suporte");
>     const b = await criar("Sova_do_Sul");
>     const res = await request(app).delete(`/jogadores/${a.id}`).set("Authorization", `Bearer ${b.id}`);
>     expect(res.status).toBe(403);
>   });
> });
> ```
> O erro mais comum é criar o `app` uma vez só, fora do `beforeEach`: os jogadores de um teste continuam lá no próximo, e o nick repetido dá 409 em testes que deveriam passar.

## Me teste

> [!question]- O que um teste de integração pega que o unitário do service não pega?
> Erros de encaixe: rota não registrada, middleware faltando, validação que não bate com o corpo enviado, status ou formato de resposta errados.

> [!question]- Por que o Supertest precisa do `app` separado do `server.ts`?
> Porque ele faz as requisições direto no app do Express, sem abrir uma porta; se o arquivo que exporta o app também chamasse `listen`, cada teste tentaria ocupar a porta.

> [!question]- Como garantir que um teste não afete o outro?
> Cada teste cria os dados de que precisa, e o estado é limpo antes de cada um (app e repository novos, ou tabelas esvaziadas no banco de teste).

> [!question]- Pela pirâmide de [[Testes Automatizados]], onde ficam os 15 casos da regra de compatibilidade?
> Nos testes unitários do service, que são rápidos e precisos; o teste de integração cobre só um caso feliz e os erros de encaixe da rota.

> [!question]+ Seus testes de integração passam sozinhos, mas falham quando rodam todos juntos. Qual a causa mais provável?
> - a) O Supertest está desatualizado
> - b) Os testes compartilham estado (dados de um afetam o outro)
> - c) Falta o `await` no `listen`
> - d) O Vitest roda os testes rápido demais
>
> > [!check]- Resposta
> > **b)** É o sintoma clássico de estado compartilhado: um teste deixa dados que mudam o resultado do outro. Limpe o estado antes de cada teste e crie os dados dentro dele.

## Conexões

**Antes:** [[Upload de Arquivos]], [[Vitest]], [[Organização de Pastas de um Projeto]] · **Depois:** [[Documentação com OpenAPI]] · **Relacionados:** [[Testes Automatizados]], [[Testes E2E com Playwright]], [[Docker Compose]], [[CI e CD com GitHub Actions]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
