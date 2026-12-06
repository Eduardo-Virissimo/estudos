---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[API de LLMs]]"
  - "[[WebSockets e SSE]]"
proximo: "[[Saídas Estruturadas]]"
relacionados:
  - "[[Performance Web]]"
  - "[[Custo e Latência de LLMs]]"
  - "[[TanStack Query]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Streaming de Respostas

> [!abstract] Por que isso importa
> Uma resposta longa de um modelo pode levar 20, 30 segundos pra ficar pronta. Mostrar um "carregando..." durante esse tempo parece que travou; mostrar o texto aparecendo **enquanto é gerado**, como nos chats de IA, parece rápido, mesmo levando o mesmo tempo total. Isso é streaming: receber a resposta token a token. Além da experiência, ele evita timeouts em respostas grandes. É SSE ([[WebSockets e SSE]]) aplicado a modelos de linguagem.

**Ao final, você consegue:**
- receber a resposta de um modelo aos poucos com o SDK;
- repassar o stream do back-end pro navegador com SSE;
- lidar com cancelamento, erros no meio do caminho e a resposta final completa.

## A transmissão ao vivo

O gancho: você pode assistir um jogo **ao vivo**, lance por lance, ou esperar o **compacto** que sai uma hora depois do apito final. O jogo dura o mesmo; mas ao vivo você não fica uma hora olhando uma tela vazia. Streaming é a transmissão ao vivo da resposta: o primeiro token chega em um ou dois segundos, e o resto vai chegando.

A métrica que muda é o **tempo até o primeiro token**: é ele que o usuário sente como "velocidade" ([[Custo e Latência de LLMs]]).

## No back-end, com o SDK

```ts
const stream = ia.messages.stream({
  model: MODELO,
  max_tokens: 64000,
  system: SISTEMA,
  messages: historico,
});

stream.on("text", (pedaco) => process.stdout.write(pedaco));   // cada pedaço de texto, assim que chega

const final = await stream.finalMessage();   // a mensagem completa, igual à de uma chamada normal
console.log(final.stop_reason, final.usage);
```

- O evento `text` entrega só os pedaços de texto novos.
- O `finalMessage()` espera terminar e devolve a mensagem inteira (com `stop_reason` e `usage`), pra você salvar no histórico e conferir se terminou bem.
- Por baixo, chegam eventos tipados (`message_start`, `content_block_delta`, `message_stop`...); dá pra percorrê-los com `for await (const evento of stream)` quando precisar de mais controle.

Pra respostas que podem ser longas, prefira **sempre** o streaming: uma requisição comum esperando muitos minutos pode estourar timeouts no caminho (proxy, load balancer, o próprio cliente HTTP).

## Repassando pro navegador com SSE

A API do Duos recebe o stream do provedor e repassa cada pedaço pro navegador:

```ts
// api: POST /assistente/mensagens
router.post("/assistente/mensagens", exigirLogin, validar(schemaMensagem), async (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const stream = ia.messages.stream({ model: MODELO, max_tokens: 64000, system: SISTEMA, messages: await historicoDe(req) });

  req.on("close", () => stream.abort());   // o usuário fechou a aba: para de gerar (e de pagar)

  stream.on("text", (pedaco) => res.write(`data: ${JSON.stringify({ pedaco })}\n\n`));

  try {
    const final = await stream.finalMessage();
    await salvarNoHistorico(req, final);
    res.write(`event: fim\ndata: ${JSON.stringify({ motivo: final.stop_reason })}\n\n`);
  } catch (erro) {
    if (!stream.aborted) res.write(`event: erro\ndata: ${JSON.stringify({ mensagem: "A resposta foi interrompida." })}\n\n`);
  }
  res.end();
});
```

No front, como a rota é um `POST` (o `EventSource` só faz `GET`), lê-se o corpo do `fetch` aos poucos:

```ts
const resposta = await fetch("/api/assistente/mensagens", { method: "POST", body: JSON.stringify({ texto }), headers: { "Content-Type": "application/json" } });
const leitor = resposta.body!.pipeThrough(new TextDecoderStream()).getReader();
let buffer = "";
while (true) {
  const { value, done } = await leitor.read();
  if (done) break;
  buffer += value;
  const eventos = buffer.split("\n\n");
  buffer = eventos.pop()!;                       // o último pode estar incompleto
  for (const ev of eventos) {
    const dados = ev.split("\n").find((l) => l.startsWith("data: "));
    if (dados && !ev.startsWith("event:")) setTexto((t) => t + JSON.parse(dados.slice(6)).pedaco);
  }
}
```

## Os cuidados

- **Cancelamento**: se o usuário sai, aborte o stream do provedor; senão você continua pagando por uma resposta que ninguém vai ler.
- **Erro no meio**: o stream pode falhar depois de já ter mandado metade. Avise o front com um evento de erro e mostre o texto parcial como incompleto.
- **Proxies e buffers**: alguns proxies juntam a resposta antes de entregar, matando o streaming. No Nginx, `proxy_buffering off` na rota ([[Nginx e Proxy Reverso]]); compressão também pode atrapalhar.
- **Salve o final, não os pedaços**: grave no histórico a mensagem completa do `finalMessage()`.
- **Markdown parcial**: renderizar Markdown a cada pedaço pode "piscar" (uma lista ou um bloco de código pela metade). Bibliotecas de chat lidam com isso; ou renderize texto simples durante e Markdown no fim.

> [!warning] Erro comum
> Não tratar o fechamento da conexão do usuário. Cada pessoa que fecha a aba no meio de uma resposta longa deixa o servidor gerando (e pagando) até o fim, segurando uma conexão aberta. Com muitos usuários, isso vira custo e conexões presas. Ligue o `close` da requisição ao `abort()` do stream.

## Resumo

- Streaming é a transmissão ao vivo: o primeiro token chega rápido, e a espera parece menor.
- No SDK: `ia.messages.stream(...)`, evento `text` pros pedaços, `finalMessage()` pra resposta completa.
- Prefira streaming pra respostas longas: evita timeouts no caminho.
- Repasse pro navegador com SSE; no front, leia o corpo do `fetch` aos poucos.
- Cuidados: abortar quando o usuário sai, avisar erro no meio, desligar buffer de proxy, salvar a mensagem final.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Uma resposta leva 12 segundos no total. Sem streaming, o usuário vê o texto em quanto tempo? Com streaming, aproximadamente em quanto?
2. Por que salvar no histórico a mensagem do `finalMessage()`, e não a concatenação dos pedaços que você recebeu?
3. O streaming funciona em desenvolvimento, mas em produção o texto chega todo de uma vez no final. Qual a causa provável?
4. O que acontece com o custo se você não abortar o stream quando o usuário fecha a aba?
5. Por que o front usa `fetch` com leitura do corpo, e não `EventSource`, nessa rota?

> [!success]- Gabarito
> 1. Sem streaming, depois de 12 segundos; com streaming, o primeiro pedaço aparece em cerca de 1 a 2 segundos.
> 2. Porque ela é a resposta completa e oficial, com `stop_reason` e `usage`, e inclui todos os blocos (não só o texto); os pedaços podem ter falhado ou sido parciais.
> 3. Um proxy (Nginx, CDN) ou a compressão fazendo buffer da resposta antes de entregar; é preciso desligar o buffering nessa rota.
> 4. O modelo continua gerando até o fim, e você paga pelos tokens de saída de uma resposta que ninguém vai ler.
> 5. Porque a rota é um `POST` com corpo, e o `EventSource` só faz requisições `GET`.

## Me teste

> [!question]- Qual a principal vantagem do streaming pra experiência do usuário?
> O tempo até o primeiro token cai: o texto começa a aparecer em segundos, em vez de só no fim.

> [!question]- Pra que serve o `finalMessage()` num stream?
> Pra obter a mensagem completa quando o stream termina, com o motivo de parada e o uso de tokens, pra salvar e conferir.

> [!question]- Por que abortar o stream quando o usuário desconecta?
> Pra parar de gerar e de pagar por uma resposta que ninguém vai ler, e liberar a conexão.

> [!question]- Que formato visto em [[WebSockets e SSE]] é usado pra repassar o stream ao navegador, e por que ele combina com o caso?
> SSE: é unidirecional, do servidor pro cliente, por HTTP comum, exatamente o que uma resposta sendo gerada precisa.

> [!question]+ O que o evento `text` do stream do SDK entrega?
> - a) A resposta completa, de uma vez
> - b) Cada novo pedaço de texto, assim que é gerado
> - c) O uso de tokens
> - d) Só o motivo de parada
>
> > [!check]- Resposta
> > **b)** São os pedaços incrementais. A resposta completa, com uso e motivo de parada, vem do `finalMessage()`.

## Conexões

**Antes:** [[API de LLMs]], [[WebSockets e SSE]] · **Depois:** [[Saídas Estruturadas]] · **Relacionados:** [[Performance Web]], [[Custo e Latência de LLMs]], [[TanStack Query]]
