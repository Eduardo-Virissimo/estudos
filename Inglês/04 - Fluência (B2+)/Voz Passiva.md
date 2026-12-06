---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Idioms Comuns]]"
  - "[[Present Perfect]]"
proximo: "[[Reported Speech]]"
relacionados:
  - "[[Ler Documentação]]"
  - "[[Inglês em Commits, Issues e PRs]]"
  - "[[Registro Formal e Informal]]"
tags:
  - ingles/gramatica
nivel: escrito
revisado:
---

# Voz Passiva

> [!abstract] Por que isso importa
> *The bug was fixed. The data is stored in Redis. The request is rejected if the token has expired. This method has been deprecated.* Texto técnico é cheio de voz passiva, porque muitas vezes o que importa é **o que aconteceu com a coisa**, e não quem fez. Entender a passiva é essencial pra ler documentação; saber usar (e saber quando **não** usar) deixa os seus textos técnicos mais naturais.

**Ao final, você consegue:**
- formar a voz passiva com *be* + particípio em vários tempos;
- decidir quando usar a passiva (o agente não importa ou é óbvio) e quando a ativa é melhor;
- reconhecer as passivas comuns de documentação (*is deprecated, is required, can be used*).

## O foco da câmera

O gancho: uma frase é uma **câmera**. Na voz **ativa**, a câmera filma **quem faz**: *The team fixed the bug.* Na **passiva**, ela vira pra **o que sofreu a ação**: *The bug was fixed.* A cena é a mesma; muda o foco. Em texto técnico, a câmera costuma apontar pro sistema, pros dados, pro código, porque quem fez a ação (o servidor, um colega, "alguém") importa menos.

## A forma: be + particípio

O verbo *be* carrega o tempo verbal; o verbo principal vai sempre no particípio:

| Tempo | Ativa | Passiva |
|---|---|---|
| presente | *The API **stores** the data.* | *The data **is stored**.* |
| passado | *Someone **deleted** the file.* | *The file **was deleted**.* |
| present perfect | *They **have released** v2.* | *Version 2 **has been released**.* |
| futuro | *We **will fix** it.* | *It **will be fixed**.* |
| com modal | *You **can use** this method.* | *This method **can be used**.* |
| contínuo | *They **are reviewing** the PR.* | *The PR **is being reviewed**.* |

Pra dizer quem fez, use ***by***: *The bug was fixed **by** Ana.* Mas na maioria das passivas o agente simplesmente não aparece.

> [!warning] Erro comum
> Esquecer o *be*: *The bug fixed yesterday.* (parece que o bug consertou algo). O certo é *The bug **was** fixed yesterday.* E o verbo principal fica no **particípio**, não no passado: *It has been **written**, not *It has been wrote*.

## Quando usar

**Use a passiva quando:**
- o agente é **desconhecido**: *My laptop was stolen.*
- o agente é **óbvio** ou irrelevante: *The request is validated before it reaches the controller.* (pelo sistema, claro)
- o foco é **o resultado**: *The issue has been resolved.*
- você quer um tom **impessoal** ou formal: *Passwords must be stored as hashes.*

**Prefira a ativa quando:**
- o agente importa: *The middleware validates the token* deixa claro **onde** acontece.
- a frase fica mais curta e direta: *We decided to use Redis* é melhor que *It was decided that Redis would be used.*
- é uma mensagem pessoal: *I fixed the bug* soa mais natural e assume a responsabilidade.

Muita passiva seguida deixa o texto pesado e vago. Equilíbrio: passiva pra descrever sistemas e resultados, ativa pra ações e responsabilidades.

## Na documentação

Expressões que você vai ver o tempo todo ([[Ler Documentação]]):
- *This method **is deprecated** and **will be removed** in v5.* (obsoleto, será removido)
- *This field **is required**.* (obrigatório)
- *The value **is cached** for 60 seconds.*
- *An error **is thrown** if the input is invalid.*
- *This option **can be set** in the config file.*
- *The request **is retried** up to 3 times.*

## Resumo

- A passiva muda o foco da câmera: de quem faz pra o que sofreu a ação.
- Forma: *be* (no tempo certo) + particípio; agente com *by*, quando importa.
- Use quando o agente é desconhecido, óbvio ou irrelevante, e pra resultados e tom impessoal.
- Prefira a ativa quando o agente importa, a frase fica mais direta ou você assume uma ação.
- Documentação: *is deprecated, is required, is thrown, can be set, will be removed*.

## Pratique

### Exercícios

**1. Passe para a passiva** (sem agente): *They store the sessions in Redis.* · *Someone deleted the branch.* · *We will release the new version tomorrow.* · *You can change this setting.* · *They have fixed the bug.*

> [!success]- Gabarito
> *The sessions are stored in Redis.* · *The branch was deleted.* · *The new version will be released tomorrow.* · *This setting can be changed.* · *The bug has been fixed.*

**2. Corrija:** *The PR merged yesterday.* · *This method was wrote in 2020.* · *The data is store in Postgres.* · *The issue has resolved.*

> [!success]- Gabarito
> *The PR was merged yesterday.* · *This method was written in 2020.* · *The data is stored in Postgres.* · *The issue has been resolved.*

**3. Ativa ou passiva é melhor?** (a) uma regra de segurança na documentação; (b) contar ao time que você quebrou o build; (c) descrever o que acontece com a requisição antes do controller.

> [!success]- Gabarito
> (a) passiva (*Passwords must be hashed*) · (b) ativa (*I broke the build, I'm fixing it now*) · (c) passiva ou ativa com o componente como sujeito (*The request is validated...* / *The middleware validates...*)

### Desafio

**Desafio (20 min).** Escreva, em inglês, a seção "How it works" do README do Duos descrevendo o fluxo de um match (curtida, match, notificação, chat) em 6 a 8 frases. Use a passiva onde o foco é o sistema ou os dados e a ativa onde o usuário age.

> [!todo] Pronto quando
> - há pelo menos quatro passivas corretas, em tempos diferentes ou com modal;
> - o usuário aparece como sujeito na voz ativa nas ações dele;
> - nenhuma passiva sem o *be* e nenhum passado no lugar do particípio.

> [!tip]- Dica
> O usuário *likes*, *opens*, *sends*; o sistema faz o resto, e aí a passiva cai bem: *a match is created*, *both players are notified*.

> [!success]- Solução
> *When a player likes another player, the like is saved in the database. If the other player has already liked them back, a match is created and both players are notified in real time. The notification is sent through a WebSocket and is also stored, so it can be read later. Players can then open the chat, where messages are delivered instantly. Blocked players are never shown in the search results.*
>
> O erro mais comum é colocar tudo na passiva, inclusive o que o usuário faz (*the like is given by the player*), e o texto fica pesado.

## Me teste

> [!question]- Como se forma a voz passiva?
> Com o verbo *be* no tempo desejado mais o particípio do verbo principal.

> [!question]- Quando a voz passiva é a melhor escolha?
> Quando quem faz a ação é desconhecido, óbvio ou irrelevante, quando o foco é o resultado, ou pra um tom impessoal.

> [!question]- O que significa *This method is deprecated*?
> Que o método está obsoleto: ainda funciona, mas não é mais recomendado e pode ser removido no futuro.

> [!question]- Como o [[Present Perfect]] aparece na voz passiva?
> Com *has/have been* + particípio: *The bug has been fixed*.

> [!question]+ Qual frase está correta?
> - a) *The data was store in the cache.*
> - b) *The data stored in the cache.*
> - c) *The data was stored in the cache.*
> - d) *The data has stored in the cache.*
>
> > [!check]- Resposta
> > **c)** *Be* (*was*) + particípio (*stored*). As outras esquecem o *be* ou usam a forma errada do verbo.

> [!question]+ Pra contar ao time que você causou um problema, a melhor frase é:
> - a) *Mistakes were made.*
> - b) *I pushed a config with an error; I'm reverting it now.*
> - c) *The build was broken.*
> - d) *It has been broken by someone.*
>
> > [!check]- Resposta
> > **b)** A ativa assume a responsabilidade com clareza. A passiva sem agente (a, c) soa como se você estivesse se escondendo.

## Consulta rápida

| Tempo | Passiva |
|---|---|
| presente | is/are + particípio |
| passado | was/were + particípio |
| present perfect | has/have been + particípio |
| futuro | will be + particípio |
| modal | can/must/should be + particípio |
| contínuo | is/are being + particípio |

- [Cambridge Dictionary: Grammar](https://dictionary.cambridge.org/grammar/british-grammar/): procure "passive: forms" e "passive: uses".

## Conexões

**Antes:** [[Idioms Comuns]], [[Present Perfect]] · **Depois:** [[Reported Speech]] · **Relacionados:** [[Ler Documentação]], [[Inglês em Commits, Issues e PRs]], [[Registro Formal e Informal]]
