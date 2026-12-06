---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[OAuth]]"
  - "[[Hash de Senha (bcrypt e Argon2)]]"
proximo: "[[Autorização e RBAC]]"
relacionados:
  - "[[Redis]]"
  - "[[Filas e Background Jobs]]"
  - "[[Rate Limiting]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Recuperação de Senha

> [!abstract] Por que isso importa
> "Esqueci minha senha" é uma porta dos fundos oficial da sua aplicação: quem passa por ela entra na conta sem saber a senha. Se for mal feita, é por ela que o atacante entra. Um bom fluxo combina um token secreto de uso único, validade curta, respostas que não revelam quem tem conta e o encerramento das sessões no final. São poucos passos, e cada um fecha um buraco conhecido.

**Ao final, você consegue:**
- desenhar o fluxo de recuperação de senha de ponta a ponta;
- gerar, guardar e conferir um token de uso único com validade curta;
- evitar vazamento de quais e-mails têm conta e encerrar sessões ao trocar a senha.

## A chave do chaveiro

O gancho: perdeu a chave de casa? O chaveiro não te dá uma cópia da antiga; ele deixa **uma chave provisória na sua caixa de correio** (que só você abre), que funciona **uma vez** e **só hoje**. Você entra e **troca a fechadura**. Recuperar senha é isso: o e-mail é a caixa de correio, o link é a chave provisória, e trocar a senha (e derrubar as sessões) é trocar a fechadura.

## O fluxo

```text
1. POST /auth/esqueci { email }
   → sempre responde 202 "Se o e-mail existir, enviamos um link"
   → se existir: gera token aleatório, guarda o HASH dele com validade de 30 min, envia o link por e-mail
2. Usuário abre https://duos.dev/redefinir?token=Xy9...
3. POST /auth/redefinir { token, novaSenha }
   → confere hash + validade + não usado
   → grava o hash da nova senha, invalida o token, encerra TODAS as sessões
```

## As regras, uma a uma

**Resposta sempre igual.** "Este e-mail não está cadastrado" diz ao atacante quais e-mails têm conta. Responda o mesmo pra todos, e envie o e-mail em segundo plano ([[Filas e Background Jobs]]), pra que o tempo de resposta também não denuncie.

**Token aleatório de verdade.** `randomBytes(32)`, nunca `Math.random()`, nunca algo derivado do e-mail ou do horário.

**Guarde o hash do token, não o token.** Se o banco vazar, os tokens em texto puro dariam acesso a qualquer conta com pedido pendente. Como o token é longo e aleatório, um SHA-256 basta (aqui não precisa de algoritmo lento: não há senha fraca pra adivinhar).

**Uso único e validade curta.** 15 a 60 minutos; marcou como usado, nunca mais vale. Pedir de novo invalida o anterior.

**Trocar a fechadura.** Ao redefinir, encerre todas as sessões ([[Cookies e Sessions]]): se o motivo foi uma invasão, o invasor sai junto.

```ts
import { randomBytes, createHash } from "node:crypto";
const sha256 = (t: string) => createHash("sha256").update(t).digest("hex");

export async function pedirRecuperacao(email: string) {
  const usuario = await repo.buscarPorEmail(email);
  if (!usuario) return;                                   // nada vaza: o controller responde 202 igual
  const token = randomBytes(32).toString("base64url");
  await redis.set(`recuperacao:${sha256(token)}`, String(usuario.id), { EX: 30 * 60 });
  await fila.add("email-recuperacao", { para: usuario.email, link: `${env.WEB_URL}/redefinir?token=${token}` });
}

export async function redefinir(token: string, novaSenha: string) {
  const chave = `recuperacao:${sha256(token)}`;
  const usuarioId = await redis.getDel(chave);           // lê e apaga de uma vez: uso único
  if (!usuarioId) throw new ErroApp(400, "TOKEN_INVALIDO", "Link inválido ou expirado");
  await repo.atualizarSenha(Number(usuarioId), await hash(novaSenha));
  await sairDeTodos(Number(usuarioId));
}
```

O `GETDEL` do [[Redis]] faz a leitura e a remoção numa operação atômica: duas requisições simultâneas com o mesmo token não conseguem usar os dois.

> [!warning] Erro comum
> Montar o link com o `Host` da requisição: `` `https://${req.headers.host}/redefinir?token=...` ``. O atacante pede a recuperação da conta da vítima mandando `Host: evil.dev`; a vítima recebe um e-mail legítimo com um link pro site do atacante, clica, e entrega o token. A URL do link vem de configuração (`env.WEB_URL`), nunca da requisição.

> [!warning] Erro comum
> Página de redefinição que carrega scripts de terceiros ou links externos com o token ainda na URL. O token pode vazar pelo header `Referer`. Use `Referrer-Policy: no-referrer` nessa página ([[Cabeçalhos de Segurança]]) e, de preferência, tire o token da URL assim que a página carregar.

E coloque **limite de tentativas** nas duas rotas ([[Rate Limiting]]): uma pra ninguém inundar a caixa de e-mail de alguém, outra pra ninguém ficar chutando tokens.

## Resumo

- Recuperação é a chave provisória do chaveiro: na caixa de correio, uso único, só hoje; depois, troca a fechadura.
- Resposta igual pra e-mail existente ou não; e-mail enviado em segundo plano.
- Token de `randomBytes`, guardado como hash, com validade curta e uso único (`GETDEL`).
- Ao redefinir: novo hash de senha e todas as sessões encerradas.
- Link montado com a URL da configuração, nunca com o `Host`; `no-referrer` na página; limite de tentativas.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), em `api/`.

**Desafio (40 min).** Implemente `POST /auth/esqueci` e `POST /auth/redefinir` no Duos, com tokens no Redis. Em desenvolvimento, em vez de enviar e-mail, registre o link no log. Escreva testes de integração cobrindo: e-mail inexistente responde igual ao existente; token funciona uma vez só; token expirado é recusado; depois de redefinir, a sessão antiga recebe 401.

> [!todo] Pronto quando
> - `POST /auth/esqueci` responde 202 com o mesmo corpo pra e-mail existente e inexistente;
> - o Redis guarda o hash do token, nunca o token;
> - usar o mesmo token duas vezes falha na segunda;
> - a sessão que estava aberta antes da redefinição deixa de funcionar.

> [!tip]- Dica
> Pra testar a expiração sem esperar 30 minutos, receba a validade por configuração (no teste, 1 segundo) ou apague a chave no próprio teste. Pra pegar o token gerado no teste, injete um "enviador de e-mail" falso que guarda a última mensagem ([[Mocks e Stubs]]).

> [!success]- Solução
> ```ts
> it("token de recuperação vale uma vez e derruba as sessões", async () => {
>   const agente = request.agent(app);
>   await agente.post("/auth/login").send({ email: "ana@duos.dev", senha: "senha-antiga-1" }).expect(200);
>
>   await request(app).post("/auth/esqueci").send({ email: "ana@duos.dev" }).expect(202);
>   const token = new URL(emailFalso.ultimo().link).searchParams.get("token")!;
>
>   await request(app).post("/auth/redefinir").send({ token, novaSenha: "senha-nova-123" }).expect(204);
>   await request(app).post("/auth/redefinir").send({ token, novaSenha: "outra-senha-99" }).expect(400);
>   await agente.get("/me").expect(401);
> });
>
> it("não revela quais e-mails existem", async () => {
>   const a = await request(app).post("/auth/esqueci").send({ email: "ana@duos.dev" });
>   const b = await request(app).post("/auth/esqueci").send({ email: "ninguem@duos.dev" });
>   expect([a.status, a.body]).toEqual([b.status, b.body]);
> });
> ```
> O erro mais comum é conferir o token e só depois apagá-lo, em duas operações: duas requisições simultâneas passam pela conferência antes de qualquer uma apagar.

## Me teste

> [!question]- Por que a rota "esqueci a senha" responde igual pra e-mail existente e inexistente?
> Pra não revelar a um atacante quais e-mails têm conta no sistema.

> [!question]- Por que guardar o hash do token de recuperação, e não o token?
> Porque, se o banco ou o Redis vazar, os tokens em texto puro dariam acesso imediato às contas com pedido pendente; com o hash, não.

> [!question]- O que deve acontecer com as sessões do usuário depois que ele redefine a senha?
> Todas devem ser encerradas, pra que um eventual invasor perca o acesso junto com a senha antiga.

> [!question]- Por que, ao contrário da senha em [[Hash de Senha (bcrypt e Argon2)]], o token de recuperação pode usar SHA-256, que é rápido?
> Porque o token é longo e totalmente aleatório: não há como adivinhá-lo testando possibilidades, então a lentidão não acrescenta proteção. A lentidão existe pra senhas porque pessoas escolhem senhas fracas e previsíveis.

> [!question]+ O link de recuperação é montado com `req.headers.host`. Que ataque isso permite?
> - a) SQL Injection
> - b) O atacante pede a recuperação da conta da vítima com um `Host` falso, e a vítima recebe um link pro site do atacante, entregando o token
> - c) Nenhum, o `Host` sempre é o do servidor
> - d) XSS no e-mail
>
> > [!check]- Resposta
> > **b)** O `Host` vem do cliente e pode ser forjado. O e-mail sai do seu sistema, parece legítimo, mas aponta pro atacante. A URL base tem que vir da configuração.

## Conexões

**Antes:** [[OAuth]], [[Hash de Senha (bcrypt e Argon2)]] · **Depois:** [[Autorização e RBAC]] · **Relacionados:** [[Redis]], [[Filas e Background Jobs]], [[Rate Limiting]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
