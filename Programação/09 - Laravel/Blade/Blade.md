---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Rotas e Controllers no Laravel]]"
  - "[[HTML Semântico]]"
proximo: "[[Filas e Jobs no Laravel]]"
relacionados:
  - "[[XSS e Sanitização]]"
  - "[[CSRF]]"
  - "[[MVC e Arquitetura em Camadas]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Blade

> [!abstract] Por que isso importa
> Nem todo projeto Laravel é uma API com React na frente. Muito sistema interno, painel administrativo e site legado monta o HTML no servidor, com Blade. Se a vaga é de manutenção, você vai abrir um `.blade.php` na primeira semana. Não precisa dominar: precisa ler, mexer sem quebrar e não abrir um buraco de XSS.

**Ao final, você consegue:**
- devolver uma página de um controller com `view()` e mostrar dados com `{{ }}`;
- usar `@if`, `@forelse` e `@csrf` num template;
- explicar a diferença entre `{{ }}` e `{!! !!}` e quando a segunda é perigosa.

## Da rota ao HTML

Um template Blade é um arquivo `.blade.php` em `resources/views/`. O controller (ou a rota) passa os dados e o Blade monta o HTML:

```php
// routes/web.php
Route::get('/tarefas', function () {
    $tasks = App\Models\Task::latest()->take(20)->get();
    return view('tasks.index', ['tasks' => $tasks]);   // tasks.index = resources/views/tasks/index.blade.php
});
```

```blade
{{-- resources/views/tasks/index.blade.php (comentário do Blade: não vai pro HTML) --}}
<h1>Minhas tarefas</h1>

<ul>
    @forelse ($tasks as $task)
        <li>
            {{ $task->title }}
            @if ($task->done)
                <span>(feita)</span>
            @endif
        </li>
    @empty
        <li>Nenhuma tarefa ainda.</li>
    @endforelse
</ul>
```

O `@forelse` é um `foreach` com o caso da lista vazia embutido, o que toda tela de listagem precisa. As diretivas `@if`, `@foreach` e companhia viram PHP comum por baixo; o Blade só deixa mais legível.

## `{{ }}` escapa, `{!! !!}` não

O `{{ $x }}` passa o valor por `htmlspecialchars` antes de imprimir: se alguém cadastrar uma tarefa com o título `<script>alert(1)</script>`, a página mostra o texto, e o script **não roda**. Essa é a proteção padrão contra [[XSS e Sanitização|XSS]].

O `{!! $x !!}` imprime o valor cru, como HTML. Ele existe pra quando o conteúdo é HTML que **você** gerou e confia.

```blade
{{ $task->title }}         {{-- seguro: <script> aparece como texto --}}
{!! $task->title !!}       {{-- PERIGOSO: o <script> do usuário roda no navegador de quem abrir a página --}}
```

> [!warning] Erro comum
> Usar `{!! !!}` pra "consertar" um texto que apareceu com `&lt;b&gt;` na tela. O texto apareceu escapado porque veio do usuário, e é justamente aí que o `{!! !!}` vira XSS. Se precisa de formatação vinda do usuário, use Markdown convertido por uma biblioteca que limpe o HTML.

## Formulários e layout

Formulário que envia dados (`POST`, `PUT`, `DELETE`) precisa do `@csrf`, que gera um campo escondido com um token. Sem ele, o Laravel recusa o envio com **419 Page Expired**: é a proteção contra [[CSRF]]. HTML só tem `GET` e `POST`, então pra outros métodos use `@method`:

```blade
<form method="POST" action="/tarefas/{{ $task->id }}">
    @csrf
    @method('DELETE')
    <button type="submit">Apagar</button>
</form>
```

Pra não repetir o `<html>`, o `<head>` e o menu em toda página, crie um **componente** de layout. Tudo o que estiver entre as tags vira o `$slot`:

```blade
{{-- resources/views/components/layout.blade.php --}}
@props(['title' => 'Tarefas'])  {{-- declara o atributo title, com valor padrão --}}
<!DOCTYPE html>
<html lang="pt-BR">
<head><title>{{ $title }}</title></head>
<body>
    <main>{{ $slot }}</main>
</body>
</html>
```

```blade
{{-- em qualquer página --}}
<x-layout title="Minhas tarefas">
    <h1>Minhas tarefas</h1>
</x-layout>
```

> [!info]- Aprofundamento: `@extends` e `@section`
> Projetos mais antigos fazem o layout com herança: a página começa com `@extends('layouts.app')` e preenche blocos com `@section('content') ... @endsection`, que o layout imprime com `@yield('content')`. Funciona igual; os componentes (`<x-...>`) são o jeito recomendado hoje.

## Resumo

- `view('pasta.arquivo', [...])` renderiza `resources/views/pasta/arquivo.blade.php` com os dados.
- `{{ }}` escapa e protege de XSS; `{!! !!}` imprime cru: nunca com dado do usuário.
- `@forelse` lista com o caso vazio; formulário de envio precisa de `@csrf` (sem ele, 419).
- Layout comum vira um componente com `{{ $slot }}`, usado com `<x-layout>`.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (20 min).** No `tarefas-api`, crie a página `GET /tarefas` (em `routes/web.php`) que lista as 20 tarefas mais recentes usando um componente de layout, com "(feita)" nas concluídas e uma mensagem quando não houver nenhuma. Depois, cadastre pelo `tinker` uma tarefa com o título `<b>negrito?</b>` e veja como ela aparece.

> [!todo] Pronto quando
> - `localhost:8000/tarefas` mostra a lista, dentro do layout (o título da aba vem do componente);
> - a tarefa `<b>negrito?</b>` aparece com as tags como texto, sem negrito;
> - com o banco vazio (`Task::query()->delete()` no `tinker`), a página mostra "Nenhuma tarefa ainda.".

> [!tip]- Dica
> Os três arquivos estão na nota: a rota da primeira seção, o componente `layout` e a página, com o conteúdo do `<ul>` dentro de `<x-layout title="Minhas tarefas">`.

> [!success]- Solução
> `resources/views/tasks/index.blade.php`:
> ```blade
> <x-layout title="Minhas tarefas">
>     <h1>Minhas tarefas</h1>
>     <ul>
>         @forelse ($tasks as $task)
>             <li>{{ $task->title }} @if ($task->done) <span>(feita)</span> @endif</li>
>         @empty
>             <li>Nenhuma tarefa ainda.</li>
>         @endforelse
>     </ul>
> </x-layout>
> ```
> O `<b>` aparece como texto porque o `{{ }}` escapou. O erro mais comum é criar o layout em `resources/views/layout.blade.php`: componentes `<x-...>` precisam estar em `resources/views/components/`.

## Me teste

> [!question]- Um formulário `POST` volta 419 Page Expired. O que falta?
> O `@csrf` dentro do `<form>`. Sem o token CSRF, o Laravel recusa qualquer envio que não seja `GET`.

> [!question]- O que o `@forelse` tem que o `@foreach` não tem?
> O bloco `@empty`, que é mostrado quando a lista está vazia, sem precisar de um `@if` separado.

> [!question]+ Qual forma de imprimir o título de uma tarefa cadastrada pelo usuário é segura?
> - a) `{!! $task->title !!}`
> - b) `<?php echo $task->title; ?>`
> - c) `{{ $task->title }}`
> - d) `@raw($task->title)`
>
> > [!check]- Resposta
> > **c)** O `{{ }}` escapa o HTML antes de imprimir. A a) e a b) imprimem o valor cru e abrem espaço pra XSS. A d) não existe no Blade.

## Consulta rápida

- [Laravel Docs: Blade Templates](https://laravel.com/docs/blade): diretivas, componentes e layouts.

## Conexões

**Antes:** [[Rotas e Controllers no Laravel]], [[HTML Semântico]] · **Depois:** [[Filas e Jobs no Laravel]] · **Relacionados:** [[XSS e Sanitização|XSS]], [[CSRF]], [[MVC e Arquitetura em Camadas|MVC]] · **Projeto:** [[API de Tarefas em Laravel]]
