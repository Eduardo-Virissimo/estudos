---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Multimodalidade]]"
  - "[[LLMs]]"
proximo: "[[Lógica Booleana e Conjuntos]]"
relacionados:
  - "[[RAG]]"
  - "[[Hierarquia de Memória]]"
  - "[[Custo e Latência de LLMs]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Modelos Locais e Fine-tuning

> [!abstract] Por que isso importa
> Além de chamar a API de um provedor, dá pra **rodar modelos abertos na sua máquina** (ou nos seus servidores) e **ajustar** um modelo com os seus próprios exemplos (*fine-tuning*). As duas ideias aparecem muito em discussões ("por que não roda local?", "por que não treinamos o nosso?"), e quase sempre a resposta certa é mais simples do que parece. Saber o que cada uma resolve, e o que custa, evita projetos caros e desnecessários. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar quando faz sentido rodar um modelo localmente;
- rodar um modelo aberto na sua máquina pra experimentar;
- decidir entre prompt, RAG e fine-tuning pra um problema.

## Cozinhar em casa ou ir ao restaurante

O gancho: comer num **restaurante** (a API) é prático: a comida é ótima, você paga por prato e não se preocupa com a cozinha. **Cozinhar em casa** (modelo local) dá controle total e privacidade, e sai barato se você cozinha muito; mas exige equipamento, tempo, e o resultado provavelmente não é de chef estrelado. **Fine-tuning** é fazer um curso pra cozinhar **um prato específico** muito bem: vale se você vai fazer esse prato todo dia; pra variar o cardápio, não ajuda.

## Modelos locais

Modelos **abertos** (com os pesos disponíveis pra baixar) rodam em ferramentas como **Ollama** ou **LM Studio**, que cuidam de baixar, carregar e servir o modelo por uma API local.

```bash
ollama pull llama3.2          # baixa um modelo pequeno (alguns GB)
ollama run llama3.2           # conversa no terminal
curl http://localhost:11434/api/chat -d '{"model":"llama3.2","messages":[{"role":"user","content":"oi"}],"stream":false}'
```

O que pesa: o modelo precisa caber na **memória** (de preferência na da placa de vídeo), e a velocidade depende dela ([[Hierarquia de Memória]]). Por isso se usam versões **quantizadas**: os números dos pesos guardados com menos bits (de 16 pra 4, por exemplo), ocupando bem menos memória com uma perda pequena de qualidade.

| Faz sentido local | Melhor pela API |
|---|---|
| dados que não podem sair da máquina ou da empresa | precisa da melhor qualidade disponível |
| funcionar sem internet | volume pequeno ou irregular |
| volume enorme de tarefas simples, com hardware já pago | não há quem mantenha a infraestrutura |
| experimentar e aprender | tarefas de raciocínio difícil, agentes, código |

Os modelos abertos pequenos são bons em tarefas simples (classificar, resumir, extrair), mas ficam bem atrás dos maiores em raciocínio, código e agentes. Meça nas suas tarefas ([[Evals]]).

## Fine-tuning

Fine-tuning é continuar o treino de um modelo com **centenas ou milhares de exemplos** de entrada e saída, ajustando os pesos pra uma tarefa. Técnicas como **LoRA** ajustam só uma pequena parte, tornando o processo bem mais barato.

O que ele faz bem: ensinar um **formato** ou **estilo** muito consistente, ou especializar um modelo **pequeno** numa tarefa estreita (pra ficar barato e rápido).

O que ele **não** faz bem: ensinar **conhecimento** novo e atualizável. Se as regras da comunidade mudam, um modelo ajustado com as regras antigas continua respondendo com elas, e não cita de onde tirou. Pra conhecimento, use [[RAG]].

A ordem certa pra tentar:
1. **Prompt** melhor, com exemplos ([[Prompt Engineering]]).
2. **RAG**, se faltar conhecimento.
3. **Ferramentas**, se faltar acesso a dados ou ações.
4. **Fine-tuning**, só se os anteriores não bastarem e você tiver dados de qualidade, um eval e um motivo (custo, latência, formato).

> [!warning] Erro comum
> Querer fazer fine-tuning "pra o modelo aprender sobre a nossa empresa". É caro, os dados ficam desatualizados, o modelo continua inventando o que não viu, e um RAG com os documentos resolveria em um dia, com citações. Fine-tuning ajusta **comportamento**; conhecimento vai pelo contexto.

## Resumo

- Restaurante (API), cozinhar em casa (modelo local) ou curso de um prato só (fine-tuning).
- Local: Ollama ou LM Studio; o modelo precisa caber na memória; versões quantizadas ocupam menos.
- Local faz sentido por privacidade, offline ou volume alto de tarefas simples; a API vence em qualidade e praticidade.
- Fine-tuning ensina formato, estilo e tarefas estreitas; não ensina conhecimento atualizável.
- Ordem: prompt, RAG, ferramentas e, só então, fine-tuning, com dados, eval e motivo.

## Pratique

**Onde fazer:** no terminal da sua máquina, se quiser experimentar com o Ollama; o resto, no papel.

### Exercícios

1. Instale o Ollama, baixe um modelo pequeno e peça pra classificar três denúncias de exemplo nas categorias do Duos. Compare com o resultado do modelo da API.
2. Local ou API? (a) um hospital resumindo prontuários que não podem sair da rede interna; (b) o assistente de moderação do Duos; (c) um app que precisa funcionar num avião.
3. Por que um modelo de 16 GB em 16 bits cabe em cerca de 4 GB quando quantizado em 4 bits?
4. A equipe quer que o assistente saiba as regras atualizadas da comunidade. Fine-tuning ou RAG? Por quê?
5. Dê um exemplo em que fine-tuning faria sentido.

> [!success]- Gabarito
> 1. Resposta pessoal; o esperado é o modelo local acertar as óbvias e errar mais nas ambíguas e nas com tentativa de injeção.
> 2. (a) local (os dados não podem sair); (b) API (qualidade, ferramentas, raciocínio); (c) local (sem internet).
> 3. Porque cada peso passa de 16 bits pra 4 bits: um quarto do espaço.
> 4. RAG: as regras mudam, e o RAG usa sempre a versão atual e permite citar a fonte; o fine-tuning congelaria as regras da época do treino.
> 5. Um modelo pequeno, especializado em classificar milhões de mensagens em poucas categorias, com milhares de exemplos rotulados, pra reduzir custo e latência mantendo a qualidade medida num eval.

## Me teste

> [!question]- Quando faz sentido rodar um modelo localmente?
> Quando os dados não podem sair da máquina, quando precisa funcionar offline, ou com volume alto de tarefas simples e hardware disponível.

> [!question]- O que é quantização?
> Guardar os pesos do modelo com menos bits, reduzindo a memória necessária com uma pequena perda de qualidade.

> [!question]- O que o fine-tuning faz bem, e o que não faz?
> Ensina formato, estilo e tarefas estreitas; não é bom pra ensinar conhecimento que muda ou que precisa de fonte.

> [!question]- Por que o [[RAG]] costuma ser melhor que fine-tuning pra conhecimento da empresa?
> Porque usa os documentos atuais, permite atualizar sem treinar de novo e cita as fontes.

> [!question]+ Qual a primeira coisa a tentar quando o modelo não responde no formato que você quer?
> - a) Fine-tuning com milhares de exemplos
> - b) Melhorar o prompt com exemplos do formato, ou usar saídas estruturadas
> - c) Rodar um modelo local
> - d) Trocar de provedor
>
> > [!check]- Resposta
> > **b)** É a solução mais barata e rápida; fine-tuning só depois de esgotar prompt, saídas estruturadas e RAG.

## Conexões

**Antes:** [[Multimodalidade]], [[LLMs]] · **Depois:** [[Lógica Booleana e Conjuntos]] · **Relacionados:** [[RAG]], [[Hierarquia de Memória]], [[Custo e Latência de LLMs]]
