---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Documentação com OpenAPI]]"
  - "[[Docker]]"
proximo: "[[CRUD em SQL]]"
relacionados:
  - "[[Docker Compose]]"
  - "[[NoSQL e MongoDB]]"
  - "[[Variáveis de Ambiente]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# PostgreSQL

> [!abstract] Por que isso importa
> Toda API que você fez até agora perde os dados quando reinicia, porque eles moram num array em memória. Um banco de dados guarda de forma permanente, aguenta muitos acessos ao mesmo tempo e responde perguntas sobre os dados. PostgreSQL é o banco relacional mais querido e mais pedido em vagas de back-end, e o SQL que você aprende nele vale, com pequenas diferenças, pra MySQL, SQLite e SQL Server.

**Ao final, você consegue:**
- explicar o que é um banco relacional: tabelas, linhas, colunas e SQL;
- subir um PostgreSQL com Docker e conectar pelo `psql`;
- criar uma tabela escolhendo os tipos de coluna certos.

## Planilhas que se conhecem

O gancho: um banco relacional é um conjunto de **planilhas que se conhecem**. Cada **tabela** é uma planilha: as **colunas** são os campos (nick, jogo, rank) com um tipo fixo, e cada **linha** é um registro (um jogador). "Relacional" porque as tabelas se ligam: a tabela de curtidas aponta pras linhas da tabela de jogadores.

Diferente de uma planilha de verdade, o banco **garante regras**: a coluna `nick` só aceita texto, não pode ficar vazia, não pode repetir. E você conversa com ele em **SQL**, uma linguagem em que você diz **o que** quer, não **como** buscar:

```sql
SELECT nick, rank FROM jogadores WHERE jogo = 'valorant' ORDER BY nick;
```

"Me dê nick e rank dos jogadores de Valorant, por ordem de nick." O banco decide como achar isso do jeito mais rápido.

## Subir o Postgres com Docker

Sem instalar nada no sistema, um container resolve ([[Docker]]):

```yaml
# compose.yaml (na raiz do repositório duos)
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: duos
      POSTGRES_PASSWORD: duos
      POSTGRES_DB: duos
    ports:
      - "5432:5432"
    volumes:
      - dados-db:/var/lib/postgresql/data   # os dados sobrevivem ao container
volumes:
  dados-db:
```

```bash
docker compose up -d db
docker compose exec db psql -U duos      # abre o psql dentro do container
```

A URL de conexão que a API vai usar (numa [[Variáveis de Ambiente|variável de ambiente]]):

```text
postgresql://duos:duos@localhost:5432/duos
            usuário:senha@host:porta/banco
```

> [!warning] Erro comum
> Subir o banco sem o `volume`. Os dados ficam dentro do container, e um `docker compose down` apaga tudo. Com o volume nomeado, os dados ficam guardados fora, e só somem com `docker compose down -v`, que você só usa quando quer mesmo zerar.

## O psql: o terminal do banco

O `psql` é o cliente de linha de comando. Comandos com barra são do psql; o resto é SQL e termina com `;`:

| Comando | Faz |
|---|---|
| `\l` | lista os bancos |
| `\dt` | lista as tabelas |
| `\d jogadores` | mostra as colunas de uma tabela |
| `\x` | alterna o modo de exibição vertical (bom pra linhas largas) |
| `\q` | sai |

Prefere interface gráfica? DBeaver, TablePlus ou a extensão de PostgreSQL do VS Code conectam com a mesma URL.

## Criar uma tabela e escolher os tipos

```sql
CREATE TABLE jogadores (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nick       text        NOT NULL UNIQUE,
  jogo       text        NOT NULL,
  rank       text,
  online     boolean     NOT NULL DEFAULT false,
  nascimento date,
  criado_em  timestamptz NOT NULL DEFAULT now()
);
```

Os tipos que resolvem quase tudo:

| Tipo | Pra | Cuidado |
|---|---|---|
| `text` | qualquer texto | no Postgres, `text` é tão rápido quanto `varchar(n)` |
| `integer` / `bigint` | números inteiros | `bigint` pra ids e contadores que crescem |
| `numeric(10,2)` | **dinheiro** e valores exatos | nunca `real`/`float` pra dinheiro |
| `boolean` | sim ou não | |
| `date` | só a data | |
| `timestamptz` | data e hora com fuso | prefira sempre ao `timestamp` sem fuso |
| `jsonb` | JSON guardado e consultável | não use pra fugir de modelar as tabelas |
| `uuid` | identificadores aleatórios | |

> [!warning] Erro comum
> Guardar dinheiro em `real` ou `float`. São números de [[Ponto Flutuante|ponto flutuante]]: 0,1 + 0,2 vira 0,30000000000000004, e os centavos somem ou aparecem do nada nos totais. Dinheiro é `numeric` (ou inteiro em centavos).

> [!warning] Erro comum
> Usar `timestamp` sem fuso. O servidor em outro fuso grava a hora "local" dele, e tudo fica deslocado três horas sem ninguém perceber. `timestamptz` guarda o instante exato e converte na exibição ([[Datas e Fusos Horários]]).

## Resumo

- Banco relacional são planilhas que se conhecem: tabelas, colunas com tipo e linhas, ligadas entre si.
- SQL diz **o que** você quer; o banco decide **como** buscar.
- Postgres no Docker com um volume nomeado, pra os dados sobreviverem ao container.
- `psql` com `\dt`, `\d tabela` e `\q`; a conexão é uma URL na variável de ambiente.
- Tipos: `text`, `bigint`, `numeric` pra dinheiro, `timestamptz` pra data e hora, `boolean`.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), com o `compose.yaml` na raiz.

**Desafio (30 min).** Suba o Postgres do Duos com Docker Compose e volume. Pelo `psql`, crie a tabela `jogadores` (id, nick único, jogo, região, rank opcional, estilo, bio opcional, criado_em) com os tipos certos, insira três jogadores e liste os de um jogo. Depois derrube e suba o container de novo e confira que os dados continuam lá.

> [!todo] Pronto quando
> - `\d jogadores` mostra as colunas com os tipos que você escolheu;
> - inserir dois jogadores com o mesmo nick dá erro;
> - depois de `docker compose down` e `up`, os três jogadores continuam;
> - a URL de conexão está no `.env` da API, não no código.

> [!tip]- Dica
> Pra inserir: `INSERT INTO jogadores (nick, jogo, regiao, estilo) VALUES ('Sova_do_Sul', 'valorant', 'br', 'competitivo');`. Repare que `id` e `criado_em` não aparecem: o banco preenche.

> [!success]- Solução
> ```sql
> CREATE TABLE jogadores (
>   id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
>   nick      text        NOT NULL UNIQUE,
>   jogo      text        NOT NULL,
>   regiao    text        NOT NULL,
>   rank      text,
>   estilo    text        NOT NULL,
>   bio       text,
>   criado_em timestamptz NOT NULL DEFAULT now()
> );
>
> INSERT INTO jogadores (nick, jogo, regiao, estilo) VALUES
>   ('Sova_do_Sul', 'valorant', 'br', 'competitivo'),
>   ('Mid_or_Feed', 'lol', 'br', 'casual'),
>   ('Ana_Suporte', 'lol', 'na', 'competitivo');
>
> SELECT nick, regiao FROM jogadores WHERE jogo = 'lol';
> ```
> Por enquanto a tabela foi criada à mão no `psql`; na nota [[Migrations e Seeds]] ela passa a ser criada por arquivos versionados, que é como se faz em projeto. O erro mais comum aqui é usar aspas duplas pra texto: no SQL, texto é com aspas **simples**; aspas duplas são pra nomes de coluna e tabela.

## Me teste

> [!question]- O que é um banco de dados relacional?
> Um banco que guarda os dados em tabelas (colunas com tipo e linhas de registros) que se ligam entre si, consultadas com SQL.

> [!question]- Por que o volume é importante ao rodar o Postgres no Docker?
> Porque sem ele os dados ficam dentro do container e somem quando o container é removido; o volume guarda os dados fora.

> [!question]- Por que não guardar dinheiro em `float`?
> Porque ponto flutuante não representa exatamente valores como 0,1, e os erros de arredondamento aparecem nas somas; dinheiro vai em `numeric` ou inteiro em centavos.

> [!question]- Por que preferir `timestamptz` a `timestamp`, lembrando de [[Datas e Fusos Horários]]?
> Porque o `timestamptz` guarda o instante exato e converte pro fuso na exibição; o `timestamp` sem fuso grava a hora local do servidor e gera deslocamentos silenciosos.

> [!question]+ Qual a forma certa de comparar com um texto no SQL do Postgres?
> - a) `WHERE jogo = "valorant"`
> - b) `WHERE jogo = 'valorant'`
> - c) `WHERE jogo == 'valorant'`
> - d) `WHERE jogo === "valorant"`
>
> > [!check]- Resposta
> > **b)** Texto vai entre aspas simples, e a comparação é um `=` só. Com aspas duplas (a), o Postgres procura uma **coluna** chamada valorant e dá erro.

## Conexões

**Antes:** [[Documentação com OpenAPI]], [[Docker]] · **Depois:** [[CRUD em SQL]] · **Relacionados:** [[Docker Compose]], [[NoSQL e MongoDB]], [[Variáveis de Ambiente]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
