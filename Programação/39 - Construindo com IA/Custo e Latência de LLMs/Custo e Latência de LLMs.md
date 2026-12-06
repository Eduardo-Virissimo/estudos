---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Evals]]"
  - "[[Escolha de Modelos e Custo]]"
proximo: "[[Sistemas Multiagente]]"
relacionados:
  - "[[Cache]]"
  - "[[Streaming de Respostas]]"
  - "[[Observabilidade]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Custo e Latência de LLMs

> [!abstract] Por que isso importa
> Um recurso de IA que custa R$ 0,02 por uso parece de graça, até ter 50 mil usuários usando dez vezes por dia. E uma resposta que leva 8 segundos parece aceitável no teste, até virar a tela que todo mundo abandona. Em produto, **custo e latência** são requisitos como qualquer outro. A boa notícia: a maioria das otimizações é barata (cache, modelo certo, menos tokens) e não piora a qualidade, desde que você meça com [[Evals]]. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- estimar o custo de um recurso de IA por uso e por mês;
- aplicar as alavancas de custo: modelo, tokens, cache de prompt, processamento em lote;
- reduzir a latência percebida e a real.

## O táxi com taxímetro

O gancho: chamar um modelo é andar de **táxi com taxímetro**: paga a bandeirada (os tokens de entrada, que crescem com o tamanho do pedido) e o quilômetro rodado (os tokens de saída, bem mais caros). Dá pra economizar escolhendo o carro certo (não precisa de um carro de luxo pra ir à padaria), indo pelo caminho mais curto (menos tokens), dividindo o carro com quem vai pro mesmo lugar (cache) e, se não tiver pressa, pegando o ônibus da noite (lote, mais barato e mais lento).

## Fazendo a conta

O preço é por milhão de tokens, separado em entrada e saída, e muda por modelo; consulte a página de preços do provedor. Com números de exemplo, um modelo que cobra US$ 2 por milhão de entrada e US$ 10 por milhão de saída:

```text
triagem de denúncia: 1.500 tokens de entrada (regras + denúncia), 200 de saída
custo por denúncia = 1.500 × 2/1.000.000 + 200 × 10/1.000.000 = 0,003 + 0,002 = US$ 0,005
500 denúncias por dia × 30 dias = 15.000 × 0,005 = US$ 75 por mês
```

Faça essa conta **antes** de lançar, com a quantidade de uso esperada. Os campos `usage` da resposta (`input_tokens`, `output_tokens`) dão os números reais; registre-os pra ver o custo de verdade por recurso ([[Observabilidade]]).

## As alavancas de custo

**1. O modelo certo**: o maior modelo pra tudo é o erro mais caro. Rode o eval com um modelo menor; se a qualidade se mantém, troque ([[Escolha de Modelos e Custo]]).

**2. Menos tokens**:
- prompts sem repetição e sem instruções que não fazem diferença (meça tirando);
- histórico de conversa limitado ou resumido;
- só os trechos necessários no RAG, não 20;
- respostas no tamanho certo: peça concisão, e um `max_tokens` adequado.

**3. Cache de prompt**: quando muitas chamadas começam com o **mesmo prefixo** (as regras de triagem, os documentos, as ferramentas), o provedor guarda esse começo e cobra bem menos na releitura ([[Cache]]). A regra é deixar o que **não muda** no começo e o que muda (a denúncia) no fim:

```ts
const resposta = await ia.messages.create({
  model: MODELO,
  max_tokens: 1000,
  cache_control: { type: "ephemeral" },   // pede pro provedor guardar o prefixo estável
  system: REGRAS_DE_TRIAGEM,              // longo e igual em toda chamada → entra no cache
  messages: [{ role: "user", content: textoDaDenuncia }],   // muda a cada chamada → fica no fim
});
console.log(resposta.usage.cache_read_input_tokens);   // > 0 quando o cache foi usado
```

Qualquer mudança no começo (uma data no topo do prompt, uma ordem diferente das ferramentas) invalida o cache. Confira o campo de leitura do cache pra ter certeza de que está funcionando.

**4. Lote (*batch*)**: o que não precisa de resposta imediata (reprocessar todas as denúncias antigas, gerar resumos semanais) pode ir pela API de lotes: você manda milhares de pedidos de uma vez, recebe em até algumas horas, pagando cerca de metade.

## Latência

Duas medidas:
- **tempo até o primeiro token**: o que o usuário sente como "começou a responder";
- **tempo total**: cresce com a quantidade de tokens de saída.

O que ajuda:
- **Streaming** em toda interface de conversa: a espera percebida cai muito ([[Streaming de Respostas]]).
- **Modelo menor ou esforço menor** em tarefas simples.
- **Saídas mais curtas**: cada token de saída leva tempo.
- **Cache de prompt**: também reduz o tempo de processar a entrada longa.
- **Paralelizar** chamadas independentes (`Promise.all`) em vez de uma depois da outra.
- **Tirar da requisição** o que pode ser assíncrono: a triagem roda numa fila e o usuário nem espera ([[Filas e Background Jobs]]).

> [!warning] Erro comum
> Otimizar custo trocando de modelo ou cortando o prompt **sem rodar o eval**. A conta cai 70% e, duas semanas depois, alguém percebe que a triagem passou a errar trapaça. Toda otimização é uma mudança de comportamento: meça a qualidade antes e depois, junto do custo.

## Resumo

- Táxi com taxímetro: entrada é a bandeirada, saída é o quilômetro (mais caro); estime o custo por uso e por mês antes de lançar.
- Alavancas: modelo certo, menos tokens, cache de prompt (prefixo estável no começo), lote pro que não tem pressa.
- Confira `usage` e `cache_read_input_tokens` pra ver o custo e o cache de verdade.
- Latência: streaming, modelo e saída menores, cache, paralelizar, tirar da requisição.
- Toda otimização muda comportamento: rode o eval.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Com o modelo de exemplo (US$ 2 entrada, US$ 10 saída por milhão), quanto custa uma sugestão de bio com 300 tokens de entrada e 60 de saída? E 20 mil sugestões por mês?
2. Um prompt de sistema começa com "Data de hoje: 06/12/2026 14:32:10" e depois tem 3.000 tokens de regras. Por que o cache não funciona, e como corrigir?
3. Quais destas tarefas poderiam usar a API de lotes? (a) responder o chat de ajuda; (b) gerar o resumo semanal dos jogadores; (c) reclassificar todas as denúncias de 2025 com o prompt novo.
4. O assistente leva 6 segundos pra começar a responder e 15 no total. Cite duas mudanças pra melhorar a experiência.
5. Por que trocar pra um modelo mais barato exige rodar o eval?

> [!success]- Gabarito
> 1. 300 × 2/1.000.000 + 60 × 10/1.000.000 = 0,0006 + 0,0006 = US$ 0,0012 por sugestão; × 20.000 = US$ 24 por mês.
> 2. O prefixo muda a cada segundo, então nunca é igual ao anterior; mova a data pro fim (na mensagem do usuário) ou use só a data, sem horário, se ela for necessária.
> 3. (b) e (c); o chat (a) precisa de resposta imediata.
> 4. Streaming (o texto começa a aparecer antes), cache de prompt no prefixo longo, um modelo ou esforço menor, e pedir respostas mais curtas.
> 5. Porque um modelo diferente se comporta de forma diferente; sem medir, a economia pode vir acompanhada de uma queda de qualidade invisível.

## Me teste

> [!question]- Por que tokens de saída pesam mais no custo?
> Porque costumam custar várias vezes mais que os de entrada, por token.

> [!question]- Como o cache de prompt funciona, e o que o quebra?
> O provedor guarda o começo da requisição que se repete e cobra menos ao relê-lo; qualquer mudança no prefixo (como um horário no topo) quebra o cache.

> [!question]- O que é a API de lotes, e quando usar?
> Um modo de mandar muitos pedidos de uma vez, com resposta em até algumas horas e custo menor; pra tarefas que não precisam de resposta imediata.

> [!question]- Por que, como visto em [[Evals]], toda otimização de custo precisa de medição de qualidade?
> Porque trocar de modelo ou cortar o prompt muda o comportamento; só o eval mostra se a economia piorou os resultados.

> [!question]+ Qual destas mudanças reduz o custo sem mudar o que o modelo recebe?
> - a) Trocar pra um modelo menor
> - b) Organizar o prompt com a parte fixa no começo e ativar o cache de prompt
> - c) Cortar metade das regras de triagem
> - d) Diminuir o `max_tokens` até a resposta ser cortada
>
> > [!check]- Resposta
> > **b)** O conteúdo enviado é o mesmo; só a releitura do prefixo fica mais barata. As outras mudam o comportamento (a, c) ou quebram as respostas (d).

## Conexões

**Antes:** [[Evals]], [[Escolha de Modelos e Custo]] · **Depois:** [[Sistemas Multiagente]] · **Relacionados:** [[Cache]], [[Streaming de Respostas]], [[Observabilidade]]
