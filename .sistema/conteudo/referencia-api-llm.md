# Referência pra notas de IA: chamar LLMs em TypeScript (conferida em 2026-12-05)

Use **só** o que está aqui pra escrever código de chamada a modelo. O exemplo concreto usa o SDK oficial da Anthropic (`@anthropic-ai/sdk`); diga na nota que outros provedores têm SDKs com a mesma ideia (mensagens, papel, tokens), sem escrever código deles.

## Instalação e credencial

```bash
npm install @anthropic-ai/sdk
```
Credencial: `ant auth login` (login pelo navegador, numa conta do Claude Console) ou a variável de ambiente `ANTHROPIC_API_KEY`. O cliente sem argumentos (`new Anthropic()`) acha a credencial sozinho. Nunca escreva a chave no código (link [[Gestão de Secrets]]).

## Modelos atuais (IDs exatos, sem sufixo de data)

- `claude-opus-5-5` — o padrão (US$ 4 / 20 por milhão de tokens de entrada/saída).
- `claude-sonnet-5-5` — mais barato (US$ 2 / 10).
- `claude-haiku-5-5` — o menor e mais rápido (US$ 0,10 / 0,50 até 100 mil tokens de prompt).
- `claude-fable-5-2` — o mais capaz, mais caro (US$ 8 / 40).
Janela de contexto: 1 milhão de tokens nesses modelos. Preço muda: na nota, apresente como "na data em que esta nota foi escrita" e aponte a página de preços oficial.

## Chamada básica

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const resposta = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,                       // teto da resposta; se bater nele, stop_reason = "max_tokens"
  system: "Você é um tutor de programação. Responda em português, em até 5 frases.",
  messages: [{ role: "user", content: "O que é uma Promise?" }],
});

// content é uma lista de blocos; filtre pelo tipo antes de ler .text
for (const bloco of resposta.content) {
  if (bloco.type === "text") console.log(bloco.text);
}
console.log(resposta.stop_reason);           // "end_turn", "max_tokens", "tool_use", "refusal"...
console.log(resposta.usage.input_tokens, resposta.usage.output_tokens);
```

- A API **não guarda a conversa**: a cada chamada você manda o histórico inteiro em `messages` (alternando `user` e `assistant`).
- Tipos prontos do SDK: `Anthropic.MessageParam`, `Anthropic.Message`, `Anthropic.Tool`. Não reinvente interfaces.

## Parâmetros de geração: o que mudou (importante pra nota "API de LLMs")

- Nos modelos atuais, `temperature`, `top_p` e `top_k` **foram removidos**: mandar um deles dá erro 400. A versão da API de 2026-10-21 rejeita esses parâmetros em todos os modelos.
- O controle agora é `output_config: { effort: "low" | "medium" | "high" | "xhigh" | "max" }`: quanto o modelo "pensa" e gasta. `low` pra tarefa simples e rápida, `high` pra problema difícil. No `claude-opus-5-5` o padrão é `medium`.
- Explique temperatura como **conceito** (aleatoriedade na escolha do próximo token, ainda presente em muitos outros provedores e em modelos locais), mas o código de exemplo usa `effort`, não `temperature`.
- `max_tokens` continua: é o teto de tokens de saída.

## Erros

```ts
try {
  const r = await client.messages.create({ /* ... */ });
} catch (erro) {
  if (erro instanceof Anthropic.RateLimitError) {        // 429: limite de uso
  } else if (erro instanceof Anthropic.AuthenticationError) { // 401: credencial errada
  } else if (erro instanceof Anthropic.APIError) {       // qualquer outro erro da API
    console.error(erro.status, erro.message);
  }
}
```
O SDK já repete sozinho (2 tentativas por padrão, com espera) erros temporários: não escreva outro laço de retry por cima. Timeout padrão: 10 min (em milissegundos no SDK de TS).

## Streaming

```ts
const stream = client.messages.stream({
  model: "claude-opus-5-5",
  max_tokens: 64000,
  messages: [{ role: "user", content: "Explique o event loop em 3 parágrafos." }],
});

for await (const evento of stream) {
  if (evento.type === "content_block_delta" && evento.delta.type === "text_delta") {
    process.stdout.write(evento.delta.text);   // pedaço de texto chegando
  }
}
const final = await stream.finalMessage();     // a mensagem completa, com usage
```
Por baixo, é **Server-Sent Events** (link [[WebSockets e SSE]]). Pra repassar ao navegador, o servidor Express reenvia os pedaços como SSE.

## Saídas estruturadas (JSON garantido) com Zod

```ts
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const Resumo = z.object({
  titulo: z.string(),
  pontos: z.array(z.string()),
  dificuldade: z.enum(["facil", "media", "dificil"]),
});

const r = await client.messages.parse({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  messages: [{ role: "user", content: `Resuma este capítulo: ${texto}` }],
  output_config: { format: zodOutputFormat(Resumo) },
});

const resumo = r.parsed_output;   // tipado pelo schema; null se a resposta não validou
if (!resumo) throw new Error("Resposta fora do formato");
```
O parâmetro antigo `output_format` está obsoleto: use `output_config.format`.

## Tool use (function calling) com laço manual

```ts
const ferramentas: Anthropic.Tool[] = [{
  name: "buscar_tarefas",
  description: "Lista as tarefas do usuário filtrando por status",
  strict: true,                                    // garante entrada válida pelo schema
  input_schema: {
    type: "object",
    properties: { status: { type: "string", enum: ["pendente", "feita"] } },
    required: ["status"],
    additionalProperties: false,
  },
}];

const mensagens: Anthropic.MessageParam[] = [{ role: "user", content: "Quais tarefas faltam?" }];

while (true) {
  const r = await client.messages.create({ model: "claude-opus-5-5", max_tokens: 16000, tools: ferramentas, messages: mensagens });
  mensagens.push({ role: "assistant", content: r.content });   // devolve o content inteiro, não só o texto
  if (r.stop_reason !== "tool_use") break;                     // terminou

  const resultados: Anthropic.ToolResultBlockParam[] = [];
  for (const bloco of r.content) {
    if (bloco.type !== "tool_use") continue;
    const saida = await executar(bloco.name, bloco.input);     // a SUA função roda aqui, no seu servidor
    resultados.push({ type: "tool_result", tool_use_id: bloco.id, content: JSON.stringify(saida) });
  }
  mensagens.push({ role: "user", content: resultados });       // todos os resultados numa mensagem só
}
```
- O modelo **não executa** nada: ele pede (`tool_use`), o seu código executa e devolve (`tool_result`). Ferramenta que falhou: devolva `tool_result` com `is_error: true`, não suma com ela.
- `tool_choice` padrão é `auto`. Nos modelos atuais, forçar uma ferramenta (`any`/`tool`) dá 400: peça no prompt e use `strict: true`.
- O SDK também tem um "tool runner" (beta) que faz esse laço sozinho; mencione em uma frase, mostre o laço manual (ensina o conceito).
- Prefill da resposta do assistente (começar a resposta por ele) não é aceito nos modelos atuais: use saídas estruturadas ou instrução no system.

## Prompt caching

```ts
const r = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  system: [{ type: "text", text: documentoGrande, cache_control: { type: "ephemeral" } }], // guarda por 5 min (ttl: "1h" pra 1 hora)
  messages: [{ role: "user", content: pergunta }],
});
console.log(r.usage.cache_creation_input_tokens); // escrito no cache (~1,25x o preço)
console.log(r.usage.cache_read_input_tokens);     // lido do cache (~0,1x o preço)
```
- É **casamento de prefixo**: a ordem é `tools` → `system` → `messages`; qualquer byte que muda no começo invalida o resto. Conteúdo fixo primeiro, o que varia (pergunta, data, id) depois.
- O assassino silencioso: `new Date()` ou um id dentro do system prompt. Se `cache_read_input_tokens` fica 0, procure isso.
- Prefixo curto demais não é cacheado (o mínimo depende do modelo, de centenas a alguns milhares de tokens).

## Pensamento (thinking)

Os modelos atuais "pensam" antes de responder (thinking adaptativo); no `claude-opus-5-5` isso não se desliga, e a profundidade se controla com `effort`. O raciocínio bruto não é devolvido; com `thinking: { type: "adaptive", display: "summarized" }` vem um resumo legível.

## Embeddings

A Anthropic **não tem** endpoint de embeddings. Na nota de embeddings, use um modelo de embeddings de outro provedor ou local (diga o conceito sem inventar nome de função de SDK) e o pgvector no Postgres pra guardar e buscar (`CREATE EXTENSION vector;`, coluna `vector(1536)`, operador `<=>` de distância de cosseno). Se não tiver certeza de um detalhe de API de terceiro, não escreva o detalhe.

## MCP

Servidor MCP expõe ferramentas, recursos e prompts por um protocolo padrão; clientes (Claude Code, Claude Desktop, editores) conectam a vários servidores. SDK oficial de TypeScript: `@modelcontextprotocol/sdk`. Só escreva código de servidor MCP se tiver certeza da API atual do pacote; senão, mostre a configuração e o conceito.

## Documentação oficial pra Consulta rápida

- Visão geral da API: https://platform.claude.com/docs
- SDK TypeScript: https://github.com/anthropics/anthropic-sdk-typescript
- MCP: https://modelcontextprotocol.io
