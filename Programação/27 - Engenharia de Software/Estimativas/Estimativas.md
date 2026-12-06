---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Scrum e Kanban]]"
  - "[[Requisitos e User Stories]]"
proximo: "[[Débito Técnico]]"
relacionados:
  - "[[Clean Code]]"
  - "[[Comunicação]]"
  - "[[Gestão de Tempo]]"
tags:
  - programacao/engenharia
nivel: escrito
revisado:
---

# Estimativas

> [!abstract] Por que isso importa
> "Quanto tempo leva?" é a pergunta que todo dev escuta toda semana, e quase todo dev erra pra menos. Estimar bem não é adivinhar o futuro: é quebrar o trabalho até os pedaços ficarem conhecidos, dar uma faixa em vez de um número, e avisar cedo quando a estimativa estourar. Isso é o que faz o time (e o seu chefe) confiar no que você diz.

**Ao final, você consegue:**
- quebrar uma tarefa em partes pequenas o bastante pra estimar;
- usar estimativas relativas (story points) e entender o planning poker;
- comunicar uma estimativa com faixa e incerteza, e avisar cedo quando ela estoura.

## A viagem de carro

O gancho: "quanto tempo até a praia?". O GPS diz 2 horas. Mas você precisa abastecer, alguém vai querer parar no banheiro, tem pedágio e trânsito na saída. Quem viaja sempre responde "umas 3 horas, talvez 4 se a serra estiver ruim". Estimar código é igual: o "GPS" é o tempo de digitar a solução; o resto (entender, testar, revisar, o imprevisto) é o que costuma dobrar a conta.

## Quebrar até ficar conhecido

Ninguém estima bem "fazer o sistema de denúncias". Todo mundo estima bem "criar a tabela de denúncias com migration". Quebre:

```text
Denunciar um jogador:
  migration da tabela denuncias ............ 1h
  rota POST /denuncias + validação ......... 2h
  testes de integração ..................... 2h
  botão e modal no front ................... 3h
  teste E2E ................................ 1h
  revisão do PR e ajustes .................. 2h
  ─────────────────────────────────────────────
  11h ≈ 1,5 a 2 dias
```

Repare nos itens que quase sempre se esquecem: **testes**, **revisão** e **ajustes**. E se aparecer um item que você não sabe estimar ("integrar com a API do Discord?"), isso é sinal de que precisa de uma **investigação** antes (um *spike* com tempo fixo: "2 horas pra descobrir como funciona").

## Story points: tamanho, não horas

Muitos times estimam em **pontos**, comparando tarefas entre si em vez de prever horas: "isto é maior ou menor que aquilo?". A escala costuma ser parecida com Fibonacci (1, 2, 3, 5, 8, 13), porque quanto maior a tarefa, maior a incerteza, e não faz sentido discutir se é 11 ou 12.

No **planning poker**, cada pessoa escolhe um número em segredo e todos revelam juntos. Se um diz 2 e outro diz 8, os dois explicam: quase sempre um sabe de algo que o outro não sabe ("tem que mexer no banco legado"). A conversa vale mais que o número.

Com o tempo, o time mede quantos pontos termina por sprint (a **velocidade**) e usa isso pra planejar. Uma tarefa de 13 normalmente deve ser quebrada.

## Comunicar a estimativa

- **Dê uma faixa**: "entre 2 e 4 dias", não "3 dias". A faixa mostra a incerteza; o número único vira promessa.
- **Diga o que você supôs**: "considerando que o design do modal já está pronto".
- **Diferencie estimativa de prazo**: a estimativa é quanto esforço; o prazo depende de prioridades, reuniões e outras tarefas.
- **Avise cedo**: descobriu no meio que vai levar o dobro? Avise **no dia em que descobriu**, não no dia da entrega.

> [!warning] Erro comum
> Dar a estimativa que a pessoa quer ouvir ("dá pra amanhã!") pra agradar, e depois virar noites ou entregar sem testes. Uma estimativa honesta com faixa, e um aviso cedo quando der errado, constroem muito mais confiança do que um "sim" que não se cumpre ([[Comunicação]]).

A **lei de Hofstadter** resume: "sempre leva mais tempo do que você espera, mesmo quando você leva em conta a lei de Hofstadter". Compare suas estimativas com o tempo real por algumas semanas e você descobre o seu multiplicador pessoal.

## Resumo

- Estimar é como a viagem de carro: o tempo de digitar é o GPS; testes, revisão e imprevistos completam a conta.
- Quebre até cada pedaço ser conhecido; o que não dá pra estimar pede uma investigação curta.
- Story points medem tamanho relativo; no planning poker, a conversa entre números diferentes é o que importa.
- Comunique com faixa e suposições; estimativa não é prazo.
- Estourou? Avise no dia em que descobrir.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Quebre "o jogador pode bloquear outro jogador" em tarefas e estime cada uma em horas. Some e dê uma faixa.
2. No planning poker, você deu 3 e uma colega deu 13 pra mesma história. O que fazer?
3. Reescreva a frase como uma boa estimativa: "Fica pronto quinta."
4. Na metade da tarefa estimada em 2 dias, você descobre que precisa mudar uma tabela usada em 15 lugares. O que fazer, e quando?
5. Por que a escala de story points pula de 8 pra 13, e não vai de 8 pra 9?

> [!success]- Gabarito
> 1. Exemplo: migration da tabela de bloqueios (1h); rota de bloquear e desbloquear (2h); filtrar bloqueados na busca e nas mensagens (3h); testes de integração (2h); botão no perfil (2h); revisão e ajustes (2h). Total 12h: entre 2 e 3 dias.
> 2. Os dois explicam o raciocínio; provavelmente alguém sabe de uma complicação (ou de um atalho) que o outro não sabe. Depois da conversa, estimam de novo.
> 3. Por exemplo: "Entre quarta e sexta, considerando que a API do Discord funciona como a documentação diz. Amanhã te confirmo depois de testar a integração."
> 4. Avisar no mesmo dia quem depende da tarefa, com a nova estimativa e o motivo, e discutir opções (fazer a mudança, ou uma solução menor agora).
> 5. Porque, em tarefas grandes, a incerteza é grande demais pra distinguir 8 de 9; os saltos maiores refletem isso e evitam discussões sobre diferenças que não dá pra prever.

## Me teste

> [!question]- Por que estimativas costumam sair menores que o tempo real?
> Porque se pensa no tempo de escrever a solução e se esquece de entender o problema, testar, revisar, ajustar e lidar com imprevistos.

> [!question]- O que são story points?
> Uma medida relativa do tamanho e da complexidade de uma tarefa, comparando tarefas entre si em vez de prever horas.

> [!question]- Como comunicar bem uma estimativa?
> Com uma faixa, dizendo as suposições, separando esforço de prazo, e avisando assim que perceber que vai estourar.

> [!question]- Por que fatiar histórias, como visto em [[Requisitos e User Stories]], melhora as estimativas?
> Porque pedaços pequenos têm menos incerteza e são parecidos com coisas que você já fez; quanto maior a tarefa, mais desconhecidos ela esconde.

> [!question]+ Na metade da tarefa, você percebe que ela vai levar o dobro do estimado. O que fazer?
> - a) Não falar nada e trabalhar até tarde pra cumprir
> - b) Avisar hoje, com a nova estimativa e o motivo
> - c) Avisar no dia da entrega
> - d) Entregar sem testes pra cumprir o prazo
>
> > [!check]- Resposta
> > **b)** Avisar cedo deixa o time replanejar. Esconder (a, c) ou cortar qualidade (d) troca um problema pequeno agora por um maior depois.

## Conexões

**Antes:** [[Scrum e Kanban]], [[Requisitos e User Stories]] · **Depois:** [[Débito Técnico]] · **Relacionados:** [[Clean Code]], [[Comunicação]], [[Gestão de Tempo]]
