---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Problema N+1]]"
  - "[[Chaves e Constraints]]"
proximo: "[[Backup e Restore]]"
relacionados:
  - "[[Índices e EXPLAIN]]"
  - "[[Ética Profissional]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Soft Delete

> [!abstract] Por que isso importa
> "Apaguei sem querer, dá pra recuperar?" é um pedido comum de usuário, e muitas empresas precisam manter o histórico por lei ou por auditoria. O soft delete resolve marcando o registro como apagado em vez de removê-lo. Mas ele tem um custo que pega muita gente: **toda** consulta passa a precisar lembrar de esconder os apagados.

**Ao final, você consegue:**
- implementar soft delete com uma coluna `deleted_at`;
- lembrar dos cuidados: filtros, unicidade e relações;
- decidir quando usar soft delete e quando apagar de verdade.

## A lixeira do computador

O gancho: o soft delete é a **lixeira do computador**. "Apagar" um arquivo só o move pra lixeira: ele some da pasta, mas dá pra restaurar. Só "esvaziar a lixeira" apaga de verdade.

```sql
ALTER TABLE jogadores ADD COLUMN deleted_at timestamptz;   -- NULL = ativo

-- "Apagar"
UPDATE jogadores SET deleted_at = now() WHERE id = 7;

-- Restaurar
UPDATE jogadores SET deleted_at = NULL WHERE id = 7;

-- Toda consulta normal passa a filtrar
SELECT nick FROM jogadores WHERE deleted_at IS NULL;
```

Usar uma data (em vez de um `ativo boolean`) dá de brinde **quando** foi apagado, o que ajuda a esvaziar a lixeira depois de 30 dias.

## Os cuidados

**Toda consulta precisa do filtro.** É o grande custo. Esqueceu o `WHERE deleted_at IS NULL` em uma tela, e o jogador apagado aparece na busca. Formas de não depender da memória: concentrar o filtro no repository (uma função só que todas as consultas usam), uma **view** só com os ativos ([[Subconsultas, CTEs e Views]]), ou uma extensão do ORM que acrescenta o filtro sozinho.

**Unicidade.** Com `nick UNIQUE`, um jogador apagado continua "ocupando" o nick, e ninguém mais pode usá-lo. A solução é um índice único só entre os ativos:

```sql
CREATE UNIQUE INDEX nick_unico_ativos ON jogadores (nick) WHERE deleted_at IS NULL;
```

**Relações.** O `ON DELETE CASCADE` não dispara, porque nada foi apagado de verdade. As curtidas e matches do jogador "apagado" continuam lá, e você precisa decidir o que fazer com elas.

> [!warning] Erro comum
> Usar soft delete pra dados pessoais que a pessoa pediu pra apagar. A LGPD dá ao usuário o direito de ter os dados eliminados; esconder com `deleted_at` não é eliminar. Nesses casos, apague de verdade ou anonimize (troque nome, e-mail e afins por valores sem significado) ([[Ética Profissional]]).

## Quando usar

| Use soft delete | Apague de verdade |
|---|---|
| o usuário pode querer desfazer (posts, projetos) | dados pessoais com pedido de exclusão |
| histórico exigido (pedidos, notas fiscais, transações) | dados temporários (tokens expirados, sessões) |
| auditoria: quem apagou e quando | tabelas enormes de eventos, em que guardar tudo custa caro |

## Resumo

- Soft delete é a lixeira: marca `deleted_at` em vez de remover, e dá pra restaurar.
- Toda consulta precisa de `WHERE deleted_at IS NULL`: centralize o filtro (repository, view).
- Unicidade só entre ativos, com índice único parcial.
- O `CASCADE` não dispara: decida o que acontece com os relacionados.
- Dado pessoal com pedido de exclusão se apaga ou anonimiza de verdade.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Escreva o SQL que "esvazia a lixeira": apaga de verdade os jogadores marcados como apagados há mais de 30 dias.
2. Um jogador apagado com soft delete deixou o nick "Sova" ocupado, e um novo cadastro com "Sova" falha. Como resolver sem perder a unicidade entre os ativos?
3. A tela de matches mostra um jogador que foi apagado ontem. Qual a causa provável?
4. Soft delete ou apagar de verdade? (a) o histórico de pedidos de uma loja; (b) um usuário que pediu a exclusão da conta pela LGPD; (c) um rascunho de post; (d) tokens de recuperação de senha vencidos.
5. Por que `deleted_at timestamptz` é melhor que `apagado boolean`?

> [!success]- Gabarito
> 1. `DELETE FROM jogadores WHERE deleted_at < now() - interval '30 days';`
> 2. Trocar o `UNIQUE` comum por um índice único parcial: `CREATE UNIQUE INDEX ON jogadores (nick) WHERE deleted_at IS NULL;`
> 3. A consulta de matches não filtra `deleted_at IS NULL` no jogador (o filtro está espalhado e foi esquecido nessa).
> 4. (a) soft delete (histórico); (b) apagar ou anonimizar de verdade; (c) soft delete, pra poder desfazer; (d) apagar de verdade.
> 5. Porque guarda também quando foi apagado, o que permite esvaziar a lixeira por idade e auditar.

## Me teste

> [!question]- O que é soft delete?
> Marcar um registro como apagado (normalmente com uma data em `deleted_at`) em vez de removê-lo, permitindo restaurar e manter histórico.

> [!question]- Qual o principal custo do soft delete?
> Toda consulta precisa filtrar os registros apagados; se uma esquecer, eles aparecem onde não deviam.

> [!question]- Por que soft delete não atende a um pedido de exclusão pela LGPD?
> Porque os dados continuam guardados; a lei exige eliminar ou anonimizar, não só esconder.

> [!question]- O que acontece com o `ON DELETE CASCADE` de [[Chaves e Constraints]] quando se usa soft delete?
> Não dispara, porque a linha não é removida de verdade; os registros relacionados continuam lá e precisam de um tratamento à parte.

> [!question]+ Como manter o nick único só entre os jogadores ativos?
> - a) `UNIQUE (nick, deleted_at)`
> - b) `CREATE UNIQUE INDEX ON jogadores (nick) WHERE deleted_at IS NULL`
> - c) Conferir no código antes de inserir
> - d) Não dá, tem que apagar de verdade
>
> > [!check]- Resposta
> > **b)** O índice único parcial vale só pras linhas ativas. Em (a), como `NULL` nunca é igual a `NULL`, dois ativos com o mesmo nick passariam; em (c), a checagem no código não aguenta requisições simultâneas.

## Conexões

**Antes:** [[Problema N+1]], [[Chaves e Constraints]] · **Depois:** [[Backup e Restore]] · **Relacionados:** [[Índices e EXPLAIN]], [[Ética Profissional]]
