---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[IA no Fluxo do Time]]"
  - "[[Async e Await]]"
proximo: "[[Streaming de Respostas]]"
relacionados:
  - "[[Retry, Timeout e Fallback]]"
  - "[[Gestão de Secrets]]"
  - "[[Custo e Latência de LLMs]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# API de LLMs

> [!abstract] Por que isso importa
> Até aqui você **usou** IA. Agora vai **construir** com ela: chamar um modelo do seu código, pra resumir, classificar, extrair dados ou conversar com os seus usuários. Por baixo de todo "recurso com IA" de qualquer produto está uma chamada HTTP como as que você já faz pra outras APIs, com algumas particularidades: cobrança por token, respostas que variam, limites de uso e erros que precisam de tratamento. Os exemplos usam o SDK oficial da Anthropic em TypeScript; as ideias valem pra qualquer provedor.

**Ao final, você consegue:**
- fazer uma chamada com instruções de sistema, mensagens e limite de tokens;
- manter uma conversa de vários turnos (a API não guarda estado);
- tratar erros, limites de uso e os motivos de parada da resposta.

## Um telefonema sem memória

O gancho: chamar uma API de LLM é como ligar pra um **atendente brilhante que não tem memória**: a cada ligação, ele não lembra de nada do que vocês falaram antes. Então, toda vez, você lê pra ele as **instruções do trabalho** (o *system prompt*), **toda a conversa até agora** e a pergunta nova. Ele responde, desliga, e esquece de novo. E a ligação é cobrada por palavra (token), dita e ouvida.

## A primeira chamada

```bash
npm install @anthropic-ai/sdk
```

```ts
// api/src/ia/cliente.ts
import Anthropic from "@anthropic-ai/sdk";

// Lê as credenciais do ambiente (ANTHROPIC_API_KEY, ou o login feito com `ant auth login`)
export const ia = new Anthropic();

export const MODELO = "claude-opus-5-5";
```

```ts
const resposta = await ia.messages.create({
  model: MODELO,
  max_tokens: 16000,
  system: "Você é o assistente da plataforma Duos, que junta jogadores para jogar em dupla. Responda em português, de forma curta.",
  messages: [{ role: "user", content: "Como funciona o match?" }],
});

for (const bloco of resposta.content) {
  if (bloco.type === "text") console.log(bloco.text);
}
console.log(resposta.usage);   // { input_tokens: ..., output_tokens: ... }
```

As partes:
- **`model`**: qual modelo usar. Cada um tem preço e capacidade diferentes ([[Custo e Latência de LLMs]]).
- **`system`**: as instruções de trabalho, o papel e as regras. Fica separado das mensagens dos usuários.
- **`messages`**: a conversa, alternando `user` e `assistant`; a primeira é sempre do usuário.
- **`max_tokens`**: o teto da resposta (incluindo o raciocínio do modelo). Se for atingido, a resposta é **cortada**.
- **`content`**: a resposta vem como uma lista de blocos (texto, raciocínio, pedidos de ferramenta). Confira o `type` antes de ler.

**Onde fica a chave**: só no **back-end**, como qualquer segredo ([[Gestão de Secrets]]). Nunca no front: quem abrir as DevTools copia a chave e gasta por sua conta. O front chama a **sua** API, que chama o modelo. Na sua máquina, o login com `ant auth login` (ou a variável `ANTHROPIC_API_KEY`) basta; em produção, a chave fica nos secrets da plataforma.

## Conversas de vários turnos

A API **não guarda** a conversa: você manda o histórico inteiro a cada chamada.

```ts
const historico: Anthropic.MessageParam[] = [
  { role: "user", content: "Quero achar alguém pra jogar Valorant à noite." },
  { role: "assistant", content: "Ótimo! Qual o seu rank atual?" },
  { role: "user", content: "Ouro 2." },
];

const resposta = await ia.messages.create({ model: MODELO, max_tokens: 16000, system: SISTEMA, messages: historico });
historico.push({ role: "assistant", content: resposta.content });   // guarda a resposta completa pro próximo turno
```

Consequência: conversas longas ficam mais caras a cada turno (o histórico é relido). Guarde o histórico no banco ou no Redis, limitado, e não confie no que o **front** manda como histórico: um usuário pode forjar falas do "assistant".

## Ajustando o comportamento

- **Esforço**: os modelos atuais "pensam" antes de responder, e você controla quanto com `output_config: { effort: "low" | "medium" | "high" | ... }`. Esforço baixo pra tarefas simples (classificar, resumir), mais alto pra problemas difíceis.
- **Temperatura**: em muitas APIs existe o parâmetro `temperature`, que controla o quanto a escolha do próximo token é "aleatória" ([[LLMs]]). Nos modelos mais recentes da Anthropic, esses parâmetros de amostragem não são aceitos: o comportamento se controla pelo esforço e pelas instruções.
- **Instruções claras** valem mais que qualquer parâmetro ([[Prompt Engineering]]).

## Erros, limites e motivos de parada

O SDK já tenta de novo, sozinho, os erros temporários (por padrão, 2 tentativas, com espera crescente). O que chegar até você, trate por tipo ([[Retry, Timeout e Fallback]]):

```ts
try {
  const resposta = await ia.messages.create({ /* ... */ });
} catch (erro) {
  if (erro instanceof Anthropic.RateLimitError) {
    // 429: limite de uso por minuto. Devolva 503 com Retry-After, ou enfileire o trabalho.
  } else if (erro instanceof Anthropic.AuthenticationError) {
    // 401: chave inválida. Alerta pra equipe; nada que o usuário possa resolver.
  } else if (erro instanceof Anthropic.BadRequestError) {
    // 400: pedido malformado (bug seu). Registre e corrija.
  } else if (erro instanceof Anthropic.APIError) {
    // outros (500, 529 sobrecarregado): o SDK já tentou de novo; falhe com elegância.
  }
  throw erro;
}
```

E sempre confira **por que** a resposta terminou, no `stop_reason`:

| `stop_reason` | Significa | O que fazer |
|---|---|---|
| `end_turn` | terminou normalmente | usar a resposta |
| `max_tokens` | bateu no teto e foi **cortada** | aumentar `max_tokens` ou usar streaming |
| `tool_use` | quer usar uma ferramenta | ver [[Tool Use (Function Calling)]] |
| `refusal` | recusou por política de segurança | mostrar uma mensagem adequada; não tratar como resposta |

> [!warning] Erro comum
> Chamar o modelo **dentro da requisição do usuário** pra tarefas que podem esperar, sem timeout e sem plano B. Respostas de modelos levam de segundos a minutos; se o provedor estiver lento ou fora, a sua rota trava junto. Pro que não precisa ser na hora (triagem de denúncias, resumos), coloque numa fila ([[Filas e Background Jobs]]); pro que precisa, use streaming ([[Streaming de Respostas]]) e tenha uma resposta de reserva.

## Resumo

- A API é um telefonema sem memória: a cada chamada, instruções (`system`), histórico (`messages`) e a pergunta.
- `model`, `max_tokens` e `content` em blocos; leia o `type` de cada bloco; cobrança por token de entrada e saída.
- A chave fica só no back-end; o front chama a sua API.
- Conversas: você guarda e reenvia o histórico; não confie no histórico vindo do front.
- Trate erros por tipo (o SDK já tenta de novo os temporários) e confira o `stop_reason` (`max_tokens` corta, `refusal` recusa).

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (40 min).** Crie o módulo de IA do Duos e a primeira funcionalidade: `POST /jogadores/me/bio/sugestao`, que recebe os jogos, o rank e o estilo do jogador e devolve uma sugestão de bio de até 160 caracteres. O cliente fica em `api/src/ia/cliente.ts`, a lógica num service, e a rota trata erros do provedor sem vazar detalhes pro usuário.

> [!todo] Pronto quando
> - a chave só existe no back-end (nos secrets), e o front chama a rota do Duos;
> - o service confere o `stop_reason` e só devolve a bio quando ele for `end_turn`;
> - limite de uso do provedor vira `503` com uma mensagem amigável, e erros inesperados viram `502`;
> - o teste do service usa um cliente falso (sem chamar a API de verdade) e cobre sucesso, recusa e erro de limite.

> [!tip]- Dica
> Receba o cliente por parâmetro no service (`criarServicoBio(ia)`), assim o teste passa um objeto falso com `messages.create` mockado ([[Mocks e Stubs]]). Esforço baixo basta pra essa tarefa: `output_config: { effort: "low" }`.

> [!success]- Solução
> ```ts
> // api/src/services/bio.ts
> export function criarServicoBio(ia: Pick<Anthropic, "messages">) {
>   return async (perfil: { jogos: string[]; rank: string; estilo: string }) => {
>     try {
>       const resposta = await ia.messages.create({
>         model: MODELO,
>         max_tokens: 16000,
>         output_config: { effort: "low" },
>         system: "Você escreve bios curtas e simpáticas para perfis de jogadores. Até 160 caracteres, em português, sem hashtags.",
>         messages: [{ role: "user", content: `Jogos: ${perfil.jogos.join(", ")}. Rank: ${perfil.rank}. Estilo: ${perfil.estilo}.` }],
>       });
>       if (resposta.stop_reason !== "end_turn") throw new ErroApp(502, "IA_SEM_RESPOSTA", "Não foi possível sugerir agora.");
>       const texto = resposta.content.find((b) => b.type === "text")?.text.trim() ?? "";
>       return texto.slice(0, 160);
>     } catch (erro) {
>       if (erro instanceof Anthropic.RateLimitError) throw new ErroApp(503, "IA_OCUPADA", "Muita gente pedindo agora; tente em instantes.");
>       if (erro instanceof ErroApp) throw erro;
>       logger.error({ erro }, "falha na IA");
>       throw new ErroApp(502, "IA_INDISPONIVEL", "Sugestão indisponível no momento.");
>     }
>   };
> }
> ```
> O erro mais comum é ler `resposta.content[0].text` direto: o primeiro bloco pode não ser texto, e uma resposta cortada ou recusada passa como se fosse uma bio válida.

## Me teste

> [!question]- Pra que serve o `system` numa chamada?
> Pra dar as instruções de trabalho, o papel e as regras do modelo, separadas das mensagens dos usuários.

> [!question]- Por que é preciso reenviar o histórico a cada chamada?
> Porque a API não guarda estado: cada chamada é independente, e o modelo só sabe o que está naquela requisição.

> [!question]- O que significa `stop_reason: "max_tokens"`?
> Que a resposta atingiu o limite de tokens e foi cortada; não está completa.

> [!question]- Por que a chave da API não pode ficar no front, segundo [[Gestão de Secrets]]?
> Porque tudo que vai pro navegador pode ser lido por qualquer usuário; a chave seria copiada e usada por terceiros por sua conta.

> [!question]+ A API do provedor respondeu `429`. O que isso indica e qual a melhor reação?
> - a) A chave é inválida; troque a chave
> - b) Você atingiu o limite de uso; espere e tente de novo (o SDK já faz algumas tentativas) ou enfileire o trabalho
> - c) O pedido está malformado; corrija o código
> - d) O modelo recusou a pergunta
>
> > [!check]- Resposta
> > **b)** 429 é limite de taxa. Chave inválida é 401 (a), pedido malformado é 400 (c), e recusa vem como `stop_reason: "refusal"` (d).

## Conexões

**Antes:** [[IA no Fluxo do Time]], [[Async e Await]] · **Depois:** [[Streaming de Respostas]] · **Relacionados:** [[Retry, Timeout e Fallback]], [[Gestão de Secrets]], [[Custo e Latência de LLMs]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
