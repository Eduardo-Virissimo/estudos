---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Connection Pooling]]"
  - "[[Transações e ACID]]"
proximo: "[[Redis]]"
relacionados:
  - "[[Organização de Pastas de um Projeto]]"
  - "[[Event Driven e CQRS]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Stored Procedures e Triggers

> [!abstract] Por que isso importa
> Dá pra colocar código **dentro** do banco: funções que você chama (stored procedures) e funções que disparam sozinhas quando uma linha muda (triggers). Você vai encontrar isso em sistemas legados, em bancos de empresas grandes e em alguns casos pontuais em que é a melhor ferramenta. Pra júnior, o essencial é reconhecer, saber os casos bons e entender por que a maioria dos times prefere a regra no código da aplicação.

**Ao final, você consegue:**
- explicar o que são funções, procedures e triggers no Postgres;
- reconhecer os casos em que um trigger faz sentido;
- explicar os custos de esconder regras de negócio dentro do banco.

## A regra que mora no cofre

O gancho: colocar a regra no banco é **guardar a regra dentro do cofre**. Ela fica protegida: vale não importa quem acesse o banco, seja a API, um script ou um colega no `psql`. Mas fica escondida: quem lê o código da aplicação não a vê, ela não aparece nos testes comuns e não é fácil de versionar e revisar.

**Função ou procedure**: código guardado no banco que você chama.

```sql
CREATE FUNCTION total_curtidas(jogador bigint) RETURNS bigint AS $$
  SELECT count(*) FROM curtidas WHERE para_id = jogador;
$$ LANGUAGE sql STABLE;

SELECT nick, total_curtidas(id) FROM jogadores;
```

**Trigger**: uma função que dispara **sozinha** antes ou depois de um `INSERT`, `UPDATE` ou `DELETE`.

```sql
CREATE FUNCTION marcar_atualizacao() RETURNS trigger AS $$
BEGIN
  NEW.atualizado_em := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER jogadores_atualizado_em
BEFORE UPDATE ON jogadores
FOR EACH ROW EXECUTE FUNCTION marcar_atualizacao();
```

Agora qualquer `UPDATE` em jogadores preenche `atualizado_em`, sem a aplicação precisar lembrar.

## Quando faz sentido

Os casos bons têm algo em comum: são **mecânicos**, não regras de negócio, e precisam valer pra qualquer um que escreva no banco.

- Preencher colunas técnicas (`atualizado_em`).
- **Auditoria**: gravar numa tabela de histórico quem mudou o quê e quando, sem depender de cada rota lembrar.
- Manter um contador desnormalizado em dia ([[Normalização]]), dentro da mesma transação da escrita.
- Operações pesadas sobre muitos dados, que seriam lentas indo e voltando entre a API e o banco.

## Por que a maioria dos times evita

| Regra no código da aplicação | Regra no banco |
|---|---|
| visível pra quem lê o projeto | escondida: o `UPDATE` faz mais do que parece |
| testada com Vitest, revisada no PR | precisa de testes contra o banco real |
| fácil de depurar com o debugger | difícil de depurar |
| escala adicionando instâncias da API | o banco, que é o recurso mais difícil de escalar, faz mais trabalho |
| em TypeScript | em PL/pgSQL, que pouca gente do time conhece |

> [!warning] Erro comum
> Regra de negócio importante num trigger ("ao criar a curtida, se for mútua, cria o match e manda notificação"). Um dia alguém investiga por que um match apareceu sozinho, procura no código inteiro, e não acha nada. Regras de negócio ficam no service, à vista ([[Organização de Pastas de um Projeto]]). Se usar trigger, documente e crie-o por migration, como qualquer mudança de estrutura.

## Resumo

- Código no banco é a regra no cofre: vale pra todos, mas fica escondida.
- Função ou procedure você chama; trigger dispara sozinha em `INSERT`, `UPDATE` ou `DELETE`.
- Bons usos são mecânicos: `atualizado_em`, auditoria, contadores, operações pesadas sobre muitos dados.
- Regra de negócio fica no código da aplicação: visível, testável, fácil de depurar.
- Se usar, crie por migration e documente.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Trigger ou código da aplicação? (a) preencher `atualizado_em` em toda alteração; (b) mandar um e-mail quando sai um match; (c) gravar num histórico toda mudança de saldo de uma carteira; (d) decidir se dois jogadores são compatíveis.
2. Um colega não entende por que o `rank` de um jogador muda sozinho depois de um `UPDATE` na tabela de partidas. Qual a suspeita, e onde procurar?
3. Por que mandar um e-mail de dentro de um trigger é especialmente ruim?
4. Qual a diferença entre um trigger `BEFORE UPDATE` e um `AFTER UPDATE`?
5. Por que triggers devem ser criados por migrations?

> [!success]- Gabarito
> 1. (a) trigger serve bem; (b) aplicação (efeito externo, com retry e fila); (c) trigger serve bem (auditoria que não pode ser esquecida); (d) aplicação (regra de negócio).
> 2. Um trigger na tabela de partidas que atualiza o rank. Procurar com `\d partidas` no psql (lista os triggers) ou na pasta de migrations.
> 3. Porque o e-mail é um efeito externo, lento e que pode falhar, preso à transação do banco: se a transação for desfeita depois, o e-mail já foi; e uma falha do e-mail pode derrubar a escrita.
> 4. O `BEFORE` roda antes da gravação e pode alterar a linha que vai ser salva (`NEW`); o `AFTER` roda depois, com a linha já gravada, bom pra efeitos em outras tabelas, como auditoria.
> 5. Porque são parte da estrutura do banco; criados à mão, existem num banco e não nos outros, e ninguém sabe que estão lá.

## Me teste

> [!question]- Qual a diferença entre uma stored procedure e um trigger?
> A procedure (ou função) é chamada explicitamente; o trigger dispara sozinho quando acontece um `INSERT`, `UPDATE` ou `DELETE` na tabela.

> [!question]- Por que a maioria dos times evita regras de negócio no banco?
> Porque ficam escondidas de quem lê o código da aplicação, são mais difíceis de testar, revisar e depurar, e colocam mais trabalho no banco, que é difícil de escalar.

> [!question]- Dê dois bons usos de trigger.
> Preencher colunas técnicas como `atualizado_em` e gravar auditoria (histórico de mudanças) que não pode depender de cada rota lembrar.

> [!question]- Por que um contador mantido por trigger resolve o principal risco da desnormalização vista em [[Normalização]]?
> Porque o trigger atualiza o contador na mesma transação da escrita, em todo caminho que escreve na tabela, e ninguém consegue esquecer de manter a cópia em dia.

> [!question]+ Onde deve ficar a regra "duas curtidas mútuas criam um match e notificam os jogadores"?
> - a) Num trigger na tabela de curtidas
> - b) No service da aplicação, numa transação, com a notificação depois
> - c) Numa view
> - d) Numa stored procedure chamada pelo front
>
> > [!check]- Resposta
> > **b)** É regra de negócio com efeito externo (notificação): fica no service, à vista e testável. No trigger (a), ficaria escondida, e a notificação ficaria presa à transação do banco.

## Conexões

**Antes:** [[Connection Pooling]], [[Transações e ACID]] · **Depois:** [[Redis]] · **Relacionados:** [[Organização de Pastas de um Projeto]], [[Event Driven e CQRS]]
