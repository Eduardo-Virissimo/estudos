---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Validação no Laravel]]"
  - "[[Autenticação]]"
proximo: "[[Testes no Laravel]]"
relacionados:
  - "[[Autorização e RBAC]]"
  - "[[JWT e Refresh Token]]"
  - "[[Hash de Senha (bcrypt e Argon2)]]"
  - "[[HTTP]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Autenticação com Laravel Sanctum

> [!abstract] Por que isso importa
> Uma API de tarefas sem login é um bloco de notas público. E login sem checar o **dono** é pior: a Ana troca o id na URL e apaga a tarefa da Bia, o bug de segurança mais comum em API (o OWASP chama de *Broken Object Level Authorization*). No Laravel, o Sanctum resolve o "quem é você" com tokens, e as policies resolvem o "isso é seu?". Esta nota monta os dois.

**Ao final, você consegue:**
- criar rotas de cadastro, login e logout que devolvem e apagam tokens do Sanctum;
- proteger rotas com `auth:sanctum` e usar `$request->user()` no lugar do usuário fixo;
- escrever uma policy que devolve 403 quando alguém mexe no recurso de outra pessoa.

## Como o token do Sanctum funciona

O `php artisan install:api` (da nota [[Rotas e Controllers no Laravel]]) já instalou o Sanctum e criou a tabela `personal_access_tokens`. Falta o model `User` saber criar tokens, com um trait:

```php
// app/Models/User.php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;   // HasApiTokens ganha o createToken()
    // ...
}
```

O fluxo é o de qualquer token de API:

```text
1. POST /api/login com e-mail e senha     -> o servidor confere e cria um token
2. resposta: {"token": "1|kD8x..."}       -> o cliente guarda
3. toda requisição seguinte manda o header:
   Authorization: Bearer 1|kD8x...        -> o Sanctum acha o token e sabe quem é
```

Diferente do [[JWT e Refresh Token|JWT]], o token do Sanctum não carrega dados: é uma chave aleatória guardada (com hash) no banco. A vantagem é que **revogar é apagar a linha**: logout de verdade, na hora, coisa que o JWT não faz sem esforço extra.

## Cadastro, login e logout

```php
// app/Http/Controllers/AuthController.php
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::create($data);   // o cast 'password' => 'hashed' do User já guarda com hash

        return response()->json(['token' => $user->createToken('api')->plainTextToken], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        // mesma mensagem pra e-mail inexistente e senha errada: não conte qual dos dois falhou
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'E-mail ou senha inválidos.']);
        }

        return ['token' => $user->createToken('api')->plainTextToken];
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();   // apaga só o token desta sessão
        return response()->noContent();
    }
}
```

O `plainTextToken` só existe nesse momento: no banco fica o hash. Se o cliente perder, faz login de novo. A senha também nunca é guardada como texto: o cast `hashed` do model usa bcrypt ([[Hash de Senha (bcrypt e Argon2)]]), e o `Hash::check` compara com segurança.

## Protegendo as rotas

O middleware `auth:sanctum` barra quem não mandou um token válido, com **401**. Dentro das rotas protegidas, `$request->user()` é o dono do token:

```php
// routes/api.php
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('tasks', TaskController::class);
});
```

No `TaskController`, o `owner()` provisório some: tudo passa a partir de `$request->user()`. A listagem fica `$request->user()->tasks()->latest()->paginate(15)`, então cada pessoa só **lista** o que é dela.

> [!warning] Erro comum
> Testar uma rota protegida sem token e sem `Accept: application/json` e receber **500** com `Route [login] not defined`. Sem o header, o Laravel acha que é um navegador e tenta redirecionar pra página de login, que uma API não tem. Com o header, a resposta é o 401 `{"message":"Unauthenticated."}` esperado.

## Autorização: isso é seu?

Filtrar a listagem não basta. A rota `GET /api/tasks/{task}` busca qualquer tarefa pelo id, de qualquer pessoa. Quem decide se o usuário pode ver, editar ou apagar **aquela** tarefa é uma **policy** ([[Autorização e RBAC|Autorização]]):

```bash
php artisan make:policy TaskPolicy --model=Task
```

```php
// app/Policies/TaskPolicy.php
class TaskPolicy
{
    public function view(User $user, Task $task): bool
    {
        return $user->id === $task->user_id;
    }

    public function update(User $user, Task $task): bool
    {
        return $user->id === $task->user_id;
    }

    public function delete(User $user, Task $task): bool
    {
        return $user->id === $task->user_id;
    }
}
```

Pela convenção de nomes (`App\Policies\TaskPolicy` pra `App\Models\Task`), o Laravel acha a policy sozinho. No controller, uma linha antes de agir:

```php
use Illuminate\Support\Facades\Gate;

public function update(UpdateTaskRequest $request, Task $task)
{
    Gate::authorize('update', $task);       // false na policy -> 403, e o método para aqui
    $task->update($request->validated());
    return new TaskResource($task);
}
```

Faça o mesmo no `show` (`'view'`) e no `destroy` (`'delete'`). Assim a resposta separa os dois problemas: **401** é "não sei quem você é", **403** é "sei, mas isso não é seu".

> [!info]- Aprofundamento: limitar tentativas de login
> Sem limite, um robô testa milhares de senhas por minuto. O middleware `throttle` resolve com um parâmetro: `Route::post('/login', ...)->middleware('throttle:5,1');` aceita 5 tentativas por minuto por IP e responde 429 depois disso ([[Rate Limiting]]).

## Resumo

- Sanctum: login cria um token (`createToken`), o cliente manda `Authorization: Bearer ...`, logout apaga o token.
- `auth:sanctum` protege as rotas (401 sem token) e libera `$request->user()`.
- Login com a mesma mensagem pra e-mail e senha errados; senha sempre com hash.
- Policy responde "isso é seu?": `Gate::authorize('update', $task)` devolve 403 se não for.
- Filtrar a listagem pelo usuário **e** autorizar cada ação no item: um não substitui o outro.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (40 min).** No `tarefas-api`, adicione cadastro, login e logout, proteja as rotas de tarefa, crie a `TaskPolicy` e troque o `owner()` por `$request->user()` em todo o controller. Teste com duas contas (Ana e Bia).

> [!todo] Pronto quando
> - `POST /api/register` responde 201 com `token`, e o e-mail repetido responde 422;
> - `GET /api/tasks` sem token responde 401 (com `Accept: application/json`);
> - com o token da Ana, a listagem mostra só as tarefas dela, e `PATCH` numa tarefa da Bia responde 403;
> - depois do `POST /api/logout`, o mesmo token passa a responder 401.

> [!tip]- Dica
> Crie as duas contas pelo `/register` e guarde os dois tokens no Insomnia como variáveis de ambiente. Pra uma tarefa da Bia, crie com o token dela e anote o id.

> [!success]- Solução
> O `AuthController`, as rotas e a `TaskPolicy` são os da nota. O `TaskController` final:
> ```php
> public function index(Request $request)
> {
>     return TaskResource::collection($request->user()->tasks()->latest()->paginate(15));
> }
>
> public function store(StoreTaskRequest $request)
> {
>     return new TaskResource($request->user()->tasks()->create($request->validated()));
> }
>
> public function show(Task $task)
> {
>     Gate::authorize('view', $task);
>     return new TaskResource($task);
> }
>
> public function update(UpdateTaskRequest $request, Task $task)
> {
>     Gate::authorize('update', $task);
>     $task->update($request->validated());
>     return new TaskResource($task);
> }
>
> public function destroy(Task $task)
> {
>     Gate::authorize('delete', $task);
>     $task->delete();
>     return response()->noContent();
> }
> ```
> Confira se o `User` tem `use HasApiTokens` (o `createToken` não existe sem ele: `Call to undefined method App\Models\User::createToken()`). O erro mais comum é proteger só a listagem com o filtro pelo usuário e esquecer o `Gate::authorize` no `show`, `update` e `destroy`.

## Me teste

> [!question]- Qual a diferença entre 401 e 403 nesta API?
> 401 significa que a requisição não tem um token válido: o servidor não sabe quem é. 403 significa que sabe quem é, mas a policy disse que aquele recurso não é dela.

> [!question]- Por que o login devolve a mesma mensagem pra e-mail inexistente e senha errada?
> Pra não revelar quais e-mails estão cadastrados. Mensagens diferentes deixariam um atacante descobrir contas válidas antes de tentar senhas.

> [!question]- Filtrar a listagem com `$request->user()->tasks()` já protege as tarefas dos outros?
> Não. Protege só o `index`. As rotas com `{task}` buscam qualquer tarefa pelo id, então `show`, `update` e `destroy` precisam do `Gate::authorize` com a policy.

> [!question]+ Uma rota com `auth:sanctum`, chamada sem token e sem `Accept: application/json`, devolve 500 `Route [login] not defined`. O que está acontecendo?
> - a) O Sanctum não foi instalado
> - b) O token expirou
> - c) O Laravel achou que era um navegador e tentou redirecionar pra rota `login`, que não existe numa API
> - d) Falta a policy
>
> > [!check]- Resposta
> > **c)** Sem o header, o middleware de autenticação redireciona pra página de login. Com `Accept: application/json`, a resposta vira o 401 esperado. A a) daria erro ao usar `createToken` ou o guard `sanctum`, não esse.

## Consulta rápida

- [Laravel Docs: Sanctum](https://laravel.com/docs/sanctum): tokens de API, habilidades (*abilities*) e autenticação de SPA.
- [Laravel Docs: Authorization](https://laravel.com/docs/authorization): gates, policies e como usá-las em controllers.

## Conexões

**Antes:** [[Validação no Laravel]], [[Autenticação]] · **Depois:** [[Testes no Laravel]] · **Relacionados:** [[Autorização e RBAC|Autorização]], [[JWT e Refresh Token|JWT]], [[Hash de Senha (bcrypt e Argon2)]], [[HTTP|Headers]] · **Projeto:** [[API de Tarefas em Laravel]]
