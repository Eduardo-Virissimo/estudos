---
tipo: etapa
importancia: alta
tempo: 3h
revisao: 20 min
pre-requisitos:
  - "[[Home Office 4 - Registrar os Dias]]"
  - "[[Autorização e RBAC]]"
proximo: "[[Home Office 6 - Pessoas e Senhas]]"
relacionados:
  - "[[Filas e Jobs no Laravel]]"
  - "[[Race Condition]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 5 - Avaliação do Gestor

> [!abstract] Por que isso importa
> Até aqui, cada pessoa só mexia no que era dela. Agora uma pessoa decide sobre o registro de outra, e aparecem as perguntas boas: gestor de que setor? pode aprovar o próprio dia? e se dois avaliarem ao mesmo tempo? São as perguntas de qualquer sistema com aprovação.

**Ao final, você consegue:**
- escrever permissões que dependem do papel e do setor;
- impedir que uma avaliação apague a outra;
- mandar e-mail em segundo plano, com uma fila.

## Quem pode avaliar

A regra, em português: ninguém avalia o próprio dia. O RH avalia todos os outros. O gestor avalia os **colaboradores** do próprio setor. O dia de um gestor fica com o RH.

Acrescente o método `review` à policy:

**`app/Policies/RemoteDayPolicy.php`**

```php
<?php

namespace App\Policies;

use App\Enums\RemoteDayStatus;
use App\Enums\Role;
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

    public function review(User $user, RemoteDay $remoteDay): bool
    {
        if ($remoteDay->user_id === $user->id) {
            return false;
        }

        return match ($user->role) {
            Role::Hr => true,
            Role::Manager => $remoteDay->user->department_id === $user->department_id
                && $remoteDay->user->role === Role::Employee,
            Role::Employee => false,
        };
    }
}
```

O `if` do próprio dia vem primeiro, porque vale pra todos os papéis. Depois, o `match` trata cada um. Como não há um caso padrão, um papel novo no enum daria erro até alguém decidir o que ele pode. É melhor que liberar sem querer.

A policy responde sobre **um registro**. Falta outra pergunta, sem registro nenhum: esta pessoa pode abrir a tela de avaliações? Isso é um **gate**, e fica no `AppServiceProvider`, a classe que roda quando a aplicação liga:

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
    }
}
```

- `Gate::define('review-days', ...)` dá um nome à permissão. A função recebe a pessoa logada e responde sim ou não.
- `fn (User $user) => ...` é a *arrow function* do PHP: uma linha só, e o resultado já é o retorno.
- O `true` no fim do `in_array` compara também o tipo.

O `Model::shouldBeStrict(...)` é um presente pra você do futuro. Fora de produção, ele transforma três descuidos silenciosos em erro:

| Descuido | O que acontece sem ele |
|---|---|
| buscar uma relação dentro de um laço | uma consulta por linha da lista, e a tela fica lenta |
| preencher campo fora do `Fillable` | o valor some sem avisar |
| ler coluna que não foi buscada | vem `null`, e você procura o erro no lugar errado |

## O model aprende a ser avaliado

**`app/Models/RemoteDay.php`**

```php
<?php

namespace App\Models;

use App\Enums\RemoteDayStatus;
use App\Enums\Role;
use Database\Factories\RemoteDayFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['date', 'activities'])]
class RemoteDay extends Model
{
    /** @use HasFactory<RemoteDayFactory> */
    use HasFactory;

    protected $attributes = [
        'status' => 'pending',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'immutable_date',
            'status' => RemoteDayStatus::class,
            'reviewed_at' => 'immutable_datetime',
        ];
    }

    /** Os dias que esta pessoa pode avaliar. Espelha a regra RemoteDayPolicy::review. */
    #[Scope]
    protected function reviewableBy(Builder $query, User $reviewer): void
    {
        $query->where('user_id', '!=', $reviewer->id);

        if ($reviewer->role === Role::Hr) {
            return;
        }

        $query->whereHas('user', fn (Builder $user) => $user
            ->where('department_id', $reviewer->department_id)
            ->where('role', Role::Employee));
    }

    public function approve(User $reviewer): bool
    {
        return $this->review($reviewer, RemoteDayStatus::Approved);
    }

    public function reject(User $reviewer, string $reason): bool
    {
        return $this->review($reviewer, RemoteDayStatus::Rejected, $reason);
    }

    /** Devolve false se outra pessoa avaliou primeiro. */
    private function review(User $reviewer, RemoteDayStatus $status, ?string $reason = null): bool
    {
        $changed = self::query()
            ->whereKey($this->id)
            ->where('status', RemoteDayStatus::Pending)
            ->update([
                'status' => $status,
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now(),
                'rejection_reason' => $reason,
            ]);

        $this->refresh();

        return $changed === 1;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
```

**O escopo `reviewableBy`** é um filtro com nome. Com ele, o controller escreve `RemoteDay::query()->reviewableBy($gestor)`. O `whereHas('user', ...)` filtra os dias por uma condição da **pessoa** dona deles.

A regra aparece duas vezes, aqui e na policy, e o motivo é que são perguntas diferentes: a policy olha um registro já carregado, e o escopo pede ao banco só os que interessam. Se mudar uma, mude a outra. Os testes cobrem as duas.

**O método `review`** é a parte mais importante desta etapa. O jeito que vem primeiro à cabeça é este:

```php
// NÃO faça assim
if ($dia->status === RemoteDayStatus::Pending) {
    $dia->status = $status;
    $dia->save();
}
```

Imagine o gestor e o RH com a mesma tela aberta:

```text
gestor lê: aguardando
                          RH lê: aguardando
gestor grava: aprovado
                          RH grava: recusado    <- apagou a decisão do gestor
```

Os dois leram antes de qualquer um gravar. Isso é uma [[Race Condition]], e nenhum `if` no PHP resolve. A saída é fazer **conferência e gravação num comando só**:

```sql
UPDATE remote_days SET status = 'approved', ... WHERE id = 7 AND status = 'pending'
```

O banco executa um `UPDATE` de cada vez naquela linha. O segundo não encontra mais `pending` e não muda nada. O `update()` do Laravel devolve **quantas linhas mudaram**: 1 se você chegou primeiro, 0 se alguém já avaliou.

- `self::query()->whereKey($this->id)` monta a consulta pelo número do registro.
- `$this->refresh()` relê do banco, porque o `UPDATE` foi direto e o objeto em memória ficou velho.
- `approve` e `reject` são a porta de entrada. O `review` é `private`: ninguém de fora escolhe a situação na mão, e recusar **exige** um motivo.

## O e-mail pela fila

Mandar e-mail demora um ou dois segundos e pode falhar. O gestor não precisa esperar. A **fila** resolve: o sistema anota a tarefa numa tabela e responde na hora, e outro processo, o *worker*, faz o envio.

```powershell
php artisan make:notification RemoteDayReviewed
```

**`app/Notifications/RemoteDayReviewed.php`**

```php
<?php

namespace App\Notifications;

use App\Models\RemoteDay;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class RemoteDayReviewed extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public RemoteDay $remoteDay) {}

    public function via(User $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        $day = $this->remoteDay;
        $status = mb_strtolower($day->status->label());

        $mail = (new MailMessage)
            ->subject("Home office de {$day->date->format('d/m')}: {$status}")
            ->greeting("Olá, {$notifiable->name}!")
            ->line("Seu dia {$day->date->format('d/m/Y')} foi {$status}.");

        if ($day->rejection_reason) {
            $mail->line("Motivo: {$day->rejection_reason}");
        }

        return $mail
            ->action('Ver meus dias', route('days.index', ['month' => $day->date->format('Y-m')]))
            ->salutation(config('app.name'));
    }
}
```

- `implements ShouldQueue` é tudo o que precisa pra ir pela fila. Sem isso, o envio seria na hora.
- `public function __construct(public RemoteDay $remoteDay) {}` declara a propriedade e já a preenche. É o atalho do PHP 8.
- `via()` diz os canais. Poderia ter SMS ou aviso na tela.
- `toMail()` monta a mensagem. O Laravel cuida do HTML.
- `mb_strtolower` deixa minúsculo respeitando acento. O `strtolower` comum estraga letras como o "Ç".

Na sua máquina nada é enviado de verdade: o `.env` tem `MAIL_MAILER=log`, então a mensagem vai pro arquivo `storage/logs/laravel.log`. O `composer run dev` já deixa o worker ligado.

O modelo de e-mail e a paginação do Laravel têm uns textos em inglês. Crie as traduções. Aqui a chave é a própria frase original, então copie exatamente:

**`lang/pt_BR.json`**

```json
{
    "All rights reserved.": "Todos os direitos reservados.",
    "If you're having trouble clicking the \":actionText\" button, copy and paste the URL below\ninto your web browser:": "Se o botão \":actionText\" não funcionar, copie e cole este endereço no navegador:",
    "Showing": "Mostrando",
    "to": "a",
    "of": "de",
    "results": "resultados",
    "Pagination Navigation": "Paginação",
    "Go to page :page": "Ir para a página :page"
}
```

**`lang/pt_BR/pagination.php`**

```php
<?php

return [
    'previous' => 'Anterior',
    'next' => 'Próxima',
];
```

> [!warning] Erro comum
> Mudou a notificação e o e-mail sai igual ao de antes? O worker carrega o código **uma vez**, ao ligar. Pare o `composer run dev` e ligue de novo.

## O controller e a tela

```powershell
php artisan make:controller ReviewController
```

**`app/Http/Controllers/ReviewController.php`**

```php
<?php

namespace App\Http\Controllers;

use App\Enums\RemoteDayStatus;
use App\Models\RemoteDay;
use App\Notifications\RemoteDayReviewed;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\View\View;

class ReviewController extends Controller
{
    public function index(Request $request): View
    {
        $days = RemoteDay::query()
            ->reviewableBy($request->user())
            ->where('status', RemoteDayStatus::Pending)
            ->with('user.department')
            ->orderBy('date')
            ->paginate(20);

        return view('reviews.index', ['days' => $days]);
    }

    public function approve(Request $request, RemoteDay $remoteDay): RedirectResponse
    {
        Gate::authorize('review', $remoteDay);

        return $this->finish($remoteDay, $remoteDay->approve($request->user()), 'Dia aprovado.');
    }

    public function reject(Request $request, RemoteDay $remoteDay): RedirectResponse
    {
        Gate::authorize('review', $remoteDay);

        $data = $request->validateWithBag("reject{$remoteDay->id}", [
            'rejection_reason' => ['required', 'string', 'max:300'],
        ]);

        return $this->finish($remoteDay, $remoteDay->reject($request->user(), $data['rejection_reason']), 'Dia recusado.');
    }

    private function finish(RemoteDay $remoteDay, bool $changed, string $message): RedirectResponse
    {
        if (! $changed) {
            return redirect()->route('reviews.index')->with('error', 'Este dia já tinha sido avaliado.');
        }

        $remoteDay->user->notify(new RemoteDayReviewed($remoteDay));

        return redirect()->route('reviews.index')->with('success', $message);
    }
}
```

- `with('user.department')` busca as pessoas e os setores junto com os dias. Sem ele, cada linha faria mais duas consultas: 20 dias, 40 consultas a mais. É o [[Problema N+1|problema N+1]], e o modo rigoroso que você ligou não deixa passar.
- `paginate(20)` traz 20 por página e já lê o `?page=2` do endereço.
- `validateWithBag("reject7", ...)` guarda o erro numa sacola com nome. A tela tem um formulário de recusa por dia e, sem isso, o erro de um apareceria em todos.
- `finish()` só avisa a pessoa **se** a avaliação valeu. Quem chegou em segundo recebe "já tinha sido avaliado", e não sai e-mail repetido.

As rotas:

**`routes/web.php`**

```php
<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\RemoteDayController;
use App\Http\Controllers\ReviewController;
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

    Route::middleware('can:review-days')->group(function () {
        Route::get('/avaliacoes', [ReviewController::class, 'index'])->name('reviews.index');
        Route::post('/avaliacoes/{remoteDay}/aprovar', [ReviewController::class, 'approve'])->name('reviews.approve');
        Route::post('/avaliacoes/{remoteDay}/recusar', [ReviewController::class, 'reject'])->name('reviews.reject');
    });
});
```

O `can:review-days` é o gate que você criou, usado como porteiro. São duas travas: ele diz quem abre a **área**, e a policy diz quais **registros**.

No menu do `layout.blade.php`, logo abaixo de "Meus dias":

```blade
@can('review-days')
    <x-nav-link route="reviews.index">Avaliações</x-nav-link>
@endcan
```

E a tela:

**`resources/views/reviews/index.blade.php`**

```blade
<x-layout title="Avaliações">
    <ul class="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        @forelse ($days as $day)
            @php($errorsHere = $errors->getBag("reject{$day->id}"))

            <li class="p-4">
                <p class="font-medium">{{ $day->user->name }} · {{ $day->date->translatedFormat('l, d/m') }}</p>
                <p class="text-sm text-slate-600">{{ $day->user->department->name }}</p>
                <p class="mt-2 text-sm">{{ $day->activities }}</p>

                <div class="mt-3 flex flex-wrap items-start gap-4">
                    <form method="POST" action="{{ route('reviews.approve', $day) }}">
                        @csrf
                        <x-button>Aprovar</x-button>
                    </form>

                    <details @if ($errorsHere->any()) open @endif>
                        <summary class="cursor-pointer py-2 text-sm text-red-700 underline">Recusar</summary>
                        <form method="POST" action="{{ route('reviews.reject', $day) }}" class="mt-2 space-y-2">
                            @csrf
                            <label for="reason-{{ $day->id }}" class="block text-sm font-medium">Motivo da recusa</label>
                            <input id="reason-{{ $day->id }}" name="rejection_reason" maxlength="300" required
                                   class="w-72 rounded-md border border-slate-300 px-3 py-2">
                            @if ($errorsHere->any())
                                <p class="text-sm text-red-700">{{ $errorsHere->first() }}</p>
                            @endif
                            <x-button class="bg-red-700 hover:bg-red-800">Confirmar recusa</x-button>
                        </form>
                    </details>
                </div>
            </li>
        @empty
            <li class="p-8 text-center text-slate-600">Nada esperando avaliação.</li>
        @endforelse
    </ul>

    <div class="mt-4">{{ $days->links() }}</div>
</x-layout>
```

- `<details>` e `<summary>` abrem e fecham sozinhos, sem JavaScript. O motivo só aparece pra quem clica em "Recusar".
- O `@if ($errorsHere->any()) open @endif` deixa o painel aberto quando houve erro, pra pessoa não procurar onde foi parar.
- `$days->links()` desenha a paginação.

## Os testes

Crie com `php artisan make:test ReviewTest`:

**`tests/Feature/ReviewTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Enums\RemoteDayStatus;
use App\Models\Department;
use App\Models\RemoteDay;
use App\Models\User;
use App\Notifications\RemoteDayReviewed;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private Department $ti;

    private User $gestor;

    private RemoteDay $diaDaAna;

    protected function setUp(): void
    {
        parent::setUp();

        Notification::fake();

        $this->ti = Department::factory()->create();
        $this->gestor = User::factory()->manager()->for($this->ti)->create();
        $ana = User::factory()->for($this->ti)->create(['name' => 'Ana Souza']);
        $this->diaDaAna = RemoteDay::factory()->for($ana)->create();
    }

    public function test_gestor_ve_so_o_proprio_setor(): void
    {
        $deOutroSetor = RemoteDay::factory()->create();

        $this->actingAs($this->gestor)->get('/avaliacoes')
            ->assertOk()
            ->assertSee('Ana Souza')
            ->assertDontSee($deOutroSetor->user->name);
    }

    public function test_colaborador_nao_abre_a_tela(): void
    {
        $this->actingAs($this->diaDaAna->user)->get('/avaliacoes')->assertForbidden();
    }

    public function test_aprovar_grava_quem_avaliou_e_avisa_a_pessoa(): void
    {
        $this->actingAs($this->gestor)
            ->post("/avaliacoes/{$this->diaDaAna->id}/aprovar")
            ->assertRedirect('/avaliacoes');

        $this->diaDaAna->refresh();
        $this->assertSame(RemoteDayStatus::Approved, $this->diaDaAna->status);
        $this->assertTrue($this->diaDaAna->reviewer->is($this->gestor));

        Notification::assertSentTo($this->diaDaAna->user, RemoteDayReviewed::class);
    }

    public function test_recusar_exige_motivo(): void
    {
        $this->actingAs($this->gestor)
            ->post("/avaliacoes/{$this->diaDaAna->id}/recusar")
            ->assertSessionHasErrorsIn("reject{$this->diaDaAna->id}", 'rejection_reason');

        $this->post("/avaliacoes/{$this->diaDaAna->id}/recusar", ['rejection_reason' => 'Dia de reunião.']);

        $this->assertSame('Dia de reunião.', $this->diaDaAna->refresh()->rejection_reason);
    }

    public function test_gestor_nao_avalia_outro_setor_nem_a_si_mesmo_nem_outro_gestor(): void
    {
        $proibidos = [
            RemoteDay::factory()->create(),
            RemoteDay::factory()->for($this->gestor)->create(),
            RemoteDay::factory()->for(User::factory()->manager()->for($this->ti))->create(),
        ];

        foreach ($proibidos as $dia) {
            $this->actingAs($this->gestor)->post("/avaliacoes/{$dia->id}/aprovar")->assertForbidden();
        }
    }

    public function test_rh_avalia_o_gestor(): void
    {
        $diaDoGestor = RemoteDay::factory()->for($this->gestor)->create();

        $this->actingAs(User::factory()->hr()->create())
            ->post("/avaliacoes/{$diaDoGestor->id}/aprovar")
            ->assertSessionHas('success');
    }

    public function test_a_segunda_avaliacao_nao_apaga_a_primeira(): void
    {
        $this->actingAs($this->gestor)->post("/avaliacoes/{$this->diaDaAna->id}/aprovar");

        $this->actingAs(User::factory()->hr()->create())
            ->post("/avaliacoes/{$this->diaDaAna->id}/recusar", ['rejection_reason' => 'Cheguei tarde.'])
            ->assertSessionHas('error');

        $this->assertSame(RemoteDayStatus::Approved, $this->diaDaAna->refresh()->status);
        Notification::assertCount(1);
    }

    public function test_o_email_da_recusa_leva_o_motivo(): void
    {
        $dia = RemoteDay::factory()->rejected()->create(['date' => '2026-03-05']);

        $email = (new RemoteDayReviewed($dia))->toMail($dia->user);

        $this->assertSame('Home office de 05/03: recusado', $email->subject);
        $this->assertContains('Motivo: Reunião presencial neste dia.', $email->introLines);
    }
}
```

- `Notification::fake()` troca o envio por um caderninho. Nada sai, e você pergunta depois: foi enviado? pra quem?
- `test_gestor_nao_avalia_outro_setor_nem_a_si_mesmo_nem_outro_gestor` testa os **nãos**. Teste de permissão que só confere quem pode deixa passar o caso perigoso.
- `test_a_segunda_avaliacao_nao_apaga_a_primeira` confere que a primeira decisão ficou e que saiu um aviso só.

## Confira

- `php artisan test` mostra 30 testes passando.
- Entre como `gestor@example.com`, aprove um dia e recuse outro. Abra o fim do `storage/logs/laravel.log` e ache os dois e-mails.
- Abra a tela de avaliações em dois navegadores, um como gestor e outro como `rh@example.com`. Aprove o mesmo dia nos dois: o segundo recebe "já tinha sido avaliado".
- Tire o `->with('user.department')` e abra a tela: `Attempted to lazy load [user]`. É o modo rigoroso trabalhando. Desfaça.
- Commit: "Adiciona a avaliacao do gestor com aviso por e-mail".

## Me teste

> [!question]- Por que conferir o `status` com um `if` antes de gravar não basta?
> Entre ler e gravar, outra pessoa pode ter avaliado. O `UPDATE` com `WHERE status = 'pending'` confere e grava num passo só, dentro do banco.

> [!question]- Qual é a diferença entre um gate e uma policy?
> O gate responde uma pergunta geral, como "pode abrir esta área?". A policy responde sobre um registro específico.

> [!question]- O que é o problema N+1?
> Uma consulta pra lista e mais uma pra cada linha, porque a relação é buscada dentro do laço. O `with()` busca tudo em poucas consultas.

> [!question]- Por que mandar o e-mail pela fila?
> O gestor recebe a resposta na hora. Se o servidor de e-mail estiver lento ou fora do ar, a avaliação não é afetada.

> [!question]+ Dois gestores aprovam o mesmo dia no mesmo instante. O que o `update()` devolve pro segundo?
> - a) 1, porque a linha existe
> - b) um erro do banco
> - c) 0, porque a linha não está mais em `pending`
> - d) `null`
>
> > [!check]- Resposta
> > **c)** Ele devolve o número de linhas alteradas. Não achar nenhuma não é erro, por isso o código precisa conferir esse número.

## Conexões

**Antes:** [[Home Office 4 - Registrar os Dias]], [[Autorização e RBAC]] · **Depois:** [[Home Office 6 - Pessoas e Senhas]] · **Relacionados:** [[Filas e Jobs no Laravel]], [[Race Condition]] · **Projeto:** [[Registro de Home Office]]
