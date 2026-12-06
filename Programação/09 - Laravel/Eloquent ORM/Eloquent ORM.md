---
tipo: nota
importancia: media
tempo: 55 min
revisao: 15 min
pre-requisitos:
  - "[[Migrations, Seeders e Factories no Laravel]]"
  - "[[ORM e Prisma]]"
proximo: "[[Rotas e Controllers no Laravel]]"
relacionados:
  - "[[Problema N+1]]"
  - "[[ORM e Prisma]]"
  - "[[PostgreSQL]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Eloquent ORM

> [!abstract] Por que isso importa
> O Eloquent é o motivo de muita gente escolher Laravel: `$user->tasks()->where('done', false)->get()` e pronto, sem SQL à mão. Mas é também onde aparecem os dois problemas mais comentados em code review de projeto Laravel: a listagem que faz 101 consultas (N+1) e o `create($request->all())` que deixa o usuário escrever em qualquer coluna. Esta nota ensina a usar a facilidade sem cair nos dois.

**Ao final, você consegue:**
- consultar, criar, editar e apagar registros com um model, convertendo colunas pra `bool`, data e enum;
- declarar `hasMany` e `belongsTo` e criar uma tarefa já ligada ao usuário;
- achar um N+1 contando as consultas e corrigir com `with()`.

## Model: uma classe por tabela

Um model é uma classe que representa uma tabela ([[ORM e Prisma|ORM]]). Pela convenção, `Task` usa a tabela `tasks`, a chave `id` e as colunas `created_at`/`updated_at`. Sem configurar nada, as colunas viram propriedades:

```php
// app/Models/Task.php
namespace App\Models;

use App\Enums\Priority;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    protected $fillable = ['title', 'priority', 'done', 'due_date'];  // o que pode vir num create/update

    protected function casts(): array
    {
        return [
            'done' => 'boolean',            // no SQLite vem 0/1; aqui vira true/false
            'due_date' => 'date',           // vira objeto de data (Carbon)
            'priority' => Priority::class,  // vira o enum App\Enums\Priority
        ];
    }
}
```

O `priority` usa um enum como o da nota [[Recursos do PHP 8]], em `app/Enums/Priority.php`, com os casos `Low = 'low'`, `Medium = 'medium'` e `High = 'high'`. O cast converte nos dois sentidos: lê `'high'` do banco como `Priority::High` e grava o enum como `'high'`.

```php
$pendentes = Task::where('done', false)          // monta a consulta...
    ->orderByDesc('created_at')
    ->get();                                     // ...e só executa no get(): Collection de Task

$task = Task::find(1);           // Task ou null
$task = Task::findOrFail(1);     // Task ou exceção (vira 404 numa rota)
Task::where('done', true)->count();

$task->update(['done' => true]); // UPDATE
$task->delete();                 // DELETE
```

Repare no padrão: os métodos (`where`, `orderBy`) **montam** a consulta, e `get()`, `first()`, `count()` ou `paginate()` **executam**. Sem eles, nada vai ao banco.

## `$fillable`: quem pode escrever em quê

`Task::create([...])` e `$task->update([...])` recebem um array com várias colunas de uma vez (*mass assignment*). Por segurança, o Eloquent só aceita as colunas listadas em `$fillable`; o resto ele recusa com `MassAssignmentException` ou, dependendo da configuração, ignora sem avisar.

```php
// PERIGOSO: o cliente pode mandar "user_id": 2 no JSON e criar tarefa na conta de outra pessoa
Task::create($request->all());

// CERTO: só os campos validados, e o dono vem do usuário logado
$request->user()->tasks()->create($request->validated());
```

O `user_id` não está no `$fillable` de propósito: ele nunca deve vir do corpo da requisição. Quem define o dono é a relação, como você vai ver agora. O `validated()` vem de [[Validação no Laravel]].

> [!warning] Erro comum
> Resolver o `MassAssignmentException` com `protected $guarded = [];` (que libera todas as colunas) e depois usar `$request->all()`. Some o erro e abre o buraco de segurança. Liste no `$fillable` só o que o usuário pode mandar.

## Relacionamentos

Com a coluna `user_id` na tabela `tasks`, você declara a relação dos dois lados:

```php
// app/Models/User.php
public function tasks(): HasMany            // um usuário TEM MUITAS tarefas
{
    return $this->hasMany(Task::class);
}

// app/Models/Task.php
public function user(): BelongsTo           // uma tarefa PERTENCE A um usuário
{
    return $this->belongsTo(User::class);
}
```

(Os tipos `HasMany` e `BelongsTo` vêm de `Illuminate\Database\Eloquent\Relations`, com `use` no topo de cada model.)

Agora a diferença mais importante do Eloquent, entre propriedade e método:

```php
$user->tasks;                                   // PROPRIEDADE: busca todas e devolve a Collection
$user->tasks()->where('done', false)->get();    // MÉTODO: uma consulta que você continua montando
$user->tasks()->create(['title' => 'Nova']);    // cria já com user_id preenchido
$task->user->name;                              // o dono da tarefa
```

Use o método quando quiser filtrar, contar ou criar pela relação; a propriedade quando quiser tudo.

## O N+1 e o `with()`

Você lista 100 tarefas mostrando o nome do dono de cada uma:

```php
$tasks = Task::all();                  // 1 consulta: SELECT * FROM tasks
foreach ($tasks as $task) {
    echo $task->user->name;            // +1 consulta POR TAREFA: SELECT * FROM users WHERE id = ?
}                                      // total: 101 consultas
```

Esse é o [[Problema N+1]]: com 10 tarefas no seu banco, ninguém percebe; com 10 mil em produção, a página trava. A correção é o [[Problema N+1|Eager Loading]], que carrega as relações de uma vez:

```php
$tasks = Task::with('user')->get();    // 2 consultas: as tarefas + os usuários delas (WHERE id IN (...))
```

Pra pegar o N+1 antes do code review, faça o Laravel **quebrar** quando uma relação for carregada sem `with()`, só fora de produção:

```php
// app/Providers/AppServiceProvider.php
use Illuminate\Database\Eloquent\Model;

public function boot(): void
{
    Model::preventLazyLoading(! app()->isProduction());
}
```

> [!info]- Aprofundamento: contar as consultas no tinker
> ```php
> DB::enableQueryLog();
> Task::all()->each(fn ($t) => $t->user->name);
> count(DB::getQueryLog());   // 21 com 20 tarefas
> ```
> Rode `DB::flushQueryLog()` e repita com `Task::with('user')->get()`: dá 2. Num projeto grande, o pacote Laravel Debugbar mostra a contagem em cada página.

## Resumo

- Métodos como `where` montam a consulta; `get`, `first`, `count` e `paginate` executam.
- `$fillable` lista o que o usuário pode mandar; nunca `create($request->all())`, e o dono vem da relação.
- `hasMany`/`belongsTo` declaram a relação; `$user->tasks` traz tudo, `$user->tasks()` continua a consulta.
- Relação dentro de laço sem `with()` é N+1: use `with('relacao')` e ligue o `preventLazyLoading` em desenvolvimento.
- Casts convertem colunas pra `bool`, data e enum automaticamente.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (35 min).** No `tarefas-api`, complete o model `Task` (fillable, casts com o enum `Priority`, relação `user`) e adicione a relação `tasks` no `User`. Ligue o `preventLazyLoading`. Depois, no `tinker`, prove o N+1 e a correção contando as consultas.

> [!todo] Pronto quando
> - no `tinker`, `User::first()->tasks()->create(['title' => 'Criada pela relação'])` cria uma tarefa com o `user_id` certo;
> - `Task::first()->priority` mostra um caso do enum (ex.: `App\Enums\Priority::High`), não uma string;
> - percorrer `Task::all()` acessando `->user` lança `LazyLoadingViolationException`, e com `Task::with('user')->get()` funciona;
> - `Task::create(['title' => 'x', 'user_id' => 1])` **não** grava o `user_id` vindo do array (aparece erro ou o campo é ignorado).

> [!tip]- Dica
> O `tinker` roda com o ambiente do `.env` (`APP_ENV=local`), então o `preventLazyLoading` está ligado lá também. Se mexer em código com o `tinker` aberto, saia (`exit`) e abra de novo pra carregar a mudança.

> [!success]- Solução
> `app/Enums/Priority.php`:
> ```php
> <?php
>
> namespace App\Enums;
>
> enum Priority: string
> {
>     case Low = 'low';
>     case Medium = 'medium';
>     case High = 'high';
> }
> ```
> O model `Task` é o da primeira seção, mais o método `user()` da seção de relacionamentos (com `use Illuminate\Database\Eloquent\Relations\BelongsTo;`). No `User`, o método `tasks()` (com `use Illuminate\Database\Eloquent\Relations\HasMany;`). No `AppServiceProvider`, o `preventLazyLoading`. No `tinker`:
> ```php
> use App\Models\{Task, User};
> User::first()->tasks()->create(['title' => 'Criada pela relação']);
> Task::first()->priority;                          // App\Enums\Priority { name: "High", value: "high" }
> Task::all()->each(fn ($t) => $t->user->name);     // LazyLoadingViolationException
> Task::with('user')->get()->each(fn ($t) => $t->user->name);  // ok
> ```
> O último critério mostra o `$fillable` agindo: `user_id` não está na lista, então o Eloquent descarta o campo e o banco recusa a linha sem dono (`NOT NULL constraint failed: tasks.user_id`). O erro mais comum é esquecer o `use` dos tipos `HasMany`/`BelongsTo` e ver `Class "App\Models\HasMany" not found`, a pegadinha de namespace da nota [[Orientação a Objetos no PHP]].

## Me teste

> [!question]- Qual a diferença entre `$user->tasks` e `$user->tasks()`?
> A propriedade executa a consulta e devolve todas as tarefas numa Collection. O método devolve a relação como consulta ainda não executada, pra você continuar com `where`, `count`, `create` etc.

> [!question]- Por que `Task::create($request->all())` é perigoso, mesmo com `$fillable`?
> Porque qualquer campo que esteja no `$fillable` pode ser mandado pelo cliente, inclusive um que ele não deveria controlar. O certo é criar com `$request->validated()` (só o que passou na validação) e definir o dono pela relação (`$request->user()->tasks()->create(...)`).

> [!question]- Uma listagem de 50 tarefas mostra o nome do dono de cada uma e faz 51 consultas. Como corrigir?
> Carregando a relação junto: `Task::with('user')->get()`. Isso faz 2 consultas (tarefas e usuários), não importa quantas tarefas existam.

> [!question]+ Quando o código abaixo vai ao banco? `$q = Task::where('done', false)->orderBy('title');`
> - a) Na hora, e `$q` já tem as tarefas
> - b) Só quando você chamar algo como `$q->get()` ou `$q->count()`
> - c) Duas vezes: uma no `where` e outra no `orderBy`
> - d) Nunca: `where` só funciona em Collection
>
> > [!check]- Resposta
> > **b)** `where` e `orderBy` só montam a consulta; `get`, `first`, `count` e `paginate` executam. A a) é a confusão mais comum, e é por isso que esquecer o `get()` devolve um objeto de consulta em vez das tarefas.

## Consulta rápida

| Código | O que faz |
|---|---|
| `Task::find($id)` / `findOrFail($id)` | busca por id (null / exceção 404) |
| `Task::where('col', $v)->get()` | filtra |
| `->first()` / `->count()` / `->exists()` | um / contagem / existe? |
| `->paginate(15)` | página com links e total |
| `Task::create([...])` / `$t->update([...])` / `$t->delete()` | cria / edita / apaga |
| `$user->tasks()->create([...])` | cria já ligado ao dono |
| `Task::with('user')->get()` | eager loading |

- [Laravel Docs: Eloquent](https://laravel.com/docs/eloquent): consultas, inserção, mass assignment e casts.
- [Laravel Docs: Eloquent Relationships](https://laravel.com/docs/eloquent-relationships): todos os tipos de relação e o eager loading.

## Conexões

**Antes:** [[Migrations, Seeders e Factories no Laravel]], [[ORM e Prisma|ORM]] · **Depois:** [[Rotas e Controllers no Laravel]] · **Relacionados:** [[Problema N+1]], [[Problema N+1|Eager Loading]], [[ORM e Prisma|Prisma]], [[PostgreSQL|SQL]] · **Projeto:** [[API de Tarefas em Laravel]]
