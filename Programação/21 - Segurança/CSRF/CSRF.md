---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[XSS e Sanitização]]"
  - "[[HTTP]]"
proximo: "[[Cabeçalhos de Segurança]]"
relacionados:
  - "[[Cookies e Sessions]]"
  - "[[CORS]]"
  - "[[JWT e Refresh Token]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# CSRF

> [!abstract] Por que isso importa
> Você está logado no Duos. Abre um site qualquer em outra aba, e ele, escondido, faz seu navegador mandar uma requisição pro Duos apagando sua conta, e o Duos aceita, porque o cookie de login foi junto. Isso é CSRF (*Cross-Site Request Forgery*). Ele só existe quando a autenticação é por cookie, que é justamente o jeito mais seguro contra XSS, então você precisa saber se proteger dos dois.

**Ao final, você consegue:**
- explicar por que o navegador envia o cookie numa requisição vinda de outro site;
- proteger a aplicação com o atributo `SameSite` e com um token CSRF;
- dizer quando o CSRF não é um risco (e por quê).

## O cartão de crédito que viaja sozinho

O gancho: o cookie de login é como um **cartão de crédito que o navegador leva em toda compra numa loja**, automaticamente. O CSRF é um golpista que, de outra loja, **preenche um pedido em seu nome** e manda pra loja onde você tem cadastro. O navegador, obediente, anexa o cartão. A loja vê o cartão válido e aceita.

```html
<!-- Na página do atacante, evil.dev -->
<form action="https://api.duos.dev/conta/apagar" method="POST">
  <input type="hidden" name="confirmar" value="sim">
</form>
<script>document.forms[0].submit();</script>
```

Você abre `evil.dev`, o formulário é enviado sozinho pro Duos, o navegador anexa o cookie de sessão do Duos, e a conta é apagada. O atacante **não vê** a resposta (o [[CORS]] impede), mas não precisa: o estrago é a ação.

Repare: o CORS **não** protege contra isso. Ele impede o site de **ler** a resposta, não de **enviar** um formulário.

## Defesa 1: SameSite

O atributo `SameSite` do cookie diz ao navegador **quando** levá-lo em requisições vindas de outros sites ([[Cookies e Sessions]]):

```ts
res.cookie("sessao", id, { httpOnly: true, secure: true, sameSite: "lax" });
```

| `SameSite` | O cookie vai em requisições de outro site? |
|---|---|
| `Strict` | nunca (nem ao clicar num link pro seu site: a pessoa chega deslogada) |
| `Lax` (padrão dos navegadores atuais) | só em navegação de nível superior com GET (clicar num link); não em POST, nem em `fetch` ou imagens |
| `None` (exige `Secure`) | sempre: volta o risco de CSRF |

Com `Lax`, o formulário de POST do atacante chega sem o cookie, e o ataque falha. Pra isso funcionar, uma regra que você já conhece de [[REST]] fica essencial: **GET nunca muda nada**. Um `GET /conta/apagar` passaria pelo `Lax`, porque links com GET levam o cookie.

> [!warning] Erro comum
> Rota que altera dados com GET: `GET /curtir?para=7` ou `GET /logout`. Com `SameSite=Lax`, um `<img src="https://api.duos.dev/curtir?para=7">` em qualquer site faz o navegador da vítima curtir, com o cookie junto. Toda ação que muda estado é POST, PUT, PATCH ou DELETE.

## Defesa 2: o token CSRF

Pra uma proteção que não depende só do navegador, o servidor exige em cada requisição que muda algo um **token secreto** que só a sua página conhece. O site do atacante consegue fazer o navegador mandar o cookie, mas não consegue **ler** o token (o CORS e a política de mesma origem impedem).

O padrão mais simples pra APIs com front separado é o *double submit*: o servidor põe o token num cookie legível e o front o copia num header:

```ts
// front: lê o cookie csrf e manda num header em toda requisição que muda dados
fetch("/api/conta", { method: "DELETE", credentials: "include", headers: { "X-CSRF-Token": lerCookie("csrf") } });

// API: o header precisa bater com o cookie
function exigirCsrf(req: Request, res: Response, next: NextFunction) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const token = req.get("X-CSRF-Token");
  if (!token || token !== req.cookies.csrf) throw new ErroApp(403, "CSRF_INVALIDO", "Requisição recusada");
  next();
}
```

Um header personalizado também tem um efeito extra: requisições de outro site com headers personalizados disparam o *preflight* do CORS, e o seu servidor não as autoriza.

## Quando o CSRF não é risco

Se a API autentica por **token no header** `Authorization: Bearer ...` (e não por cookie), o navegador não anexa nada sozinho: o site do atacante não tem o token. Aí não há CSRF ([[JWT e Refresh Token]]). Em troca, o token fica acessível ao JavaScript, e um XSS o rouba. É a troca clássica: **cookie `HttpOnly` protege do XSS e pede defesa contra CSRF; token no header não tem CSRF e fica exposto ao XSS**.

## Resumo

- CSRF é o cartão que viaja sozinho: outro site faz o navegador mandar uma requisição, e o cookie de login vai junto.
- O CORS não protege: ele bloqueia a leitura da resposta, não o envio.
- `SameSite=Lax` (ou `Strict`) impede o cookie em POSTs vindos de outros sites; GET nunca muda dados.
- Token CSRF (por exemplo, *double submit* num header) é a segunda camada.
- Autenticação só por header `Authorization` não tem CSRF, mas expõe o token ao XSS.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Por que o navegador manda o cookie do Duos numa requisição que saiu do site `evil.dev`?
2. Uma API usa cookie com `SameSite=Lax` e tem a rota `GET /jogadores/7/banir`. Ela está protegida contra CSRF? Por quê?
3. Uma API autentica só com `Authorization: Bearer` guardado no `localStorage`. Ela precisa de token CSRF? E qual o risco que ela tem no lugar?
4. Por que o atacante não consegue simplesmente ler o token CSRF do cookie `csrf` e mandar no header?
5. O CORS da API libera só `https://duos.dev`. Isso impede um formulário em `evil.dev` de fazer POST com o cookie? Explique.

> [!success]- Gabarito
> 1. Porque o navegador anexa os cookies de um domínio a toda requisição pra ele, não importa de qual página a requisição saiu (a não ser que o `SameSite` diga o contrário).
> 2. Não. O `Lax` deixa o cookie ir em navegações GET vindas de outros sites; a rota que muda dados com GET pode ser disparada por um link ou uma imagem. Precisa virar POST.
> 3. Não precisa: o navegador não anexa o header sozinho, e o site do atacante não tem o token. O risco no lugar é o XSS: qualquer script na página lê o `localStorage` e rouba o token.
> 4. Porque o cookie pertence ao domínio do Duos, e a política de mesma origem impede que uma página de `evil.dev` leia cookies de outro domínio.
> 5. Não. O CORS controla se a página pode ler a resposta (e os preflights), mas um formulário HTML comum é enviado sem preflight; o POST chega com o cookie (se o `SameSite` permitir).

## Me teste

> [!question]- O que é CSRF?
> Um ataque em que outro site faz o navegador da vítima enviar uma requisição a uma aplicação onde ela está logada; o cookie de sessão vai junto e a aplicação executa a ação como se fosse a vítima.

> [!question]- Como o atributo `SameSite=Lax` protege contra CSRF?
> Fazendo o navegador não enviar o cookie em requisições POST (e outras que não são navegação GET) que vêm de outros sites.

> [!question]- Por que rotas que mudam dados nunca devem usar GET?
> Porque o `SameSite=Lax` ainda envia o cookie em navegações GET vindas de outros sites, e um link ou uma imagem conseguem disparar a ação.

> [!question]- Por que o [[CORS]] não é uma defesa contra CSRF?
> Porque ele só impede que a página de outra origem leia a resposta; o formulário é enviado mesmo assim, e a ação acontece no servidor.

> [!question]+ Uma aplicação guarda a sessão num cookie `HttpOnly` sem `SameSite` definido explicitamente. O que é verdade?
> - a) Ela está totalmente protegida contra XSS e CSRF
> - b) O `HttpOnly` protege o cookie de ser lido por script, mas não impede o CSRF; defina `SameSite` e use token CSRF
> - c) Ela não tem risco de CSRF porque o cookie não pode ser lido
> - d) Ela precisa trocar o cookie pelo `localStorage`
>
> > [!check]- Resposta
> > **b)** O CSRF não precisa ler o cookie: basta o navegador enviá-lo. O `HttpOnly` resolve a leitura (XSS), não o envio. Os navegadores atuais aplicam `Lax` por padrão, mas declarar explicitamente e somar um token é o seguro.

## Conexões

**Antes:** [[XSS e Sanitização]], [[HTTP]] · **Depois:** [[Cabeçalhos de Segurança]] · **Relacionados:** [[Cookies e Sessions]], [[CORS]], [[JWT e Refresh Token]]
