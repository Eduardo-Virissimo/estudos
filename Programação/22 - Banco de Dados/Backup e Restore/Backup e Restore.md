---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Soft Delete]]"
  - "[[PostgreSQL]]"
proximo: "[[Connection Pooling]]"
relacionados:
  - "[[Linux para Servidores]]"
  - "[[Replicação, Sharding e CAP]]"
  - "[[Gestão de Secrets]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Backup e Restore

> [!abstract] Por que isso importa
> Um `DELETE` sem `WHERE`, uma migration errada, um disco que morre, um ransomware: cedo ou tarde, todo banco perde dados. A pergunta não é "se", é "quanto você perde quando acontecer". E o erro clássico não é a falta de backup: é ter um backup que **ninguém nunca tentou restaurar** e que, no dia em que precisa, não funciona.

**Ao final, você consegue:**
- fazer backup e restore de um banco Postgres com `pg_dump` e `pg_restore`;
- explicar a regra 3-2-1 e o que backups gerenciados oferecem;
- montar um teste de restauração e entender por que ele é a parte mais importante.

## O seguro que você precisa testar

O gancho: backup é um **seguro**. Você paga todo mês sem usar, e só descobre se ele funciona no dia do acidente. A diferença é que, com backup, dá pra **testar o seguro antes**: restaurar num banco separado e conferir que os dados voltam. Backup que nunca foi restaurado é uma promessa, não um seguro.

```bash
# Backup do banco inteiro, no formato próprio do Postgres (compactado, flexível)
pg_dump -Fc -d "postgresql://duos:duos@localhost:5432/duos" -f duos-2026-12-06.dump

# Restaurar num banco novo (vazio)
createdb -h localhost -U duos duos_restaurado
pg_restore -d "postgresql://duos:duos@localhost:5432/duos_restaurado" duos-2026-12-06.dump
```

Com Docker, rode as ferramentas dentro do container:

```bash
docker compose exec db pg_dump -U duos -Fc duos > duos.dump
docker compose exec -T db pg_restore -U duos -d duos_restaurado < duos.dump
```

O `-Fc` (formato custom) permite restaurar só uma tabela, se precisar. O formato SQL puro (sem `-Fc`) gera um arquivo de texto legível, bom pra bancos pequenos ou pra mover dados entre versões.

## A regra 3-2-1

A regra clássica de backup:

- **3** cópias dos dados (a original e mais duas);
- em **2** tipos de armazenamento diferentes;
- **1** delas fora do lugar (outra região, outro provedor).

Um backup no mesmo disco do banco morre junto com o disco. Um backup no mesmo servidor some junto com o servidor. E um backup acessível com a mesma senha do servidor pode ser apagado pelo mesmo invasor.

## Backups gerenciados

Bancos gerenciados (Neon, Supabase, RDS da AWS) fazem backup automático todo dia e guardam os logs de transação, o que permite o **point-in-time recovery**: voltar o banco ao estado exato de, por exemplo, "hoje às 14h32", um minuto antes do `DELETE` errado. Isso é muito melhor do que um `pg_dump` diário, que pode perder até 24 horas de dados.

Duas medidas guiam a escolha:
- **RPO** (quanto dado você aceita perder): backup diário = até 24 h; point-in-time = minutos.
- **RTO** (quanto tempo pra voltar a funcionar): restaurar 200 GB pode levar horas.

> [!warning] Erro comum
> Nunca testar o restore. O backup estava sendo gerado vazio há meses por um erro de permissão, ou o arquivo está corrompido, ou ninguém sabe a senha pra descriptografar, ou restaurar leva 9 horas e ninguém sabia. Agende um teste de restauração (mensal, por exemplo): restaurar num banco à parte e conferir a contagem de linhas das tabelas principais.

> [!warning] Erro comum
> Deixar o arquivo de backup num lugar público ou sem proteção. O backup tem **todos** os dados, inclusive e-mails e hashes de senha: um `.dump` esquecido num bucket aberto é um vazamento completo. Backup é tão sensível quanto o banco: criptografado e com acesso restrito ([[Gestão de Secrets]]).

## Resumo

- Backup é um seguro que dá pra testar antes: restaure de verdade e confira.
- `pg_dump -Fc` gera o backup; `pg_restore` restaura num banco vazio.
- Regra 3-2-1: três cópias, dois tipos de armazenamento, uma fora do lugar.
- Bancos gerenciados oferecem point-in-time recovery; RPO é quanto você perde, RTO é quanto demora pra voltar.
- Backup tem todos os dados: criptografado, com acesso restrito.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), num script `api/scripts/backup.sh` (os arquivos `.dump` fora do Git).

**Desafio (25 min).** Faça o ciclo completo no banco do Duos: gere um backup com `pg_dump -Fc`, simule o desastre (`DELETE FROM curtidas;` sem `WHERE`), restaure o backup num banco novo `duos_restaurado`, confira que as curtidas estão lá e copie-as de volta. Escreva um script que gera o backup com a data no nome.

> [!todo] Pronto quando
> - o script gera um arquivo como `backups/duos-2026-12-06.dump`;
> - depois do `DELETE`, o banco `duos_restaurado` tem as curtidas que sumiram;
> - você comparou a contagem de linhas das tabelas principais entre o original (antes do desastre) e o restaurado;
> - a pasta `backups/` está no `.gitignore`.

> [!tip]- Dica
> Pra copiar só as curtidas de volta: `pg_dump -Fc -t curtidas` do banco restaurado, e `pg_restore --data-only` no banco original. A data no nome: `$(date +%F)`.

> [!success]- Solução
> ```bash
> #!/usr/bin/env bash
> set -euo pipefail
> mkdir -p backups
> arquivo="backups/duos-$(date +%F).dump"
> docker compose exec -T db pg_dump -U duos -Fc duos > "$arquivo"
> echo "backup salvo em $arquivo ($(du -h "$arquivo" | cut -f1))"
> ```
> ```bash
> # o desastre e a recuperação
> docker compose exec db psql -U duos -c "DELETE FROM curtidas;"
> docker compose exec db createdb -U duos duos_restaurado
> docker compose exec -T db pg_restore -U duos -d duos_restaurado < backups/duos-2026-12-06.dump
> docker compose exec db psql -U duos -d duos_restaurado -c "SELECT count(*) FROM curtidas;"
> docker compose exec -T db pg_dump -U duos -Fc -t curtidas duos_restaurado \
>   | docker compose exec -T db pg_restore -U duos -d duos --data-only
> ```
> O `set -euo pipefail` faz o script parar no primeiro erro, em vez de gerar um backup vazio em silêncio. O erro mais comum é esquecer o `-T` no `docker compose exec` ao redirecionar a saída: o arquivo sai com caracteres de terminal no meio e não restaura.

## Me teste

> [!question]- Por que testar a restauração é a parte mais importante do backup?
> Porque só a restauração prova que o backup funciona; um backup corrompido, vazio ou impossível de abrir só seria descoberto no dia do desastre.

> [!question]- O que diz a regra 3-2-1?
> Três cópias dos dados, em dois tipos de armazenamento diferentes, com uma delas fora do lugar.

> [!question]- Qual a diferença entre RPO e RTO?
> RPO é quanto dado você aceita perder (o intervalo desde o último ponto recuperável); RTO é quanto tempo leva pra voltar a funcionar.

> [!question]- Por que o arquivo de backup precisa da mesma proteção que as senhas, segundo [[Gestão de Secrets]]?
> Porque ele contém todos os dados do banco; quem obtém o arquivo tem acesso a tudo, como se tivesse invadido o banco.

> [!question]+ Às 15h, alguém rodou um `DELETE` sem `WHERE`. Qual recurso permite voltar ao estado das 14h59?
> - a) Um `pg_dump` feito toda madrugada
> - b) O point-in-time recovery de um banco gerenciado
> - c) O `ROLLBACK`, depois do `COMMIT`
> - d) O soft delete
>
> > [!check]- Resposta
> > **b)** Ele usa os logs de transação pra reconstruir o banco num instante exato. O dump da madrugada (a) perde tudo das 3h às 15h; depois do `COMMIT`, não há `ROLLBACK` (c).

## Conexões

**Antes:** [[Soft Delete]], [[PostgreSQL]] · **Depois:** [[Connection Pooling]] · **Relacionados:** [[Linux para Servidores]], [[Replicação, Sharding e CAP]], [[Gestão de Secrets]]
