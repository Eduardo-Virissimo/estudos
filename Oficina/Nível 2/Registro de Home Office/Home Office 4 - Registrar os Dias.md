---
tipo: etapa
importancia: alta
tempo: 3h30
revisao: 20 min
pre-requisitos:
  - "[[Home Office 3 - Login]]"
  - "[[Rotas e Controllers no Laravel]]"
  - "[[Validação no Laravel]]"
proximo: "[[Home Office 5 - Avaliação do Gestor]]"
relacionados:
  - "[[Datas e Fusos Horários]]"
  - "[[Race Condition]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 4 - Registrar os Dias

> [!abstract] Por que isso importa
> Um cadastro que só salva e lista qualquer tutorial faz. O que dá trabalho num sistema de empresa são as regras: até 3 dias por semana, só dia útil, não mexer no que já foi aprovado. Aqui você aprende onde cada regra mora, pra elas não se espalharem pelo código.

**Ao final, você consegue:**
- montar um cadastro completo: listar, criar, editar e apagar;
- escrever regras de validação que dependem do banco;
- impedir que uma pessoa mexa no registro de outra.

## As regras na configuração

Quantos dias por semana? Hoje são 3, e um dia alguém vai pedir 2. Número solto no meio do código é difícil de achar, então ele vai pra um arquivo de configuração. Crie:

**`config/home_office.php`**

```php
<?php

return [
    'max_days_per_week' => (int) env('HOME_OFFICE_MAX_DAYS_PER_WEEK', 3),
    'max_days_ahead' => (int) env('HOME_OFFICE_MAX_DAYS_AHEAD', 30),
    'max_days_behind' => (int) env('HOME_OFFICE_MAX_DAYS_BEHIND', 7),
];
```

- O nome do arquivo vira o começo da chave: `config('home_office.max_days_per_week')`.
- `env('...', 3)` lê do `.env` e, se não estiver lá, usa 3. O `(int)` transforma em número, porque tudo que vem do `.env` é texto.
- Leia sempre com `config()` no resto do código. Em produção, a configuração fica guardada em cache, e um `env()` fora da pasta `config/` devolve `null`.

## A validação

```powershell
php artisan make:request RemoteDayRequest
```

**`app/Http/Requests/RemoteDayRequest.php`**

```php
<?php

namespace App\Http\Requests;

use App\Enums\RemoteDayStatus;
use App\Models\RemoteDay;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class RemoteDayRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'date' => [
                'bail',
                'required',
                'date_format:Y-m-d',
                Rule::unique('remote_days', 'date')
                    ->where('user_id', $this->user()->id)
                    ->ignore($this->route('remoteDay')),
            ],
            'activities' => ['required', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'date.unique' => 'Você já registrou este dia.',
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->has('date')) {
                    return;
                }

                $date = CarbonImmutable::createFromFormat('!Y-m-d', $this->input('date'));

                if ($message = $this->dateProblem($date)) {
                    $validator->errors()->add('date', $message);
                }
            },
        ];
    }

    private function dateProblem(CarbonImmutable $date): ?string
    {
        $ahead = config('home_office.max_days_ahead');
        $behind = config('home_office.max_days_behind');
        $perWeek = config('home_office.max_days_per_week');

        return match (true) {
            $date->isWeekend() => 'Escolha um dia de segunda a sexta.',
            $date->greaterThan(today()->addDays($ahead)) => "Registre com no máximo {$ahead} dias de antecedência.",
            $date->lessThan(today()->subDays($behind)) => "Só dá para registrar até {$behind} dias para trás.",
            $this->daysInSameWeek($date) >= $perWeek => "O limite é de {$perWeek} dias por semana.",
            default => null,
        };
    }

    private function daysInSameWeek(CarbonImmutable $date): int
    {
        return RemoteDay::query()
            ->whereBelongsTo($this->user())
            ->whereBetween('date', [$date->startOfWeek()->toDateString(), $date->endOfWeek()->toDateString()])
            ->where('status', '!=', RemoteDayStatus::Rejected)
            ->when($this->route('remoteDay'), fn ($query, $current) => $query->whereKeyNot($current->id))
            ->count();
    }
}
```

Ela tem duas partes. **`rules()`** cuida do que o Laravel já sabe conferir:

- `bail` para no primeiro erro do campo. Se a data nem é uma data, não adianta procurar repetida.
- `date_format:Y-m-d` exige o formato `2026-03-05`, o mesmo que o campo de data do navegador envia. Também recusa data que não existe, como 30 de fevereiro.
- `Rule::unique('remote_days', 'date')` procura a data na tabela. O `where` limita aos dias **desta** pessoa, e o `ignore` pula o próprio registro na edição. Sem ele, salvar sem trocar a data daria "você já registrou este dia".
- `$this->route('remoteDay')` é o registro que veio no endereço, em `/dias/7/editar`. No cadastro novo, é `null`, e o `ignore` não faz nada.

**`after()`** roda depois e cuida das regras da empresa. Ele devolve uma lista de funções. A nossa sai cedo se a data já tem erro, e então pergunta ao `dateProblem` se há algum problema.

- `createFromFormat('!Y-m-d', ...)` transforma o texto em data. O `!` zera a hora; sem ele, a data viria com a hora de agora, e as comparações sairiam erradas.
- `match (true)` testa as condições de cima pra baixo e devolve a primeira verdadeira. É uma escada de `if` mais fácil de ler.
- `if ($message = $this->dateProblem($date))` guarda e testa ao mesmo tempo: `null` conta como falso, então só entra se houver mensagem.

**`daysInSameWeek`** conta no banco, sem trazer os registros:

- `whereBelongsTo($this->user())` são os dias da pessoa logada;
- `whereBetween` vai de segunda a domingo da semana **daquela data**, não da semana atual;
- dia recusado não conta, porque a pessoa não vai ficar em casa nele;
- `when(condição, função)` só acrescenta o filtro se houver registro sendo editado. O `$current` é esse registro.

## Quem pode mexer em quê

**Policy** é a classe que responde "esta pessoa pode fazer isto com este registro?". Deixar a resposta num lugar só faz a tela e o servidor concordarem.

```powershell
php artisan make:policy RemoteDayPolicy --model=RemoteDay
```

O comando gera vários métodos. Fique só com estes:

**`app/Policies/RemoteDayPolicy.php`**

```php
<?php

namespace App\Policies;

use App\Enums\RemoteDayStatus;
use App\Models\RemoteDay;
use App\Models\User;

class RemoteDayPolicy
{
    public function update(User $user, RemoteDay $remoteDay): bool
    {
        return $remoteDay->user_id === $user->id
            && $remoteDay->status !== RemoteDayStatus::Approved;
    }

    public function delete(User $user, RemoteDay $remoteDay): bool
    {
        return $this->update($user, $remoteDay);
    }
}
```

Pode editar quem é o dono, desde que o dia ainda não tenha sido aprovado. Dia recusado pode: a pessoa corrige e manda de novo. O Laravel liga `RemoteDay` a `RemoteDayPolicy` pelo nome, sem configurar nada.

> [!warning] Erro comum
> Esconder o botão "Editar" e achar que está protegido. Qualquer pessoa pode digitar `/dias/8/editar` no navegador. Esconder é gentileza com quem usa; a proteção é o `Gate::authorize` no controller. Trocar o número no endereço e abrir o que é dos outros está entre as falhas mais comuns da web.

## O controller

```powershell
php artisan make:controller RemoteDayController
```

**`app/Http/Controllers/RemoteDayController.php`**

```php
<?php

namespace App\Http\Controllers;

use App\Enums\RemoteDayStatus;
use App\Http\Requests\RemoteDayRequest;
use App\Models\RemoteDay;
use Carbon\CarbonImmutable;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class RemoteDayController extends Controller
{
    public function index(Request $request): View
    {
        $request->validate(['month' => ['nullable', 'date_format:Y-m']]);

        $month = $request->filled('month')
            ? CarbonImmutable::createFromFormat('!Y-m', $request->query('month'))
            : CarbonImmutable::now()->startOfMonth();

        $days = $request->user()->remoteDays()
            ->whereBetween('date', [$month->toDateString(), $month->endOfMonth()->toDateString()])
            ->orderBy('date')
            ->get();

        return view('days.index', ['days' => $days, 'month' => $month]);
    }

    public function create(): View
    {
        return view('days.form', ['day' => new RemoteDay]);
    }

    public function store(RemoteDayRequest $request): RedirectResponse
    {
        try {
            $day = $request->user()->remoteDays()->create($request->validated());
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['date' => 'Você já registrou este dia.']);
        }

        return $this->backToMonthOf($day, 'Dia registrado. Agora é com o seu gestor.');
    }

    public function edit(RemoteDay $remoteDay): View
    {
        Gate::authorize('update', $remoteDay);

        return view('days.form', ['day' => $remoteDay]);
    }

    public function update(RemoteDayRequest $request, RemoteDay $remoteDay): RedirectResponse
    {
        Gate::authorize('update', $remoteDay);

        $remoteDay->fill($request->validated());
        $remoteDay->status = RemoteDayStatus::Pending;
        $remoteDay->reviewed_by = null;
        $remoteDay->reviewed_at = null;
        $remoteDay->rejection_reason = null;
        $remoteDay->save();

        return $this->backToMonthOf($remoteDay, 'Dia atualizado e enviado para avaliação.');
    }

    public function destroy(RemoteDay $remoteDay): RedirectResponse
    {
        Gate::authorize('delete', $remoteDay);

        $remoteDay->delete();

        return $this->backToMonthOf($remoteDay, 'Registro apagado.');
    }

    private function backToMonthOf(RemoteDay $day, string $message): RedirectResponse
    {
        return redirect()
            ->route('days.index', ['month' => $day->date->format('Y-m')])
            ->with('success', $message);
    }
}
```

**`index`** lista os dias de um mês.
- O mês vem do endereço, `/dias?month=2026-03`, e também é validado: qualquer um pode escrever ali o que quiser.
- `$request->user()->remoteDays()` já parte dos dias da pessoa. Assim não existe jeito de esquecer o filtro e mostrar os de todo mundo.
- `get()` finalmente faz a consulta. Até ali, você só estava montando.
- `view('days.index', [...])` abre `resources/views/days/index.blade.php`. O array são as variáveis que a tela recebe.

**`store`** grava.
- `$request->validated()` devolve **só** os campos que têm regra. É a segunda barreira contra o `status=approved`; a primeira é o `Fillable`.
- `create()` a partir da relação preenche o `user_id` sozinho.
- O `try/catch` é o caso do clique duplo: as duas requisições passam pela validação, e o banco recusa a segunda. Sem o `catch`, a pessoa veria um erro 500. Com ele, vê uma mensagem normal.

**`edit` e `update`** recebem um `RemoteDay` pronto. O Laravel viu `{remoteDay}` na rota e o tipo no parâmetro, e buscou o registro pelo número. Se não existir, responde 404. Isso se chama *route model binding*.
- `Gate::authorize('update', $remoteDay)` pergunta à policy. Se a resposta for não, para com 403.
- Editar sempre devolve o dia pra "aguardando" e limpa a avaliação antiga. Senão, um dia recusado continuaria com o motivo da recusa anterior.
- `status` e os outros são escritos um a um porque não estão no `Fillable`.

**`backToMonthOf`** redireciona depois de gravar. O `with('success', ...)` é aquele recado de uma página só. Redirecionar depois de um `post` evita que o F5 envie o formulário de novo.

## As rotas

**`routes/web.php`**

```php
<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\RemoteDayController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/entrar', [LoginController::class, 'create'])->name('login');
    Route::post('/entrar', [LoginController::class, 'store']);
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
});
```

| Método | Endereço | O que faz |
|---|---|---|
| `GET` | `/dias` | lista |
| `GET` | `/dias/novo` | formulário vazio |
| `POST` | `/dias` | grava |
| `GET` | `/dias/7/editar` | formulário preenchido |
| `PUT` | `/dias/7` | salva a edição |
| `DELETE` | `/dias/7` | apaga |

`Route::redirect('/', '/dias')` faz a página inicial levar pra lista. A `inicio.blade.php` não serve mais: apague com `Remove-Item resources/views/inicio.blade.php`.

> [!info]- Aprofundamento: `Route::resource`
> O Laravel cria essas seis rotas numa linha com `Route::resource('dias', RemoteDayController::class)`. Os endereços sairiam em inglês (`/dias/create`), a não ser que você configure. Escritas uma a uma, elas ficam visíveis pra quem lê o arquivo.

## As telas

No `layout.blade.php`, troque a linha do menu:

```blade
<x-nav-link route="days.index">Meus dias</x-nav-link>
```

A etiqueta colorida da situação:

**`resources/views/components/status.blade.php`**

```blade
@props(['status'])

@php
    $colors = match ($status) {
        App\Enums\RemoteDayStatus::Pending => 'bg-amber-100 text-amber-900',
        App\Enums\RemoteDayStatus::Approved => 'bg-emerald-100 text-emerald-900',
        App\Enums\RemoteDayStatus::Rejected => 'bg-red-100 text-red-900',
    };
@endphp

<span class="rounded-full px-2.5 py-0.5 text-xs font-medium {{ $colors }}">{{ $status->label() }}</span>
```

`@php ... @endphp` permite um pouco de PHP na tela. Use pra apresentação, como escolher uma cor, e nunca pra regra. O texto acompanha a cor porque nem todo mundo distingue verde de vermelho.

A caixa de texto grande, irmã do `input`:

**`resources/views/components/textarea.blade.php`**

```blade
@props(['name', 'label', 'value' => null])

<div>
    <label for="{{ $name }}" class="block text-sm font-medium">{{ $label }}</label>
    <textarea
        id="{{ $name }}"
        name="{{ $name }}"
        @error($name) aria-invalid="true" aria-describedby="{{ $name }}-error" @enderror
        {{ $attributes->merge(['rows' => 4, 'class' => 'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 aria-invalid:border-red-600']) }}
    >{{ old($name, $value) }}</textarea>
    @error($name)
        <p id="{{ $name }}-error" class="mt-1 text-sm text-red-700">{{ $message }}</p>
    @enderror
</div>
```

No `textarea`, o valor vai **entre** as tags, colado nelas. Um espaço ali apareceria dentro do campo.

A lista:

**`resources/views/days/index.blade.php`**

```blade
<x-layout title="Meus dias">
    <div class="flex flex-wrap items-center justify-between gap-4">
        <nav class="flex items-center gap-3 text-sm" aria-label="Mês">
            <a class="underline" href="{{ route('days.index', ['month' => $month->subMonth()->format('Y-m')]) }}">Anterior</a>
            <strong class="min-w-40 text-center">{{ $month->translatedFormat('F \d\e Y') }}</strong>
            <a class="underline" href="{{ route('days.index', ['month' => $month->addMonth()->format('Y-m')]) }}">Próximo</a>
        </nav>

        <a href="{{ route('days.create') }}" class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Registrar dia
        </a>
    </div>

    <ul class="mt-6 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        @forelse ($days as $day)
            <li class="flex flex-wrap items-start justify-between gap-4 p-4">
                <div class="min-w-0 flex-1">
                    <p class="font-medium">
                        {{ $day->date->translatedFormat('l, d/m') }}
                        <x-status :status="$day->status" />
                    </p>
                    <p class="mt-1 text-sm text-slate-600">{{ $day->activities }}</p>

                    @if ($day->rejection_reason)
                        <p class="mt-1 text-sm text-red-700">Motivo da recusa: {{ $day->rejection_reason }}</p>
                    @endif
                </div>

                @can('update', $day)
                    <div class="flex gap-4 text-sm">
                        <a class="underline" href="{{ route('days.edit', $day) }}">Editar</a>
                        <form method="POST" action="{{ route('days.destroy', $day) }}">
                            @csrf
                            @method('DELETE')
                            <button class="text-red-700 underline">Apagar</button>
                        </form>
                    </div>
                @endcan
            </li>
        @empty
            <li class="p-8 text-center text-slate-600">Nenhum dia registrado neste mês.</li>
        @endforelse
    </ul>
</x-layout>
```

- `$month->subMonth()` devolve o mês anterior sem mudar o `$month`, porque a data é imutável. Por isso dá pra usar o mesmo objeto nos dois links.
- `@forelse ... @empty` é um `foreach` com o caso da lista vazia.
- `:status="$day->status"` tem dois-pontos na frente porque o valor é PHP. Sem eles, o componente receberia o texto `$day->status`.
- `@can('update', $day)` pergunta à mesma policy do controller.
- `@method('DELETE')`: formulário HTML só sabe `GET` e `POST`. Esse campo escondido diz ao Laravel qual método você queria.
- `route('days.edit', $day)` monta o endereço com o número do registro.

O formulário, que serve pra criar e pra editar:

**`resources/views/days/form.blade.php`**

```blade
<x-layout :title="$day->exists ? 'Editar dia' : 'Registrar dia'">
    <form
        method="POST"
        action="{{ $day->exists ? route('days.update', $day) : route('days.store') }}"
        class="max-w-lg space-y-4"
    >
        @csrf
        @if ($day->exists)
            @method('PUT')
        @endif

        <x-input name="date" label="Data" type="date" :value="$day->date?->format('Y-m-d')" required />
        <x-textarea name="activities" label="O que você vai fazer" :value="$day->activities" maxlength="500" required />

        <div class="flex items-center gap-4">
            <x-button>{{ $day->exists ? 'Salvar' : 'Registrar' }}</x-button>
            <a class="text-sm underline" href="{{ route('days.index') }}">Cancelar</a>
        </div>
    </form>
</x-layout>
```

`$day->exists` é falso num `new RemoteDay` e verdadeiro no que veio do banco. É ele que escolhe o título, o endereço e o método. O `$day->date?->format(...)` usa `?->` porque um dia novo ainda não tem data.

Entre como Ana e registre um dia.

## Os testes

No `LoginTest`, duas checagens abriam `/`, que agora só redireciona. Deixe o arquivo assim:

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
        $this->get('/dias')->assertRedirect('/entrar');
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
        $this->actingAs($ana)->get('/dias')->assertOk();

        $ana->active = false;
        $ana->save();

        $this->get('/dias')->assertRedirect('/entrar');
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

E crie o `RemoteDayTest`:

**`tests/Feature/RemoteDayTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Enums\RemoteDayStatus;
use App\Models\RemoteDay;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RemoteDayTest extends TestCase
{
    use RefreshDatabase;

    private User $ana;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo('2026-03-04 10:00'); // uma quarta-feira
        $this->ana = User::factory()->create();
        $this->actingAs($this->ana);
    }

    public function test_registra_um_dia(): void
    {
        $this->post('/dias', ['date' => '2026-03-05', 'activities' => 'Revisar relatórios'])
            ->assertRedirect('/dias?month=2026-03');

        $dia = RemoteDay::sole();
        $this->assertTrue($dia->user->is($this->ana));
        $this->assertSame('2026-03-05', $dia->date->toDateString());
        $this->assertSame(RemoteDayStatus::Pending, $dia->status);
    }

    #[DataProvider('datasRecusadas')]
    public function test_recusa_datas_fora_da_regra(string $data, string $mensagem): void
    {
        $this->post('/dias', ['date' => $data, 'activities' => 'Qualquer coisa'])
            ->assertSessionHasErrors(['date' => $mensagem]);

        $this->assertDatabaseEmpty('remote_days');
    }

    public static function datasRecusadas(): array
    {
        return [
            'sábado' => ['2026-03-07', 'Escolha um dia de segunda a sexta.'],
            'longe demais' => ['2026-04-06', 'Registre com no máximo 30 dias de antecedência.'],
            'antigo demais' => ['2026-02-24', 'Só dá para registrar até 7 dias para trás.'],
            'data que não existe' => ['2026-02-30', 'O campo data está num formato inválido.'],
        ];
    }

    public function test_recusa_o_mesmo_dia_duas_vezes(): void
    {
        RemoteDay::factory()->for($this->ana)->create(['date' => '2026-03-05']);

        $this->post('/dias', ['date' => '2026-03-05', 'activities' => 'De novo'])
            ->assertSessionHasErrors(['date' => 'Você já registrou este dia.']);
    }

    public function test_clique_duplo_nao_vira_erro_500(): void
    {
        // Imita outra requisição que grava o mesmo dia entre a validação e o INSERT.
        RemoteDay::creating(function (RemoteDay $dia) {
            DB::table('remote_days')->insert([
                'user_id' => $dia->user_id,
                'date' => $dia->date->toDateString(),
                'activities' => 'Primeiro clique',
            ]);
        });

        $this->post('/dias', ['date' => '2026-03-05', 'activities' => 'Segundo clique'])
            ->assertSessionHasErrors(['date' => 'Você já registrou este dia.']);

        $this->assertDatabaseCount('remote_days', 1);
    }

    public function test_respeita_o_limite_da_semana(): void
    {
        foreach (['2026-03-02', '2026-03-03', '2026-03-04'] as $data) {
            RemoteDay::factory()->for($this->ana)->create(['date' => $data]);
        }

        $this->post('/dias', ['date' => '2026-03-05', 'activities' => 'Quarto dia'])
            ->assertSessionHasErrors(['date' => 'O limite é de 3 dias por semana.']);

        $this->post('/dias', ['date' => '2026-03-09', 'activities' => 'Semana seguinte'])
            ->assertSessionHasNoErrors();
    }

    public function test_dia_recusado_nao_conta_no_limite(): void
    {
        RemoteDay::factory()->for($this->ana)->create(['date' => '2026-03-02']);
        RemoteDay::factory()->for($this->ana)->create(['date' => '2026-03-03']);
        RemoteDay::factory()->for($this->ana)->rejected()->create(['date' => '2026-03-04']);

        $this->post('/dias', ['date' => '2026-03-05', 'activities' => 'Terceiro que vale'])
            ->assertSessionHasNoErrors();
    }

    public function test_editar_um_dia_recusado_manda_para_avaliacao_de_novo(): void
    {
        $dia = RemoteDay::factory()->for($this->ana)->rejected()->create(['date' => '2026-03-05']);

        $this->put("/dias/{$dia->id}", ['date' => '2026-03-06', 'activities' => 'Troquei o dia'])
            ->assertSessionHasNoErrors();

        $dia->refresh();
        $this->assertSame(RemoteDayStatus::Pending, $dia->status);
        $this->assertNull($dia->rejection_reason);
    }

    public function test_dia_aprovado_nao_muda_mais(): void
    {
        $dia = RemoteDay::factory()->for($this->ana)->approved()->create(['date' => '2026-03-05']);

        $this->put("/dias/{$dia->id}", ['date' => '2026-03-06', 'activities' => 'Tentativa'])->assertForbidden();
        $this->delete("/dias/{$dia->id}")->assertForbidden();
        $this->assertModelExists($dia);
    }

    public function test_ninguem_mexe_no_dia_de_outra_pessoa(): void
    {
        $diaDoBeto = RemoteDay::factory()->create(['date' => '2026-03-05', 'activities' => 'Segredo do Beto']);

        $this->get('/dias')->assertDontSee('Segredo do Beto');
        $this->get("/dias/{$diaDoBeto->id}/editar")->assertForbidden();
        $this->delete("/dias/{$diaDoBeto->id}")->assertForbidden();
    }

    public function test_nao_da_para_se_aprovar_pelo_formulario(): void
    {
        $this->post('/dias', ['date' => '2026-03-05', 'activities' => 'Esperteza', 'status' => 'approved']);

        $this->assertSame(RemoteDayStatus::Pending, RemoteDay::sole()->status);
    }
}
```

- `setUp()` roda antes de **cada** teste. O `parent::setUp()` precisa vir primeiro, porque é ele que liga o Laravel.
- `travelTo('2026-03-04 10:00')` congela o relógio. Sem isso, o teste do limite da semana passaria na quarta e quebraria no sábado.
- `#[DataProvider('datasRecusadas')]` roda o mesmo teste uma vez pra cada linha da lista. Quatro casos, um teste escrito.
- `RemoteDay::sole()` busca o único registro e dá erro se houver zero ou dois. É busca e conferência juntas.
- `test_clique_duplo_nao_vira_erro_500` imita a outra requisição: grava o mesmo dia no exato momento entre a validação e o `INSERT`.

## Confira

- `php artisan test` mostra 22 testes passando.
- Pela tela: registre um sábado, um dia repetido e um quarto dia na mesma semana. Cada um tem a sua mensagem, e o que você digitou continua no formulário.
- Entre como `gestor@example.com` e tente abrir `/dias/1/editar`: página de 403.
- Troque `>=` por `>` no limite da semana e rode os testes: só o do limite falha. Desfaça.
- Commit: "Adiciona o registro de dias com as regras da empresa".

## Me teste

> [!question]- O que acontece se você tirar o `ignore(...)` da regra `unique`?
> Editar só as atividades, mantendo a data, dá "Você já registrou este dia": a regra encontra o próprio registro.

> [!question]- Por que usar `$request->validated()` em vez de `$request->all()`?
> O `all()` traz tudo que a pessoa mandou, inclusive campos que você nem previu. O `validated()` traz só o que tem regra.

> [!question]- Pra que serve o `travelTo` nos testes?
> Pra o teste dar sempre o mesmo resultado. As regras dependem de "hoje", e sem congelar a data ele quebraria em alguns dias da semana.

> [!question]- O que o Laravel faz com `RemoteDay $remoteDay` no método `edit`?
> Busca no banco o registro com o número que está no endereço e entrega pronto. Se não achar, responde 404.

> [!question]+ O botão "Editar" some pra dia aprovado. Por que manter o `Gate::authorize` no controller?
> - a) porque o `@can` é mais lento
> - b) porque dá pra enviar a requisição sem usar a tela
> - c) porque o Blade não conhece policies
> - d) porque o Laravel exige
>
> > [!check]- Resposta
> > **b)** A tela é só uma das formas de chamar o servidor. O `@can` conhece a policy, sim, mas só decide o que aparece.

## Conexões

**Antes:** [[Home Office 3 - Login]], [[Rotas e Controllers no Laravel]], [[Validação no Laravel]] · **Depois:** [[Home Office 5 - Avaliação do Gestor]] · **Relacionados:** [[Datas e Fusos Horários]], [[Race Condition]] · **Projeto:** [[Registro de Home Office]]
