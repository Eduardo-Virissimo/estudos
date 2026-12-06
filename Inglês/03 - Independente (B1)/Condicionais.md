---
tipo: nota
importancia: media
tempo: 45 min
revisao: 15 min
pre-requisitos:
  - "[[Modal Verbs]]"
  - "[[Futuro com Will e Going To]]"
proximo: "[[Comparativos e Superlativos]]"
relacionados:
  - "[[Estruturas Condicionais]]"
  - "[[Entrevista Técnica em Inglês]]"
  - "[[Ler Documentação]]"
tags:
  - ingles/gramatica
nivel: escrito
revisado:
---

# Condicionais

> [!abstract] Por que isso importa
> *If the token expires, the API returns 401.* *If we add an index, the query will be faster.* *If I had more time, I would refactor this.* Documentação, discussões técnicas e entrevistas vivem de "se". O inglês tem três estruturas principais, e cada uma diz algo diferente: uma regra que sempre vale, um futuro provável, ou uma situação imaginária. Usar a certa deixa claro se você está descrevendo, prevendo ou só imaginando.

**Ao final, você consegue:**
- usar o zero conditional pra regras e fatos (o "if" das documentações);
- usar o first conditional pra consequências prováveis no futuro;
- usar o second conditional pra situações hipotéticas e pra sugerir com educação.

## O if do código

O gancho: você já escreve condicionais o dia todo, só que em TypeScript: `if (token.expirou) return 401`. Em inglês é a mesma estrutura: **condição** + **consequência**. A diferença é que o inglês marca, no tempo verbal, **o quanto aquilo é real**: sempre acontece (uma regra, como no código), provavelmente vai acontecer, ou é só imaginação.

## Zero conditional: regras e fatos

**If + presente, presente.** Pra coisas que **sempre** acontecem quando a condição é verdade: regras, comportamento de sistemas, fatos.

- *If the token **expires**, the API **returns** 401.*
- *If you **heat** water to 100 °C, it **boils**.*
- *If the test **fails**, the pipeline **stops**.*

É o condicional das documentações ([[Ler Documentação]]). Dá pra trocar *if* por *when* sem mudar o sentido.

## First conditional: futuro provável

**If + presente, will + verbo.** Pra uma situação real e possível no futuro, e a consequência provável.

- *If we **add** an index, the query **will be** faster.*
- *If you **push** now, the deploy **will start** automatically.*
- *If I **finish** early, I**'ll help** you with the tests.*

> [!warning] Erro comum
> Colocar *will* nas duas partes: *If it **will rain**, I will stay home.* Depois do *if*, o inglês usa o **presente**, mesmo falando do futuro: ***If it rains**, I'll stay home.* Em português dizemos "se chover" (futuro do subjuntivo); em inglês, presente simples.

## Second conditional: hipótese e imaginação

**If + passado, would + verbo.** Pra situações **imaginárias**, improváveis ou contrárias à realidade agora. O passado aqui **não é passado**: é um sinal de "isto é hipotético".

- *If I **had** more time, I **would refactor** this module.* (mas não tenho)
- *If we **used** Redis, we **wouldn't need** sticky sessions.* (mas não usamos)
- *If I **were** you, I **would ask** the tech lead.* (conselho clássico)

Com *be*, o padrão (e o mais formal) é *were* pra todas as pessoas: *If I **were** you*, *If it **were** easier*.

O second conditional também é ótimo pra **sugerir com educação**, sem impor: *What **would happen** if we **cached** this response?* soa muito mais aberto que *Let's cache this.*

## First ou second?

A escolha diz o quanto você acha provável:
- *If I **get** the job, I'**ll move** to São Paulo.* (é possível, estou no processo)
- *If I **got** a job at NASA, I'**d move** to the US.* (é imaginação)

Numa entrevista: *What **would** you **do** if production **went** down?* é hipotético (second); responda no mesmo tempo: *I **would** check the monitoring first...* ([[Entrevista Técnica em Inglês]]).

## Resumo

- O inglês marca, no tempo verbal, o quanto o "se" é real.
- Zero: *if* + presente, presente: regras e fatos (documentação).
- First: *if* + presente, *will* + verbo: futuro provável; nunca *will* depois do *if*.
- Second: *if* + passado, *would* + verbo: hipótese, imaginação, conselho (*If I were you*).
- Second também sugere com educação: *What would happen if we...?*

## Pratique

### Exercícios

**1. Zero, first ou second?** Identifique e explique.
1. *If the cache is empty, the app queries the database.*
2. *If I had a faster computer, I would run the tests locally.*
3. *If you merge this, the CI will deploy it.*
4. *If I were the PM, I would cut this feature.*

> [!success]- Gabarito
> 1. zero (comportamento do sistema) · 2. second (hipótese) · 3. first (futuro provável) · 4. second (imaginário/conselho)

**2. Complete com o tempo certo:**
1. If the user ___ (not / log in), the page ___ (redirect) to /login. (regra)
2. If we ___ (finish) today, we ___ (deploy) tomorrow.
3. If I ___ (be) you, I ___ (write) a test first.
4. If the server ___ (crash), we ___ (lose) the data. (é possível)

> [!success]- Gabarito
> 1. doesn't log in / redirects · 2. finish / will deploy · 3. were / would write · 4. crashes / will lose

**3. Corrija:** *If it will fail, I will fix it.* · *If I would have time, I would help.* · *If I am you, I would wait.*

> [!success]- Gabarito
> *If it fails, I'll fix it.* · *If I had time, I would help.* · *If I were you, I would wait.*

### Desafio

**Desafio (20 min).** Responda em voz alta, gravando, a pergunta de entrevista *What would you do if the app became very slow in production?*. Use o second conditional na resposta, depois descreva um comportamento do sistema com zero conditional e um próximo passo com first conditional.

> [!todo] Pronto quando
> - a resposta começa com *I would...* e mantém o tom hipotético;
> - há pelo menos um zero conditional (regra do sistema) e um first (consequência provável);
> - nenhum *will* depois de *if*.

> [!tip]- Dica
> Estrutura: o que você faria primeiro (*I would check...*), como o sistema se comporta (*If the cache is cold, every request hits the database*), e o que acontece se você mudar algo (*If we add an index, the query will be faster*).

> [!success]- Solução
> *First, I would check the monitoring to see which endpoints got slow. If a request takes too long, our logs record the query, so I would look at the slowest ones. If the problem is a missing index, adding it will fix most of it. If it were something bigger, I would talk to the team before changing anything in production.*
>
> O erro mais comum é misturar: *If it will be slow, I would...*

## Me teste

> [!question]- Qual a estrutura e o uso do zero conditional?
> *If* + presente, presente; pra regras, fatos e comportamento de sistemas que sempre acontecem.

> [!question]- Por que não se usa *will* depois do *if* no first conditional?
> Porque em inglês a condição vai no presente, mesmo falando do futuro: *If it rains, I'll stay.*

> [!question]- O que o passado indica no second conditional?
> Que a situação é hipotética ou imaginária, não que aconteceu no passado.

> [!question]- Qual a semelhança entre o zero conditional e as [[Estruturas Condicionais]] do código?
> Os dois descrevem uma regra: quando a condição é verdadeira, a consequência sempre acontece.

> [!question]+ Qual frase está correta?
> - a) *If we will add a cache, it will be faster.*
> - b) *If we add a cache, it will be faster.*
> - c) *If we added a cache, it will be faster.*
> - d) *If we add a cache, it would faster.*
>
> > [!check]- Resposta
> > **b)** First conditional: *if* + presente, *will* + verbo.

> [!question]+ "Se eu fosse você, pediria ajuda" em inglês é:
> - a) *If I am you, I ask for help.*
> - b) *If I were you, I would ask for help.*
> - c) *If I was you, I will ask for help.*
> - d) *If I would be you, I would ask for help.*
>
> > [!check]- Resposta
> > **b)** Conselho hipotético: second conditional com *were* e *would*.

## Consulta rápida

| Tipo | Forma | Uso | Exemplo |
|---|---|---|---|
| zero | if + presente, presente | regra, fato | *If it fails, the CI stops.* |
| first | if + presente, will + verbo | futuro provável | *If you push, it will deploy.* |
| second | if + passado, would + verbo | hipótese, conselho | *If I were you, I'd test it.* |

- [Cambridge Dictionary: Grammar](https://dictionary.cambridge.org/grammar/british-grammar/): procure "conditionals".

## Conexões

**Antes:** [[Modal Verbs]], [[Futuro com Will e Going To]] · **Depois:** [[Comparativos e Superlativos]] · **Relacionados:** [[Estruturas Condicionais]], [[Entrevista Técnica em Inglês]], [[Ler Documentação]]
