---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[GROUP BY e HAVING]]"
proximo: "[[Normalização]]"
relacionados:
  - "[[JOIN]]"
  - "[[Funções]]"
  - "[[Recursão]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Subconsultas, CTEs e Views

> [!abstract] Por que isso importa
> Algumas perguntas não cabem numa consulta só: "jogadores com mais curtidas que a média", "o ranking dos 3 melhores de cada jogo". A resposta é montar a consulta em etapas. Uma consulta de 40 linhas escrita como um bloco só ninguém consegue ler; a mesma consulta dividida em etapas com nome (CTEs) se lê como uma receita. É isso que separa o SQL que você mantém do SQL que você reescreve.

**Ao final, você consegue:**
- usar uma subconsulta como valor, como lista (`IN`, `EXISTS`) e como tabela;
- quebrar uma consulta grande em etapas nomeadas com `WITH`;
- juntar resultados com `UNION` e salvar uma consulta como view.

## Uma pergunta dentro da outra

O gancho: a subconsulta é **perguntar uma coisa pra poder perguntar a outra**. "Quem tem mais curtidas que a média?" Antes, você precisa saber qual é a média. A subconsulta responde a pergunta de dentro, e o resultado entra na de fora.

Uma subconsulta pode aparecer em três lugares:

```sql
-- 1. Como um valor (devolve um número só)
SELECT nick FROM jogadores
WHERE total_curtidas > (SELECT avg(total_curtidas) FROM jogadores);

-- 2. Como uma lista (IN) ou um teste de existência (EXISTS)
SELECT nick FROM jogadores j
WHERE EXISTS (SELECT 1 FROM curtidas c WHERE c.para_id = j.id AND c.criada_em > now() - interval '1 day');

-- 3. Como uma tabela (no FROM, com apelido)
SELECT avg(qtd) FROM (
  SELECT match_id, count(*) AS qtd FROM mensagens GROUP BY match_id
) AS por_match;
```

O `EXISTS` responde só "existe ao menos um?", e para no primeiro que acha. Pra "quem não tem", `NOT EXISTS` é a alternativa ao `LEFT JOIN ... IS NULL` da nota [[JOIN]], e muitas vezes se lê melhor.

> [!warning] Erro comum
> `WHERE id NOT IN (SELECT para_id FROM curtidas)` quando a subconsulta pode trazer algum `NULL`. Por causa da lógica do `NULL` ("desconhecido"), um único `NULL` na lista faz o `NOT IN` devolver **nada**, sem erro. Prefira `NOT EXISTS`, que não tem essa armadilha.

## CTE: dar nome às etapas

A **CTE** (`WITH`) é uma subconsulta com nome, escrita **antes** da consulta principal. Em vez de uma consulta aninhada de dentro pra fora, você lê de cima pra baixo, como etapas de uma receita:

```sql
WITH curtidas_recebidas AS (
  SELECT para_id AS jogador_id, count(*) AS total
  FROM curtidas
  GROUP BY para_id
),
media AS (
  SELECT avg(total) AS valor FROM curtidas_recebidas
)
SELECT j.nick, cr.total
FROM curtidas_recebidas cr
JOIN jogadores j ON j.id = cr.jogador_id
CROSS JOIN media
WHERE cr.total > media.valor
ORDER BY cr.total DESC;
```

Cada etapa tem um nome que explica o que ela é, como uma variável bem nomeada em código ([[Funções]]). Pra depurar, rode cada etapa sozinha e confira o resultado.

> [!info]- Aprofundamento: CTE recursiva
> Com `WITH RECURSIVE`, uma CTE pode se referir a si mesma, o que permite percorrer estruturas em árvore (categorias com subcategorias, comentários com respostas) direto no SQL. É a mesma ideia de caso base e passo recursivo de [[Recursão]].

## Ranking por grupo: funções de janela

"Os 3 jogadores com mais curtidas **de cada jogo**" não se resolve com `LIMIT` (que corta o resultado inteiro). A função de janela numera as linhas dentro de cada grupo sem juntá-las:

```sql
WITH ranqueados AS (
  SELECT jj.jogo_id, j.nick, count(c.de_id) AS curtidas,
         row_number() OVER (PARTITION BY jj.jogo_id ORDER BY count(c.de_id) DESC) AS posicao
  FROM jogadores j
  JOIN jogadores_jogos jj ON jj.jogador_id = j.id
  LEFT JOIN curtidas c ON c.para_id = j.id
  GROUP BY jj.jogo_id, j.id, j.nick
)
SELECT * FROM ranqueados WHERE posicao <= 3;
```

O `PARTITION BY` diz "recomece a numeração a cada jogo".

## UNION e views

**`UNION`** empilha resultados de consultas com as mesmas colunas. `UNION` remove duplicatas; `UNION ALL` mantém tudo, e é mais rápido.

```sql
SELECT jogador_a_id AS jogador, id AS match_id FROM matches
UNION ALL
SELECT jogador_b_id, id FROM matches;   -- cada match aparece pros dois jogadores
```

Uma **view** é uma consulta salva com nome, que você usa como se fosse uma tabela:

```sql
CREATE VIEW matches_por_jogador AS
  SELECT jogador_a_id AS jogador_id, id AS match_id FROM matches
  UNION ALL
  SELECT jogador_b_id, id FROM matches;

SELECT * FROM matches_por_jogador WHERE jogador_id = 1;
```

A view não guarda dados: roda a consulta toda vez. Ela esconde a complexidade (quem usa não precisa saber do par a/b) e dá um nome pra uma pergunta frequente.

## Resumo

- Subconsulta é uma pergunta dentro da outra: como valor, como lista (`IN`/`EXISTS`) ou como tabela no `FROM`.
- `NOT EXISTS` em vez de `NOT IN` quando a lista pode ter `NULL`.
- CTE (`WITH`) dá nome às etapas: a consulta se lê de cima pra baixo, e cada etapa se testa sozinha.
- Ranking por grupo com `row_number() OVER (PARTITION BY ...)`.
- `UNION ALL` empilha resultados; a view salva uma consulta com nome.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Reescreva como CTE: `SELECT avg(qtd) FROM (SELECT match_id, count(*) AS qtd FROM mensagens GROUP BY match_id) AS por_match;`
2. Escreva com `NOT EXISTS`: os jogadores que nunca curtiram ninguém.
3. Por que `WHERE id NOT IN (SELECT para_id FROM curtidas)` pode devolver zero linhas mesmo havendo jogadores sem curtida?
4. Qual a diferença de resultado entre `UNION` e `UNION ALL` se as duas consultas trouxerem a mesma linha?
5. Você precisa do "jogador mais curtido de cada região". Por que `ORDER BY curtidas DESC LIMIT 1` não resolve, e o que resolve?

> [!success]- Gabarito
> 1. `WITH por_match AS (SELECT match_id, count(*) AS qtd FROM mensagens GROUP BY match_id) SELECT avg(qtd) FROM por_match;`
> 2. `SELECT nick FROM jogadores j WHERE NOT EXISTS (SELECT 1 FROM curtidas c WHERE c.de_id = j.id);`
> 3. Se algum `para_id` da subconsulta for `NULL`, o `NOT IN` compara com um valor desconhecido e nenhuma linha passa. (Aqui a coluna é `NOT NULL`, mas o hábito de usar `NOT EXISTS` evita o problema onde ela não for.)
> 4. `UNION` mostra a linha uma vez só (remove duplicatas); `UNION ALL` mostra as duas.
> 5. O `LIMIT 1` corta o resultado inteiro, dando um jogador no total, não um por região. Resolve com `row_number() OVER (PARTITION BY regiao ORDER BY curtidas DESC)` e filtrando `posicao = 1`.

## Me teste

> [!question]- Em que três lugares uma subconsulta pode aparecer?
> Como um valor (num `WHERE` com comparação), como lista ou teste de existência (`IN`, `EXISTS`) e como uma tabela no `FROM`, com apelido.

> [!question]- Qual a vantagem de uma CTE sobre uma subconsulta aninhada?
> Dá nome a cada etapa e deixa a consulta legível de cima pra baixo; cada etapa pode ser executada e conferida sozinha.

> [!question]- O que uma view guarda?
> Só a consulta, não os dados; cada uso da view roda a consulta de novo.

> [!question]- Que ideia de [[Funções]] a CTE aplica no SQL?
> Quebrar um problema grande em partes com nomes que dizem o que cada uma faz, em vez de um bloco único difícil de ler.

> [!question]+ Pra listar os 3 jogadores mais curtidos de cada jogo, qual recurso usar?
> - a) `ORDER BY curtidas DESC LIMIT 3`
> - b) `GROUP BY jogo HAVING count(*) <= 3`
> - c) `row_number() OVER (PARTITION BY jogo ORDER BY curtidas DESC)` e filtrar posição até 3
> - d) `UNION` de uma consulta por jogo
>
> > [!check]- Resposta
> > **c)** A função de janela numera dentro de cada jogo, recomeçando a contagem. O `LIMIT` (a) cortaria o resultado inteiro em 3 linhas; o `UNION` (d) funciona, mas precisa de uma consulta escrita à mão por jogo.

## Conexões

**Antes:** [[GROUP BY e HAVING]] · **Depois:** [[Normalização]] · **Relacionados:** [[JOIN]], [[Funções]], [[Recursão]]
