---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Agentes de Código]]"
  - "[[LLMs]]"
proximo: "[[Segurança com Agentes]]"
relacionados:
  - "[[Documentação]]"
  - "[[Prompt Engineering]]"
  - "[[RAG]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Context Engineering

> [!abstract] Por que isso importa
> Prompt engineering é escrever bem o pedido. **Context engineering** é decidir **tudo** que a IA vê quando trabalha: as regras do projeto, os arquivos relevantes, a documentação, o histórico. Com agentes que trabalham sozinhos por vários passos, isso pesa mais que qualquer frase do pedido: um agente com o contexto certo segue os padrões do time; sem ele, escreve código genérico. E a ferramenta mais prática disso cabe num arquivo: o `AGENTS.md` (ou `CLAUDE.md`) na raiz do repositório.

**Ao final, você consegue:**
- explicar por que o contexto (e não só o pedido) decide a qualidade do trabalho do agente;
- escrever um arquivo de instruções de repositório útil e enxuto;
- escolher o que entra e o que fica de fora do contexto numa tarefa.

## A mochila do primeiro dia

O gancho: o estagiário talentoso chega no primeiro dia ([[Prompt Engineering]]). Você pode explicar as regras da casa toda vez que pedir algo, ou deixar na mesa dele uma **mochila com o essencial**: o manual de boas-vindas (como rodar o projeto, as convenções), o mapa do escritório (onde fica cada coisa) e as ferramentas certas. Mas se você enfiar na mochila **todos** os documentos da empresa, ele não acha nada. Context engineering é montar essa mochila: o necessário, nada a mais.

## O que compõe o contexto

Numa tarefa de um agente, a janela de contexto ([[LLMs]]) é dividida entre:
- as **instruções do sistema** da ferramenta;
- o **arquivo de instruções do repositório** (`AGENTS.md`, `CLAUDE.md`);
- o **seu pedido** e o histórico da conversa;
- os **arquivos lidos**, as **saídas de comandos** e os resultados de busca acumulados durante o trabalho.

Tudo compete pelo mesmo espaço e pela mesma atenção. Saídas enormes de comandos (um log de 5 mil linhas, um `npm install` verboso) ocupam espaço e distraem; uma conversa longa com tentativas erradas puxa o agente pra elas.

## O arquivo de instruções do repositório

É um Markdown na raiz que a ferramenta coloca no contexto de toda conversa. `AGENTS.md` é o nome adotado por várias ferramentas; o Claude Code lê o `CLAUDE.md` (que pode simplesmente apontar pro `AGENTS.md`). Um bom arquivo é **curto, específico e prático**:

```md
# Duos: instruções para agentes

## Como rodar
- `docker compose up -d` (Postgres e Redis), depois `npm run dev` em `api/` e em `web/`.
- Testes: `npm test` em `api/` (Vitest, precisa do banco de teste: `npm run db:test`).
- Antes de concluir qualquer tarefa: `npm run lint && npm run typecheck && npm test`.

## Arquitetura
- `api/src/rotas` → `services` → `repositories` (Prisma). Controllers não acessam o Prisma.
- Erros: lance `ErroApp`/`ErroValidacao`; o middleware `tratarErros` converte em resposta.
- Validação de entrada sempre com Zod em `api/src/schemas`.

## Convenções
- Código e nomes em português; commits em Conventional Commits.
- Sessão em Redis; o usuário logado está em `res.locals.usuario`. Nunca confie em ids do corpo.

## Não faça
- Não altere testes existentes para fazê-los passar; corrija o código.
- Não adicione dependências sem pedir.
- Não rode migrações em nada além do banco local.
```

O que **não** colocar:
- coisas que o agente descobre sozinho lendo o código (a lista de todos os arquivos);
- regras genéricas que valem pra qualquer projeto ("escreva código limpo");
- textos enormes que ninguém mantém. Se a regra mudar e o arquivo não, ele passa a ensinar errado.

Trate o arquivo como código: versionado, revisado e atualizado quando você corrige o agente pela segunda vez na mesma coisa. ([[Documentação]])

## Escolhendo o contexto de cada tarefa

- **Aponte os arquivos certos**: "siga o padrão de `rotas/curtidas.ts`" economiza a busca e evita que ele copie um arquivo antigo e ruim.
- **Traga a documentação que importa**: a página da biblioteca, na versão certa, quando a tarefa depende dela ([[Alucinações e Limites]]).
- **Uma tarefa por conversa**: ao trocar de assunto, comece uma conversa nova. Resquícios da tarefa anterior confundem.
- **Resuma em vez de arrastar**: numa tarefa longa, peça um resumo do estado atual e recomece a partir dele; muitas ferramentas também compactam o histórico sozinhas.
- **Filtre saídas**: peça pra rodar `npm test -- curtidas` em vez da suíte inteira com saída completa, ou pra mostrar só as falhas.

A mesma ideia de "buscar só o trecho relevante e colocar no contexto" é a base do [[RAG]], quando você constrói produtos com IA.

> [!warning] Erro comum
> Escrever um `AGENTS.md` de 800 linhas com tudo que você pensou, em letras maiúsculas e cheio de "NUNCA" e "SEMPRE". Regras demais competem entre si, ficam desatualizadas e o agente passa a segui-las de forma rígida e esquisita. Comece com o mínimo (como rodar, como testar, a arquitetura em 5 linhas, o que não fazer) e acrescente só quando um erro se repetir.

## Resumo

- Context engineering é montar a mochila do primeiro dia: o necessário, nada a mais.
- O contexto inclui instruções, o arquivo do repositório, o pedido, o histórico e tudo que o agente leu.
- `AGENTS.md`/`CLAUDE.md`: curto e específico: como rodar, como testar, arquitetura, convenções, o que não fazer.
- Aponte arquivos e documentação, uma tarefa por conversa, resuma tarefas longas, filtre saídas.
- Versione o arquivo e atualize quando corrigir o agente duas vezes na mesma coisa.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (30 min).** Escreva o `AGENTS.md` do Duos (e um `CLAUDE.md` que aponta pra ele, se usar o Claude Code). Depois, teste: numa conversa nova, peça ao agente uma tarefa pequena ("adicione o campo `idioma` no perfil, com validação e teste") e confira se ele seguiu as regras do arquivo sem você repetir nada no pedido.

> [!todo] Pronto quando
> - o arquivo tem: como rodar, como testar, a verificação antes de concluir, a arquitetura em poucas linhas, convenções e o que não fazer;
> - ele tem menos de 60 linhas e nenhuma regra genérica que valeria pra qualquer projeto;
> - na tarefa de teste, o agente usou Zod, o service, o `ErroApp` e rodou a verificação sem você pedir;
> - o que ele errou virou uma linha nova (ou mais clara) no arquivo.

> [!tip]- Dica
> Pra saber o que escrever, pense nas coisas que você explicaria a um colega novo no primeiro dia e que não estão óbvias no código: os comandos, a ordem das camadas, de onde vem o usuário logado, e as "armadilhas" do projeto.

> [!success]- Solução
> O exemplo da nota é uma boa base. Um ajuste comum depois do teste:
> ```md
> ## Banco
> - Mudança de schema = nova migração com `npx prisma migrate dev --name <descricao>`;
>   nunca edite migrações já aplicadas.
> ```
> (acrescentado porque, no teste, o agente editou uma migração antiga em vez de criar outra). O erro mais comum é escrever o arquivo uma vez e nunca mais atualizar; ele vale justamente por absorver as correções que se repetem.

## Me teste

> [!question]- Qual a diferença entre prompt engineering e context engineering?
> Prompt engineering é escrever bem o pedido; context engineering é decidir tudo que a IA vê na tarefa: regras do projeto, arquivos, documentação e histórico.

> [!question]- O que deve ter um bom `AGENTS.md`?
> Como rodar e testar, a verificação antes de concluir, a arquitetura em poucas linhas, as convenções e o que não fazer, de forma curta e específica.

> [!question]- Por que começar uma conversa nova ao trocar de tarefa?
> Porque o histórico da tarefa anterior ocupa contexto e pode confundir o agente com informações e tentativas que não se aplicam mais.

> [!question]- Como a janela de contexto, vista em [[LLMs]], explica por que contexto demais atrapalha?
> Tudo compete pelo mesmo espaço e pela mesma atenção; informação irrelevante dilui a importante e pode empurrar o agente pra caminhos errados.

> [!question]+ Qual destas linhas é a mais útil num `AGENTS.md`?
> - a) "Escreva código limpo e de qualidade"
> - b) "Antes de concluir, rode `npm run lint && npm run typecheck && npm test` em `api/`"
> - c) "Você é um programador sênior"
> - d) A lista completa de todos os arquivos do projeto
>
> > [!check]- Resposta
> > **b)** É específica do projeto, prática e dá ao agente uma verificação. As outras são genéricas (a, c) ou descobríveis lendo o projeto (d).

## Conexões

**Antes:** [[Agentes de Código]], [[LLMs]] · **Depois:** [[Segurança com Agentes]] · **Relacionados:** [[Documentação]], [[Prompt Engineering]], [[RAG]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
