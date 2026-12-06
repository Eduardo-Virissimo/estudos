---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[DDD]]"
  - "[[Retry, Timeout e Fallback]]"
proximo: "[[Acoplamento e Coesão]]"
relacionados:
  - "[[Monólito e Microsserviços]]"
  - "[[Observabilidade]]"
  - "[[Escalabilidade e Disponibilidade]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Circuit Breaker

> [!abstract] Por que isso importa
> Quando um serviço externo (a API do Discord, o provedor de pagamento, outro microsserviço) começa a falhar ou ficar lento, insistir piora tudo: as requisições se acumulam esperando timeouts, as conexões e a memória da sua API acabam, e a falha de um serviço derruba o seu sistema inteiro. O circuit breaker é o disjuntor que corta as chamadas por um tempo, falha rápido, e testa aos poucos se o serviço voltou. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o problema da falha em cascata;
- descrever os três estados do circuit breaker (fechado, aberto, meio-aberto);
- combiná-lo com timeout, retry e fallback.

## O disjuntor da casa

O gancho: quando um aparelho dá curto, o **disjuntor desarma** e corta a energia daquele circuito. Isso protege a casa inteira de um incêndio. Você não fica religando o disjuntor sem parar enquanto o aparelho continua em curto: espera, resolve, e religa com cuidado.

O problema que ele resolve, a **falha em cascata**:

```text
Discord lento (30 s por chamada)
  → cada requisição que avisa o Discord fica presa 30 s
  → o pool de conexões e a memória da API se esgotam
  → a API para de responder ATÉ AS ROTAS que nem usam o Discord
```

Um timeout curto ([[Retry, Timeout e Fallback]]) ajuda, mas cada requisição ainda gasta alguns segundos esperando um serviço que **já se sabe** que está fora. E o retry, sem controle, multiplica a carga em quem já está sofrendo.

## Os três estados

```text
         falhas passam do limite
FECHADO ──────────────────────────▶ ABERTO
(chamadas passam,                    (falha na hora, sem chamar;
 falhas são contadas)                 espera um tempo)
   ▲                                     │ passou o tempo de espera
   │ a chamada de teste deu certo        ▼
   └──────────────────────────────  MEIO-ABERTO
          deu errado → volta pra ABERTO   (deixa passar uma chamada de teste)
```

- **Fechado** (normal): o circuito está "ligado", as chamadas passam, e as falhas são contadas.
- **Aberto**: passou do limite (por exemplo, 50% de falhas em 20 chamadas). Por um tempo (30 s), **nenhuma** chamada vai pro serviço: falham na hora. A API fica rápida e o serviço doente ganha um respiro.
- **Meio-aberto**: passado o tempo, deixa passar uma chamada de teste. Deu certo, fecha. Deu errado, abre de novo.

## Com fallback

Falhar rápido só é útil se você souber **o que fazer em vez disso**: o fallback.

```ts
import CircuitBreaker from "opossum";

const avisarDiscord = new CircuitBreaker(discord.enviarMensagem, {
  timeout: 3000,                    // chamada que passa de 3 s conta como falha
  errorThresholdPercentage: 50,     // abre com 50% de falhas
  resetTimeout: 30000,              // tenta de novo depois de 30 s
});

avisarDiscord.fallback(async (msg) => {
  await filaNotificacoes.add("discord-pendente", msg);   // guarda pra enviar depois
});
avisarDiscord.on("open", () => logger.warn("circuito do Discord ABERTO"));

await avisarDiscord.fire(mensagem);
```

Exemplos de fallback: guardar pra enviar depois (fila), devolver um valor em cache, esconder a funcionalidade ("recomendações indisponíveis no momento"), ou responder um erro claro e rápido.

> [!warning] Erro comum
> Um circuit breaker sem alerta. O circuito abre, o fallback esconde o problema, e ninguém percebe que as notificações não saem há dois dias. Toda abertura de circuito precisa aparecer nos logs e nas métricas, e uma abertura longa precisa de alerta ([[Observabilidade]]).

## Resumo

- O circuit breaker é o disjuntor: corta as chamadas a um serviço doente pra proteger o sistema.
- Ele evita a falha em cascata: um serviço lento esgotando os recursos da sua API.
- Fechado (passa e conta), aberto (falha na hora por um tempo), meio-aberto (testa uma chamada).
- Combine com timeout (o que conta como falha), retry controlado e fallback (o que fazer em vez disso).
- Abertura de circuito sempre visível em logs, métricas e alertas.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Descreva, passo a passo, como um serviço de pagamento lento pode derrubar uma API que nem processa pagamentos na maioria das rotas.
2. Em que estado fica o circuito: (a) nos primeiros 30 segundos depois de passar do limite de falhas; (b) com tudo funcionando; (c) quando deixa passar uma chamada pra ver se o serviço voltou?
3. Proponha um fallback pra cada caso: (a) recomendações de parceiros; (b) envio de notificação pro Discord; (c) cálculo do frete numa loja.
4. Por que retries sem controle podem piorar a situação de um serviço que está caindo?
5. Por que o circuit breaker precisa de um timeout configurado?

> [!success]- Gabarito
> 1. As chamadas ao pagamento ficam presas esperando; cada uma segura uma conexão, memória e um lugar no pool; com o tempo, os recursos acabam e as outras rotas também não conseguem ser atendidas.
> 2. (a) aberto; (b) fechado; (c) meio-aberto.
> 3. (a) mostrar uma lista padrão (os mais populares) ou uma mensagem de indisponível; (b) enfileirar pra enviar quando o Discord voltar; (c) usar um valor fixo de tabela ou avisar que o frete será confirmado depois.
> 4. Porque cada falha gera várias tentativas, multiplicando a carga sobre um serviço que já não dá conta, e impedindo que ele se recupere.
> 5. Porque uma chamada que fica pendurada sem resposta não conta como falha sem timeout; o circuito nunca abriria, e as requisições continuariam presas.

## Me teste

> [!question]- Que problema o circuit breaker resolve?
> A falha em cascata: um serviço que falha ou fica lento esgotando os recursos de quem o chama e derrubando o sistema inteiro.

> [!question]- Quais os três estados do circuit breaker?
> Fechado (as chamadas passam e as falhas são contadas), aberto (as chamadas falham na hora por um tempo) e meio-aberto (passa uma chamada de teste pra decidir se fecha ou reabre).

> [!question]- O que é um fallback?
> O comportamento alternativo quando a chamada falha ou o circuito está aberto, como usar um cache, enfileirar pra depois ou desativar a funcionalidade.

> [!question]- Como o circuit breaker complementa o retry com backoff, de [[Retry, Timeout e Fallback]]?
> O retry trata falhas passageiras de uma chamada; o circuit breaker percebe uma falha persistente e para de tentar por um tempo, evitando que os retries sobrecarreguem o serviço doente.

> [!question]+ O circuito da API de pagamento abriu. O que acontece com uma nova chamada durante o tempo de espera?
> - a) Vai pro serviço normalmente
> - b) Falha na hora, sem chamar o serviço, e o fallback é executado
> - c) Fica esperando o serviço voltar
> - d) Reinicia a API
>
> > [!check]- Resposta
> > **b)** No estado aberto, as chamadas falham imediatamente; isso protege a sua API e dá tempo pro serviço se recuperar.

## Conexões

**Antes:** [[DDD]], [[Retry, Timeout e Fallback]] · **Depois:** [[Acoplamento e Coesão]] · **Relacionados:** [[Monólito e Microsserviços]], [[Observabilidade]], [[Escalabilidade e Disponibilidade]]
