---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[ORM e Prisma]]"
  - "[[Git Básico]]"
proximo: "[[Problema N+1]]"
relacionados:
  - "[[CI e CD com GitHub Actions]]"
  - "[[Rollback e Estratégias de Deploy]]"
  - "[[Testes de Integração]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Migrations e Seeds

> [!abstract] Por que isso importa
> O código está no Git, mas e a estrutura do banco? Se cada um cria as tabelas na mão, o banco do seu computador, o do colega e o de produção ficam todos diferentes, e "funciona na minha máquina" vira rotina. Migrations versionam o schema como o Git versiona o código. Em qualquer empresa, mudar o banco é escrever uma migration, e um colega novo sobe o banco inteiro com um comando.

**Ao final, você consegue:**
- explicar o que é uma migration e por que elas são aplicadas em ordem;
- criar e aplicar migrations com o Prisma, em desenvolvimento e em produção;
- escrever um seed e fazer mudanças no schema sem perder dados nem derrubar a aplicação.

## O Git do schema

O gancho: migrations são o **Git do banco de dados**. Cada migration é um **commit** da estrutura: um arquivo com o SQL de uma mudança ("cria a tabela curtidas", "acrescenta a coluna bio"). Elas ficam numeradas por data, vão pro repositório junto com o código, e são aplicadas **em ordem**. O banco guarda numa tabela quais já foram aplicadas, e só roda as novas.

```text
prisma/migrations/
  20261201120000_inicial/migration.sql
  20261203093000_cria_curtidas/migration.sql
  20261205151500_adiciona_bio/migration.sql
```

Com o Prisma, você muda o `schema.prisma` e ele escreve o SQL da diferença:

```bash
# desenvolvimento: gera a migration a partir do schema e aplica no seu banco
npx prisma migrate dev --name adiciona_bio

# produção (e CI): só aplica as migrations que ainda não rodaram, sem gerar nada
npx prisma migrate deploy
```

```sql
-- 20261205151500_adiciona_bio/migration.sql (gerado)
ALTER TABLE "jogadores" ADD COLUMN "bio" TEXT;
```

Clonou o projeto? `docker compose up -d db` e `npx prisma migrate deploy`: o banco fica igual ao de todo mundo.

> [!warning] Erro comum
> Editar uma migration que já foi aplicada (no banco de um colega ou em produção). O banco registra que ela já rodou e não vai rodar de novo, e agora os bancos ficam diferentes do arquivo. Como no Git com commits já publicados: não reescreva, crie uma **nova** migration que corrige.

> [!warning] Erro comum
> Mudar a estrutura direto no banco (pelo `psql` ou pelo Prisma Studio) "só pra testar". A próxima migration gerada não sabe dessa mudança, e o banco de produção nunca a recebe. Toda mudança de estrutura passa por uma migration.

## Mudanças que não perdem dados

Algumas mudanças são inofensivas (criar tabela, acrescentar coluna que aceita `NULL`). Outras perdem dados ou derrubam a aplicação se feitas de uma vez:

| Mudança | Risco | Jeito seguro |
|---|---|---|
| renomear coluna | o código antigo, ainda rodando, procura o nome velho | criar a nova, copiar, mudar o código, apagar a velha depois |
| coluna nova `NOT NULL` | as linhas existentes não têm valor e o `ALTER` falha | criar com `DEFAULT`, ou nula, preencher, e depois exigir |
| apagar coluna | dados perdidos pra sempre | só depois que nenhum código usa, e com backup |
| índice em tabela enorme | tranca a tabela enquanto cria | `CREATE INDEX CONCURRENTLY` (em SQL à mão) |

O jeito seguro de renomear é o padrão **expandir e contrair**: primeiro acrescenta (o banco tem as duas versões), muda o código, e só numa migration seguinte remove a antiga. Assim, a versão antiga e a nova do código funcionam durante o deploy ([[Rollback e Estratégias de Deploy]]).

> [!warning] Erro comum
> Rodar `npx prisma migrate reset` ou `migrate dev` apontando pra produção. Em desenvolvimento, o Prisma pode propor **apagar o banco** pra resolver divergências. Em produção, só `migrate deploy`, de preferência pelo pipeline de [[CI e CD com GitHub Actions|CI/CD]], nunca à mão do seu computador.

## Seeds: os dados pra começar

O **seed** é um script que preenche o banco com dados iniciais: os jogos suportados (que a aplicação precisa pra funcionar) e, em desenvolvimento, jogadores de exemplo pra você não começar de uma tela vazia.

```ts
// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const jogos = [{ slug: "valorant", nome: "Valorant" }, { slug: "lol", nome: "League of Legends" }];
for (const jogo of jogos) {
  await prisma.jogo.upsert({ where: { slug: jogo.slug }, update: {}, create: jogo }); // pode rodar várias vezes
}

if (process.env.NODE_ENV !== "production") {
  await prisma.jogador.createMany({
    data: [{ nick: "Sova_do_Sul", regiao: "br" }, { nick: "Ana_Suporte", regiao: "br" }],
    skipDuplicates: true,
  });
}
await prisma.$disconnect();
```

```json
// package.json
"prisma": { "seed": "tsx prisma/seed.ts" }
```

`npx prisma db seed` roda o script. O `upsert` e o `skipDuplicates` deixam o seed **idempotente**: rodar duas vezes não duplica nada.

## Resumo

- Migrations são o Git do schema: arquivos de SQL numerados, versionados e aplicados em ordem.
- `migrate dev` gera e aplica no desenvolvimento; `migrate deploy` só aplica, em produção e no CI.
- Nunca edite uma migration já aplicada, nem mude a estrutura do banco na mão: crie outra migration.
- Mudanças arriscadas (renomear, `NOT NULL`, apagar) em passos: expandir, migrar o código, contrair.
- O seed preenche dados iniciais, de forma idempotente, com exemplos só fora de produção.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/prisma/`.

**Desafio (35 min).** No Duos: (1) crie a migration inicial a partir do schema da nota anterior; (2) escreva um seed idempotente com os jogos e, só em desenvolvimento, 10 jogadores de exemplo; (3) faça uma segunda migration acrescentando a coluna `estilo` como obrigatória **sem quebrar** os jogadores que já existem; (4) apague o banco (`docker compose down -v`), suba de novo e reconstrua tudo só com `migrate deploy` e `db seed`.

> [!todo] Pronto quando
> - a pasta `prisma/migrations` tem duas migrations, e as duas estão no Git;
> - rodar o seed duas vezes não duplica nenhum jogo nem jogador;
> - a migration do `estilo` aplica num banco que já tinha jogadores;
> - depois de apagar o volume, dois comandos reconstroem o banco completo.

> [!tip]- Dica
> Pra coluna obrigatória nova: no schema, `estilo String @default("casual")`. O Prisma gera um `ADD COLUMN ... NOT NULL DEFAULT 'casual'`, e as linhas existentes recebem o padrão. Se o padrão não fizer sentido pro produto, remova-o numa migration seguinte, depois que todos os registros tiverem valor.

> [!success]- Solução
> ```prisma
> model Jogador {
>   id       Int    @id @default(autoincrement())
>   nick     String @unique
>   regiao   String
>   estilo   String @default("casual")
>   // ...
> }
> ```
> ```bash
> npx prisma migrate dev --name inicial          # antes de acrescentar o estilo
> npx prisma db seed
> npx prisma migrate dev --name adiciona_estilo  # depois de acrescentar
>
> docker compose down -v && docker compose up -d db
> npx prisma migrate deploy && npx prisma db seed
> ```
> ```sql
> -- prisma/migrations/..._adiciona_estilo/migration.sql (gerado)
> ALTER TABLE "jogadores" ADD COLUMN "estilo" TEXT NOT NULL DEFAULT 'casual';
> ```
> O erro mais comum é declarar `estilo String` sem `@default` num banco que já tem linhas: o Prisma avisa que a migration vai falhar (ou oferece apagar os dados). Leia o aviso antes de aceitar.

## Me teste

> [!question]- O que é uma migration?
> Um arquivo versionado com uma mudança na estrutura do banco, aplicado em ordem; o banco registra quais já rodaram e aplica só as novas.

> [!question]- Qual a diferença entre `prisma migrate dev` e `prisma migrate deploy`?
> O `dev` compara o schema com o banco, gera uma migration nova e aplica (e pode propor resetar); o `deploy` só aplica as migrations existentes que ainda não rodaram, e é o usado em produção.

> [!question]- Por que não editar uma migration já aplicada?
> Porque o banco já registrou que ela rodou e não vai rodar de novo; o arquivo e os bancos ficam diferentes. A correção é uma migration nova.

> [!question]- Que ideia de [[Git Básico]] as migrations aplicam ao banco?
> Histórico de mudanças em pequenos passos versionados, aplicados em ordem, que qualquer pessoa pode reproduzir a partir do zero.

> [!question]+ Você precisa renomear a coluna `rank` pra `elo` numa API em produção, sem derrubar nada. Qual o caminho?
> - a) Uma migration com `RENAME COLUMN` e o deploy do código novo ao mesmo tempo
> - b) Criar `elo`, copiar os dados, fazer o código usar `elo`, e só depois apagar `rank` numa migration seguinte
> - c) Editar a migration inicial trocando o nome
> - d) Renomear direto no banco de produção pelo `psql`
>
> > [!check]- Resposta
> > **b)** Expandir e contrair: durante o deploy, o código antigo (que usa `rank`) e o novo (que usa `elo`) funcionam. Em (a), entre a migration e o código novo subir, o código antigo quebra procurando `rank`.

## Conexões

**Antes:** [[ORM e Prisma]], [[Git Básico]] · **Depois:** [[Problema N+1]] · **Relacionados:** [[CI e CD com GitHub Actions]], [[Rollback e Estratégias de Deploy]], [[Testes de Integração]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
