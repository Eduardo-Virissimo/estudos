---
tipo: trilha
nome: Linguagens
ordem: 3
sequencia: livre
---

# Linguagens

> [!abstract] Como usar esta trilha
> A linguagem principal é o TypeScript, no [[Roadmap]]. Aqui ficam as outras, e **nenhuma depende da outra** (só os frameworks vêm depois da própria linguagem): escolha uma pelo que você quer fazer com ela e siga só aquela até o fim.

| Linguagem | Escolha quando | Dá pra começar depois de |
|---|---|---|
| **Java** e **Spring Boot** | sistemas de empresa grande, bancos, APIs corporativas | [[Orientação a Objetos]] |
| **PHP** e **Laravel** | sistemas web, e-commerce, agências | [[REST]] |
| **C** | entender memória e o que as outras escondem | [[Stack e Heap (Memória)]] |

**Como estudar uma segunda linguagem:**
- **Comece pela nota "para Quem Sabe TypeScript".** Ela traduz o que já é conhecido e aponta só o que muda.
- **Uma por vez.** Duas sintaxes novas na mesma semana se misturam.
- **Termine com algo que roda.** O último tópico de cada linguagem fecha com um programa testado, e a [[Oficina]] tem um app em Java com Spring Boot, o [[Monitor de Sites]].

---

# Java

> Tipagem forte, classes em tudo e décadas de sistemas rodando em empresa grande.

- [ ] [[Java para Quem Sabe TypeScript]] — media · compilar e rodar, tipos primitivos e objetos, e por que `==` engana com `String`.
- [ ] [[Coleções e Streams no Java]] — media · `List`, `Map`, `Set` e o encadeamento de `filter`, `map` e `collect`.
- [ ] [[Records, Enums e Sealed no Java]] — media · modelar dados sem código repetido e deixar o compilador cobrar todos os casos.
- [ ] [[Exceções e Optional no Java]] — media · exceção verificada e não verificada, `try-with-resources` e ausência de valor sem `null`.
- [ ] [[Maven e JUnit]] — media · dependências, o ciclo de build e testes automatizados num projeto de verdade.

# Spring Boot

> O framework que as vagas de Java pedem: rotas, validação, banco e testes. Vem depois de *Java* e dos módulos *HTTP e APIs* e *Banco de Dados* do [[Roadmap]]. Projeto: o [[Monitor de Sites]].

- [ ] [[Primeira API com Spring Boot]] — alta · criar o projeto, entender quem cria os objetos, validar o JSON e responder erros num formato só.
- [ ] [[Spring Data JPA]] — alta · entidade, repositório sem implementação, transação e o N+1.
- [ ] [[Testes no Spring Boot]] — media · testar só a fatia que importa: a rota, o banco ou a aplicação inteira.

# PHP

> Uma das linguagens de back-end mais pedidas no Brasil: agências, e-commerce e sistemas internos. Exercício final: reescrever em PHP o [[Gerenciador de Tarefas no Terminal]] e comparar com a versão em TypeScript.

- [ ] [[PHP para Quem Sabe TypeScript]] — media · a sintaxe do PHP traduzida do que você já sabe: `$variáveis`, strings, funções, `===` e o `strict_types`.
- [ ] [[Arrays no PHP]] — media · o array que é lista e dicionário ao mesmo tempo, `foreach` e as funções `array_*` com as suas pegadinhas.
- [ ] [[Recursos do PHP 8]] — media · tipos, `match`, enums, `readonly`, promoção no construtor e argumentos nomeados: o PHP moderno que o Laravel usa.
- [ ] [[Orientação a Objetos no PHP]] — media · classes, namespaces, interfaces, traits e exceções, do jeito que aparecem no código de um projeto Laravel.
- [ ] [[Composer]] — media · o npm do PHP: `composer.json`, `composer.lock`, `vendor/` e o autoload PSR-4.

# Laravel

> O framework de PHP que o mercado usa: rotas, ORM, validação, login e testes prontos. Vem depois de *PHP* e dos módulos *Construindo uma API* e *Banco de Dados* do [[Roadmap]]. Projeto: a [[API de Tarefas em Laravel]].

- [ ] [[Estrutura de um Projeto Laravel]] — media · criar o projeto, o que tem em cada pasta, o `artisan`, o `.env` e o caminho de uma requisição.
- [ ] [[Migrations, Seeders e Factories no Laravel]] — media · a estrutura do banco versionada e dados de teste gerados com um comando.
- [ ] [[Eloquent ORM]] — media · models, consultas, relacionamentos e o `with()` que evita o N+1.
- [ ] [[Rotas e Controllers no Laravel]] — media · `routes/api.php`, `apiResource`, route model binding, middlewares e API Resources pra formatar o JSON.
- [ ] [[Validação no Laravel]] — media · regras de validação e Form Requests: o 422 com os erros por campo, sem `if` espalhado.
- [ ] [[Autenticação com Laravel Sanctum]] — media · login com token pra API e policies pra garantir que cada usuário só mexe no que é dele.
- [ ] [[Testes no Laravel]] — media · testes de feature com Pest: requisição HTTP de verdade, banco limpo a cada teste.
- [ ] [[Blade]] — baixa · o template do Laravel pra páginas renderizadas no servidor; comum em sistemas legados e painéis internos.
- [ ] [[Filas e Jobs no Laravel]] — baixa · tirar tarefas lentas (e-mail, relatório) da requisição e rodar em segundo plano com um worker.

# C

> Mostra na prática o que o Estágio 7 do [[Roadmap]] explica: memória, ponteiros e compilação, sem nada fazendo por você. Exercício final: reescrever em C a lista em memória do [[Gerenciador de Tarefas no Terminal]].

- [ ] [[C para Quem Sabe TypeScript]] — baixa · compilar com `gcc`, tipos e `sizeof`, structs e a linkagem, traduzido do que você já sabe.
- [ ] [[Ponteiros]] — baixa · endereços, `&` e `*`, arrays e strings terminadas em `\0`, e por que o JavaScript esconde isso de você.
- [ ] [[malloc e free]] — baixa · pedir e devolver memória do Heap à mão; vazamento de memória e uso depois do `free`.
- [ ] [[Depurando C com gdb e Valgrind]] — baixa · achar onde o programa quebrou (`gdb`) e onde a memória vazou ou foi corrompida (Valgrind).
