---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Escolha de Modelos e Custo]]"
  - "[[Context Engineering]]"
proximo: "[[Agentes em Paralelo e Git Worktrees]]"
relacionados:
  - "[[Git Hooks]]"
  - "[[CI e CD com GitHub Actions]]"
  - "[[Sistemas Multiagente]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Customizando Agentes (Skills, Hooks e Subagentes)

> [!abstract] Por que isso importa
> Depois de um tempo usando um agente, você percebe que repete as mesmas instruções ("pra criar uma rota, siga estes 6 passos"), que esquece de rodar o formatter depois das edições, e que certas tarefas enchem a conversa de coisas que você não precisa ver. Os agentes modernos têm três mecanismos pra isso: **skills** (instruções reutilizáveis sob demanda), **hooks** (scripts que rodam automaticamente em momentos do ciclo do agente) e **subagentes** (auxiliares com contexto próprio). Os nomes variam entre ferramentas; os exemplos aqui usam o Claude Code. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar a diferença entre o arquivo de instruções, uma skill, um hook e um subagente;
- escrever uma skill simples e um hook de formatação;
- decidir quando delegar a um subagente.

## Receitas, alarmes e assistentes

O gancho: numa cozinha profissional,
- o **manual da casa** fica sempre à vista (o `AGENTS.md`/`CLAUDE.md`, [[Context Engineering]]);
- as **receitas** ficam no fichário e são abertas só quando o prato é pedido (as **skills**);
- os **alarmes e rotinas automáticas** disparam sozinhos: o forno apita, a lava-louças liga no fim do turno (os **hooks**);
- os **ajudantes** recebem uma tarefa separada ("descasque estas batatas") e voltam só com o resultado, sem encher a bancada do chef (os **subagentes**).

## Skills: instruções sob demanda

Uma skill é uma pasta com um `SKILL.md` (e, se quiser, scripts e modelos de apoio). O agente vê só o **nome e a descrição** de cada skill; quando a tarefa combina, ele carrega o conteúdo completo. Assim, dezenas de procedimentos ficam disponíveis sem ocupar o contexto o tempo todo.

```md
<!-- .claude/skills/nova-rota/SKILL.md -->
---
name: nova-rota
description: Use ao criar um endpoint novo na API do Duos (rota, schema, service, repository e testes).
---

# Criar uma rota nova

1. Schema Zod em `api/src/schemas/<recurso>.ts`.
2. Repository em `api/src/repositories/` (só Prisma aqui).
3. Service com as regras; erros com `ErroApp`/`ErroValidacao`.
4. Rota em `api/src/rotas/` com `exigirLogin` e `validar(schema)`; registre em `rotas/index.ts`.
5. Testes: unitários do service e de integração da rota (sucesso, 400, 401, 403/404).
6. Rode `npm run lint && npm run typecheck && npm test`.
```

Diferença pro `AGENTS.md`: o arquivo de instruções vale pra **toda** conversa; a skill, só quando a tarefa pede.

## Hooks: automação garantida

Hooks são comandos que a ferramenta roda **automaticamente** em eventos do ciclo do agente: antes de usar uma ferramenta, depois de editar um arquivo, quando ele termina. A diferença pra uma instrução: o modelo pode esquecer uma instrução; o hook **sempre** roda, porque quem executa é a ferramenta, não o modelo. É a mesma ideia dos [[Git Hooks]].

```json
// .claude/settings.json (trecho): formatar todo arquivo depois que o agente editar
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write" }
        ]
      }
    ]
  }
}
```

O hook recebe os detalhes do evento (como o arquivo editado) em JSON pela entrada padrão. Usos comuns: formatar e rodar o linter depois de edições; **bloquear** comandos perigosos antes de rodarem (um hook de "antes" pode negar a ação); avisar quando o agente termina.

## Subagentes: contexto separado

Um subagente é um agente auxiliar com **instruções e contexto próprios**, que o agente principal chama pra uma tarefa e de quem recebe só o resultado.

```md
<!-- .claude/agents/revisor-seguranca.md -->
---
name: revisor-seguranca
description: Revisa um diff procurando falhas de autorização, injeção e segredos. Use antes de abrir PRs.
tools: Read, Grep, Glob, Bash
---
Você revisa mudanças na API do Duos. Para cada rota alterada, confira: o usuário vem de
`res.locals.usuario` (nunca do corpo)? Há `exigir(permissao)` onde precisa? Entradas passam pelo Zod?
Responda com uma lista de achados, cada um com arquivo:linha e gravidade.
```

Vale a pena quando a tarefa:
- **lê muito** pra devolver pouco (varrer 40 arquivos pra achar onde algo é usado): o contexto principal fica limpo;
- pede um **ponto de vista separado** (um revisor que não "torce" pelo código que o agente principal acabou de escrever);
- pode rodar **em paralelo** com outras ([[Sistemas Multiagente]]).

Não vale pra tarefas pequenas: cada subagente começa do zero e gasta tokens se situando.

> [!warning] Erro comum
> Colocar no `AGENTS.md` (ou numa instrução) o que deveria ser um hook: "sempre rode o Prettier depois de editar". Às vezes o agente esquece, e você descobre no CI. O que **precisa** acontecer toda vez é automação (hook, Git hook, CI, [[CI e CD com GitHub Actions]]); instruções são pra orientar decisões.

## Resumo

- Manual da casa (`AGENTS.md`) sempre à vista; receitas (skills) abertas sob demanda; alarmes (hooks) automáticos; ajudantes (subagentes) com bancada própria.
- Skill: `SKILL.md` com nome e descrição; o conteúdo carrega só quando a tarefa combina.
- Hook: comando executado pela ferramenta em eventos; sempre roda, pode formatar, validar ou bloquear.
- Subagente: contexto e instruções próprios; bom pra ler muito e devolver pouco, revisões e paralelismo.
- O que precisa acontecer toda vez é hook ou CI, não instrução.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Instrução no `AGENTS.md`, skill, hook ou subagente? (a) "o projeto usa Vitest"; (b) os 8 passos pra criar uma migração nova com seed; (c) rodar o ESLint em todo arquivo editado; (d) procurar em todo o projeto os usos de uma função antes de renomeá-la; (e) bloquear qualquer `git push --force`.
2. Por que o agente não carrega o conteúdo de todas as skills no começo da conversa?
3. Qual a vantagem de um hook sobre uma instrução escrita?
4. Escreva o frontmatter (nome e descrição) de uma skill que cria componentes React no padrão do Duos.
5. Dê um exemplo de tarefa em que um subagente seria desperdício.

> [!success]- Gabarito
> 1. (a) instrução no `AGENTS.md`; (b) skill; (c) hook; (d) subagente (lê muito, devolve uma lista); (e) hook (de "antes", negando a ação) ou regra de permissão.
> 2. Pra não ocupar o contexto: ele vê só nome e descrição e carrega o conteúdo quando a tarefa combina.
> 3. O hook é executado pela ferramenta, sempre; a instrução depende de o modelo lembrar e decidir segui-la.
> 4. `name: novo-componente` e `description: Use ao criar um componente React no web/ do Duos (arquivo, props tipadas, estilo com Tailwind e teste).`
> 5. Renomear uma variável num arquivo, ou responder uma pergunta rápida; o subagente gastaria tokens se situando pra uma tarefa de segundos.

## Me teste

> [!question]- Qual a diferença entre o arquivo de instruções do repositório e uma skill?
> O arquivo de instruções entra em toda conversa; a skill fica disponível pelo nome e descrição e só é carregada quando a tarefa pede.

> [!question]- O que é um hook num agente de código?
> Um comando executado automaticamente pela ferramenta em eventos do ciclo do agente, como antes de usar uma ferramenta ou depois de editar um arquivo.

> [!question]- Quando vale usar um subagente?
> Quando a tarefa lê muito e devolve pouco, quando precisa de um ponto de vista separado ou quando pode rodar em paralelo.

> [!question]- Que semelhança há entre os hooks de agentes e os [[Git Hooks]]?
> Os dois rodam scripts automaticamente em momentos definidos de um ciclo (do agente ou do Git), garantindo verificações sem depender de memória.

> [!question]+ Você quer garantir que nenhum arquivo `.env` seja lido pelo agente. Qual o mecanismo mais confiável?
> - a) Escrever "não leia o .env" no `AGENTS.md`
> - b) Uma regra de permissão ou um hook que bloqueie a leitura antes de acontecer
> - c) Uma skill sobre segurança
> - d) Pedir com educação no início de cada conversa
>
> > [!check]- Resposta
> > **b)** É aplicado pela ferramenta, não depende do modelo lembrar. Instruções (a, d) podem ser esquecidas ou contornadas.

## Conexões

**Antes:** [[Escolha de Modelos e Custo]], [[Context Engineering]] · **Depois:** [[Agentes em Paralelo e Git Worktrees]] · **Relacionados:** [[Git Hooks]], [[CI e CD com GitHub Actions]], [[Sistemas Multiagente]]
