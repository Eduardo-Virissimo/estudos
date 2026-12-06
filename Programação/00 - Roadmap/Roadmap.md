---
tipo: trilha
nome: Programação
---

# Roadmap de Programação

> [!abstract] Como usar este roadmap
> Cada tópico tem uma **importância**, pensando na primeira vaga:
> - **alta**: você usa toda semana ou cai em entrevista. Pratique até sair sem consultar.
> - **media**: aparece com frequência. Entenda bem e pratique uma vez.
> - **baixa**: saiba que existe e a ideia; aprofunde quando precisar. Não trave aqui.
>
> A importância de um tópico que já tem nota vem da própria nota. No topo de cada nota aparecem também o tempo pra estudar do zero e o tempo pra rever.

**Como seguir:**
- **Estágios em ordem.** Cada um usa o anterior; dentro dele, módulos e tópicos já estão na ordem sugerida.
- **Não precisa terminar tudo pra avançar.** Passou no critério *Pronto pra seguir* do estágio? Avance e volte quando precisar.
- **Cada estágio tem um projeto.** Os tópicos ensinam; o projeto fixa. As notas de projeto ficam em `Ideias de Projetos/`.
- **Marque um tópico só depois de praticar** (fez o desafio do Pratique da nota), não quando a nota existir.
- **Intercale:** 1 tópico do estágio atual + 1 de *Em paralelo* por semana. Misturar assuntos fixa mais que estudar um bloco só.
- **Linha de chegada júnior:** Estágios 1 a 5, *IA no Desenvolvimento* (Estágio 8), *Soft Skills* e *Carreira*, com 2 ou 3 projetos no ar. Os Estágios 6 e 7 e *Construindo com IA* são aprofundamento pra depois da primeira vaga, assim como os itens marcados *(pode pular pra júnior)*.
- Tópico sem nota aparece no painel como "sem nota". Clicar nele cria uma nota vazia; aplique o modelo (`Templates/Template.md`) antes de escrever.

---

# Estágio 1 · Primeiros passos

> **Objetivo:** Montar seu ambiente e escrever programas pequenos em TypeScript, versionados no Git.
> **Pronto pra seguir quando** você cria um projeto TypeScript do zero, escreve um programa com condições, laços e funções, e publica no GitHub.
> **Projeto do estágio:** o [[Gerenciador de Tarefas no Terminal]]: adicionar, listar, concluir e salvar em JSON, em TypeScript e publicado no GitHub.

## Ferramentas

> O ferramental do dia a dia de quem programa.

- [x] [[Terminal]] — alta · interface de linha de comando pra interagir diretamente com o sistema operacional.
- [ ] [[Bash]] — media · shell padrão em sistemas Linux/macOS, usado pra automatizar tarefas via linha de comando.
- [ ] [[PowerShell]] — media · shell e linguagem de script do Windows, mais poderoso que o CMD tradicional.
- [x] [[VS Code]] — alta · editor de código leve e extensível, um dos mais usados atualmente.
- [ ] [[Markdown]] — media · a formatação de texto de README, PR, issue e destas notas: títulos, listas, links, código e tabelas.
- [ ] [[Gerenciador de Pacotes]] — alta · ferramenta que instala e gerencia bibliotecas/dependências do projeto (ex: npm, pip, Maven).
- [ ] [[Linter]] — media · ferramenta que analisa o código em busca de erros e problemas de estilo automaticamente.
- [ ] [[Formatter]] — media · ferramenta que formata o código automaticamente seguindo um padrão (ex: Prettier).
- [ ] [[Regex]] — media · linguagem para descrever padrões de texto, usada em buscas e validações complexas.
- [ ] [[SSH]] — media · protocolo para acessar e controlar remotamente outro computador de forma segura.
- [ ] [[DevTools]] — alta · ferramentas embutidas no navegador para inspecionar, depurar e analisar performance de páginas web.
- [ ] [[Postman]] — media · ferramenta para testar e explorar APIs sem precisar escrever código.
- [ ] [[Insomnia]] — baixa · alternativa ao Postman, também usada para testar requisições de API.

## Fundamentos

- [ ] [[Lógica de Programação]] — alta · transformar um problema em passos que o computador executa, incluindo escrever a solução em pseudocódigo antes de codar.
- [ ] [[Variáveis e Tipos de Dados]] — alta · variáveis e constantes, os tipos (número, texto, booleano...) e como converter um no outro (`"10"` → `10`).
- [ ] [[Operadores e Expressões]] — alta · `+`, `==`, `&&`... e como combiná-los em expressões que resultam em um valor.
- [ ] [[Entrada e Saída]] — media · como o programa recebe dados (input) e mostra resultados (output) pro usuário.
- [ ] [[Estruturas Condicionais]] — alta · `if/else/switch`, permitem que o código tome decisões diferentes dependendo da situação.
- [ ] [[Estruturas de Repetição]] — alta · `for/while/do-while`, repetem um bloco de código várias vezes sem reescrevê-lo.
- [ ] [[Funções]] — alta · blocos reutilizáveis: como recebem parâmetros, executam uma tarefa e devolvem um retorno.
- [ ] [[Escopo]] — alta · define onde uma variável "existe" e pode ser acessada (local, global, de bloco).
- [ ] [[Recursão]] — media · função que chama a si mesma para resolver um problema quebrando-o em partes menores.
- [ ] [[Modularização]] — alta · dividir o código em arquivos/módulos menores e organizados por responsabilidade.
- [ ] [[Nomes e Comentários]] — alta · dar nomes claros a variáveis/funções e comentar o *porquê*, não o *o quê*.
- [ ] [[Ler Mensagens de Erro]] — alta · o que a mensagem diz, em qual arquivo e linha: o primeiro passo pra resolver qualquer erro sozinho (o Debugging completo vem no Estágio 3).
- [ ] [[Paradigmas de Programação]] — baixa · os "estilos" de programar: imperativo, orientado a objetos, funcional, declarativo.

## TypeScript

> Sua linguagem principal. Pratique os Fundamentos acima já nela; aqui entra o que é próprio do JavaScript/TypeScript. A mesma linguagem roda no navegador, no servidor e no terminal.

- [ ] [[JavaScript e TypeScript]] — alta · TypeScript é JavaScript com tipos: no fim vira JS, mas os tipos pegam erros antes de rodar.
- [ ] [[Node.js]] — alta · o ambiente que roda JavaScript/TypeScript fora do navegador, com o `npm` pra instalar pacotes.
- [ ] [[Configurando um Projeto TypeScript]] — alta · `npm init`, `tsconfig.json`, rodar com `tsx` e compilar com `tsc`.
- [ ] [[Tipos Básicos do TypeScript]] — alta · `string`, `number`, `boolean`, arrays, tuplas, e por que preferir `unknown` a `any`.
- [ ] [[Objetos e Arrays no JavaScript]] — alta · desestruturação, spread (`...`) e os métodos de array do dia a dia.
- [ ] [[Map e Set no JavaScript]] — media · as coleções nativas da linguagem: `Map` (chave-valor com qualquer tipo de chave) e `Set` (valores únicos).
- [ ] [[Datas e Fusos Horários]] — media · `Date`, UTC, formato ISO 8601 e `Intl`: guardar sempre em UTC e converter só na hora de mostrar.
- [ ] [[null e undefined]] — alta · a ausência de valor, `?.` e `??`, e o `strictNullChecks` que evita o erro mais comum do JS.
- [ ] [[Interfaces e Type Aliases]] — alta · descrever o formato de um objeto com `interface` e `type`.
- [ ] [[Union Types e Narrowing]] — alta · `string | number`, e como o TypeScript descobre o tipo certo depois de um `if`.
- [ ] [[Módulos ES (import e export)]] — alta · dividir o código em arquivos e importar só o que precisa.
- [ ] [[Classes no TypeScript]] — media · a sintaxe de classe com tipos: `constructor`, `private`, `readonly`. A teoria de OO vem no Estágio 3.
- [ ] [[Promises]] — alta · um valor que ainda vai chegar (ex: resposta de uma API); `then`/`catch` e `Promise.all`.
- [ ] [[Async e Await]] — alta · escrever código assíncrono como se fosse sequencial, com `try/catch` pra tratar o erro.
- [ ] [[Ler e Escrever Arquivos]] — media · o módulo `fs` do Node: salvar e carregar dados (ex: um JSON) no disco.
- [ ] [[Generics]] — media · funções e tipos que servem pra qualquer tipo sem perder a checagem (`Array<T>`).
- [ ] [[Utility Types]] — media · `Partial`, `Pick`, `Omit`, `Record`: tipos novos a partir dos que já existem.

## Git

> Sistema de controle de versão: registra o histórico de mudanças do código e permite trabalho em equipe.

- [ ] [[Git Básico]] — alta · repositório, `add`, `commit`, histórico e `.gitignore`: o ciclo do dia a dia.
- [ ] [[GitHub e Pull Requests]] — alta · hospedar repositórios, colaborar e propor mudanças com revisão de código.
- [ ] [[Branches, Merge e Conflitos]] — alta · trabalhar em paralelo numa branch, juntar com merge e resolver conflitos.
- [ ] [[Rebase e Cherry Pick]] — media · reescrever/reaplicar commits: histórico linear e trazer um commit específico de outra branch.
- [ ] [[Stash]] — media · guarda temporariamente mudanças não commitadas para trocar de branch sem perder o trabalho.
- [ ] [[Desfazendo Mudanças (Reset e Revert)]] — media · voltar atrás: `reset` move o ponteiro (pode apagar histórico), `revert` cria um commit que desfaz.
- [ ] [[Tags e Versionamento Semântico]] — media · marcar releases (`v1.0.0`) e numerar versões no padrão `MAJOR.MINOR.PATCH`.
- [ ] [[Conventional Commits]] — media · padrão de mensagem de commit (`feat:`, `fix:`, `docs:`) que deixa o histórico legível e permite gerar changelog.
- [ ] [[Git Flow]] — baixa · modelo de organização de branches (main, develop, feature, release, hotfix) para times.
- [ ] [[Git Hooks]] — baixa · scripts automáticos disparados em eventos do Git (ex: rodar testes antes de um commit).

---

# Estágio 2 · Pensar como programador

> **Objetivo:** Escolher a estrutura e o algoritmo certos e saber quanto eles custam.
> **Pronto pra seguir quando** você resolve exercícios fáceis/médios (LeetCode, Beecrowd) e explica o Big-O da sua solução.
> **Projeto do estágio:** o [[Estruturas de Dados do Zero]]: implementar do zero, em TypeScript, pilha, fila, hash table e árvore de busca, e resolver 30 exercícios anotando o Big-O de cada solução.

## Estruturas de Dados

> Formas de organizar dados na memória para acessá-los e manipulá-los de forma eficiente.

- [ ] [[Arrays]] — alta · lista de elementos armazenados em posições contíguas de memória, acessados por índice.
- [ ] [[Matrizes]] — media · "array de arrays", útil para representar tabelas, grades e imagens.
- [ ] [[Strings]] — alta · sequência de caracteres, tratada como um tipo especial de array na maioria das linguagens.
- [ ] [[Listas Ligadas]] — media · elementos (nós) conectados por ponteiros, permite inserção/remoção rápida sem realocar memória.
- [ ] [[Pilhas]] — media · estrutura LIFO (último a entrar, primeiro a sair), usada em undo, chamadas de função, etc.
- [ ] [[Filas]] — media · estrutura FIFO (primeiro a entrar, primeiro a sair), usada em filas de processamento e buffers.
- [ ] [[Deque]] — baixa · fila de duas pontas, permite inserir/remover tanto no início quanto no fim.
- [ ] [[Hash Table]] — alta · armazena pares chave-valor com acesso quase instantâneo via função de hash.
- [ ] [[Set]] — media · coleção de valores únicos, sem duplicatas, ótima pra checar existência rapidamente.
- [ ] [[Árvore Binária]] — media · cada nó tem no máximo 2 filhos, base para várias estruturas mais avançadas.
- [ ] [[Árvore Binária de Busca (BST)]] — media · árvore binária ordenada, onde busca, inserção e remoção são eficientes.
- [ ] [[Árvores Balanceadas (AVL e Rubro-Negra)]] — baixa · árvores de busca que se auto-balanceiam pra manter buscas rápidas sempre. *(pode pular pra júnior)*
- [ ] [[Heap (Estrutura de Dados)]] — media · árvore especial usada para sempre acessar rapidamente o maior/menor elemento (filas de prioridade).
- [ ] [[Trie]] — baixa · árvore especializada em armazenar strings, muito usada em autocomplete e correção ortográfica.
- [ ] [[Union-Find (Disjoint Set)]] — baixa · estrutura que gerencia grupos de elementos e verifica conexões, usada em grafos. *(pode pular pra júnior)*
- [ ] [[Grafos]] — media · conjunto de nós (vértices) conectados por arestas, modela redes, mapas, relações sociais, etc.

## Algoritmos

> Sequências de passos bem definidos para resolver um problema específico.

- [ ] [[Busca Linear]] — media · percorre elemento por elemento até encontrar o que procura; simples, mas lenta em listas grandes.
- [ ] [[Busca Binária]] — alta · divide a busca ao meio repetidamente em listas ordenadas; muito mais rápida que a linear.
- [ ] [[Ordenações Simples (Bubble, Selection, Insertion)]] — baixa · os três algoritmos didáticos de ordenação O(n²); ótimos pra entender a ideia, ruins pra listas grandes.
- [ ] [[Merge Sort]] — media · divide a lista, ordena as partes e depois junta tudo (divide e conquista); estável e previsível.
- [ ] [[Quick Sort]] — media · escolhe um "pivô" e particiona a lista ao redor dele; rápido na prática, muito usado.
- [ ] [[Heap Sort]] — baixa · usa a estrutura Heap para ordenar; garante desempenho consistente mesmo no pior caso.
- [ ] [[Ordenações sem Comparação (Counting, Radix)]] — baixa · ordenam contando/processando dígitos, sem comparar elementos; rápidos em casos específicos. *(pode pular pra júnior)*
- [ ] [[DFS (Busca em Profundidade)]] — media · explora um grafo/árvore indo o mais fundo possível antes de voltar.
- [ ] [[BFS (Busca em Largura)]] — media · explora um grafo/árvore nível por nível, útil pra achar o caminho mais curto sem peso.
- [ ] [[Dijkstra]] — baixa · encontra o caminho mais curto entre nós em grafos com pesos positivos (ex: rotas no GPS).
- [ ] [[Bellman-Ford e Floyd-Warshall]] — baixa · caminho mínimo com pesos negativos (Bellman-Ford) e entre todos os pares de nós (Floyd-Warshall). *(pode pular pra júnior)*
- [ ] [[Árvore Geradora Mínima (Kruskal e Prim)]] — baixa · dois jeitos de conectar todos os nós de um grafo com o menor custo total. *(pode pular pra júnior)*
- [ ] [[Divide and Conquer]] — media · estratégia de quebrar o problema em subproblemas menores, resolver e combinar os resultados.
- [ ] [[Backtracking]] — media · tenta soluções, e "volta atrás" quando percebe que o caminho não vai dar certo (ex: sudoku, N-rainhas).
- [ ] [[Programação Dinâmica]] — media · resolve problemas guardando resultados de subproblemas já calculados, evitando recomputação.
- [ ] [[Greedy]] — media · algoritmos gulosos, tomam sempre a melhor decisão local, esperando chegar a um bom resultado global.
- [ ] [[Sliding Window]] — media · técnica de manter uma "janela" que desliza sobre os dados, útil em problemas de subarray/substring.
- [ ] [[Two Pointers]] — media · usa dois ponteiros percorrendo a estrutura, muito usado em arrays ordenados e strings.
- [ ] [[Manipulação de Bits]] — baixa · operações de baixo nível (AND, OR, XOR, shifts) usadas para otimização e truques de performance.

## Complexidade

> Como medir o custo (tempo e memória) de um algoritmo conforme a entrada cresce.

- [ ] [[Big O]] — alta · como o custo de tempo e de memória cresce com a entrada (O(1), O(n), O(log n)...).
- [ ] [[Complexidade Amortizada]] — baixa · custo médio de uma operação ao longo de várias execuções (ex: array dinâmico que redimensiona). *(pode pular pra júnior)*
- [ ] [[Trade-offs Tempo x Espaço]] — media · decidir entre usar mais memória para ganhar velocidade, ou vice-versa.

## Live Coding

> Resolver um problema ao vivo, com alguém olhando: o formato de entrevista técnica mais comum pra júnior. Dá pra fazer junto com Estruturas de Dados e Algoritmos: o treino puxa só as notas que mais caem. Projeto do módulo: o [[Treino de Live Coding]], quatro semanas com um problema por dia.

- [ ] [[Como Funciona um Live Coding]] — alta · o que o entrevistador avalia, os formatos (algoritmo, tarefa prática, código existente, revisão) e como narrar o raciocínio.
- [ ] [[Roteiro de Live Coding]] — alta · os seis passos, do enunciado ao código testado: entender, exemplos, força bruta, otimizar, codar narrando, testar.
- [ ] [[Reconhecer o Padrão do Problema]] — alta · o sinal no enunciado que aponta pro mapa, dois ponteiros, janela, pilha, busca binária ou BFS/DFS.
- [ ] [[TypeScript para Live Coding]] — media · as linhas que têm que sair sem consultar e as armadilhas da linguagem que derrubam em entrevista.
- [ ] [[Quando Você Trava no Live Coding]] — alta · sair do branco sem ficar em silêncio, usar a dica do entrevistador e achar o bug com um trace.

---

# Estágio 3 · Código profissional

> **Objetivo:** Escrever código que outra pessoa consegue ler, testar e mudar sem medo.
> **Pronto pra seguir quando** seu projeto tem testes automatizados, erros tratados e você acha bugs com o debugger, não com `console.log`.
> **Projeto do estágio:** o [[Gerenciador de Tarefas Profissional]]: o gerenciador do Estágio 1 com testes (Vitest), erros tratados, validação, classes onde fizer sentido e um README.

## Clean Code

> Código que se lê como texto: nomes que explicam, funções pequenas e nada sobrando.

- [ ] [[Clean Code]] — alta · legibilidade, nomes que revelam a intenção e funções que fazem uma coisa só (Responsabilidade Única no nível da função).
- [ ] [[DRY, KISS e YAGNI]] — media · não repita lógica, prefira o simples e não construa o que ninguém pediu; e quando cada regra atrapalha.
- [ ] [[Code Smells e Refatoração]] — media · os sinais de código mal estruturado (função gigante, parâmetro demais, duplicação) e como melhorar sem mudar o comportamento.
- [ ] [[Ler Código de Outras Pessoas]] — alta · navegar num projeto que já existe: achar o ponto de entrada, seguir o fluxo e usar busca, testes e Git pra entender.

## Debugging

> Achar a causa de um bug com método, em vez de chutar.

- [ ] [[Debugging]] — alta · o processo: reproduzir, isolar, levantar hipótese e confirmar; inclui `git bisect` pra achar o commit que quebrou.
- [ ] [[Debugger no VS Code]] — alta · breakpoints, watch, passo a passo e call stack num programa Node/TypeScript, com source maps.
- [ ] [[Logs]] — alta · o que registrar e em qual nível (debug, info, warn, error), e logs estruturados em JSON com Pino.
- [ ] [[Profiling]] — baixa · descobrir onde o programa gasta tempo e memória antes de otimizar.

## Tratamento de Erros

> Falhar de um jeito previsível, sem derrubar o sistema e sem engolir o erro.

- [ ] [[Exceções e try-catch]] — alta · lançar e capturar erros, classes de erro próprias, `finally`, `cause` e o que fazer com erro que ninguém capturou.
- [ ] [[Validação com Zod]] — alta · checar dados que vêm de fora (arquivo, usuário, API) na borda do sistema e gerar o tipo TypeScript a partir do mesmo esquema.
- [ ] [[Retry, Timeout e Fallback]] — media · tentar de novo com backoff exponencial, não esperar pra sempre e ter um plano B quando a falha é temporária.

## Orientação a Objetos

> Organizar o código em objetos que juntam dados e comportamento. A sintaxe de classe você já viu em [[Classes no TypeScript]]; aqui entram as ideias.

- [ ] [[Orientação a Objetos]] — media · objeto, classe e abstração: quando modelar com objetos faz sentido em TypeScript e quando funções bastam.
- [ ] [[Encapsulamento]] — media · esconder o estado interno e expor só operações que mantêm o objeto válido.
- [ ] [[Herança e Polimorfismo]] — media · reaproveitar com `extends`, sobrescrever métodos e tratar objetos diferentes pela mesma interface.
- [ ] [[Interfaces e Classes Abstratas]] — media · contratos (`implements`) e classes-base que não se instanciam: quando usar cada um.
- [ ] [[Composição e Agregação]] — media · montar objetos a partir de outros ("tem um") em vez de herdar; por que o mercado prefere composição.

## Testes de Software

> Provar que o código funciona agora e continua funcionando depois de cada mudança.

- [ ] [[Testes Automatizados]] — alta · unitário, integração e E2E, a pirâmide de testes, testes de regressão e o que a cobertura (coverage) mede e não mede.
- [ ] [[Vitest]] — alta · escrever e rodar testes em TypeScript: `describe`, `it`, `expect`, `test.each` e o padrão Arrange-Act-Assert.
- [ ] [[Mocks e Stubs]] — media · trocar dependências reais (API, relógio, banco) por versões falsas controladas com `vi.fn`, `vi.mock` e fake timers.
- [ ] [[TDD (Test Driven Development)]] — media · o ciclo vermelho-verde-refatora: escrever o teste antes do código; e o BDD, que descreve comportamentos.

## Design de Software

> Princípios e padrões que deixam o código fácil de mudar. Aprenda a reconhecer; aplique só quando o problema pedir.

- [ ] [[SOLID]] — media · os cinco princípios de design orientado a objetos, com exemplo em TypeScript de cada um e a pergunta que cai em entrevista.
- [ ] [[Dependency Injection]] — media · receber as dependências de fora em vez de criá-las dentro; é o que torna o código testável.
- [ ] [[Padrões Criacionais (Factory, Builder e Singleton)]] — media · centralizar a criação de objetos; e por que o Singleton é o padrão mais criticado.
- [ ] [[Padrões Estruturais (Adapter, Facade e Decorator)]] — baixa · encaixar interfaces incompatíveis, simplificar um sistema complexo e adicionar comportamento sem mexer na classe.
- [ ] [[Padrões Comportamentais (Strategy, Observer e Command)]] — media · trocar algoritmo em tempo de execução, avisar interessados quando algo muda e transformar ações em objetos.
- [ ] [[Repository]] — media · uma camada que esconde de onde vêm os dados, separando regra de negócio do banco.

---

# Estágio 4 · Web: front-end e back-end

> **Objetivo:** Construir uma aplicação web completa: tela no navegador, API e banco de dados, com login e sem falhas de segurança básicas.
> **Pronto pra seguir quando** você tem uma tela em React conversando com uma API REST com CRUD, banco relacional, login com JWT e validação de entrada.
> **Projeto do estágio:** o MVP da [[Plataforma de Matchmaking para Duos em Jogos]]: cadastro, login, perfil com jogos e rank, e busca com filtros.

## HTTP e APIs

> Como cliente e servidor conversam na web.

- [ ] [[HTTP]] — alta · requisição e resposta, métodos, headers e corpo; ler e montar uma chamada com `curl` e no DevTools.
- [ ] [[Status Codes]] — alta · 2xx, 3xx, 4xx e 5xx: qual devolver em cada situação e o que cada um diz sobre onde está o erro.
- [ ] [[REST]] — alta · desenhar uma API por recursos e verbos, idempotência e como versionar sem quebrar quem já usa.
- [ ] [[CORS]] — media · por que o navegador bloqueia a chamada pra outra origem e como liberar do jeito certo no servidor.
- [ ] [[Webhooks]] — media · um sistema avisando o outro por HTTP quando algo acontece (ex: pagamento aprovado), com assinatura e reenvio.
- [ ] [[WebSockets e SSE]] — media · tempo real: conexão nos dois sentidos (WebSocket) ou só do servidor pro navegador (Server-Sent Events).
- [ ] [[Rate Limiting]] — media · limitar requisições por cliente pra evitar abuso, com o status 429 e os headers de limite.
- [ ] [[GraphQL e gRPC]] — baixa · as duas alternativas ao REST: o cliente pede exatamente os campos (GraphQL) e chamadas binárias rápidas entre serviços (gRPC).

## Formatos de Dados

> Como transformar dados em memória em texto (ou bytes) pra salvar ou mandar pela rede.

- [ ] [[JSON]] — alta · o formato da web: `JSON.parse`, `JSON.stringify` e o que se perde no caminho (datas, `undefined`, `BigInt`).
- [ ] [[YAML]] — media · o formato dos arquivos de configuração (Docker Compose, GitHub Actions) e suas pegadinhas de indentação.
- [ ] [[CSV]] — media · exportar e importar planilhas sem quebrar com vírgula, aspas e acento.
- [ ] [[XML, BSON e Protocol Buffers]] — baixa · o formato dos sistemas legados, o JSON binário do MongoDB e o formato compacto do gRPC.

## Front-end

> O que roda no navegador: estrutura, estilo e interatividade. Em TypeScript desde o começo.

- [ ] [[HTML Semântico]] — alta · estruturar a página com as tags certas (`header`, `main`, `button`), o que ajuda acessibilidade e SEO.
- [ ] [[CSS Básico]] — alta · seletores, cascata, especificidade e o box model (margin, border, padding).
- [ ] [[Flexbox e Grid]] — alta · os dois jeitos modernos de montar layout no CSS.
- [ ] [[Design Responsivo]] — alta · a mesma página funcionando no celular e no desktop (media queries, mobile first).
- [ ] [[Tailwind CSS]] — media · estilizar com classes utilitárias direto no HTML (`flex`, `p-4`), sem escrever arquivos CSS separados.
- [ ] [[DOM e Eventos]] — alta · como o JavaScript lê e altera a página e reage a cliques e digitação.
- [ ] [[Fetch API]] — alta · buscar dados de uma API pelo navegador, com `async/await`, tratamento de erro e loading.
- [ ] [[Web Storage]] — media · `localStorage` e `sessionStorage`: guardar dados simples no navegador (ex: tema escolhido) e o que nunca guardar ali.
- [ ] [[Vite]] — media · cria e roda o projeto front-end, com recarga instantânea, variáveis de ambiente e build de produção.
- [ ] [[Acessibilidade (a11y)]] — media · interface que funciona com teclado, leitor de tela e bom contraste.
- [ ] [[Performance Web]] — baixa · Core Web Vitals, Lighthouse, imagens otimizadas e carregamento sob demanda: a página abrir rápido.
- [ ] [[Testes E2E com Playwright]] — media · automatizar um navegador de verdade pra testar o fluxo completo, do login ao resultado na tela.

## React

> A biblioteca de interface mais pedida em vagas. Faça depois de DOM e Eventos e Fetch API.

- [ ] [[React]] — alta · o que o React resolve, JSX, o primeiro componente e como a tela se redesenha quando os dados mudam.
- [ ] [[Componentes e Props]] — alta · dividir a tela em peças, passar dados de pai pra filho e renderizar listas com `key`.
- [ ] [[Estado e Hooks]] — alta · `useState` e `useEffect`: dados que mudam, efeitos colaterais e as regras dos hooks.
- [ ] [[Formulários no React]] — media · inputs controlados, validação e envio (com React Hook Form + Zod).
- [ ] [[Estado Global no React]] — media · compartilhar dados entre telas distantes (usuário logado, tema) com Context ou Zustand.
- [ ] [[TanStack Query]] — media · buscar dados do servidor no React com cache, loading, erro e recarga automática, sem reinventar com `useEffect`.
- [ ] [[Roteamento no Front-end]] — media · várias "páginas" numa aplicação só (React Router), com parâmetros e rotas protegidas.
- [ ] [[Testing Library]] — media · testar componentes React do jeito que o usuário usa: encontrar pelo texto, clicar, digitar.
- [ ] [[Next.js]] — media · framework sobre o React com rotas por arquivo, renderização no servidor e API no mesmo projeto; muito pedido em vagas.

## Construindo uma API

> O lado do servidor: receber a requisição, aplicar as regras e responder. Em Node.js com TypeScript.

- [ ] [[Servidor HTTP com Node.js]] — alta · criar uma API com Express e entender o ciclo requisição → resposta.
- [ ] [[Rotas e Controllers]] — alta · ligar cada URL e verbo HTTP à função que trata a requisição, com parâmetros de rota e query.
- [ ] [[Middlewares]] — alta · funções que rodam antes da rota: autenticação, logs, leitura do corpo.
- [ ] [[Organização de Pastas de um Projeto]] — media · separar rotas, services (regras) e repositories (banco) pra a API não virar um arquivo gigante.
- [ ] [[Tratamento de Erros na API]] — alta · um formato padrão de resposta de erro (status, código, mensagem) e um middleware que captura tudo que escapar.
- [ ] [[Variáveis de Ambiente]] — alta · configurações e segredos fora do código (`.env`), validados na inicialização e diferentes em cada ambiente.
- [ ] [[Paginação e Filtros]] — media · devolver listas grandes em pedaços (`?page=2&limit=20`) e filtrar por parâmetros.
- [ ] [[Upload de Arquivos]] — media · receber arquivos via `multipart/form-data`, validar tipo e tamanho e salvar fora do banco.
- [ ] [[Testes de Integração]] — media · testar a API de verdade com Supertest: requisição HTTP, banco de teste e resposta conferida.
- [ ] [[Documentação com OpenAPI]] — baixa · descrever as rotas num arquivo padrão (Swagger) que gera uma página interativa pra testar a API.

## Banco de Dados

> Guardar, consultar e manter dados de forma organizada e confiável. O banco é o PostgreSQL; o código fala com ele pelo Prisma.

- [ ] [[PostgreSQL]] — alta · o que é um banco relacional e o SQL, subir o Postgres com Docker, o `psql`, tabelas e tipos de coluna.
- [ ] [[CRUD em SQL]] — alta · `INSERT`, `SELECT`, `UPDATE` e `DELETE` com `WHERE`, `ORDER BY`, `LIMIT` e `RETURNING`; e o `UPDATE` sem `WHERE` que apaga a sua tarde.
- [ ] [[Chaves e Constraints]] — alta · chave primária, chave estrangeira, `UNIQUE`, `NOT NULL`, `CHECK`, `ON DELETE` e a escolha entre UUID e auto-increment.
- [ ] [[Modelagem e Diagrama ER]] — alta · desenhar as tabelas e seus relacionamentos (1:1, 1:N, N:N com tabela intermediária) antes de criar o banco.
- [ ] [[JOIN]] — alta · combinar tabelas relacionadas numa consulta: `INNER`, `LEFT` e o erro de multiplicar linhas.
- [ ] [[GROUP BY e HAVING]] — media · agrupar e agregar (`COUNT`, `SUM`, `AVG`) e filtrar antes (`WHERE`) e depois (`HAVING`) de agrupar.
- [ ] [[Subconsultas, CTEs e Views]] — media · consultas dentro de consultas, o `WITH` que deixa SQL grande legível, `UNION` e consultas salvas como views.
- [ ] [[Normalização]] — media · organizar as tabelas pra não repetir dados (1FN, 2FN, 3FN) e quando desnormalizar de propósito.
- [ ] [[Índices e EXPLAIN]] — media · o índice que transforma uma consulta de segundos em milissegundos e o `EXPLAIN ANALYZE` que mostra se ele está sendo usado.
- [ ] [[Transações e ACID]] — media · tudo ou nada com `BEGIN`/`COMMIT`/`ROLLBACK`, as garantias ACID e os locks que evitam duas pessoas comprando o último item.
- [ ] [[ORM e Prisma]] — media · o que um ORM faz e o Prisma na prática: schema, cliente tipado, consultas e relações.
- [ ] [[Migrations e Seeds]] — alta · o "Git do schema" (mudanças versionadas e aplicadas em ordem) e os dados iniciais que todo mundo usa pra começar.
- [ ] [[Problema N+1]] — media · o bug de performance mais comum com ORM e a solução com eager loading (`include`).
- [ ] [[Soft Delete]] — baixa · marcar como apagado (`deleted_at`) em vez de remover, e o cuidado que isso exige em toda consulta.
- [ ] [[Backup e Restore]] — media · `pg_dump` e `pg_restore`, backup automático e, principalmente, testar se dá pra restaurar.
- [ ] [[Connection Pooling]] — baixa · reaproveitar conexões com o banco em vez de abrir uma por requisição, e o erro de "too many connections".
- [ ] [[Stored Procedures e Triggers]] — baixa · código que mora e roda dentro do banco; quando faz sentido e por que a maioria dos times evita. *(pode pular pra júnior)*
- [ ] [[Redis]] — media · banco em memória pra cache, sessões, filas e contadores, com expiração automática.
- [ ] [[NoSQL e MongoDB]] — media · bancos não relacionais (documento, chave-valor, grafo) e o MongoDB na prática; quando escolher em vez do Postgres.
- [ ] [[Replicação, Sharding e CAP]] — baixa · cópias do banco, dividir dados entre servidores, o teorema CAP e a consistência eventual. *(pode pular pra júnior)*

## Segurança

> As falhas que mais aparecem em aplicações web e como não cometê-las.

- [ ] [[OWASP Top 10]] — media · a lista das falhas mais críticas em aplicações web: o mapa do que estudar e checar.
- [ ] [[SQL Injection]] — alta · como uma entrada maliciosa vira comando no banco e por que consulta parametrizada resolve.
- [ ] [[XSS e Sanitização]] — media · script malicioso injetado na página de outro usuário, como o React protege e quando você mesmo abre a porta.
- [ ] [[CSRF]] — media · um site enganando o navegador logado a fazer uma ação por você, e as defesas (`SameSite`, token).
- [ ] [[Cabeçalhos de Segurança]] — media · CSP, HSTS e X-Frame-Options (contra clickjacking): headers que mandam o navegador bloquear ataques.
- [ ] [[Hash de Senha (bcrypt e Argon2)]] — alta · hash, salt e algoritmos lentos de propósito; por que nunca MD5 ou SHA-256 puro pra senha.
- [ ] [[Criptografia]] — baixa · simétrica, assimétrica e a diferença entre criptografar, fazer hash e codificar (Base64).
- [ ] [[Gestão de Secrets]] — alta · onde guardar senhas, chaves de API e tokens (nunca no código), e o que fazer quando um vaza.
- [ ] [[Auditoria de Dependências]] — media · checar pacotes com vulnerabilidades conhecidas (`npm audit`, Dependabot) e mantê-los atualizados.

## Autenticação e Autorização

> Saber quem é o usuário e o que ele pode fazer. Faça depois de HTTP e APIs e de Construindo uma API.

- [ ] [[Autenticação]] — alta · confirmar **quem** o usuário é: o fluxo de login, sessão × token e quando usar cada um.
- [ ] [[Cookies e Sessions]] — media · login guardado no servidor com um cookie de sessão, e os atributos `HttpOnly`, `Secure` e `SameSite`.
- [ ] [[JWT e Refresh Token]] — media · token assinado que o servidor confere sem guardar estado, e o refresh token que renova o acesso sem pedir senha.
- [ ] [[OAuth]] — media · "Entrar com Google": o fluxo de autorização, o que é OpenID Connect e o que o seu back-end precisa fazer.
- [ ] [[Recuperação de Senha]] — media · o fluxo de "esqueci a senha": token de uso único com validade curta, enviado por e-mail.
- [ ] [[Autorização e RBAC]] — alta · decidir **o que** cada um pode fazer: papéis, checar dono do recurso e o princípio do menor privilégio.

---

# Estágio 5 · Colocar em produção

> **Objetivo:** Levar o projeto do seu PC para um servidor, de forma automática e monitorada.
> **Pronto pra seguir quando** um push no GitHub roda os testes e faz o deploy sozinho, e você consegue ver os logs quando algo quebra.
> **Projeto do estágio:** colocar o Matchmaking no ar com Docker e deploy automático, e publicar o [[Site de Roadmap para o Vault de Estudos]], gerado sozinho a cada push.

## DevOps

> Do código no seu PC ao sistema no ar, de forma repetível.

- [ ] [[Linux para Servidores]] — media · o básico pra cuidar de um servidor (VPS): usuários, `systemd`, processos, onde ficam os logs e como atualizar.
- [ ] [[Docker]] — alta · empacotar a aplicação e suas dependências numa imagem que roda igual em qualquer máquina.
- [ ] [[Docker Compose]] — media · subir API, banco e Redis juntos com um arquivo só, com volumes pra guardar dados e rede entre os containers.
- [ ] [[CI e CD com GitHub Actions]] — alta · a cada push, rodar lint, testes e build sozinho (CI) e publicar a versão nova (CD).
- [ ] [[Deploy]] — alta · colocar a aplicação no ar numa PaaS (Render, Railway, Vercel): build, variáveis de ambiente, migrations e health check.
- [ ] [[Ambientes (dev, staging, prod)]] — media · cópias separadas do sistema pra desenvolver, testar e servir usuários, cada uma com sua configuração.
- [ ] [[Rollback e Estratégias de Deploy]] — baixa · voltar uma versão que quebrou e lançar sem derrubar nada (blue-green, canary, rolling).
- [ ] [[Domínio e DNS na Prática]] — media · comprar um domínio e apontar pro servidor (registros A, CNAME), com HTTPS automático.
- [ ] [[Nginx e Proxy Reverso]] — media · um servidor na frente da sua API cuidando de HTTPS, domínio e arquivos estáticos.
- [ ] [[Cloud Computing]] — media · IaaS, PaaS e SaaS, os serviços básicos da AWS e como não tomar um susto na fatura.
- [ ] [[Kubernetes]] — baixa · orquestrador de containers: escala, reinicia e distribui a aplicação entre servidores. *(pode pular pra júnior)*
- [ ] [[Infraestrutura como Código (IaC)]] — baixa · definir servidores e serviços em arquivos versionados (ex: Terraform), em vez de clicar no painel. *(pode pular pra júnior)*

## Observabilidade

> Saber o que está acontecendo com o sistema em produção antes do usuário reclamar.

- [ ] [[Observabilidade]] — media · logs centralizados, métricas, tracing, monitoramento de disponibilidade e alertas que valem a pena acordar.
- [ ] [[Rastreamento de Erros]] — media · ferramenta (ex: Sentry) que captura cada erro em produção com stack trace, usuário e contexto, e avisa você.

## Engenharia de Software

> Como times planejam, dividem e entregam o trabalho.

- [ ] [[Requisitos e User Stories]] — media · entender o que construir: requisitos, "Como X, quero Y, para Z" e critérios de aceite.
- [ ] [[Scrum e Kanban]] — media · os dois jeitos mais comuns de organizar o trabalho do time: sprints, cerimônias, backlog e quadro de fluxo.
- [ ] [[Estimativas]] — media · responder "quanto tempo leva?" sem chutar: quebrar a tarefa, story points e a margem do desconhecido.
- [ ] [[Débito Técnico]] — media · os atalhos que custam caro depois; como registrar, priorizar e pagar aos poucos.
- [ ] [[Documentação]] — media · README, guia de contribuição e ADR (o registro de uma decisão técnica e do porquê).

---

# Estágio 6 · Sistemas maiores

> **Objetivo:** Projetar sistemas que crescem: paralelismo, arquitetura e os trade-offs de cada escolha.
> **Pronto pra seguir quando** você justifica uma decisão de arquitetura (monólito × microsserviços, cache, fila) com prós e contras.
> **Projeto do estágio:** a [[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões|plataforma de conteúdo para TVs]]: várias telas atualizadas em tempo real, uploads grandes e processamento em fila.

## Programação Funcional

> Funções como peças de montar e dados que não mudam: o estilo que domina o JavaScript moderno.

- [ ] [[map, filter e reduce]] — alta · transformar, filtrar e resumir coleções sem laço, e quando o `reduce` deixa o código pior.
- [ ] [[Funções Puras e Imutabilidade]] — media · mesma entrada, mesma saída, sem efeito colateral; e criar cópias novas em vez de alterar o original.
- [ ] [[Closures]] — alta · a função que lembra das variáveis de onde nasceu: contadores, fábricas de função e o bug clássico do `var` no laço.
- [ ] [[Higher Order Functions e Currying]] — media · funções que recebem ou devolvem funções, e quebrar uma função de vários argumentos em várias de um.
- [ ] [[Memoization]] — media · guardar o resultado de uma função pra mesma entrada e não calcular de novo.

## Concorrência

> Fazer várias coisas "ao mesmo tempo" sem corromper os dados.

- [ ] [[Event Loop]] — alta · como o JavaScript faz várias coisas com uma thread só: call stack, fila de tarefas, microtasks e por que um laço pesado trava tudo.
- [ ] [[Concorrência e Paralelismo]] — media · intercalar tarefas × executá-las de verdade ao mesmo tempo; processos, threads e `worker_threads` no Node.
- [ ] [[Race Condition]] — media · o resultado que depende de quem chega primeiro (saldo, estoque, contador) e como operações atômicas resolvem.
- [ ] [[Mutex, Semáforos e Deadlock]] — baixa · travas pra acessar um recurso compartilhado e o impasse de duas tarefas esperando uma pela outra.

## Arquitetura de Software

> Como organizar as peças de um sistema quando ele cresce.

- [ ] [[MVC e Arquitetura em Camadas]] — media · separar apresentação, regra de negócio e dados; o padrão de quase todo framework web.
- [ ] [[Monólito e Microsserviços]] — media · um sistema só × vários serviços independentes: custos reais de cada um, e o API Gateway.
- [ ] [[Filas e Background Jobs]] — media · tirar tarefas lentas (e-mail, vídeo) da requisição com uma fila e um worker (ex: BullMQ com Redis).
- [ ] [[Object Storage]] — media · guardar arquivos num serviço próprio (S3, R2), com URL pré-assinada e upload em partes pra arquivos grandes.
- [ ] [[Event Driven e CQRS]] — baixa · componentes que reagem a eventos em vez de chamarem uns aos outros, e separar o modelo de leitura do de escrita.
- [ ] [[Clean Architecture e Hexagonal]] — baixa · manter a regra de negócio no centro, independente de framework e banco, com portas e adaptadores.
- [ ] [[DDD]] — baixa · (Domain-Driven Design) modelar o software com a linguagem do negócio: entidades, agregados e contextos.
- [ ] [[Circuit Breaker]] — baixa · parar de chamar um serviço que está falhando por um tempo, em vez de derrubar o sistema inteiro em cascata.

## Conceitos de Sistemas

> Termos que aparecem em toda conversa de arquitetura.

- [ ] [[Acoplamento e Coesão]] — media · o quanto um módulo depende de outro e o quanto as partes de um módulo combinam entre si.
- [ ] [[Escalabilidade e Disponibilidade]] — media · aguentar mais usuários (vertical × horizontal, servidor sem estado) e ficar no ar (o que "99,9%" significa).
- [ ] [[Cache]] — media · guardar um resultado pra não buscar de novo: onde colocar, por quanto tempo (TTL) e como não servir dado velho.
- [ ] [[Lazy Loading]] — media · carregar só quando precisa: imagens e código no front-end, relações no ORM.

---

# Estágio 7 · Por baixo dos panos

> **Objetivo:** Entender o que acontece entre o seu código e o hardware.
> **Pronto pra seguir quando** você explica o que acontece desde digitar uma URL até a página aparecer, passando por SO, rede e CPU.
> **Projeto do estágio:** a [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]: checar DNS, TLS, portas e cabeçalhos de um site autorizado.

## Sistemas Operacionais

> O software que gerencia o hardware e serve de base para todos os programas.

- [ ] [[Sistemas Operacionais]] — baixa · kernel, chamadas de sistema, escalonamento de processos e como processos conversam (IPC).
- [ ] [[Stack e Heap (Memória)]] — media · onde ficam as variáveis locais e onde ficam os objetos, e o que causa um "Maximum call stack size exceeded".
- [ ] [[Memória Virtual e Paginação]] — baixa · cada processo acha que tem a memória toda pra si; o SO mapeia isso pra RAM real em páginas.
- [ ] [[Garbage Collector]] — baixa · como o JavaScript libera memória sozinho e como você ainda consegue vazar memória.
- [ ] [[Sistema de Arquivos e Permissões]] — media · como arquivos e pastas são organizados e o `chmod 755` que decide quem lê, escreve e executa.
- [ ] [[Virtualização]] — baixa · máquinas virtuais × containers: o que cada um isola e por que o Docker é mais leve.

## Redes

> Como computadores se encontram e trocam dados.

- [ ] [[Camadas de Rede (TCP-IP e OSI)]] — media · o modelo de camadas que explica onde cada protocolo vive (aplicação, transporte, rede, enlace).
- [ ] [[Endereços IP e Sub-redes]] — media · IPv4, IPv6, IP público × privado e a notação CIDR (`10.0.0.0/24`).
- [ ] [[NAT, DHCP e Firewall]] — baixa · como a sua rede de casa compartilha um IP, recebe endereços sozinha e bloqueia o que não deve entrar.
- [ ] [[DNS]] — media · traduzir `site.com` em IP: registros A, CNAME, MX, TXT, TTL e por que "é sempre DNS".
- [ ] [[TCP e UDP]] — media · entrega garantida e em ordem × rápida e sem garantia; portas e o aperto de mão de três vias.
- [ ] [[HTTPS e TLS]] — media · como a conexão é criptografada e como o certificado prova que o site é quem diz ser.
- [ ] [[Versões do HTTP]] — baixa · HTTP/1.1, HTTP/2 (várias requisições numa conexão) e HTTP/3 (sobre UDP/QUIC): o que mudou e por quê.
- [ ] [[Load Balancer e CDN]] — media · distribuir requisições entre servidores e servir arquivos de perto do usuário.
- [ ] [[Ferramentas de Rede]] — media · `curl`, `dig`, `ping`, `traceroute`, `nc` e `nmap`: investigar DNS, portas e conexões na prática.
- [ ] [[O que Acontece ao Digitar uma URL]] — media · junta tudo: DNS, TCP, TLS, HTTP, servidor e renderização, do Enter até a página aparecer.

## Fundamentos da Computação

> Como o computador representa números e texto.

- [ ] [[Binário e Hexadecimal]] — media · bits, bytes, bases 2, 8 e 16, e números negativos em complemento de dois.
- [ ] [[Unicode e UTF-8]] — media · ASCII, Unicode e UTF-8: por que o "ç" vira "Ã§" e por que `"é".length` pode dar 2.
- [ ] [[Ponto Flutuante]] — media · por que `0.1 + 0.2` não dá `0.3` e por que dinheiro se guarda em centavos.

## Arquitetura de Computadores

> O hardware que executa o seu código.

- [ ] [[CPU e Execução de Instruções]] — baixa · registradores, clock, ciclo de instrução, pipeline e barramentos.
- [ ] [[Hierarquia de Memória]] — baixa · registradores, cache L1/L2/L3, RAM e SSD: quanto cada um demora e por que isso muda a performance.

## Compiladores

> Como o código que você escreve vira algo que o computador executa.

- [ ] [[Compilação e Interpretação]] — media · compilar antes × interpretar na hora, bytecode, máquina virtual e o JIT que deixa o JavaScript rápido.
- [ ] [[Lexer, Parser e AST]] — baixa · o caminho do texto até a árvore sintática, a mesma que o ESLint, o Prettier e o `tsc` usam.

## C (opcional)

> A linguagem que mostra na prática o que este estágio explica: memória, ponteiros e compilação, sem nada fazendo por você. Projeto sugerido: reescrever em C a lista em memória do [[Gerenciador de Tarefas no Terminal]] e comparar com a versão em TypeScript.

- [ ] [[C para Quem Sabe TypeScript]] — baixa · compilar com `gcc`, tipos e `sizeof`, structs e a linkagem, traduzido do que você já sabe.
- [ ] [[Ponteiros]] — baixa · endereços, `&` e `*`, arrays e strings terminadas em `\0`, e por que o JavaScript esconde isso de você.
- [ ] [[malloc e free]] — baixa · pedir e devolver memória do Heap à mão; vazamento de memória e uso depois do `free`.
- [ ] [[Depurando C com gdb e Valgrind]] — baixa · achar onde o programa quebrou (`gdb`) e onde a memória vazou ou foi corrompida (Valgrind).

## PHP (opcional)

> Uma segunda linguagem de back-end, das mais pedidas em vagas no Brasil (agências, e-commerce, sistemas internos). Dá pra estudar a partir do Estágio 4: aqui você aprende a linguagem sem framework, traduzindo do TypeScript que já sabe. Projeto sugerido: reescrever em PHP o [[Gerenciador de Tarefas no Terminal]] (só `add`, `list` e `done`, salvando em JSON), com classes, enum e autoload do Composer, e comparar com a versão em TypeScript.

- [ ] [[PHP para Quem Sabe TypeScript]] — media · a sintaxe do PHP traduzida do que você já sabe: `$variáveis`, strings, funções, `===` e o `strict_types`.
- [ ] [[Arrays no PHP]] — media · o array que é lista e dicionário ao mesmo tempo, `foreach` e as funções `array_*` com as suas pegadinhas.
- [ ] [[Recursos do PHP 8]] — media · tipos, `match`, enums, `readonly`, promoção no construtor e argumentos nomeados: o PHP moderno que o Laravel usa.
- [ ] [[Orientação a Objetos no PHP]] — media · classes, namespaces, interfaces, traits e exceções, do jeito que aparecem no código de um projeto Laravel.
- [ ] [[Composer]] — media · o npm do PHP: `composer.json`, `composer.lock`, `vendor/` e o autoload PSR-4.

## Laravel (opcional)

> O framework de PHP que o mercado usa: rotas, ORM, validação, login e testes já prontos. Faça depois do módulo *PHP* e de *Construindo uma API* e *Banco de Dados* (Estágio 4): os conceitos são os mesmos, aqui você aprende o jeito Laravel de fazer. Projeto do módulo: a [[API de Tarefas em Laravel]].

- [ ] [[Estrutura de um Projeto Laravel]] — media · criar o projeto, o que tem em cada pasta, o `artisan`, o `.env` e o caminho de uma requisição.
- [ ] [[Migrations, Seeders e Factories no Laravel]] — media · a estrutura do banco versionada e dados de teste gerados com um comando.
- [ ] [[Eloquent ORM]] — media · models, consultas, relacionamentos e o `with()` que evita o N+1.
- [ ] [[Rotas e Controllers no Laravel]] — media · `routes/api.php`, `apiResource`, route model binding, middlewares e API Resources pra formatar o JSON.
- [ ] [[Validação no Laravel]] — media · regras de validação e Form Requests: o 422 com os erros por campo, sem `if` espalhado.
- [ ] [[Autenticação com Laravel Sanctum]] — media · login com token pra API e policies pra garantir que cada usuário só mexe no que é dele.
- [ ] [[Testes no Laravel]] — media · testes de feature com Pest: requisição HTTP de verdade, banco limpo a cada teste.
- [ ] [[Blade]] — baixa · o template do Laravel pra páginas renderizadas no servidor; comum em sistemas legados e painéis internos.
- [ ] [[Filas e Jobs no Laravel]] — baixa · tirar tarefas lentas (e-mail, relatório) da requisição e rodar em segundo plano com um worker.

---

# Estágio 8 · IA no desenvolvimento · destaque

> **Objetivo:** Usar IA como ferramenta de trabalho e construir aplicações com modelos de linguagem.
> **Pronto pra seguir quando** você usa IA para acelerar sem aceitar código que não entende, e tem um projeto que chama uma LLM.
> **Projeto do estágio:** o [[Desenvolvimento de Aplicativo para Leitura e Aprendizado Interativo|app de leitura com IA]]: RAG sobre PDFs, resumos e perguntas geradas por capítulo.
> Dá pra começar em paralelo a partir do Estágio 2: use IA para tirar dúvidas, nunca para pular o desafio.
> **Saiu ferramenta nova e bateu o medo?** Ferramenta muda toda semana, conceito não. Cursor, Claude Code, Codex e o que vier depois são embalagens diferentes pros mesmos tópicos daqui: [[Assistentes de Código]] (IA dentro do editor), [[Agentes de Código]] (IA que edita e roda comandos sozinha) e [[Agentes em Paralelo e Git Worktrees]] (vários agentes de uma vez). Quem entende o conceito troca de ferramenta numa tarde. Esta lista só muda quando surgir um *conceito* novo, não um produto novo.

## IA no Desenvolvimento · destaque

> Como programar com IA de verdade, sem perder o controle do que vai pro repositório. Os tópicos estão em ordem de estudo: base, uso no dia a dia, agentes e fluxo avançado.

- [ ] [[LLMs]] — media · modelos que preveem o próximo token, a janela de contexto e por que isso explica onde a IA acerta e onde erra.
- [ ] [[Alucinações e Limites]] — alta · saber quando a IA inventa APIs, bibliotecas ou fatos e como conferir na documentação oficial.
- [ ] [[Assistentes de Código]] — alta · autocomplete e chat dentro do editor (ex: GitHub Copilot, Cursor), a porta de entrada pra programar com IA.
- [ ] [[Prompt Engineering]] — alta · escrever instruções claras, com contexto, exemplos e critério de "pronto", pra obter respostas melhores.
- [ ] [[Planejar Antes de Codar]] — alta · pedir um plano, revisar e só então executar; a especificação escrita (spec-driven) contra o "vibe coding".
- [ ] [[Revisão de Código Gerado por IA]] — alta · ler e entender cada mudança antes de aceitar, com testes como rede de segurança: você continua responsável pelo código.
- [ ] [[Depuração com IA]] — media · passar o erro, o stack trace e o contexto pra IA investigar a causa, sem aceitar o primeiro palpite às cegas.
- [ ] [[Agentes de Código]] — media · IAs que leem o projeto, editam arquivos e rodam comandos e testes sozinhas, em loop, até cumprir a tarefa (ex: Claude Code, Codex).
- [ ] [[Context Engineering]] — media · escolher o que entra no contexto da IA, e os arquivos de instrução do repositório (`AGENTS.md`, `CLAUDE.md`) que ensinam as regras do projeto.
- [ ] [[Segurança com Agentes]] — media · permissões, sandbox e os riscos de dar autonomia: comando destrutivo, secret vazado e instrução maliciosa escondida num arquivo.
- [ ] [[Escolha de Modelos e Custo]] — baixa · modelo grande × pequeno, tokens, cache e cotas: gastar menos sem perder qualidade.
- [ ] [[Customizando Agentes (Skills, Hooks e Subagentes)]] — baixa · instruções reutilizáveis, scripts automáticos no ciclo do agente e agentes auxiliares com contexto próprio.
- [ ] [[Agentes em Paralelo e Git Worktrees]] — baixa · várias cópias de trabalho do repositório pra rodar agentes ao mesmo tempo, cada um na sua branch.
- [ ] [[IA no Fluxo do Time]] — media · usar IA em PRs, code review e documentação respeitando as regras da empresa (privacidade, licenças, padrões do time).

## Construindo com IA · destaque

> LLMs, RAG e agentes: como criar produtos que usam IA. Os tópicos estão em ordem de estudo, da primeira chamada à API até agentes em produção. Pré-requisitos: HTTP e APIs e JSON.

- [ ] [[API de LLMs]] — media · chamar um modelo pelo SDK: mensagens, system prompt, temperatura e limite de tokens, erros e limites de uso.
- [ ] [[Streaming de Respostas]] — media · receber a resposta aos poucos, token a token, pra mostrar na tela sem esperar terminar.
- [ ] [[Saídas Estruturadas]] — media · fazer o modelo responder em JSON com formato garantido, pro seu código conseguir usar o resultado.
- [ ] [[Tool Use (Function Calling)]] — media · o modelo pede pra executar uma função sua (buscar um dado, chamar uma API) e usa o resultado na resposta.
- [ ] [[Embeddings e Banco Vetorial]] — media · transformar texto em vetores de significado e achar os mais parecidos (pgvector).
- [ ] [[RAG]] — media · buscar os trechos relevantes dos seus documentos e entregar ao modelo junto da pergunta; chunking e busca híbrida.
- [ ] [[Agentes de IA]] — media · o loop de pensar, chamar ferramenta e observar até cumprir um objetivo, com planejamento e memória.
- [ ] [[MCP (Model Context Protocol)]] — media · protocolo aberto pra conectar modelos a ferramentas e fontes de dados de forma padronizada.
- [ ] [[Prompt Injection e Guardrails]] — media · texto malicioso que sequestra as instruções do modelo, validações na entrada e na saída e aprovação humana antes de ações sensíveis.
- [ ] [[Evals]] — media · testes que medem a qualidade das respostas antes e depois de cada mudança, e registrar prompts e respostas em produção.
- [ ] [[Custo e Latência de LLMs]] — baixa · estimar o gasto por token, escolher o modelo, enxugar o prompt e reaproveitar com prompt caching.
- [ ] [[Sistemas Multiagente]] — baixa · vários agentes especializados colaborando e a orquestração do fluxo entre eles.
- [ ] [[Multimodalidade]] — baixa · modelos que entendem mais que texto: imagens, áudio e PDFs.
- [ ] [[Modelos Locais e Fine-tuning]] — baixa · rodar modelos abertos na sua máquina (Ollama) e especializar um modelo com seus exemplos quando prompt e RAG não bastam.

---

# Em paralelo (do dia 1 ao fim)

> **Objetivo:** A base que sustenta tudo: matemática para algoritmos, soft skills para trabalhar em time, carreira pra conseguir a vaga.
> **Pronto pra seguir quando** não tem fim: um tópico por semana, intercalado com os estágios.
> Inglês ganhou uma trilha própria: [[Inglês]].

## Matemática

> Só a matemática que aparece em código e entrevista.

- [ ] [[Lógica Booleana e Conjuntos]] — media · AND, OR, NOT, as leis de De Morgan pra simplificar `if`, e união, interseção e diferença.
- [ ] [[Logaritmos e Exponenciais]] — media · o que `log n` significa e por que dividir ao meio é tão rápido; essencial pra entender Big O.
- [ ] [[Aritmética Modular]] — baixa · a matemática do resto da divisão (`%`): ciclos, índices circulares, hash e dígito verificador.
- [ ] [[Combinatória]] — baixa · contar arranjos, combinações e permutações; ajuda a estimar o tamanho de uma força bruta.
- [ ] [[Probabilidade e Estatística]] — baixa · média, mediana, percentis (o p95 dos tempos de resposta) e o básico de probabilidade.
- [ ] [[Álgebra Linear]] — baixa · vetores, matrizes e produto escalar: a base dos embeddings e da computação gráfica.

## Soft Skills

> Habilidades de trabalho em time que pesam tanto quanto o técnico.

- [ ] [[Comunicação]] — alta · dar status, explicar uma ideia técnica pra quem não é técnico e avisar cedo quando algo vai atrasar.
- [ ] [[Como Fazer Boas Perguntas]] — alta · contexto, o que já tentou, erro exato e exemplo mínimo: vale pra colega, fórum, issue e IA.
- [ ] [[Escrita Técnica]] — media · escrever PR, issue e mensagem de forma clara e direta, pra quem tem pouco tempo.
- [ ] [[Code Review]] — media · revisar o código dos outros com comentários úteis e receber revisão sem levar pro pessoal.
- [ ] [[Feedback e Trabalho em Equipe]] — media · dar e receber retorno de forma construtiva e colaborar bem com o time.
- [ ] [[Resolução de Problemas]] — alta · investigar, quebrar e resolver problemas com método, questionando a primeira conclusão.
- [ ] [[Gestão de Tempo]] — media · priorizar, dividir o trabalho em blocos e saber pedir ajuda antes de virar atraso.
- [ ] [[Ética Profissional]] — media · LGPD, licenças de software, dados de usuário e responsabilidade pelo que você entrega.

## Carreira

> Conseguir a primeira vaga e crescer a partir dela.

- [ ] [[Portfólio e GitHub]] — alta · mostrar seus projetos: README caprichado, deploy funcionando e histórico de commits legível.
- [ ] [[Entrevistas Técnicas]] — alta · como funcionam (triagem, técnica, live coding, comportamental) e como se preparar pra cada etapa.
- [ ] [[Gestão de Carreira]] — media · currículo, LinkedIn, onde procurar vaga júnior, networking e plano de estudo depois de contratado.
