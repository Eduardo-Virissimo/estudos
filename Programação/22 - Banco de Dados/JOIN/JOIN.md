---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Modelagem e Diagrama ER]]"
  - "[[CRUD em SQL]]"
proximo: "[[GROUP BY e HAVING]]"
relacionados:
  - "[[Problema N+1]]"
  - "[[Lógica Booleana e Conjuntos]]"
  - "[[ORM e Prisma]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# JOIN

> [!abstract] Por que isso importa
> Um bom modelo espalha os dados por várias tabelas; o JOIN junta de volta na hora de consultar. "As mensagens com o nick de quem escreveu", "os jogadores e os jogos de cada um": quase toda tela de uma aplicação depende de um JOIN. É a pergunta de SQL mais comum em entrevista, junto com a diferença entre `INNER` e `LEFT`.

**Ao final, você consegue:**
- juntar tabelas com `INNER JOIN` e `LEFT JOIN`, sabendo o que cada um descarta;
- usar a tabela intermediária pra navegar por um N:N;
- reconhecer o JOIN que multiplica linhas e o `LEFT JOIN` que vira `INNER` sem querer.

## Casar duas listas pela chave

O gancho: o JOIN é **casar duas listas pela etiqueta**. Você tem a lista de mensagens, cada uma com o `autor_id`, e a lista de jogadores com o `id`. Pra mostrar o nick do autor, você casa cada mensagem com o jogador cujo `id` é igual ao `autor_id`.

```sql
SELECT m.texto, j.nick AS autor
FROM mensagens m
INNER JOIN jogadores j ON j.id = m.autor_id
WHERE m.match_id = 42
ORDER BY m.enviada_em;
```

O `ON` diz a regra de casamento. Os apelidos (`m`, `j`) poupam digitação e resolvem colunas com o mesmo nome nas duas tabelas (`m.id` e `j.id`).

## INNER e LEFT: quem sobra de fora

A diferença é o que acontece com quem **não tem par**:

- **`INNER JOIN`**: só as linhas que têm par nos dois lados. Quem não casou, some.
- **`LEFT JOIN`**: todas as linhas da tabela da **esquerda**, com ou sem par. Sem par, as colunas da direita vêm `NULL`.

```sql
-- Jogadores e seus jogos (INNER): quem não cadastrou jogo nenhum SOME
SELECT j.nick, g.nome
FROM jogadores j
INNER JOIN jogadores_jogos jj ON jj.jogador_id = j.id
INNER JOIN jogos g ON g.id = jj.jogo_id;

-- Todos os jogadores, com o jogo se tiver (LEFT): ninguém some
SELECT j.nick, g.nome
FROM jogadores j
LEFT JOIN jogadores_jogos jj ON jj.jogador_id = j.id
LEFT JOIN jogos g ON g.id = jj.jogo_id;
```

O `LEFT JOIN` responde a perguntas do tipo "quem **não** tem":

```sql
-- Jogadores que nunca receberam uma curtida
SELECT j.nick
FROM jogadores j
LEFT JOIN curtidas c ON c.para_id = j.id
WHERE c.para_id IS NULL;
```

Em termos de conjuntos ([[Lógica Booleana e Conjuntos]]): o `INNER` é a interseção; o `LEFT` é o conjunto da esquerda inteiro.

| JOIN | Devolve |
|---|---|
| `INNER JOIN` | só quem tem par nos dois lados |
| `LEFT JOIN` | toda a esquerda; direita com `NULL` quando não há par |
| `RIGHT JOIN` | o espelho do `LEFT` (raro; reescreva como `LEFT`) |
| `FULL JOIN` | os dois lados inteiros |

## As duas armadilhas

> [!warning] Erro comum
> O `LEFT JOIN` que vira `INNER` sem você perceber: um filtro no `WHERE` sobre a tabela da direita.
> ```sql
> SELECT j.nick, g.nome FROM jogadores j
> LEFT JOIN jogadores_jogos jj ON jj.jogador_id = j.id
> LEFT JOIN jogos g ON g.id = jj.jogo_id
> WHERE g.nome = 'Valorant';   -- quem não tem jogo tem g.nome NULL, e o WHERE descarta
> ```
> Se a intenção era "todos os jogadores, mostrando o Valorant de quem tiver", o filtro vai no `ON`: `LEFT JOIN jogos g ON g.id = jj.jogo_id AND g.nome = 'Valorant'`.

> [!warning] Erro comum
> O JOIN que multiplica linhas. Juntar jogadores com jogos **e** com horários na mesma consulta: um jogador com 3 jogos e 4 horários vira 3 × 4 = 12 linhas. Um `COUNT` em cima disso dá 12 em vez de 3. Quando o número parecer alto demais, confira se você juntou dois "muitos" ao mesmo tempo; conte cada um numa consulta separada ou numa subconsulta ([[Subconsultas, CTEs e Views]]).

## JOIN e o ORM

Quando você usar o Prisma, o `include` faz o JOIN por você ([[ORM e Prisma]]). Entender o JOIN é o que te deixa perceber o [[Problema N+1]]: buscar 50 jogadores e depois, num loop, os jogos de cada um, fazendo 51 consultas onde um JOIN faria uma.

## Resumo

- JOIN casa duas listas pela etiqueta: o `ON` diz a regra (`j.id = m.autor_id`).
- `INNER` só deixa quem tem par; `LEFT` mantém toda a esquerda, com `NULL` à direita.
- "Quem não tem" é `LEFT JOIN` + `WHERE direita.coluna IS NULL`.
- Filtro sobre a tabela da direita no `WHERE` transforma o `LEFT` em `INNER`; ponha no `ON`.
- Juntar dois "muitos" na mesma consulta multiplica as linhas.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/sql/join.sql`, rodando no Postgres do Docker com as tabelas do Duos.

**Desafio (35 min).** Popule as tabelas do Duos (5 jogadores, 2 jogos, curtidas e um match com mensagens; deixe um jogador sem jogo cadastrado e um sem curtidas) e escreva: (1) as mensagens de um match com o nick do autor, em ordem; (2) todos os jogadores com seus jogos e ranks, incluindo quem não tem jogo; (3) jogadores que nunca foram curtidos; (4) para um jogador, os nicks de quem ele curtiu; (5) os matches da Ana, mostrando o nick do outro jogador.

> [!todo] Pronto quando
> - a consulta 2 mostra o jogador sem jogo, com o jogo `NULL`;
> - a consulta 3 devolve exatamente quem não tem curtida recebida;
> - nenhuma consulta usa `RIGHT JOIN`;
> - você explica por que a consulta 1 pode ser `INNER`.

> [!tip]- Dica
> Pra consulta 5, o match guarda o par em duas colunas, e a Ana pode estar em qualquer uma. O "outro" é: `CASE WHEN m.jogador_a_id = 1 THEN m.jogador_b_id ELSE m.jogador_a_id END`. Faça o JOIN com jogadores usando essa expressão.

> [!success]- Solução
> ```sql
> -- 1
> SELECT j.nick, msg.texto, msg.enviada_em
> FROM mensagens msg JOIN jogadores j ON j.id = msg.autor_id
> WHERE msg.match_id = 1 ORDER BY msg.enviada_em;
>
> -- 2
> SELECT j.nick, g.nome AS jogo, jj.rank
> FROM jogadores j
> LEFT JOIN jogadores_jogos jj ON jj.jogador_id = j.id
> LEFT JOIN jogos g ON g.id = jj.jogo_id
> ORDER BY j.nick;
>
> -- 3
> SELECT j.nick FROM jogadores j
> LEFT JOIN curtidas c ON c.para_id = j.id
> WHERE c.para_id IS NULL;
>
> -- 4
> SELECT alvo.nick FROM curtidas c JOIN jogadores alvo ON alvo.id = c.para_id WHERE c.de_id = 1;
>
> -- 5
> SELECT m.id, outro.nick
> FROM matches m
> JOIN jogadores outro
>   ON outro.id = CASE WHEN m.jogador_a_id = 1 THEN m.jogador_b_id ELSE m.jogador_a_id END
> WHERE 1 IN (m.jogador_a_id, m.jogador_b_id);
> ```
> A consulta 1 pode ser `INNER` porque toda mensagem tem autor (a chave estrangeira é `NOT NULL`): nunca há mensagem sem par. O erro mais comum é a 3 com `INNER JOIN`, que devolve justamente o contrário, quem **foi** curtido.

## Me teste

> [!question]- Qual a diferença entre `INNER JOIN` e `LEFT JOIN`?
> O `INNER` devolve só as linhas com par nos dois lados; o `LEFT` devolve todas as linhas da esquerda, com `NULL` nas colunas da direita quando não há par.

> [!question]- Como encontrar os registros que não têm relacionamento (os jogadores sem curtidas)?
> `LEFT JOIN` com a outra tabela e `WHERE` na coluna da direita `IS NULL`.

> [!question]- Por que um filtro no `WHERE` pode transformar um `LEFT JOIN` em `INNER`?
> Porque as linhas sem par têm `NULL` nas colunas da direita, e a comparação no `WHERE` descarta essas linhas; pra manter todos, o filtro vai no `ON`.

> [!question]- Como a tabela intermediária de [[Modelagem e Diagrama ER]] aparece num JOIN de N:N?
> Como um passo do meio: junta-se a primeira tabela à intermediária e a intermediária à segunda, com dois JOINs.

> [!question]+ Um jogador tem 3 jogos e 4 horários. Quantas linhas aparecem pra ele em `jogadores JOIN jogadores_jogos JOIN horarios`?
> - a) 3
> - b) 4
> - c) 7
> - d) 12
>
> > [!check]- Resposta
> > **d)** Cada um dos 3 jogos é combinado com cada um dos 4 horários: 3 × 4 = 12. É o JOIN que multiplica linhas, por juntar dois "muitos" na mesma consulta.

## Conexões

**Antes:** [[Modelagem e Diagrama ER]], [[CRUD em SQL]] · **Depois:** [[GROUP BY e HAVING]] · **Relacionados:** [[Problema N+1]], [[Lógica Booleana e Conjuntos]], [[ORM e Prisma]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
