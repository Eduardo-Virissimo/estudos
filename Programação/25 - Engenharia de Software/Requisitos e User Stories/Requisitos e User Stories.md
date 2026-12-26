---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Rastreamento de Erros]]"
proximo: "[[Scrum e Kanban]]"
relacionados:
  - "[[Estimativas]]"
  - "[[Como Fazer Boas Perguntas]]"
  - "[[Testes E2E com Playwright]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/engenharia
nivel: escrito
revisado:
---

# Requisitos e User Stories

> [!abstract] Por que isso importa
> O código mais caro é o que resolve bem o problema errado. Antes de abrir o editor, alguém precisa entender **o que** construir e **pra quem**, e quase sempre a primeira descrição de uma tarefa é vaga ("melhorar o perfil"). No time, você vai receber tarefas escritas como user stories com critérios de aceite, e um júnior que pergunta as coisas certas antes de começar economiza dias de retrabalho.

**Ao final, você consegue:**
- distinguir requisitos funcionais e não funcionais;
- escrever uma user story no formato "Como..., quero..., para..." com critérios de aceite testáveis;
- quebrar uma funcionalidade grande em histórias pequenas que entregam valor.

## O pedido no restaurante

O gancho: um cliente diz ao garçom "quero algo leve". O garçom ruim traz uma salada. O bom pergunta: "leve como? Pouca comida, pouca gordura, algo rápido? Tem alguma restrição?". Requisitos são **o pedido bem anotado**: o que o cliente quer de verdade, não a primeira frase que ele disse.

- **Requisito funcional**: o que o sistema **faz**. "O jogador pode filtrar parceiros por jogo e horário."
- **Requisito não funcional**: **como** o sistema faz. "A busca responde em menos de 500 ms", "funciona no celular", "dados pessoais só pro próprio usuário".

Os não funcionais são os que mais se esquecem, e os que mais custam pra consertar depois (segurança, desempenho, acessibilidade).

## A user story

Uma user story descreve uma necessidade **do ponto de vista de quem usa**:

```text
Como jogador que só joga à noite,
quero filtrar parceiros pelo horário em que estão disponíveis,
para não perder tempo com quem nunca está online quando eu estou.
```

As três partes: **quem** (um tipo de usuário específico, não "o usuário"), **o quê** (a capacidade, não a implementação) e **por quê** (o valor). O "para" é o mais importante: ele permite discutir soluções melhores do que a pedida.

## Critérios de aceite

A história diz o que; os **critérios de aceite** dizem quando está **pronta**. Precisam ser testáveis, e o formato *Dado / Quando / Então* ajuda:

```text
Dado que estou logado e marquei "noite" nos meus horários,
quando abro a busca com o filtro "mesmo horário que eu",
então vejo só jogadores que também marcaram "noite".

Dado que nenhum jogador tem horário em comum comigo,
quando aplico o filtro,
então vejo a mensagem "Ninguém no seu horário ainda" e a opção de ampliar a busca.
```

Cada critério vira quase literalmente um teste ([[Testes E2E com Playwright]]). Repare no segundo: o **caso vazio**, que quase ninguém lembra de pedir.

> [!warning] Erro comum
> Começar a codar com uma tarefa vaga ("melhorar a busca") e descobrir na revisão que não era nada daquilo. Antes de começar, confirme os critérios de aceite. Se não existirem, escreva você e mande pra quem pediu: "Entendi assim; confere?". Cinco minutos de pergunta poupam dois dias de código ([[Como Fazer Boas Perguntas]]).

## Fatiar: pequeno e de ponta a ponta

Histórias grandes ("sistema de mensagens") demoram semanas e escondem riscos. Fatie em histórias que **entregam algo usável sozinhas**, atravessando todas as camadas (banco, API, tela):

```text
Ruim (por camada):   1. tabela de mensagens  2. API de mensagens  3. tela de mensagens
                     → nada funciona até a terceira terminar.

Bom (por valor):     1. enviar e ver mensagens de texto num match (sem tempo real)
                     2. atualizar a conversa sozinha (tempo real)
                     3. aviso de mensagem nova
                     4. apagar a própria mensagem
```

A primeira fatia já pode ir pro ar e receber opinião de usuários; as outras melhoram aos poucos. Um bom tamanho: cabe em poucos dias.

O critério INVEST resume o que uma boa história tem: **I**ndependente, **N**egociável, **V**aliosa, **E**stimável, pequena (***S**mall*) e **T**estável.

## Resumo

- Requisitos são o pedido bem anotado: pergunte o que a pessoa quer de verdade.
- Funcionais (o que faz) e não funcionais (como: desempenho, segurança, acessibilidade).
- User story: "Como [quem], quero [o quê], para [por quê]"; o "para" abre espaço pra soluções melhores.
- Critérios de aceite testáveis (Dado/Quando/Então), incluindo o caso vazio e os erros.
- Fatie por valor, de ponta a ponta, em pedaços de poucos dias.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código. Se quiser, registre as histórias como issues no repositório `duos`.

### Exercícios

1. Funcional ou não funcional? (a) o jogador pode denunciar outro; (b) a página carrega em menos de 2 s no 4G; (c) as mensagens só são vistas pelos dois jogadores do match; (d) o jogador pode trocar o avatar.
2. Reescreva como user story: "colocar filtro de rank".
3. Escreva três critérios de aceite (Dado/Quando/Então) pra história "Como jogador, quero bloquear outro jogador, para não receber mais mensagens dele".
4. Fatie "sistema de denúncias" em três histórias que entregam valor sozinhas.
5. O que há de errado com a história "Como usuário, quero um botão azul no topo, para clicar nele"?

> [!success]- Gabarito
> 1. (a) funcional; (b) não funcional; (c) não funcional (segurança), com efeito funcional; (d) funcional.
> 2. Por exemplo: "Como jogador ranqueado, quero filtrar parceiros pelo rank, para jogar com gente do meu nível."
> 3. Exemplos: Dado que bloqueei a Ana, quando ela tenta me mandar mensagem, então recebe um erro e eu não recebo nada. Dado que bloqueei a Ana, quando faço uma busca, então ela não aparece. Dado que bloqueei a Ana, quando desbloqueio, então ela volta a aparecer, mas o histórico antigo continua oculto.
> 4. Exemplo: (1) denunciar um jogador com um motivo, guardado pro moderador; (2) moderador vê a lista de denúncias e marca como resolvida; (3) moderador bane o jogador a partir da denúncia.
> 5. Descreve a implementação (botão azul) em vez da necessidade; "usuário" é genérico; e o "para" não diz nenhum valor. Falta saber qual problema o botão resolve.

## Me teste

> [!question]- Qual a diferença entre requisito funcional e não funcional?
> O funcional descreve o que o sistema faz; o não funcional, como ele faz: desempenho, segurança, acessibilidade, disponibilidade.

> [!question]- Quais as três partes de uma user story, e qual é a mais importante?
> Quem, o quê e por quê; o "por quê" (o "para...") é o mais importante, porque mostra o valor e permite discutir soluções.

> [!question]- O que torna um critério de aceite bom?
> Ser testável, sem ambiguidade, e cobrir também os casos de erro e vazios, não só o caminho feliz.

> [!question]- Como os critérios de aceite se ligam aos testes de [[Testes E2E com Playwright]]?
> Cada critério no formato Dado/Quando/Então vira quase diretamente um teste de ponta a ponta: o "dado" é a preparação, o "quando" é a ação e o "então" é a verificação.

> [!question]+ Qual a melhor forma de fatiar a funcionalidade "perfil do jogador"?
> - a) Primeiro a tabela no banco, depois a API, depois a tela
> - b) Primeiro ver e editar nick e jogos (banco, API e tela), depois avatar, depois horários
> - c) Fazer tudo de uma vez num PR só
> - d) Começar pelo CSS
>
> > [!check]- Resposta
> > **b)** Cada fatia atravessa todas as camadas e entrega algo usável. Fatiar por camada (a) só entrega valor no fim, e um PR gigante (c) é difícil de revisar e de lançar.

## Conexões

**Antes:** [[Rastreamento de Erros]] · **Depois:** [[Scrum e Kanban]] · **Relacionados:** [[Estimativas]], [[Como Fazer Boas Perguntas]], [[Testes E2E com Playwright]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
