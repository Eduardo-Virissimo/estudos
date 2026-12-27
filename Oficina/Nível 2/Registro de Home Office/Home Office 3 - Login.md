---
tipo: etapa
importancia: alta
tempo: 3h
revisao: 20 min
pre-requisitos:
  - "[[Home Office 2 - Banco de Dados]]"
  - "[[Cookies e Sessions]]"
proximo: "[[Home Office 4 - Registrar os Dias]]"
relacionados:
  - "[[Blade]]"
  - "[[Hash de Senha (bcrypt e Argon2)]]"
  - "[[CSRF]]"
  - "[[Rate Limiting]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 3 - Login

> [!abstract] Por que isso importa
> O Laravel tem kits que geram o login inteiro num comando. Você vai usar um deles no trabalho, e na hora de consertar vai precisar saber o que ele faz. Por isso aqui o login é escrito à mão, com as peças de segurança do framework: são poucos arquivos, e dá pra entender todos.

**Ao final, você consegue:**
- fazer entrada e saída com sessão, e explicar cada passo;
- travar quem fica tentando senhas;
- montar um layout e componentes de formulário no Blade.

## Como o login funciona

O HTTP não tem memória: cada requisição chega como se fosse a primeira. Quem liga uma à outra é a **sessão**.

```text
1. Ana manda e-mail e senha
2. o Laravel acha a Ana e confere a senha contra o hash
3. cria uma sessão no banco: "sessão X é da pessoa 7"
4. devolve um cookie com o número X
5. nas próximas requisições o navegador manda o cookie, e o Laravel sabe que é a Ana
```

O cookie não tem a senha nem o nome dela. É como a ficha de um guarda-volumes: sozinha não diz nada, mas quem está com ela retira a mala. As sessões ficam na tabela `sessions`, que veio pronta.

## As mensagens em português

O Laravel busca as mensagens de erro na pasta `lang/`, no idioma do `APP_LOCALE`. Crie a pasta `lang/pt_BR` e estes dois arquivos:

**`lang/pt_BR/auth.php`**

```php
<?php

return [
    'failed' => 'E-mail ou senha incorretos.',
    'throttle' => 'Muitas tentativas. Tente de novo em :seconds segundos.',
];
```

**`lang/pt_BR/validation.php`**

```php
<?php

return [
    'required' => 'Preencha o campo :attribute.',
    'email' => 'Informe um e-mail válido.',
    'string' => 'O campo :attribute precisa ser um texto.',
    'unique' => 'Já existe um cadastro com este valor em :attribute.',
    'exists' => 'A opção escolhida em :attribute não existe.',
    'enum' => 'A opção escolhida em :attribute não existe.',
    'confirmed' => 'A confirmação de :attribute não confere.',
    'date_format' => 'O campo :attribute está num formato inválido.',
    'max' => [
        'string' => 'O campo :attribute aceita até :max caracteres.',
    ],
    'min' => [
        'string' => 'O campo :attribute precisa de pelo menos :min caracteres.',
    ],

    'attributes' => [
        'name' => 'nome',
        'email' => 'e-mail',
        'password' => 'senha',
        'date' => 'data',
        'activities' => 'atividades',
        'department_id' => 'setor',
        'role' => 'papel',
        'rejection_reason' => 'motivo',
        'month' => 'mês',
    ],
];
```

- Cada chave é o nome de uma regra de validação. `required` é a mensagem de quando falta um campo.
- `:attribute` é trocado pelo nome do campo, e a lista `attributes`, no fim, traduz esses nomes: `password` aparece como "senha".
- `max` e `min` têm uma lista dentro porque a mensagem muda com o tipo: texto conta caracteres, arquivo conta kilobytes.
- Estão aí só as regras que o projeto usa. Uma regra sem tradução aparece em inglês, e é o sinal de que falta uma linha aqui.

## Conferir a senha

Um **Form Request** é uma classe que recebe a requisição e a valida **antes** de o controller rodar. Se algo estiver errado, o Laravel volta pra página anterior com os erros, e o controller nem é chamado.

```powershell
php artisan make:request LoginRequest
```

**`app/Http/Requests/LoginRequest.php`**

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    private const MAX_ATTEMPTS = 5;

    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    public function authenticate(): void
    {
        if (RateLimiter::tooManyAttempts($this->throttleKey(), self::MAX_ATTEMPTS)) {
            throw ValidationException::withMessages([
                'email' => __('auth.throttle', ['seconds' => RateLimiter::availableIn($this->throttleKey())]),
            ]);
        }

        $credentials = [...$this->only('email', 'password'), 'active' => true];

        if (! Auth::attempt($credentials, $this->boolean('remember'))) {
            RateLimiter::hit($this->throttleKey(), decaySeconds: 60);

            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        RateLimiter::clear($this->throttleKey());
    }

    private function throttleKey(): string
    {
        return 'login:'.Str::lower($this->input('email')).'|'.$this->ip();
    }
}
```

> [!warning] Erro comum
> O arquivo gerado vem com um método `authorize()` que devolve `false`, e isso faz todo envio terminar em **403**. Aqui ele foi apagado de propósito: sem o método, o Laravel libera. Quem decide permissão neste projeto são as *policies*, da próxima etapa.

**`rules()`** diz o que precisa vir. `required` exige o campo, `string` impede que mandem uma lista no lugar do texto, e `email` confere o formato.

**`authenticate()`** é a conferência, em quatro passos:

1. **Já errou demais?** `tooManyAttempts` olha um contador. Com 5 erros, para aqui, e nem a senha certa entra até o tempo passar.
2. **Monta as credenciais.** `$this->only('email', 'password')` pega só esses dois campos. Os `...` espalham o resultado dentro do novo array, igual ao JavaScript. O `'active' => true` entra como mais uma condição, então conta desativada nem é encontrada.
3. **`Auth::attempt`** procura a pessoa por tudo que não é senha, compara a senha com o hash e, se bater, faz o login. O segundo argumento é o "continuar conectado".
4. **Errou?** `RateLimiter::hit` soma um ao contador, que zera sozinho depois de 60 segundos. Acertou? `clear` zera na hora.

**`throttleKey()`** é o nome do contador: e-mail mais IP. Se fosse só o e-mail, alguém poderia bloquear a sua conta errando de propósito. Se fosse só o IP, um escritório inteiro ficaria travado por causa de uma pessoa.

**A mensagem é a mesma** pra e-mail que não existe, senha errada e conta desativada. Dizer "este e-mail não tem conta" entrega, de graça, quem tem conta.

`throw ValidationException::withMessages(...)` interrompe tudo e volta pro formulário com o erro no campo que você indicou. O `__('auth.failed')` busca o texto `failed` no arquivo `auth.php` do idioma.

## O controller

**Controller** é quem recebe a requisição, chama quem sabe fazer o trabalho e decide a resposta.

```powershell
php artisan make:controller LoginController
```

**`app/Http/Controllers/LoginController.php`**

```php
<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class LoginController extends Controller
{
    public function create(): View
    {
        return view('auth.login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();
        $request->session()->regenerate();

        return redirect()->intended(route('home'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
```

- `create()` mostra o formulário, `store()` recebe o envio e `destroy()` encerra. São nomes que todo projeto Laravel usa: aqui, o que se cria e se destrói é a sessão.
- `store(LoginRequest $request)`: basta **pedir** a classe no parâmetro. O Laravel vê o tipo, cria o objeto, roda a validação e entrega pronto. Isso se chama injeção de dependência.
- `regenerate()` troca o número da sessão depois do login. Sem isso, alguém que tivesse colocado um número conhecido no seu navegador antes continuaria com ele, agora logado como você. O nome do ataque é *session fixation*.
- `redirect()->intended(...)` manda pra onde a pessoa **queria** ir. Se ela abriu um link do sistema e caiu no login, volta pro link. O argumento é o destino de quem veio direto.
- No `destroy()`, `logout` esquece a pessoa, `invalidate` apaga a sessão e `regenerateToken` troca o token dos formulários.

O `: View` e o `: RedirectResponse` dizem o tipo que o método devolve. Se devolver outra coisa, o PHP acusa na hora.

## Derrubar quem foi desativado

O login recusa conta desativada. Mas e quem **já estava dentro** quando o RH desativou? A sessão continuaria valendo. Quem resolve é um **middleware**, um porteiro por onde toda requisição passa antes de chegar no controller:

```powershell
php artisan make:middleware EnsureUserIsActive
```

**`app/Http/Middleware/EnsureUserIsActive.php`**

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->active === false) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors(['email' => 'Sua conta foi desativada. Fale com o RH.']);
        }

        return $next($request);
    }
}
```

- `$request->user()` é a pessoa logada, ou `null`. O `?->` só acessa `active` se houver alguém, então visitante passa direto.
- `return $next($request)` é "pode entrar": passa pro próximo da fila. Quem não chama o `$next` barra a requisição.

Registre em `bootstrap/app.php`, o arquivo que monta a aplicação:

**`bootstrap/app.php`**

```php
<?php

use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [EnsureUserIsActive::class]);
        $middleware->redirectGuestsTo(fn () => route('login'));
        $middleware->redirectUsersTo(fn () => route('home'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
```

- `web(append: [...])` põe o porteiro no fim da fila de toda página. No fim, porque ele precisa que a sessão já tenha sido aberta.
- `redirectGuestsTo` diz pra onde vai quem não entrou e tentou abrir uma página fechada.
- `redirectUsersTo` diz pra onde vai quem já entrou e abriu a tela de login.

## As rotas

**`routes/web.php`**

```php
<?php

use App\Http\Controllers\LoginController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/entrar', [LoginController::class, 'create'])->name('login');
    Route::post('/entrar', [LoginController::class, 'store']);
});

Route::middleware('auth')->group(function () {
    Route::post('/sair', [LoginController::class, 'destroy'])->name('logout');

    Route::view('/', 'inicio')->name('home');
});
```

- `Route::middleware('guest')` é o porteiro de "só quem **não** entrou". O `auth` é o contrário. O `group` aplica a todas as rotas de dentro.
- `[LoginController::class, 'create']` é a classe e o método que respondem.
- O mesmo endereço `/entrar` aparece duas vezes: `get` mostra a tela, `post` recebe o formulário.
- **Sair é `post`, não um link.** Link é `get`, e `get` não deve mudar nada: navegador e antivírus abrem links sozinhos pra adiantar o carregamento.

## O layout e os componentes

Toda página tem o mesmo cabeçalho. Em vez de copiar, você cria um **componente** do [[Blade]]: um arquivo em `resources/views/components/` que vira uma tag. `components/layout.blade.php` vira `<x-layout>`.

**`resources/views/components/layout.blade.php`**

```blade
@props(['title'])

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }} · {{ config('app.name') }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen bg-slate-50 text-slate-900">
    @auth
        <header class="border-b border-slate-200 bg-white">
            <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
                <a href="{{ route('home') }}" class="font-semibold">{{ config('app.name') }}</a>

                <nav class="flex flex-1 flex-wrap gap-4 text-sm">
                    <x-nav-link route="home">Início</x-nav-link>
                </nav>

                <span class="text-sm text-slate-600">{{ auth()->user()->name }}</span>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button class="text-sm text-slate-600 underline hover:text-slate-900">Sair</button>
                </form>
            </div>
        </header>
    @endauth

    <main class="mx-auto max-w-5xl px-4 py-8">
        <h1 class="text-2xl font-semibold">{{ $title }}</h1>

        @if (session('success'))
            <p role="status" class="mt-4 rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ session('success') }}</p>
        @endif

        @if (session('error'))
            <p role="alert" class="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{{ session('error') }}</p>
        @endif

        <div class="mt-6">{{ $slot }}</div>
    </main>
</body>
</html>
```

- `@props(['title'])` declara o que o componente recebe. Quem usa escreve `<x-layout title="Entrar">`.
- `{{ $slot }}` é o que vier entre a abertura e o fechamento da tag: o conteúdo da página.
- `@auth ... @endauth` só aparece pra quem entrou.
- `session('success')` lê um recado que vale por **uma** página. Você vai usá-lo pra avisar "Dia registrado" depois de redirecionar.
- `role="status"` e `role="alert"` fazem o leitor de tela anunciar o recado pra quem não enxerga.
- **`@csrf`** cria um campo escondido com um código secreto da sessão. Sem ele, outro site poderia ter um formulário apontando pro seu, e o navegador mandaria o cookie da vítima junto. Formulário sem `@csrf` é recusado com erro **419**. Ver [[CSRF]].

O link do menu, que se destaca quando é a página atual:

**`resources/views/components/nav-link.blade.php`**

```blade
@props(['route'])

<a href="{{ route($route) }}"
   @if (request()->routeIs($route)) aria-current="page" @endif
   class="text-slate-600 hover:text-slate-900 aria-[current=page]:font-semibold aria-[current=page]:text-indigo-700">
    {{ $slot }}
</a>
```

O `aria-current="page"` avisa que aquela é a página aberta. O Tailwind usa o próprio atributo pra pintar: `aria-[current=page]:font-semibold` quer dizer "negrito, se `aria-current` for `page`".

O botão:

**`resources/views/components/button.blade.php`**

```blade
<button {{ $attributes->merge(['class' => 'rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700']) }}>
    {{ $slot }}
</button>
```

`$attributes` é tudo que foi escrito na tag, e `merge` junta com as classes padrão. Assim `<x-button class="bg-red-700">` soma em vez de substituir.

O campo de formulário, que junta rótulo, caixa e erro:

**`resources/views/components/input.blade.php`**

```blade
@props(['name', 'label', 'type' => 'text', 'value' => null])

<div>
    <label for="{{ $name }}" class="block text-sm font-medium">{{ $label }}</label>
    <input
        id="{{ $name }}"
        name="{{ $name }}"
        type="{{ $type }}"
        @if ($type !== 'password') value="{{ old($name, $value) }}" @endif
        @error($name) aria-invalid="true" aria-describedby="{{ $name }}-error" @enderror
        {{ $attributes->merge(['class' => 'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 aria-invalid:border-red-600']) }}
    >
    @error($name)
        <p id="{{ $name }}-error" class="mt-1 text-sm text-red-700">{{ $message }}</p>
    @enderror
</div>
```

- O `for` do `label` com o `id` do `input` ligam os dois: clicar no texto foca o campo.
- `old($name, $value)` devolve o que a pessoa tinha digitado antes do erro, ou o `$value` se for a primeira vez. Sem isso, um errinho faz ela preencher tudo de novo. A senha fica de fora: ela nunca volta pra página.
- `@error($name)` só aparece se aquele campo tiver erro, e lá dentro `$message` é o texto.
- `aria-describedby` liga o erro ao campo pro leitor de tela.

Agora as páginas ficam curtas. A de login:

**`resources/views/auth/login.blade.php`**

```blade
<x-layout title="Entrar">
    <form method="POST" action="{{ route('login') }}" class="max-w-sm space-y-4">
        @csrf

        <x-input name="email" label="E-mail" type="email" autocomplete="username" required autofocus />
        <x-input name="password" label="Senha" type="password" autocomplete="current-password" required />

        <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" name="remember" value="1" @checked(old('remember'))>
            Continuar conectado neste computador
        </label>

        <x-button>Entrar</x-button>
    </form>
</x-layout>
```

`autocomplete="username"` e `current-password` fazem o gerenciador de senhas reconhecer os campos.

E a inicial, usando o layout:

**`resources/views/inicio.blade.php`**

```blade
<x-layout title="Início">
    <p>Olá, {{ auth()->user()->name }}. Hoje é {{ now()->translatedFormat('l, d \d\e F \d\e Y') }}.</p>
</x-layout>
```

Com o `composer run dev` ligado, abra `http://localhost:8000`. Você cai em `/entrar`. Entre com `ana@example.com` e senha `password`.

> [!warning] Erro comum
> Botão invisível, ou tudo colado sem espaçamento? O CSS é antigo. O Tailwind gera só as classes que **encontra nos seus arquivos**, então telas novas pedem o Vite ligado (`composer run dev`) ou um `npm run build`.

## Os testes

A página inicial agora exige login, então apague o teste antigo com `Remove-Item tests/Feature/HomeTest.php`. Crie o novo com `php artisan make:test LoginTest`:

**`tests/Feature/LoginTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_quem_nao_entrou_vai_para_o_login(): void
    {
        $this->get('/')->assertRedirect('/entrar');
    }

    public function test_entra_com_a_senha_certa(): void
    {
        $ana = User::factory()->create();

        $this->post('/entrar', ['email' => $ana->email, 'password' => 'password'])
            ->assertRedirect('/');

        $this->assertAuthenticatedAs($ana);
    }

    public function test_senha_errada_e_email_inexistente_dao_a_mesma_resposta(): void
    {
        $ana = User::factory()->create();

        $this->post('/entrar', ['email' => $ana->email, 'password' => 'errada'])
            ->assertSessionHasErrors(['email' => 'E-mail ou senha incorretos.']);

        $this->post('/entrar', ['email' => 'ninguem@example.com', 'password' => 'errada'])
            ->assertSessionHasErrors(['email' => 'E-mail ou senha incorretos.']);

        $this->assertGuest();
    }

    public function test_depois_de_cinco_erros_nem_a_senha_certa_entra(): void
    {
        $ana = User::factory()->create();

        foreach (range(1, 5) as $tentativa) {
            $this->post('/entrar', ['email' => $ana->email, 'password' => 'errada']);
        }

        $this->post('/entrar', ['email' => $ana->email, 'password' => 'password']);

        $this->assertGuest();
    }

    public function test_conta_desativada_nao_entra(): void
    {
        $exFuncionario = User::factory()->inactive()->create();

        $this->post('/entrar', ['email' => $exFuncionario->email, 'password' => 'password'])
            ->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_desativar_a_conta_derruba_quem_ja_estava_dentro(): void
    {
        $ana = User::factory()->create();
        $this->actingAs($ana)->get('/')->assertOk();

        $ana->active = false;
        $ana->save();

        $this->get('/')->assertRedirect('/entrar');
        $this->assertGuest();
    }

    public function test_sair_encerra_a_sessao(): void
    {
        $this->actingAs(User::factory()->create())
            ->post('/sair')
            ->assertRedirect('/entrar');

        $this->assertGuest();
    }
}
```

- `$this->post('/entrar', [...])` envia o formulário. Nos testes, o Laravel dispensa o `@csrf`.
- `actingAs($ana)` entra como a Ana sem passar pelo formulário. Use quando o login não é o assunto do teste.
- `assertGuest()` confere que **ninguém** está logado. Repare que os testes conferem isso, e não só a mensagem: o que importa é a pessoa não ter entrado.
- O `foreach (range(1, 5) ...)` erra cinco vezes seguidas, e depois a senha **certa** também precisa ser barrada.

## Confira

- `php artisan test` mostra 9 testes passando.
- Entre como Ana e abra `/entrar`: você volta pra página inicial.
- Erre a senha 6 vezes: aparece "Muitas tentativas" com os segundos.
- Apague o `@csrf` do login e tente entrar: erro 419. Desfaça.
- Commit: `git commit -am` não pega arquivo novo, então use `git add .` e `git commit -m "Adiciona login com limite de tentativas"`.

## Me teste

> [!question]- O que o cookie de sessão guarda?
> Só um identificador. O Laravel usa esse número pra achar a sessão no banco, e é lá que está de quem ela é.

> [!question]- Por que a chave do limite junta e-mail e IP?
> Só com o e-mail, qualquer um bloquearia a conta de outra pessoa errando de propósito. Só com o IP, uma pessoa travaria todo mundo da mesma rede.

> [!question]- Se o login já recusa conta desativada, por que existe o middleware?
> Pra quem já estava dentro. O login só confere na entrada, e a sessão aberta continuaria valendo depois da desativação.

> [!question]- Por que chamar `regenerate()` depois do login?
> Pra trocar o número da sessão. Quem conhecesse o número antigo não pode continuar com ele depois que a pessoa entrou.

> [!question]+ Um formulário novo devolve 419 ao enviar. O que falta?
> - a) o `@csrf` dentro do `<form>`
> - b) a rota `post`
> - c) o `authorize()` no Form Request
> - d) entrar no sistema
>
> > [!check]- Resposta
> > **a)** O 419 é o token ausente ou vencido. Rota que não existe daria 404 ou 405, e o `authorize()` devolvendo `false` daria 403.

## Conexões

**Antes:** [[Home Office 2 - Banco de Dados]], [[Cookies e Sessions]] · **Depois:** [[Home Office 4 - Registrar os Dias]] · **Relacionados:** [[Blade]], [[Hash de Senha (bcrypt e Argon2)]], [[CSRF]], [[Rate Limiting]] · **Projeto:** [[Registro de Home Office]]
