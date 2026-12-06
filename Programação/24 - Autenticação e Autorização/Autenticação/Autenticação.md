---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Auditoria de Dependências]]"
  - "[[Hash de Senha (bcrypt e Argon2)]]"
  - "[[HTTP]]"
proximo: "[[Cookies e Sessions]]"
relacionados:
  - "[[Autorização e RBAC]]"
  - "[[Rate Limiting]]"
  - "[[Middlewares]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Autenticação

> [!abstract] Por que isso importa
> O HTTP não tem memória: cada requisição chega sozinha, sem saber quem mandou a anterior. Autenticação é o mecanismo que faz a API reconhecer "esta requisição é da Ana" em todas as requisições depois do login. É a porta de entrada de quase toda aplicação, e onde mais se cometem erros com consequências graves. Esta nota é o mapa; as próximas detalham cada peça.

**Ao final, você consegue:**
- distinguir autenticação (quem é você) de autorização (o que você pode);
- explicar o fluxo de login e as duas formas de lembrar o usuário: sessão e token;
- escolher entre sessão e token pra um projeto, com argumentos.

## A pulseira do festival

O gancho: num festival, você mostra o **documento uma vez só**, na entrada, e ganha uma **pulseira**. Daí em diante, ninguém pede documento de novo: os seguranças olham a pulseira. O login é mostrar o documento (e-mail e senha); a pulseira é o que a API te dá pra mostrar em toda requisição seguinte.

E a pulseira tem cor: a VIP entra no camarote, a comum não. Olhar a **pulseira pra saber quem é você** é autenticação; olhar a **cor pra saber onde pode entrar** é autorização ([[Autorização e RBAC]]).

| | Pergunta | Falha responde |
|---|---|---|
| **Autenticação** | quem é você? | `401 Unauthorized` (o nome engana: significa "não autenticado") |
| **Autorização** | você pode fazer isto? | `403 Forbidden` |

## O fluxo de login

```text
1. POST /auth/login { email, senha }
2. API busca o usuário e confere a senha com o hash         (Hash de Senha)
3. API cria a "pulseira" e entrega
4. o cliente manda a pulseira em toda requisição seguinte
5. um middleware confere a pulseira e põe o usuário em res.locals
```

O passo 5 é o que protege as rotas ([[Middlewares]]):

```ts
router.get("/me", exigirLogin, (req, res) => {
  res.json(res.locals.usuario);   // exigirLogin já descobriu quem é
});
```

## Sessão ou token: duas pulseiras

Há dois jeitos de fazer a pulseira:

**Sessão (com estado).** A API guarda no servidor (banco ou [[Redis]]) uma ficha "sessão `a8f3...` = usuário 7, expira às 22h" e entrega ao navegador só o **número da ficha**, num cookie. A cada requisição, procura a ficha. É uma **pulseira com número**, conferido numa lista na portaria ([[Cookies e Sessions]]).

**Token (sem estado).** A API entrega um **token assinado** que já traz os dados dentro ("usuário 7, expira às 22h", com uma assinatura que só a API sabe gerar). A cada requisição, confere a assinatura, sem consultar nada. É uma **pulseira holográfica**: o segurança confere o holograma, sem lista ([[JWT e Refresh Token]]).

| | Sessão | Token (JWT) |
|---|---|---|
| onde fica o estado | no servidor | dentro do token |
| deslogar alguém **agora** | apaga a sessão, pronto | difícil: o token vale até expirar |
| cada requisição | uma consulta (rápida, no Redis) | só conferir a assinatura |
| funciona bem com | navegador (cookie automático) | apps mobile, serviços falando entre si |

**Pra uma aplicação web com o seu próprio front, comece com sessão em cookie.** É mais simples de fazer certo, desloga na hora e o cookie `HttpOnly` protege contra roubo por XSS. Tokens brilham quando há vários serviços, apps mobile ou APIs públicas.

> [!warning] Erro comum
> Escolher JWT "porque é moderno" e guardá-lo no `localStorage`. Você perde o logout imediato (sessão) e expõe o token a qualquer XSS ([[XSS e Sanitização]]), juntando o pior dos dois. Se for token no navegador, prefira cookie `HttpOnly`, e entenda o que está trocando.

## O resto do login seguro

- **Limite de tentativas** por IP e por conta ([[Rate Limiting]]).
- **Mesma mensagem** pra e-mail inexistente e senha errada.
- **Expiração**: sessões e tokens têm prazo; "lembrar de mim" é um prazo mais longo, não infinito.
- **Trocar a pulseira no login**: gere uma sessão nova ao autenticar, nunca reaproveite uma que existia antes (isso evita *session fixation*).
- **Encerrar as sessões** ao trocar a senha.
- **MFA** (segundo fator: código no app autenticador, chave física) pra contas importantes.

## Resumo

- Autenticação é a pulseira do festival: documento uma vez no login, pulseira em toda requisição.
- Autenticação = quem é você (401); autorização = o que pode fazer (403).
- Sessão: ficha no servidor, número no cookie; desloga na hora.
- Token: dados assinados dentro do próprio token; sem consulta, mas difícil de revogar.
- Web com front próprio: comece com sessão em cookie `HttpOnly`; tokens pra mobile e serviços.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código. A implementação vem nas próximas notas, no Duos.

### Exercícios

1. 401 ou 403? (a) requisição sem nenhum cookie a `GET /me`; (b) jogador logado tenta acessar `/admin/denuncias`; (c) token expirado; (d) jogador logado tenta apagar o perfil de outro.
2. Um usuário reporta que o celular foi roubado. Com sessões, como você o desloga em todos os lugares? E com JWT de 7 dias sem nada a mais?
3. Sessão ou token? (a) o site do Duos, com front React no mesmo domínio; (b) um app mobile nativo; (c) um serviço interno que chama outro serviço da empresa.
4. Por que gerar um id de sessão novo no momento do login?
5. Descreva o que acontece, passo a passo, entre o usuário clicar "Entrar" e ver a página `/perfil` com os dados dele, numa aplicação com sessão.

> [!success]- Gabarito
> 1. (a) 401; (b) 403; (c) 401; (d) 403 (ou 404, pra não confirmar que existe).
> 2. Com sessões, apaga todas as sessões daquele usuário no servidor, e os cookies roubados deixam de valer na hora. Com JWT de 7 dias sem mais nada, o token roubado continua valendo até expirar; seria preciso uma lista de revogação ou trocar o segredo (o que desloga todo mundo).
> 3. (a) sessão em cookie; (b) token (o app guarda no armazenamento seguro do sistema); (c) token (sem navegador, entre máquinas).
> 4. Pra evitar *session fixation*: se um atacante conseguiu plantar um id de sessão conhecido no navegador da vítima antes do login, esse id passaria a valer como sessão autenticada.
> 5. O front manda `POST /auth/login`; a API confere a senha com o hash, cria a sessão no servidor e responde com `Set-Cookie`; o navegador guarda o cookie; ao abrir `/perfil`, o front chama `GET /me` e o navegador anexa o cookie; o middleware acha a sessão, carrega o usuário, e a rota devolve os dados.

## Me teste

> [!question]- Qual a diferença entre autenticação e autorização?
> Autenticação confirma quem o usuário é; autorização decide o que esse usuário pode fazer.

> [!question]- Qual a diferença entre autenticação por sessão e por token?
> Na sessão, o estado fica no servidor e o cliente guarda só um id num cookie; no token, os dados vão dentro de um token assinado, e o servidor só confere a assinatura, sem guardar nada.

> [!question]- Qual a principal desvantagem de um token sem estado?
> É difícil revogá-lo antes de expirar: deslogar alguém na hora exige uma lista de revogação ou outro mecanismo com estado.

> [!question]- Por que o login usa o `verify` visto em [[Hash de Senha (bcrypt e Argon2)]], em vez de gerar o hash e comparar com `===`?
> Porque cada hash tem o seu próprio salt e parâmetros guardados dentro dele; o `verify` lê esses dados do hash salvo e refaz o cálculo do mesmo jeito. Um hash novo teria outro salt e nunca seria igual.

> [!question]+ Um jogador logado tenta editar o perfil de outro jogador. Que status a API deve responder?
> - a) 401, porque ele não está autenticado
> - b) 403 (ou 404), porque ele está autenticado mas não tem permissão
> - c) 400, porque a requisição é inválida
> - d) 200, ignorando a alteração
>
> > [!check]- Resposta
> > **b)** Ele está autenticado (sabemos quem é), mas não autorizado. O 401 (a) é pra quem não se identificou; o 404 é uma opção pra não revelar que o recurso existe.

## Conexões

**Antes:** [[Auditoria de Dependências]], [[Hash de Senha (bcrypt e Argon2)]], [[HTTP]] · **Depois:** [[Cookies e Sessions]] · **Relacionados:** [[Autorização e RBAC]], [[Rate Limiting]], [[Middlewares]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
