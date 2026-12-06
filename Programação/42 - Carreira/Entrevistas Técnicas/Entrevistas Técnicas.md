---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Portfólio e GitHub]]"
  - "[[Como Funciona um Live Coding]]"
proximo: "[[Gestão de Carreira]]"
relacionados:
  - "[[Roteiro de Live Coding]]"
  - "[[Quando Você Trava no Live Coding]]"
  - "[[Entrevista Técnica em Inglês]]"
tags:
  - programacao/carreira
nivel: escrito
revisado:
---

# Entrevistas Técnicas

> [!abstract] Por que isso importa
> Um processo seletivo pra júnior costuma ter várias etapas, e cada uma avalia uma coisa diferente: a triagem quer saber se você se encaixa, a técnica se você sabe o que diz que sabe, o live coding como você pensa, a comportamental como você trabalha com pessoas. Muita gente boa é reprovada por se preparar só pra uma delas, ou por não saber falar dos próprios projetos. Saber o formato de cada etapa e treinar especificamente pra ela muda o resultado.

**Ao final, você consegue:**
- reconhecer as etapas comuns de um processo seletivo e o que cada uma avalia;
- contar a sua história e explicar os seus projetos de forma clara e com profundidade;
- responder perguntas comportamentais com o método STAR e preparar perguntas pra fazer.

## A prova de direção

O gancho: na **prova de direção**, o examinador não quer ver você correr nem fazer manobras de filme. Quer ver se você olha o retrovisor, dá a seta, respeita a faixa, e o que faz quando aparece um imprevisto. Quem passa não é quem dirige mais rápido, é quem mostra **segurança e cuidado**. Na entrevista técnica de júnior é parecido: ninguém espera que você saiba tudo; esperam ver **como você pensa**, como reage ao que não sabe, e se dá pra confiar no seu trabalho.

## As etapas e o que cada uma quer

| Etapa | O que avaliam | Como se preparar |
|---|---|---|
| **triagem** (RH, 20-30 min) | interesse, comunicação, expectativas, encaixe | saber contar sua história em 2 minutos; conhecer a empresa |
| **teste técnico para casa** | organização, boas práticas, capricho | README, testes, commits legíveis, entregar no prazo |
| **entrevista técnica** | fundamentos e profundidade no que você diz saber | revisar os fundamentos; saber explicar cada linha dos seus projetos |
| **live coding** | raciocínio, comunicação, lidar com o travamento | treinar em voz alta com tempo ([[Roteiro de Live Coding]]) |
| **comportamental** | trabalho em equipe, erros, aprendizado | histórias preparadas no formato STAR |
| **conversa com o time ou líder** | encaixe com o time, curiosidade | perguntas boas sobre o trabalho |

## Contando a sua história

"Fale um pouco sobre você" aparece em quase toda entrevista. Prepare uma versão de **1 a 2 minutos**, nesta ordem:
1. **Quem você é agora**: "sou desenvolvedor em formação, focado em back-end com TypeScript."
2. **Como chegou aqui**: o essencial da trajetória, em duas frases.
3. **O que construiu**: o projeto principal, com um resultado concreto.
4. **Por que essa vaga**: o que te atrai nela, especificamente.

## Falando dos projetos

É onde um júnior mais se destaca, ou mais se complica. Espere perguntas como:
- "Por que escolheu Redis pra sessão, e não JWT?"
- "O que você faria diferente se começasse de novo?"
- "Qual foi o bug mais difícil, e como você achou?"
- "Como isso funcionaria com 100 vezes mais usuários?"

Prepare respostas com **decisão + motivo + alternativa considerada**. "Usei Redis porque precisava revogar sessões ao banir alguém; com JWT eu teria que manter uma lista de bloqueio, o que anula a vantagem de não guardar estado." Isso mostra que você entende, não só que seguiu um tutorial. E se usou IA pra construir, saiba explicar **tudo** mesmo assim: é exatamente o que vão testar.

## Perguntas comportamentais: o método STAR

"Conte de uma vez em que você errou", "de um conflito", "de algo que aprendeu sozinho". Responda com uma **história real**, estruturada:

```text
S (situação):  No Duos, as mensagens às vezes chegavam duplicadas no chat.
T (tarefa):    Eu precisava descobrir a causa antes de mostrar o projeto numa entrevista.
A (ação):      Reproduzi com dois navegadores, vi que o front reconectava o WebSocket sem fechar o
               anterior, escrevi um teste que reproduzia e corrigi fechando a conexão antiga.
R (resultado): As duplicadas sumiram, e passei a sempre escrever o teste que reproduz antes de corrigir.
```

Prepare de 4 a 6 histórias (um erro, um desafio técnico, aprender algo rápido, uma discordância, um trabalho em grupo) que possam ser adaptadas a várias perguntas. No resultado, inclua **o que aprendeu**.

## Quando não souber

Vai acontecer, e como você reage conta muito:
- **Não invente.** "Não sei" seguido de como você **descobriria** ("procuraria na documentação do Postgres sobre níveis de isolamento") é uma boa resposta.
- **Raciocine em voz alta** a partir do que sabe: "não trabalhei com Kafka, mas imagino que funcione como as filas que usei com BullMQ, então..."
- **Peça esclarecimento** se a pergunta for ambígua ([[Quando Você Trava no Live Coding]]).

## Suas perguntas

No fim, "você tem alguma pergunta?" não é formalidade. Boas perguntas mostram interesse e ajudam você a decidir:
- "Como é o dia a dia de um júnior no time? Quem acompanha o meu desenvolvimento?"
- "Como funcionam as revisões de código e os deploys?"
- "Qual o maior desafio técnico do time hoje?"
- "O que diferencia alguém que vai muito bem nos primeiros seis meses?"

> [!warning] Erro comum
> Colocar no currículo dez tecnologias que você só viu num tutorial. O entrevistador escolhe uma delas e aprofunda, e "só usei uma vez" na terceira pergunta derruba a confiança no resto. Liste o que você sabe explicar; o resto vai como "estudando" ou não vai.

## Resumo

- A prova de direção: mostram como você pensa e se dá pra confiar, não se você sabe tudo.
- Cada etapa avalia algo diferente; prepare-se pra cada uma.
- História pessoal em 1 a 2 minutos; nos projetos, decisão + motivo + alternativa considerada.
- Comportamentais com STAR, de 4 a 6 histórias reais prontas, incluindo o que aprendeu.
- Não invente; raciocine a partir do que sabe; faça boas perguntas no fim.

## Pratique

**Onde fazer:** num arquivo `entrevista.md` em `~/lab/carreira`, e em voz alta, gravando.

**Desafio (60 min).** Monte o seu kit de entrevista: a sua história em 2 minutos, respostas a cinco perguntas sobre o Duos (as quatro da nota e mais uma), três histórias no formato STAR e quatro perguntas pra fazer à empresa. Depois grave você respondendo "fale sobre você" e "por que escolheu Redis pra sessão?" sem ler, e assista.

> [!todo] Pronto quando
> - a história pessoal cabe em 2 minutos falando, com as quatro partes;
> - cada resposta sobre o Duos tem a decisão, o motivo e uma alternativa considerada;
> - as três histórias STAR são reais e terminam com o que você aprendeu;
> - você assistiu à gravação e anotou dois pontos a melhorar (vícios de linguagem, respostas longas demais, falta de exemplo).

> [!tip]- Dica
> Peça a um amigo pra fazer as perguntas sem você saber a ordem, e pra interromper com "por quê?" depois de cada resposta. O segundo "por quê" é onde a preparação de verdade aparece.

> [!success]- Solução
> Uma história pessoal no formato:
> ```text
> Sou desenvolvedor em formação, focado em back-end com TypeScript e Node. Comecei estudando
> por conta própria há um ano e meio, seguindo um roadmap que eu mesmo montei. Meu principal
> projeto é o Duos, uma plataforma pra encontrar parceiros de jogo, com matchmaking, chat em tempo
> real e moderação com IA, que está no ar e tem testes e CI. Me interessei pela vaga porque vocês
> trabalham com tempo real e eu quero me aprofundar nisso num time que revisa código com cuidado.
> ```
> O erro mais comum é a história de 10 minutos, desde a infância, sem chegar no que você construiu.

## Me teste

> [!question]- O que cada etapa do processo seletivo costuma avaliar?
> Triagem: encaixe e comunicação; teste para casa: organização e capricho; técnica: fundamentos e profundidade; live coding: raciocínio e comunicação; comportamental: trabalho em equipe e aprendizado.

> [!question]- Como responder bem a perguntas sobre os seus projetos?
> Com a decisão tomada, o motivo e a alternativa que foi considerada, mostrando que você entende o porquê.

> [!question]- O que significa cada letra do método STAR?
> Situação, Tarefa, Ação e Resultado.

> [!question]- Como o [[Roteiro de Live Coding]] se encaixa na preparação?
> Dá uma sequência pra seguir no live coding (entender, exemplos, plano, código, testes), que mostra o raciocínio de forma organizada.

> [!question]+ O entrevistador pergunta sobre uma tecnologia que você nunca usou. Qual a melhor resposta?
> - a) Inventar uma resposta que pareça certa
> - b) Dizer que não usou, relacionar com algo parecido que você conhece e explicar como aprenderia
> - c) Mudar de assunto
> - d) Só dizer "não sei" e esperar a próxima pergunta
>
> > [!check]- Resposta
> > **b)** É honesta e ainda mostra raciocínio e capacidade de aprender. Inventar (a) é descoberto na próxima pergunta.

## Conexões

**Antes:** [[Portfólio e GitHub]], [[Como Funciona um Live Coding]] · **Depois:** [[Gestão de Carreira]] · **Relacionados:** [[Roteiro de Live Coding]], [[Quando Você Trava no Live Coding]], [[Entrevista Técnica em Inglês]]
