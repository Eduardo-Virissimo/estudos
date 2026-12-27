---
tipo: trilha
nome: Oficina
ordem: 4
sequencia: livre
---

# Oficina

> [!abstract] O que tem aqui
> Projetos **passo a passo**: uma nota por etapa, com o código, o motivo de cada decisão e como conferir se deu certo. No fim ficam os projetos que o [[Roadmap]] usa e os treinos.

**Comece pelo [[Registro de Home Office]].** É um sistema de empresa em Laravel, explicado do PHP instalado ao que muda em produção.

| Projeto | Tecnologias | Tamanho |
|---|---|---|
| [[Registro de Home Office]] | Laravel, Blade, Tailwind, MySQL | 8 etapas |
| [[Quadro Kanban]] | React, TypeScript | 3 etapas |
| [[Encurtador de Links]] | Node, TypeScript, SQLite, Docker | 4 etapas |
| [[Monitor de Sites]] | Java, Spring Boot, PostgreSQL, Docker | 3 etapas |

As suas ideias antigas estão na pasta `Ideias de Projetos`, na raiz do vault, com o texto original.

**Pra não virar cemitério de repositório:** um projeto por vez, em repositório próprio, com README e commits desde a primeira etapa. Três projetos terminados valem mais que dez pela metade.

---

# Passo a passo

## Registro de Home Office

> Um sistema interno com login, papéis, aprovação e relatório. Laravel, Blade, Tailwind e MySQL, com cada parte explicada.

- [ ] [[Home Office 1 - Ambiente e Projeto]] — alta · instalar o PHP, criar o projeto, ligar no MySQL e abrir a primeira página.
- [ ] [[Home Office 2 - Banco de Dados]] — alta · tabelas, models, relações e dados de exemplo.
- [ ] [[Home Office 3 - Login]] — alta · entrar, sair, travar quem tenta demais e montar o layout.
- [ ] [[Home Office 4 - Registrar os Dias]] — alta · o cadastro completo, com as regras da empresa.
- [ ] [[Home Office 5 - Avaliação do Gestor]] — alta · permissões, aprovar, recusar e avisar por e-mail.
- [ ] [[Home Office 6 - Pessoas e Senhas]] — alta · contas criadas pelo RH e senha definida por link.
- [ ] [[Home Office 7 - Relatório e CSV]] — alta · contar tudo com poucas consultas e exportar pro Excel.
- [ ] [[Home Office 8 - README, CI e Deploy]] — alta · testes a cada push, README e o que muda em produção.

## Quadro Kanban

> Passo a passo em React. Um front-end em que o estado importa: mover, desfazer e não perder nada ao recarregar.

- [ ] [[Kanban 1 - O Estado do Quadro]] — alta · modelar colunas e cartões e concentrar as mudanças num reducer testado.
- [ ] [[Kanban 2 - A Tela]] — alta · componentes, formulário e o quadro salvo no navegador.
- [ ] [[Kanban 3 - Arrastar, Teclado e Desfazer]] — alta · mover com o mouse e sem ele, e voltar atrás.

## Encurtador de Links

> Passo a passo em Node. Uma API pequena com tudo o que uma API grande tem: validação, banco, testes e deploy.

- [ ] [[Encurtador 1 - Regras e Banco]] — alta · gerar o código curto, validar a URL e guardar no SQLite.
- [ ] [[Encurtador 2 - API HTTP]] — alta · criar, redirecionar e consultar, com o status certo pra cada erro.
- [ ] [[Encurtador 3 - Testes e Limite de Uso]] — alta · testar a API inteira pela rede e segurar quem abusa.
- [ ] [[Encurtador 4 - Docker e Deploy]] — alta · empacotar, guardar o banco fora do contêiner e desligar sem perder requisição.

## Monitor de Sites

> Passo a passo em Java com Spring Boot. Um serviço que trabalha sozinho: confere, lembra do que viu e só avisa quando algo muda.

- [ ] [[Monitor 1 - Checar um Site]] — alta · medir resposta e tempo, e tratar site fora do ar como resultado, não como erro.
- [ ] [[Monitor 2 - Histórico e Alertas]] — alta · guardar cada checagem e avisar só quando a situação muda.
- [ ] [[Monitor 3 - Página de Status e Deploy]] — alta · mostrar o histórico numa página e subir tudo com Docker Compose.

# Projetos do Roadmap

## Projetos do Roadmap

> Estes têm só o plano, sem passo a passo. Ficam porque as notas de estudo apontam pra eles.

- [ ] [[Gerenciador de Tarefas no Terminal]] — alta · Estágio 1: adicionar, listar, concluir e salvar em JSON.
- [ ] [[Estruturas de Dados do Zero]] — alta · Estágio 2: pilha, fila, hash table e árvore, com o Big O de cada uma.
- [ ] [[Gerenciador de Tarefas Profissional]] — alta · Estágio 3: o mesmo programa com testes, validação e erros tratados.
- [ ] [[Plataforma de Matchmaking para Duos em Jogos]] — alta · Estágio 4: aplicação web completa com login e busca.
- [ ] [[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões]] — media · conteúdo programado pra telas em lojas e recepções.
- [ ] [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]] — media · Estágio 7: checar DNS, TLS, portas e cabeçalhos de um site autorizado.
- [ ] [[Desenvolvimento de Aplicativo para Leitura e Aprendizado Interativo]] — media · Estágio 8: leitura com perguntas geradas por IA.
- [ ] [[Site de Roadmap para o Vault de Estudos]] — media · uma página que mostra o progresso das trilhas.
- [ ] [[API de Tarefas em Laravel]] — media · a API do gerenciador, do jeito Laravel.

# Treinos · Prática com prazo

## Treinos

> Não viram app: viram prática com data pra terminar.

- [ ] [[Treino de Live Coding]] — alta · quatro semanas, um problema por dia.
- [ ] [[Apresentar um Projeto em Inglês]] — media · contar um projeto em inglês, do roteiro à gravação.
