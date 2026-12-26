---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Resolução de Problemas]]"
  - "[[Estimativas]]"
proximo: "[[Ética Profissional]]"
relacionados:
  - "[[Scrum e Kanban]]"
  - "[[Comunicação]]"
  - "[[Débito Técnico]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Gestão de Tempo

> [!abstract] Por que isso importa
> Programar exige concentração profunda, e o dia de trabalho conspira contra ela: mensagens, reuniões, "só uma perguntinha", a tentação de abrir mais uma aba. Além disso, há sempre mais coisas a fazer do que tempo. Saber **priorizar** o que importa, **proteger blocos de foco**, dividir o trabalho em pedaços entregáveis e **pedir ajuda antes de virar atraso** é o que faz a diferença entre entregar com calma e viver apagando incêndio. Vale pro trabalho e vale pros estudos.

**Ao final, você consegue:**
- priorizar tarefas por impacto e urgência;
- organizar o dia com blocos de foco e limitar interrupções;
- dividir o trabalho em entregas pequenas e saber a hora de pedir ajuda.

## As pedras no pote

O gancho: um professor enche um pote com **pedras grandes** e pergunta: "está cheio?". Depois coloca pedrinhas, que escorrem pelos espaços; depois areia; depois água. A lição: se você começar pela areia (mensagens, ajustes pequenos, tarefas fáceis), as pedras grandes (a feature importante, o estudo que vai te dar o emprego) **não cabem mais**. Coloque as pedras grandes primeiro; o resto se encaixa em volta.

## Priorizar

A pergunta-chave: **o que, se feito hoje, mais faz diferença?**

| | Urgente | Não urgente |
|---|---|---|
| **Importante** | faça agora (produção fora do ar, entrega de hoje) | **agende e proteja** (a feature, estudar, refatorar) |
| **Não importante** | resolva rápido ou delegue (muitas mensagens) | corte |

O quadrante que mais se perde é o **importante e não urgente**: nunca grita, então é sempre empurrado. Estudar, escrever testes, pagar [[Débito Técnico]]: se não tiver horário marcado, não acontece.

No trabalho, a prioridade geralmente vem do time (o quadro da sprint, o líder) ([[Scrum e Kanban]]). Quando duas coisas competem e você não sabe qual vem antes, **pergunte**: "tenho A e B pra hoje, e só dá tempo de uma; qual é mais importante?". Não decida sozinho no escuro.

## Blocos de foco

Uma interrupção custa muito mais que o tempo dela: depois de responder uma mensagem, você leva vários minutos pra voltar ao ponto em que estava no código.
- **Blocos de foco** de 60 a 90 minutos, com notificações desligadas, pra tarefas que exigem pensar.
- **Agrupe o raso**: responda mensagens e e-mails em dois ou três momentos do dia, não a cada notificação.
- **Uma tarefa por vez**: "fazer duas coisas ao mesmo tempo" é trocar de contexto o tempo todo.
- A técnica **Pomodoro** (25 minutos focado, 5 de pausa) ajuda a começar quando está difícil.
- Saiba seu horário mais produtivo e guarde ele pro trabalho mais difícil.

## Dividir em entregas pequenas

Tarefas grandes paralisam e escondem o atraso. Quebre até cada parte caber em **meio dia ou menos**, com algo verificável no fim ([[Resolução de Problemas]]):

```text
"fazer as notificações"          →   1. tabela e service de notificações (manhã)
                                     2. notificar no match (tarde)
                                     3. listar e marcar como lida na API (manhã)
                                     4. sininho no front com contador (tarde)
```

Vantagens: você vê o progresso todo dia, o time também, e um atraso aparece no dia 1, não no dia 4. E entregue em incrementos: uma parte funcionando agora vale mais que tudo "quase pronto".

## A hora de pedir ajuda

Uma regra prática pra não sumir num problema:
- **Tente sozinho** um tempo razoável (15 a 30 minutos sem progresso pra dúvidas pontuais; algumas horas pra problemas maiores).
- **Anote o que já tentou**, pra a pergunta já sair pronta ([[Como Fazer Boas Perguntas]]).
- **Passou do tempo, pergunte.**
- **Se o prazo está em risco, avise**, mesmo que ainda esteja tentando ([[Comunicação]]).

> [!warning] Erro comum
> Passar o dia "ocupado" respondendo mensagens, revisando coisas pequenas e ajustando detalhes, e chegar no fim do dia sem ter avançado a tarefa principal. Estar ocupado não é o mesmo que ser produtivo. Comece o dia (ou o período de estudo) pela pedra grande, antes de abrir o chat.

## Resumo

- Pedras grandes primeiro: a tarefa importante antes da areia do dia.
- Importante e não urgente (estudo, testes, refatoração) precisa de horário marcado.
- Blocos de foco sem notificação, mensagens agrupadas, uma tarefa por vez.
- Divida em partes de meio dia, com algo verificável; entregue em incrementos.
- Tempo limite pra tentar sozinho; depois pergunte; prazo em risco, avise.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Classifique na matriz: (a) o site caiu; (b) estudar o próximo tópico do roadmap; (c) responder uma mensagem do grupo sobre o almoço; (d) uma revisão de PR pedida pra hoje; (e) organizar os favoritos do navegador.
2. Quebre em partes de meio dia: "criar a tela de perfil do jogador com edição".
3. Monte um plano de estudo de uma semana com três blocos de foco de 60 minutos, dizendo o que vai em cada um.
4. Você tem duas tarefas pra hoje e só dá tempo de uma. O que fazer?
5. Por que interrupções custam mais que o tempo delas?

> [!success]- Gabarito
> 1. (a) importante e urgente; (b) importante e não urgente; (c) não importante (resolva rápido ou depois); (d) importante e urgente (ou urgente, se for pedido do time); (e) não importante, não urgente: corte.
> 2. Por exemplo: (1) rota GET/PUT do perfil com validação e testes; (2) tela de visualização com os dados; (3) formulário de edição com validação; (4) foto de perfil (upload) e ajustes finais.
> 3. Resposta pessoal: por exemplo, segunda, quarta e sexta, das 8h às 9h, com o tópico definido antes (nota, exercícios, desafio), celular em outro cômodo.
> 4. Perguntar a quem define as prioridades qual é mais importante, em vez de decidir sozinho; e avisar que a outra não vai sair hoje.
> 5. Porque, além do tempo da interrupção, leva-se vários minutos pra recuperar o contexto mental do que se estava fazendo.

## Me teste

> [!question]- Por que as tarefas importantes e não urgentes costumam ser esquecidas?
> Porque nunca pressionam: sem um horário reservado, são sempre empurradas pelas urgentes.

> [!question]- O que é um bloco de foco?
> Um período de 60 a 90 minutos sem notificações nem interrupções, dedicado a uma tarefa que exige concentração.

> [!question]- Por que dividir uma tarefa em partes de meio dia?
> Pra ver o progresso, detectar atrasos cedo, entregar em incrementos e ter algo verificável a cada passo.

> [!question]- Como as [[Estimativas]] ficam mais precisas com tarefas divididas?
> Partes pequenas são mais fáceis de estimar, e o erro de cada uma é menor do que o erro de estimar uma tarefa grande de uma vez.

> [!question]+ Você começa o dia com uma tarefa importante e 15 mensagens não lidas. Qual a melhor ordem?
> - a) Responder todas as mensagens, depois começar a tarefa
> - b) Dar uma olhada rápida por algo realmente urgente, fazer um bloco de foco na tarefa e responder as demais depois
> - c) Ignorar as mensagens o dia inteiro
> - d) Fazer as duas coisas ao mesmo tempo
>
> > [!check]- Resposta
> > **b)** Garante que nada urgente fica parado, mas protege a pedra grande do dia.

## Conexões

**Antes:** [[Resolução de Problemas]], [[Estimativas]] · **Depois:** [[Ética Profissional]] · **Relacionados:** [[Scrum e Kanban]], [[Comunicação]], [[Débito Técnico]]
