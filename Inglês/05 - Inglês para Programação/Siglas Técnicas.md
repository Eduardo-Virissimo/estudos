---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Vocabulário Técnico]]"
proximo: "[[Ler Documentação]]"
relacionados:
  - "[[Inglês em Commits, Issues e PRs]]"
  - "[[Inglês em Reuniões e Daily]]"
  - "[[Pedir Ajuda e Esclarecimento]]"
tags:
  - ingles/programacao
nivel: escrito
revisado:
---

# Siglas Técnicas

> [!abstract] Por que isso importa
> Você abre seu primeiro PR e o revisor comenta: *LGTM, just one nit. IMO we should wait, AFAIK the API is changing.* Cada palavra é inglês, mas a frase parece código. E numa reunião internacional, falar "a-pê-í" em vez de "ei-pi-ái" faz a pessoa do outro lado travar. Saber o que as siglas querem dizer e como se falam é o que te deixa acompanhar o review e a conversa sem pedir tradução.

**Ao final, você consegue:**
- ler um comentário de code review cheio de abreviações (*LGTM*, *nit*, *PTAL*, *WIP*) e saber o que o revisor está pedindo;
- pronunciar em inglês as siglas técnicas mais comuns (*API*, *CLI*, *SQL*, *JSON*);
- perguntar numa reunião o que significa uma sigla que você não conhece.

## As abreviações da conversa

As siglas se dividem em dois grupos. O primeiro é o das **abreviações de conversa**: aparecem em comentários de PR, chats e e-mails entre colegas. São elas que deixam o comentário do começo confuso.

| Abreviação | Por extenso | Quer dizer |
|---|---|---|
| **PR** / **MR** | Pull Request / Merge Request | proposta de mudança no código |
| **LGTM** | Looks Good To Me | "pra mim está bom": aprovado |
| **PTAL** | Please Take A Look | "pode dar uma olhada?" |
| **WIP** | Work In Progress | "ainda não terminei" |
| **nit** | nitpick | detalhe pequeno, que não bloqueia |
| **IMO** / **IMHO** | In My (Humble) Opinion | "na minha opinião" |
| **AFAIK** | As Far As I Know | "até onde eu sei" |
| **TL;DR** | Too Long; Didn't Read | "resumindo" |
| **FYI** | For Your Information | "só pra você saber" |
| **ETA** | Estimated Time of Arrival | previsão de quando fica pronto |
| **TBD** | To Be Determined | "a definir" |
| **OOO** | Out Of Office | fora do escritório, de folga |

Com a tabela, o comentário do começo vira: "Pra mim está bom, só um detalhe. Na minha opinião a gente devia esperar; até onde eu sei, a API está mudando."

Num review, três importam mais que as outras. **LGTM** é "aprovei". **nit** é "detalhe; faça se quiser". E **WIP** no título de um PR é um aviso: "não revise ainda".

```text
nit: rename `x` to `count`          -> sugestão opcional, não bloqueia o merge
PTAL, I addressed your comments      -> "pode olhar de novo? já ajustei"
[WIP] Add login page                 -> PR aberto, mas ainda em andamento
```

> [!warning] Erro comum
> Usar essas siglas fora do lugar. Elas são de conversa informal entre colegas: *LGTM* num PR, sim; num e-mail pro cliente ou pro gestor de outra área, não. Ali, escreva por extenso.

## As siglas técnicas

O segundo grupo são **conceitos de verdade**. Você não precisa decorar agora: cada uma ganha sentido quando você chega na nota dela.

| Sigla | Por extenso | O que é | Nota |
|---|---|---|---|
| **API** | Application Programming Interface | o contrato pra um programa conversar com outro | [[REST]] |
| **CLI** | Command-Line Interface | programa usado digitando comandos | [[Terminal]] |
| **GUI** | Graphical User Interface | programa com janelas e botões | – |
| **IDE** | Integrated Development Environment | editor com ferramentas embutidas | [[VS Code]] |
| **SDK** | Software Development Kit | kit de bibliotecas pra usar uma plataforma | – |
| **JSON** | JavaScript Object Notation | formato de dados em texto | [[JSON]] |
| **HTTP** | HyperText Transfer Protocol | o protocolo da web | [[HTTP]] |
| **URL** | Uniform Resource Locator | o endereço de um recurso | – |
| **CRUD** | Create, Read, Update, Delete | as 4 operações básicas com dados | [[CRUD em SQL\|CRUD]] |
| **SQL** | Structured Query Language | a linguagem dos bancos relacionais | [[PostgreSQL\|SQL]] |
| **ORM** | Object-Relational Mapping | traduz objetos do código em tabelas do banco | [[ORM e Prisma\|ORM]] |
| **CI/CD** | Continuous Integration / Continuous Delivery (ou Deployment) | testar e entregar automaticamente | [[CI e CD com GitHub Actions\|CI/CD]] |
| **TDD** | Test-Driven Development | escrever o teste antes do código | [[TDD (Test Driven Development)]] |
| **LTS** | Long-Term Support | versão com suporte longo | [[Node.js]] |
| **MVP** | Minimum Viable Product | a menor versão útil de um produto | – |

Uma diferença cai em entrevista: **CLI** é um programa usado digitando comandos, como o `git` no terminal; **GUI** é um programa com janelas e botões, como o GitHub Desktop. Muitas ferramentas têm as duas versões e fazem a mesma coisa.

E o **npm**, o gerenciador de pacotes do Node, se escreve sempre em minúsculas: o nome oficial é só "npm". Ele tem nota própria em [[Gerenciador de Pacotes]].

## Como se fala

A maioria das siglas se **soletra em inglês**, letra por letra. Algumas viram uma palavra:

| Soletrada | | Vira palavra | |
|---|---|---|---|
| **API** | "ei-pi-ái" | **JSON** | "djêi-son" |
| **CLI** | "si-el-ái" | **CRUD** | "crâd" |
| **URL** | "iú-ar-él" | **GUI** | "gúi" |
| **npm** | "en-pi-ém" | **SQL** | "síquel" (ou soletrada: "és-kiu-él") |

O que mais confunde quem fala português são as **vogais**: em inglês, o **a** é "ei", o **e** é "í" e o **i** é "ái". Por isso *API* é "ei-pi-ái", e não "a-pê-í".

> [!warning] Erro comum
> Soletrar em português: "a-pê-í", "jota-son", "u-erre-ele". Numa reunião internacional, às vezes a pessoa simplesmente não entende do que você está falando. Treine o alfabeto em inglês; na dúvida, o site YouGlish mostra vídeos de devs falando a sigla.

Todo time tem siglas internas que não estão em lista nenhuma. Quando aparecer uma que você não conhece, pergunte sem vergonha:

- *Sorry, what does **SLA** stand for?* (Desculpa, o que significa SLA?)
- *Quick question: what's **OKR**?* (Pergunta rápida: o que é OKR?)

É uma pergunta normal e respeitada, inclusive entre nativos, que também não conhecem as siglas de um time novo. Fingir que entendeu e depois fazer a coisa errada é muito pior. Mais frases assim em [[Pedir Ajuda e Esclarecimento]].

## Resumo

- Dois grupos: abreviações de conversa (*LGTM*, *nit*, *PTAL*) e siglas técnicas (*API*, *JSON*, *CI/CD*).
- No review: *LGTM* = aprovei, *nit* = detalhe opcional, *WIP* = não revise ainda.
- Soletre em inglês: a = "ei", e = "í", i = "ái". *API* é "ei-pi-ái".
- Abreviação de chat é informal: por extenso em e-mail formal.
- Sigla desconhecida: *Sorry, what does X stand for?*

## Pratique

### Exercícios

**1. Reescreva em português:**
1. *LGTM, just a couple of nits.*
2. *PTAL when you have a sec.*
3. *TL;DR: the deploy failed, ETA for the fix is Friday.*
4. *AFAIK we don't support Node 18 anymore.*
5. *FYI, I'm OOO tomorrow.*

> [!success]- Gabarito
> 1. Pra mim está bom, só uns detalhes. · 2. Dá uma olhada quando tiver um tempinho. · 3. Resumindo: o deploy falhou, a previsão pra correção é sexta. · 4. Até onde eu sei, a gente não dá mais suporte ao Node 18. · 5. Só pra você saber, amanhã estou de folga.

**2. Fale em voz alta e confira:** API · CLI · URL · JSON · SQL · SDK · IDE

> [!success]- Gabarito
> "ei-pi-ái" · "si-el-ái" · "iú-ar-él" · "djêi-son" · "síquel" ou "és-kiu-él" · "és-di-kêi" · "ái-di-í"

### Desafio

**Desafio (25 min).** Abra três pull requests já fechados de um projeto open source grande no GitHub (TypeScript, Node.js ou VS Code servem bem; filtre por *Closed* e escolha PRs com 10 comentários ou mais). Anote cada sigla ou abreviação que aparecer, com o significado e a frase onde ela estava. Depois, escolha um comentário e reescreva por extenso, sem nenhuma sigla.

> [!todo] Pronto quando
> - cada sigla dos três PRs tem significado e frase anotados;
> - você relê os comentários e entende todos sem procurar nada;
> - o comentário reescrito por extenso diz a mesma coisa que o original.

> [!tip]- Dica
> Siglas de conversa costumam estar no começo do comentário (*nit:*, *LGTM*, *PTAL*). Se achar uma que não está nesta nota, pesquise "*X* meaning code review": quase sempre é jargão comum.

> [!success]- Solução
> Exemplo de anotação:
> - *LGTM* · Looks Good To Me · *LGTM once CI passes* → aprovado, assim que a integração contínua passar.
> - *nit* · detalhe opcional · *nit: missing trailing comma* → falta uma vírgula no fim; não bloqueia.
> - *repro* · reproduction · *Can you add a repro?* → pede um exemplo mínimo que reproduza o bug.
>
> Comentário reescrito: *LGTM, PTAL at the last nit* → *Looks good to me. Please take a look at the last small detail.*
>
> O erro mais comum é tratar *nit* como bloqueio e travar o PR por causa dele: é sugestão.

## Me teste

> [!question]- O que significa *LGTM* num code review?
> *Looks Good To Me*: o revisor aprovou a mudança.

> [!question]- Qual a diferença entre CLI e GUI?
> CLI é um programa usado pelo terminal, digitando comandos (como o `git`). GUI é um programa com interface gráfica, janelas e botões (como o GitHub Desktop).

> [!question]- Como se fala *API* em inglês, e por que não é "a-pê-í"?
> "Ei-pi-ái". Em inglês, o nome da letra *a* é "ei" e o da letra *i* é "ái"; soletrar com as letras do português confunde quem ouve.

> [!question]- Como perguntar numa reunião o que uma sigla significa?
> *Sorry, what does X stand for?* É uma pergunta normal, até entre nativos.

> [!question]+ No review, alguém comenta *nit: rename `x` to `count`*. O que significa?
> - a) É um bug grave que bloqueia o merge
> - b) O revisor aprovou o PR inteiro
> - c) É um detalhe pequeno, opcional
> - d) É uma pergunta, não uma sugestão
>
> > [!check]- Resposta
> > **c)** *Nit* (de *nitpick*) marca um detalhe pequeno, de estilo ou nome, que não bloqueia o PR. A a) é a confusão mais comum de quem começa; quem aprova costuma escrever *LGTM*.

> [!question]+ Um PR chamado *[WIP] Add payment page* aparece na sua fila. O que fazer?
> - a) Esperar: ele ainda está em andamento e não está pronto pra revisão
> - b) Revisar e aprovar, porque já está aberto
> - c) Fechar, porque está com erro
> - d) Fazer o merge, porque é urgente
>
> > [!check]- Resposta
> > **a)** *WIP* é *Work In Progress*: o autor avisa que ainda está mexendo. Revisar agora (b) é gastar tempo num código que vai mudar.

## Consulta rápida

| Situação | Siglas |
|---|---|
| Code review | PR, LGTM, PTAL, nit, WIP |
| Chat e e-mail | IMO, AFAIK, TL;DR, FYI, ETA, TBD, OOO |
| Código | API, CLI, SDK, IDE, JSON |
| Dados | CRUD, SQL, ORM |
| Entrega | CI/CD, LTS, MVP |

- [Cambridge Dictionary](https://dictionary.cambridge.org/): pronúncia com áudio, britânica e americana, pra conferir como uma sigla ou palavra se fala.
- [Conventional Comments](https://conventionalcomments.org/): o padrão de rótulos em comentário de review (*nit*, *suggestion*, *question*), usado por muitos times.

## Conexões

**Antes:** [[Vocabulário Técnico]] · **Depois:** [[Ler Documentação]] · **Relacionados:** [[Inglês em Commits, Issues e PRs]], [[Inglês em Reuniões e Daily]], [[Pedir Ajuda e Esclarecimento]]
