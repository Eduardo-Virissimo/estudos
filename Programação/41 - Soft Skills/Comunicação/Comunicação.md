---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Álgebra Linear]]"
  - "[[Scrum e Kanban]]"
proximo: "[[Como Fazer Boas Perguntas]]"
relacionados:
  - "[[Escrita Técnica]]"
  - "[[Estimativas]]"
  - "[[Inglês em Reuniões e Daily]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Comunicação

> [!abstract] Por que isso importa
> Um júnior que programa razoavelmente e se comunica bem é mais valioso pro time do que um que programa muito bem e some por três dias sem dizer que travou. A maior parte dos problemas num time de software não é técnica: é alguém que não avisou que ia atrasar, uma explicação que o cliente não entendeu, uma tarefa feita do jeito errado porque ninguém perguntou. Comunicação é uma habilidade técnica: tem método, e dá pra treinar.

**Ao final, você consegue:**
- dar um status claro em poucos segundos (o que fiz, o que vou fazer, o que me trava);
- explicar uma ideia técnica pra alguém que não é técnico;
- avisar cedo, e do jeito certo, quando algo vai atrasar ou deu errado.

## O GPS que avisa antes

O gancho: o bom GPS não espera você passar da saída pra dizer "era ali". Ele avisa **antes** ("em 500 metros, vire à direita"), avisa **quando muda o plano** ("trânsito à frente, nova rota: +10 minutos") e diz **onde você está** a qualquer momento. Você confia nele porque nunca é pego de surpresa. No trabalho, ser esse GPS pro seu time é metade da comunicação: ninguém precisa perguntar como está a sua tarefa, porque você já disse.

## O status que cabe em 30 segundos

Na daily, numa mensagem ou num comentário da tarefa, o mesmo formato serve:

```text
Ontem: terminei a rota de denúncias e os testes de integração.
Hoje: vou fazer a triagem com IA na fila.
Bloqueio: preciso da chave da API de produção; pedi pro Rafael ontem, sem resposta ainda.
```

Regras que fazem a diferença:
- **Resultado, não atividade**: "terminei a rota de denúncias" diz mais que "mexi no back-end".
- **Bloqueio é pra pedir ajuda**, com o que você precisa e de quem. "Estou com dificuldade no Prisma" não ajuda ninguém; "o teste falha com P2002 só no CI; alguém já viu isso com o banco de teste?" sim ([[Como Fazer Boas Perguntas]]).
- **Curto**: os detalhes vão depois, pra quem precisar ([[Scrum e Kanban]]).

## Avisar cedo

A regra de ouro: **más notícias não melhoram com o tempo**. Se você percebeu na terça que não entrega na sexta, avise na terça. Na terça, o time tem opções (cortar escopo, pedir ajuda, mudar a prioridade); na sexta à tarde, só tem o atraso.

```text
"A tarefa de notificações vai passar do prazo de sexta. O motivo: o serviço de e-mail
exige verificar o domínio, e isso leva até 48h. Opções: (1) entrego sexta sem e-mail,
só notificação no app, e o e-mail entra na segunda; (2) entrego tudo na terça. Prefiro a 1. O que acha?"
```

Repare no formato: **o fato**, **o motivo** (curto), **as opções** e **a sua recomendação**. Quem recebe consegue decidir em um minuto. Isso também vale pra erros: "subi um bug em produção que impede o login com Google; já reverti; o impacto foi de 20 minutos; amanhã escrevo o que aconteceu". Assumir rápido e com fatos gera mais confiança do que qualquer acerto ([[Estimativas]]).

## Explicar pra quem não é técnico

Gerente, cliente, alguém do suporte: eles não precisam de **como** funciona, precisam de **o que significa pra eles**.

| Técnico | Pra quem decide |
|---|---|
| "a query não usa índice e faz full scan na tabela de matches" | "a busca de duplas fica lenta quando há muitos jogadores; dá pra resolver em um dia" |
| "precisamos migrar a sessão pro Redis pra escalar horizontalmente" | "hoje só conseguimos usar um servidor; com essa mudança, aguentamos picos de acesso" |

Um roteiro:
1. **Comece pela conclusão** (o impacto, a decisão necessária).
2. **Use uma analogia** quando o conceito for necessário ("o índice é como o índice de um livro").
3. **Números e prazos** concretos, com a incerteza honesta ("entre 2 e 4 dias").
4. **Confirme o entendimento**: "faz sentido? quer que eu detalhe alguma parte?".

## Ouvir também é comunicar

- Antes de começar uma tarefa, **repita com as suas palavras** o que entendeu ("então a ideia é que o moderador veja só as denúncias abertas, certo?"). Metade dos retrabalhos morre aqui.
- Numa discussão, entenda o argumento do outro antes de rebater ("se eu entendi, você acha que o cache vai mostrar dados desatualizados; é isso?").
- Por escrito, responda **todas** as perguntas de uma mensagem, não só a primeira.

> [!warning] Erro comum
> Ficar em silêncio quando trava, "pra não incomodar" ou "pra não parecer que não sei". Dois dias depois, o time descobre que a tarefa não andou e que uma pergunta de cinco minutos teria resolvido. Pedir ajuda cedo, com contexto, não é sinal de fraqueza: é o que se espera de um profissional. Uma regra prática: travou há mais de uma hora sem progresso, pergunte.

## Resumo

- Seja o GPS que avisa antes: ninguém deveria precisar perguntar como está a sua tarefa.
- Status: o que fiz, o que vou fazer, o que me trava (com o que preciso e de quem); resultados, não atividades.
- Más notícias cedo, no formato fato, motivo, opções e recomendação.
- Pra quem não é técnico: conclusão primeiro, analogia, números honestos, confirmar o entendimento.
- Repita o que entendeu antes de começar; travou há mais de uma hora, pergunte.

## Pratique

**Onde fazer:** no papel ou num arquivo `comunicacao.md` em `~/lab/soft-skills`, porque são textos pra treinar, não código.

**Desafio (30 min).** Escreva quatro mensagens reais, sobre o seu próprio estudo ou o Duos: (1) o seu status de hoje no formato da daily; (2) um aviso de atraso de uma tarefa (invente uma plausível), com fato, motivo, duas opções e a sua recomendação; (3) a explicação de "por que o Duos precisa de índices no banco" pra uma pessoa que não programa; (4) a mensagem de um erro que você cometeu, assumindo e dizendo o que já fez.

> [!todo] Pronto quando
> - o status tem resultados concretos e um bloqueio com o que você precisa e de quem (ou "sem bloqueios");
> - o aviso de atraso cabe em 5 linhas e termina com uma recomendação e uma pergunta;
> - a explicação não técnica começa pelo impacto e usa no máximo uma palavra técnica, explicada;
> - você leu as quatro em voz alta e cortou tudo que não fazia falta.

> [!tip]- Dica
> Pra explicação não técnica, teste com alguém de verdade (um familiar, um amigo). Se a pessoa conseguir repetir com as palavras dela o que você quis dizer, funcionou.

> [!success]- Solução
> Um exemplo da mensagem (3):
> ```text
> Hoje, quando muitos jogadores estão online, a busca de duplas demora até 5 segundos.
> O motivo: o banco procura jogador por jogador, como quem procura um assunto num livro
> folheando página por página. Um índice é o índice do livro: vai direto na página certa.
> Com ele, a busca deve cair pra menos de meio segundo. É um ajuste de um dia, sem risco pros dados.
> ```
> O erro mais comum é começar pela explicação técnica ("o banco faz um full scan...") e só chegar no impacto no fim, quando a pessoa já se perdeu.

## Me teste

> [!question]- Quais as três partes de um bom status?
> O que você fez (resultados), o que vai fazer e o que te trava (com o que precisa e de quem).

> [!question]- Por que avisar cedo sobre um atraso?
> Porque cedo o time ainda tem opções (cortar escopo, ajudar, mudar prioridade); tarde, só resta o atraso.

> [!question]- Qual o formato de uma boa mensagem de problema ou atraso?
> O fato, o motivo curto, as opções e a sua recomendação.

> [!question]- Como as cerimônias de [[Scrum e Kanban]], como a daily, dependem de comunicação?
> A daily só funciona se cada um traz status curto e bloqueios claros, pra o time ajustar o plano a tempo.

> [!question]+ Você está travado há três horas num erro que não entende. O que fazer?
> - a) Continuar sozinho até resolver, pra não incomodar
> - b) Pedir ajuda com contexto: o que tentou, o erro exato e o que precisa
> - c) Pular a tarefa sem avisar
> - d) Esperar a daily do dia seguinte
>
> > [!check]- Resposta
> > **b)** Três horas sem progresso é o momento de pedir ajuda, com contexto pra quem for ajudar conseguir agir rápido.

## Conexões

**Antes:** [[Álgebra Linear]], [[Scrum e Kanban]] · **Depois:** [[Como Fazer Boas Perguntas]] · **Relacionados:** [[Escrita Técnica]], [[Estimativas]], [[Inglês em Reuniões e Daily]]
