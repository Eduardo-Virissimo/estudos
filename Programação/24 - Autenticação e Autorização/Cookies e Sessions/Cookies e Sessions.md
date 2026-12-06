---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Autenticação]]"
  - "[[Redis]]"
proximo: "[[JWT e Refresh Token]]"
relacionados:
  - "[[CSRF]]"
  - "[[XSS e Sanitização]]"
  - "[[Web Storage]]"
  - "[[CORS]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Cookies e Sessions

> [!abstract] Por que isso importa
> Sessão em cookie é a forma mais comum, e geralmente a mais segura, de manter um usuário logado numa aplicação web. O navegador cuida de guardar e enviar o cookie sozinho, e três atributos bem escolhidos fecham as portas pro roubo por XSS, pro envio por HTTP e pro CSRF. Saber configurar esses atributos é o que separa um login seguro de um vulnerável.

**Ao final, você consegue:**
- explicar como o servidor cria um cookie e como o navegador o devolve;
- configurar os atributos `HttpOnly`, `Secure`, `SameSite` e `Max-Age`;
- implementar login, logout e "sair de todos os dispositivos" com sessões guardadas no Redis.

## A comanda do bar

O gancho: num bar com comanda, você chega e recebe um **cartão com um número**. Tudo que você consome é anotado **no sistema do bar**, ligado àquele número; o cartão em si não tem nada escrito além do número. Perdeu o cartão? O bar cancela aquele número. A sessão é isso: o **cookie é o cartão** (só um id aleatório), e a **sessão é o registro no servidor**.

```text
Resposta do login:
  Set-Cookie: sid=k8Jd02mQ...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800

Toda requisição seguinte, o navegador manda sozinho:
  Cookie: sid=k8Jd02mQ...
```

O servidor nunca confia em nada **dentro** do cookie além do id: os dados (quem é, quando expira) ficam na sessão, do lado dele.

## Os atributos que importam

| Atributo | O que faz | Protege contra |
|---|---|---|
| `HttpOnly` | o JavaScript da página não lê o cookie (`document.cookie` não o vê) | roubo por [[XSS e Sanitização\|XSS]] |
| `Secure` | só vai por HTTPS | interceptação na rede |
| `SameSite=Lax` | não vai em POSTs vindos de outros sites | [[CSRF]] |
| `Max-Age` / `Expires` | quando o navegador apaga o cookie | sessões eternas |
| `Path` / `Domain` | pra quais caminhos e domínios ele vai | vazar o cookie pra subdomínios que não precisam |

Sem `Max-Age`, é um **cookie de sessão do navegador**: some quando o navegador fecha (ou não, nos navegadores que restauram as abas). Com `Max-Age`, persiste pelo tempo definido: é o "lembrar de mim".

> [!warning] Erro comum
> Guardar dados do usuário no próprio cookie (`papel=admin`) e confiar neles. O cookie está no computador do usuário: ele edita como quiser nas DevTools. O cookie só leva um id aleatório e impossível de adivinhar; os dados ficam no servidor.

## Sessões no Redis

As sessões precisam de um lugar rápido, que todas as instâncias da API enxerguem e que apague sozinho o que expirou: o [[Redis]] com TTL é perfeito.

```ts
import { randomBytes } from "node:crypto";

const SETE_DIAS = 7 * 24 * 60 * 60;

export async function criarSessao(usuarioId: number) {
  const id = randomBytes(32).toString("base64url");   // aleatório e impossível de adivinhar
  await redis.set(`sessao:${id}`, JSON.stringify({ usuarioId }), { EX: SETE_DIAS });
  await redis.sAdd(`sessoes:usuario:${usuarioId}`, id);  // pra "sair de todos"
  return id;
}

// login
const sid = await criarSessao(usuario.id);
res.cookie("sid", sid, { httpOnly: true, secure: true, sameSite: "lax", maxAge: SETE_DIAS * 1000 });

// middleware
export async function exigirLogin(req: Request, res: Response, next: NextFunction) {
  const sid = req.cookies.sid;
  const dados = sid && (await redis.get(`sessao:${sid}`));
  if (!dados) throw new ErroApp(401, "NAO_AUTENTICADO", "Faça login");
  res.locals.usuario = await repo.buscarPorId(JSON.parse(dados).usuarioId);
  next();
}

// logout
await redis.del(`sessao:${req.cookies.sid}`);
res.clearCookie("sid");
```

O cookie é lido com o middleware `cookie-parser`. Também existe o pacote `express-session`, que faz tudo isso por você com um armazenamento no Redis; fazer à mão uma vez ensina o que ele esconde.

## Front e API em domínios diferentes

Se o front está em `duos.dev` e a API em `api.duos.dev`, o `fetch` só manda o cookie se você pedir, e a API precisa permitir ([[CORS]]):

```ts
// front
fetch("https://api.duos.dev/me", { credentials: "include" });

// API
app.use(cors({ origin: "https://duos.dev", credentials: true }));   // nunca "*" com credentials
```

`duos.dev` e `api.duos.dev` são o **mesmo site** (mesmo domínio registrável), então `SameSite=Lax` continua funcionando. Front e API em domínios totalmente diferentes complicam tudo; quando der, coloque os dois sob o mesmo domínio, ou sirva a API pelo próprio front com um proxy.

## Resumo

- Sessão é a comanda do bar: o cookie é só um número; os dados ficam no servidor.
- `HttpOnly` contra XSS, `Secure` contra a rede, `SameSite=Lax` contra CSRF, `Max-Age` pra expirar.
- Nunca confie em dados dentro do cookie; ele leva um id aleatório e mais nada.
- Redis com TTL guarda as sessões; logout apaga a chave; um conjunto por usuário permite "sair de todos".
- Domínios diferentes pedem `credentials: "include"` no front e CORS com `credentials: true` e origem explícita.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), em `api/`.

**Desafio (45 min).** Transforme o login do Duos (da nota [[Hash de Senha (bcrypt e Argon2)]]) em sessão: o login cria a sessão no Redis e devolve o cookie com os atributos certos; um middleware `exigirLogin` protege `GET /me` e as rotas que alteram dados; `POST /auth/logout` encerra a sessão atual; e `POST /auth/sair-de-todos` encerra todas as sessões do usuário. Ao trocar a senha, todas as sessões também caem.

> [!todo] Pronto quando
> - o cookie aparece nas DevTools com `HttpOnly`, `Secure` e `SameSite=Lax`, e `document.cookie` no console não o mostra;
> - depois do logout, o mesmo cookie recebe 401;
> - com dois navegadores logados, "sair de todos" desloga os dois;
> - um teste de integração cobre login → `/me` 200 → logout → `/me` 401.

> [!tip]- Dica
> Em desenvolvimento, `secure: true` exige HTTPS, mas os navegadores abrem uma exceção pra `localhost`. No Supertest, use `request.agent(app)`: ele guarda o cookie entre as requisições como um navegador.

> [!success]- Solução
> ```ts
> export async function sairDeTodos(usuarioId: number) {
>   const chave = `sessoes:usuario:${usuarioId}`;
>   const ids = await redis.sMembers(chave);
>   if (ids.length) await redis.del(ids.map((id) => `sessao:${id}`));
>   await redis.del(chave);
> }
>
> // teste
> it("login, /me, logout", async () => {
>   const agente = request.agent(app);
>   await agente.post("/auth/login").send({ email: "ana@duos.dev", senha: "senha-forte-1" }).expect(200);
>   await agente.get("/me").expect(200);
>   await agente.post("/auth/logout").expect(204);
>   await agente.get("/me").expect(401);
> });
> ```
> Chame `sairDeTodos` também na rota de troca de senha. O erro mais comum é o logout só apagar o cookie no navegador (`clearCookie`) e esquecer a sessão no Redis: quem copiou o cookie antes continua entrando.

## Me teste

> [!question]- O que o cookie de sessão guarda, e o que fica no servidor?
> O cookie guarda só um id aleatório; os dados da sessão (usuário, expiração) ficam no servidor, como no Redis.

> [!question]- O que fazem os atributos `HttpOnly`, `Secure` e `SameSite`?
> `HttpOnly` impede o JavaScript de ler o cookie; `Secure` faz ele só trafegar por HTTPS; `SameSite` controla se ele vai em requisições vindas de outros sites, protegendo contra CSRF.

> [!question]- Por que o logout precisa apagar a sessão no servidor, e não só o cookie?
> Porque, se alguém copiou o cookie, ele continuaria valendo enquanto a sessão existisse; apagar no servidor invalida o id pra todos.

> [!question]- Por que o TTL do [[Redis]] combina tão bem com sessões?
> Porque a sessão expira sozinha quando o TTL acaba, sem precisar de uma rotina pra limpar sessões velhas, e o Redis é rápido o bastante pra ser consultado em toda requisição.

> [!question]+ Qual combinação de atributos é a recomendada pro cookie de sessão de uma aplicação web?
> - a) `HttpOnly; Secure; SameSite=Lax`
> - b) `Secure; SameSite=None`
> - c) Nenhum atributo, pra funcionar em todo lugar
> - d) `SameSite=Strict`, sem `HttpOnly`, pra o front conseguir ler
>
> > [!check]- Resposta
> > **a)** Protege contra leitura por script, interceptação na rede e CSRF. `SameSite=None` (b) volta a mandar o cookie de outros sites; sem `HttpOnly` (c, d), um XSS lê o cookie.

## Conexões

**Antes:** [[Autenticação]], [[Redis]] · **Depois:** [[JWT e Refresh Token]] · **Relacionados:** [[CSRF]], [[XSS e Sanitização]], [[Web Storage]], [[CORS]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
