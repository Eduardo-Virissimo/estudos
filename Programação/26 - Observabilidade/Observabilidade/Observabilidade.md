---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Infraestrutura como Código (IaC)]]"
  - "[[Logs]]"
  - "[[Deploy]]"
proximo: "[[Rastreamento de Erros]]"
relacionados:
  - "[[Profiling]]"
  - "[[Rollback e Estratégias de Deploy]]"
  - "[[Middlewares]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Observabilidade

> [!abstract] Por que isso importa
> Com a aplicação no ar, a pergunta muda de "funciona?" pra "está funcionando **agora**, pra todo mundo?". Sem observabilidade, você descobre que a API caiu quando um usuário reclama, horas depois, e investiga no escuro. Com ela, um alerta te avisa em um minuto, e os logs, as métricas e os traces mostram onde está o problema. É o que te deixa dormir tranquilo com algo em produção.

**Ao final, você consegue:**
- explicar os três pilares: logs, métricas e traces, e a pergunta que cada um responde;
- instrumentar a API com logs por requisição, um id de correlação e métricas básicas;
- montar um monitor de disponibilidade e alertas que valem a pena.

## O painel do carro

O gancho: dirigir sem painel é dirigir sem saber a velocidade, o combustível e a temperatura do motor, até o carro parar na estrada. Observabilidade é o **painel do carro**:
- as **métricas** são os ponteiros (velocidade, combustível): números ao longo do tempo;
- os **logs** são a **caixa-preta**: o registro detalhado de cada evento ([[Logs]]);
- os **traces** são o **GPS da viagem**: o caminho de uma requisição por cada parte do sistema;
- os **alertas** são a **luz vermelha** que acende quando algo passa do limite.

| Pilar | Responde | Exemplo |
|---|---|---|
| métricas | **quanto?** e **está piorando?** | 2% das requisições deram 500 nos últimos 5 minutos |
| logs | **o que aconteceu** nesta requisição? | `erro ao salvar mensagem: timeout no banco`, com usuário e rota |
| traces | **onde** o tempo foi gasto? | dos 900 ms, 820 foram numa consulta SQL |

## Logs por requisição, com correlação

Um log por requisição, estruturado, com um **id de correlação** que aparece em todos os logs daquela requisição:

```ts
import { pinoHttp } from "pino-http";
import { randomUUID } from "node:crypto";

app.use(pinoHttp({
  logger,
  genReqId: (req, res) => {
    const id = req.headers["x-request-id"]?.toString() ?? randomUUID();
    res.setHeader("x-request-id", id);
    return id;
  },
}));

// dentro das rotas: req.log já carrega o id da requisição
req.log.info({ matchId }, "mensagem enviada");
```

```json
{"level":30,"reqId":"7f3c...","req":{"method":"POST","url":"/matches/9/mensagens"},"res":{"statusCode":201},"responseTime":38,"msg":"request completed"}
```

Quando um usuário reporta um erro, o id na resposta (ou na tela de erro) leva direto a todos os logs daquela requisição. Em produção, os logs vão pra um lugar central onde dá pra buscar (Better Stack, Grafana Loki, Datadog, ou o painel da própria plataforma).

## As métricas que importam

Comece pelos **quatro sinais de ouro**:
1. **Latência**: quanto tempo as requisições levam. Olhe o **p95/p99** (as mais lentas), não a média, que esconde os usuários que esperam 5 segundos.
2. **Tráfego**: quantas requisições por segundo.
3. **Erros**: a porcentagem de respostas 5xx.
4. **Saturação**: quão perto do limite (CPU, memória, conexões do pool, disco).

```text
média 120 ms, p95 180 ms, p99 4.200 ms   ← a média diz "tudo bem"; o p99 diz que 1% sofre
```

## Monitor de disponibilidade e alertas

O mínimo pra qualquer projeto no ar: um **monitor externo** (UptimeRobot, Better Stack, Checkly) que chama a sua rota `/saude` a cada minuto, de fora, e te avisa se falhar. Ele pega o que você não vê de dentro: DNS quebrado, certificado vencido, a plataforma inteira fora.

> [!warning] Erro comum
> Alerta pra tudo: CPU acima de 70%, cada erro 500, cada log de warn. Em uma semana, o celular apita trinta vezes por dia, e o time aprende a ignorar, inclusive o alerta que importava. Um bom alerta é **acionável** e sobre **sintoma que o usuário sente**: "a taxa de erro passou de 5% por 5 minutos", "o site não responde há 2 minutos". O resto vai pra um painel que se olha com calma.

## Traces, por cima

Num sistema com vários serviços, uma requisição passa pela API, por um serviço de matchmaking, pelo banco e pelo Redis. O **trace** junta tudo isso numa linha do tempo, com o tempo de cada trecho. O padrão aberto é o **OpenTelemetry**: você instrumenta uma vez e manda pra qualquer ferramenta. Pra um monólito pequeno, logs com `responseTime` e o [[Profiling]] já cobrem muito; traces brilham quando há vários serviços.

## Resumo

- Observabilidade é o painel do carro: métricas (ponteiros), logs (caixa-preta), traces (GPS), alertas (luz vermelha).
- Log estruturado por requisição, com um id de correlação devolvido no header.
- Quatro sinais de ouro: latência (p95/p99, não média), tráfego, erros e saturação.
- Monitor externo no `/saude` é o mínimo de qualquer projeto no ar.
- Alerta só pra sintoma acionável que o usuário sente; o resto vai pro painel.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), em `api/`.

**Desafio (35 min).** Instrumente o Duos: logs por requisição com `pino-http`, um id de correlação devolvido no header `x-request-id` e incluído nas respostas de erro, e o `/saude` conferindo banco e Redis. Cadastre a URL de produção num monitor externo gratuito, com aviso por e-mail ou Discord. Por fim, derrube a API de propósito e cronometre quanto tempo o aviso leva.

> [!todo] Pronto quando
> - cada requisição gera exatamente uma linha de log com método, rota, status e tempo;
> - uma resposta de erro traz o `requestId`, e buscar por ele nos logs mostra tudo daquela requisição;
> - o `/saude` responde 503 se o banco ou o Redis estiverem fora;
> - você recebeu o aviso do monitor externo quando a API caiu.

> [!tip]- Dica
> No middleware de erros ([[Tratamento de Erros na API]]), inclua `requestId: req.id` no corpo da resposta. Pro `/saude`, use `Promise.all` com um timeout curto em cada checagem, pra uma dependência travada não travar o health check junto.

> [!success]- Solução
> ```ts
> app.get("/saude", async (_req, res) => {
>   const comTimeout = <T>(p: Promise<T>) =>
>     Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 1000))]);
>   const [banco, cache] = await Promise.allSettled([
>     comTimeout(prisma.$queryRaw`SELECT 1`),
>     comTimeout(redis.ping()),
>   ]);
>   const ok = banco.status === "fulfilled" && cache.status === "fulfilled";
>   res.status(ok ? 200 : 503).json({ banco: banco.status, cache: cache.status });
> });
> ```
> O erro mais comum é o `/saude` não conferir nada (só `res.send("ok")`): a API "está de pé" pro monitor mesmo com o banco fora, e todas as rotas de verdade dão 500.

## Me teste

> [!question]- Quais são os três pilares da observabilidade e o que cada um responde?
> Métricas (quanto e com que tendência), logs (o que aconteceu num evento específico) e traces (por onde a requisição passou e onde o tempo foi gasto).

> [!question]- Por que olhar o p95/p99 da latência, e não só a média?
> Porque a média esconde a cauda: poucos usuários com respostas muito lentas quase não mexem na média, mas aparecem no p99.

> [!question]- O que torna um alerta bom?
> Ser acionável e sobre um sintoma que afeta o usuário, com um limite e uma duração que evitem disparos por ruído.

> [!question]- Que configuração da nota de [[Logs]] continua essencial com logs por requisição em produção?
> O `redact`, pra que headers de autorização, senhas e tokens nunca sejam gravados, agora que toda requisição gera log.

> [!question]+ Qual destes alertas é o mais útil pra acordar alguém de madrugada?
> - a) CPU acima de 60%
> - b) Qualquer log de nível warn
> - c) Taxa de erros 5xx acima de 5% por 5 minutos
> - d) Um erro 500 isolado
>
> > [!check]- Resposta
> > **c)** É um sintoma que os usuários sentem, com limite e duração que filtram ruído. CPU alta (a) pode ser normal; warn (b) e um erro isolado (d) geram alertas demais e ensinam o time a ignorá-los.

## Conexões

**Antes:** [[Infraestrutura como Código (IaC)]], [[Logs]], [[Deploy]] · **Depois:** [[Rastreamento de Erros]] · **Relacionados:** [[Profiling]], [[Rollback e Estratégias de Deploy]], [[Middlewares]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
