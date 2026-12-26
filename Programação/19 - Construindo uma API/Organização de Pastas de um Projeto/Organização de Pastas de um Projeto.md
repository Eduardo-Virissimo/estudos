---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Middlewares]]"
  - "[[Repository]]"
  - "[[Dependency Injection]]"
proximo: "[[Tratamento de Erros na API]]"
relacionados:
  - "[[MVC e Arquitetura em Camadas]]"
  - "[[Clean Architecture e Hexagonal]]"
  - "[[Acoplamento e Coesão]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Organização de Pastas de um Projeto

> [!abstract] Por que isso importa
> Abrir um projeto e saber onde está cada coisa é metade do trabalho de manutenção. Uma API sem organização vira o arquivo `server.ts` de duas mil linhas, ou pastas genéricas (`utils/`, `helpers/`) onde tudo vai parar. Existe um jeito comum de organizar APIs em camadas que você vai reconhecer em quase toda empresa, e que deixa cada parte testável sozinha.

**Ao final, você consegue:**
- separar uma API em três camadas (rotas/controllers, services, repositories) e dizer o que vai em cada uma;
- escolher entre organizar por camada ou por recurso;
- montar as dependências num ponto só, sem as camadas se conhecerem diretamente.

## A cozinha do restaurante

O gancho: uma API organizada é a **cozinha de um restaurante** com estações. O **garçom** (controller) anota o pedido e entrega o prato, sem cozinhar. O **cozinheiro** (service) segue a receita e decide o que fazer. O **estoquista** (repository) busca e guarda os ingredientes na despensa (o banco). O garçom não entra na despensa; o estoquista não sabe nada de clientes.

| Camada | Sabe de | Não sabe de |
|---|---|---|
| **controller** | HTTP: `req`, `res`, status | SQL, regras de negócio |
| **service** | regras de negócio | HTTP, SQL |
| **repository** | o banco (SQL, Prisma) | HTTP, regras |

Cada camada só chama a **de baixo**: controller → service → repository. Nunca o contrário.

## Por camada ou por recurso

Dois jeitos de arrumar as pastas:

```text
Por camada (comum em tutoriais)        Por recurso (melhor quando cresce)
src/                                   src/
  controllers/                           jogadores/
    jogadores.controller.ts                jogadores.routes.ts
    matches.controller.ts                  jogadores.controller.ts
  services/                                jogadores.service.ts
    jogadores.service.ts                   jogadores.repository.ts
    matches.service.ts                     jogadores.schemas.ts
  repositories/                            jogadores.service.test.ts
    ...                                  matches/
                                           ...
                                         compartilhado/
                                           erros.ts
                                           middlewares/
                                         config/
                                           env.ts
                                         app.ts
                                         server.ts
```

Por recurso, tudo que muda junto fica junto: mexer em "jogadores" é abrir uma pasta só. Por camada, cada mudança passa por quatro pastas. Pra uma API que vai crescer, prefira **por recurso**, com as camadas como arquivos dentro dele.

E separe `app.ts` (monta o Express: middlewares e rotas) de `server.ts` (só chama `app.listen`). Assim os testes importam o `app` sem abrir uma porta ([[Testes de Integração]]).

## Montar as peças num lugar só

O service precisa de um repository, mas não deve criar o próprio. Ele **recebe** pronto ([[Dependency Injection]]), e um único ponto, perto do `app.ts`, monta tudo:

```ts
// jogadores/jogadores.service.ts
export function criarJogadoresService(repo: JogadoresRepository) {
  return {
    async criar(dados: NovoJogador) {
      if (await repo.buscarPorNick(dados.nick)) throw new ErroConflito("Nick em uso");
      return repo.criar(dados);
    },
  };
}

// app.ts: a "composição", onde as peças se encontram
const jogadoresRepo = criarJogadoresRepositoryPrisma(prisma);
const jogadoresService = criarJogadoresService(jogadoresRepo);
app.use("/jogadores", criarJogadoresRouter(jogadoresService));
```

No teste do service, você passa um repository em memória, sem banco ([[Repository]]). Trocar Prisma por outra coisa mexe só no repository e numa linha do `app.ts`.

> [!warning] Erro comum
> A pasta `utils/` (ou `helpers/`) que vira gaveta de bagunça: formatação de data, regra de match, função de banco, tudo junto porque "é útil". Se uma função pertence a um recurso, ela vai na pasta dele. Só vai pra `compartilhado/` o que é usado por vários recursos e não pertence a nenhum.

> [!warning] Erro comum
> Criar todas as camadas pra um recurso trivial, com um service que só repassa (`listar() { return repo.listar(); }`). Camadas existem pra separar responsabilidades que existem. Se não há regra nenhuma, um service fino é aceitável, mas não invente abstrações "pro futuro" ([[DRY, KISS e YAGNI]]).

## Resumo

- A cozinha: o garçom (controller) fala HTTP, o cozinheiro (service) aplica as regras, o estoquista (repository) fala com o banco.
- Cada camada só chama a de baixo, e o service não conhece `req`, `res` nem SQL.
- Organize por recurso (uma pasta por recurso, com as camadas dentro) quando a API cresce.
- `app.ts` monta o Express, `server.ts` só sobe; as dependências são montadas num ponto só.
- `utils/` não é gaveta de bagunça, e camada sem responsabilidade é só burocracia.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/src/`.

**Desafio (30 min).** Reorganize a API do Duos por recurso, com as três camadas em cada um. O repository ainda é em memória, mas agora atrás de uma interface `JogadoresRepository`, e o service o recebe por parâmetro. Separe `app.ts` de `server.ts` e escreva um teste unitário do service de curtidas usando um repository falso.

> [!todo] Pronto quando
> - nenhum arquivo de service importa `express`, e nenhum controller acessa o array de dados direto;
> - o `server.ts` tem no máximo 5 linhas;
> - o teste do service roda com `npx vitest` sem subir servidor;
> - você consegue explicar onde entraria o Prisma sem mexer em service nem controller.

> [!tip]- Dica
> A interface do repository descreve só o que o service usa (`buscarPorId`, `buscarPorNick`, `criar`, `listar`), não "tudo que um banco faz". Isso deixa o repository falso do teste pequeno.

> [!success]- Solução
> ```ts
> // jogadores/jogadores.repository.ts
> export interface JogadoresRepository {
>   buscarPorId(id: number): Promise<Jogador | undefined>;
>   buscarPorNick(nick: string): Promise<Jogador | undefined>;
>   criar(dados: NovoJogador): Promise<Jogador>;
> }
>
> export function criarJogadoresRepositoryMemoria(): JogadoresRepository {
>   const dados: Jogador[] = [];
>   let proximo = 1;
>   return {
>     async buscarPorId(id) { return dados.find((j) => j.id === id); },
>     async buscarPorNick(nick) { return dados.find((j) => j.nick === nick); },
>     async criar(novo) { const j = { id: proximo++, ...novo }; dados.push(j); return j; },
>   };
> }
>
> // jogadores/jogadores.service.test.ts
> test("não cria dois jogadores com o mesmo nick", async () => {
>   const service = criarJogadoresService(criarJogadoresRepositoryMemoria());
>   await service.criar({ nick: "sova", jogo: "valorant" });
>   await expect(service.criar({ nick: "sova", jogo: "lol" })).rejects.toThrow("Nick em uso");
> });
>
> // server.ts
> import { app } from "./app.js";
> app.listen(Number(process.env.PORT ?? 3000));
> ```
> O repository em memória serve pros testes e pra rodar a API enquanto o banco não chega. O erro mais comum é o service importar o repository concreto (`import { repo } from "./jogadores.repository"`): aí o teste não tem como trocar por outro.

## Me teste

> [!question]- O que cada camada (controller, service, repository) sabe?
> O controller sabe de HTTP; o service, das regras de negócio; o repository, do banco. Nenhuma conhece os detalhes das outras.

> [!question]- Por que organizar por recurso em vez de por camada quando a API cresce?
> Porque o que muda junto fica junto: mexer em um recurso é abrir uma pasta só, em vez de passar por várias pastas de camadas.

> [!question]- Por que separar `app.ts` de `server.ts`?
> Pra os testes importarem o app montado sem abrir uma porta de rede; só o `server.ts` chama o `listen`.

> [!question]- O que o service ganha recebendo o repository por parâmetro, segundo [[Dependency Injection]]?
> Pode ser testado com um repository falso em memória, e trocar a forma de acessar o banco não muda o service.

> [!question]+ Uma função verifica se dois jogadores deram match. Onde ela deve ficar?
> - a) No controller de curtidas
> - b) No service de curtidas
> - c) Em `utils/helpers.ts`
> - d) No repository, dentro do SQL
>
> > [!check]- Resposta
> > **b)** É regra de negócio do recurso curtidas. No controller (a), ficaria presa ao HTTP; em `utils` (c), longe de quem a usa; escondida no SQL (d), difícil de testar e de achar.

## Conexões

**Antes:** [[Middlewares]], [[Repository]], [[Dependency Injection]] · **Depois:** [[Tratamento de Erros na API]] · **Relacionados:** [[MVC e Arquitetura em Camadas]], [[Clean Architecture e Hexagonal]], [[Acoplamento e Coesão]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
