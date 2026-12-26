---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[RAG]]"
  - "[[Tool Use (Function Calling)]]"
proximo: "[[MCP (Model Context Protocol)]]"
relacionados:
  - "[[Agentes de Código]]"
  - "[[Sistemas Multiagente]]"
  - "[[Filas e Background Jobs]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Agentes de IA

> [!abstract] Por que isso importa
> Um **agente** é um modelo que usa ferramentas em loop, decidindo sozinho os próximos passos até cumprir um objetivo. Você já usa um ([[Agentes de Código]]) e já escreveu o loop ([[Tool Use (Function Calling)]]). O que falta é o critério: **quando** um agente é a solução certa, e quando um fluxo fixo, mais simples, previsível e barato, resolve melhor. A maioria dos "agentes" que dão errado em produção deveriam ter sido um fluxo de três passos.

**Ao final, você consegue:**
- diferenciar uma chamada simples, um fluxo (workflow) e um agente;
- escolher o mais simples que resolve o problema;
- construir um agente com limites, observabilidade e pontos de aprovação humana.

## A receita e o chef

O gancho: um **fluxo** é uma receita: passo 1, passo 2, passo 3, sempre na mesma ordem. Previsível, barato, fácil de testar. Um **agente** é um chef a quem você diz "faça um jantar pra quatro com o que tem na geladeira": ele olha, decide, prova, ajusta. Muito mais flexível, mas você não sabe exatamente o que ele vai fazer, quanto vai gastar, nem quanto tempo vai levar. Pra fazer o mesmo bolo todo dia, você não contrata um chef criativo: segue a receita.

## A escada da complexidade

Suba um degrau só quando o de baixo não resolve:

| Degrau | O que é | Exemplo no Duos |
|---|---|---|
| **1. Uma chamada** | um pedido, uma resposta | sugerir uma bio |
| **2. Fluxo** | passos fixos definidos no código, cada um podendo usar o modelo | triagem: classificar → se grave, resumir o histórico → salvar |
| **3. Agente** | o modelo decide quais ferramentas usar, em que ordem, até concluir | assistente da moderação que investiga um caso aberto |

Padrões comuns de fluxo, antes de partir pra agente:
- **Encadeamento**: a saída de uma etapa vira a entrada da próxima (extrair → classificar → redigir).
- **Roteamento**: uma etapa classifica e direciona pra caminhos diferentes (dúvida de conta → um prompt; denúncia → outro).
- **Paralelização**: várias chamadas independentes ao mesmo tempo, e depois junta.
- **Avaliador e corretor**: uma chamada gera, outra confere contra critérios, e a primeira corrige.

Agente faz sentido quando **os passos não dá pra saber de antemão**: depende do que se descobre no caminho (investigar um caso, pesquisar, depurar).

## Construindo um agente

No fundo, é o loop de tool use com mais cuidado:

```ts
const MAX_VOLTAS = 15;

export async function investigarCaso(casoId: number, moderador: Usuario) {
  const ferramentas = ferramentasModeracao(moderador, repo);     // só leitura
  const mensagens: Anthropic.MessageParam[] = [{ role: "user", content: `Investigue o caso #${casoId} e proponha uma decisão.` }];

  for (let volta = 1; volta <= MAX_VOLTAS; volta++) {
    const resposta = await ia.messages.create({ model: MODELO, max_tokens: 16000, system: SISTEMA_INVESTIGACAO, tools: ferramentas.definicoes, messages: mensagens });
    logger.info({ casoId, volta, stop: resposta.stop_reason, uso: resposta.usage }, "agente");

    if (resposta.stop_reason !== "tool_use") return resposta;   // concluiu (ou recusou / cortou)
    mensagens.push({ role: "assistant", content: resposta.content });
    mensagens.push({ role: "user", content: await ferramentas.executarTodas(resposta.content) });
  }
  throw new ErroApp(500, "AGENTE_SEM_CONCLUSAO", "A investigação não concluiu dentro do limite.");
}
```

O que separa um agente de brinquedo de um de produção:
- **Limites**: de voltas, de tokens e de tempo. Um agente sem limite é um laço infinito com cartão de crédito.
- **Ferramentas boas**: estreitas, bem descritas, com erros que explicam o que fazer ("nick não encontrado; confira a grafia").
- **Ações com consequência passam por um humano**: o agente **propõe** a suspensão; o moderador aprova. Leitura pode ser autônoma; escrita, raramente.
- **Observabilidade**: registre cada volta (ferramenta, argumentos, resultado, tokens). Quando der errado, você precisa reconstruir o raciocínio ([[Logs]]).
- **Execução assíncrona**: investigações de minutos não cabem numa requisição HTTP; rode numa fila e notifique no fim ([[Filas e Background Jobs]]).
- **Avaliação**: um conjunto de casos com a decisão esperada, rodado a cada mudança de prompt ou ferramenta ([[Evals]]).

> [!warning] Erro comum
> Começar pelo agente "porque é mais moderno", pra uma tarefa que sempre segue os mesmos passos. Fica mais caro, mais lento, mais difícil de testar e, às vezes, pula um passo obrigatório. Se você consegue desenhar o fluxograma, escreva o fluxo; deixe o agente pros casos em que o caminho depende do que se descobre.

## Resumo

- Fluxo é a receita (passos fixos); agente é o chef (decide os passos no caminho).
- Suba a escada só quando precisar: uma chamada, depois fluxo, depois agente.
- Padrões de fluxo: encadeamento, roteamento, paralelização, avaliador e corretor.
- Agente de produção: limites de voltas, tokens e tempo; ferramentas estreitas; humano nas ações com consequência.
- Registre cada volta, rode em fila quando for longo e avalie com casos de teste.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Uma chamada, fluxo ou agente? (a) traduzir a interface; (b) responder dúvidas usando as regras da comunidade; (c) investigar por que um jogador tem muitos bloqueios, olhando denúncias, mensagens e matches conforme for achando pistas; (d) gerar o resumo semanal de cada jogador.
2. Desenhe como fluxo (passos fixos): receber uma denúncia, classificar, se gravidade alta buscar o histórico do denunciado e resumir, salvar.
3. Cite três limites que um agente em produção deve ter.
4. Por que o agente de moderação deve propor a suspensão em vez de aplicar?
5. O que registrar a cada volta de um agente, e por quê?

> [!success]- Gabarito
> 1. (a) uma chamada (ou várias iguais); (b) fluxo (RAG: buscar e responder); (c) agente; (d) fluxo (passos fixos pra cada jogador, numa fila).
> 2. `classificar(denuncia)` → `if (gravidade === "alta") { historico = buscarHistorico(denunciado); resumo = resumir(historico) }` → `salvar(denuncia, classificacao, resumo)`.
> 3. Número máximo de voltas, limite de tokens (custo) e tempo máximo de execução.
> 4. Porque é uma ação com consequência real sobre uma pessoa; o modelo pode errar ou ser manipulado, então um humano confere e decide.
> 5. A ferramenta chamada, os argumentos, o resultado, o motivo de parada e os tokens usados; pra depurar decisões erradas, medir custo e reconstruir o que aconteceu.

## Me teste

> [!question]- Qual a diferença entre um fluxo e um agente?
> No fluxo, os passos são fixos e definidos no código; no agente, o modelo decide quais ferramentas usar e em que ordem, até concluir.

> [!question]- Quando vale usar um agente em vez de um fluxo?
> Quando os passos não podem ser definidos de antemão, porque dependem do que se descobre no caminho.

> [!question]- Por que limitar o número de voltas de um agente?
> Pra impedir loops infinitos e gastos sem controle quando ele não consegue concluir.

> [!question]- Como o loop de [[Tool Use (Function Calling)]] se relaciona com um agente?
> O agente é esse mesmo loop (pedido de ferramenta, execução, resultado) rodando com autonomia até cumprir o objetivo, com limites e controles a mais.

> [!question]+ Toda denúncia nova precisa ser classificada, e as graves precisam do resumo do histórico. Qual a melhor abordagem?
> - a) Um agente autônomo com acesso a todas as ferramentas
> - b) Um fluxo fixo: classificar, e se grave, buscar o histórico e resumir
> - c) Dois agentes conversando entre si
> - d) Nenhuma IA
>
> > [!check]- Resposta
> > **b)** Os passos são conhecidos de antemão; um fluxo é mais barato, previsível e testável.

## Conexões

**Antes:** [[RAG]], [[Tool Use (Function Calling)]] · **Depois:** [[MCP (Model Context Protocol)]] · **Relacionados:** [[Agentes de Código]], [[Sistemas Multiagente]], [[Filas e Background Jobs]]
