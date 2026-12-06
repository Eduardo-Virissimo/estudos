---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Custo e Latência de LLMs]]"
  - "[[Agentes de IA]]"
proximo: "[[Multimodalidade]]"
relacionados:
  - "[[Customizando Agentes (Skills, Hooks e Subagentes)]]"
  - "[[Agentes em Paralelo e Git Worktrees]]"
  - "[[Concorrência e Paralelismo]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Sistemas Multiagente

> [!abstract] Por que isso importa
> Quando uma tarefa é grande demais pra um agente só (muita coisa pra ler, partes independentes, ou a necessidade de uma segunda opinião), dá pra dividir entre vários: um **orquestrador** quebra o trabalho e distribui pra **subagentes**, cada um com o seu contexto, e depois junta os resultados. Funciona muito bem em pesquisa, revisão e tarefas paralelizáveis. Mas cada agente a mais multiplica o custo e os pontos de falha; é a última opção da escada, não a primeira. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- descrever o padrão orquestrador e subagentes;
- reconhecer quando dividir entre agentes compensa;
- evitar os problemas típicos: custo multiplicado, contexto perdido entre agentes e trabalho duplicado.

## A redação do jornal

O gancho: numa redação, o **editor-chefe** não escreve o jornal inteiro. Ele decide as pautas e manda: "você cobre a política, você o esporte, você entrevista o técnico". Cada repórter trabalha **sozinho** na sua pauta, com as suas fontes, e entrega um texto. O editor junta, corta o que se repete e fecha a edição. Se o editor der uma pauta vaga ("escreve alguma coisa sobre futebol"), dois repórteres cobrem o mesmo jogo e ninguém cobre a final.

## O padrão orquestrador e subagentes

```text
                ORQUESTRADOR
      (entende o objetivo, divide, junta)
        │            │             │
        ▼            ▼             ▼
   subagente A   subagente B   subagente C     ← cada um com contexto próprio, em paralelo
   (denúncias)   (mensagens)   (matches)
        │            │             │
        └────── resumos curtos ────┘
                     ▼
               ORQUESTRADOR → resposta final
```

O que faz funcionar:
- **Contexto isolado**: cada subagente lê muito (centenas de mensagens) e devolve pouco (um resumo). O orquestrador não afoga o próprio contexto ([[Customizando Agentes (Skills, Hooks e Subagentes)]]).
- **Paralelismo**: partes independentes rodam ao mesmo tempo, encurtando o tempo total.
- **Pautas claras**: cada subagente recebe objetivo, limites, formato da resposta e o que **não** fazer. Ele não viu a conversa do orquestrador; tudo que precisa saber tem que estar na tarefa.
- **Papéis diferentes**: um agente que gera e outro que critica pegam erros que um só não pegaria.

Uma forma simples, sem framework: o orquestrador tem uma ferramenta `delegar(tarefa)` que, no seu código, chama outro loop de agente com o próprio prompt e devolve o texto final.

## Quando compensa (e quando não)

| Compensa | Não compensa |
|---|---|
| pesquisa ampla, com várias frentes independentes | tarefas sequenciais, em que cada passo depende do anterior |
| ler muito material pra devolver pouco | tarefas pequenas, que um agente resolve rápido |
| revisão por um "olhar de fora" | quando as partes precisam editar o mesmo arquivo ou estado |
| tempo total importa mais que custo | quando custo importa mais |

Os custos: vários agentes usam **várias vezes** os tokens de um só (cada um se situa do zero); a coordenação adiciona falhas (um subagente entende errado e o orquestrador confia); e é bem mais difícil de depurar. Por isso: registre o que cada subagente recebeu e devolveu, e avalie o sistema inteiro com [[Evals]].

> [!warning] Erro comum
> Montar uma "equipe" de agentes com papéis de empresa (gerente, analista, programador, testador) conversando entre si, pra uma tarefa que um agente com boas ferramentas faria sozinho. Fica dez vezes mais caro, mais lento, e os agentes passam mais tempo trocando mensagens do que trabalhando. Divida só quando houver um motivo concreto: contexto demais, paralelismo real ou necessidade de revisão independente.

## Resumo

- Redação de jornal: o orquestrador divide as pautas, os subagentes trabalham isolados, o orquestrador junta.
- Vantagens: contexto isolado (lê muito, devolve pouco), paralelismo e papéis independentes.
- Cada subagente precisa de uma tarefa completa e clara; ele não viu a conversa do orquestrador.
- Compensa em pesquisa ampla, leitura em massa e revisão; não em tarefas sequenciais ou pequenas.
- Custa várias vezes mais e é mais difícil de depurar: registre tudo e avalie o sistema inteiro.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Um agente ou vários? (a) responder dúvidas de jogadores; (b) gerar um relatório mensal da moderação, analisando denúncias, bloqueios e mensagens de 5 jogos diferentes; (c) corrigir um bug numa função.
2. Escreva a tarefa que o orquestrador mandaria pro subagente que analisa as denúncias de um jogador.
3. Por que um subagente pode fazer um trabalho ruim mesmo sendo um bom modelo?
4. Cite dois custos de usar vários agentes em vez de um.
5. Como o paralelismo entre agentes se parece com o de [[Concorrência e Paralelismo]]?

> [!success]- Gabarito
> 1. (a) um; (b) vários (um por jogo ou por fonte, em paralelo, e o orquestrador junta); (c) um.
> 2. Algo como: "Analise as denúncias recebidas pelo jogador Mid_or_Feed nos últimos 90 dias usando a ferramenta buscar_denuncias_do_jogador. Devolva em até 8 linhas: total por categoria, padrões repetidos, e se há indício de denúncias combinadas por outros jogadores. Não proponha punições."
> 3. Porque recebe só a tarefa, sem o contexto da conversa do orquestrador; se a tarefa for vaga ou incompleta, ele resolve outra coisa.
> 4. Mais tokens (cada agente se situa do zero) e mais pontos de falha e dificuldade de depurar (também: mais latência de coordenação).
> 5. As partes rodam ao mesmo tempo e precisam ser independentes; quando compartilham estado (os mesmos arquivos), surgem conflitos.

## Me teste

> [!question]- Como funciona o padrão orquestrador e subagentes?
> O orquestrador divide o objetivo em tarefas, distribui pra subagentes com contexto próprio (muitas vezes em paralelo) e junta os resultados.

> [!question]- Qual a principal vantagem do contexto isolado dos subagentes?
> Eles podem ler muito material e devolver só um resumo, sem encher o contexto do orquestrador.

> [!question]- Quando não vale dividir entre vários agentes?
> Em tarefas sequenciais, pequenas, ou que exigem editar o mesmo estado, e quando o custo importa mais que o tempo.

> [!question]- Que relação há entre um subagente e o loop de [[Agentes de IA]]?
> Cada subagente é um agente comum (o mesmo loop com ferramentas), chamado pelo orquestrador como se fosse uma ferramenta.

> [!question]+ Qual o maior risco de um orquestrador que manda tarefas vagas aos subagentes?
> - a) Eles ficam mais rápidos
> - b) Trabalho duplicado, lacunas e resultados que não respondem ao objetivo
> - c) O custo cai
> - d) Nenhum risco
>
> > [!check]- Resposta
> > **b)** Como os subagentes não veem o contexto do orquestrador, uma tarefa vaga leva cada um a interpretar do seu jeito.

## Conexões

**Antes:** [[Custo e Latência de LLMs]], [[Agentes de IA]] · **Depois:** [[Multimodalidade]] · **Relacionados:** [[Customizando Agentes (Skills, Hooks e Subagentes)]], [[Agentes em Paralelo e Git Worktrees]], [[Concorrência e Paralelismo]]
