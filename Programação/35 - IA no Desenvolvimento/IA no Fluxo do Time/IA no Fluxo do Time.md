---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Agentes em Paralelo e Git Worktrees]]"
  - "[[GitHub e Pull Requests]]"
proximo: "[[API de LLMs]]"
relacionados:
  - "[[Code Review]]"
  - "[[Ética Profissional]]"
  - "[[Gestão de Secrets]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# IA no Fluxo do Time

> [!abstract] Por que isso importa
> Usar IA sozinho no seu projeto é uma coisa; usar num time, numa empresa, é outra. Há regras sobre **quais ferramentas** podem ver o código, **que dados** podem sair da empresa, **quem responde** pelo que a IA escreveu, e como isso aparece nos PRs e nas revisões. Muitos juniores tropeçam aqui não por falta de técnica, mas por colar o código da empresa onde não podiam, ou por abrir PRs gigantes que ninguém consegue revisar. Saber se portar é parte do trabalho.

**Ao final, você consegue:**
- usar IA respeitando as regras de privacidade, segurança e licença da empresa;
- abrir PRs com código assistido por IA que o time consegue revisar;
- usar IA na revisão, na documentação e na comunicação sem perder a responsabilidade.

## A ferramenta da empresa

O gancho: quando você entra numa empresa, recebe um **crachá**, um notebook e acesso aos sistemas. Você não leva os documentos do cliente pra casa no pen drive, nem instala qualquer programa no notebook da empresa. A IA é mais uma ferramenta desse tipo: tem as **aprovadas**, com contrato e configurações de privacidade, e tem as que você usa por conta própria. Colar o código da empresa num chat pessoal é como levar o documento do cliente pra casa.

## As regras antes de tudo

No primeiro dia (ou antes de usar qualquer IA), descubra:
- **Quais ferramentas são aprovadas**, e com que conta (a corporativa, não a pessoal).
- **O que pode ir pra elas**: código interno? Dados de clientes? Logs com dados pessoais? Quase sempre: dados pessoais e segredos **nunca** ([[Gestão de Secrets]]).
- **Se há regras de licença**: algumas empresas configuram filtros pra evitar sugestões que copiem código com licenças incompatíveis.
- **Se precisa sinalizar uso de IA** nos PRs ou commits.

Na dúvida, **pergunte** ao líder técnico. Ninguém se incomoda com a pergunta; todo mundo se incomoda com o vazamento ([[Ética Profissional]]).

## PRs com código assistido por IA

O que o time precisa pra revisar o seu PR é o mesmo de sempre, só que mais importante, porque a IA produz muito código rápido:
- **PRs pequenos e focados**: uma mudança por PR. A IA torna fácil gerar 1.500 linhas; o revisor não consegue revisar 1.500 linhas direito.
- **Você revisou antes**: nunca peça revisão de algo que você mesmo não leu e entendeu ([[Revisão de Código Gerado por IA]]).
- **Descrição clara**: o que muda, por quê, como testar, decisões tomadas. Se uma parte veio da IA e você não tem certeza de algo, **diga** ("a regex foi sugerida pela IA; testei com estes casos").
- **Responda pelas escolhas**: "a IA fez assim" não é resposta numa revisão. Se você não sabe por que está assim, descubra antes de abrir o PR.

## A IA ajudando o time

Usos que costumam ser bem-vindos:
- **Primeira passada de revisão**: um agente revisor aponta problemas óbvios antes da revisão humana, que fica livre pra olhar o que importa (design, regras de negócio) ([[Code Review]]).
- **Documentação**: rascunho de README, de ADR, de descrição de PR, de changelog, sempre revisado.
- **Entender código legado**: "explique este módulo" em vez de passar uma tarde lendo sozinho ([[Ler Código de Outras Pessoas]]).
- **Testes**: gerar casos de teste a partir de critérios, aumentando a cobertura de código antigo.
- **Comunicação**: revisar a clareza de uma mensagem difícil, ou o inglês de uma issue.

E alguns cuidados de convivência:
- Não cole a resposta da IA como se fosse sua opinião numa discussão técnica; dê a sua, com os argumentos que você entende.
- Não use IA pra responder revisões no automático. O revisor gastou tempo lendo o seu código; responda você.

> [!warning] Erro comum
> Abrir um PR de 40 arquivos gerado num único pedido ao agente, com a descrição "implementa a feature X", e pedir revisão. O revisor não tem como avaliar, aprova no escuro ou devolve tudo, e você perde a confiança do time. Quebre em PRs pequenos, cada um revisado por você, com descrição e forma de testar.

## Resumo

- A IA é uma ferramenta da empresa: use as aprovadas, com a conta certa, e siga as regras.
- Nunca mande dados pessoais nem segredos; na dúvida sobre o que pode, pergunte.
- PRs pequenos, revisados por você antes, com descrição clara; responda pelas escolhas.
- IA ajuda bem em revisão preliminar, documentação, entender legado, testes e comunicação.
- Sua opinião e suas respostas de revisão são suas, não da IA.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Liste as quatro perguntas que você faria no primeiro dia sobre o uso de IA na empresa.
2. Pode ou não pode, numa empresa com uma ferramenta aprovada: (a) colar um trecho de código interno na ferramenta aprovada; (b) colar um log com CPFs de clientes; (c) usar seu chat pessoal pra revisar o código da empresa; (d) pedir à ferramenta aprovada um rascunho da descrição do PR?
3. Um revisor perguntou por que você usou `reduce` em vez de um laço. Você não sabe, a IA escreveu assim. Como responder?
4. Divida em PRs menores: "implementa o sistema de denúncias com painel de moderação, notificações por e-mail e punição automática".
5. Escreva a descrição de um PR em que uma regex foi sugerida pela IA.

> [!success]- Gabarito
> 1. Quais ferramentas são aprovadas (e com que conta)? O que pode e o que não pode ser enviado a elas? Há regras de licença? É preciso sinalizar o uso de IA nos PRs?
> 2. (a) pode, se a política permitir código interno; (b) não pode (dados pessoais); (c) não pode; (d) pode.
> 3. Ser honesto e responder depois de entender: "Boa pergunta: eu aceitei a sugestão sem pesar a alternativa. Olhando agora, o laço é mais legível aqui; vou trocar" (ou defender o `reduce` com um motivo real).
> 4. Por exemplo: (1) modelo e `POST /denuncias`; (2) listagem e ações no painel de moderação; (3) notificações por e-mail; (4) regras de punição automática. Cada um com testes e descrição.
> 5. Algo como: "Adiciona validação do nick com a regex `^[A-Za-z0-9_]{3,16}$`. A regex foi sugerida por IA; conferi com os casos `Ana_Suporte` (ok), `ab` (curto), `nick com espaço` e `ação` (inválidos), cobertos em `nick.test.ts`. Como testar: `npm test -- nick`."

## Me teste

> [!question]- O que você precisa descobrir antes de usar IA numa empresa?
> Quais ferramentas são aprovadas, com que conta, o que pode ser enviado a elas, as regras de licença e se é preciso sinalizar o uso.

> [!question]- Por que PRs pequenos são ainda mais importantes com código gerado por IA?
> Porque a IA gera muito código rápido, e revisores só conseguem revisar bem mudanças pequenas e focadas.

> [!question]- "A IA fez assim" é uma boa resposta numa revisão? Por quê?
> Não: você é responsável pelo código que envia; precisa entender e justificar as escolhas, ou mudá-las.

> [!question]- Como as práticas de [[GitHub e Pull Requests]] se aplicam a PRs com código assistido por IA?
> As mesmas: PR pequeno e focado, descrição com o que, por que e como testar, e revisão própria antes de pedir a dos outros.

> [!question]+ Um bug em produção tem um log com e-mails e telefones de clientes. Você quer ajuda da IA pra entender o erro. O que fazer?
> - a) Colar o log inteiro no seu chat pessoal
> - b) Remover ou mascarar os dados pessoais e usar a ferramenta aprovada pela empresa
> - c) Colar na ferramenta aprovada sem mexer
> - d) Mandar o log por e-mail pra um amigo que entende de IA
>
> > [!check]- Resposta
> > **b)** Dados pessoais não devem sair, nem pra ferramenta aprovada, sem necessidade; o erro quase sempre se entende com os dados mascarados.

## Conexões

**Antes:** [[Agentes em Paralelo e Git Worktrees]], [[GitHub e Pull Requests]] · **Depois:** [[API de LLMs]] · **Relacionados:** [[Code Review]], [[Ética Profissional]], [[Gestão de Secrets]]
