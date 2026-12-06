---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Normalização]]"
  - "[[Busca Binária]]"
proximo: "[[Transações e ACID]]"
relacionados:
  - "[[Árvores Balanceadas (AVL e Rubro-Negra)]]"
  - "[[Big O]]"
  - "[[Profiling]]"
  - "[[Paginação e Filtros]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Índices e EXPLAIN

> [!abstract] Por que isso importa
> A consulta que levava 5 ms com mil jogadores leva 4 segundos com dois milhões, e a API inteira fica lenta. Na imensa maioria das vezes, a causa é um índice faltando, e a correção é uma linha. Saber criar índices e ler o `EXPLAIN` é o que resolve 80% dos problemas de performance de banco que um dev back-end encontra.

**Ao final, você consegue:**
- explicar o que é um índice e por que ele deixa a busca rápida;
- criar índices simples e compostos, sabendo a ordem certa das colunas;
- ler o `EXPLAIN ANALYZE` e reconhecer quando o índice está (ou não) sendo usado.

## O índice remissivo do livro

O gancho: o índice do banco é o **índice remissivo no fim do livro**. Sem ele, pra achar onde aparece "closure", você lê o livro inteiro, página por página. Com ele, você vai na letra C, acha "closure: páginas 87, 142", e pula direto. O índice é uma lista **ordenada** que aponta pra onde cada valor está.

Sem índice, o banco faz um **Seq Scan** (*sequential scan*): lê a tabela inteira, linha por linha, e confere cada uma. Isso é O(n) ([[Big O]]). Com índice, ele percorre uma **B-tree**, uma árvore ordenada ([[Árvores Balanceadas (AVL e Rubro-Negra)]]), e chega ao valor em O(log n), o mesmo princípio da [[Busca Binária]]. Com 2 milhões de linhas, a diferença é ler 2 milhões contra ler uns 20.

```sql
CREATE INDEX idx_jogadores_regiao ON jogadores (regiao);
```

Algumas colunas já ganham índice sozinhas: a chave primária e as colunas `UNIQUE`. As **chaves estrangeiras, não**: no Postgres, `curtidas.para_id` não tem índice a não ser que você crie, e os JOINs por ela ficam lentos.

## O EXPLAIN: o raio-X da consulta

O `EXPLAIN ANALYZE` roda a consulta e mostra **como** o banco a executou, e quanto tempo cada passo levou:

```sql
EXPLAIN ANALYZE SELECT nick FROM jogadores WHERE regiao = 'br' AND jogo = 'lol';
```

```text
Seq Scan on jogadores  (cost=0.00..41234.00 rows=5210 width=12) (actual time=0.031..412.551 rows=5180 loops=1)
  Filter: ((regiao = 'br') AND (jogo = 'lol'))
  Rows Removed by Filter: 1994820
Execution Time: 412.910 ms
```

O que ler:
- **`Seq Scan`**: leu a tabela inteira. Numa tabela grande, com um filtro que devolve poucas linhas, é o sinal de índice faltando.
- **`Rows Removed by Filter: 1994820`**: leu 2 milhões pra devolver 5 mil.
- **`actual time` e `Execution Time`**: o tempo real.

Depois de `CREATE INDEX idx_jogadores_regiao_jogo ON jogadores (regiao, jogo);`:

```text
Index Scan using idx_jogadores_regiao_jogo on jogadores (actual time=0.040..6.112 rows=5180 loops=1)
  Index Cond: ((regiao = 'br') AND (jogo = 'lol'))
Execution Time: 6.640 ms
```

De 412 ms pra 6 ms. **Meça sempre antes e depois** ([[Profiling]]).

> [!warning] Erro comum
> Rodar `EXPLAIN ANALYZE` num `UPDATE` ou `DELETE` pra "só ver o plano". O `ANALYZE` **executa** a consulta de verdade. Pra ver o plano de algo que altera dados, use só `EXPLAIN` (sem `ANALYZE`), ou rode dentro de `BEGIN` ... `ROLLBACK`.

## Índice composto: a ordem importa

Um índice em `(regiao, jogo)` é como uma lista telefônica ordenada por **sobrenome e depois nome**. Ela serve pra procurar "todos os Silva" ou "Silva, Ana", mas **não** serve pra procurar "todas as Anas" (você teria que ler a lista toda).

| Consulta | Usa o índice `(regiao, jogo)`? |
|---|---|
| `WHERE regiao = 'br'` | sim |
| `WHERE regiao = 'br' AND jogo = 'lol'` | sim |
| `WHERE jogo = 'lol'` | não (a primeira coluna não foi usada) |

Coloque primeiro a coluna que sempre aparece nos filtros. E índices também servem pro `ORDER BY`: `(jogo, criado_em)` atende `WHERE jogo = 'lol' ORDER BY criado_em DESC LIMIT 20` sem ordenar nada.

## O custo dos índices

Índice não é de graça: cada `INSERT`, `UPDATE` e `DELETE` precisa atualizar **todos** os índices da tabela, e eles ocupam disco. Índice em tudo deixa as escritas lentas.

> [!warning] Erro comum
> Uma função na coluna desliga o índice. `WHERE lower(nick) = 'sova'` não usa o índice em `nick`, porque o índice guarda `nick` como está, não o `lower(nick)`. Ou compare sem a função, ou crie um índice da expressão: `CREATE INDEX ON jogadores (lower(nick))`. O mesmo vale pra `LIKE '%sova%'` (começando com `%`): índice comum não ajuda.

Quando criar: colunas que aparecem muito em `WHERE`, `JOIN` e `ORDER BY` de consultas lentas ou frequentes, principalmente as chaves estrangeiras. Quando não: tabelas pequenas (o Seq Scan é rápido), colunas com poucos valores diferentes e pouca seletividade, e "por via das dúvidas".

## Resumo

- Índice é o índice remissivo do livro: uma B-tree ordenada que leva direto ao valor, O(log n) em vez de O(n).
- PK e `UNIQUE` já têm índice; chaves estrangeiras **não**, crie.
- `EXPLAIN ANALYZE`: `Seq Scan` com muitas `Rows Removed` numa tabela grande é índice faltando. Meça antes e depois.
- Índice composto vale da esquerda pra direita: `(regiao, jogo)` não serve pra filtrar só por `jogo`.
- Índice custa nas escritas; função na coluna e `LIKE '%...'` desligam o índice comum.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/indices`, com um Postgres no Docker (você vai gerar milhões de linhas que não servem pra mais nada).

**Desafio (35 min).** Gere uma tabela com 2 milhões de jogadores falsos usando `generate_series`, e meça com `EXPLAIN ANALYZE` três consultas: (1) por região e jogo; (2) por nick exato; (3) os 20 mais recentes de um jogo. Crie os índices que resolvem cada uma, meça de novo e anote os tempos antes e depois. Por fim, prove que `WHERE lower(nick) = '...'` não usa o índice de `nick`, e resolva.

> [!todo] Pronto quando
> - você tem uma tabela com tempo antes e depois pra cada consulta;
> - as três consultas passam de `Seq Scan` pra `Index Scan` (ou `Bitmap Index Scan`);
> - a consulta 3 não tem um passo `Sort` no plano depois do índice;
> - você explica por que o índice `(regiao, jogo)` não ajuda num filtro só por `jogo`.

> [!tip]- Dica
> Pra gerar os dados: `INSERT INTO jogadores (nick, regiao, jogo, criado_em) SELECT 'j' || i, (ARRAY['br','na','eu'])[1 + i % 3], (ARRAY['valorant','lol'])[1 + i % 2], now() - (i || ' minutes')::interval FROM generate_series(1, 2000000) AS i;`. Rode `ANALYZE jogadores;` depois de inserir, pra o planejador ter as estatísticas atualizadas.

> [!success]- Solução
> ```sql
> CREATE INDEX idx_regiao_jogo  ON jogadores (regiao, jogo);
> CREATE INDEX idx_nick         ON jogadores (nick);
> CREATE INDEX idx_jogo_criado  ON jogadores (jogo, criado_em DESC);
> CREATE INDEX idx_nick_lower   ON jogadores (lower(nick));
>
> EXPLAIN ANALYZE SELECT * FROM jogadores WHERE jogo = 'lol' ORDER BY criado_em DESC LIMIT 20;
> -- Limit -> Index Scan using idx_jogo_criado ... (sem Sort)
> ```
> Valores típicos: a consulta por nick cai de centenas de milissegundos pra menos de 1 ms. Repare que a consulta 1 devolve um terço da tabela (`regiao = 'br'` e `jogo = 'lol'` pegam muitas linhas): o planejador pode preferir o Seq Scan mesmo com índice, porque ler um sexto da tabela por índice nem sempre é mais barato. Índice brilha quando o filtro devolve **poucas** linhas. O erro mais comum é esquecer o `ANALYZE jogadores` e achar que o índice "não funciona".

## Me teste

> [!question]- Por que um índice deixa a busca mais rápida?
> Porque é uma estrutura ordenada (B-tree) que leva ao valor em O(log n), em vez de ler a tabela inteira linha por linha.

> [!question]- O que um `Seq Scan` com muitas "Rows Removed by Filter" numa tabela grande indica?
> Que o banco leu a tabela inteira pra devolver poucas linhas: provavelmente falta um índice nas colunas do filtro.

> [!question]- Por que um índice em `(regiao, jogo)` não ajuda numa consulta só por `jogo`?
> Porque o índice composto é ordenado primeiro por `regiao`; sem filtrar a primeira coluna, os valores de `jogo` estão espalhados, como procurar pelo primeiro nome numa lista ordenada por sobrenome.

> [!question]- Que algoritmo de [[Busca Binária]] explica a velocidade do índice?
> A mesma ideia de descartar metade (ou mais) dos candidatos a cada passo numa estrutura ordenada, chegando ao valor em tempo logarítmico.

> [!question]+ Qual destas colunas mais provavelmente precisa de um índice criado à mão?
> - a) A chave primária `id`
> - b) Uma coluna `nick` com `UNIQUE`
> - c) A chave estrangeira `curtidas.para_id`, usada em todo JOIN
> - d) Uma coluna `ativo` que é `true` em 99% das linhas
>
> > [!check]- Resposta
> > **c)** Chaves estrangeiras não ganham índice sozinhas no Postgres. A PK (a) e o `UNIQUE` (b) já têm; a coluna `ativo` (d) quase não filtra nada, e o índice raramente seria usado.

## Conexões

**Antes:** [[Normalização]], [[Busca Binária]] · **Depois:** [[Transações e ACID]] · **Relacionados:** [[Árvores Balanceadas (AVL e Rubro-Negra)]], [[Big O]], [[Profiling]], [[Paginação e Filtros]]
