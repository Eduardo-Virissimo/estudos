---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Customizando Agentes (Skills, Hooks e Subagentes)]]"
  - "[[Branches, Merge e Conflitos]]"
proximo: "[[IA no Fluxo do Time]]"
relacionados:
  - "[[Agentes de Código]]"
  - "[[Docker Compose]]"
  - "[[Concorrência e Paralelismo]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Agentes em Paralelo e Git Worktrees

> [!abstract] Por que isso importa
> Enquanto um agente implementa uma feature, você fica esperando? Dá pra ter dois ou três agentes trabalhando ao mesmo tempo em tarefas diferentes, mas não na mesma pasta: um sobrescreveria os arquivos do outro, e as branches se misturariam. O `git worktree` resolve isso: várias cópias de trabalho do **mesmo** repositório, cada uma na sua branch, lado a lado. É também útil sem IA: revisar um PR sem largar o que você estava fazendo. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- criar, listar e remover worktrees;
- organizar agentes em paralelo, cada um isolado na sua worktree e branch;
- evitar os conflitos de portas, banco e merge que surgem com trabalho paralelo.

## Várias bancadas, um só estoque

O gancho: uma oficina com **um só estoque** de peças (o repositório Git, com todo o histórico), mas **várias bancadas** (as worktrees). Cada mecânico (agente) trabalha numa bancada, num carro (branch) diferente, sem esbarrar nos outros. Quando um termina, o carro dele vai pra revisão, e a bancada é liberada. Clonar o repositório três vezes seria ter três oficinas com três estoques: funciona, mas desperdiça espaço e os estoques ficam dessincronizados.

## Os comandos

```bash
# na pasta do repositório (duos/)
git worktree add ../duos-denuncias -b feat/denuncias     # nova pasta, nova branch a partir da atual
git worktree add ../duos-revisao origin/feat/bloqueio      # pasta pra revisar uma branch existente
git worktree list                                          # mostra todas as worktrees e suas branches
git worktree remove ../duos-denuncias                      # remove a pasta (a branch continua existindo)
git worktree prune                                         # limpa registros de worktrees apagadas na mão
```

Todas compartilham o mesmo `.git`: um commit feito numa worktree aparece no histórico das outras (um `git fetch` em uma serve pra todas). Uma regra: **a mesma branch não pode estar aberta em duas worktrees** ao mesmo tempo.

Repare que cada worktree é uma pasta nova: `node_modules` e `.env` (que estão no `.gitignore`) não vêm junto. Rode `npm install` e copie o `.env` local em cada uma.

## Agentes em paralelo

```text
duos/                 ← você, na main, revisando e integrando
duos-denuncias/       ← agente 1: feat/denuncias
duos-bloqueio/        ← agente 2: feat/bloqueio
duos-testes-e2e/      ← agente 3: test/e2e-login
```

Funciona bem quando as tarefas são **independentes** (mexem em partes diferentes do código) e cada uma tem **especificação e verificação próprias** ([[Planejar Antes de Codar]]). Algumas ferramentas de agente criam e gerenciam worktrees sozinhas.

Os conflitos que aparecem, e como evitar:
- **Portas**: duas APIs querendo a porta 3000. Use uma variável (`PORT=3001`) por worktree.
- **Banco de dados**: dois agentes rodando migrações diferentes no mesmo Postgres local se atropelam. Dê a cada worktree o seu banco (`duos_denuncias`, `duos_bloqueio`), ou um Compose com nome de projeto diferente ([[Docker Compose]]).
- **Conflitos de merge**: tarefas que tocam os mesmos arquivos (o schema do Prisma, o arquivo de rotas) vão conflitar na hora de juntar. Planeje a divisão pra minimizar a sobreposição e integre uma de cada vez.
- **Sua atenção**: o gargalo passa a ser a **revisão**. Três agentes produzindo e você revisando com pressa é pior que um agente bem revisado ([[Revisão de Código Gerado por IA]]).

> [!warning] Erro comum
> Rodar dois agentes **na mesma pasta** em tarefas diferentes. Um troca de branch e o outro passa a editar a branch errada; os arquivos de um são sobrescritos pelo outro; os testes de um quebram por causa da mudança pela metade do outro. Paralelismo exige isolamento, como em qualquer concorrência ([[Concorrência e Paralelismo]]): uma worktree (ou ambiente) por agente.

## Resumo

- Worktrees são várias bancadas com um só estoque: cópias de trabalho do mesmo repositório, cada uma numa branch.
- `git worktree add <pasta> -b <branch>`, `list`, `remove`; a mesma branch não abre em duas worktrees.
- Cada worktree precisa do seu `npm install` e `.env`.
- Agentes em paralelo: tarefas independentes, cada uma com especificação e verificação próprias.
- Isole portas e bancos; minimize sobreposição de arquivos; a revisão vira o gargalo.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/worktrees` (um repositório de teste com `git init`), porque criar e remover worktrees num projeto real pode confundir as suas branches.

### Exercícios

1. Crie um repositório de teste com um commit, adicione duas worktrees com branches novas, faça um commit em cada uma e rode `git log --all --oneline` na pasta original. O que aparece?
2. Tente criar uma terceira worktree com uma branch que já está aberta em outra. Qual erro aparece?
3. Por que o `node_modules` não aparece na worktree nova?
4. Duas worktrees do Duos vão rodar a API ao mesmo tempo. O que configurar pra elas não brigarem?
5. Que tipo de tarefas não deveriam ser feitas em paralelo por dois agentes?

> [!success]- Gabarito
> 1. Os commits das duas branches aparecem: todas as worktrees compartilham o mesmo repositório e histórico.
> 2. Um erro dizendo que a branch já está em uso (checked out) em outra worktree.
> 3. Porque está no `.gitignore`: a worktree só traz os arquivos versionados; é preciso rodar `npm install` nela.
> 4. Portas diferentes (`PORT`), bancos diferentes (ou projetos do Compose diferentes) e um `.env` próprio em cada uma.
> 5. Tarefas que tocam os mesmos arquivos (como o schema do banco) ou que dependem uma da outra; elas geram conflitos e retrabalho na integração.

## Me teste

> [!question]- O que é uma git worktree?
> Uma cópia de trabalho adicional do mesmo repositório, numa pasta separada e numa branch própria, compartilhando o histórico.

> [!question]- Por que usar worktrees em vez de clonar o repositório várias vezes?
> Porque compartilham o mesmo histórico e objetos: menos espaço, e commits e fetches ficam visíveis em todas, sem sincronizar clones.

> [!question]- Que recursos precisam ser isolados ao rodar agentes em paralelo?
> A pasta de trabalho (worktree e branch), as portas dos servidores e o banco de dados local.

> [!question]- Relacionando com [[Branches, Merge e Conflitos]]: o que acontece na hora de juntar o trabalho de dois agentes que editaram o mesmo arquivo?
> Conflitos de merge, que precisam ser resolvidos à mão; por isso convém dividir as tarefas pra minimizar a sobreposição.

> [!question]+ Qual comando cria uma worktree nova numa branch nova?
> - a) `git clone . ../duos-nova`
> - b) `git worktree add ../duos-nova -b feat/nova`
> - c) `git checkout -b feat/nova`
> - d) `git branch ../duos-nova`
>
> > [!check]- Resposta
> > **b)** Cria a pasta e a branch ao mesmo tempo. O `checkout -b` (c) cria a branch, mas na mesma pasta.

## Conexões

**Antes:** [[Customizando Agentes (Skills, Hooks e Subagentes)]], [[Branches, Merge e Conflitos]] · **Depois:** [[IA no Fluxo do Time]] · **Relacionados:** [[Agentes de Código]], [[Docker Compose]], [[Concorrência e Paralelismo]]
