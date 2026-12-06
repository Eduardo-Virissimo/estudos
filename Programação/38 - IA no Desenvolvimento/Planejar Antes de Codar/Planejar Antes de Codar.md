---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Prompt Engineering]]"
  - "[[Requisitos e User Stories]]"
proximo: "[[Revisão de Código Gerado por IA]]"
relacionados:
  - "[[Documentação]]"
  - "[[TDD (Test Driven Development)]]"
  - "[[Agentes de Código]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Planejar Antes de Codar

> [!abstract] Por que isso importa
> Pedir "faz a feature X" e deixar a IA sair escrevendo funciona pra coisas pequenas. Em qualquer coisa maior, ela toma dezenas de decisões que você nem viu (nomes, estrutura, onde guardar, o que fazer no erro), e você descobre que discorda quando já são 15 arquivos alterados. Pedir um **plano**, revisar e só então executar é a prática que mais separa quem usa IA de forma profissional de quem faz *vibe coding*: aceitar tudo enquanto "parece que funciona".

**Ao final, você consegue:**
- pedir e revisar um plano antes de qualquer código;
- escrever uma especificação curta que guia a IA (e você) durante a execução;
- executar em passos pequenos e verificáveis.

## A planta antes da obra

O gancho: ninguém contrata um pedreiro e diz "constrói uma casa aí". Primeiro vem a **planta**: quantos quartos, onde fica a cozinha, por onde passa o encanamento. Mudar uma parede na planta custa uma borracha; mudar depois de levantada custa uma marreta. Com IA, o código sai tão rápido que dá a ilusão de que a marreta é barata. Não é: cada mudança grande depois gera mais código pra revisar, mais chance de bug e mais confusão.

## O fluxo: plano, revisão, execução

```text
1. ESPECIFICAR   o que você quer, com critérios de aceite (você escreve; a IA pode ajudar a melhorar)
2. EXPLORAR      a IA lê o código relevante e faz perguntas
3. PLANEJAR      a IA propõe: arquivos que mudam, abordagem, decisões, riscos, ordem dos passos
4. REVISAR       você lê o plano, questiona, corrige; só aprova o que entende e concorda
5. EXECUTAR      um passo de cada vez, com teste ou verificação ao final de cada um
6. CONFERIR      a especificação foi cumprida? os testes passam? o diff é o esperado?
```

Muitas ferramentas têm um **modo de planejamento**, em que a IA só lê e propõe, sem editar nada. Sem esse modo, basta pedir: "não escreva código ainda; leia os arquivos relevantes e proponha um plano".

## A especificação curta

Não precisa ser um documento formal. Um arquivo `specs/denuncias.md` com meia página já muda tudo:

```md
# Denúncias de jogadores

## Objetivo
Permitir que um jogador denuncie outro por comportamento tóxico, pra moderação revisar.

## Regras
- Só quem teve match com o denunciado pode denunciar.
- Uma denúncia aberta por par (denunciante, denunciado); repetir devolve 409.
- Motivo: um de `toxicidade | trapaca | perfil_falso | outro`; descrição de 10 a 500 caracteres.
- O denunciado NÃO é avisado.

## Fora do escopo (agora)
Painel de moderação, punições automáticas.

## Pronto quando
- POST /denuncias com os testes de: sucesso, sem match (403), repetida (409), motivo inválido (400).
- Migração cria a tabela `denuncias` com índice único parcial (só abertas).
```

A especificação serve três vezes: guia o plano da IA, vira o critério da sua revisão, e fica de documentação pro futuro ([[Documentação]]). Esse jeito de trabalhar tem nome: **desenvolvimento guiado por especificação** (*spec-driven*).

## Revisando o plano

Perguntas pra fazer a todo plano:
- Ele cumpre **todas** as regras da especificação? (Confira uma por uma.)
- Segue os **padrões** do projeto, ou inventa uma estrutura nova?
- Alguma decisão é **difícil de desfazer** (formato do banco, contrato da API)? Essa merece mais atenção.
- O que acontece nos **casos de erro**?
- Os passos são **pequenos** o bastante pra verificar cada um?

Discordou? Corrija o plano **antes** de executar. É o momento mais barato pra mudar de ideia.

## Executando em passos

Em vez de "executa o plano todo", vá passo a passo: a migração, depois o repository com teste, depois o service com teste, depois a rota. A cada passo, rode os testes e olhe o diff. Um erro no passo 2 descoberto no passo 2 é fácil; descoberto no passo 7, contamina tudo que veio depois. Escrever os testes antes (a partir dos critérios da especificação) combina perfeitamente com esse fluxo ([[TDD (Test Driven Development)]]).

> [!warning] Erro comum
> Aprovar o plano sem ler ("parece bom") e depois revisar só o resultado. O plano é curto e fácil de revisar; o diff de 600 linhas não é. Se você não tem opinião sobre o plano, é sinal de que não entendeu o problema bem o bastante: volte à especificação.

## Resumo

- A planta antes da obra: mudar no papel custa uma borracha; no código, uma marreta.
- Fluxo: especificar, explorar, planejar, revisar, executar em passos, conferir.
- Uma especificação curta (objetivo, regras, fora do escopo, pronto quando) guia a IA e a sua revisão.
- Revise o plano contra a especificação e os padrões do projeto; atenção às decisões difíceis de desfazer.
- Execute um passo por vez, com testes; vibe coding é aceitar tudo porque "parece funcionar".

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (60 min).** Implemente as denúncias do Duos com o fluxo completo: escreva a especificação (use a da nota como base e ajuste), peça um plano à IA sem deixar escrever código, revise e corrija o plano por escrito, e execute passo a passo, rodando os testes a cada passo.

> [!todo] Pronto quando
> - `specs/denuncias.md` existe no repositório, com objetivo, regras, fora do escopo e pronto quando;
> - o plano aprovado está salvo (no PR ou em `specs/`) com as correções que você fez nele;
> - todos os critérios de "pronto quando" têm teste passando;
> - o histórico de commits mostra os passos separados (migração, repository, service, rota).

> [!tip]- Dica
> Pra o pedido do plano: "Leia `specs/denuncias.md`, `rotas/curtidas.ts`, `services/curtidas.ts` e o schema do Prisma. Não escreva código. Proponha um plano com: arquivos que mudam, decisões (com alternativas), riscos e passos pequenos com o teste de cada um. Liste perguntas se algo estiver ambíguo."

> [!success]- Solução
> Um plano bem revisado costuma ficar assim:
> ```md
> 1. Migração: tabela `denuncias` (id, denunciante_id, denunciado_id, motivo, descricao, status, criada_em)
>    + índice único parcial (denunciante_id, denunciado_id) WHERE status = 'aberta'.   ← corrigido: o plano original usava UNIQUE total
> 2. Repository: criar + existeMatchEntre. Teste com banco de teste.
> 3. Service: regra do match (403), conflito P2002 → 409, validação. Testes unitários.
> 4. Rota POST /denuncias com exigirLogin + Zod. Teste de integração dos 4 casos.
> Decisão: o denunciado não é notificado (spec). Risco: abuso de denúncias → fora do escopo, anotar.
> ```
> O erro mais comum é deixar passar uma decisão de banco no plano (como o índice único total, que impediria uma segunda denúncia depois que a primeira foi encerrada); é a decisão mais cara de desfazer depois.

## Me teste

> [!question]- Por que pedir um plano antes de deixar a IA escrever código?
> Porque o plano expõe as decisões antes que virem código; corrigir no plano é rápido, e corrigir num diff grande é caro e arriscado.

> [!question]- O que uma especificação curta precisa ter?
> Objetivo, regras, o que está fora do escopo e os critérios de pronto.

> [!question]- O que é vibe coding, e qual o problema?
> Aceitar o código gerado sem entender, enquanto "parece funcionar"; o problema é acumular decisões e bugs que ninguém revisou.

> [!question]- Como os critérios de aceite de [[Requisitos e User Stories]] se encaixam nesse fluxo?
> Eles viram o "pronto quando" da especificação, guiam o plano e se transformam nos testes de cada passo.

> [!question]+ A IA apresentou um plano com 12 passos que você não entendeu direito. O que fazer?
> - a) Aprovar, ela sabe o que faz
> - b) Pedir pra executar tudo e revisar no final
> - c) Questionar os pontos que não entendeu e simplificar ou corrigir o plano antes de executar
> - d) Desistir da feature
>
> > [!check]- Resposta
> > **c)** Se você não entende o plano, não vai conseguir revisar o código. Questionar e ajustar agora é o momento mais barato.

## Conexões

**Antes:** [[Prompt Engineering]], [[Requisitos e User Stories]] · **Depois:** [[Revisão de Código Gerado por IA]] · **Relacionados:** [[Documentação]], [[TDD (Test Driven Development)]], [[Agentes de Código]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
