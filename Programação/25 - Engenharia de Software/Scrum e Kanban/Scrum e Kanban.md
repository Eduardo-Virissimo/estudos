---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Requisitos e User Stories]]"
proximo: "[[Estimativas]]"
relacionados:
  - "[[Inglês em Reuniões e Daily]]"
  - "[[Comunicação]]"
  - "[[Gestão de Tempo]]"
tags:
  - programacao/engenharia
nivel: escrito
revisado:
---

# Scrum e Kanban

> [!abstract] Por que isso importa
> No primeiro dia de emprego, alguém vai te chamar pra "daily", te mostrar "o board" e falar da "sprint". Quase todo time de software se organiza com Scrum, Kanban ou uma mistura dos dois. Você não precisa de certificação: precisa entender o que cada cerimônia é pra fazer, como mover um card e como dar um bom status em um minuto.

**Ao final, você consegue:**
- explicar sprint, backlog e as cerimônias do Scrum;
- usar um quadro Kanban com limite de trabalho em andamento;
- participar bem de uma daily e de uma retrospectiva.

## Duas cozinhas

O gancho: imagine duas cozinhas de restaurante.
- **Scrum** é a cozinha que trabalha por **turnos planejados**: antes de cada turno (a sprint, de 1 a 4 semanas), a equipe escolhe quais pratos vai preparar, e no fim mostra o que ficou pronto e conversa sobre como melhorar.
- **Kanban** é a cozinha de **fluxo contínuo**: os pedidos entram num quadro, cada um anda pelas colunas (preparo, forno, pronto), e a regra é não começar pedidos demais ao mesmo tempo.

## Scrum

Os papéis:
- **Product Owner (PO)**: decide **o que** é mais importante e cuida do backlog.
- **Scrum Master**: facilita, remove impedimentos, cuida do processo.
- **Time de desenvolvimento**: decide **como** fazer, e faz.

Os artefatos: o **backlog do produto** (todas as histórias, em ordem de prioridade) e o **backlog da sprint** (o que o time se compromete a fazer nesta sprint).

As cerimônias:

| Cerimônia | Quando | Pra quê |
|---|---|---|
| **Planning** | início da sprint | escolher e entender o que entra na sprint |
| **Daily** | todo dia, 15 min | sincronizar e destravar impedimentos |
| **Review** | fim da sprint | mostrar o que ficou pronto pra quem pediu |
| **Retrospectiva** | fim da sprint | discutir **como** o time trabalha e o que mudar |

A daily não é relatório pro chefe: é pro **time** se ajudar. Um bom status, em menos de um minuto:

```text
Ontem: terminei o filtro por horário, o PR está em revisão.
Hoje: vou começar o bloqueio de jogadores.
Impedimento: preciso de alguém do front pra decidir onde fica o botão de bloquear.
```

> [!warning] Erro comum
> Esconder um impedimento na daily ("tá indo") por vergonha de estar travado há dois dias. A daily existe exatamente pra isso; um júnior travado em silêncio custa muito mais ao time do que um que pede ajuda cedo ([[Como Fazer Boas Perguntas]]).

## Kanban

Um quadro com colunas que representam o fluxo:

```text
| A fazer | Em andamento (máx 3) | Em revisão (máx 2) | Pronto |
|  card   |  card  card          |  card               | card   |
|  card   |                      |                     | card   |
```

A regra que faz o Kanban funcionar é o **limite de trabalho em andamento** (*WIP limit*). Com o limite cheio, ninguém puxa um card novo: vai ajudar a terminar o que já está andando (revisar um PR, destravar um colega). **Terminar vale mais que começar.**

A métrica principal é o **lead time**: quanto tempo um card leva de "a fazer" a "pronto". Menos trabalho em paralelo = cards terminando mais rápido.

## Na prática

A maioria dos times usa uma mistura: sprints de duas semanas, um quadro com colunas e limites, daily e retrospectiva. O nome importa menos que os princípios:
- trabalho visível num quadro;
- prioridade clara (alguém decide o que vem primeiro);
- pedaços pequenos ([[Requisitos e User Stories]]);
- parar regularmente pra melhorar o próprio processo.

Você pode usar isso sozinho: um quadro do GitHub Projects pro Duos, com limite de 2 cards em andamento, já muda a forma como você termina os projetos pessoais.

## Resumo

- Scrum é a cozinha por turnos planejados; Kanban, a de fluxo contínuo.
- Scrum: PO (o quê), Scrum Master (processo), time (como); planning, daily, review e retrospectiva.
- Daily em um minuto: o que fiz, o que vou fazer, o que me trava. Impedimento se fala cedo.
- Kanban: colunas do fluxo e limite de trabalho em andamento. Terminar vale mais que começar.
- Os times misturam os dois; o que importa são os princípios.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código. Pra levar pra prática, crie um quadro no GitHub Projects do `duos`.

### Exercícios

1. Qual cerimônia? (a) o time conversa sobre por que os PRs demoram tanto pra ser revisados; (b) o time mostra o filtro de horário funcionando pro PO; (c) o time decide quais histórias entram nas próximas duas semanas; (d) uma dev conta que está travada esperando acesso ao banco.
2. Escreva o seu status de daily pra este cenário: ontem você corrigiu um bug no login; hoje vai escrever os testes; você não sabe se a regra de senha mínima mudou.
3. Num quadro com limite de 3 em andamento e 3 cards lá, você terminou o seu. O que fazer: puxar um card novo de "a fazer" ou outra coisa?
4. Qual a diferença entre o backlog do produto e o backlog da sprint?
5. Por que uma retrospectiva que sempre termina com "está tudo bem" é um mau sinal?

> [!success]- Gabarito
> 1. (a) retrospectiva; (b) review; (c) planning; (d) daily.
> 2. "Ontem corrigi o bug do login, o PR está aberto. Hoje vou escrever os testes dele. Dúvida: a senha mínima continua 8 caracteres? Preciso disso pros testes."
> 3. Com o seu card terminado, sobram 2 em andamento, então dá pra puxar um novo. Mas, se houver PRs parados em revisão ou algum colega travado, ajudar a terminar o que já está em andamento vem antes.
> 4. O do produto é tudo que o produto pode vir a ter, priorizado; o da sprint é o pedaço que o time se comprometeu a fazer nesta sprint.
> 5. Porque todo processo tem algo a melhorar; "tudo bem" sempre costuma indicar que as pessoas não se sentem à vontade pra falar dos problemas.

## Me teste

> [!question]- Quais são as cerimônias do Scrum e o objetivo de cada uma?
> Planning (escolher o trabalho da sprint), daily (sincronizar e destravar), review (mostrar o que ficou pronto) e retrospectiva (melhorar o jeito de trabalhar).

> [!question]- O que é o limite de trabalho em andamento no Kanban, e por que ele ajuda?
> Um número máximo de cards por coluna; ele força o time a terminar antes de começar coisas novas, reduzindo o tempo de cada card até ficar pronto.

> [!question]- O que se fala numa daily?
> O que fez desde a última, o que vai fazer agora e o que está travando o trabalho.

> [!question]- Por que as histórias pequenas, de [[Requisitos e User Stories]], funcionam melhor numa sprint?
> Porque cabem com folga na sprint, terminam e são revisadas mais rápido, e deixam o progresso visível; histórias grandes atravessam sprints e escondem atrasos.

> [!question]+ Você está travado há um dia e meio numa tarefa. Qual a melhor atitude?
> - a) Continuar tentando sozinho até resolver, pra não parecer fraco
> - b) Falar na daily (ou antes) o que está travando e pedir ajuda
> - c) Mudar de tarefa sem avisar
> - d) Esperar a retrospectiva pra comentar
>
> > [!check]- Resposta
> > **b)** Impedimento se fala cedo; destravar colegas é uma das funções da daily. Esperar (a, d) ou trocar em silêncio (c) atrasa o time inteiro.

## Conexões

**Antes:** [[Requisitos e User Stories]] · **Depois:** [[Estimativas]] · **Relacionados:** [[Inglês em Reuniões e Daily]], [[Comunicação]], [[Gestão de Tempo]]
