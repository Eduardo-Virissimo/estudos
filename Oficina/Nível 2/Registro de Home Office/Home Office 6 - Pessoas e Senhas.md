---
tipo: etapa
importancia: alta
tempo: 3h
revisao: 20 min
pre-requisitos:
  - "[[Home Office 5 - Avaliação do Gestor]]"
  - "[[Recuperação de Senha]]"
proximo: "[[Home Office 7 - Relatório e CSV]]"
relacionados:
  - "[[Autenticação]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 6 - Pessoas e Senhas

> [!abstract] Por que isso importa
> Em sistema interno, ninguém se cadastra sozinho: o RH cria a conta. E aí vem o erro clássico de criar todo mundo com a senha "123456" e pedir pra trocar depois, coisa que ninguém faz. Aqui o RH nunca sabe a senha de ninguém: cada pessoa recebe um link e cria a sua.

**Ao final, você consegue:**
- fazer o cadastro de pessoas, com desativação;
- criar um link que vence e funciona uma vez só;
- usar o mesmo mecanismo pro primeiro acesso e pra senha esquecida.

## Como o link funciona

Os dois casos são o mesmo problema: provar que quem está pedindo é dono do e-mail.

```text
1. o sistema sorteia um código comprido (o token)
2. guarda o HASH dele na tabela password_reset_tokens, com a hora
3. manda o código original no link do e-mail
4. a pessoa abre o link e escolhe a senha
5. o sistema compara o código com o hash, vê se não venceu, troca a senha e apaga o código
```

Por que guardar só o hash? Se alguém copiar o banco, não consegue montar os links. É o mesmo cuidado da senha, porque um link válido **vale** uma senha.

O Laravel tem isso pronto na fachada `Password`, que ele chama de *password broker*. Você só decide o e-mail e as telas.

## O e-mail do link

```powershell
php artisan make:notification SetPassword
```

**`app/Notifications/SetPassword.php`**

```php
<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SetPassword extends Notification implements ShouldBeEncrypted, ShouldQueue
{
    use Queueable;

    public function __construct(public string $token, public bool $firstAccess = false) {}

    public function via(User $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        $minutes = config('auth.passwords.users.expire');
        $url = route('password.reset', ['token' => $this->token, 'email' => $notifiable->email]);

        return (new MailMessage)
            ->subject($this->firstAccess ? 'Crie a sua senha' : 'Troque a sua senha')
            ->greeting("Olá, {$notifiable->name}!")
            ->line($this->firstAccess
                ? 'O RH criou a sua conta no sistema de home office.'
                : 'Recebemos um pedido para trocar a sua senha.')
            ->action($this->firstAccess ? 'Criar senha' : 'Trocar senha', $url)
            ->line("O link vale por {$minutes} minutos e funciona uma vez só.")
            ->line('Se você não esperava este e-mail, pode ignorar.')
            ->salutation(config('app.name'));
    }
}
```

- `bool $firstAccess = false` muda só o texto: "Crie a sua senha" ou "Troque a sua senha".
- `config('auth.passwords.users.expire')` é a validade em minutos, 60 por padrão. Lendo da configuração, o e-mail nunca mente.
- **`ShouldBeEncrypted`** cifra a tarefa na tabela da fila. Sem ele, o código do link ficaria escrito ali, legível, enquanto o worker não rodasse.

Diga ao `User` pra usar esse aviso no lugar do e-mail padrão, em inglês:

**`app/Models/User.php`**

```php
<?php

namespace App\Models;

use App\Enums\Role;
use App\Notifications\SetPassword;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use SensitiveParameter;

#[Fillable(['name', 'email', 'password', 'department_id'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $attributes = [
        'role' => 'employee',
        'active' => true,
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'active' => 'boolean',
        ];
    }

    public function sendPasswordResetNotification(#[SensitiveParameter] $token): void
    {
        $this->notify(new SetPassword($token));
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function remoteDays(): HasMany
    {
        return $this->hasMany(RemoteDay::class);
    }
}
```

O método `sendPasswordResetNotification` já existe na classe pai. Escrevendo um com o mesmo nome, o seu passa a valer. O `#[SensitiveParameter]` esconde o valor se ele aparecer num relatório de erro.

As respostas do broker, em português:

**`lang/pt_BR/passwords.php`**

```php
<?php

return [
    'reset' => 'Senha definida. Agora é só entrar.',
    'throttled' => 'Aguarde um pouco antes de tentar de novo.',
    'token' => 'Este link venceu ou já foi usado. Peça outro em "Esqueci a senha".',
    'user' => 'Este link venceu ou já foi usado. Peça outro em "Esqueci a senha".',
];
```

As mensagens de `token` e `user` são iguais de propósito. Se fossem diferentes, dava pra descobrir quais e-mails têm conta.

## O controller de senhas

```powershell
php artisan make:controller PasswordController
```

**`app/Http/Controllers/PasswordController.php`**

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\View\View;

class PasswordController extends Controller
{
    public function request(): View
    {
        return view('auth.forgot-password');
    }

    public function email(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => ['required', 'string', 'email']]);

        Password::sendResetLink([...$data, 'active' => true]);

        return back()->with('success', 'Se este e-mail tiver uma conta, o link chega em instantes.');
    }

    public function edit(Request $request, string $token): View
    {
        return view('auth.reset-password', ['token' => $token, 'email' => $request->query('email')]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string', 'confirmed', PasswordRule::min(10)],
        ]);

        $status = Password::reset([...$data, 'active' => true], function (User $user, string $password) {
            $user->password = $password;
            $user->remember_token = Str::random(60);
            $user->save();

            DB::table('sessions')->where('user_id', $user->id)->delete();
        });

        if ($status !== Password::PasswordReset) {
            return back()->withErrors(['email' => __($status)])->onlyInput('email');
        }

        return redirect()->route('login')->with('success', __($status));
    }
}
```

**`email`** recebe o pedido de "esqueci a senha". Ele **ignora** o resultado do `sendResetLink` e responde sempre a mesma frase, exista a conta ou não. O `'active' => true` entra na busca: conta desativada não recebe link.

**`edit`** mostra o formulário. O `$token` vem do endereço e o e-mail vem depois do `?`.

**`update`** troca a senha:
- `confirmed` exige um campo `password_confirmation` com o mesmo valor.
- `PasswordRule::min(10)` pede 10 caracteres. Tamanho protege mais que exigir símbolo, que as pessoas resolvem com "Senha@123". Há dois `Password` no arquivo, por isso o `as PasswordRule` lá em cima dá outro nome a um deles.
- `Password::reset` confere e-mail, código e validade. Se estiver tudo certo, chama a sua função, e depois apaga o código.
- Trocar o `remember_token` invalida o "continuar conectado" de todos os aparelhos. Apagar as linhas de `sessions` derruba quem está dentro. Se a pessoa trocou a senha porque alguém entrou na conta dela, é isso que põe o intruso pra fora.

As duas telas:

**`resources/views/auth/forgot-password.blade.php`**

```blade
<x-layout title="Esqueci a senha">
    <form method="POST" action="{{ route('password.email') }}" class="max-w-sm space-y-4">
        @csrf

        <x-input name="email" label="E-mail" type="email" autocomplete="username" required autofocus />

        <div class="flex items-center gap-4">
            <x-button>Enviar link</x-button>
            <a class="text-sm underline" href="{{ route('login') }}">Voltar</a>
        </div>
    </form>
</x-layout>
```

**`resources/views/auth/reset-password.blade.php`**

```blade
<x-layout title="Definir senha">
    <form method="POST" action="{{ route('password.update') }}" class="max-w-sm space-y-4">
        @csrf
        <input type="hidden" name="token" value="{{ $token }}">

        <x-input name="email" label="E-mail" type="email" :value="$email" autocomplete="username" required />
        <x-input name="password" label="Senha nova (10 caracteres ou mais)" type="password" autocomplete="new-password" minlength="10" required />
        <x-input name="password_confirmation" label="Repita a senha" type="password" autocomplete="new-password" required />

        <x-button>Salvar senha</x-button>
    </form>
</x-layout>
```

E o link no login, que fica assim:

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

        <div class="flex items-center gap-4">
            <x-button>Entrar</x-button>
            <a class="text-sm underline" href="{{ route('password.request') }}">Esqueci a senha</a>
        </div>
    </form>
</x-layout>
```

## O cadastro de pessoas

```powershell
php artisan make:request PersonRequest
php artisan make:controller PersonController
```

**`app/Http/Requests/PersonRequest.php`**

```php
<?php

namespace App\Http\Requests;

use App\Enums\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PersonRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($this->route('person'))],
            'department_id' => ['required', 'integer', Rule::exists('departments', 'id')],
            'role' => ['required', Rule::enum(Role::class)],
        ];
    }
}
```

- `Rule::exists('departments', 'id')` confere se o setor existe. O `<select>` só mostra os válidos, mas a requisição pode ser montada na mão.
- `Rule::enum(Role::class)` aceita só os valores do enum. Criou um papel novo, a validação já conhece.

**`app/Http/Controllers/PersonController.php`**

```php
<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Http\Requests\PersonRequest;
use App\Models\Department;
use App\Models\User;
use App\Notifications\SetPassword;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\View\View;

class PersonController extends Controller
{
    public function index(): View
    {
        return view('people.index', [
            'people' => User::query()->with('department')->orderBy('name')->paginate(20),
        ]);
    }

    public function create(): View
    {
        return $this->form(new User);
    }

    public function store(PersonRequest $request): RedirectResponse
    {
        $person = new User($request->safe()->except('role'));
        $person->role = $request->enum('role', Role::class);
        $person->password = Str::random(40);
        $person->save();

        $person->notify(new SetPassword(Password::createToken($person), firstAccess: true));

        return redirect()->route('people.index')->with('success', "Conta criada. {$person->name} recebeu um e-mail para criar a senha.");
    }

    public function edit(User $person): View
    {
        return $this->form($person);
    }

    public function update(PersonRequest $request, User $person): RedirectResponse
    {
        $person->fill($request->safe()->except('role'));

        if (! $person->is($request->user())) {
            $person->role = $request->enum('role', Role::class);
        }

        $person->save();

        return redirect()->route('people.index')->with('success', 'Dados salvos.');
    }

    public function toggle(Request $request, User $person): RedirectResponse
    {
        if ($person->is($request->user())) {
            return back()->with('error', 'Você não pode desativar a própria conta.');
        }

        $person->active = ! $person->active;
        $person->save();

        return back()->with('success', $person->active ? 'Conta reativada.' : 'Conta desativada.');
    }

    private function form(User $person): View
    {
        return view('people.form', [
            'person' => $person,
            'departments' => Department::query()->orderBy('name')->pluck('name', 'id'),
            'roles' => collect(Role::cases())->mapWithKeys(fn (Role $role) => [$role->value => $role->label()]),
        ]);
    }
}
```

**`store`**, linha por linha:
1. `$request->safe()->except('role')` pega os campos validados, menos o papel, que está fora do `Fillable`.
2. O papel é escrito na mão. `enum('role', Role::class)` devolve o `Role::Manager`, não o texto.
3. `Str::random(40)` é uma senha sorteada que ninguém vê. A coluna é obrigatória, e assim a conta nasce trancada.
4. `Password::createToken` gera o código, e a pessoa recebe o link de primeiro acesso.

**`update`** só muda o papel se a pessoa **não** for quem está editando. **`toggle`** não deixa ninguém desativar a si mesmo. Sem essas duas travas, o único RH poderia se trancar pra fora do sistema.

**`form`** é um método privado que as duas telas usam. O `pluck('name', 'id')` devolve `[1 => 'Tecnologia', ...]`, o formato que o select espera. O `mapWithKeys` faz o mesmo com os papéis.

O gate, mais uma linha no `AppServiceProvider`:

**`app/Providers/AppServiceProvider.php`**

```php
<?php

namespace App\Providers;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Model::shouldBeStrict(! $this->app->isProduction());

        Gate::define('review-days', fn (User $user) => in_array($user->role, [Role::Manager, Role::Hr], true));
        Gate::define('manage-people', fn (User $user) => $user->role === Role::Hr);
    }
}
```

As rotas:

**`routes/web.php`**

```php
<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\PersonController;
use App\Http\Controllers\RemoteDayController;
use App\Http\Controllers\ReviewController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/entrar', [LoginController::class, 'create'])->name('login');
    Route::post('/entrar', [LoginController::class, 'store']);

    Route::get('/esqueci-a-senha', [PasswordController::class, 'request'])->name('password.request');
    Route::post('/esqueci-a-senha', [PasswordController::class, 'email'])->middleware('throttle:5,1')->name('password.email');
    Route::get('/senha/{token}', [PasswordController::class, 'edit'])->name('password.reset');
    Route::post('/senha', [PasswordController::class, 'update'])->middleware('throttle:5,1')->name('password.update');
});

Route::middleware('auth')->group(function () {
    Route::post('/sair', [LoginController::class, 'destroy'])->name('logout');

    Route::redirect('/', '/dias')->name('home');

    Route::get('/dias', [RemoteDayController::class, 'index'])->name('days.index');
    Route::get('/dias/novo', [RemoteDayController::class, 'create'])->name('days.create');
    Route::post('/dias', [RemoteDayController::class, 'store'])->name('days.store');
    Route::get('/dias/{remoteDay}/editar', [RemoteDayController::class, 'edit'])->name('days.edit');
    Route::put('/dias/{remoteDay}', [RemoteDayController::class, 'update'])->name('days.update');
    Route::delete('/dias/{remoteDay}', [RemoteDayController::class, 'destroy'])->name('days.destroy');

    Route::middleware('can:review-days')->group(function () {
        Route::get('/avaliacoes', [ReviewController::class, 'index'])->name('reviews.index');
        Route::post('/avaliacoes/{remoteDay}/aprovar', [ReviewController::class, 'approve'])->name('reviews.approve');
        Route::post('/avaliacoes/{remoteDay}/recusar', [ReviewController::class, 'reject'])->name('reviews.reject');
    });

    Route::middleware('can:manage-people')->group(function () {
        Route::get('/pessoas', [PersonController::class, 'index'])->name('people.index');
        Route::get('/pessoas/nova', [PersonController::class, 'create'])->name('people.create');
        Route::post('/pessoas', [PersonController::class, 'store'])->name('people.store');
        Route::get('/pessoas/{person}/editar', [PersonController::class, 'edit'])->name('people.edit');
        Route::put('/pessoas/{person}', [PersonController::class, 'update'])->name('people.update');
        Route::post('/pessoas/{person}/ativar-ou-desativar', [PersonController::class, 'toggle'])->name('people.toggle');
    });
});
```

- `throttle:5,1` limita a 5 envios por minuto. Sem ele, alguém usaria o seu formulário pra lotar a caixa de e-mail de outra pessoa.
- O nome `password.reset` é o que o Laravel espera pra essa rota.

No menu do layout, abaixo de "Avaliações":

```blade
@can('manage-people')
    <x-nav-link route="people.index">Pessoas</x-nav-link>
@endcan
```

## As telas de pessoas

O campo de escolha:

**`resources/views/components/select.blade.php`**

```blade
@props(['name', 'label', 'options', 'value' => null, 'placeholder' => null])

<div>
    <label for="{{ $name }}" class="block text-sm font-medium">{{ $label }}</label>
    <select
        id="{{ $name }}"
        name="{{ $name }}"
        @error($name) aria-invalid="true" aria-describedby="{{ $name }}-error" @enderror
        {{ $attributes->merge(['class' => 'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 aria-invalid:border-red-600']) }}
    >
        @if ($placeholder)
            <option value="">{{ $placeholder }}</option>
        @endif
        @foreach ($options as $key => $text)
            <option value="{{ $key }}" @selected((string) old($name, $value) === (string) $key)>{{ $text }}</option>
        @endforeach
    </select>
    @error($name)
        <p id="{{ $name }}-error" class="mt-1 text-sm text-red-700">{{ $message }}</p>
    @enderror
</div>
```

O `(string)` nos dois lados é porque o `old()` devolve texto (`"3"`) e o banco devolve número (`3`). O `@selected(...)` escreve `selected` quando a comparação dá certo.

**`resources/views/people/index.blade.php`**

```blade
<x-layout title="Pessoas">
    <a href="{{ route('people.create') }}" class="inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
        Cadastrar pessoa
    </a>

    <div class="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table class="w-full text-left text-sm">
            <thead class="border-b border-slate-200 text-slate-600">
                <tr>
                    <th class="p-3 font-medium">Nome</th>
                    <th class="p-3 font-medium">Setor</th>
                    <th class="p-3 font-medium">Papel</th>
                    <th class="p-3 font-medium">Situação</th>
                    <th class="p-3 font-medium">Ações</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
                @foreach ($people as $person)
                    <tr>
                        <td class="p-3">
                            {{ $person->name }}
                            <span class="block text-slate-600">{{ $person->email }}</span>
                        </td>
                        <td class="p-3">{{ $person->department->name }}</td>
                        <td class="p-3">{{ $person->role->label() }}</td>
                        <td class="p-3">{{ $person->active ? 'Ativa' : 'Desativada' }}</td>
                        <td class="flex gap-4 p-3">
                            <a class="underline" href="{{ route('people.edit', $person) }}">Editar</a>
                            @unless ($person->is(auth()->user()))
                                <form method="POST" action="{{ route('people.toggle', $person) }}">
                                    @csrf
                                    <button class="underline">{{ $person->active ? 'Desativar' : 'Reativar' }}</button>
                                </form>
                            @endunless
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="mt-4">{{ $people->links() }}</div>
</x-layout>
```

`@unless` é o contrário de `@if`: mostra o botão de desativar, a não ser que seja a própria pessoa.

**`resources/views/people/form.blade.php`**

```blade
<x-layout :title="$person->exists ? 'Editar pessoa' : 'Cadastrar pessoa'">
    <form
        method="POST"
        action="{{ $person->exists ? route('people.update', $person) : route('people.store') }}"
        class="max-w-lg space-y-4"
    >
        @csrf
        @if ($person->exists)
            @method('PUT')
        @endif

        <x-input name="name" label="Nome" :value="$person->name" required />
        <x-input name="email" label="E-mail" type="email" :value="$person->email" required />
        <x-select name="department_id" label="Setor" :options="$departments" :value="$person->department_id" placeholder="Escolha" required />
        <x-select name="role" label="Papel" :options="$roles" :value="$person->role->value" required />

        <div class="flex items-center gap-4">
            <x-button>Salvar</x-button>
            <a class="text-sm underline" href="{{ route('people.index') }}">Cancelar</a>
        </div>
    </form>
</x-layout>
```

Entre como `rh@example.com`, cadastre alguém e procure o link no fim do `storage/logs/laravel.log`. Abra em outro navegador, crie a senha e entre.

> [!warning] Erro comum
> O e-mail não apareceu no log? A tarefa está esperando na fila. Se você ligou só o `php artisan serve`, não há worker. Use o `composer run dev`, ou rode `php artisan queue:work --stop-when-empty` pra esvaziar uma vez.

## Os testes

**`tests/Feature/PersonTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Department;
use App\Models\User;
use App\Notifications\SetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PersonTest extends TestCase
{
    use RefreshDatabase;

    private User $rita;

    protected function setUp(): void
    {
        parent::setUp();

        Notification::fake();
        $this->rita = User::factory()->hr()->create();
    }

    public function test_so_o_rh_abre_o_cadastro(): void
    {
        $this->actingAs(User::factory()->manager()->create())->get('/pessoas')->assertForbidden();
        $this->actingAs($this->rita)->get('/pessoas')->assertOk()->assertSee($this->rita->name);
    }

    public function test_cadastrar_manda_o_link_de_primeiro_acesso(): void
    {
        $this->actingAs($this->rita)->post('/pessoas', [
            'name' => 'Caio Lima',
            'email' => 'caio@example.com',
            'department_id' => Department::factory()->create()->id,
            'role' => 'manager',
        ])->assertRedirect('/pessoas');

        $caio = User::firstWhere('email', 'caio@example.com');
        $this->assertSame(Role::Manager, $caio->role);

        Notification::assertSentTo($caio, SetPassword::class, fn (SetPassword $aviso) => $aviso->firstAccess);
    }

    public function test_o_link_do_primeiro_acesso_funciona_uma_vez(): void
    {
        $this->actingAs($this->rita)->post('/pessoas', [
            'name' => 'Caio Lima',
            'email' => 'caio@example.com',
            'department_id' => $this->rita->department_id,
            'role' => 'employee',
        ]);
        $this->post('/sair');

        $caio = User::firstWhere('email', 'caio@example.com');
        $token = Notification::sent($caio, SetPassword::class)->sole()->token;
        $dados = [
            'token' => $token,
            'email' => 'caio@example.com',
            'password' => 'uma senha comprida',
            'password_confirmation' => 'uma senha comprida',
        ];

        $this->get("/senha/{$token}?email=caio@example.com")->assertOk();
        $this->post('/senha', $dados)->assertRedirect('/entrar');
        $this->post('/senha', $dados)->assertSessionHasErrors('email');

        $this->post('/entrar', ['email' => 'caio@example.com', 'password' => 'uma senha comprida']);
        $this->assertAuthenticatedAs($caio);
    }

    public function test_editar_mantem_o_proprio_email_e_recusa_o_dos_outros(): void
    {
        $ana = User::factory()->create();
        $dados = ['name' => 'Ana Lima', 'email' => $ana->email, 'department_id' => $ana->department_id, 'role' => 'employee'];

        $this->actingAs($this->rita)->put("/pessoas/{$ana->id}", $dados)->assertSessionHasNoErrors();
        $this->assertSame('Ana Lima', $ana->refresh()->name);

        $this->put("/pessoas/{$ana->id}", [...$dados, 'email' => $this->rita->email])->assertSessionHasErrors('email');
    }

    public function test_rh_nao_se_desativa_nem_perde_o_proprio_papel(): void
    {
        $this->actingAs($this->rita)->post("/pessoas/{$this->rita->id}/ativar-ou-desativar")->assertSessionHas('error');

        $this->put("/pessoas/{$this->rita->id}", [
            'name' => $this->rita->name,
            'email' => $this->rita->email,
            'department_id' => $this->rita->department_id,
            'role' => 'employee',
        ]);

        $this->rita->refresh();
        $this->assertTrue($this->rita->active);
        $this->assertSame(Role::Hr, $this->rita->role);
    }
}
```

**`tests/Feature/PasswordTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\SetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_resposta_nao_revela_quem_tem_conta(): void
    {
        Notification::fake();
        $ana = User::factory()->create();

        $comConta = $this->post('/esqueci-a-senha', ['email' => $ana->email])->getSession()->get('success');
        $semConta = $this->post('/esqueci-a-senha', ['email' => 'ninguem@example.com'])->getSession()->get('success');

        $this->assertSame($comConta, $semConta);
        Notification::assertSentTo($ana, SetPassword::class);
        Notification::assertCount(1);
    }

    public function test_conta_desativada_nao_recebe_link(): void
    {
        Notification::fake();
        $exFuncionario = User::factory()->inactive()->create();

        $this->post('/esqueci-a-senha', ['email' => $exFuncionario->email]);

        Notification::assertNothingSent();
    }

    public function test_link_vencido_e_recusado(): void
    {
        $ana = User::factory()->create();
        $token = Password::createToken($ana);

        $this->travel(61)->minutes();

        $this->post('/senha', [
            'token' => $token,
            'email' => $ana->email,
            'password' => 'uma senha comprida',
            'password_confirmation' => 'uma senha comprida',
        ])->assertSessionHasErrors('email');
    }

    public function test_trocar_a_senha_derruba_as_sessoes_abertas(): void
    {
        $ana = User::factory()->create();
        DB::table('sessions')->insert(['id' => 'celular-perdido', 'user_id' => $ana->id, 'payload' => '', 'last_activity' => time()]);

        $this->post('/senha', [
            'token' => Password::createToken($ana),
            'email' => $ana->email,
            'password' => 'uma senha comprida',
            'password_confirmation' => 'uma senha comprida',
        ])->assertRedirect('/entrar');

        $this->assertDatabaseMissing('sessions', ['id' => 'celular-perdido']);
    }
}
```

- `Notification::sent(...)->sole()->token` pega o código do aviso que "saiu". Assim o teste faz o caminho inteiro da pessoa nova, do cadastro ao login.
- O link é enviado **duas vezes**, e a segunda precisa falhar.
- `travel(61)->minutes()` adianta o relógio pra depois do vencimento, sem esperar.
- `test_a_resposta_nao_revela_quem_tem_conta` compara as duas respostas. Se um dia alguém "melhorar" a mensagem, o teste avisa.

## Confira

- `php artisan test` mostra 39 testes passando.
- O caminho completo funciona: cadastrar, abrir o link, criar a senha e entrar.
- Abra o mesmo link de novo e tente trocar: "Este link venceu ou já foi usado".
- Com uma pessoa logada em outro navegador, desative a conta dela e recarregue lá: ela cai no login.
- Commit: "Adiciona cadastro de pessoas e definicao de senha por link".

## Me teste

> [!question]- Por que o RH não define uma senha provisória?
> Ele saberia a senha, ela viajaria por algum canal inseguro e muita gente nunca trocaria. Com o link, só o dono do e-mail define.

> [!question]- Por que a tabela guarda o hash do código e não o código?
> Quem tivesse uma cópia do banco poderia montar links válidos e trocar a senha de qualquer pessoa. Com o hash, não dá.

> [!question]- Por que trocar a senha apaga as sessões?
> Porque a sessão continua valendo depois da troca. Se alguém invadiu a conta, precisa sair junto.

> [!question]+ Alguém pede "esqueci a senha" com um e-mail que não existe. O que responder?
> - a) "E-mail não encontrado"
> - b) um erro 404
> - c) nada, a página só recarrega
> - d) a mesma frase de quando existe
>
> > [!check]- Resposta
> > **d)** Qualquer diferença revela quem tem conta. A a) parece mais gentil, e é justamente a que entrega a informação.

## Conexões

**Antes:** [[Home Office 5 - Avaliação do Gestor]], [[Recuperação de Senha]] · **Depois:** [[Home Office 7 - Relatório e CSV]] · **Relacionados:** [[Autenticação]] · **Projeto:** [[Registro de Home Office]]
