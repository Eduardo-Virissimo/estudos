---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Segurança com Agentes]]"
  - "[[LLMs]]"
proximo: "[[Customizando Agentes (Skills, Hooks e Subagentes)]]"
relacionados:
  - "[[Custo e Latência de LLMs]]"
  - "[[Context Engineering]]"
  - "[[Cache]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Escolha de Modelos e Custo

> [!abstract] Por que isso importa
> As ferramentas de IA oferecem vários modelos (grandes e caros, pequenos e rápidos) e cobram por uso, por assinatura com cotas, ou pelos dois. Usar sempre o maior modelo pra tudo gasta cota à toa; usar sempre o menor faz você perder tempo com respostas piores nas tarefas difíceis. Saber escolher, e entender o que gasta tokens, faz a sua cota (ou o orçamento do time) durar e as respostas melhorarem. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- escolher entre modelos maiores e menores conforme a tarefa;
- explicar o que consome tokens numa sessão de trabalho com IA;
- usar hábitos que reduzem custo sem perder qualidade.

## O especialista e o clínico geral

O gancho: pra uma gripe, você vai no clínico geral: rápido, barato e resolve. Pra uma cirurgia no coração, você quer o cardiologista mais experiente, mesmo caro e com fila. Mandar todo resfriado pro cirurgião é desperdício; mandar a cirurgia pro posto de saúde é perigoso. Modelos de IA são assim: há os **grandes** (melhores em raciocínio difícil, mais caros e às vezes mais lentos) e os **pequenos** (rápidos e baratos, ótimos em tarefas simples).

## Qual modelo pra quê

| Tarefa | Modelo |
|---|---|
| planejar uma feature, investigar um bug difícil, decisão de arquitetura, código com muitas partes | o maior disponível, com mais "esforço" de raciocínio |
| implementar um plano já claro, escrever testes a partir de critérios | intermediário ou grande |
| renomear, formatar, gerar mensagem de commit, perguntas rápidas, classificar e resumir textos | pequeno |

Muitas ferramentas também deixam ajustar o **esforço** (quanto o modelo "pensa" antes de responder): mais esforço em problemas difíceis, menos em tarefas simples. Às vezes, o modelo maior com esforço baixo é melhor e mais barato que um menor com esforço alto: **teste** nas suas tarefas reais em vez de supor.

## O que gasta tokens

Lembrando de [[LLMs]]: o custo é por token de **entrada** (tudo que o modelo lê) e de **saída** (o que ele escreve, incluindo o raciocínio). Numa sessão com agente, a entrada domina, porque a cada passo o modelo relê:
- as instruções e o arquivo do repositório;
- o histórico inteiro da conversa;
- todo arquivo lido e toda saída de comando acumulada.

Uma conversa de 2 horas, com dezenas de arquivos lidos e logs enormes, fica cara a cada nova mensagem. Por isso as boas práticas de contexto ([[Context Engineering]]) são também práticas de **economia**.

As ferramentas usam **cache de prompt**: o começo da conversa, que não muda, é guardado e relido bem mais barato ([[Cache]]). Isso funciona melhor quando a conversa só cresce no final; trocar de modelo no meio da conversa ou editar o começo invalida esse cache.

## Hábitos que economizam

- **Uma tarefa por conversa**; comece outra ao trocar de assunto.
- **Planeje com o modelo forte, execute partes simples com um mais leve**, se a ferramenta permitir.
- **Filtre saídas**: rode só os testes relevantes; não deixe o agente ler um log de 10 mil linhas inteiro.
- **Aponte arquivos** em vez de deixá-lo explorar o projeto todo atrás do que você já sabe onde está.
- **Interrompa cedo** quando ele sair do rumo; cada passo errado também custa.
- **Acompanhe o uso**: as ferramentas mostram o consumo da sessão e da cota; olhe de vez em quando pra calibrar.

> [!warning] Erro comum
> Escolher o modelo mais barato pra "economizar" numa tarefa difícil, e gastar cinco vezes mais em tentativas, correções e no seu tempo. Custo bom é **por tarefa concluída**, não por pergunta. Pra o que é difícil, o modelo forte costuma sair mais barato no fim.

## Resumo

- Clínico geral × especialista: modelo pequeno pra tarefas simples, grande pra raciocínio difícil.
- O esforço de raciocínio também se ajusta; teste nas suas tarefas em vez de supor.
- Numa sessão com agente, a entrada domina: o histórico, os arquivos e as saídas são relidos a cada passo.
- O cache de prompt barateia o começo estável da conversa; trocar de modelo no meio o invalida.
- Economize com tarefas por conversa, saídas filtradas, arquivos apontados e interrupção cedo; meça por tarefa concluída.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Modelo grande ou pequeno? (a) gerar 50 mensagens de commit; (b) descobrir por que o WebSocket desconecta aleatoriamente em produção; (c) traduzir os textos da interface pra inglês; (d) desenhar o modelo de dados de um sistema novo.
2. Por que uma conversa longa com agente fica mais cara a cada mensagem, mesmo que a mensagem nova seja curta?
3. Cite três hábitos que diminuem o consumo de tokens sem piorar o resultado.
4. Por que "custo por tarefa concluída" é uma medida melhor que "custo por pergunta"?
5. O que invalida o cache de prompt numa conversa?

> [!success]- Gabarito
> 1. (a) pequeno; (b) grande; (c) pequeno ou intermediário; (d) grande.
> 2. Porque a cada passo o modelo relê o contexto inteiro: instruções, histórico, arquivos e saídas acumuladas; a entrada cresce com a conversa.
> 3. Uma tarefa por conversa, filtrar saídas de comandos e apontar os arquivos certos (também: interromper cedo e planejar antes).
> 4. Porque um modelo barato que precisa de várias tentativas e correções pode custar mais no total, além do seu tempo.
> 5. Mudar o começo da conversa (as instruções ou o histórico) ou trocar de modelo; o cache depende de o início continuar idêntico.

## Me teste

> [!question]- Quando vale usar o modelo maior?
> Em tarefas de raciocínio difícil: planejar, investigar bugs complexos, decisões de arquitetura, código com muitas partes interligadas.

> [!question]- O que mais consome tokens numa sessão com agente?
> A entrada relida a cada passo: o histórico da conversa, os arquivos lidos e as saídas de comandos acumuladas.

> [!question]- O que é o cache de prompt?
> O reaproveitamento, a custo menor, do começo da conversa que não mudou entre uma chamada e outra.

> [!question]- Como as práticas de [[Context Engineering]] se ligam ao custo?
> Menos contexto irrelevante significa menos tokens relidos a cada passo; o mesmo cuidado melhora a qualidade e reduz o gasto.

> [!question]+ Qual destas é a melhor forma de economizar sem perder qualidade?
> - a) Usar sempre o menor modelo
> - b) Começar uma conversa nova por tarefa e apontar os arquivos relevantes
> - c) Nunca usar IA pra tarefas difíceis
> - d) Escrever os pedidos sem contexto pra gastar menos
>
> > [!check]- Resposta
> > **b)** Reduz o contexto relido sem tirar informação útil. O menor modelo sempre (a) e pedidos sem contexto (d) costumam sair mais caros em retrabalho.

## Conexões

**Antes:** [[Segurança com Agentes]], [[LLMs]] · **Depois:** [[Customizando Agentes (Skills, Hooks e Subagentes)]] · **Relacionados:** [[Custo e Latência de LLMs]], [[Context Engineering]], [[Cache]]
