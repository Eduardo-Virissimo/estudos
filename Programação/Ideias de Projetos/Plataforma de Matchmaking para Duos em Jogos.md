---
tipo: projeto
importancia: alta
tempo: 10 semanas (1h por dia)
revisao: 45 min
pre-requisitos:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Async e Await]]"
relacionados:
  - "[[Site de Roadmap para o Vault de Estudos]]"
tags:
  - programacao/projetos
---

# Plataforma de Matchmaking para Duos em Jogos

> [!abstract] Por que isso importa
> Este é o projeto dos Estágios 4 e 5 do [[Roadmap]], e o mais importante do seu portfólio pra primeira vaga. Uma vaga júnior de TypeScript pede exatamente isto: uma tela em React conversando com uma API REST, banco relacional, login seguro e o sistema no ar com deploy automático. Um projeto completo e publicado, sobre um tema que você conhece, rende uma conversa de entrevista muito melhor que um clone de tutorial.

## O que você vai construir

Um "Tinder de duos": jogadores de League of Legends, Valorant e outros jogos encontram parceiros compatíveis. O usuário cria um perfil por jogo (rank, função, região, idioma, horários e estilo: casual, ranqueada ou competitivo), busca outros jogadores com filtros e curte quem interessa. Quando os dois se curtem, dá **match**, e cada um passa a ver o nick do Discord do outro pra combinar a partida.

A busca é uma requisição comum à sua API:

```http
GET /jogadores?jogo=valorant&regiao=br&estilo=ranqueada&pagina=1
Authorization: Bearer eyJhbGciOi...
```

```json
{
  "pagina": 1,
  "total": 42,
  "itens": [
    { "id": 7, "nick": "Sova_do_Sul", "rank": "Ouro 2", "funcao": "iniciador", "horarios": ["noite"] }
  ]
}
```

O projeto tem duas partes que andam juntas. O **front-end** é um app React (Vite) com as telas de login, cadastro, meu perfil, busca e matches. O **back-end** é uma API em Node com Express ou Fastify, PostgreSQL e Prisma. As duas ficam no mesmo repositório, `duos`, nas pastas `web/` e `api/`.

## Requisitos

**Obrigatórios (MVP, Estágio 4)**
- [ ] cadastro e login com e-mail e senha; a senha é guardada como hash, nunca em texto
- [ ] rotas protegidas por JWT: sem token, `401`; mexer no perfil de outra pessoa, `403`
- [ ] perfil por jogo, com criar, ver, editar e apagar
- [ ] busca de jogadores com filtros (jogo, região, idioma, estilo) e paginação
- [ ] curtir um jogador; curtida recíproca vira match; curtir duas vezes não duplica
- [ ] lista "Meus matches" com o nick do Discord de cada um
- [ ] toda entrada validada com Zod, com erro `400` e mensagem clara
- [ ] front-end responsivo, usável no celular
- [ ] seed que cria 30 jogadores de exemplo, pra demonstrar sem cadastrar ninguém

**Obrigatórios (no ar, Estágio 5)**
- [ ] API e banco sobem com `docker compose up`
- [ ] push na `main` roda os testes no GitHub Actions e, se passarem, faz o deploy
- [ ] rota `/health` e logs estruturados que você consegue ler quando algo quebra

**Extras (se sobrar tempo)**
- [ ] chat em tempo real entre quem deu match (WebSockets), no lugar do nick do Discord
- [ ] bloquear e denunciar jogador
- [ ] status "disponível agora" e avaliação depois da partida
- [ ] nota de compatibilidade (horários em comum, funções que se completam) ordenando a busca
- [ ] refresh token e limite de tentativas de login
- [ ] domínio próprio

Fora do escopo, mesmo como extra: integração com Riot, Steam ou Discord, trios e times, torneios, app mobile. São ótimas ideias, mas cada uma é um projeto inteiro.

## Etapas

### Etapa 1: planejar antes de codar
Escreva de 8 a 12 histórias de usuário ("Como jogador, quero filtrar por região pra achar gente com ping bom"), coloque num quadro Kanban no GitHub Projects e desenhe o diagrama ER: `usuarios`, `perfis_jogo`, `curtidas`. Registre a escolha da stack num ADR curto. Usa: [[Requisitos e User Stories|User Stories]], [[Scrum e Kanban|Backlog]], [[Scrum e Kanban|Kanban]], [[Modelagem e Diagrama ER]], [[Documentação|ADR (Architecture Decision Record)]].
**Pronta quando:** o quadro tem as histórias em ordem de prioridade e o diagrama ER está no README.

### Etapa 2: API e banco
Suba o PostgreSQL com Docker Compose, crie as tabelas com migrations do Prisma e escreva o seed. Separe rotas, controllers e acesso ao banco em pastas. Usa: [[Servidor HTTP com Node.js]], [[Rotas e Controllers]], [[Organização de Pastas de um Projeto]], [[PostgreSQL]], [[PostgreSQL|SQL]], [[ORM e Prisma|ORM]], [[ORM e Prisma|Prisma]], [[Migrations e Seeds|Migrations]], [[Migrations e Seeds|Seeds]], [[Chaves e Constraints|Chave Primária]], [[Chaves e Constraints|Chave Estrangeira]], [[Chaves e Constraints|Constraints]], [[Variáveis de Ambiente]], [[Docker Compose]].
**Pronta quando:** `npx prisma migrate dev` e o seed rodam do zero, e `GET /jogadores` devolve os 30 jogadores em JSON.

### Etapa 3: cadastro e login
Cadastro com hash da senha (bcrypt ou Argon2), login que devolve um JWT e um middleware que confere o token. Erros passam por um tratador central com o status certo. Usa: [[Autenticação]], [[Autorização e RBAC|Autorização]], [[Hash de Senha (bcrypt e Argon2)]], [[JWT e Refresh Token|JWT]], [[Middlewares]], [[Validação com Zod]], [[Tratamento de Erros na API]], [[Status Codes]], [[HTTP|Headers]], [[HTTP]].
**Pronta quando:** sem token a rota protegida devolve `401`, e no banco a senha aparece só como hash.

### Etapa 4: perfil e busca
CRUD do perfil de jogo e a busca com filtros e paginação. Crie índices nas colunas filtradas e traga o usuário junto do perfil numa consulta só. Usa: [[REST]], [[CRUD em SQL|CRUD]], [[Paginação e Filtros]], [[JOIN]], [[Índices e EXPLAIN|Índices]], [[Problema N+1]], [[SQL Injection]].
**Pronta quando:** a busca combina os quatro filtros, devolve 20 por página, e editar o perfil de outro usuário devolve `403`.

### Etapa 5: curtidas e match
Tabela `curtidas` com restrição única no par (quem curtiu, quem foi curtido). Ao curtir, grave a curtida e confira se existe a recíproca dentro de uma transação. Aqui começam os testes: escreva testes de integração do login e da curtida, que são as regras que não podem quebrar. Usa: [[Transações e ACID|Transações]], [[Chaves e Constraints|Constraints]], [[Testes de Integração]], [[Vitest]], [[Testes de Integração|Supertest]].
**Pronta quando:** A curte B e B curte A, os dois veem o outro em "Meus matches", curtir de novo não cria linha duplicada, e um teste automatizado prova as três coisas.

### Etapa 6: o front-end
Telas de login, cadastro, perfil, busca e matches. Os dados vêm da API com TanStack Query; o token vai no header `Authorization`. Configure o CORS na API pra aceitar só a origem do seu front. Usa: [[Vite]], [[React]], [[Componentes e Props]], [[Estado e Hooks]], [[Formulários no React]], [[TanStack Query]], [[Roteamento no Front-end]], [[Fetch API]], [[JSON]], [[HTML Semântico]], [[CSS Básico]], [[Flexbox e Grid]], [[Tailwind CSS]], [[Design Responsivo]], [[CORS]], [[XSS e Sanitização|XSS]].
**Pronta quando:** dá pra cadastrar, montar o perfil, buscar, curtir e ver o match pelo navegador, inclusive no celular.

### Etapa 7: colocar no ar (Estágio 5)
Escreva o Dockerfile da API, um workflow que roda os testes a cada push e faz o deploy numa plataforma PaaS, com os segredos fora do código. Adicione `/health`, logs estruturados e um serviço de rastreamento de erros. Usa: [[Docker]], [[Docker|Dockerfile]], [[Docker Compose|Volumes]], [[CI e CD com GitHub Actions|CI/CD]], [[CI e CD com GitHub Actions|GitHub Actions]], [[Deploy]], [[Deploy|Deploy em PaaS]], [[Ambientes (dev, staging, prod)]], [[Gestão de Secrets]], [[Deploy|Health Check]], [[Logs|Logs Estruturados]], [[Observabilidade|Logs Centralizados]], [[Rastreamento de Erros]], [[Observabilidade|Monitoramento]], [[Rollback e Estratégias de Deploy|Rollback]].
**Pronta quando:** um push na `main` com teste quebrado não chega a produção, um push correto chega sozinho, e a URL pública está no README.

### Etapa 8: extras
Um de cada vez, cada um numa branch com PR. Usa: [[WebSockets e SSE|WebSockets]], [[JWT e Refresh Token|Refresh Token]], [[Rate Limiting]], [[Domínio e DNS na Prática]].
**Pronta quando:** cada extra feito está no ar e listado no README.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios funcionam na URL pública;
> - um amigo consegue se cadastrar, achar você na busca e dar match sem a sua ajuda;
> - o deploy acontece sozinho a cada push na `main` e para quando um teste falha.

## Como mostrar no portfólio

No README, coloque: o que é em uma frase, o link do site no ar, um GIF do fluxo "buscar, curtir, dar match", o diagrama ER, como rodar local com `docker compose up` e uma seção "Decisões" com três porquês: por que JWT, por que a transação na curtida, por que aqueles índices. Deixe um usuário de demonstração com a senha no README, pra quem avalia não precisar se cadastrar. Numa entrevista, conte o caminho de uma requisição: o clique no React, o middleware, a validação, a consulta e a resposta. É a pergunta que mais aparece pra vaga júnior full stack.

## Conexões

**Tópicos usados:** [[React]] · [[REST]] · [[PostgreSQL]] · [[ORM e Prisma|Prisma]] · [[JWT e Refresh Token|JWT]] · [[Validação com Zod]] · [[Docker]] · [[CI e CD com GitHub Actions|GitHub Actions]] · **Relacionados:** [[Gerenciador de Tarefas no Terminal]] · [[Site de Roadmap para o Vault de Estudos]]
