---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[CI e CD com GitHub Actions]]"
  - "[[Variáveis de Ambiente]]"
  - "[[Migrations e Seeds]]"
proximo: "[[Ambientes (dev, staging, prod)]]"
relacionados:
  - "[[Docker]]"
  - "[[Domínio e DNS na Prática]]"
  - "[[Observabilidade]]"
  - "[[Cloud Computing]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Deploy

> [!abstract] Por que isso importa
> Um projeto que só roda no `localhost` não existe pra ninguém além de você. Um link funcionando no README do portfólio vale mais que qualquer descrição: o recrutador clica e usa. Fazer deploy hoje é muito mais simples do que era (plataformas fazem o trabalho pesado), mas tem passos que, esquecidos, derrubam a aplicação na primeira visita: build, variáveis, migrations, porta, health check.

**Ao final, você consegue:**
- colocar uma API com Postgres e um front React no ar numa plataforma (PaaS);
- configurar o build, as variáveis de ambiente, as migrations e o health check;
- diagnosticar os erros mais comuns do primeiro deploy.

## A mudança pra loja na rua

O gancho: até agora, a sua aplicação era uma **loja dentro de casa**: funciona, mas só você entra. Fazer deploy é **mudar pra um ponto na rua**: você precisa levar o estoque (o build), religar luz e água (variáveis de ambiente), arrumar as prateleiras antes de abrir (migrations), pôr o endereço na porta (a porta certa) e ter alguém conferindo se a loja está aberta (health check).

## Onde colocar

| Tipo | Exemplos | Pra quê |
|---|---|---|
| **front estático** | Vercel, Netlify, Cloudflare Pages | o `dist/` do Vite: HTML, CSS e JS servidos de um CDN, de graça |
| **PaaS** (plataforma) | Render, Railway, Fly.io | a API: você entrega o código ou um Dockerfile; ela builda, roda, dá HTTPS |
| **banco gerenciado** | Neon, Supabase, o Postgres do próprio Render/Railway | Postgres com backup, sem você administrar |
| **VPS** | Hetzner, DigitalOcean | uma máquina Linux inteira; mais controle, mais trabalho ([[Linux para Servidores]]) |

Pra portfólio e começo de projeto: **front numa plataforma estática, API numa PaaS, banco gerenciado**. A VPS vale como aprendizado, não como primeira opção ([[Cloud Computing]]).

## O que a API precisa pra funcionar no ar

**1. Build e start separados.** A plataforma roda o build uma vez e o start a cada vez que a aplicação sobe:

```json
"scripts": {
  "build": "tsc -p tsconfig.build.json",
  "start": "node dist/server.js"
}
```

Em produção, nada de `tsx watch` nem `npm run dev`.

**2. A porta que a plataforma manda.** A plataforma diz em qual porta escutar pela variável `PORT`, e o servidor precisa escutar em todas as interfaces:

```ts
app.listen(env.PORT, "0.0.0.0");   // PORT vem do ambiente; no schema do Zod, com padrão 3000
```

**3. Variáveis de ambiente no painel.** `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `WEB_URL`... cadastradas no painel da plataforma, nunca no repositório ([[Gestão de Secrets]]). A validação na inicialização ([[Variáveis de Ambiente]]) faz a aplicação se recusar a subir se faltar alguma, com uma mensagem clara no log.

**4. Migrations antes da versão nova.** A maioria das PaaS tem um comando de *pre-deploy* ou *release*:

```bash
npx prisma migrate deploy    # aplica as migrations pendentes, nunca cria novas
```

**5. Health check.** Uma rota simples que a plataforma chama pra saber se a versão nova está saudável antes de mandar tráfego pra ela:

```ts
app.get("/saude", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;     // confere também o banco
  res.json({ status: "ok" });
});
```

## O front

O front do Vite vira arquivos estáticos (`npm run build` → `dist/`). Duas coisas a configurar:
- `VITE_API_URL` apontando pra URL pública da API, **no momento do build** (o Vite embute o valor no JavaScript).
- **Rotas do React Router**: ao recarregar `/perfil/7`, o servidor estático procura um arquivo que não existe. Configure a plataforma pra devolver o `index.html` em qualquer rota (*rewrite* ou *SPA fallback*).

E, na API, o CORS precisa liberar a origem pública do front ([[CORS]]), e os cookies precisam de `Secure` (agora há HTTPS de verdade).

## Os erros do primeiro deploy

> [!warning] Erro comum
> A aplicação builda, mas o deploy falha com "no open ports detected" ou "health check timeout". Quase sempre é a porta: o servidor escuta em `3000` fixo em vez de `process.env.PORT`, ou em `localhost` em vez de `0.0.0.0`. Dentro da plataforma, `localhost` não é alcançável de fora.

Outros clássicos, e onde olhar:

| Sintoma | Causa provável |
|---|---|
| a API cai na inicialização | variável de ambiente faltando (leia o log da validação) |
| `relation "jogadores" does not exist` | migrations não rodaram |
| front em branco, erro de CORS no console | origem do front não liberada na API |
| front chama `http://localhost:3000` | `VITE_API_URL` não definida no build |
| 404 ao recarregar uma página do front | falta o *SPA fallback* |
| a primeira requisição demora 30 s | plano gratuito "dorme" sem uso (normal; avise no README) |

A regra pra todos: **leia o log do deploy e o log da aplicação antes de mudar qualquer coisa**.

## Resumo

- Deploy é mudar a loja pra rua: estoque (build), luz (variáveis), prateleiras (migrations), endereço (porta), alguém conferindo (health check).
- Front estático numa plataforma de CDN; API numa PaaS; banco gerenciado.
- A API escuta em `process.env.PORT` e `0.0.0.0`; `build` e `start` separados; `migrate deploy` antes de subir.
- O front recebe a URL da API no build e precisa do *SPA fallback*; a API libera o CORS do front.
- Deu errado: leia os logs antes de mexer.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (1h).** Coloque o Duos no ar: Postgres gerenciado, API numa PaaS (com `migrate deploy` antes de cada versão e health check em `/saude`) e front numa plataforma estática. Configure o deploy automático a cada push na `main`, só depois do CI passar. Ponha os links no topo do README.

> [!todo] Pronto quando
> - o link do front abre, faz login e lista jogadores vindos do banco de produção;
> - recarregar uma página interna do front não dá 404;
> - um push na `main` com o CI verde publica sozinho, e um com o CI vermelho não publica;
> - nenhum secret está no repositório; todos estão no painel das plataformas.

> [!tip]- Dica
> Faça um passo de cada vez, nessa ordem: banco → API (teste o `/saude` com `curl`) → front. Se a API e o front ficarem em domínios diferentes da plataforma (`duos-api.onrender.com` e `duos.vercel.app`), os cookies de sessão passam a ser de terceiros e o `SameSite=Lax` os bloqueia. A saída é um domínio próprio pros dois ([[Domínio e DNS na Prática]]) ou, até lá, usar o *rewrite* do front pra encaminhar `/api/*` pra API, ficando tudo na mesma origem.

> [!success]- Solução
> ```json
> // vercel.json no web/: SPA fallback e a API pela mesma origem
> {
>   "rewrites": [
>     { "source": "/api/(.*)", "destination": "https://duos-api.onrender.com/$1" },
>     { "source": "/(.*)", "destination": "/index.html" }
>   ]
> }
> ```
> Com o rewrite, o front chama `/api/me` na própria origem, e o cookie da sessão continua sendo do mesmo site. Na PaaS da API: build `npm ci && npm run build`, pre-deploy `npx prisma migrate deploy`, start `npm start`, health check `/saude`, e o deploy automático configurado pra esperar os checks do GitHub. O erro mais comum é configurar tudo e esquecer de rodar o seed (ou criar um usuário), e o "não funciona" era só o banco vazio.

## Me teste

> [!question]- Por que a API precisa escutar na porta de `process.env.PORT` e em `0.0.0.0`?
> Porque a plataforma decide a porta e encaminha o tráfego de fora pra ela; escutar só em `localhost` deixa a aplicação inacessível de fora do container.

> [!question]- O que é um health check e pra que a plataforma o usa?
> Uma rota simples que indica se a aplicação está saudável; a plataforma a chama pra decidir se manda tráfego pra versão nova e se precisa reiniciar a aplicação.

> [!question]- Por que o front dá 404 ao recarregar `/perfil/7`, e como resolver?
> Porque o servidor estático procura um arquivo `/perfil/7` que não existe; a rota só existe no React Router. Resolve configurando a plataforma pra devolver o `index.html` em qualquer caminho.

> [!question]- Por que em produção se usa `prisma migrate deploy` e não `migrate dev`, segundo [[Migrations e Seeds]]?
> Porque o `migrate deploy` só aplica as migrations já criadas e versionadas, sem gerar novas nem pedir para resetar o banco; o `migrate dev` é pra desenvolvimento.

> [!question]+ O deploy da API conclui o build, mas falha com "health check timeout". Qual a causa mais provável?
> - a) Faltou rodar o `npm audit`
> - b) O servidor escuta numa porta fixa ou em `localhost`, e a plataforma não consegue alcançá-lo
> - c) O front não foi publicado
> - d) O banco tem dados demais
>
> > [!check]- Resposta
> > **b)** A plataforma chama o health check na porta que ela definiu em `PORT`; se a aplicação escuta em outra porta ou só em `localhost`, a chamada nunca chega.

## Conexões

**Antes:** [[CI e CD com GitHub Actions]], [[Variáveis de Ambiente]], [[Migrations e Seeds]] · **Depois:** [[Ambientes (dev, staging, prod)]] · **Relacionados:** [[Docker]], [[Domínio e DNS na Prática]], [[Observabilidade]], [[Cloud Computing]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
