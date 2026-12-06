---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Autenticação com Laravel Sanctum]]"
  - "[[Testes de Integração]]"
proximo: "[[Blade]]"
relacionados:
  - "[[Testes de Integração]]"
  - "[[Vitest]]"
  - "[[TDD (Test Driven Development)]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Testes no Laravel

> [!abstract] Por que isso importa
> Você mexe na policy pra liberar um caso novo e, sem perceber, a Ana passa a apagar tarefa da Bia. Ninguém nota até um cliente reclamar. Um teste de feature pegaria isso no PR, em segundos. Em vaga Laravel, "escreve testes?" é pergunta de entrevista, e o framework deixa isso fácil: requisição HTTP de verdade, banco limpo a cada teste e um usuário logado em uma linha.

**Ao final, você consegue:**
- escrever testes de feature com Pest que fazem requisições à API e conferem status e JSON;
- montar o cenário de cada teste com factories e um banco que volta limpo;
- testar rotas protegidas como um usuário logado e cobrir os casos 401, 403 e 422.

## Pest e o teste de feature

O Laravel vem com dois tipos de teste: `tests/Unit` (uma classe isolada, sem framework) e `tests/Feature` (a aplicação inteira, por HTTP, como o [[Testes de Integração|Supertest]] faz no Node). Numa API, a maior parte do valor está no de feature. Se você escolheu **Pest** ao criar o projeto, a sintaxe é parecida com a do [[Vitest]]:

```bash
php artisan make:test TaskTest        # cria tests/Feature/TaskTest.php
php artisan test                      # roda todos os testes
php artisan test --filter=TaskTest    # roda só esse arquivo
```

```php
// tests/Feature/TaskTest.php
test('a rota de ping responde ok', function () {
    $response = $this->getJson('/api/ping');   // getJson já manda Accept: application/json

    $response->assertOk()                       // status 200
             ->assertJson(['ok' => true]);      // o JSON contém isto
});
```

O `$this` dentro do teste é a aplicação Laravel: `getJson`, `postJson`, `patchJson` e `deleteJson` fazem a requisição sem subir servidor, e já mandam o `Accept: application/json` que você vive esquecendo no Insomnia.

> [!info]- Aprofundamento: e se o projeto usa PHPUnit?
> Projetos mais antigos usam PHPUnit, com classes: `class TaskTest extends TestCase { public function test_ping(): void { $this->getJson('/api/ping')->assertOk(); } }`. As asserções (`assertOk`, `assertJson`...) são as mesmas; só muda a casca. O `php artisan test` roda os dois tipos.

## Banco limpo e cenário com factories

Cada teste precisa começar com o banco num estado conhecido, ou o resultado de um muda o do outro. O trait `RefreshDatabase` cuida disso: roda as migrations e desfaz o que cada teste gravou. Os dados de cada teste vêm das factories da nota [[Migrations, Seeders e Factories no Laravel]]:

```php
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);     // vale pra todos os testes deste arquivo

test('lista só as tarefas do usuário logado', function () {
    $ana = User::factory()->create();
    Task::factory()->count(2)->create(['user_id' => $ana->id]);
    Task::factory()->create();                     // de outro usuário (a factory cria um)

    $this->actingAs($ana)                          // "loga" como a Ana, sem token
         ->getJson('/api/tasks')
         ->assertOk()
         ->assertJsonCount(2, 'data');             // 2 itens dentro de "data"
});
```

O teste segue o ritmo **preparar, agir, conferir**: cria o cenário, faz uma requisição e checa o resultado. O `actingAs($user)` autentica sem passar pelo login: o teste foca no que importa, que aqui é o filtro por dono.

> [!warning] Erro comum
> Esquecer o `RefreshDatabase` e rodar os testes no banco de desenvolvimento. Os testes passam a apagar e criar dados no seu banco, e um teste que conta registros quebra por causa do que sobrou do anterior. Confira também o `phpunit.xml`: o ideal é ele apontar os testes pra um SQLite em memória (`DB_CONNECTION` = `sqlite` e `DB_DATABASE` = `:memory:`), separado do seu banco. Em projetos recentes já vem assim; em outros, essas duas linhas estão comentadas.

## Os casos que valem testar

Não teste o Laravel (ele já é testado). Teste as **suas** regras e, principalmente, os caminhos de erro, que ninguém clica no Insomnia:

```php
test('cria tarefa e devolve 201', function () {
    $ana = User::factory()->create();

    $this->actingAs($ana)
         ->postJson('/api/tasks', ['title' => 'Escrever testes'])
         ->assertCreated()                                  // 201
         ->assertJsonPath('data.title', 'Escrever testes'); // um campo específico

    $this->assertDatabaseHas('tasks', ['title' => 'Escrever testes', 'user_id' => $ana->id]);
});

test('recusa tarefa sem título', function () {
    $this->actingAs(User::factory()->create())
         ->postJson('/api/tasks', [])
         ->assertUnprocessable()                            // 422
         ->assertJsonValidationErrors(['title']);           // o erro é no campo title
});

test('não deixa mexer na tarefa de outra pessoa', function () {
    $tarefaDaBia = Task::factory()->create();

    $this->actingAs(User::factory()->create())
         ->patchJson("/api/tasks/{$tarefaDaBia->id}", ['done' => true])
         ->assertForbidden();                               // 403
});

test('exige login', function () {
    $this->getJson('/api/tasks')->assertUnauthorized();     // 401
});
```

Repare que o `assertDatabaseHas` confere o **efeito** (a linha foi gravada com o dono certo), não só a resposta. Esses quatro testes, mais o da listagem, são o mínimo do projeto: se um dia algum falhar, o bug é de segurança ou de regra, não de estilo.

> [!warning] Erro comum
> Testar só o caminho feliz. O teste de 403 é o que pega a regressão do começo da nota (a Ana apagando tarefa da Bia). Pra cada regra de permissão ou validação, escreva pelo menos um teste do "não pode".

## Resumo

- Teste de feature faz requisição HTTP de verdade (`getJson`, `postJson`...) e confere status e JSON.
- `uses(RefreshDatabase::class)` deixa o banco limpo a cada teste; factories montam o cenário.
- `actingAs($user)` loga sem token; teste 401, 403 e 422, não só o 200.
- `assertDatabaseHas` confere o efeito no banco, além da resposta.
- `php artisan test` roda tudo; `--filter` roda um pedaço.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (40 min).** No `tarefas-api`, escreva os cinco testes do requisito do projeto em `tests/Feature/TaskTest.php`: criar (201 e gravado no banco), listar só as próprias, validação (422), tarefa alheia (403) e sem login (401). Depois, quebre a policy de propósito (faça o `update` devolver `true`) e veja o teste certo falhar.

> [!todo] Pronto quando
> - `php artisan test` mostra os cinco testes passando;
> - com a policy quebrada, só o teste de tarefa alheia falha, com uma mensagem tipo `Expected response status code [403] but received 200`;
> - nenhum teste depende da ordem de execução (rodar só um, com `php artisan test --filter="outra pessoa"`, também passa).

> [!tip]- Dica
> Os cinco testes estão quase prontos nesta nota: junte a listagem da seção do banco limpo com os quatro da última seção, num arquivo só, com um `uses(RefreshDatabase::class)` no topo.

> [!success]- Solução
> ```php
> <?php
>
> use App\Models\Task;
> use App\Models\User;
> use Illuminate\Foundation\Testing\RefreshDatabase;
>
> uses(RefreshDatabase::class);
>
> test('lista só as tarefas do usuário logado', function () {
>     $ana = User::factory()->create();
>     Task::factory()->count(2)->create(['user_id' => $ana->id]);
>     Task::factory()->create();
>
>     $this->actingAs($ana)->getJson('/api/tasks')->assertOk()->assertJsonCount(2, 'data');
> });
>
> // ...e os quatro testes da seção "Os casos que valem testar", sem mudança.
> ```
> Com a policy devolvendo `true`, o `patchJson` da tarefa alheia passa a responder 200 e o `assertForbidden` falha. É exatamente o bug que o teste existe pra pegar. O erro mais comum aqui é usar `get` em vez de `getJson`: sem o header de JSON, o teste de 401 recebe o 500 do `Route [login] not defined` da nota [[Autenticação com Laravel Sanctum]].

## Me teste

> [!question]- O que o `RefreshDatabase` faz e por que ele importa?
> Prepara o banco de teste com as migrations e desfaz o que cada teste gravou, pra todo teste começar do mesmo estado. Sem ele, um teste enxerga os dados do outro e o resultado depende da ordem.

> [!question]- Pra que serve o `actingAs($user)`?
> Faz a requisição como se aquele usuário estivesse logado, sem passar pelo login nem criar token. O teste fica curto e foca na regra que está testando.

> [!question]- Por que testar o caso 403 se a policy "está certa"?
> Porque o teste protege contra mudanças futuras: se alguém alterar a policy e liberar o que não devia, o teste falha no PR, antes de virar uma falha de segurança em produção.

> [!question]+ Qual asserção confere que o erro de validação foi no campo `title`?
> - a) `->assertStatus(400)`
> - b) `->assertJsonMissing(['title'])`
> - c) `->assertDatabaseMissing('tasks', ['title' => null])`
> - d) `->assertJsonValidationErrors(['title'])`
>
> > [!check]- Resposta
> > **d)** Ela confere que a resposta tem erro de validação no campo `title`. A a) erra o status: validação no Laravel é 422, não 400. A c) confere o banco, não a resposta.

## Consulta rápida

| Asserção | Confere |
|---|---|
| `assertOk()` / `assertCreated()` / `assertNoContent()` | 200 / 201 / 204 |
| `assertUnauthorized()` / `assertForbidden()` / `assertNotFound()` | 401 / 403 / 404 |
| `assertUnprocessable()` + `assertJsonValidationErrors([...])` | 422 e os campos com erro |
| `assertJson([...])` / `assertJsonPath('data.x', v)` / `assertJsonCount(n, 'data')` | conteúdo do JSON |
| `assertDatabaseHas('tabela', [...])` / `assertDatabaseMissing(...)` | linha existe / não existe |

- [Laravel Docs: HTTP Tests](https://laravel.com/docs/http-tests): todas as asserções de resposta e o `actingAs`.
- [Laravel Docs: Database Testing](https://laravel.com/docs/database-testing): `RefreshDatabase`, factories em testes e asserções de banco.

## Conexões

**Antes:** [[Autenticação com Laravel Sanctum]], [[Testes de Integração]] · **Depois:** [[Blade]] · **Relacionados:** [[Testes de Integração|Supertest]], [[Vitest]], [[TDD (Test Driven Development)]] · **Projeto:** [[API de Tarefas em Laravel]]
