---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[PostgreSQL]]"
proximo: "[[Chaves e Constraints]]"
relacionados:
  - "[[Transações e ACID]]"
  - "[[SQL Injection]]"
  - "[[Paginação e Filtros]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# CRUD em SQL

> [!abstract] Por que isso importa
> Criar, ler, atualizar e apagar (CRUD) é o que a maior parte das APIs faz o dia inteiro. Mesmo usando um ORM, você vai escrever SQL pra investigar um bug, corrigir um dado em produção ou responder "quantos usuários se cadastraram ontem?". E o `UPDATE` ou `DELETE` sem `WHERE`, que altera a tabela inteira, é o tipo de erro que todo dev ouve falar, e que dá pra evitar com dois hábitos.

**Ao final, você consegue:**
- inserir, consultar, atualizar e apagar linhas com `INSERT`, `SELECT`, `UPDATE` e `DELETE`;
- filtrar, ordenar e limitar resultados com `WHERE`, `ORDER BY` e `LIMIT`;
- usar `RETURNING` e trabalhar com segurança em dados reais.

## Os quatro verbos

O gancho: o SQL tem quatro verbos pros dados, como os quatro botões de uma agenda: **anotar** (`INSERT`), **procurar** (`SELECT`), **corrigir** (`UPDATE`) e **riscar** (`DELETE`). Correspondem quase um a um aos verbos HTTP de uma API ([[REST]]).

```sql
-- C: criar
INSERT INTO jogadores (nick, jogo, regiao, estilo)
VALUES ('Sova_do_Sul', 'valorant', 'br', 'competitivo')
RETURNING id, criado_em;          -- devolve o que o banco gerou

-- R: ler
SELECT id, nick, rank FROM jogadores WHERE id = 7;

-- U: atualizar
UPDATE jogadores SET rank = 'Ouro 3' WHERE id = 7 RETURNING *;

-- D: apagar
DELETE FROM jogadores WHERE id = 7;
```

O `RETURNING` é uma joia do Postgres: o `INSERT` já devolve o `id` gerado, e o `UPDATE` devolve a linha alterada, sem uma segunda consulta. É exatamente o que a API precisa pra responder 201 com o recurso criado.

## SELECT: perguntar ao banco

```sql
SELECT nick, jogo, rank
FROM jogadores
WHERE jogo = 'lol' AND regiao IN ('br', 'na') AND rank IS NOT NULL
ORDER BY criado_em DESC
LIMIT 20 OFFSET 0;
```

Os filtros mais usados no `WHERE`:

| Quero | SQL |
|---|---|
| igual / diferente | `= 'lol'` / `<> 'lol'` |
| entre valores | `idade BETWEEN 18 AND 25` |
| um de vários | `regiao IN ('br', 'na')` |
| contém um texto | `nick ILIKE '%sova%'` (ILIKE ignora maiúsculas) |
| vazio | `rank IS NULL` |
| combinar | `AND`, `OR`, parênteses |

> [!warning] Erro comum
> `WHERE rank = NULL`. Nunca é verdadeiro: no SQL, `NULL` significa "desconhecido", e comparar qualquer coisa com o desconhecido dá desconhecido. Use `IS NULL` e `IS NOT NULL`.

> [!warning] Erro comum
> `SELECT *` no código da API. Traz colunas que você não usa (inclusive a `senha_hash` que nunca deveria sair), pesa mais na rede, e quando alguém acrescenta uma coluna enorme, todas as consultas ficam lentas. No `psql`, pra explorar, tudo bem; no código, liste as colunas.

## UPDATE e DELETE sem desastre

O `WHERE` é o que decide **quais** linhas mudam. Sem ele, mudam **todas**:

```sql
UPDATE jogadores SET rank = 'Ferro 1';   -- todos os jogadores viraram Ferro 1
```

Dois hábitos evitam a tarde perdida:

1. **Antes, rode o `SELECT` com o mesmo `WHERE`.** Confira quantas linhas aparecem. Se era pra mudar um jogador e apareceram 4.000, o `WHERE` está errado.
2. **Use uma transação** quando mexer em dados reais: `BEGIN`, o comando, confira o resultado, e só então `COMMIT` (ou `ROLLBACK` se algo estiver estranho) ([[Transações e ACID]]).

```sql
BEGIN;
UPDATE jogadores SET regiao = 'br' WHERE regiao = 'BR';
-- UPDATE 37   (eram 37 mesmo? confira)
SELECT count(*) FROM jogadores WHERE regiao = 'BR';   -- 0
COMMIT;
```

## Parâmetros, nunca texto colado

No código, os valores **nunca** são colados na string do SQL. Vão como parâmetros (`$1`, `$2`), e o banco os trata como dados, nunca como comando:

```ts
// Errado: SQL Injection esperando acontecer
await db.query(`SELECT * FROM jogadores WHERE nick = '${nick}'`);

// Certo
await db.query("SELECT id, nick FROM jogadores WHERE nick = $1", [nick]);
```

Um nick como `' OR '1'='1` transforma a primeira versão em "todos os jogadores". A segunda procura literalmente alguém com esse nick ([[SQL Injection]]).

## Resumo

- Os quatro verbos: `INSERT` (anotar), `SELECT` (procurar), `UPDATE` (corrigir), `DELETE` (riscar).
- `RETURNING` devolve o que o banco gerou ou alterou, sem uma segunda consulta.
- `WHERE` com `=`, `IN`, `BETWEEN`, `ILIKE`, e `IS NULL` (nunca `= NULL`); `ORDER BY` e `LIMIT` pra ordenar e cortar.
- Antes de `UPDATE`/`DELETE`, o `SELECT` com o mesmo `WHERE`; em dado real, dentro de uma transação.
- No código, valores sempre como parâmetros (`$1`), nunca colados no texto.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/sql/crud.sql`, rodando no Postgres do Docker.

**Desafio (35 min).** Insira 10 jogadores variados (jogos, regiões, alguns sem rank) e escreva uma consulta pra cada pergunta: (1) jogadores de LoL do BR, do mais novo pro mais antigo; (2) jogadores sem rank; (3) jogadores cujo nick contém "sup", sem ligar pra maiúsculas; (4) a página 2 da lista ordenada por nick, com 3 por página. Depois corrija dentro de uma transação todos os jogadores com região `'BR'` (maiúscula) pra `'br'`, conferindo antes quantas linhas serão afetadas, e apague um jogador pelo id, devolvendo o que foi apagado.

> [!todo] Pronto quando
> - as quatro consultas devolvem exatamente o que a pergunta pede;
> - a correção da região foi feita entre `BEGIN` e `COMMIT`, com um `SELECT count(*)` antes;
> - o `DELETE` usa `RETURNING` e mostra a linha apagada;
> - nenhum `UPDATE` ou `DELETE` do arquivo está sem `WHERE`.

> [!tip]- Dica
> A página 2 com 3 por página pula 3: `LIMIT 3 OFFSET 3`. Pra testar a correção da região, insira alguns jogadores com `'BR'` em maiúsculo antes.

> [!success]- Solução
> ```sql
> -- 1
> SELECT nick, criado_em FROM jogadores WHERE jogo = 'lol' AND regiao = 'br' ORDER BY criado_em DESC;
> -- 2
> SELECT nick FROM jogadores WHERE rank IS NULL;
> -- 3
> SELECT nick FROM jogadores WHERE nick ILIKE '%sup%';
> -- 4
> SELECT nick FROM jogadores ORDER BY nick LIMIT 3 OFFSET 3;
>
> -- correção
> SELECT count(*) FROM jogadores WHERE regiao = 'BR';   -- confere antes
> BEGIN;
> UPDATE jogadores SET regiao = 'br' WHERE regiao = 'BR';
> SELECT count(*) FROM jogadores WHERE regiao = 'BR';   -- deve dar 0
> COMMIT;
>
> -- apagar
> DELETE FROM jogadores WHERE id = 4 RETURNING id, nick;
> ```
> O erro mais comum é o `ORDER BY` faltando na consulta paginada: sem ordem definida, o banco pode devolver as linhas em qualquer ordem, e a "página 2" muda de uma execução pra outra.

## Me teste

> [!question]- O que o `RETURNING` faz e por que ele é útil numa API?
> Faz o `INSERT`, `UPDATE` ou `DELETE` devolver as linhas afetadas, como o `id` gerado, evitando uma segunda consulta pra montar a resposta.

> [!question]- Por que `WHERE rank = NULL` não encontra nada?
> Porque `NULL` é "desconhecido" e qualquer comparação com ele dá desconhecido, nunca verdadeiro; o certo é `IS NULL`.

> [!question]- Quais os dois hábitos que evitam um `UPDATE` desastroso?
> Rodar antes um `SELECT` com o mesmo `WHERE` pra conferir quantas linhas serão afetadas, e fazer a alteração dentro de uma transação, confirmando com `COMMIT` só depois de conferir.

> [!question]- Por que o `ORDER BY` é obrigatório numa consulta paginada, pensando em [[Paginação e Filtros]]?
> Porque sem ordem definida o banco pode devolver as linhas em qualquer ordem, e as páginas passam a repetir ou pular itens.

> [!question]+ O que acontece ao rodar `DELETE FROM curtidas;`?
> - a) Dá erro, porque falta o `WHERE`
> - b) Apaga a tabela `curtidas` inteira, incluindo a estrutura
> - c) Apaga todas as linhas da tabela, mantendo a estrutura
> - d) Não faz nada sem confirmação
>
> > [!check]- Resposta
> > **c)** Sem `WHERE`, o `DELETE` vale pra todas as linhas, sem pedir confirmação. A tabela continua existindo, vazia; quem apaga a estrutura é o `DROP TABLE` (b).

## Consulta rápida

| Pra | SQL |
|---|---|
| criar | `INSERT INTO t (a, b) VALUES (1, 2) RETURNING id;` |
| ler | `SELECT a, b FROM t WHERE ... ORDER BY ... LIMIT n;` |
| atualizar | `UPDATE t SET a = 1 WHERE id = 7 RETURNING *;` |
| apagar | `DELETE FROM t WHERE id = 7 RETURNING id;` |
| contém texto | `col ILIKE '%x%'` |
| vazio | `col IS NULL` |

- [Tutorial do PostgreSQL](https://www.postgresql.org/docs/current/tutorial-sql.html): a introdução oficial ao SQL, curta e com exemplos.

## Conexões

**Antes:** [[PostgreSQL]] · **Depois:** [[Chaves e Constraints]] · **Relacionados:** [[Transações e ACID]], [[SQL Injection]], [[Paginação e Filtros]]
