---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[JOIN]]"
proximo: "[[Subconsultas, CTEs e Views]]"
relacionados:
  - "[[map, filter e reduce]]"
  - "[[Probabilidade e Estatística]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# GROUP BY e HAVING

> [!abstract] Por que isso importa
> "Quantos jogadores por jogo?", "qual a média de curtidas por região?", "quais jogadores receberam mais de 5 denúncias?": toda tela de painel, relatório ou ranking é uma agregação. Fazer isso no banco é muito mais rápido do que trazer milhares de linhas pra API e somar num loop. E a diferença entre `WHERE` e `HAVING` é pergunta clássica de entrevista.

**Ao final, você consegue:**
- agregar linhas com `COUNT`, `SUM`, `AVG`, `MIN` e `MAX`;
- agrupar com `GROUP BY` e filtrar os grupos com `HAVING`;
- explicar a ordem em que o SQL executa cada parte da consulta.

## Separar em montinhos e contar

O gancho: `GROUP BY` é **separar as cartas em montinhos** (por naipe, por exemplo) e depois fazer uma conta em cada montinho (contar, somar, pegar a maior). Cada montinho vira **uma** linha no resultado.

```sql
SELECT jogo_id, count(*) AS jogadores
FROM jogadores_jogos
GROUP BY jogo_id;
```

```text
 jogo_id  | jogadores
----------+-----------
        1 |       812
        2 |       530
```

As funções de agregação resumem cada montinho num valor:

| Função | Faz |
|---|---|
| `count(*)` | quantas linhas |
| `count(coluna)` | quantas linhas com a coluna não nula |
| `count(DISTINCT coluna)` | quantos valores diferentes |
| `sum(col)`, `avg(col)` | soma, média |
| `min(col)`, `max(col)` | menor, maior |

Sem `GROUP BY`, a agregação trata a tabela inteira como um montinho só: `SELECT count(*) FROM jogadores` dá o total.

> [!warning] Erro comum
> Pôr no `SELECT` uma coluna que não está no `GROUP BY` nem dentro de uma agregação: `SELECT jogo, nick, count(*) FROM ... GROUP BY jogo`. O Postgres recusa, e com razão: cada linha do resultado é um montinho de muitos jogadores, de qual deles seria o `nick`? Tudo no `SELECT` precisa ser do grupo ou um resumo dele.

## WHERE antes, HAVING depois

Os dois filtram, em momentos diferentes:

- **`WHERE`** filtra as **linhas**, **antes** de formar os montinhos.
- **`HAVING`** filtra os **montinhos**, **depois** de agregados.

```sql
-- Jogadores do BR que receberam mais de 10 curtidas
SELECT j.nick, count(*) AS curtidas
FROM curtidas c
JOIN jogadores j ON j.id = c.para_id
WHERE j.regiao = 'br'            -- linhas: só jogadores do BR
GROUP BY j.id, j.nick
HAVING count(*) > 10             -- montinhos: só os com mais de 10
ORDER BY curtidas DESC;
```

Não dá pra usar `count(*)` no `WHERE`: na hora em que o `WHERE` roda, os montinhos ainda nem existem.

## A ordem em que o SQL roda

A consulta é escrita numa ordem e executada em outra. Saber a ordem real explica quase todos os erros:

1. `FROM` e `JOIN`: monta as linhas
2. `WHERE`: filtra linhas
3. `GROUP BY`: forma os montinhos
4. `HAVING`: filtra montinhos
5. `SELECT`: escolhe e calcula as colunas
6. `ORDER BY`: ordena
7. `LIMIT`: corta

Por isso o apelido criado no `SELECT` (`AS curtidas`) funciona no `ORDER BY` (que vem depois) e não no `WHERE` (que vem antes).

> [!warning] Erro comum
> Contar depois de um JOIN que multiplica linhas ([[JOIN]]). Jogadores com jogos e horários juntos dão 12 linhas pra um jogador com 3 jogos e 4 horários, e o `count(*)` diz 12 jogos. Use `count(DISTINCT jj.jogo_id)` ou conte numa consulta separada.

## Resumo

- `GROUP BY` separa em montinhos; cada montinho vira uma linha resumida por `count`, `sum`, `avg`, `min`, `max`.
- No `SELECT`, só colunas do grupo ou agregações.
- `WHERE` filtra linhas antes de agrupar; `HAVING` filtra grupos depois.
- Ordem real: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.
- Depois de JOINs com dois "muitos", `count(DISTINCT ...)`.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Escreva a consulta: quantos jogadores há em cada região, da maior pra menor.
2. Escreva a consulta: os jogos com mais de 100 jogadores cadastrados.
3. Por que `SELECT regiao, count(*) FROM jogadores WHERE count(*) > 50 GROUP BY regiao` dá erro? Corrija.
4. Qual a diferença de resultado entre `count(*)` e `count(rank)` na tabela `jogadores_jogos`?
5. Escreva a consulta: a média de mensagens por match (dica: primeiro conte por match, depois tire a média).

> [!success]- Gabarito
> 1. `SELECT regiao, count(*) AS total FROM jogadores GROUP BY regiao ORDER BY total DESC;`
> 2. `SELECT jogo_id, count(*) FROM jogadores_jogos GROUP BY jogo_id HAVING count(*) > 100;`
> 3. Porque o `WHERE` roda antes do `GROUP BY`, quando ainda não existe contagem. Correção: `SELECT regiao, count(*) FROM jogadores GROUP BY regiao HAVING count(*) > 50;`
> 4. `count(*)` conta todas as linhas; `count(rank)` só as que têm rank preenchido (ignora os `NULL`).
> 5. `SELECT avg(qtd) FROM (SELECT match_id, count(*) AS qtd FROM mensagens GROUP BY match_id) AS por_match;` (matches sem nenhuma mensagem ficam de fora; pra incluí-los, parta de `matches` com `LEFT JOIN`).

## Me teste

> [!question]- O que o `GROUP BY` faz?
> Separa as linhas em grupos pelos valores das colunas indicadas; cada grupo vira uma linha no resultado, resumida por funções de agregação.

> [!question]- Qual a diferença entre `WHERE` e `HAVING`?
> O `WHERE` filtra as linhas antes de agrupar; o `HAVING` filtra os grupos depois de agregados, e pode usar `count`, `sum` etc.

> [!question]- Por que o apelido de uma coluna do `SELECT` funciona no `ORDER BY` mas não no `WHERE`?
> Porque o SQL executa o `WHERE` antes do `SELECT` (o apelido ainda não existe) e o `ORDER BY` depois.

> [!question]- Que operação de [[map, filter e reduce]] o `GROUP BY` com `count` lembra?
> O `reduce`: percorre as linhas acumulando um resumo, só que separado por grupo, como um `reduce` que monta um objeto de contagens por chave.

> [!question]+ Você quer os jogadores com mais de 5 denúncias recebidas. Onde vai a condição `count(*) > 5`?
> - a) No `WHERE`
> - b) No `HAVING`
> - c) No `ON` do JOIN
> - d) No `ORDER BY`
>
> > [!check]- Resposta
> > **b)** A condição é sobre o grupo (as denúncias de cada jogador), que só existe depois do `GROUP BY`. No `WHERE` (a), a contagem ainda não foi feita.

## Conexões

**Antes:** [[JOIN]] · **Depois:** [[Subconsultas, CTEs e Views]] · **Relacionados:** [[map, filter e reduce]], [[Probabilidade e Estatística]]
