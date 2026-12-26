---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[CRUD em SQL]]"
proximo: "[[Modelagem e Diagrama ER]]"
relacionados:
  - "[[Validação com Zod]]"
  - "[[Soft Delete]]"
  - "[[Transações e ACID]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Chaves e Constraints

> [!abstract] Por que isso importa
> A API valida os dados, mas a API não é a única que escreve no banco: tem o script de importação, a migration, o colega corrigindo algo no `psql`, e dois pedidos chegando no mesmo milissegundo. As constraints são as regras que o **próprio banco** garante, não importa quem escreva. Elas são a última linha de defesa contra dado inconsistente, como a curtida de um jogador que não existe ou dois usuários com o mesmo e-mail.

**Ao final, você consegue:**
- usar chave primária e chave estrangeira pra identificar e ligar linhas;
- aplicar `NOT NULL`, `UNIQUE`, `CHECK` e `DEFAULT`;
- escolher o comportamento ao apagar (`ON DELETE`) e entre id numérico e UUID.

## O RG e a referência

O gancho: a **chave primária** é o **RG** da linha: único, nunca vazio, e é por ele que todo mundo se refere àquela linha. A **chave estrangeira** é uma **referência a um RG** de outra tabela, e o banco confere que esse RG existe, como um cartório que não aceita registrar um filho de alguém que não está cadastrado.

```sql
CREATE TABLE jogadores (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,   -- o RG
  nick text NOT NULL UNIQUE
);

CREATE TABLE curtidas (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  de_id     bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,  -- referência a um RG
  para_id   bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
  criada_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (de_id, para_id),               -- não curte a mesma pessoa duas vezes
  CHECK (de_id <> para_id)               -- não curte a si mesmo
);
```

Agora, tentar inserir uma curtida pro jogador 999, que não existe, dá erro **no banco**:

```text
ERROR: insert or update on table "curtidas" violates foreign key constraint
```

## As regras que o banco garante

| Constraint | Garante | Exemplo |
|---|---|---|
| `PRIMARY KEY` | identificador único e não nulo | `id` |
| `REFERENCES` (FK) | o valor existe na outra tabela | `de_id REFERENCES jogadores(id)` |
| `NOT NULL` | sempre preenchido | `nick text NOT NULL` |
| `UNIQUE` | sem repetição (numa coluna ou combinação) | `UNIQUE (de_id, para_id)` |
| `CHECK` | uma condição | `CHECK (idade >= 13)` |
| `DEFAULT` | valor quando não informado | `DEFAULT now()` |

E por que isso, se a API já valida com Zod? Porque a validação da API não enxerga **concorrência**: dois cadastros com o mesmo nick chegando ao mesmo tempo passam os dois pela checagem "esse nick existe?" (nenhum existe ainda) e os dois são inseridos. Só o `UNIQUE` do banco barra o segundo. A API valida pra dar uma mensagem boa; o banco garante a regra.

> [!warning] Erro comum
> Confiar só na checagem da API pra unicidade ("busca, se não achar, insere"). Funciona nos testes e falha sob carga, com duplicatas aparecendo de vez em quando. Coloque o `UNIQUE` no banco e trate o erro de violação na API como 409 ([[Tratamento de Erros na API]]): no Postgres, o código do erro é `23505`.

## O que acontece ao apagar: ON DELETE

Se um jogador é apagado, o que acontece com as curtidas que apontam pra ele? A chave estrangeira obriga você a decidir:

| Opção | Faz | Use quando |
|---|---|---|
| `ON DELETE RESTRICT` (padrão, na prática) | impede apagar se houver referências | o dado filho é importante (pedidos de um cliente) |
| `ON DELETE CASCADE` | apaga os filhos junto | os filhos não fazem sentido sozinhos (curtidas de um jogador) |
| `ON DELETE SET NULL` | deixa a referência vazia | o filho continua valendo sem o pai (post de um autor removido) |

> [!warning] Erro comum
> `CASCADE` em tudo "pra não dar erro". Um dia alguém apaga um cliente e leva junto, em silêncio, três anos de pedidos e notas fiscais. Cascade só onde os filhos realmente morrem com o pai. Em dados importantes, `RESTRICT`, ou o [[Soft Delete]].

## Id numérico ou UUID?

| | `bigint` identity | `uuid` |
|---|---|---|
| tamanho | 8 bytes, legível (`/jogadores/7`) | 16 bytes, longo |
| revela algo? | sim: quantos registros existem, e dá pra "chutar" o próximo | não |
| gerado onde | só no banco | no banco ou no código, antes de salvar |
| bom pra | tabelas internas, a maioria dos casos | ids expostos publicamente, sistemas distribuídos |

Os dois funcionam. Um meio-termo comum: `bigint` como chave interna e um `uuid` (ou código curto) pra expor em URLs públicas. Se usar UUID como chave, prefira o UUID v7, que é ordenado pelo tempo e se comporta melhor nos índices.

## Resumo

- Chave primária é o RG da linha; chave estrangeira é uma referência a um RG, conferida pelo banco.
- `NOT NULL`, `UNIQUE`, `CHECK` e `DEFAULT` fazem o banco garantir as regras, não importa quem escreva.
- A API valida pra dar boa mensagem; só o banco garante unicidade com acessos simultâneos.
- `ON DELETE`: `RESTRICT` pra filhos importantes, `CASCADE` só quando eles morrem com o pai, `SET NULL` quando sobrevivem.
- `bigint` é simples e legível; `uuid` não revela nada e pode ser gerado fora do banco.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), num arquivo `api/sql/esquema.sql` rodado no Postgres do Docker.

**Desafio (30 min).** Escreva as tabelas `jogadores` e `curtidas` do Duos com todas as constraints: nick único, jogo e região só de uma lista (`CHECK ... IN (...)`), curtida única por par, ninguém curte a si mesmo, e curtidas apagadas junto com o jogador. Depois tente quebrar cada regra com um `INSERT` e anote a mensagem de erro de cada uma.

> [!todo] Pronto quando
> - curtida pra um jogador inexistente falha por chave estrangeira;
> - curtir a mesma pessoa duas vezes falha pelo `UNIQUE`;
> - curtir a si mesmo falha pelo `CHECK`;
> - apagar um jogador apaga as curtidas dele, e você sabe explicar por que escolheu `CASCADE` aqui.

> [!tip]- Dica
> Dê nome às constraints (`CONSTRAINT curtida_unica UNIQUE (de_id, para_id)`): a mensagem de erro mostra o nome, e a API pode traduzir cada nome numa mensagem amigável.

> [!success]- Solução
> ```sql
> CREATE TABLE jogadores (
>   id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
>   nick      text NOT NULL,
>   jogo      text NOT NULL,
>   regiao    text NOT NULL,
>   criado_em timestamptz NOT NULL DEFAULT now(),
>   CONSTRAINT nick_unico   UNIQUE (nick),
>   CONSTRAINT jogo_valido  CHECK (jogo IN ('valorant', 'lol')),
>   CONSTRAINT regiao_valida CHECK (regiao IN ('br', 'na', 'eu'))
> );
>
> CREATE TABLE curtidas (
>   de_id     bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
>   para_id   bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
>   criada_em timestamptz NOT NULL DEFAULT now(),
>   CONSTRAINT curtida_unica PRIMARY KEY (de_id, para_id),
>   CONSTRAINT nao_curte_a_si CHECK (de_id <> para_id)
> );
> ```
> Aqui a própria dupla `(de_id, para_id)` virou a chave primária: uma chave **composta**, que dispensa um `id` separado e já garante a unicidade. O erro mais comum é esquecer o `NOT NULL` nas chaves estrangeiras: aí uma curtida com `para_id` vazio é aceita.

## Me teste

> [!question]- Qual a diferença entre chave primária e chave estrangeira?
> A primária identifica unicamente cada linha da própria tabela; a estrangeira aponta pra chave primária de outra tabela, e o banco confere que o valor existe lá.

> [!question]- Se a API já valida com Zod, por que colocar `UNIQUE` no banco?
> Porque a validação da API não impede duas requisições simultâneas de passarem pela checagem; só o banco garante a regra pra qualquer pessoa ou processo que escreva nele.

> [!question]- Quando usar `ON DELETE CASCADE`?
> Quando os registros filhos não fazem sentido sem o pai, como as curtidas de um jogador apagado; em dados importantes, evite.

> [!question]- Como a API deve responder quando o banco recusa um nick repetido, segundo [[Tratamento de Erros na API]]?
> Traduzir o erro de violação de unicidade (código `23505` no Postgres) num 409 com um código como `NICK_EM_USO`, sem expor a mensagem interna do banco.

> [!question]+ Uma tabela `pedidos` aponta pra `clientes`. O que acontece ao apagar um cliente com pedidos, se a chave estrangeira não tiver `ON DELETE` declarado?
> - a) Os pedidos são apagados junto
> - b) O banco recusa apagar o cliente
> - c) Os pedidos ficam com `cliente_id` nulo
> - d) O cliente é apagado e os pedidos ficam apontando pra um id que não existe
>
> > [!check]- Resposta
> > **b)** O comportamento padrão (`NO ACTION`, que na prática funciona como `RESTRICT`) impede apagar enquanto houver referências. A chave estrangeira nunca deixa uma referência quebrada (d).

## Conexões

**Antes:** [[CRUD em SQL]] · **Depois:** [[Modelagem e Diagrama ER]] · **Relacionados:** [[Validação com Zod]], [[Soft Delete]], [[Transações e ACID]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
