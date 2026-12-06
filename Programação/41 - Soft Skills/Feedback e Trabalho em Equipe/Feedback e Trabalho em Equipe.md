---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Code Review]]"
  - "[[Comunicação]]"
proximo: "[[Resolução de Problemas]]"
relacionados:
  - "[[Scrum e Kanban]]"
  - "[[Gestão de Carreira]]"
  - "[[Ética Profissional]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Feedback e Trabalho em Equipe

> [!abstract] Por que isso importa
> Software é feito por times. Você vai trabalhar com gente que pensa diferente, que comete erros (como você), e com quem vai discordar. Saber **dar e receber feedback**, colaborar e lidar com conflitos de forma madura é o que faz alguém ser lembrado como "ótimo de trabalhar junto", e isso pesa em promoções, indicações e na sua própria tranquilidade. Feedback também é o atalho de crescimento de um júnior: quem pede e usa evolui muito mais rápido.

**Ao final, você consegue:**
- dar feedback com o modelo situação, comportamento e impacto;
- pedir e receber feedback de forma produtiva;
- colaborar e discordar sem transformar diferenças técnicas em conflitos pessoais.

## O técnico e o treino

O gancho: um atleta que só ouve "tá bom" nunca melhora. O **técnico** que diz "no segundo tempo, você parou de voltar pra marcação, e o gol saiu pelo seu lado" dá algo concreto pra treinar. E o atleta bom **pede** esse olhar, porque sabe que não enxerga o próprio jogo de fora. Feedback é isso: alguém de fora mostrando o que você não vê, de um jeito que dá pra usar.

## Dando feedback: situação, comportamento, impacto

Um modelo simples (chamado SCI) evita o vago e o pessoal:

```text
Situação:      "Na entrega de sexta,"
Comportamento: "o PR foi aberto às 17h e pediu aprovação urgente,"
Impacto:       "e eu não consegui revisar direito; o bug do filtro passou."
Próximo passo: "Dá pra abrirmos os PRs até quarta, quando a entrega for sexta?"
```

- Fale do **comportamento observável**, não de traços de personalidade ("você é desorganizado").
- Seja **específico** e **próximo** do fato: uma semana depois, ninguém lembra.
- Em particular pra correções; em público pra elogios.
- **Elogio também é feedback**, e também precisa ser específico: "a descrição do seu PR, com o passo a passo pra testar, me poupou meia hora" ensina mais que "bom trabalho".

## Recebendo e pedindo feedback

Receber:
- **Escute até o fim** sem se defender; pergunte o que não entendeu ("pode me dar um exemplo?").
- **Agradeça**: dar feedback é desconfortável, e a pessoa fez isso pra te ajudar.
- **Separe o tom do conteúdo**: mesmo um feedback mal dado pode ter algo útil.
- Você não precisa concordar com tudo, mas **considere com seriedade** antes de descartar.

Pedir (o hábito que mais acelera um júnior):
- Pergunta genérica recebe resposta genérica. Em vez de "algum feedback?", pergunte "o que eu poderia ter feito diferente na estimativa dessa tarefa?" ou "minhas descrições de PR estão claras?".
- Peça com frequência, em coisas pequenas, e **mostre que usou**: é isso que faz as pessoas continuarem te dando.

## Colaborando no time

- **Cumpra o que combinou**, ou avise cedo que não vai dar ([[Comunicação]]). Confiança é o acúmulo disso.
- **Compartilhe o que aprende**: um link no canal, uma explicação curta, um README melhorado.
- **Ajude quando puder**, e aceite ajuda sem constrangimento.
- **Dê crédito**: "a ideia do índice parcial foi da Ana".
- **Pareie**: programar em dupla com alguém mais experiente é uma das formas mais rápidas de aprender.

## Discordando sem brigar

Discordar é saudável e necessário; o problema é como.
- **Ataque o problema, não a pessoa**: "essa abordagem pode ter problema com concorrência" e não "sua ideia não faz sentido".
- **Entenda antes de rebater**: repita o argumento do outro com as suas palavras.
- **Traga dados**: um teste, uma medição, um link da documentação valem mais que opiniões.
- **"Discorde e se comprometa"**: depois que o time decidiu, mesmo que não do seu jeito, execute bem e sem sabotar. Se você estava certo, os fatos vão mostrar, e a conversa volta com dados.
- **Escale com respeito** quando não houver acordo e for importante: leve a quem decide, com os argumentos dos dois lados.

> [!warning] Erro comum
> Ouvir um feedback, dizer "ok, entendi" e não mudar nada, ou se justificar a cada ponto ("mas é que..."). Na primeira vez a pessoa explica; na terceira, para de dar feedback, e você perde a melhor fonte de crescimento. Agradeça, pense, e mostre na prática o que mudou.

## Resumo

- O técnico e o treino: feedback é o olhar de fora, concreto, que dá pra usar.
- Dar: situação, comportamento, impacto e próximo passo; específico, próximo do fato, elogios também.
- Receber: escutar sem se defender, agradecer, separar tom de conteúdo; pedir com perguntas específicas.
- Colaborar: cumprir o combinado, compartilhar, ajudar, dar crédito, parear.
- Discordar do problema, não da pessoa, com dados; depois da decisão, comprometa-se.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Reescreva com situação, comportamento e impacto: "você sempre atrasa as coisas".
2. Transforme em elogio específico: "mandou bem no PR".
3. Escreva duas perguntas específicas pra pedir feedback ao seu líder depois da sua primeira entrega.
4. Numa discussão, um colega diz: "usar Redis pra sessão é exagero". Você discorda. Escreva uma resposta que discorda do problema, não da pessoa.
5. O time decidiu usar uma biblioteca que você achava pior. O que significa "discordar e se comprometer" nesse caso?

> [!success]- Gabarito
> 1. "Nas duas últimas sprints (situação), as tarefas de front foram entregues depois do prazo sem aviso antes (comportamento), e o time de QA ficou sem tempo de testar (impacto). Dá pra avisar assim que perceber o risco?"
> 2. "Seu PR das denúncias tinha um passo a passo de teste e um teste pro caso repetido; revisei em 10 minutos e não precisei perguntar nada."
> 3. "O que eu poderia ter feito diferente pra entregar sem precisar das correções da revisão?" e "Minhas mensagens de status na daily estão claras o suficiente?"
> 4. "Entendo a preocupação com complexidade. O motivo pra eu sugerir Redis é que com dois servidores a sessão em memória não funciona; podemos medir quantos servidores vamos precisar e decidir com isso?"
> 5. Usar a biblioteca escolhida da melhor forma possível, sem sabotar nem reclamar, e só reabrir a discussão se surgirem dados novos.

## Me teste

> [!question]- Quais as partes do modelo SCI de feedback?
> Situação, comportamento (observável) e impacto, de preferência seguidos de um próximo passo.

> [!question]- Como pedir feedback de um jeito que gere respostas úteis?
> Com perguntas específicas sobre algo concreto, em vez de "algum feedback?", e mostrando depois que usou.

> [!question]- O que significa "discordar e se comprometer"?
> Expor a discordância com argumentos e, depois que o time decide, executar a decisão bem, sem sabotar.

> [!question]- Como o feedback se encaixa na retrospectiva das cerimônias de [[Scrum e Kanban]]?
> A retrospectiva é o feedback do time sobre o próprio processo: o que funcionou, o que não funcionou e o que mudar.

> [!question]+ Qual destas é a melhor forma de dar um feedback de melhoria?
> - a) Em público, na daily, pra todos aprenderem
> - b) Em particular, logo após o fato, citando a situação, o comportamento e o impacto
> - c) Na avaliação anual, juntando tudo do ano
> - d) Por indireta no canal do time
>
> > [!check]- Resposta
> > **b)** Correções vão em particular e perto do fato, de forma concreta. Esperar a avaliação anual (c) tira a chance de corrigir a tempo.

## Conexões

**Antes:** [[Code Review]], [[Comunicação]] · **Depois:** [[Resolução de Problemas]] · **Relacionados:** [[Scrum e Kanban]], [[Gestão de Carreira]], [[Ética Profissional]]
