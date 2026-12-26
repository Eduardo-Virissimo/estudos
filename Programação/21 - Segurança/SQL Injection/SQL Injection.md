---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[OWASP Top 10]]"
  - "[[CRUD em SQL]]"
proximo: "[[XSS e Sanitização]]"
relacionados:
  - "[[ORM e Prisma]]"
  - "[[Paginação e Filtros]]"
  - "[[Strings]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# SQL Injection

> [!abstract] Por que isso importa
> SQL Injection é um dos ataques mais antigos e mais destrutivos que existem: um campo de formulário vira um comando no seu banco, e o atacante lê, altera ou apaga o que quiser. Já derrubou empresas grandes e vazou milhões de senhas. E a defesa é quase sempre uma linha: nunca colar valores no texto do SQL. É pergunta certa em entrevista de back-end.

**Ao final, você consegue:**
- explicar como uma entrada maliciosa vira um comando SQL;
- escrever consultas parametrizadas no driver, no Prisma e em SQL cru;
- proteger as partes que não podem ser parâmetro, como nomes de coluna e a ordenação.

## O formulário que vira ordem

O gancho: imagine um **atendente que lê em voz alta** o que está escrito no formulário, como parte de uma ordem pro cofre: "Abra a gaveta do cliente ___". Se o cliente escreve no campo "João. E também abra todas as gavetas", o atendente lê a frase inteira, e o cofre obedece. É isso que o SQL Injection faz: o dado do usuário é **lido como parte do comando**.

```ts
// Vulnerável: o texto do usuário é colado dentro do SQL
const sql = `SELECT * FROM usuarios WHERE email = '${email}' AND senha_hash = '${hash}'`;
```

Com o e-mail `' OR 1=1 --`, o SQL vira:

```sql
SELECT * FROM usuarios WHERE email = '' OR 1=1 --' AND senha_hash = '...'
```

O `'` fecha o texto, o `OR 1=1` é sempre verdade, e o `--` transforma o resto em comentário. A consulta devolve **todos** os usuários, e o login entra como o primeiro deles (muitas vezes, o administrador). Com outras entradas, dá pra ler tabelas inteiras (`UNION SELECT`) ou apagar dados.

## A defesa: parâmetros

Na consulta **parametrizada**, o SQL e os valores viajam **separados**. O banco recebe o comando com buracos (`$1`, `$2`) e, depois, os valores, que são tratados **sempre como dados**, nunca como parte do comando:

```ts
// driver pg
await db.query("SELECT id, nick FROM usuarios WHERE email = $1", [email]);

// Prisma: os métodos já parametrizam
await prisma.usuario.findUnique({ where: { email } });

// Prisma com SQL cru: o template transforma cada ${} em parâmetro
await prisma.$queryRaw`SELECT id FROM usuarios WHERE email = ${email}`;
```

Agora `' OR 1=1 --` é procurado literalmente como um e-mail, e não acha ninguém. Voltando ao atendente: o formulário vai num envelope fechado, e o cofre sabe que o conteúdo do envelope é só um nome.

> [!warning] Erro comum
> "Escapar" na mão: trocar `'` por `''` ou remover caracteres "perigosos" com [[Strings|replace]]. Sempre existe um caso que escapa (outras codificações, outros caracteres, outro banco). Não conserte o texto colado; não cole. Parâmetros resolvem pela raiz.

## O que não pode ser parâmetro

Parâmetros servem pra **valores**. Nomes de coluna, de tabela e palavras como `ASC`/`DESC` não podem ser parâmetro, e é aí que a injeção volta disfarçada ([[Paginação e Filtros]]):

```ts
// Vulnerável: o nome da coluna veio da URL
await db.query(`SELECT * FROM jogadores ORDER BY ${req.query.ordem}`);

// Seguro: uma lista fechada traduz o pedido pra uma coluna conhecida
const COLUNAS = { nick: "nick", recentes: "criado_em" } as const;
const coluna = COLUNAS[req.query.ordem as keyof typeof COLUNAS] ?? "criado_em";
await db.query(`SELECT * FROM jogadores ORDER BY ${coluna}`);
```

O valor que entra no SQL sai do **seu** código (a lista), nunca do usuário.

> [!warning] Erro comum
> `prisma.$queryRawUnsafe` com texto montado, ou `$queryRaw(Prisma.raw(...))` com dado do usuário. As versões "unsafe" e "raw" existem pra casos em que você controla o texto; com entrada do usuário, a injeção volta inteira ([[ORM e Prisma]]).

## Camadas extras

Parâmetros são **a** defesa. Algumas camadas reduzem o estrago se algo escapar:
- O usuário do banco que a API usa **não** é o superusuário: só tem permissão nas tabelas dela, sem `DROP`.
- Erros do banco não vão pro cliente ([[Tratamento de Erros na API]]): mensagens de SQL ensinam o atacante.
- Validação de entrada com Zod reduz o que chega, mas **não substitui** os parâmetros (um nick válido pode conter `'`).

## Resumo

- SQL Injection é o formulário lido como parte da ordem: o dado do usuário vira comando.
- `' OR 1=1 --` fecha o texto, cria uma condição sempre verdadeira e comenta o resto.
- A defesa é parâmetro (`$1`, os métodos do Prisma, `$queryRaw` com template): SQL e dados viajam separados.
- Nomes de coluna e ordenação não podem ser parâmetro: use uma lista fechada no seu código.
- Camadas extras: usuário do banco com poucos privilégios e erros de SQL fora da resposta.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/sqli` (uma API vulnerável de propósito, que nunca deve ir pra um repositório de verdade).

**Desafio (35 min).** Monte uma mini API Express com Postgres que tem um login vulnerável (SQL montado com template string) e uma busca de jogadores com `ORDER BY` vindo da URL. Ataque as duas: entre sem senha com `' OR 1=1 --`, e use a ordenação pra provocar um erro do banco. Depois corrija as duas com parâmetros e lista fechada, e confirme que os ataques param de funcionar.

> [!todo] Pronto quando
> - o ataque de login funcionava antes e falha depois da correção;
> - a busca com `?ordem=nick;DROP TABLE x` não executa nada e cai na ordenação padrão;
> - nenhuma consulta do código final monta SQL com dado do usuário;
> - a resposta de erro não mostra nenhuma mensagem do Postgres.

> [!tip]- Dica
> Pro ataque, mande no corpo do login: `{ "email": "' OR 1=1 --", "senha": "qualquer" }`. Se a sua consulta compara a senha em outra condição depois do e-mail, o `--` a transforma em comentário.

> [!success]- Solução
> ```ts
> // Login corrigido: parâmetro, e a senha conferida com o hash (nunca no SQL)
> app.post("/login", async (req, res) => {
>   const { email, senha } = req.body;
>   const { rows } = await db.query("SELECT id, senha_hash FROM usuarios WHERE email = $1", [email]);
>   const usuario = rows[0];
>   if (!usuario || !(await verificarSenha(usuario.senha_hash, senha))) {
>     res.status(401).json({ erro: "E-mail ou senha inválidos" });
>     return;
>   }
>   res.json({ id: usuario.id });
> });
>
> // Ordenação corrigida: lista fechada
> const ORDENS = { nick: "nick ASC", recentes: "criado_em DESC" } as const;
> app.get("/jogadores", async (req, res) => {
>   const ordem = ORDENS[req.query.ordem as keyof typeof ORDENS] ?? ORDENS.recentes;
>   const { rows } = await db.query(`SELECT id, nick FROM jogadores ORDER BY ${ordem} LIMIT 20`);
>   res.json(rows);
> });
> ```
> Repare que a senha não entra no SQL: o banco devolve o hash e a comparação acontece no código ([[Hash de Senha (bcrypt e Argon2)]]). O erro mais comum na correção é parametrizar o e-mail e esquecer a ordenação, que continua injetável.

## Me teste

> [!question]- Como funciona um SQL Injection?
> O dado do usuário é colado no texto do SQL e, com aspas e operadores, muda o significado do comando, que passa a fazer o que o atacante quer.

> [!question]- Por que consultas parametrizadas resolvem o problema?
> Porque o comando e os valores são enviados separados; o banco trata os valores sempre como dados, nunca como parte do SQL.

> [!question]- Como proteger uma ordenação que vem da URL, se nomes de coluna não podem ser parâmetro?
> Com uma lista fechada no código que traduz o pedido pra uma coluna conhecida; o texto que entra no SQL sai sempre da lista, nunca do usuário.

> [!question]- Por que validar o nick com o esquema de [[Validação com Zod]] não substitui os parâmetros?
> Porque um valor válido pelas regras do negócio ainda pode conter caracteres como `'`; a validação reduz o que chega, mas só o parâmetro garante que o valor não vira comando.

> [!question]+ Qual destas consultas é segura?
> - a) ``db.query(`SELECT * FROM jogadores WHERE nick = '${nick}'`)``
> - b) `db.query("SELECT * FROM jogadores WHERE nick = '" + nick.replace("'", "") + "'")`
> - c) `db.query("SELECT * FROM jogadores WHERE nick = $1", [nick])`
> - d) ``prisma.$queryRawUnsafe(`SELECT * FROM jogadores WHERE nick = '${nick}'`)``
>
> > [!check]- Resposta
> > **c)** O valor vai como parâmetro. Em (b), o `replace` tira só a primeira aspa e ainda deixa outras brechas; (a) e (d) colam o texto direto no SQL.

## Conexões

**Antes:** [[OWASP Top 10]], [[CRUD em SQL]] · **Depois:** [[XSS e Sanitização]] · **Relacionados:** [[ORM e Prisma]], [[Paginação e Filtros]], [[Strings]]
