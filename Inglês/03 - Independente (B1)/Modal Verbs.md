---
tipo: nota
importancia: media
tempo: 45 min
revisao: 15 min
pre-requisitos:
  - "[[Preposições (in, on, at)]]"
  - "[[Perguntas e Negativas]]"
proximo: "[[Condicionais]]"
relacionados:
  - "[[Registro Formal e Informal]]"
  - "[[Inglês em Reuniões e Daily]]"
  - "[[Pedir Ajuda e Esclarecimento]]"
tags:
  - ingles/gramatica
nivel: escrito
revisado:
---

# Modal Verbs

> [!abstract] Por que isso importa
> *Could you review my PR? You should add a test. We must not log passwords. It might be a cache issue.* Os modais (*can, could, should, must, might, would*) dão o **tom** da frase: pedido educado, conselho, obrigação, possibilidade. Num time, o tom importa tanto quanto o conteúdo: *Review my PR* soa como ordem; *Could you review my PR?* soa como pedido. E num code review, a diferença entre *should* e *must* é a diferença entre sugestão e bloqueio.

**Ao final, você consegue:**
- usar os modais pra habilidade, pedido, permissão, conselho, obrigação e possibilidade;
- montar frases com modal + verbo na forma básica, sem *to* e sem *-s*;
- escolher o modal que dá o tom certo num pedido ou num comentário de revisão.

## O volume do rádio

O gancho: os modais funcionam como um **botão de volume** da certeza e da força da frase. *It **is** a cache issue* (100%, afirmação). *It **must** be a cache issue* (tenho quase certeza). *It **might** be a cache issue* (talvez). Do mesmo jeito, *You **must** add a test* (obrigatório), *You **should** add a test* (recomendo), *You **could** add a test* (uma ideia). Mesma frase, volumes diferentes.

## A regra de forma

Os modais são simples na forma, e é exatamente aí que brasileiro erra:
- **Verbo na forma básica**, sem *to*: *I can **help*** (não *I can to help*).
- **Sem *-s*** na terceira pessoa: *She can code* (não *She cans*, nem *She can codes*).
- **Negativa com *not*** direto: *can't, shouldn't, mustn't, won't*.
- **Pergunta invertendo**: ***Can** you help me?* (sem *do*).

## Cada modal, seu uso

| Modal | Uso | Exemplo |
|---|---|---|
| **can** | habilidade, possibilidade, pedido informal | *I can write SQL.* · *Can you help me?* |
| **could** | pedido educado, possibilidade, habilidade no passado | *Could you review this?* · *It could be the cache.* · *I could code at 12.* |
| **should** | conselho, recomendação, expectativa | *You should add a test.* · *It should work now.* |
| **must** | obrigação forte, regra, dedução quase certa | *You must not commit secrets.* · *It must be the config.* |
| **have to** | obrigação (vinda de fora, mais comum na fala) | *I have to finish this today.* |
| **might / may** | possibilidade (não sei) | *It might be a network issue.* · *I may be late.* |
| **would** | educação, situação hipotética | *Would you mind checking this?* · *I would use Redis here.* |

Duas diferenças que caem sempre:
- ***mustn't*** é **proibido**; ***don't have to*** é **não é necessário**. *You mustn't push to main* (é proibido) × *You don't have to write docs for this* (não precisa, mas pode).
- ***should*** pra expectativa: *The fix **should** be live in 10 minutes* = deve estar no ar (é o esperado).

## O tom certo no trabalho

| Situação | Muito direto | Natural e educado |
|---|---|---|
| pedir ajuda | *Help me with this.* | *Could you help me with this?* |
| pedir revisão | *Review my PR.* | *Could you take a look at my PR when you have time?* |
| sugerir na revisão | *Use a Map here.* | *You could use a Map here.* / *Maybe we should use a Map?* |
| apontar um problema grave | *This is wrong.* | *This must be fixed before merging: it logs the token.* |
| dar uma hipótese | *It's the cache.* | *It might be the cache.* |

Quanto mais *could*, *would* e *might*, mais suave e educado ([[Registro Formal e Informal]]).

> [!warning] Erro comum
> *Can you to send me the link?* e *He musts finish today*. Modal + verbo básico, sem *to* e sem *-s*: ***Can you send** me the link?*, ***He must finish** today.* (O *have to* é a exceção que leva *to*, porque não é um modal de verdade: *He **has to** finish today*.)

## Resumo

- Modais são o botão de volume da certeza e da força: *must* > *should* > *could/might*.
- Forma: modal + verbo básico, sem *to*, sem *-s*; negativa com *not*; pergunta invertendo.
- *Can* habilidade/pedido, *could* pedido educado, *should* conselho, *must* obrigação, *might* possibilidade, *would* educação/hipótese.
- *Mustn't* = proibido; *don't have to* = não é necessário.
- No trabalho, *could/would/might* suavizam pedidos e sugestões.

## Pratique

### Exercícios

**1. Escolha o modal:** can · could · should · must · might
1. ___ you send me the logs, please? (pedido educado)
2. You ___ never share your API key. (regra forte)
3. I ___ speak Spanish, but not very well. (habilidade)
4. It ___ be a DNS problem, I'm not sure. (possibilidade)
5. You ___ restart the server after changing the config. (conselho)

> [!success]- Gabarito
> 1. Could · 2. must · 3. can · 4. might · 5. should

**2. *Mustn't* ou *don't have to*?**
1. You ___ use real user data in tests. (é proibido)
2. You ___ come to the meeting, it's optional.
3. We ___ deploy on Fridays after 4 p.m. (regra do time)
4. She ___ write the docs, I'll do it.

> [!success]- Gabarito
> 1. mustn't · 2. don't have to · 3. mustn't · 4. doesn't have to

**3. Corrija:** *Can you to check this?* · *She cans fix it.* · *You should to restart.* · *Do you can help me?* · *It musts be the cache.*

> [!success]- Gabarito
> *Can you check this?* · *She can fix it.* · *You should restart.* · *Can you help me?* · *It must be the cache.*

### Desafio

**Desafio (15 min).** Escreva quatro comentários de code review em inglês para um PR do Duos, cada um com um tom: uma pergunta, uma sugestão opcional, uma recomendação e um problema bloqueante. Use um modal diferente em cada.

> [!todo] Pronto quando
> - os quatro comentários usam modais diferentes, adequados ao tom;
> - o bloqueante usa *must* (ou *needs to*) e explica o porquê;
> - nenhum *to* depois de modal e nenhum *-s* em modal.

> [!tip]- Dica
> Pergunta com *Could*, sugestão com *could* ou *might want to*, recomendação com *should*, bloqueante com *must*.

> [!success]- Solução
> - *Could you explain why the limit is 100 here? Other routes use 20.*
> - *You could extract this validation into the schema, but it's fine as it is.*
> - *We should add a test for the duplicate case.*
> - *This must be fixed before merging: `blockerId` comes from the request body, so any user can block on behalf of others.*
>
> O erro mais comum é usar *must* em tudo e soar agressivo, ou *could* no problema grave e ele passar despercebido.

## Me teste

> [!question]- Qual a forma do verbo depois de um modal?
> A forma básica, sem *to* e sem *-s*: *She can code*, *You should test*.

> [!question]- Qual a diferença entre *mustn't* e *don't have to*?
> *Mustn't* indica proibição; *don't have to*, que algo não é necessário.

> [!question]- Por que *Could you...?* é preferido a *Can you...?* no trabalho?
> Porque soa mais educado e suave; *can* é mais informal.

> [!question]- Como os modais se encaixam nos pedidos de [[Pedir Ajuda e Esclarecimento]]?
> Eles suavizam os pedidos (*Could you...?*, *Would you mind...?*), deixando-os educados e naturais.

> [!question]+ Qual frase está correta?
> - a) *You should to add a test.*
> - b) *You should add a test.*
> - c) *You should adding a test.*
> - d) *You shoulds add a test.*
>
> > [!check]- Resposta
> > **b)** Modal + verbo básico, sem *to* e sem *-s*.

> [!question]+ "Não precisa vir à reunião, é opcional" em inglês é:
> - a) *You mustn't come to the meeting.*
> - b) *You don't have to come to the meeting.*
> - c) *You can't come to the meeting.*
> - d) *You shouldn't come to the meeting.*
>
> > [!check]- Resposta
> > **b)** *Don't have to* = não é necessário. A a) diria que é proibido vir.

## Consulta rápida

| Força | Obrigação/conselho | Certeza |
|---|---|---|
| forte | must, have to | must (dedução) |
| média | should | should (expectativa) |
| fraca | could | might, may, could |
| proibido | mustn't, can't | |
| não precisa | don't have to | |

- [Cambridge Dictionary: Grammar](https://dictionary.cambridge.org/grammar/british-grammar/): procure "modal verbs and modality".

## Conexões

**Antes:** [[Preposições (in, on, at)]], [[Perguntas e Negativas]] · **Depois:** [[Condicionais]] · **Relacionados:** [[Registro Formal e Informal]], [[Inglês em Reuniões e Daily]], [[Pedir Ajuda e Esclarecimento]]
