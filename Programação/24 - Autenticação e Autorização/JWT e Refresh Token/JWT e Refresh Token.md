---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Cookies e Sessions]]"
  - "[[Criptografia]]"
  - "[[JSON]]"
proximo: "[[OAuth]]"
relacionados:
  - "[[Autenticação]]"
  - "[[CSRF]]"
  - "[[Monólito e Microsserviços]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# JWT e Refresh Token

> [!abstract] Por que isso importa
> O JWT (*JSON Web Token*) está em todo tutorial de autenticação e em muitas vagas. É útil de verdade quando vários serviços ou apps mobile precisam confiar no mesmo login sem consultar um banco central. Mas é fácil de usar mal: dados sensíveis no token, tokens que valem um mês, assinatura não conferida. Entender como ele funciona, e o par token de acesso curto + refresh token, evita esses erros.

**Ao final, você consegue:**
- ler as três partes de um JWT e explicar o que a assinatura garante;
- emitir e verificar um JWT com uma biblioteca, conferindo algoritmo e expiração;
- explicar o par token de acesso curto + refresh token, e a rotação do refresh.

## O crachá plastificado

O gancho: o JWT é um **crachá plastificado com selo holográfico**. Tudo está escrito à vista no crachá (nome, setor, validade), e **qualquer um lê**. O que impede a falsificação é o **selo**, que só a empresa sabe fazer: se alguém raspar "estagiário" e escrever "diretor", o selo não bate.

Um JWT tem três partes em Base64, separadas por pontos:

```text
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI3IiwicGFwZWwiOiJqb2dhZG9yIiwiZXhwIjoxNzY1MDQ1MDAwfQ.Qk3...
      cabeçalho                          payload                                      assinatura
```

```json
{ "alg": "HS256" }                                         // cabeçalho: como foi assinado
{ "sub": "7", "papel": "jogador", "exp": 1765045000 }      // payload: os dados (as "claims")
```

A **assinatura** é calculada sobre o cabeçalho e o payload com um segredo que só o servidor tem. Mudou uma vírgula, a assinatura deixa de conferir ([[Criptografia]]).

> [!warning] Erro comum
> Pôr dados sensíveis no payload (e-mail, CPF, permissões internas detalhadas) achando que está escondido. O payload é só Base64: cole o token no jwt.io e leia tudo. Assinatura impede **alterar**, não impede **ler**. No payload, só o mínimo: o id (`sub`), o papel e a expiração.

## Emitir e verificar

```ts
import { SignJWT, jwtVerify } from "jose";

const SEGREDO = new TextEncoder().encode(env.JWT_SECRET);   // longo e aleatório, vindo de env

export async function emitirAcesso(usuario: { id: number; papel: string }) {
  return new SignJWT({ papel: usuario.papel })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(usuario.id))
    .setIssuedAt()
    .setExpirationTime("15m")        // curto de propósito
    .sign(SEGREDO);
}

export async function verificarAcesso(token: string) {
  const { payload } = await jwtVerify(token, SEGREDO, { algorithms: ["HS256"] });  // confere assinatura e exp
  return { id: Number(payload.sub), papel: payload.papel as string };
}
```

O cliente manda o token no header: `Authorization: Bearer eyJ...`. O middleware chama `verificarAcesso` e põe o usuário em `res.locals`.

> [!warning] Erro comum
> Usar `jwt.decode()` (que só lê o Base64) em vez de `verify()` (que confere a assinatura e a expiração). Com `decode`, qualquer um forja um token com `"papel":"admin"`. Fixe também os algoritmos aceitos (`algorithms: ["HS256"]`): versões antigas de bibliotecas aceitavam `"alg": "none"`, um token sem assinatura.

## O problema da revogação, e o refresh token

Um JWT vale até o `exp`, e o servidor não guarda nada pra apagar. Se ele vale 30 dias e é roubado, o ladrão tem 30 dias. A solução é dividir em dois:

- **Token de acesso**: JWT **curto** (5 a 15 minutos), enviado em toda requisição. Se vazar, vale pouco tempo.
- **Refresh token**: longo (dias ou semanas), **guardado no servidor** e usado **só** pra pedir um novo token de acesso em `POST /auth/refresh`. Como está no servidor, dá pra revogar.

```text
login        → { acesso (15 min), refresh (30 dias) }
requisições  → Authorization: Bearer <acesso>
acesso expirou (401) → POST /auth/refresh com o refresh → novo acesso + NOVO refresh
logout       → apaga o refresh no servidor
```

Repare: o refresh token reintroduz estado no servidor. Você ganha a validação sem consulta em quase toda requisição e mantém a capacidade de deslogar (com até 15 minutos de atraso).

**Rotação**: a cada uso, o refresh é **trocado** por um novo, e o antigo é invalidado. Se um refresh **já usado** aparecer de novo, alguém o roubou: revogue toda a família de tokens daquele login.

Onde guardar no navegador: o refresh num cookie `HttpOnly; Secure; SameSite=Strict` com `Path=/auth/refresh` (só vai pra essa rota); o acesso, na memória da aplicação (uma variável, não o `localStorage`).

## Quando o JWT vale a pena

- **Vários serviços** que precisam confiar no login sem consultar o serviço de autenticação a cada requisição ([[Monólito e Microsserviços]]).
- **Apps mobile** e clientes que não são navegador.
- **Login de terceiros**: o OpenID Connect entrega a identidade num JWT ([[OAuth]]).

Pra uma aplicação web comum com o próprio front, a sessão em cookie é mais simples e revoga na hora ([[Cookies e Sessions]]).

## Resumo

- JWT é o crachá plastificado: todo mundo lê, ninguém falsifica sem o segredo.
- Três partes em Base64: cabeçalho, payload (claims) e assinatura. Nada sensível no payload.
- Sempre `verify` (assinatura + expiração + algoritmo fixo), nunca só `decode`.
- Acesso curto (15 min) + refresh longo guardado no servidor, com rotação a cada uso.
- JWT brilha com vários serviços e apps mobile; pra web comum, sessão em cookie.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/jwt` (o Duos fica com sessões; aqui é pra sentir o JWT na mão).

**Desafio (40 min).** Monte uma API Express mínima com `POST /auth/login` que devolve um token de acesso (1 minuto, pra testar rápido) e um refresh token (num cookie `HttpOnly`, guardado num `Map` em memória); `GET /me` protegida por `Bearer`; e `POST /auth/refresh` com rotação. Prove os três comportamentos: token expirado dá 401; refresh dá um token novo; reusar um refresh já usado é recusado e derruba a família.

> [!todo] Pronto quando
> - colar o token no jwt.io mostra o payload só com `sub`, `papel`, `iat` e `exp`;
> - trocar `papel` no payload (no jwt.io) e mandar o token alterado dá 401;
> - depois de 1 minuto, `/me` dá 401, e o refresh devolve um acesso que funciona;
> - usar o mesmo refresh duas vezes dá 401 na segunda, e o refresh novo também para de funcionar.

> [!tip]- Dica
> Guarde no `Map` o refresh como chave e `{ usuarioId, familia, usado: false }` como valor. A família é um id gerado no login; ao detectar reuso, apague todos os refresh daquela família.

> [!success]- Solução
> ```ts
> const refreshs = new Map<string, { usuarioId: number; familia: string; usado: boolean }>();
>
> function novoRefresh(usuarioId: number, familia = randomUUID()) {
>   const token = randomBytes(32).toString("base64url");
>   refreshs.set(token, { usuarioId, familia, usado: false });
>   return token;
> }
>
> app.post("/auth/refresh", async (req, res) => {
>   const atual = refreshs.get(req.cookies.refresh);
>   if (!atual) return res.status(401).end();
>   if (atual.usado) {                                    // reuso: alguém roubou
>     for (const [t, r] of refreshs) if (r.familia === atual.familia) refreshs.delete(t);
>     return res.status(401).end();
>   }
>   atual.usado = true;
>   const refresh = novoRefresh(atual.usuarioId, atual.familia);
>   res.cookie("refresh", refresh, { httpOnly: true, secure: true, sameSite: "strict", path: "/auth/refresh" });
>   res.json({ acesso: await emitirAcesso({ id: atual.usuarioId, papel: "jogador" }) });
> });
> ```
> O erro mais comum é apagar o refresh usado em vez de marcá-lo: aí o reuso vira um simples "não encontrado", e você perde o sinal de que ele foi roubado.

## Me teste

> [!question]- Quais são as três partes de um JWT?
> O cabeçalho (algoritmo), o payload (as claims, como `sub` e `exp`) e a assinatura, cada uma em Base64 e separadas por pontos.

> [!question]- O que a assinatura do JWT garante, e o que ela não garante?
> Garante que o conteúdo não foi alterado e que foi emitido por quem tem o segredo; não esconde o conteúdo, que qualquer um lê.

> [!question]- Por que separar token de acesso curto e refresh token longo?
> Pra que o token enviado em toda requisição, se vazar, valha pouco tempo, enquanto o refresh, guardado no servidor, permite renovar o acesso e pode ser revogado.

> [!question]- Por que o payload de um JWT é legível, segundo a diferença entre codificar e criptografar vista em [[Criptografia]]?
> Porque o payload é apenas codificado em Base64, não criptografado; qualquer um decodifica, e a assinatura só impede que ele seja alterado.

> [!question]+ Um middleware lê o token com `jwt.decode(token)` e usa o `papel` do payload. Qual o problema?
> - a) Nenhum, o `decode` confere a assinatura
> - b) O `decode` não confere a assinatura nem a expiração, então qualquer um forja um token de admin
> - c) O `decode` é lento demais
> - d) O problema é só não usar HTTPS
>
> > [!check]- Resposta
> > **b)** `decode` só decodifica o Base64. É o `verify` que confere a assinatura e a expiração; sem ele, um token editado à mão é aceito.

## Conexões

**Antes:** [[Cookies e Sessions]], [[Criptografia]], [[JSON]] · **Depois:** [[OAuth]] · **Relacionados:** [[Autenticação]], [[CSRF]], [[Monólito e Microsserviços]]
