---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Índices e EXPLAIN]]"
  - "[[CRUD em SQL]]"
proximo: "[[ORM e Prisma]]"
relacionados:
  - "[[Race Condition]]"
  - "[[Mutex, Semáforos e Deadlock]]"
  - "[[Chaves e Constraints]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Transações e ACID

> [!abstract] Por que isso importa
> Transferir dinheiro é tirar de uma conta e pôr na outra. Se o servidor cair entre os dois passos, o dinheiro some. Se duas pessoas compram o último ingresso no mesmo milissegundo, as duas recebem. Transações resolvem os dois problemas, e é por elas que bancos relacionais são a escolha padrão pra qualquer coisa que envolva dinheiro, estoque ou consistência.

**Ao final, você consegue:**
- agrupar comandos numa transação com `BEGIN`, `COMMIT` e `ROLLBACK`;
- explicar o que garantem as quatro letras do ACID;
- evitar a corrida do "último item" com `SELECT ... FOR UPDATE` ou uma atualização condicional.

## Tudo ou nada

O gancho: uma transação é um **pacote lacrado**: ou chega inteiro, ou não chega nada. Os comandos dentro dela valem todos juntos (`COMMIT`) ou são todos desfeitos (`ROLLBACK`). Nunca fica pela metade.

```sql
BEGIN;
UPDATE carteiras SET saldo = saldo - 100 WHERE id = 1;
UPDATE carteiras SET saldo = saldo + 100 WHERE id = 2;
COMMIT;   -- os dois valem; se algo falhar antes, ROLLBACK e nenhum vale
```

No Duos, o momento do match é um pacote assim: gravar a segunda curtida **e** criar o match. Se o servidor cai entre os dois, sem transação, sobra uma curtida mútua sem match.

No código, com o driver `pg` (o Prisma tem o equivalente, `$transaction`):

```ts
const cliente = await pool.connect();
try {
  await cliente.query("BEGIN");
  await cliente.query("INSERT INTO curtidas (de_id, para_id) VALUES ($1, $2)", [de, para]);
  const mutua = await cliente.query("SELECT 1 FROM curtidas WHERE de_id = $1 AND para_id = $2", [para, de]);
  if (mutua.rowCount) {
    await cliente.query("INSERT INTO matches (jogador_a_id, jogador_b_id) VALUES (least($1::bigint, $2::bigint), greatest($1::bigint, $2::bigint))", [de, para]);
  }
  await cliente.query("COMMIT");
} catch (erro) {
  await cliente.query("ROLLBACK");
  throw erro;
} finally {
  cliente.release();
}
```

## As quatro garantias: ACID

| Letra | Garantia | Na prática |
|---|---|---|
| **A**tomicidade | tudo ou nada | a transferência nunca fica pela metade |
| **C**onsistência | o banco vai de um estado válido pra outro válido | as constraints valem ao fim da transação; se uma quebrar, tudo volta |
| **I**solamento | transações simultâneas não se atrapalham (até certo ponto) | uma transação não vê os dados pela metade de outra |
| **D**urabilidade | depois do `COMMIT`, está gravado | mesmo que o servidor caia um segundo depois |

O "até certo ponto" do isolamento é onde moram os bugs.

## A corrida pelo último item

O isolamento padrão do Postgres (*Read Committed*) impede ver dados não confirmados, mas **não** impede isto:

```text
Pessoa A                                  Pessoa B
SELECT estoque FROM ingressos → 1
                                          SELECT estoque FROM ingressos → 1
UPDATE ingressos SET estoque = 0
                                          UPDATE ingressos SET estoque = 0
COMMIT  (vendeu)                          COMMIT  (vendeu também!)
```

As duas leram 1, as duas acharam que havia ingresso. É uma [[Race Condition]], e transação sozinha não resolve. Três soluções:

**1. Atualização condicional (a mais simples).** Deixe o banco conferir e alterar num passo só:

```sql
UPDATE ingressos SET estoque = estoque - 1 WHERE id = 7 AND estoque > 0 RETURNING estoque;
-- 1 linha: vendeu. 0 linhas: esgotou.
```

**2. Trancar a linha com `FOR UPDATE`.** O `SELECT` reserva a linha até o fim da transação; quem chega depois espera:

```sql
BEGIN;
SELECT estoque FROM ingressos WHERE id = 7 FOR UPDATE;   -- B fica esperando aqui
UPDATE ingressos SET estoque = estoque - 1 WHERE id = 7;
COMMIT;                                                  -- agora B lê o valor novo
```

**3. Uma constraint.** `CHECK (estoque >= 0)` faz o segundo `UPDATE` falhar ([[Chaves e Constraints]]). É uma rede de segurança ótima junto com as outras.

> [!warning] Erro comum
> O padrão "lê, decide no código, escreve" sem proteção: `SELECT saldo`, `if (saldo >= valor)` no TypeScript, depois `UPDATE`. Entre a leitura e a escrita, outra requisição pode ter mudado o saldo. Mova a decisão pro banco (o `WHERE saldo >= valor` no `UPDATE`) ou tranque a linha.

> [!warning] Erro comum
> Transação longa: abrir uma transação, chamar uma API externa de pagamento (3 segundos) e só então dar `COMMIT`. Durante esse tempo, as linhas ficam trancadas e a conexão ocupada; com movimento, a fila trava. Faça a chamada externa fora da transação, e deixe a transação só com os comandos de banco, curta.

> [!info]- Aprofundamento: deadlock
> Se A tranca a linha 1 e espera a 2, enquanto B tranca a 2 e espera a 1, os dois esperam pra sempre: um **deadlock**. O Postgres detecta e cancela uma das transações com erro. A prevenção é trancar sempre na mesma ordem (por exemplo, pelo id crescente) ([[Mutex, Semáforos e Deadlock]]).

## Resumo

- Transação é o pacote lacrado: `BEGIN`, comandos, `COMMIT` (vale tudo) ou `ROLLBACK` (nada vale).
- ACID: atomicidade, consistência, isolamento e durabilidade.
- O isolamento padrão não impede a corrida "lê, decide, escreve" entre duas transações.
- Soluções: `UPDATE` condicional, `SELECT ... FOR UPDATE`, e uma `CHECK` como rede de segurança.
- Transações curtas: nada de chamada externa lenta lá dentro.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), em `api/sql/`, rodando no Postgres do Docker com dois terminais `psql` abertos.

**Desafio (35 min).** Reproduza a corrida na mão: crie uma tabela `vagas_torneio (id, restantes)` com 1 vaga, abra dois `psql` e faça as duas sessões "lerem e depois atualizarem" intercaladas, como no diagrama, até as duas conseguirem a vaga. Depois repita com `FOR UPDATE` e veja a segunda sessão esperar. Por fim, escreva a versão com `UPDATE` condicional e a `CHECK (restantes >= 0)`.

> [!todo] Pronto quando
> - você reproduziu as duas sessões vendendo a mesma vaga, e `restantes` terminou incoerente;
> - com `FOR UPDATE`, a segunda sessão travou até a primeira dar `COMMIT`, e depois leu 0;
> - o `UPDATE` condicional devolve 0 linhas quando não há vaga;
> - um `UPDATE vagas_torneio SET restantes = -1` falha pela `CHECK`.

> [!tip]- Dica
> Nas duas sessões, comece com `BEGIN;`. O segredo é a ordem: sessão A lê, sessão B lê, A atualiza e dá `COMMIT`, B atualiza e dá `COMMIT`. Com `FOR UPDATE`, o `SELECT` da sessão B já fica travado.

> [!success]- Solução
> ```sql
> CREATE TABLE vagas_torneio (id int PRIMARY KEY, restantes int NOT NULL CHECK (restantes >= 0));
> INSERT INTO vagas_torneio VALUES (1, 1);
>
> -- versão segura, numa linha só
> UPDATE vagas_torneio SET restantes = restantes - 1
> WHERE id = 1 AND restantes > 0
> RETURNING restantes;
> ```
> Rodando o `UPDATE` condicional nas duas sessões ao mesmo tempo, a segunda espera a primeira (o `UPDATE` tranca a linha), relê o valor e, com `restantes = 0`, não atualiza nada. Na API, "0 linhas afetadas" vira um 409 "Vagas esgotadas". O erro mais comum é testar a corrida só com uma sessão e concluir que "não tem problema".

## Me teste

> [!question]- O que significa a atomicidade de uma transação?
> Que todos os comandos dela valem juntos ou nenhum vale: se algo falhar no meio, tudo é desfeito.

> [!question]- Por que "ler o saldo, conferir no código e depois atualizar" é perigoso mesmo dentro de uma transação?
> Porque, no isolamento padrão, outra transação pode alterar o valor entre a leitura e a escrita, e as duas decidem com base no mesmo valor antigo.

> [!question]- O que o `SELECT ... FOR UPDATE` faz?
> Tranca as linhas lidas até o fim da transação; outras transações que tentarem alterá-las (ou trancá-las) esperam.

> [!question]- Por que uma [[Race Condition]] no banco é parecida com uma em código concorrente?
> Porque nos dois casos duas execuções leem o mesmo estado, decidem com base nele e escrevem, e o resultado depende de quem chegou primeiro; a solução também é parecida: tornar o "ler e escrever" uma operação só ou trancar o recurso.

> [!question]+ Qual destas é a forma mais simples de vender o último ingresso sem vender duas vezes?
> - a) `SELECT estoque` e, no código, `if (estoque > 0)` antes do `UPDATE`
> - b) `UPDATE ingressos SET estoque = estoque - 1 WHERE id = 7 AND estoque > 0`, conferindo se uma linha foi afetada
> - c) Pôr um `sleep` antes do `UPDATE`
> - d) Usar `SELECT *` em vez de `SELECT estoque`
>
> > [!check]- Resposta
> > **b)** A condição e a alteração acontecem no mesmo comando, e o banco tranca a linha durante o `UPDATE`. Em (a), duas requisições podem passar pelo `if` ao mesmo tempo.

## Conexões

**Antes:** [[Índices e EXPLAIN]], [[CRUD em SQL]] · **Depois:** [[ORM e Prisma]] · **Relacionados:** [[Race Condition]], [[Mutex, Semáforos e Deadlock]], [[Chaves e Constraints]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
