---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[REST]]"
  - "[[Retry, Timeout e Fallback]]"
proximo: "[[WebSockets e SSE]]"
relacionados:
  - "[[Criptografia]]"
  - "[[Filas e Background Jobs]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# Webhooks

> [!abstract] Por que isso importa
> Quando o cliente paga um Pix, como o seu sistema fica sabendo? Perguntar pro banco a cada segundo é desperdício e atraso. O banco é que **avisa** você, chamando uma URL sua: isso é um webhook. Pagamentos (Stripe, Mercado Pago), GitHub, Discord e quase todo serviço externo funcionam assim, e implementar o lado que recebe com segurança é tarefa comum de júnior.

**Ao final, você consegue:**
- explicar a diferença entre consultar de tempos em tempos (polling) e receber um webhook;
- escrever uma rota que recebe um webhook e confere a assinatura;
- lidar com reenvios sem processar o mesmo evento duas vezes.

## A campainha em vez de olhar pela janela

Esperando uma encomenda, você pode ficar indo à janela a cada cinco minutos (**polling**) ou esperar a **campainha**. Esse é o gancho: o webhook é a campainha. Em vez de você perguntar "e aí, pagaram?", o outro sistema faz um `POST` na sua URL quando o evento acontece.

```http
POST /webhooks/pagamentos HTTP/1.1
Host: api.loja.dev
Content-Type: application/json
X-Assinatura: sha256=5f2b8c...

{"id": "evt_123", "tipo": "pagamento.aprovado", "pedidoId": 42, "valor": 89.9}
```

Do seu lado, é uma rota comum, que precisa responder **rápido** com `2xx`, senão o remetente acha que falhou e tenta de novo.

## Três cuidados que todo webhook exige

**1. Confira a assinatura.** A sua URL é pública: qualquer um pode mandar um `POST` dizendo "pagamento aprovado". O remetente assina o corpo com um segredo que só vocês dois conhecem, e você confere:

```ts
import { createHmac, timingSafeEqual } from "node:crypto";

function assinaturaValida(corpoBruto: string, assinatura: string, segredo: string): boolean {
  const esperada = "sha256=" + createHmac("sha256", segredo).update(corpoBruto).digest("hex");
  const a = Buffer.from(assinatura);
  const b = Buffer.from(esperada);
  return a.length === b.length && timingSafeEqual(a, b); // comparação que não vaza tempo
}
```

A assinatura é calculada sobre o **corpo exato** que chegou, por isso você precisa do texto bruto, antes de qualquer `JSON.parse`.

**2. Seja idempotente.** O remetente reenvia quando não recebe a confirmação, e às vezes reenvia mesmo tendo recebido. Guarde o `id` do evento e ignore os repetidos:

```ts
app.post("/webhooks/pagamentos", express.raw({ type: "application/json" }), async (req, res) => {
  const corpo = req.body.toString("utf-8");
  if (!assinaturaValida(corpo, req.header("X-Assinatura") ?? "", process.env.WEBHOOK_SEGREDO!)) {
    return res.status(401).end();
  }
  const evento = JSON.parse(corpo);
  if (await eventos.jaProcessado(evento.id)) return res.status(200).end(); // repetido: só confirma
  await eventos.registrar(evento.id);
  await filaDePagamentos.adicionar(evento); // processa depois
  res.status(200).end();
});
```

**3. Responda rápido e processe depois.** Se processar o pagamento demora, o remetente dá timeout e reenvia. Grave o evento, confirme com `200` e processe numa fila ([[Filas e Background Jobs]]).

> [!warning] Erro comum
> Ler o corpo com `express.json()` e depois tentar conferir a assinatura com `JSON.stringify(req.body)`. O JSON reconstruído pode ter espaços e ordem diferentes do original, e a assinatura nunca bate. Use `express.raw()` nessa rota e faça o parse você mesmo depois de conferir.

## Quando você é quem envia

Se o seu sistema avisa outros, o papel se inverte: assine o corpo, faça retry com espera crescente quando o outro lado falhar ([[Retry, Timeout e Fallback]]) e mande um `id` único por evento, pra quem recebe conseguir ignorar repetições.

## Resumo

- Webhook é a campainha: o outro sistema avisa você com um POST quando o evento acontece, em vez de você perguntar.
- Sempre confira a assinatura, calculada sobre o corpo bruto, com comparação segura.
- Webhook chega repetido: guarde o id do evento e ignore os que já processou.
- Responda 2xx rápido e processe o trabalho pesado depois, numa fila.
- Quem envia assina, reenvia com backoff e manda um id único por evento.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Seu sistema precisa saber quando um vídeo termina de ser processado por um serviço externo, que leva de 2 a 30 minutos. Polling ou webhook? Por quê?
2. Um atacante descobre a URL do seu webhook de pagamentos e manda `{"tipo": "pagamento.aprovado", "pedidoId": 99}`. O que impede o pedido 99 de ser liberado?
3. O webhook do mesmo pagamento chegou três vezes. O que acontece com um sistema que não guarda o id do evento?
4. Seu handler de webhook leva 40 segundos porque gera a nota fiscal na hora, e o remetente desiste depois de 10. Que problema isso causa e como resolver?
5. Por que a assinatura tem que ser conferida antes do `JSON.parse`?

> [!success]- Gabarito
> 1. Webhook: com polling você faria dezenas de consultas inúteis e ainda descobriria com atraso; com webhook, o serviço avisa no momento em que termina.
> 2. A conferência da assinatura: sem o segredo, o atacante não consegue gerar uma assinatura válida, e a rota responde 401.
> 3. Processa o pagamento três vezes (três notas fiscais, três e-mails, estoque baixado três vezes).
> 4. O remetente dá timeout, considera falha e reenvia, gerando processamento repetido. Resolver gravando o evento, respondendo 200 na hora e gerando a nota numa fila.
> 5. Porque a assinatura é calculada sobre os bytes exatos que chegaram; parsear e reconstruir o JSON muda espaços e ordem, e a assinatura não bate.

## Me teste

> [!question]- Qual a diferença entre polling e webhook?
> No polling, você pergunta de tempos em tempos se algo aconteceu. No webhook, o outro sistema chama uma URL sua quando o evento acontece.

> [!question]- Por que conferir a assinatura de um webhook?
> Porque a URL é pública e qualquer um pode mandar um POST falso; só o remetente legítimo conhece o segredo pra gerar uma assinatura válida.

> [!question]- Por que o handler de webhook precisa ser idempotente?
> Porque o mesmo evento pode chegar mais de uma vez (reenvios por timeout ou por garantia); processar de novo duplicaria os efeitos.

> [!question]- Que ideia de [[Retry, Timeout e Fallback]] o remetente de um webhook usa, e por que isso obriga você a ser idempotente?
> O retry com backoff: quando não recebe confirmação, ele reenvia. Como a falha pode ter sido só na resposta, você pode receber o mesmo evento de novo.

> [!question]+ Qual a ordem certa no handler de um webhook?
> - a) Processar tudo, depois conferir a assinatura, depois responder
> - b) Conferir a assinatura, ignorar se repetido, registrar, responder 200 e processar depois
> - c) Responder 200, depois conferir a assinatura
> - d) Fazer `JSON.parse`, conferir a assinatura com `JSON.stringify` e processar
>
> > [!check]- Resposta
> > **b)** Primeiro garante que é legítimo, depois que não é repetido, e responde rápido, deixando o trabalho pesado pra uma fila. Processar antes de conferir (a) aceitaria eventos falsos; reconstruir o JSON (d) quebra a conferência da assinatura.

## Conexões

**Antes:** [[REST]], [[Retry, Timeout e Fallback]] · **Depois:** [[WebSockets e SSE]] · **Relacionados:** [[Criptografia]], [[Filas e Background Jobs]]
