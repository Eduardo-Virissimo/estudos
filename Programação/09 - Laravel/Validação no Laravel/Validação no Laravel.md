---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Rotas e Controllers no Laravel]]"
  - "[[Validação com Zod]]"
proximo: "[[Autenticação com Laravel Sanctum]]"
relacionados:
  - "[[Validação com Zod]]"
  - "[[Status Codes]]"
  - "[[Tratamento de Erros na API]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Validação no Laravel

> [!abstract] Por que isso importa
> Toda rota que recebe dados precisa recusar o que está errado antes de tocar no banco, e o front precisa saber **qual** campo errou pra mostrar embaixo do input. No Express você montou isso com Zod e um middleware de erro. No Laravel já vem pronto: você declara as regras, e a resposta 422 com os erros por campo sai sozinha. O trabalho é saber as regras certas e onde colocá-las.

**Ao final, você consegue:**
- validar o corpo da requisição e explicar o formato da resposta 422 que o front recebe;
- escrever as regras do dia a dia: obrigatório, opcional, tamanho, enum, data, único no banco;
- mover a validação pra um Form Request e salvar só os campos validados.

## `validate()` e a resposta 422

O `$request->validate()` recebe as regras por campo. Se tudo passar, ele devolve **só os campos validados**. Se algo falhar, ele lança uma exceção que o Laravel transforma numa resposta 422, e o resto do método nem roda:

```php
public function store(Request $request)
{
    $data = $request->validate([
        'title' => ['required', 'string', 'max:120'],
        'due_date' => ['nullable', 'date'],
    ]);
    // aqui, $data tem só 'title' e 'due_date'. Qualquer outro campo do corpo ficou de fora.
}
```

O que o cliente recebe quando manda o corpo vazio:

```json
{
    "message": "The title field is required.",
    "errors": {
        "title": ["The title field is required."]
    }
}
```

`errors` é um objeto com uma lista de mensagens por campo: o front pega `errors.title[0]` e mostra embaixo do input certo. É o mesmo formato em qualquer projeto Laravel, então o time de front já espera por ele. Lembre o detalhe da nota anterior: sem o header `Accept: application/json`, em vez do 422 você recebe um redirecionamento.

## As regras do dia a dia

As regras se combinam numa lista. Estas resolvem quase tudo numa API:

```php
use App\Enums\Priority;
use Illuminate\Validation\Rule;

[
    'title'    => ['required', 'string', 'max:120'],         // obrigatório, texto, até 120
    'priority' => ['sometimes', Rule::enum(Priority::class)], // só valida se vier; um valor do enum
    'due_date' => ['nullable', 'date', 'after_or_equal:today'], // pode ser null; data de hoje em diante
    'done'     => ['sometimes', 'boolean'],                   // true/false, 1/0, "1"/"0"
    'email'    => ['required', 'email', 'unique:users,email'], // único na coluna email da tabela users
    'password' => ['required', 'string', 'min:8', 'confirmed'], // precisa de password_confirmation igual
]
```

Três parecem a mesma coisa e não são:

| Regra | O campo pode faltar? | Pode vir `null`? | Uso típico |
|---|---|---|---|
| `required` | não | não | criar: campo obrigatório |
| `sometimes` | sim (e aí nem valida) | depende das outras regras | editar (`PATCH`): só o que mudou |
| `nullable` | sim | sim | campo opcional que pode ser apagado |

> [!warning] Erro comum
> Usar as mesmas regras com `required` no `store` e no `update`. Um `PATCH` que só marca a tarefa como feita (`{"done": true}`) volta 422 pedindo o título. No update, troque `required` por `sometimes`: valida o campo quando ele vem e ignora quando não vem.

## Form Requests: a validação fora do controller

Com mais de três campos, as regras entopem o controller. O **Form Request** é uma classe só pra validação de uma ação:

```bash
php artisan make:request StoreTaskRequest
```

```php
// app/Http/Requests/StoreTaskRequest.php
class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;   // VEM false! Com false, toda requisição recebe 403
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'priority' => ['sometimes', Rule::enum(Priority::class)],
            'due_date' => ['nullable', 'date', 'after_or_equal:today'],
        ];
    }
}
```

No controller, troque o tipo do parâmetro. O Laravel valida **antes** de chamar o método:

```php
public function store(StoreTaskRequest $request)
{
    // $request->user() é o usuário logado; até ter login, use o owner() provisório da nota anterior
    $task = $request->user()->tasks()->create($request->validated());
    return new TaskResource($task);
}
```

O `validated()` é a peça que fecha a segurança vista no [[Eloquent ORM]]: só passam os campos com regra. Um `"user_id": 99` no corpo é descartado aqui, antes de chegar perto do model.

> [!warning] Erro comum
> Criar o Form Request e esquecer o `authorize()`. Ele é gerado devolvendo `false`, e toda requisição volta **403 "This action is unauthorized."**, o que parece problema de login. Se a permissão é checada em outro lugar (numa policy, como na nota [[Autenticação com Laravel Sanctum]]), devolva `true`.

> [!info]- Aprofundamento: mensagens em português
> Pra trocar as mensagens de um Form Request específico, implemente `messages()` (ex.: `'title.required' => 'Dê um título à tarefa.'`) e `attributes()` (ex.: `'due_date' => 'prazo'`). Pra traduzir tudo, defina `APP_LOCALE=pt_BR` no `.env` e crie `lang/pt_BR/validation.php`: o `php artisan lang:publish` cria a pasta `lang/en` como modelo, e há pacotes da comunidade com a tradução completa.

## Resumo

- `validate()` (ou um Form Request) devolve só os campos validados; se falhar, responde 422 com `errors` por campo.
- `required` pra criar, `sometimes` pra editar, `nullable` pro opcional que pode ser `null`.
- Form Request tira as regras do controller; o `authorize()` vem `false` e dá 403 se você esquecer.
- Salve sempre `$request->validated()`, nunca `$request->all()`: campo sem regra não passa.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (30 min).** No `tarefas-api`, crie `StoreTaskRequest` e `UpdateTaskRequest` com as regras desta nota pra `title`, `priority` e `due_date` (e `done` só no update) e use os dois no `TaskController`, salvando com `validated()`.

> [!todo] Pronto quando
> - `POST /api/tasks` com `{}` responde 422 com `errors.title`;
> - `POST` com `"priority": "urgente"` responde 422 com `errors.priority`, e com `"due_date"` de ontem, 422 com `errors.due_date`;
> - `PATCH /api/tasks/{id}` com só `{"done": true}` responde 200;
> - `POST` com `"user_id": 99` cria a tarefa na usuária de sempre (o campo foi ignorado).

> [!tip]- Dica
> O `UpdateTaskRequest` é uma cópia do `Store` com `sometimes` no lugar de `required`. Não esqueça o `authorize()` devolvendo `true` nos dois.

> [!success]- Solução
> `StoreTaskRequest`: o da seção de Form Requests, com os `use` do topo (`App\Enums\Priority` e `Illuminate\Validation\Rule`). `UpdateTaskRequest`:
> ```php
> public function authorize(): bool
> {
>     return true;
> }
>
> public function rules(): array
> {
>     return [
>         'title' => ['sometimes', 'string', 'max:120'],
>         'priority' => ['sometimes', Rule::enum(Priority::class)],
>         'due_date' => ['sometimes', 'nullable', 'date', 'after_or_equal:today'],
>         'done' => ['sometimes', 'boolean'],
>     ];
> }
> ```
> No controller:
> ```php
> public function store(StoreTaskRequest $request)
> {
>     return new TaskResource($this->owner()->tasks()->create($request->validated()));
> }
>
> public function update(UpdateTaskRequest $request, Task $task)
> {
>     $task->update($request->validated());
>     return new TaskResource($task);
> }
> ```
> O `due_date` no update tem `sometimes` **e** `nullable`: pode faltar (não mexe) ou vir `null` (apaga o prazo). O erro mais comum é esquecer o `use` do Form Request no controller e ver `Class "App\Http\Controllers\StoreTaskRequest" not found`.

## Me teste

> [!question]- O que o front recebe quando a validação falha numa API Laravel?
> Status 422 e um JSON com `message` (a primeira mensagem) e `errors`, um objeto com uma lista de mensagens pra cada campo que falhou.

> [!question]- Qual a diferença entre `required`, `sometimes` e `nullable`?
> `required` exige o campo e não aceita vazio. `sometimes` só valida o campo se ele vier (bom pra `PATCH`). `nullable` deixa o campo faltar ou vir `null`.

> [!question]- Por que salvar `$request->validated()` e não `$request->all()`?
> Porque `validated()` devolve só os campos que têm regra e passaram nela. Com `all()`, qualquer campo extra do corpo (como `user_id`) chega ao model.

> [!question]+ Você criou um Form Request e toda requisição volta 403 "This action is unauthorized.". Qual a causa mais provável?
> - a) Falta o token de autenticação
> - b) O método `authorize()` ainda devolve `false`, como vem gerado
> - c) As regras estão erradas
> - d) Falta o header `Accept: application/json`
>
> > [!check]- Resposta
> > **b)** O `make:request` gera o `authorize()` devolvendo `false`, o que barra tudo com 403. A a) daria 401, não 403, e a d) mudaria o formato da resposta, não o status de autorização.

## Consulta rápida

- [Laravel Docs: Validation](https://laravel.com/docs/validation): todas as regras disponíveis, Form Requests e mensagens customizadas.

## Conexões

**Antes:** [[Rotas e Controllers no Laravel]], [[Validação com Zod|Validação]] · **Depois:** [[Autenticação com Laravel Sanctum]] · **Relacionados:** [[Validação com Zod]], [[Status Codes]], [[Tratamento de Erros na API]] · **Projeto:** [[API de Tarefas em Laravel]]
