---
tipo: trilha
nome: Oficina
ordem: 4
sequencia: livre
---

# Oficina

> [!abstract] O que tem aqui
> Projetos pra construir, do primeiro app ao sistema com várias partes, em três níveis. Dentro de um nível a ordem é livre: escolha pelo que quer aprender ou pelo que quer mostrar.

| Nível | O que muda | Tamanho | Sinal de que dá pra subir |
|---|---|---|---|
| **1. Uma peça só** | uma tela, uma API ou um programa de terminal, sem login | 1 a 3 semanas (até 6 em *Estruturas de Dados do Zero*) | dois projetos com testes e README, um deles no ar |
| **2. Aplicação completa** | tela, API e banco juntos, com contas, tarefas em segundo plano e deploy | 2 a 4 semanas | um projeto no ar que outra pessoa usou sem ajuda |
| **3. Sistema de verdade** | várias pessoas ao mesmo tempo, dinheiro, tempo real, falha tratada como parte do plano | 4 a 10 semanas | não tem próximo nível: tem manter no ar |

**Escolher pela tecnologia:**

| | Nível 1 | Nível 2 | Nível 3 |
|---|---|---|---|
| **React e TypeScript** | [[Quadro Kanban]], [[Extrato Organizado]], [[Explorador do GitHub]], [[Comparador de Textos]], [[Campo Minado]] | [[App de Estudos com Markdown e Pomodoro]] | [[Quadro Kanban Colaborativo]] |
| **Node** | [[Encurtador de Links]] | [[Votação ao Vivo]], [[Divisor de Contas]] | [[Chat em Tempo Real]], [[Corretor de Código]] |
| **Next.js** | | [[Livro de Receitas]], [[Painel dos Municípios]] | [[Loja com Pagamento]] |
| **PHP e Laravel** | [[Mural de Recados em PHP]] | [[Agenda de Horários]], [[API de Tarefas em Laravel]] | [[Central de Chamados]] |
| **Java e Spring Boot** | [[Simulador de Financiamento em Java]] | [[Monitor de Sites]], [[Controle de Estoque]] | [[Carteira Digital]] |

**Dois jeitos de construir:**
- **Passo a passo:** [[Quadro Kanban]], [[Encurtador de Links]] e [[Monitor de Sites]] têm uma nota por etapa, com o código e o motivo de cada decisão. A seção *Confira* diz como saber que deu certo antes de seguir.
- **Só o plano:** os outros têm requisitos, a parte difícil, etapas e critério de pronto. O código fica por conta de quem faz.

**Pra não virar cemitério de repositório:** um projeto por vez, em repositório próprio, com README e commits desde a primeira etapa. Três projetos terminados valem mais que dez pela metade.

---

# Nível 1 · Uma peça só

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

## Projetos N1

> Os dois primeiros são os projetos dos Estágios 1 e 2 do [[Roadmap]].

- [ ] [[Gerenciador de Tarefas no Terminal]] — alta · Estágio 1: adicionar, listar, concluir e salvar em JSON.
- [ ] [[Estruturas de Dados do Zero]] — alta · Estágio 2: pilha, fila, hash table e árvore, com o Big O de cada uma.
- [ ] [[Extrato Organizado]] — alta · React: o CSV do banco vira gastos por categoria, sem sair do navegador.
- [ ] [[Explorador do GitHub]] — media · React: busca numa API de verdade, com rede lenta, limite e erro tratados.
- [ ] [[Comparador de Textos]] — media · React: um diff feito do zero, com programação dinâmica.
- [ ] [[Mural de Recados em PHP]] — media · PHP puro: formulário público, moderação e três ataques barrados.
- [ ] [[Simulador de Financiamento em Java]] — media · Java no terminal: Price e SAC com o centavo certo.
- [ ] [[Campo Minado]] — baixa · React: o clássico, com partida que se compartilha por link.

# Nível 2 · Aplicação completa

## Monitor de Sites

> Passo a passo em Java com Spring Boot. Um serviço que trabalha sozinho: confere, lembra do que viu e só avisa quando algo muda.

- [ ] [[Monitor 1 - Checar um Site]] — alta · medir resposta e tempo, e tratar site fora do ar como resultado, não como erro.
- [ ] [[Monitor 2 - Histórico e Alertas]] — alta · guardar cada checagem e avisar só quando a situação muda.
- [ ] [[Monitor 3 - Página de Status e Deploy]] — alta · mostrar o histórico numa página e subir tudo com Docker Compose.

## Projetos N2

> O primeiro é o projeto do Estágio 3 do [[Roadmap]].

- [ ] [[Gerenciador de Tarefas Profissional]] — alta · Estágio 3: o mesmo programa com testes, validação e erros tratados.
- [ ] [[Agenda de Horários]] — alta · Laravel: agendamento online que nunca marca dois no mesmo horário.
- [ ] [[Controle de Estoque]] — alta · Spring Boot: saldo que sempre bate com o histórico, e relatórios em SQL.
- [ ] [[Votação ao Vivo]] — media · Node: o público vota no celular e o resultado se mexe no telão.
- [ ] [[Divisor de Contas]] — media · Node e React: quem deve pra quem, com poucas transferências.
- [ ] [[Livro de Receitas]] — media · Next.js: conteúdo público rápido, com foto e busca por ingrediente.
- [ ] [[Painel dos Municípios]] — media · SQL em primeiro plano: dados do IBGE e perguntas respondidas por consulta.
- [ ] [[API de Tarefas em Laravel]] — media · a API do gerenciador, do jeito Laravel.
- [ ] [[Site de Roadmap para o Vault de Estudos]] — media · uma página que mostra o progresso das trilhas.
- [ ] [[App de Estudos com Markdown e Pomodoro]] — media · leitor de notas com cronômetro de foco.
- [ ] [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]] — media · Estágio 7: checar DNS, TLS, portas e cabeçalhos de um site autorizado.

# Nível 3 · Sistema de verdade

## Projetos N3

> Escolha um só e leve até o fim. O primeiro é o projeto do Estágio 4 do [[Roadmap]].

- [ ] [[Plataforma de Matchmaking para Duos em Jogos]] — alta · Estágio 4: aplicação web completa com login e busca.
- [ ] [[Loja com Pagamento]] — alta · Next.js: cobrar uma vez só e nunca vender o que acabou.
- [ ] [[Chat em Tempo Real]] — alta · Node: conversa que sobrevive a rede ruim e a servidor reiniciando.
- [ ] [[Carteira Digital]] — alta · Spring Boot: transferências simultâneas sem perder nem criar um centavo.
- [ ] [[Central de Chamados]] — media · Laravel: várias empresas no mesmo sistema, sem vazar nada entre elas.
- [ ] [[Quadro Kanban Colaborativo]] — media · o quadro do Nível 1, com várias pessoas mexendo ao mesmo tempo.
- [ ] [[Corretor de Código]] — media · Node e Docker: rodar código de estranhos com limite e isolamento.
- [ ] [[Desenvolvimento de Aplicativo para Leitura e Aprendizado Interativo]] — media · Estágio 8: leitura com perguntas geradas por IA.
- [ ] [[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões]] — media · conteúdo programado pra telas em lojas e recepções.
- [ ] [[Plataforma SaaS para Criação de RPGs Personalizados]] — baixa · criação de campanhas e fichas por assinatura.

# Treinos · Prática com prazo

## Treinos

> Não viram app: viram prática com data pra terminar.

- [ ] [[Treino de Live Coding]] — alta · quatro semanas, um problema por dia.
- [ ] [[Apresentar um Projeto em Inglês]] — media · contar um projeto em inglês, do roteiro à gravação.
