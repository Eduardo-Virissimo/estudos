---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Backup e Restore]]"
  - "[[ORM e Prisma]]"
proximo: "[[Stored Procedures e Triggers]]"
relacionados:
  - "[[Escalabilidade e Disponibilidade]]"
  - "[[Mutex, Semáforos e Deadlock]]"
  - "[[TCP e UDP]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Connection Pooling

> [!abstract] Por que isso importa
> Abrir uma conexão com o banco é caro, e o banco aceita um número limitado delas (o Postgres vem com 100 por padrão). Sem um pool, uma API com movimento ou com várias instâncias esgota esse limite e começa a responder "too many connections". É um erro que só aparece sob carga, então convém entender antes de ele acontecer.

**Ao final, você consegue:**
- explicar por que abrir uma conexão por requisição é ruim;
- configurar o tamanho do pool e entender o que acontece quando ele esgota;
- reconhecer quando é preciso um pooler externo (como o PgBouncer).

## A frota de táxis

O gancho: cada conexão com o banco é um **táxi**. Chamar um táxi novo pra cada viagem e dispensar no fim é lento (ele precisa vir de longe) e, se todo mundo fizer isso, faltam táxis na cidade. O pool é uma **frota própria**: alguns táxis ficam parados na porta; cada requisição pega um, faz a viagem e devolve pra próxima.

Abrir uma conexão envolve conexão TCP, às vezes TLS, autenticação e o Postgres criando um processo novo ([[TCP e UDP]]): dezenas de milissegundos. Reaproveitar uma já aberta custa quase nada.

O Prisma e o driver `pg` já têm um pool embutido:

```ts
// pg
const pool = new Pool({ connectionString: env.DATABASE_URL, max: 10 });
await pool.query("SELECT ..."); // pega uma conexão, usa, devolve

// Prisma: o tamanho vem da URL
// DATABASE_URL=postgresql://...?connection_limit=10&pool_timeout=10
```

## Quando o pool esgota

Se as 10 conexões estão em uso e chega a 11ª requisição, ela **espera na fila** até alguém devolver. Se esperar mais que o `pool_timeout`, dá erro. Isso costuma acontecer por:

- uma consulta lenta segurando conexões ([[Índices e EXPLAIN]]);
- uma transação longa, com chamada externa dentro ([[Transações e ACID]]);
- uma conexão que nunca foi devolvida (um `pool.connect()` sem `release()` no `finally`).

## A conta que importa

O limite é do **banco**, e todas as instâncias da API dividem esse limite:

```text
4 instâncias da API × pool de 20 = 80 conexões   (limite do banco: 100)
escalou pra 8 instâncias × 20      = 160 conexões  → "too many connections"
```

Pool maior não é mais rápido: o banco tem poucos núcleos, e com conexões demais ele perde tempo alternando entre elas. Um pool pequeno (entre 5 e 20 por instância) costuma ser melhor.

> [!warning] Erro comum
> Criar um cliente do banco (ou um `new PrismaClient()`) a cada requisição. Cada um abre o seu próprio pool, e em minutos o banco recusa conexões. Um pool (ou um cliente) só, criado quando a aplicação sobe.

Quando há muitas instâncias, ou ambientes *serverless* (em que cada execução é um processo novo), coloca-se um **pooler externo** entre a API e o banco, como o PgBouncer: ele recebe centenas de conexões das APIs e as distribui por poucas conexões reais. Muitos bancos gerenciados já oferecem um endereço de conexão com pooler.

## Resumo

- Cada conexão é um táxi: abrir é caro, e o banco tem um número limitado.
- O pool mantém conexões abertas e as reaproveita; Prisma e `pg` já têm um.
- Pool esgotado é fila; as causas são consultas lentas, transações longas e conexões não devolvidas.
- O limite é do banco e dividido entre todas as instâncias: pool pequeno, um por aplicação.
- Muitas instâncias ou serverless pedem um pooler externo (PgBouncer).

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Uma API tem 6 instâncias com pool de 25, e o banco aceita 100 conexões. O que acontece, e o que ajustar?
2. Que problema tem este trecho? `const c = await pool.connect(); const r = await c.query(sql); if (!r.rowCount) throw new Error("vazio"); c.release();`
3. Por que aumentar o pool de 20 pra 200 não deixa a API mais rápida?
4. Em que situação um pooler externo como o PgBouncer se torna necessário?
5. As requisições começaram a dar timeout esperando conexão, mas o banco está com a CPU baixa. Qual a primeira coisa a investigar?

> [!success]- Gabarito
> 1. 6 × 25 = 150 conexões, acima do limite de 100: parte das conexões é recusada. Reduzir o pool (por exemplo, 15 por instância) ou usar um pooler externo.
> 2. Se o `throw` acontece, o `release()` nunca roda e a conexão fica presa pra sempre. O `release()` tem que estar num `finally`.
> 3. Porque o banco tem poucos núcleos; com conexões demais, ele gasta tempo alternando entre elas, e as consultas ficam mais lentas. O gargalo não é o número de conexões.
> 4. Quando há muitas instâncias da API ou ambientes serverless, que juntos abririam mais conexões que o banco aceita.
> 5. Conexões presas: transações longas ou conexões não devolvidas (com a CPU baixa, o banco não está ocupado, as conexões é que estão paradas com alguém).

## Me teste

> [!question]- O que é um connection pool?
> Um conjunto de conexões com o banco mantidas abertas e reaproveitadas pelas requisições, em vez de abrir e fechar uma conexão a cada uso.

> [!question]- O que acontece quando todas as conexões do pool estão em uso?
> As requisições novas esperam numa fila até alguma conexão ser devolvida; se a espera passar do tempo limite, dá erro.

> [!question]- Por que o tamanho do pool precisa considerar o número de instâncias da API?
> Porque o limite de conexões é do banco, e todas as instâncias somam as suas conexões contra esse mesmo limite.

> [!question]- Que problema visto em [[Transações e ACID]] também esgota o pool?
> Transações longas (por exemplo, com uma chamada externa dentro), que seguram a conexão durante todo esse tempo.

> [!question]+ O que mais provavelmente causa "too many connections" logo depois de um deploy novo?
> - a) O banco ficou sem disco
> - b) O código novo cria um cliente do banco a cada requisição
> - c) Um índice foi criado
> - d) O pool ficou pequeno demais
>
> > [!check]- Resposta
> > **b)** Cada cliente abre o seu próprio pool, e as conexões se multiplicam até o limite do banco. Um pool pequeno (d) causa fila e espera, não "too many connections".

## Conexões

**Antes:** [[Backup e Restore]], [[ORM e Prisma]] · **Depois:** [[Stored Procedures e Triggers]] · **Relacionados:** [[Escalabilidade e Disponibilidade]], [[Mutex, Semáforos e Deadlock]], [[TCP e UDP]]
