---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Eloquent ORM]]"
  - "[[REST]]"
proximo: "[[Validação no Laravel]]"
relacionados:
  - "[[Rotas e Controllers]]"
  - "[[Status Codes]]"
  - "[[Middlewares]]"
  - "[[Paginação e Filtros]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Rotas e Controllers no Laravel

> [!abstract] Por que isso importa
> Um CRUD de API é o pão com manteiga de qualquer vaga Laravel, e o framework faz boa parte sozinho: uma linha cria as cinco rotas, o model chega pronto no controller e o 404 sai de graça. O que falta é saber o que acontece por trás, pra você não devolver o `user_id` no JSON, não retornar 200 onde era 201 e não perder uma hora porque o erro veio como HTML.

**Ao final, você consegue:**
- criar as cinco rotas REST de um recurso com `apiResource` e um controller gerado pelo `artisan`;
- usar route model binding pra receber o model pronto e o 404 automático;
- formatar a resposta com um API Resource, com o status certo (201, 204) e sem vazar colunas internas.

## Rotas de API

Projeto novo não tem rotas de API. Um comando instala:

```bash
php artisan install:api
# cria routes/api.php e instala o Sanctum (usado na autenticação, mais adiante)
```

Tudo em `routes/api.php` ganha o prefixo `/api` e não usa sessão nem cookie: é o lugar da sua API REST. O `routes/web.php` fica pras páginas.

```php
// routes/api.php
use Illuminate\Support\Facades\Route;

Route::get('/ping', fn () => ['ok' => true]);    // GET /api/ping
```

Agora um detalhe que economiza horas: **mande sempre o header `Accept: application/json`** nas requisições pra API (no Insomnia, no front, no `curl`). É por ele que o Laravel sabe que quem chamou quer JSON. Sem ele, um erro de validação pode virar um redirecionamento 302, e um erro qualquer, uma página HTML.

## O controller de recurso e o `apiResource`

Um recurso REST ([[REST]]) tem cinco ações. O `artisan` gera o controller com os cinco métodos vazios e uma linha cria as cinco rotas:

```bash
php artisan make:controller TaskController --api --model=Task
```

```php
// routes/api.php
use App\Http\Controllers\TaskController;

Route::apiResource('tasks', TaskController::class);
```

```bash
php artisan route:list --path=api/tasks
#  GET|HEAD   api/tasks ............ tasks.index   › TaskController@index
#  POST       api/tasks ............ tasks.store   › TaskController@store
#  GET|HEAD   api/tasks/{task} ..... tasks.show    › TaskController@show
#  PUT|PATCH  api/tasks/{task} ..... tasks.update  › TaskController@update
#  DELETE     api/tasks/{task} ..... tasks.destroy › TaskController@destroy
```

Cada método é uma ação. Um `index` e um `destroy`, por exemplo:

```php
public function index()
{
    return Task::latest()->paginate(15);     // paginado: vem com total, páginas e links
}

public function destroy(Task $task)          // repare: recebe a Task, não o id
{
    $task->delete();
    return response()->noContent();          // 204: deu certo e não há corpo
}
```

## Route model binding: o model chega pronto

No `destroy(Task $task)`, você não buscou nada no banco. O nome do parâmetro na rota (`{task}`) bate com o nome da variável (`$task`), e o tipo é um model: o Laravel faz o `Task::findOrFail($id)` sozinho. Se o id não existir, ele responde **404** e o seu método nem roda.

```php
public function show(Task $task)
{
    return $task;      // GET /api/tasks/7  -> a tarefa 7 em JSON
}                      // GET /api/tasks/999 -> 404 em JSON, com uma "message" dizendo que não achou
```

> [!warning] Erro comum
> Nome diferente entre a rota e o parâmetro. Com a rota `{task}` e o método `show(Task $tarefa)`, o Laravel não liga os dois: injeta uma `Task` vazia, nova, e a resposta sai `[]` sem erro nenhum. O nome da variável tem que ser igual ao do trecho da rota.

## API Resources: o que sai no JSON

Devolver o model direto (`return $task;`) manda **todas** as colunas, inclusive as que o cliente não precisa ver. Um **API Resource** é a camada que decide o formato da resposta:

```bash
php artisan make:resource TaskResource
```

```php
// app/Http/Resources/TaskResource.php
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'title' => $this->title,
        'priority' => $this->priority,               // enum: sai como "high"
        'done' => $this->done,
        'due_date' => $this->due_date?->toDateString(),  // "2026-12-20" ou null
    ];                                               // user_id e timestamps não saem
}
```

```php
return new TaskResource($task);                        // {"data": {...}}
return TaskResource::collection(Task::paginate(15));   // {"data": [...], "links": {...}, "meta": {...}}
```

O resource embrulha tudo em `data`, e a coleção paginada ganha `links` e `meta` com o total e as páginas ([[Paginação e Filtros]]). E um detalhe que acerta o [[Status Codes|status]] sozinho: se o model acabou de ser criado, `new TaskResource($task)` responde **201** em vez de 200.

> [!warning] Erro comum
> Criar uma tarefa e ela voltar com `"done": null`, mesmo com `default(false)` na migration. O valor padrão é do **banco**, e o model criado na memória não sabe dele até ser recarregado. Declare os padrões também no model: `protected $attributes = ['done' => false, 'priority' => 'medium'];`.

> [!info]- Aprofundamento: middlewares nas rotas
> Um [[Middlewares|middleware]] roda antes do controller e pode barrar a requisição. Você aplica num grupo de rotas:
> ```php
> Route::middleware('auth:sanctum')->group(function () {
>     Route::apiResource('tasks', TaskController::class);   // só com token válido
> });
> ```
> Pra criar o seu, `php artisan make:middleware NomeDoMiddleware`. A partir do Laravel 11, você registra apelidos e middlewares globais em `bootstrap/app.php`, no `->withMiddleware(...)`, e não mais no `Kernel.php`.

## Resumo

- `php artisan install:api` cria o `routes/api.php` (prefixo `/api`); mande sempre `Accept: application/json`.
- `Route::apiResource` + `make:controller --api --model=` geram as cinco rotas e ações REST.
- Route model binding: `show(Task $task)` recebe o model pronto e devolve 404 sozinho; o nome da variável tem que ser igual ao da rota.
- API Resource decide o JSON (nada de `user_id` vazando), embrulha em `data` e responde 201 pra model recém-criado.
- Valor padrão do banco não aparece no model recém-criado: declare em `$attributes`.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (40 min).** No `tarefas-api`, monte o CRUD de tarefas: `apiResource`, `TaskController` e `TaskResource`. A autenticação ainda não existe, então use a primeira usuária do banco como dona de tudo (vai mudar na nota [[Autenticação com Laravel Sanctum]]). No `store`, valide só o mínimo com `$request->validate(['title' => ['required', 'string', 'max:120']])`, que você aprofunda em [[Validação no Laravel]]. Teste pelo Insomnia ou `curl` (no PowerShell, `curl.exe`).

> [!todo] Pronto quando
> - `GET /api/tasks` devolve `data` com `id`, `title`, `priority`, `done` e `due_date`, sem `user_id`, mais `meta` com o total;
> - `POST /api/tasks` com `{"title": "Estudar rotas"}` responde 201 e `"done": false`;
> - `GET /api/tasks/999` responde 404 em JSON;
> - `DELETE /api/tasks/{id}` responde 204, e a tarefa some da listagem.

> [!tip]- Dica
> Monte primeiro o `index` com o resource e confira no navegador, depois o resto. `curl.exe -X POST localhost:8000/api/tasks -H "Accept: application/json" -H "Content-Type: application/json" -d "{\"title\":\"Estudar rotas\"}"`.

> [!success]- Solução
> ```php
> <?php
>
> namespace App\Http\Controllers;
>
> use App\Http\Resources\TaskResource;
> use App\Models\Task;
> use App\Models\User;
> use Illuminate\Http\Request;
>
> class TaskController extends Controller
> {
>     // Provisório: na nota de Sanctum, vira $request->user()
>     private function owner(): User
>     {
>         return User::firstOrFail();
>     }
>
>     public function index()
>     {
>         return TaskResource::collection($this->owner()->tasks()->latest()->paginate(15));
>     }
>
>     public function store(Request $request)
>     {
>         $data = $request->validate(['title' => ['required', 'string', 'max:120']]);
>         $task = $this->owner()->tasks()->create($data);   // user_id preenchido pela relação
>         return new TaskResource($task);                   // 201, porque acabou de ser criada
>     }
>
>     public function show(Task $task)
>     {
>         return new TaskResource($task);
>     }
>
>     public function update(Request $request, Task $task)
>     {
>         $data = $request->validate([
>             'title' => ['sometimes', 'string', 'max:120'],   // sometimes: só valida se vier
>             'done' => ['sometimes', 'boolean'],
>         ]);
>         $task->update($data);
>         return new TaskResource($task);
>     }
>
>     public function destroy(Task $task)
>     {
>         $task->delete();
>         return response()->noContent();
>     }
> }
> ```
> No model `Task`, acrescente `protected $attributes = ['done' => false, 'priority' => 'medium'];`. O `TaskResource` é o da seção de API Resources. O erro mais comum é testar sem o `Accept: application/json` e receber um 302 quando o título falta.

## Me teste

> [!question]- O que o route model binding faz em `public function show(Task $task)`?
> Pega o valor de `{task}` da URL, busca a `Task` com esse id e entrega pronta no parâmetro. Se não existir, responde 404 antes de o método rodar.

> [!question]- Por que usar um API Resource em vez de `return $task;`?
> Porque o model devolve todas as colunas, inclusive internas como `user_id`. O resource define exatamente o que sai no JSON, num formato estável, e acerta o 201 pra model recém-criado.

> [!question]- Um `POST` sem título numa rota de API voltou 302 em vez de 422. O que faltou?
> O header `Accept: application/json`. Sem ele, o Laravel trata a requisição como de navegador e responde ao erro de validação com um redirecionamento.

> [!question]+ A rota é `Route::apiResource('tasks', ...)` e o método é `show(Task $tarefa)`. O que acontece em `GET /api/tasks/1`?
> - a) Funciona normalmente: o tipo `Task` basta
> - b) Responde 404
> - c) Responde uma tarefa vazia, sem erro, porque o nome `$tarefa` não bate com `{task}`
> - d) Erro 500 de sintaxe
>
> > [!check]- Resposta
> > **c)** O binding liga pelo nome: `{task}` só preenche uma variável `$task`. Com outro nome, o Laravel injeta um model novo e vazio. A a) é a suposição natural, e é por isso que esse bug passa despercebido.

## Consulta rápida

| Ação | Rota | Resposta típica |
|---|---|---|
| `index` | `GET /api/tasks` | 200, `TaskResource::collection(...)` |
| `store` | `POST /api/tasks` | 201, `new TaskResource($task)` |
| `show` | `GET /api/tasks/{task}` | 200 ou 404 automático |
| `update` | `PUT/PATCH /api/tasks/{task}` | 200 |
| `destroy` | `DELETE /api/tasks/{task}` | 204, `response()->noContent()` |

- [Laravel Docs: Routing](https://laravel.com/docs/routing): parâmetros, grupos, route model binding.
- [Laravel Docs: Eloquent API Resources](https://laravel.com/docs/eloquent-resources): resources, coleções, paginação e dados condicionais.

## Conexões

**Antes:** [[Eloquent ORM]], [[REST]] · **Depois:** [[Validação no Laravel]] · **Relacionados:** [[Rotas e Controllers]], [[Status Codes]], [[Middlewares]], [[Paginação e Filtros]] · **Projeto:** [[API de Tarefas em Laravel]]
