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
- **Linha de chegada júnior:** Estágios 1 a 5, *IA no Desenvolvimento* (Estágio 8) e *Soft Skills*, com 2 ou 3 projetos no ar. Os Estágios 6 e 7 e *Construindo com IA* são aprofundamento pra depois da primeira vaga, assim como os itens marcados *(pode pular pra júnior)*.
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
> **Projeto do estágio:** profissionalizar o gerenciador de tarefas do Estágio 1: testes (Vitest), erros tratados, classes onde fizer sentido e um README.

## Clean Code

> Práticas para escrever código legível, simples e fácil de manter.

- [ ] [[Clean Code]] — media · conjunto de práticas para escrever código claro, simples e fácil de entender por outras pessoas.
- [ ] [[DRY]] — media · ("Don't Repeat Yourself") — evite duplicar lógica; centralize em um único lugar.
- [ ] [[KISS]] — media · ("Keep It Simple, Stupid") — prefira a solução mais simples possível, evite complexidade desnecessária.
- [ ] [[YAGNI]] — media · ("You Aren't Gonna Need It") — não implemente funcionalidades "pro futuro" que ainda não são necessárias.
- [ ] [[Code Smells]] — media · sinais de que algo no código pode estar mal projetado, mesmo funcionando (ex: função gigante).
- [ ] [[Refatoração]] — media · melhorar a estrutura interna do código sem mudar seu comportamento externo.
- [ ] [[Responsabilidade Única]] — media · cada função/classe deve fazer só uma coisa, e fazer bem feito.
- [ ] [[Nomeação]] — alta · escolher nomes que expliquem a intenção sem precisar de comentário extra.
- [ ] [[Legibilidade]] — alta · o quanto o código é fácil de ler e entender por outra pessoa (ou você no futuro).
- [ ] [[Ler Código de Outras Pessoas]] — alta · navegar num projeto que já existe: achar o ponto de entrada, seguir o fluxo e usar busca, testes e Git pra entender.

## Debugging

> Processo de encontrar e corrigir erros no código.

- [ ] [[Debugging]] — alta · processo de identificar, isolar e corrigir defeitos (bugs) no código.
- [ ] [[Breakpoints]] — alta · pontos marcados no código onde a execução pausa para você inspecionar o estado do programa.
- [ ] [[Watch]] — baixa · funcionalidade do debugger que monitora o valor de uma variável específica em tempo real.
- [ ] [[Logs]] — alta · registros de eventos/informações gerados pelo programa durante sua execução, úteis para investigar problemas.
- [ ] [[Stack Trace]] — alta · o "caminho" de chamadas de funções que levou até um erro, mostrado quando algo quebra.
- [ ] [[Profiling]] — baixa · análise de onde o programa gasta mais tempo/memória, pra encontrar gargalos de performance.
- [ ] [[Debugger]] — media · ferramenta que permite pausar, inspecionar e controlar a execução do programa passo a passo.

## Tratamento de Erros

> Como lidar com falhas de forma previsível, sem quebrar o sistema inteiro.

- [ ] [[Exceptions]] — alta · objetos que representam um erro, "lançados" quando algo inesperado acontece na execução.
- [ ] [[try/catch]] — alta · bloco que tenta executar um código e "captura" o erro caso ele aconteça, evitando o crash.
- [ ] [[Retry]] — media · tentar novamente uma operação que falhou (útil para falhas temporárias, ex: rede instável).
- [ ] [[Timeouts]] — media · limite de tempo de espera por uma operação, pra o sistema não ficar travado esperando uma resposta que nunca chega.
- [ ] [[Backoff Exponencial]] — baixa · esperar cada vez mais entre as tentativas (1s, 2s, 4s...), pra o retry não sobrecarregar quem já está com problema.
- [ ] [[Fallback]] — baixa · comportamento alternativo executado quando a operação principal falha.
- [ ] [[Validação]] — alta · checar se os dados recebidos estão corretos/esperados antes de processá-los.
- [ ] [[Tratamento Global de Erros]] — media · um ponto central que captura erros não tratados em qualquer parte da aplicação.

## Orientação a Objetos

> Paradigma que organiza o código em torno de "objetos" que combinam dados e comportamento.

- [ ] [[Classes]] — media · o "molde" que define quais atributos e métodos um objeto terá.
- [ ] [[Objetos]] — media · instâncias concretas criadas a partir de uma classe.
- [ ] [[Atributos]] — media · as variáveis que guardam o estado/dados de um objeto.
- [ ] [[Métodos]] — media · as funções que pertencem a uma classe e definem o comportamento do objeto.
- [ ] [[Construtores]] — media · método especial chamado automaticamente ao criar um objeto, usado pra inicializar seus dados.
- [ ] [[Encapsulamento]] — media · esconder os detalhes internos de um objeto, expondo só o que é necessário usar.
- [ ] [[Herança]] — media · uma classe pode reaproveitar atributos/métodos de outra, criando uma relação de "é um".
- [ ] [[Polimorfismo]] — media · objetos de classes diferentes respondem de formas diferentes ao mesmo método chamado.
- [ ] [[Abstração]] — media · focar no que um objeto faz, ignorando os detalhes de como ele faz.
- [ ] [[Interfaces]] — media · contrato que define quais métodos uma classe deve implementar, sem dizer como.
- [ ] [[Classes Abstratas]] — media · classe que não pode ser instanciada diretamente, serve de base para outras classes.
- [ ] [[Composição]] — media · construir objetos combinando outros objetos ("tem um"), em vez de usar herança.
- [ ] [[Agregação]] — baixa · tipo de composição mais "solta", onde as partes podem existir independente do todo.

## Testes de Software

> Garantir que o código funciona como esperado, agora e depois de mudanças futuras.

- [ ] [[Testes Unitários]] — alta · testam uma unidade isolada de código (uma função, um método) sem depender de outras partes.
- [ ] [[Testes de Integração]] — media · testam se diferentes partes do sistema funcionam corretamente juntas (ex: código + banco de dados).
- [ ] [[Testes E2E (Ponta a Ponta)]] — media · simulam o uso real do sistema inteiro, do início ao fim, como o usuário faria.
- [ ] [[TDD (Test Driven Development)]] — media · escrever o teste antes do código, e implementar só o suficiente pra ele passar.
- [ ] [[BDD (Behavior Driven Development)]] — baixa · escreve os testes em linguagem próxima da natural, descrevendo comportamentos esperados. *(pode pular pra júnior)*
- [ ] [[Mocks e Stubs]] — media · objetos "falsos" que simulam dependências reais durante os testes (ex: simular uma API externa).
- [ ] [[Test Coverage]] — media · métrica de quanto do código está sendo exercitado pelos testes.
- [ ] [[Testes de Regressão]] — baixa · testes que garantem que uma funcionalidade que já funcionava não quebrou depois de uma mudança.
- [ ] [[Vitest]] — alta · framework de testes rápido pra TypeScript: `describe`, `it`, `expect` e mocks.
- [ ] [[Supertest]] — media · testa a API fazendo requisições HTTP de verdade contra o servidor, sem precisar subir ele numa porta.
- [ ] [[Testing Library]] — media · testa componentes React do jeito que o usuário usa: encontrar pelo texto, clicar, digitar.
- [ ] [[Playwright]] — media · automatiza um navegador de verdade pra rodar os testes E2E do fluxo completo.

## Design de Software

> Padrões e princípios reutilizáveis para estruturar soluções de forma flexível e manutenível.

- [ ] [[SOLID]] — media · 5 princípios (S-O-L-I-D) para deixar o código orientado a objetos mais flexível e fácil de manter.
- [ ] [[Singleton]] — media · garante que uma classe tenha só uma instância em todo o sistema.
- [ ] [[Factory]] — media · centraliza a criação de objetos, escondendo a lógica de "qual classe instanciar".
- [ ] [[Abstract Factory]] — baixa · cria famílias de objetos relacionados sem especificar suas classes concretas. *(pode pular pra júnior)*
- [ ] [[Builder]] — baixa · constrói objetos complexos passo a passo, separando construção de representação.
- [ ] [[Prototype]] — baixa · cria novos objetos clonando um objeto existente, em vez de criar do zero. *(pode pular pra júnior)*
- [ ] [[Strategy]] — media · permite trocar o algoritmo/comportamento de um objeto em tempo de execução.
- [ ] [[Observer]] — media · um objeto notifica automaticamente outros quando seu estado muda (base de eventos e pub/sub).
- [ ] [[Repository]] — media · abstrai o acesso a dados, separando a lógica de negócio de como os dados são armazenados.
- [ ] [[Facade]] — baixa · fornece uma interface simples para esconder a complexidade de um sistema maior.
- [ ] [[Adapter]] — media · faz duas interfaces incompatíveis funcionarem juntas, "traduzindo" uma pra outra.
- [ ] [[Decorator]] — baixa · adiciona comportamentos extras a um objeto dinamicamente, sem alterar sua classe.
- [ ] [[Composite]] — baixa · trata objetos individuais e grupos de objetos de forma uniforme (ex: árvore de componentes). *(pode pular pra júnior)*
- [ ] [[Command]] — baixa · transforma uma ação em um objeto, permitindo enfileirar, desfazer ou logar comandos.
- [ ] [[Chain of Responsibility]] — baixa · passa uma requisição por uma cadeia de handlers até alguém tratá-la. *(pode pular pra júnior)*
- [ ] [[Template Method]] — baixa · define o esqueleto de um algoritmo, deixando partes específicas para subclasses. *(pode pular pra júnior)*
- [ ] [[Iterator]] — baixa · permite percorrer os elementos de uma coleção sem expor sua estrutura interna.
- [ ] [[Dependency Injection]] — media · fornece as dependências de um objeto de fora, em vez de ele criá-las sozinho.

---

# Estágio 4 · Web: front-end e back-end

> **Objetivo:** Construir uma aplicação web completa: tela no navegador, API e banco de dados, com login e sem falhas de segurança básicas.
> **Pronto pra seguir quando** você tem uma tela em React conversando com uma API REST com CRUD, banco relacional, login com JWT e validação de entrada.
> **Projeto do estágio:** o MVP da [[Plataforma de Matchmaking para Duos em Jogos]]: cadastro, login, perfil com jogos e rank, e busca com filtros.

## HTTP e APIs

> Como sistemas diferentes se comunicam pela rede.

- [ ] [[HTTP]] — alta · protocolo usado para transferir dados entre cliente e servidor na web.
- [ ] [[HTTPS]] — media · versão do HTTP com criptografia (TLS), protegendo os dados em trânsito.
- [ ] [[REST]] — alta · estilo arquitetural para APIs baseado em recursos e verbos HTTP (GET, POST, PUT, DELETE).
- [ ] [[GraphQL]] — baixa · linguagem de consulta que permite ao cliente pedir exatamente os dados que precisa, em uma única requisição.
- [ ] [[gRPC]] — baixa · protocolo de comunicação de alta performance baseado em Protocol Buffers, comum entre microsserviços. *(pode pular pra júnior)*
- [ ] [[Headers]] — alta · metadados enviados junto com uma requisição/resposta HTTP (ex: tipo de conteúdo, autenticação).
- [ ] [[Cookies]] — media · pequenos dados guardados no navegador para lembrar informações entre requisições (ex: login).
- [ ] [[Cookies Seguros]] — media · os atributos `HttpOnly`, `Secure` e `SameSite`, que impedem o cookie de login de ser roubado ou usado por outro site.
- [ ] [[Sessions]] — media · forma de manter o estado de um usuário entre requisições no servidor.
- [ ] [[JWT]] — media · token assinado usado para autenticar usuários sem precisar guardar sessão no servidor.
- [ ] [[Refresh Token]] — media · token de longa duração usado pra gerar novos JWTs curtos, mantendo o login sem deixar um token válido por semanas.
- [ ] [[OAuth]] — media · protocolo padrão para autorização, permite logar em um app usando conta de outro serviço (ex: "Entrar com Google").
- [ ] [[CORS]] — media · mecanismo de segurança do navegador que controla quais domínios podem acessar recursos de uma API.
- [ ] [[Status Codes]] — alta · códigos numéricos que indicam o resultado de uma requisição HTTP (200 OK, 404 Not Found, etc).
- [ ] [[Idempotência]] — media · propriedade de uma operação que dá o mesmo resultado não importa quantas vezes seja repetida.
- [ ] [[Webhooks]] — media · forma de um sistema "avisar" outro automaticamente quando um evento acontece, via HTTP.
- [ ] [[WebSockets]] — media · conexão persistente entre cliente e servidor, permite comunicação em tempo real nos dois sentidos.
- [ ] [[Server-Sent Events]] — baixa · o servidor envia atualizações ao navegador por uma conexão aberta, num sentido só; mais simples que WebSocket quando o cliente só recebe.
- [ ] [[Rate Limiting]] — media · limita quantas requisições um cliente pode fazer em um período, evitando abuso/sobrecarga.
- [ ] [[Versionamento de API]] — baixa · estratégias (ex: `/v1/`, headers) para evoluir uma API sem quebrar quem já a usa.

## Serialização

> Como transformar dados em memória em um formato que pode ser salvo ou transmitido.

- [ ] [[JSON]] — alta · formato leve e legível, o mais comum para troca de dados entre sistemas.
- [ ] [[XML]] — baixa · formato baseado em tags, mais verboso, ainda comum em sistemas corporativos legados.
- [ ] [[YAML]] — media · formato legível, muito usado em arquivos de configuração (ex: Docker, CI/CD).
- [ ] [[CSV]] — media · formato simples de tabela separada por vírgulas, usado para exportar/importar dados tabulares.
- [ ] [[BSON]] — baixa · versão binária do JSON, usada internamente pelo MongoDB pra ser mais compacta e rápida. *(pode pular pra júnior)*
- [ ] [[Protocol Buffers]] — baixa · formato binário compacto e rápido do Google, muito usado com gRPC. *(pode pular pra júnior)*

## Front-end

> O que roda no navegador: estrutura, estilo e interatividade. Em TypeScript desde o começo.

- [ ] [[HTML Semântico]] — alta · estruturar a página com as tags certas (`header`, `main`, `button`), o que ajuda acessibilidade e SEO.
- [ ] [[CSS Básico]] — alta · seletores, cascata e o box model (margin, border, padding).
- [ ] [[Flexbox e Grid]] — alta · os dois jeitos modernos de montar layout no CSS.
- [ ] [[Tailwind CSS]] — media · estilizar com classes utilitárias direto no HTML (`flex`, `p-4`), sem escrever arquivos CSS separados.
- [ ] [[Design Responsivo]] — alta · a mesma página funcionando no celular e no desktop (media queries, mobile first).
- [ ] [[DOM e Eventos]] — alta · como o JavaScript lê e altera a página e reage a cliques e digitação.
- [ ] [[Web Storage]] — media · `localStorage` e `sessionStorage`: guardar dados simples no navegador (ex: tema escolhido).
- [ ] [[Fetch API]] — alta · buscar dados de uma API pelo navegador, com `async/await`.
- [ ] [[Vite]] — media · cria e roda o projeto front-end, com recarga instantânea a cada mudança.
- [ ] [[React]] — alta · biblioteca pra montar interfaces a partir de componentes reutilizáveis.
- [ ] [[Componentes e Props]] — alta · dividir a tela em peças e passar dados de uma pra outra.
- [ ] [[Estado e Hooks]] — alta · `useState` e `useEffect`: dados que mudam e efeitos colaterais.
- [ ] [[Estado Global no React]] — media · compartilhar dados entre telas distantes (usuário logado, tema) com Context ou Zustand.
- [ ] [[Formulários no React]] — media · inputs controlados, validação e envio.
- [ ] [[TanStack Query]] — media · buscar dados do servidor no React com cache, loading, erro e recarga automática, sem reinventar com `useEffect`.
- [ ] [[Roteamento no Front-end]] — media · várias "páginas" numa aplicação só (React Router).
- [ ] [[Next.js]] — media · framework sobre o React com rotas por arquivo, renderização no servidor e API no mesmo projeto; muito pedido em vagas.
- [ ] [[Acessibilidade (a11y)]] — media · interface que funciona com teclado, leitor de tela e bom contraste.
- [ ] [[Performance Web]] — baixa · Core Web Vitals, Lighthouse, imagens otimizadas e carregamento sob demanda: a página abrir rápido.

## Construindo uma API

> O lado do servidor: receber a requisição, aplicar as regras e responder. Em Node.js com TypeScript.

- [ ] [[Servidor HTTP com Node.js]] — alta · criar uma API com um framework (Express ou Fastify) e entender o ciclo requisição → resposta.
- [ ] [[Rotas e Controllers]] — alta · ligar cada URL e verbo HTTP à função que trata a requisição.
- [ ] [[Organização de Pastas de um Projeto]] — media · separar rotas, services (regras) e repositories (banco) pra a API não virar um arquivo gigante.
- [ ] [[Middlewares]] — alta · funções que rodam antes da rota: autenticação, logs, leitura do corpo.
- [ ] [[Validação com Zod]] — alta · validar o corpo da requisição e gerar o tipo TypeScript a partir do mesmo esquema.
- [ ] [[Tratamento de Erros na API]] — alta · um formato padrão de resposta de erro (status, código, mensagem) e um middleware que captura tudo que escapar.
- [ ] [[Variáveis de Ambiente]] — alta · configurações e segredos fora do código (`.env`), diferentes em cada ambiente.
- [ ] [[Paginação e Filtros]] — media · devolver listas grandes em pedaços (`?page=2&limit=20`) e filtrar por parâmetros.
- [ ] [[Upload de Arquivos]] — media · receber arquivos via `multipart/form-data`, validar tipo e tamanho e salvar fora do banco.
- [ ] [[Documentação com OpenAPI]] — baixa · descrever as rotas num arquivo padrão (Swagger) que gera uma página interativa pra testar a API.
- [ ] [[Logs Estruturados]] — media · logs em JSON com nível, horário e contexto (ex: id da requisição), fáceis de buscar e filtrar depois (ex: Pino).

## Banco de Dados

> Como armazenar, consultar e manter dados de forma organizada e confiável.

- [ ] [[SQL]] — alta · linguagem padrão para consultar e manipular bancos de dados relacionais.
- [ ] [[PostgreSQL]] — alta · o banco relacional que você vai usar: open source, robusto e o mais usado em projetos novos.
- [ ] [[CRUD]] — alta · as quatro operações básicas de qualquer sistema: Criar, Ler, Atualizar e Deletar dados.
- [ ] [[SELECT]] — alta · comando SQL para buscar/ler dados de uma ou mais tabelas.
- [ ] [[INSERT]] — alta · comando SQL para adicionar novos registros em uma tabela.
- [ ] [[UPDATE]] — alta · comando SQL para modificar registros já existentes.
- [ ] [[DELETE]] — alta · comando SQL para remover registros de uma tabela.
- [ ] [[JOIN]] — alta · combina dados de duas ou mais tabelas relacionadas em uma única consulta.
- [ ] [[GROUP BY]] — media · agrupa linhas com valores iguais para aplicar funções de agregação (soma, média, contagem).
- [ ] [[HAVING]] — media · filtra os resultados **depois** de um `GROUP BY` (o `WHERE` filtra antes de agrupar).
- [ ] [[UNION]] — baixa · combina o resultado de duas consultas SQL em uma lista só, removendo duplicatas.
- [ ] [[Views]] — baixa · consulta salva que se comporta como uma "tabela virtual", simplificando consultas complexas.
- [ ] [[Stored Procedures]] — baixa · bloco de código SQL salvo no banco para ser reutilizado/executado sob demanda. *(pode pular pra júnior)*
- [ ] [[Triggers]] — baixa · código que executa automaticamente quando um evento acontece (ex: antes de um INSERT). *(pode pular pra júnior)*
- [ ] [[Índices]] — media · estrutura que acelera buscas no banco, funciona como o "índice" de um livro.
- [ ] [[EXPLAIN]] — media · mostra como o banco executa uma consulta e se ele está usando o índice ou lendo a tabela inteira.
- [ ] [[Constraints]] — media · regras que garantem a integridade dos dados (ex: não permitir valores nulos ou duplicados).
- [ ] [[Chave Primária]] — alta · coluna (ou conjunto) que identifica unicamente cada registro de uma tabela.
- [ ] [[Chave Estrangeira]] — alta · coluna que referencia a chave primária de outra tabela, criando relacionamentos.
- [ ] [[Modelagem e Diagrama ER]] — alta · desenhar as tabelas e seus relacionamentos (1:1, 1:N, N:N com tabela intermediária) antes de criar o banco.
- [ ] [[UUID vs Auto-increment]] — media · as duas formas de gerar IDs: número sequencial (simples) ou identificador aleatório (não expõe a quantidade, bom pra sistemas distribuídos).
- [ ] [[Normalização]] — media · organizar os dados em tabelas para eliminar redundância e evitar inconsistências.
- [ ] [[Desnormalização]] — baixa · introduzir redundância de propósito para melhorar performance de leitura.
- [ ] [[Transações]] — media · conjunto de operações que devem ser executadas todas juntas, ou nenhuma (tudo ou nada).
- [ ] [[ACID]] — media · garantias de uma transação confiável: Atomicidade, Consistência, Isolamento e Durabilidade.
- [ ] [[Locks]] — baixa · travas que impedem que duas operações concorrentes bagunçem os mesmos dados ao mesmo tempo.
- [ ] [[ORM]] — media · camada que traduz objetos do código em registros do banco (ex: Prisma, Sequelize, Hibernate).
- [ ] [[Prisma]] — media · ORM de TypeScript: você descreve o schema e ele gera um cliente tipado (alternativa mais próxima do SQL: Drizzle).
- [ ] [[Migrations]] — alta · arquivos versionados com cada mudança na estrutura do banco (criar tabela, adicionar coluna), aplicados em ordem: o "Git do schema".
- [ ] [[Seeds]] — media · scripts que populam o banco com dados iniciais ou de teste, pra todo mundo começar com o mesmo estado.
- [ ] [[Problema N+1]] — media · o bug de performance mais comum com ORM: 1 consulta pra lista + 1 por item, em vez de buscar tudo junto.
- [ ] [[Eager Loading]] — media · carregar todos os dados relacionados de uma vez, evitando múltiplas idas ao banco; é a solução do [[Problema N+1]].
- [ ] [[Soft Delete]] — media · marcar o registro como apagado (`deleted_at`) em vez de removê-lo, permitindo recuperar e auditar.
- [ ] [[Backup e Restore]] — media · copiar o banco regularmente e, principalmente, testar se dá pra restaurar a cópia.
- [ ] [[NoSQL]] — media · bancos de dados não-relacionais, mais flexíveis para dados sem estrutura fixa (documentos, chave-valor, grafos).
- [ ] [[MongoDB]] — baixa · banco NoSQL orientado a documentos (JSON/BSON), muito usado por sua flexibilidade de schema.
- [ ] [[Redis]] — media · banco de dados em memória, super rápido, usado para cache, filas e sessões.
- [ ] [[CAP Theorem]] — baixa · teorema que diz que um sistema distribuído só pode garantir 2 de 3: Consistência, Disponibilidade e Tolerância a Partição. *(pode pular pra júnior)*
- [ ] [[Replicação]] — baixa · manter cópias dos dados em vários servidores para disponibilidade e desempenho. *(pode pular pra júnior)*
- [ ] [[Sharding]] — baixa · dividir o banco em pedaços (shards) espalhados em servidores diferentes, pra escalar horizontalmente. *(pode pular pra júnior)*
- [ ] [[Connection Pooling]] — baixa · reutilizar conexões abertas com o banco em vez de abrir/fechar uma nova a cada requisição.

## Segurança

> Práticas para proteger dados, usuários e sistemas contra ataques.

- [ ] [[SQL Injection]] — alta · ataque que injeta comandos SQL maliciosos através de entradas não validadas.
- [ ] [[XSS]] — media · (Cross-Site Scripting) — ataque que injeta scripts maliciosos em páginas vistas por outros usuários.
- [ ] [[CSRF]] — media · ataque que engana o usuário autenticado para executar uma ação indesejada sem saber.
- [ ] [[Clickjacking]] — baixa · engana o usuário fazendo-o clicar em algo diferente do que ele acha que está clicando.
- [ ] [[Cabeçalhos de Segurança]] — media · headers HTTP como CSP, HSTS e X-Frame-Options que mandam o navegador bloquear XSS, clickjacking e conexões sem HTTPS.
- [ ] [[Hash]] — media · transformação irreversível de um dado em uma sequência fixa, usada pra guardar senhas com segurança.
- [ ] [[Salt]] — media · valor aleatório adicionado à senha antes do hash, pra evitar ataques com tabelas pré-computadas.
- [ ] [[Hash de Senha (bcrypt e Argon2)]] — alta · algoritmos lentos de propósito, feitos pra senha; nunca use MD5 ou SHA-256 puro pra isso.
- [ ] [[Sanitização]] — media · limpar/filtrar dados de entrada para remover conteúdo perigoso antes de usá-los.
- [ ] [[Autenticação]] — alta · processo de confirmar **quem** o usuário é (login, senha, biometria).
- [ ] [[Recuperação de Senha]] — media · o fluxo de "esqueci a senha": token de uso único com validade curta, enviado por e-mail.
- [ ] [[Autorização]] — alta · processo de definir **o que** o usuário autenticado tem permissão de fazer.
- [ ] [[RBAC]] — media · controle de acesso por papéis (admin, moderador, usuário): o jeito mais comum de implementar a autorização.
- [ ] [[OWASP Top 10]] — media · lista das 10 vulnerabilidades de segurança mais críticas em aplicações web, mantida pela OWASP.
- [ ] [[Criptografia]] — baixa · técnicas para proteger informações transformando-as em algo ilegível sem a chave correta.
- [ ] [[Princípio do Menor Privilégio]] — media · cada usuário/serviço deve ter apenas o acesso mínimo necessário para funcionar.
- [ ] [[Gestão de Secrets]] — alta · como armazenar senhas, chaves de API e tokens de forma segura (nunca no código-fonte).
- [ ] [[Auditoria de Dependências]] — media · checar pacotes com vulnerabilidades conhecidas (`npm audit`, Dependabot) e mantê-los atualizados.

---

# Estágio 5 · Colocar em produção

> **Objetivo:** Levar o projeto do seu PC para um servidor, de forma automática e monitorada.
> **Pronto pra seguir quando** um push no GitHub roda os testes e faz o deploy sozinho, e você consegue ver os logs quando algo quebra.
> **Projeto do estágio:** colocar o Matchmaking no ar com Docker e deploy automático, e publicar o [[Site de Roadmap para o Vault de Estudos]], gerado sozinho a cada push.

## DevOps

> Práticas que unem desenvolvimento e operações para entregar software mais rápido e com mais qualidade.

- [ ] [[Linux para Servidores]] — media · o básico pra cuidar de um servidor (VPS): usuários, `systemd`, processos, onde ficam os logs e como atualizar.
- [ ] [[Docker]] — alta · ferramenta que empacota uma aplicação e suas dependências em containers isolados e portáveis.
- [ ] [[Containers]] — media · ambientes isolados e leves que rodam uma aplicação de forma consistente em qualquer máquina.
- [ ] [[Images]] — media · "moldes" imutáveis usados para criar containers.
- [ ] [[Dockerfile]] — media · arquivo de instruções que define como construir uma imagem Docker.
- [ ] [[Docker Compose]] — media · ferramenta para definir e rodar múltiplos containers juntos com um único arquivo de configuração.
- [ ] [[Volumes]] — media · mecanismo do Docker para persistir dados fora do ciclo de vida do container.
- [ ] [[Networks]] — baixa · configuração de rede entre containers, permitindo que eles se comuniquem.
- [ ] [[CI/CD]] — media · automação que integra (CI), testa e entrega (CD) código continuamente, reduzindo erros manuais.
- [ ] [[GitHub Actions]] — media · ferramenta de automação de workflows (CI/CD) integrada ao GitHub.
- [ ] [[Deploy]] — alta · processo de colocar uma nova versão do software em produção.
- [ ] [[Deploy em PaaS]] — alta · plataformas que fazem o deploy a partir do GitHub (Vercel, Render, Railway): o jeito mais fácil de colocar o primeiro projeto no ar.
- [ ] [[Ambientes (dev, staging, prod)]] — media · cópias separadas do sistema pra desenvolver, testar e servir usuários, cada uma com sua configuração.
- [ ] [[Estratégias de Deploy]] — baixa · blue-green, canary e rolling: formas de lançar uma versão nova sem derrubar o sistema e testando com poucos usuários antes. *(pode pular pra júnior)*
- [ ] [[Domínio e DNS na Prática]] — media · comprar um domínio e apontar pro servidor (registros A, CNAME), com HTTPS automático (Let's Encrypt).
- [ ] [[Nginx]] — baixa · servidor web usado como proxy reverso na frente da sua API: HTTPS, domínio e arquivos estáticos. O conceito está em [[Proxy Reverso]].
- [ ] [[Pipelines]] — media · sequência automatizada de etapas (build, teste, deploy) que o código passa até chegar em produção.
- [ ] [[Rollback]] — media · reverter para uma versão anterior do sistema quando um deploy dá problema.
- [ ] [[Health Check]] — media · rota (ex: `/health`) que diz se a aplicação está viva e conectada ao banco, usada por deploy e monitoramento.
- [ ] [[Kubernetes]] — baixa · orquestrador de containers, gerencia escala, disponibilidade e deploy de aplicações em containers automaticamente. *(pode pular pra júnior)*
- [ ] [[Infraestrutura como Código (IaC)]] — baixa · definir servidores/infraestrutura em arquivos de código (ex: Terraform), em vez de configurar manualmente. *(pode pular pra júnior)*
- [ ] [[Cloud Computing]] — media · usar servidores e serviços de terceiros (AWS, Azure, GCP) sob demanda, em vez de infraestrutura própria.

## Observabilidade

> Capacidade de entender o que está acontecendo dentro de um sistema em produção.

- [ ] [[Logs Centralizados]] — media · juntar os logs de todos os servidores num lugar só, pra buscar e filtrar (ex: Grafana Loki, Datadog).
- [ ] [[Rastreamento de Erros]] — media · ferramenta (ex: Sentry) que captura cada erro em produção com stack trace, usuário e contexto, e avisa você.
- [ ] [[Métricas]] — baixa · valores numéricos coletados ao longo do tempo (ex: uso de CPU, tempo de resposta).
- [ ] [[Tracing]] — baixa · rastreia uma requisição através de vários serviços, mostrando onde o tempo foi gasto.
- [ ] [[Monitoramento]] — media · observação contínua da saúde e desempenho do sistema.
- [ ] [[Alertas]] — baixa · notificações automáticas disparadas quando algo sai do esperado (ex: erro acima do normal).

## Engenharia de Software

> Processos e práticas para planejar, construir e entregar software de forma organizada.

- [ ] [[Requisitos]] — media · o que o sistema precisa fazer, levantado junto com quem vai usá-lo.
- [ ] [[Casos de Uso]] — baixa · descrição de como um usuário interage com o sistema pra atingir um objetivo.
- [ ] [[User Stories]] — media · descrição curta de uma funcionalidade do ponto de vista do usuário ("Como X, quero Y, para Z").
- [ ] [[Scrum]] — media · framework ágil que organiza o trabalho em ciclos curtos (sprints) com papéis e cerimônias bem definidos.
- [ ] [[Kanban]] — media · método visual de gestão de fluxo de trabalho usando um quadro com colunas (a fazer, fazendo, feito).
- [ ] [[Sprint]] — media · período de tempo fixo (geralmente 1-4 semanas) onde um time entrega um incremento do produto.
- [ ] [[Backlog]] — media · lista priorizada de tudo que precisa ser feito no projeto.
- [ ] [[Estimativas]] — media · previsão do esforço/tempo necessário para entregar uma tarefa.
- [ ] [[Débito Técnico]] — media · os atalhos que custam caro depois; como registrar, priorizar e pagar aos poucos.
- [ ] [[Documentação]] — media · registros escritos que explicam como o sistema funciona, pra outros devs (e você mesmo) entenderem depois.
- [ ] [[ADR (Architecture Decision Record)]] — baixa · nota curta que registra uma decisão técnica, as alternativas e o porquê, pra ninguém refazer a discussão.
- [ ] [[Metodologias Ágeis]] — media · abordagens (Scrum, Kanban, XP) que priorizam entregas incrementais e adaptação a mudanças.

---

# Estágio 6 · Sistemas maiores

> **Objetivo:** Projetar sistemas que crescem: paralelismo, arquitetura e os trade-offs de cada escolha.
> **Pronto pra seguir quando** você justifica uma decisão de arquitetura (monólito × microsserviços, cache, fila) com prós e contras.
> **Projeto do estágio:** a [[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões|plataforma de conteúdo para TVs]]: várias telas atualizadas em tempo real, uploads grandes e processamento em fila.

## Programação Funcional

> Paradigma que trata a computação como avaliação de funções, evitando estado mutável.

- [ ] [[map]] — alta · transforma cada elemento de uma coleção aplicando uma função, retornando uma nova coleção.
- [ ] [[filter]] — alta · cria uma nova coleção contendo só os elementos que satisfazem uma condição.
- [ ] [[reduce]] — alta · combina todos os elementos de uma coleção em um único valor acumulado.
- [ ] [[Imutabilidade]] — media · dados que não podem ser alterados depois de criados, evitando efeitos colaterais inesperados.
- [ ] [[Closures]] — media · função que "lembra" o ambiente/variáveis onde foi criada, mesmo depois desse ambiente terminar.
- [ ] [[Higher Order Functions]] — media · funções que recebem outras funções como parâmetro ou retornam uma função.
- [ ] [[Currying]] — baixa · transforma uma função com vários argumentos em uma sequência de funções de um argumento só.
- [ ] [[Memoization]] — media · guarda o resultado de chamadas de função pra não recalcular o mesmo valor de novo.
- [ ] [[Funções Puras]] — media · funções que sempre retornam o mesmo resultado para a mesma entrada e não têm efeitos colaterais.

## Concorrência

> Como executar múltiplas tarefas "ao mesmo tempo", de forma correta e eficiente.

- [ ] [[Concorrência]] — media · gerenciar múltiplas tarefas que progridem intercaladamente, mesmo sem serem literalmente simultâneas.
- [ ] [[Paralelismo]] — media · executar múltiplas tarefas literalmente ao mesmo tempo, em núcleos de CPU diferentes.
- [ ] [[Threads]] — baixa · unidades de execução dentro de um processo, compartilham a mesma memória.
- [ ] [[Processos]] — baixa · instâncias independentes de um programa em execução, com sua própria memória isolada.
- [ ] [[Mutex]] — baixa · trava que garante que só uma thread acesse um recurso compartilhado por vez.
- [ ] [[Semáforos]] — baixa · mecanismo que controla o acesso de várias threads a um número limitado de recursos.
- [ ] [[Deadlock]] — baixa · situação onde duas ou mais tarefas ficam travadas esperando uma pela outra pra sempre.
- [ ] [[Race Condition]] — media · bug que ocorre quando o resultado depende da ordem/tempo imprevisível de execuções concorrentes.
- [ ] [[Atomicidade]] — baixa · garantia de que uma operação acontece por completo, sem ser interrompida no meio.
- [ ] [[Event Loop]] — media · mecanismo que gerencia a execução de código assíncrono numa única thread no JavaScript; é o "por dentro" de [[Promises]] e [[Async e Await]].

## Arquitetura de Software

> Como organizar as peças de um sistema em larga escala.

- [ ] [[MVC]] — media · (Model-View-Controller) — separa a aplicação em dados (Model), interface (View) e lógica de controle (Controller).
- [ ] [[Arquitetura em Camadas]] — media · organiza o sistema em camadas (apresentação, negócio, dados), cada uma com sua responsabilidade.
- [ ] [[Clean Architecture]] — baixa · organiza o código em círculos concêntricos, mantendo as regras de negócio independentes de frameworks e UI.
- [ ] [[Arquitetura Hexagonal]] — baixa · isola o núcleo da aplicação do mundo externo (banco, UI, APIs) através de "portas e adaptadores".
- [ ] [[Monólito]] — media · aplicação construída como uma única unidade grande, mais simples de começar, mais difícil de escalar.
- [ ] [[Microsserviços]] — baixa · divide a aplicação em serviços pequenos e independentes que se comunicam entre si.
- [ ] [[DDD]] — baixa · (Domain-Driven Design) — abordagem que modela o software em torno das regras e linguagem do negócio real.
- [ ] [[Event Driven]] — baixa · arquitetura onde componentes reagem a eventos, em vez de chamadas diretas entre si.
- [ ] [[Filas de Mensagens]] — baixa · um serviço publica tarefas numa fila e outro consome no seu ritmo (ex: RabbitMQ, BullMQ com Redis).
- [ ] [[Background Jobs]] — media · tarefas demoradas (processar vídeo, mandar e-mail) feitas por um worker fora da requisição, pra API responder rápido.
- [ ] [[Object Storage]] — media · guardar arquivos grandes fora do servidor e do banco, num serviço próprio (ex: S3, Cloudflare R2), acessados por URL.
- [ ] [[Upload em Partes]] — baixa · mandar arquivos grandes em pedaços (multipart upload, URL pré-assinada), direto do navegador pro storage.
- [ ] [[CQRS]] — baixa · separa as operações de leitura das operações de escrita em modelos diferentes, otimizando cada uma.
- [ ] [[API Gateway]] — baixa · ponto único de entrada que roteia, autentica e agrega requisições para os microsserviços.
- [ ] [[Circuit Breaker]] — baixa · para de chamar um serviço que está falhando por um tempo, em vez de insistir e derrubar o sistema inteiro em cascata.

## Conceitos Gerais

> Termos que aparecem em praticamente qualquer discussão técnica de sistemas.

- [ ] [[Acoplamento]] — media · o quanto um componente depende de outro; quanto menor, mais fácil de manter e testar.
- [ ] [[Coesão]] — media · o quanto os elementos de um módulo estão relacionados entre si; alta coesão é desejável.
- [ ] [[Escalabilidade]] — media · capacidade de um sistema lidar com o aumento de carga/usuários.
- [ ] [[Disponibilidade]] — baixa · o quanto do tempo um sistema está funcionando e acessível (ex: "99.9% de uptime").
- [ ] [[Consistência]] — baixa · garantia de que todos os nós/réplicas de um sistema mostram os mesmos dados.
- [ ] [[Consistência Eventual]] — baixa · os dados podem ficar diferentes entre réplicas por um instante, mas convergem; o preço da disponibilidade em sistemas distribuídos.
- [ ] [[Estado]] — media · a condição/dados atuais que um sistema ou componente mantém em um dado momento.
- [ ] [[Dependência]] — media · quando um componente precisa de outro para funcionar.
- [ ] [[Cache]] — media · armazenar temporariamente um resultado pra evitar recalcular/rebuscar o mesmo dado repetidamente.
- [ ] [[Estratégias de Cache]] — baixa · cache-aside, TTL e invalidação: quando guardar, por quanto tempo e como não servir dado velho.
- [ ] [[Lazy Loading]] — media · carregar dados/recursos só quando realmente são necessários, economizando recursos.

---

# Estágio 7 · Por baixo dos panos

> **Objetivo:** Entender o que acontece entre o seu código e o hardware.
> **Pronto pra seguir quando** você explica o que acontece desde digitar uma URL até a página aparecer, passando por SO, rede e CPU.
> **Projeto do estágio:** a [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]: checar DNS, TLS, portas e cabeçalhos de um site autorizado.

## Sistemas Operacionais

> O software que gerencia o hardware e serve de base para todos os programas.

- [ ] [[Kernel]] — baixa · núcleo do sistema operacional, gerencia o hardware e os recursos do computador. (Processos e threads você já viu em Concorrência.)
- [ ] [[Escalonamento]] — baixa · como o SO decide qual processo/thread executa em qual momento na CPU.
- [ ] [[Stack (Memória)]] — media · memória usada para chamadas de função e variáveis locais, organizada como uma pilha.
- [ ] [[Heap (Memória)]] — media · memória usada para alocação dinâmica, gerenciada manualmente ou por garbage collector.
- [ ] [[Memória Virtual e Paginação]] — baixa · cada processo acha que tem a memória toda pra si; o SO mapeia isso pra RAM real em páginas.
- [ ] [[Garbage Collector]] — baixa · mecanismo automático que libera memória de objetos que não são mais usados.
- [ ] [[Sistema de Arquivos]] — baixa · como o SO organiza e armazena arquivos e pastas no disco.
- [ ] [[Permissões]] — media · regras que controlam quem pode ler, escrever ou executar um arquivo/recurso.
- [ ] [[IPC (Comunicação entre Processos)]] — baixa · mecanismos para processos diferentes trocarem dados entre si (pipes, sockets, memória compartilhada).
- [ ] [[Virtualização]] — baixa · criar "computadores virtuais" dentro de um físico, isolando ambientes de execução.

## Redes

> Como computadores se conectam e trocam dados entre si.

- [ ] [[Modelo TCP/IP]] — media · modelo prático de 4 camadas que descreve como a internet funciona.
- [ ] [[Modelo OSI]] — baixa · modelo teórico de 7 camadas que descreve a comunicação em redes.
- [ ] [[IP]] — media · endereço único que identifica um dispositivo em uma rede.
- [ ] [[IPv4]] — baixa · versão mais antiga e comum do endereçamento IP (ex: `192.168.0.1`).
- [ ] [[IPv6]] — baixa · versão mais nova do IP, criada pra resolver o esgotamento de endereços do IPv4.
- [ ] [[CIDR e Sub-redes]] — baixa · a notação `192.168.0.0/24` e como uma rede é dividida em faixas de endereços.
- [ ] [[DNS]] — media · traduz nomes de domínio (ex: `google.com`) para endereços IP.
- [ ] [[DHCP]] — baixa · protocolo que atribui automaticamente endereços IP aos dispositivos numa rede.
- [ ] [[TCP]] — media · protocolo confiável de transporte, garante entrega ordenada dos dados (usado na maioria das aplicações).
- [ ] [[UDP]] — media · protocolo de transporte mais rápido, mas sem garantia de entrega (usado em streaming, jogos).
- [ ] [[TLS]] — media · protocolo que criptografa a comunicação entre cliente e servidor (base do HTTPS); substituiu o antigo SSL, que ainda dá nome a muita coisa.
- [ ] [[Certificados Digitais]] — baixa · o documento que prova que um site é quem diz ser, assinado por uma autoridade (CA) numa cadeia de confiança.
- [ ] [[Versões do HTTP]] — baixa · HTTP/1.1, HTTP/2 (várias requisições numa conexão) e HTTP/3 (sobre UDP/QUIC): o que mudou e por quê.
- [ ] [[Portas]] — media · números que identificam qual serviço/aplicação deve receber os dados em um dispositivo (ex: 80, 443).
- [ ] [[NAT]] — baixa · técnica que permite vários dispositivos numa rede local compartilharem um único IP público.
- [ ] [[Firewall]] — baixa · filtra o tráfego de rede por regras (porta, IP, protocolo), bloqueando o que não deveria entrar ou sair.
- [ ] [[Load Balancer]] — media · distribui o tráfego entre vários servidores, evitando sobrecarga e aumentando disponibilidade.
- [ ] [[CDN]] — media · rede de servidores espalhados geograficamente que entrega conteúdo mais rápido, perto do usuário.
- [ ] [[Proxy Reverso]] — media · servidor que fica na frente de outros servidores, recebendo requisições e redirecionando internamente.
- [ ] [[Ferramentas de Rede]] — media · `curl`, `dig`, `ping`, `traceroute`, `nc` e `nmap`: investigar DNS, portas e conexões na prática.
- [ ] [[O que Acontece ao Digitar uma URL]] — media · junta tudo: DNS, TCP, TLS, HTTP, servidor e renderização, do Enter até a página aparecer.

## Fundamentos da Computação

> Como o computador realmente representa e processa informação por baixo dos panos.

- [ ] [[Bits]] — baixa · a menor unidade de informação, representa 0 ou 1.
- [ ] [[Bytes]] — baixa · grupo de 8 bits, unidade básica de armazenamento.
- [ ] [[Binário]] — media · sistema numérico de base 2, a linguagem "nativa" dos computadores.
- [ ] [[Octal]] — baixa · sistema numérico de base 8, menos comum hoje em dia.
- [ ] [[Hexadecimal]] — media · sistema numérico de base 16, usado para representar cores, memória e bytes de forma compacta.
- [ ] [[ASCII]] — baixa · tabela que mapeia caracteres (letras, números, símbolos) para números, um dos primeiros padrões.
- [ ] [[Unicode]] — media · padrão moderno que representa praticamente todos os caracteres de todos os idiomas do mundo.
- [ ] [[UTF-8]] — media · forma de codificar Unicode em bytes, o padrão mais usado na web hoje.
- [ ] [[Ponto Flutuante]] — media · forma de representar números decimais no computador, com limitações de precisão.
- [ ] [[Complemento de Dois]] — baixa · técnica usada para representar números negativos em binário.

## Arquitetura de Computadores

> Como os componentes físicos do computador funcionam e se comunicam.

- [ ] [[CPU]] — baixa · o "cérebro" do computador, executa as instruções dos programas.
- [ ] [[Registradores]] — baixa · memória pequena e extremamente rápida dentro da CPU, usada para cálculos imediatos.
- [ ] [[Clock]] — baixa · o "relógio" que sincroniza os ciclos de execução da CPU (medido em Hz/GHz).
- [ ] [[Pipeline]] — baixa · técnica que executa partes de várias instruções simultaneamente pra aumentar a performance da CPU.
- [ ] [[RAM]] — baixa · memória volátil de acesso rápido, onde ficam os dados que o programa usa em execução.
- [ ] [[Cache da CPU]] — baixa · memória pequena e muito rápida, guarda dados usados com frequência pra evitar acessar a RAM toda hora.
- [ ] [[SSD]] — baixa · armazenamento persistente baseado em memória flash, muito mais rápido que HDs tradicionais.
- [ ] [[Barramentos]] — baixa · "estradas" que conectam e transportam dados entre os componentes do computador.

## Compiladores

> Como o código que você escreve vira algo que o computador executa.

- [ ] [[Lexer]] — baixa · quebra o código-fonte em "tokens" (palavras-chave, símbolos, identificadores).
- [ ] [[Parser]] — baixa · organiza os tokens em uma estrutura (árvore) que representa a gramática da linguagem.
- [ ] [[AST]] — baixa · (Árvore Sintática Abstrata) — representação em árvore da estrutura do código, usada por compiladores e ferramentas.
- [ ] [[Compilação]] — media · traduz o código-fonte inteiro para código de máquina antes de executar.
- [ ] [[Interpretação]] — media · executa o código linha por linha, sem gerar um arquivo compilado antes.
- [ ] [[Bytecode]] — baixa · código intermediário entre o código-fonte e o código de máquina (ex: usado pela JVM).
- [ ] [[Máquina Virtual]] — baixa · programa que simula um computador, executando bytecode de forma portátil (ex: JVM, CLR).
- [ ] [[JIT]] — baixa · compilação durante a execução: como o V8 transforma o JavaScript mais usado em código de máquina rápido.
- [ ] [[Linkagem]] — baixa · etapa que junta diferentes módulos/bibliotecas compilados em um único executável final.

## C (opcional)

> A linguagem que mostra na prática o que este estágio explica: memória, ponteiros e compilação, sem nada fazendo por você. Projeto sugerido: reescrever em C a lista em memória do [[Gerenciador de Tarefas no Terminal]] e comparar com a versão em TypeScript.

- [ ] [[Compilando C com gcc]] — baixa · do arquivo `.c` ao executável: pré-processador, compilação e linkagem, na prática.
- [ ] [[Tipos e Memória em C]] — baixa · `int`, `char`, `float` e `sizeof`: quantos bytes cada coisa ocupa e o que acontece quando estoura.
- [ ] [[Ponteiros]] — baixa · variáveis que guardam o endereço de outra; `&` e `*`, e por que o JavaScript esconde isso de você.
- [ ] [[Arrays e Strings em C]] — baixa · arrays de tamanho fixo e strings terminadas em `\0`, a origem de muitos bugs de segurança.
- [ ] [[malloc e free]] — baixa · pedir e devolver memória do Heap à mão; vazamento de memória e uso depois do `free`.
- [ ] [[Structs em C]] — baixa · agrupar dados num tipo próprio, o "objeto" sem métodos que existia antes das classes.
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
> **Saiu ferramenta nova e bateu o medo?** Ferramenta muda toda semana, conceito não. Cursor, Claude Code, Codex, t3code e o que vier depois são embalagens diferentes pros mesmos tópicos daqui: [[Assistentes de Código]] (IA dentro do editor), [[Agentes de Código]] (IA que edita e roda comandos sozinha) e [[Agentes em Paralelo]] (vários agentes de uma vez). Quem entende o conceito troca de ferramenta numa tarde. Esta lista só muda quando surgir um *conceito* novo, não um produto novo.

## IA no Desenvolvimento · destaque

> Como programar com IA de verdade, sem perder o controle do que vai pro repositório. Os tópicos estão em ordem de estudo: base, uso no dia a dia, agentes e fluxo avançado.

- [ ] [[LLMs]] — media · modelos de linguagem que preveem o próximo token; a base de ChatGPT, Claude, Gemini e similares. Entender isso explica por que a IA acerta e por que erra.
- [ ] [[Tokens e Janela de Contexto]] — media · o token é a unidade em que o modelo "lê"; a janela é o limite de texto que ele considera de uma vez e define o que ele "lembra".
- [ ] [[Alucinações e Limites]] — alta · saber quando a IA inventa APIs, bibliotecas ou fatos e como conferir na documentação oficial.
- [ ] [[Assistentes de Código]] — alta · autocomplete e chat dentro do editor (ex: GitHub Copilot, Cursor), a porta de entrada pra programar com IA.
- [ ] [[Prompt Engineering]] — alta · escrever instruções claras, com contexto, exemplos e critério de "pronto", pra obter respostas melhores.
- [ ] [[Escolha de Modelos]] — media · modelos maiores raciocinam melhor, os menores são mais rápidos e baratos; casar o modelo com a tarefa.
- [ ] [[Agentes de Código]] — media · IAs que leem o projeto, editam arquivos e rodam comandos e testes sozinhas, em loop, até cumprir a tarefa (ex: Claude Code, Codex).
- [ ] [[Permissões e Sandbox]] — media · controlar o que o agente pode ler, editar e executar (e em qual ambiente isolado) pra limitar estragos. Configure antes de dar autonomia.
- [ ] [[Context Engineering]] — media · escolher o que entra no contexto da IA (arquivos, docs, histórico), já que a janela é limitada e define a qualidade da resposta.
- [ ] [[Arquivos de Instrução do Agente]] — media · arquivos no repositório (ex: `AGENTS.md`, `CLAUDE.md`) que ensinam ao agente as convenções, comandos e regras do projeto.
- [ ] [[Planejar Antes de Codar]] — alta · pedir um plano, revisar e só então mandar executar, evitando que o agente implemente na direção errada.
- [ ] [[Revisão de Código Gerado por IA]] — alta · ler e entender cada mudança antes de aceitar: a IA erra com confiança e você continua responsável pelo código.
- [ ] [[Testes com IA]] — media · usar testes como rede de segurança (e pedir pra IA escrevê-los) pra provar que o código gerado realmente funciona.
- [ ] [[Depuração com IA]] — media · passar o erro, o stack trace e o contexto pra IA investigar a causa, sem aceitar o primeiro palpite às cegas.
- [ ] [[Vibe Coding]] — baixa · descrever o que quer e aceitar o resultado sem revisar; ótimo pra protótipo, arriscado pra produção.
- [ ] [[Spec-Driven Development]] — baixa · a alternativa disciplinada ao vibe coding: escrever uma especificação clara (requisitos e critérios de aceite) e deixar a IA implementar a partir dela.
- [ ] [[Segurança com Agentes]] — media · riscos de dar autonomia a uma IA: comandos destrutivos, vazamento de secrets e instruções maliciosas escondidas em arquivos ou páginas.
- [ ] [[Custo e Limites de Uso]] — baixa · entender tokens, cache e cotas pra não gastar à toa e saber quando trocar de modelo ou abrir uma conversa nova.
- [ ] [[Skills e Comandos Customizados]] — baixa · pacotes de instruções reutilizáveis que ensinam o agente a executar uma tarefa específica do seu jeito.
- [ ] [[Hooks de Agentes]] — baixa · scripts que rodam automaticamente em momentos do ciclo do agente (ex: antes de editar, depois de um comando) pra impor regras.
- [ ] [[Subagentes]] — baixa · agentes auxiliares com contexto próprio, usados pra delegar pesquisas e tarefas sem poluir a conversa principal.
- [ ] [[Git Worktrees]] — baixa · várias cópias de trabalho do mesmo repositório em pastas separadas, base pra rodar agentes em paralelo sem conflito.
- [ ] [[Agentes em Paralelo]] — baixa · rodar vários agentes ao mesmo tempo, cada um em sua branch, e juntar os resultados depois.
- [ ] [[IA no Fluxo do Time]] — media · usar IA em PRs, code review e documentação respeitando as regras da empresa (privacidade, licenças, padrões do time).

## Construindo com IA · destaque

> LLMs, RAG e agentes: como criar produtos que usam IA. Os tópicos estão em ordem de estudo, da primeira chamada à API até agentes em produção. Pré-requisitos: HTTP e APIs e JSON.

- [ ] [[API de LLMs]] — media · chamar um modelo por HTTP ou SDK: enviar mensagens, receber respostas e tratar erros e limites de uso.
- [ ] [[Parâmetros de Geração]] — media · temperature, top-p e limite de tokens: controlam o quão criativa ou previsível é a resposta.
- [ ] [[System Prompt]] — media · instrução inicial que define o papel, as regras e o tom do modelo durante toda a conversa.
- [ ] [[Streaming de Respostas]] — media · receber a resposta aos poucos, token a token, pra mostrar na tela sem esperar terminar.
- [ ] [[Saídas Estruturadas]] — media · fazer o modelo responder em JSON com formato garantido, pro seu código conseguir usar o resultado.
- [ ] [[Tool Use (Function Calling)]] — media · o modelo pede pra executar uma função sua (buscar um dado, chamar uma API) e usa o resultado na resposta.
- [ ] [[Embeddings]] — media · representação numérica do significado de um texto; permite comparar textos por similaridade.
- [ ] [[Banco de Dados Vetorial]] — media · armazena embeddings e encontra rápido os mais parecidos (ex: pgvector, Qdrant).
- [ ] [[Chunking]] — baixa · quebrar documentos em pedaços do tamanho certo antes de indexar, pra a busca funcionar bem.
- [ ] [[RAG]] — media · buscar os trechos relevantes dos seus dados e entregá-los ao modelo junto da pergunta, pra respostas baseadas em fontes.
- [ ] [[Busca Híbrida e Reranking]] — baixa · combinar busca por palavra-chave com busca por similaridade e reordenar os resultados, pra o RAG achar o trecho certo.
- [ ] [[Agentes de IA]] — media · sistemas em que o modelo decide os próximos passos e usa ferramentas em loop até cumprir um objetivo.
- [ ] [[Loop do Agente]] — media · o ciclo de pensar, agir (chamar uma ferramenta), observar o resultado e repetir até terminar.
- [ ] [[Planejamento e Raciocínio]] — baixa · técnicas pro agente quebrar uma tarefa em passos (ex: chain of thought, ReAct, plan-and-execute).
- [ ] [[Memória de Agentes]] — baixa · como o agente lembra das coisas: histórico da conversa, resumos e armazenamento de longo prazo.
- [ ] [[MCP (Model Context Protocol)]] — media · protocolo aberto pra conectar modelos a ferramentas e fontes de dados de forma padronizada.
- [ ] [[Human in the Loop]] — baixa · pontos em que uma pessoa aprova ou corrige antes do agente executar ações sensíveis.
- [ ] [[Guardrails]] — baixa · validações e limites na entrada e na saída do modelo pra impedir respostas ou ações indesejadas.
- [ ] [[Prompt Injection]] — media · ataque em que um texto malicioso tenta sequestrar as instruções do modelo ou do agente.
- [ ] [[Sistemas Multiagente]] — baixa · vários agentes especializados colaborando (ex: um planeja, outro executa, outro revisa).
- [ ] [[Orquestração de Agentes]] — baixa · coordenar fluxo, estado, retentativas e passagem de tarefa entre agentes e ferramentas (ex: LangGraph, Agent SDKs).
- [ ] [[Evals]] — media · conjuntos de testes que medem a qualidade das respostas de um sistema de IA, antes e depois de cada mudança.
- [ ] [[Observabilidade de LLMs]] — baixa · registrar prompts, respostas, custo, latência e erros pra depurar sistemas de IA em produção.
- [ ] [[Custo e Latência de LLMs]] — baixa · estimar o gasto por token, escolher o modelo e enxugar prompts pra caber no orçamento.
- [ ] [[Prompt Caching]] — baixa · reaproveitar partes repetidas do prompt pra reduzir custo e latência.
- [ ] [[Multimodalidade]] — baixa · modelos que entendem e geram mais que texto: imagens, áudio e documentos.
- [ ] [[Modelos Locais]] — baixa · rodar modelos abertos na própria máquina ou servidor (ex: Ollama), por privacidade ou custo.
- [ ] [[Fine-tuning]] — baixa · treinar um modelo existente com seus exemplos pra especializá-lo, quando prompt e RAG não bastam.

---

# Em paralelo (do dia 1 ao fim)

> **Objetivo:** A base que sustenta tudo: matemática para algoritmos, soft skills para trabalhar em time.
> **Pronto pra seguir quando** não tem fim: um tópico por semana, intercalado com os estágios.
> Inglês ganhou uma trilha própria: [[Inglês]].

## Matemática

> A base teórica que sustenta algoritmos, estruturas de dados e ciência da computação.

- [ ] [[Lógica Booleana]] — media · álgebra de verdadeiro/falso (AND, OR, NOT), base de toda decisão computacional.
- [ ] [[Conjuntos]] — baixa · coleções de elementos únicos e as operações entre eles (união, interseção, diferença).
- [ ] [[Logaritmos e Exponenciais]] — media · o que `log n` significa e por que dividir ao meio é tão rápido; essencial pra entender Big O.
- [ ] [[Combinatória]] — baixa · estudo de contagem de arranjos e combinações possíveis, base de análise de algoritmos.
- [ ] [[Aritmética Modular]] — baixa · a matemática do "resto da divisão" (`%`), base de hash tables, criptografia e ciclos.
- [ ] [[Probabilidade]] — baixa · chance de eventos ocorrerem, base para algoritmos randomizados e machine learning.
- [ ] [[Estatística]] — baixa · coleta e interpretação de dados, essencial em análise de dados e ML.
- [ ] [[Álgebra Linear]] — baixa · vetores e matrizes, base fundamental para computação gráfica e machine learning.
- [ ] [[Matemática Discreta]] — baixa · o "guarda-chuva" que cobre lógica, grafos e combinatória, base teórica da ciência da computação.

## Soft Skills

> Habilidades comportamentais que fazem tanta diferença quanto o conhecimento técnico.

- [ ] [[Comunicação]] — alta · habilidade de explicar ideias técnicas de forma clara pra times e pessoas não-técnicas.
- [ ] [[Como Fazer Boas Perguntas]] — alta · contexto, o que já tentou, erro exato e exemplo mínimo: vale pra colega, fórum, issue e IA.
- [ ] [[Escrita Técnica]] — media · escrever README, PR, issue e documentação de forma clara e direta.
- [ ] [[Code Review]] — media · revisar o código de outra pessoa, dando feedback construtivo antes de ele ir pra produção.
- [ ] [[Feedback]] — media · dar e receber retorno sobre o trabalho de forma construtiva.
- [ ] [[Trabalho em Equipe]] — media · colaborar bem com outras pessoas em prol de um objetivo comum.
- [ ] [[Gestão de Tempo]] — media · organizar prioridades e prazos de forma eficiente.
- [ ] [[Pensamento Crítico]] — media · analisar problemas e informações antes de tirar conclusões ou tomar decisões.
- [ ] [[Resolução de Problemas]] — alta · capacidade de investigar, quebrar e resolver problemas complexos de forma estruturada.
- [ ] [[Ética Profissional]] — media · agir com integridade, responsabilidade e respeito no ambiente de trabalho.
- [ ] [[Gestão de Carreira]] — media · planejar seu crescimento profissional, buscar aprendizado contínuo e networking na área.
- [ ] [[Portfólio e GitHub]] — alta · mostrar seus projetos: README caprichado, deploy funcionando e histórico de commits legível.
- [ ] [[Entrevistas Técnicas]] — alta · como funcionam (live coding, system design, comportamental) e como se preparar.