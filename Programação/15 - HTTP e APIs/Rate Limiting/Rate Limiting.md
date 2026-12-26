---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Status Codes]]"
  - "[[Middlewares]]"
proximo: "[[GraphQL e gRPC]]"
relacionados:
  - "[[Redis]]"
  - "[[Retry, Timeout e Fallback]]"
  - "[[Autenticação]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# Rate Limiting

> [!abstract] Por que isso importa
> Uma API sem limite é uma porta aberta: um robô testa milhares de senhas por minuto no seu login, um script mal escrito de um cliente derruba o servidor pra todo mundo, alguém usa a sua API de IA de graça até a conta da nuvem chegar. Rate limiting é a primeira defesa contra os três, aparece na lista de requisitos de qualquer API pública e é um extra do projeto do Estágio 4.

**Ao final, você consegue:**
- explicar como funciona um limite por janela de tempo e por que se limita por cliente;
- adicionar rate limiting numa API Express, com o status 429 e os headers de limite;
- escolher limites diferentes pra rotas diferentes (o login bem mais apertado).

## A catraca do metrô

O gancho é a **catraca com contador**: cada cliente pode passar no máximo N vezes por minuto. Passou do limite, a catraca trava até o minuto virar. A API responde `429 Too Many Requests`, e o cliente que se comporta bem espera e tenta de novo.

A ideia mais simples é a **janela fixa**: um contador por cliente que zera a cada minuto.

```ts
const contadores = new Map<string, { inicio: number; total: number }>();

function permitido(cliente: string, limite = 100, janelaMs = 60_000): boolean {
  const agora = Date.now();
  const atual = contadores.get(cliente);
  if (!atual || agora - atual.inicio >= janelaMs) {
    contadores.set(cliente, { inicio: agora, total: 1 }); // janela nova
    return true;
  }
  atual.total++;
  return atual.total <= limite;
}
```

"Cliente" é quem você quer limitar: o **IP** em rotas abertas (como o login) e o **id do usuário** em rotas autenticadas, que é mais justo (vários usuários podem dividir o mesmo IP num escritório).

## Na prática: express-rate-limit

Ninguém escreve o contador à mão em produção. No Express, o pacote `express-rate-limit` faz isso como um [[Middlewares|middleware]], e já devolve o status e os headers certos:

```ts
import { rateLimit } from "express-rate-limit";

// Geral: 100 requisições por minuto por IP
app.use(rateLimit({ windowMs: 60_000, limit: 100, standardHeaders: "draft-8", legacyHeaders: false }));

// Login: bem mais apertado, contra quem tenta adivinhar senhas
app.post("/sessoes", rateLimit({ windowMs: 15 * 60_000, limit: 5 }), entrar);
```

O cliente que passa do limite recebe:

```http
HTTP/1.1 429 Too Many Requests
RateLimit-Policy: 100;w=60
RateLimit: limit=100, remaining=0, reset=42
Retry-After: 42
```

O `Retry-After` diz quantos segundos esperar. Um cliente bem feito respeita isso no seu retry ([[Retry, Timeout e Fallback]]).

> [!warning] Erro comum
> Guardar os contadores na memória do processo quando a API roda em mais de uma instância. Com três servidores atrás de um balanceador, cada um conta separado, e o limite real vira o triplo. Em produção com várias instâncias, os contadores ficam num lugar compartilhado, quase sempre o [[Redis]].

> [!warning] Erro comum
> Atrás de um proxy (Nginx, a plataforma de deploy), todas as requisições parecem vir do IP do proxy, e o limite trava todo mundo junto. No Express, configure `app.set("trust proxy", 1)` pra ele ler o IP real do header `X-Forwarded-For` que o proxy repassa.

## Limites diferentes pra coisas diferentes

Um limite só pra API inteira raramente faz sentido. Pense no custo e no risco de cada rota:

| Rota | Limite típico | Por quê |
|---|---|---|
| Login, recuperação de senha | poucas por 15 min, por IP | ataque de força bruta |
| Cadastro | poucas por hora, por IP | criação de contas falsas |
| Leitura (busca, listagem) | generoso, por usuário | é o uso normal |
| Rota cara (gerar PDF, chamar IA) | baixo, por usuário | custo de processamento e de dinheiro |

> [!info]- Aprofundamento: janela deslizante e token bucket
> A janela fixa tem uma brecha: 100 requisições no último segundo de um minuto e mais 100 no primeiro do seguinte passam, 200 em dois segundos. A **janela deslizante** olha sempre os últimos 60 segundos. O **token bucket** dá a cada cliente um balde que enche a uma taxa constante, permitindo picos curtos sem abuso. Bibliotecas e gateways oferecem os dois; o conceito é o mesmo da catraca.

## Resumo

- Rate limiting é a catraca: cada cliente passa N vezes por janela, e o excesso recebe 429.
- Limite por IP em rotas abertas e por usuário em rotas autenticadas.
- O `Retry-After` e os headers de limite dizem ao cliente quanto esperar.
- Com várias instâncias, os contadores vão pra um lugar compartilhado (Redis); atrás de proxy, configure o `trust proxy`.
- Limites por rota: login apertado, leitura generosa, rota cara limitada por usuário.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (25 min).** Adicione rate limiting à API do Duos: um limite geral de 100 requisições por minuto, e um de 5 tentativas a cada 15 minutos na rota de login. Escreva um teste (com Supertest ou um laço de `fetch`) que faz 6 logins seguidos e confere que o sexto devolve `429` com o header `Retry-After`.

> [!todo] Pronto quando
> - a sexta tentativa de login em menos de 15 minutos devolve 429;
> - as outras rotas continuam funcionando normalmente;
> - a resposta 429 tem `Retry-After`;
> - um teste automatizado prova o limite do login.

> [!tip]- Dica
> Nos testes, crie o limitador dentro de uma função que recebe o limite, pra o teste usar valores baixos e não esperar 15 minutos. Exporte o `app` sem chamar `listen`, pra o Supertest usar direto ([[Testes de Integração]]).

> [!success]- Solução
> ```ts
> // api/src/seguranca/limites.ts
> import { rateLimit } from "express-rate-limit";
> export const limiteGeral = rateLimit({ windowMs: 60_000, limit: 100, standardHeaders: "draft-8", legacyHeaders: false });
> export const limiteLogin = rateLimit({
>   windowMs: 15 * 60_000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false,
>   message: { erro: "MUITAS_TENTATIVAS", mensagem: "Muitas tentativas de login. Tente de novo em alguns minutos." },
> });
>
> // api/test/limites.test.ts
> import request from "supertest";
> import { expect, it } from "vitest";
> import { app } from "../src/app.ts";
>
> it("bloqueia a sexta tentativa de login", async () => {
>   for (let i = 0; i < 5; i++) await request(app).post("/sessoes").send({ email: "a@a.com", senha: "x" });
>   const resposta = await request(app).post("/sessoes").send({ email: "a@a.com", senha: "x" });
>   expect(resposta.status).toBe(429);
>   expect(resposta.headers["retry-after"]).toBeDefined();
> });
> ```
> O erro mais comum é aplicar o limite do login também em quem acertou a senha e às rotas normais: confira que só a rota `/sessoes` recebe o `limiteLogin`.

## Me teste

> [!question]- Pra que serve o rate limiting?
> Limitar quantas requisições cada cliente faz por período, contra força bruta, abuso, excesso de custo e clientes que derrubam o servidor por engano.

> [!question]- Qual status uma API devolve quando o limite estoura, e qual header ajuda o cliente?
> `429 Too Many Requests`, com o header `Retry-After` dizendo quantos segundos esperar.

> [!question]- Por que limitar por usuário em rotas autenticadas, e não por IP?
> Porque várias pessoas podem dividir o mesmo IP (escritório, faculdade, rede móvel), e limitar por IP puniria todas por causa de uma.

> [!question]- Por que o rate limiting fica num [[Middlewares|middleware]]?
> Porque precisa rodar antes da rota, em todas as requisições (ou num grupo delas), podendo responder 429 sem que o código da rota seja executado.

> [!question]+ Uma API roda em 3 instâncias, cada uma com o contador na própria memória, limite 100 por minuto. Qual o limite real?
> - a) 100
> - b) Até 300, porque cada instância conta separado
> - c) 33
> - d) Ilimitado
>
> > [!check]- Resposta
> > **b)** As requisições do mesmo cliente se espalham entre as instâncias, e cada uma deixa passar 100. A correção é guardar os contadores num lugar compartilhado, como o Redis.

## Conexões

**Antes:** [[Status Codes]], [[Middlewares]] · **Depois:** [[GraphQL e gRPC]] · **Relacionados:** [[Redis]], [[Retry, Timeout e Fallback]], [[Autenticação]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
