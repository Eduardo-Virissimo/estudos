---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Transações e ACID]]"
  - "[[Repository]]"
  - "[[JOIN]]"
proximo: "[[Migrations e Seeds]]"
relacionados:
  - "[[Problema N+1]]"
  - "[[Generics]]"
  - "[[Organização de Pastas de um Projeto]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# ORM e Prisma

> [!abstract] Por que isso importa
> Escrever SQL à mão em toda consulta funciona, mas o TypeScript não sabe o que volta do banco: você escreve `jogador.nik` e só descobre o erro em produção. Um ORM resolve isso gerando um cliente tipado a partir do schema do banco. O Prisma é o ORM mais usado em projetos Node com TypeScript, e saber o que ele faz por baixo é o que evita os problemas de performance que ele esconde.

**Ao final, você consegue:**
- explicar o que um ORM faz e o que ele esconde;
- descrever tabelas e relações no `schema.prisma` e gerar o cliente;
- fazer consultas, relações e transações com o cliente tipado do Prisma.

## O tradutor simultâneo

O gancho: o ORM (*Object-Relational Mapper*) é um **tradutor simultâneo** entre o seu código e o banco. Você fala TypeScript (objetos e métodos), ele traduz pra SQL, manda pro banco e traduz a resposta de volta em objetos tipados.

```ts
// Você escreve:
const jogador = await prisma.jogador.findUnique({ where: { nick: "Sova_do_Sul" } });
// O Prisma manda: SELECT ... FROM "jogadores" WHERE "nick" = $1 LIMIT 1
// E jogador tem o tipo { id: number; nick: string; ... } | null
```

O ganho é a segurança de tipos e menos código repetitivo. O custo é que o SQL fica escondido: uma linha inocente pode virar 100 consultas ([[Problema N+1]]). Um bom tradutor não dispensa você de entender a língua de destino.

## O schema: a fonte da verdade

O `prisma/schema.prisma` descreve as tabelas e as relações:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Jogador {
  id        Int       @id @default(autoincrement())
  nick      String    @unique
  regiao    String
  criadoEm  DateTime  @default(now()) @map("criado_em")
  jogos     JogadorJogo[]
  curtidas  Curtida[] @relation("curtidasFeitas")
  curtidoPor Curtida[] @relation("curtidasRecebidas")

  @@map("jogadores")
}

model Curtida {
  deId      Int      @map("de_id")
  paraId    Int      @map("para_id")
  de        Jogador  @relation("curtidasFeitas", fields: [deId], references: [id], onDelete: Cascade)
  para      Jogador  @relation("curtidasRecebidas", fields: [paraId], references: [id], onDelete: Cascade)
  criadaEm  DateTime @default(now()) @map("criada_em")

  @@id([deId, paraId])
  @@index([paraId])
  @@map("curtidas")
}
```

Os `@map` e `@@map` deixam o código em camelCase e o banco em snake_case. O `@@index([paraId])` cria o índice da chave estrangeira que o Postgres não cria sozinho ([[Índices e EXPLAIN]]).

```bash
npm install -D prisma && npm install @prisma/client
npx prisma migrate dev --name inicial   # cria a migration e aplica (próxima nota)
npx prisma generate                     # gera o cliente tipado (o migrate já chama)
npx prisma studio                       # interface no navegador pra ver os dados
```

## Consultas do dia a dia

```ts
// Criar
const ana = await prisma.jogador.create({ data: { nick: "Ana_Suporte", regiao: "br" } });

// Listar com filtro, ordem e paginação
const lista = await prisma.jogador.findMany({
  where: { regiao: "br", nick: { contains: "sup", mode: "insensitive" } },
  orderBy: { criadoEm: "desc" },
  skip: 20,
  take: 20,
  select: { id: true, nick: true },   // só as colunas que você usa
});

// Atualizar e apagar
await prisma.jogador.update({ where: { id: 7 }, data: { regiao: "na" } });
await prisma.jogador.delete({ where: { id: 7 } });

// Relações: traz os jogos junto, num JOIN (ou numa segunda consulta em lote)
const comJogos = await prisma.jogador.findUnique({
  where: { id: 1 },
  include: { jogos: { include: { jogo: true } } },
});
```

E a transação da nota anterior, com o Prisma:

```ts
await prisma.$transaction(async (tx) => {
  await tx.curtida.create({ data: { deId: de, paraId: para } });
  const mutua = await tx.curtida.findUnique({ where: { deId_paraId: { deId: para, paraId: de } } });
  if (mutua) await tx.match.create({ data: { jogadorAId: Math.min(de, para), jogadorBId: Math.max(de, para) } });
});
```

> [!warning] Erro comum
> Criar um `new PrismaClient()` em cada arquivo ou, pior, em cada requisição. Cada cliente abre o seu próprio conjunto de conexões, e o banco logo recusa com "too many connections" ([[Connection Pooling]]). Crie **um** cliente no início da aplicação e passe pra quem precisa.

## Onde o Prisma entra na arquitetura

O Prisma fica **dentro do repository** ([[Repository]]). O service não importa o `prisma`: ele usa a interface `JogadoresRepository`, e a implementação com Prisma é só uma delas. Assim, os testes do service continuam usando o repository em memória, e o Prisma fica num lugar só ([[Organização de Pastas de um Projeto]]).

Quando a consulta for complexa demais pro Prisma (relatórios com CTEs e funções de janela), use `prisma.$queryRaw` com parâmetros, ainda dentro do repository.

> [!warning] Erro comum
> Usar `$queryRawUnsafe` com o texto montado à mão. O nome já avisa: sem os parâmetros, volta o [[SQL Injection]]. O `$queryRaw` com template (`` prisma.$queryRaw`SELECT ... WHERE id = ${id}` ``) transforma cada `${}` num parâmetro seguro.

## Resumo

- O ORM é o tradutor simultâneo: você escreve TypeScript, ele manda SQL e devolve objetos tipados.
- O `schema.prisma` é a fonte da verdade: modelos, relações, índices, `@map` pra snake_case.
- `findMany` com `where`, `orderBy`, `skip`/`take` e `select`; `include` traz relações; `$transaction` agrupa.
- Um `PrismaClient` só na aplicação inteira.
- O Prisma mora dentro do repository; SQL cru só com `$queryRaw` parametrizado.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (45 min).** Coloque o Prisma na API do Duos: escreva o `schema.prisma` com jogadores, jogos, jogadores_jogos, curtidas e matches; crie a implementação `criarJogadoresRepositoryPrisma` que segue a mesma interface do repository em memória; e troque, no `app.ts`, o repository em memória pelo do Prisma. A curtida que gera match deve usar `$transaction`.

> [!todo] Pronto quando
> - `npx prisma studio` mostra as tabelas, e os dados criados pela API aparecem lá;
> - os testes unitários do service continuam passando com o repository em memória;
> - nenhum service ou controller importa `@prisma/client`;
> - existe um único `new PrismaClient()` no projeto.

> [!tip]- Dica
> Crie o cliente num arquivo `src/db.ts` (`export const prisma = new PrismaClient()`) e importe só nos repositories e no `app.ts`. Pra ver o SQL que o Prisma gera, `new PrismaClient({ log: ["query"] })` durante o desenvolvimento.

> [!success]- Solução
> ```ts
> // jogadores/jogadores.repository.prisma.ts
> import type { PrismaClient } from "@prisma/client";
> import type { JogadoresRepository } from "./jogadores.repository.js";
>
> export function criarJogadoresRepositoryPrisma(prisma: PrismaClient): JogadoresRepository {
>   return {
>     buscarPorId: (id) => prisma.jogador.findUnique({ where: { id } }).then((j) => j ?? undefined),
>     buscarPorNick: (nick) => prisma.jogador.findUnique({ where: { nick } }).then((j) => j ?? undefined),
>     criar: (dados) => prisma.jogador.create({ data: dados }),
>   };
> }
>
> // app.ts
> import { prisma } from "./db.js";
> const jogadoresRepo = criarJogadoresRepositoryPrisma(prisma);
> ```
> O `?? undefined` adapta o `null` do Prisma ao `undefined` que a interface promete: o repository traduz o mundo do banco pro mundo do service. O erro mais comum é deixar o tipo do Prisma vazar pela interface (`Promise<PrismaJogador>`), e aí o service passa a depender do Prisma sem perceber.

## Me teste

> [!question]- O que um ORM faz?
> Traduz entre objetos do código e tabelas do banco: você chama métodos tipados, ele gera o SQL, executa e devolve objetos.

> [!question]- O que um ORM esconde que pode causar problema?
> O SQL gerado: uma chamada inocente (como buscar relações num loop) pode virar muitas consultas, e só quem olha o SQL percebe.

> [!question]- Por que ter um único `PrismaClient` na aplicação?
> Porque cada cliente mantém o seu próprio conjunto de conexões; vários clientes esgotam o limite de conexões do banco.

> [!question]- Onde o Prisma deve ficar, segundo o padrão [[Repository]], e por quê?
> Dentro da implementação do repository; o service depende só da interface, então pode ser testado sem banco e não muda se o ORM mudar.

> [!question]+ Qual destas consultas com Prisma é segura contra SQL Injection?
> - a) ``prisma.$queryRawUnsafe(`SELECT * FROM jogadores WHERE nick = '${nick}'`)``
> - b) ``prisma.$queryRaw`SELECT * FROM jogadores WHERE nick = ${nick}` ``
> - c) `prisma.$queryRawUnsafe("SELECT * FROM jogadores WHERE nick = '" + nick + "'")`
> - d) Nenhuma, o Prisma não permite SQL cru
>
> > [!check]- Resposta
> > **b)** No `$queryRaw` com template, cada `${}` vira um parâmetro, tratado como dado. As versões com `Unsafe` e texto montado (a, c) colam o valor dentro do SQL.

## Conexões

**Antes:** [[Transações e ACID]], [[Repository]], [[JOIN]] · **Depois:** [[Migrations e Seeds]] · **Relacionados:** [[Problema N+1]], [[Generics]], [[Organização de Pastas de um Projeto]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
