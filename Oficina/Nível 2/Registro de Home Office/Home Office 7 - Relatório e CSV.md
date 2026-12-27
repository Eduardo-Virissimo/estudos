---
tipo: etapa
importancia: alta
tempo: 2h
revisao: 15 min
pre-requisitos:
  - "[[Home Office 6 - Pessoas e Senhas]]"
  - "[[Eloquent ORM]]"
proximo: "[[Home Office 8 - README, CI e Deploy]]"
relacionados:
  - "[[CSV]]"
  - "[[CRUD em SQL]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 7 - Relatório e CSV

> [!abstract] Por que isso importa
> Todo sistema de empresa termina em "dá pra exportar pro Excel?". Parece a parte fácil, e é onde moram três problemas: a tela que faz centenas de consultas, o acento que vira símbolo na planilha e o relatório que mostra o que a pessoa não podia ver.

**Ao final, você consegue:**
- contar registros relacionados sem uma consulta por linha;
- gerar um arquivo grande sem estourar a memória;
- fazer um CSV que abre certo no Excel em português.

## Uma classe pro relatório

A tela e o arquivo mostram os mesmos números. Se cada um montasse a sua consulta, um dia elas discordariam. Por isso a consulta mora numa classe própria. Crie a pasta `app/Reports` e, nela:

**`app/Reports/MonthlyReport.php`**

```php
<?php

namespace App\Reports;

use App\Enums\RemoteDayStatus;
use App\Enums\Role;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

class MonthlyReport
{
    public function __construct(
        private User $viewer,
        public readonly CarbonImmutable $month,
        public readonly ?int $departmentId = null,
    ) {}

    /** Uma linha por pessoa, com o total de dias de cada situação. */
    public function query(): Builder
    {
        $inMonth = fn (RemoteDayStatus $status) => fn (Builder $days) => $days
            ->where('status', $status)
            ->whereBetween('date', [$this->month->toDateString(), $this->month->endOfMonth()->toDateString()]);

        return User::query()
            ->when(
                $this->viewer->role === Role::Hr,
                fn (Builder $users) => $users->when($this->departmentId, fn (Builder $users, int $id) => $users->where('department_id', $id)),
                fn (Builder $users) => $users->where('department_id', $this->viewer->department_id),
            )
            ->with('department')
            ->withCount([
                'remoteDays as approved_count' => $inMonth(RemoteDayStatus::Approved),
                'remoteDays as pending_count' => $inMonth(RemoteDayStatus::Pending),
                'remoteDays as rejected_count' => $inMonth(RemoteDayStatus::Rejected),
            ])
            ->orderBy('name')
            ->orderBy('id');
    }
}
```

O Laravel não tem uma pasta "Reports", e não precisa: qualquer classe em `app/` funciona, desde que o `namespace` siga a pasta.

**O construtor** recebe quem está olhando, o mês e, se for o caso, o setor. `readonly` quer dizer que ninguém muda depois de criado.

**Quem vê o quê** está no `when`, que aqui tem três partes: condição, o que fazer se for verdadeira, o que fazer se for falsa.
- RH: filtra por setor **se** escolheu um.
- Gestor: sempre o próprio setor, ignorando qualquer coisa que venha no endereço.

A trava fica na consulta, e não na tela. Um gestor que escrever `?department_id=5` na mão continua vendo só o dele.

**`withCount`** conta os dias de cada pessoa **dentro da mesma consulta**. O `as approved_count` dá nome ao resultado, que vira `$pessoa->approved_count`. O SQL que sai é mais ou menos este:

```sql
SELECT users.*,
  (SELECT COUNT(*) FROM remote_days
   WHERE remote_days.user_id = users.id
     AND status = 'approved'
     AND date BETWEEN '2026-03-01' AND '2026-03-31') AS approved_count,
  ...
FROM users ORDER BY name, id
```

**`$inMonth`** é uma função que devolve outra função. Ela existe pra não escrever o mesmo filtro três vezes: `$inMonth(RemoteDayStatus::Approved)` produz o filtro dos aprovados. Pessoas **sem** nenhum dia também aparecem, com zero. Num relatório, a ausência também é informação.

O `orderBy('id')` no fim desempata pessoas com o mesmo nome. Sem ele, alguém poderia aparecer em duas páginas ou em nenhuma.

## O controller

```powershell
php artisan make:controller ReportController
```

**`app/Http/Controllers/ReportController.php`**

```php
<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\Department;
use App\Reports\MonthlyReport;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): View
    {
        $report = $this->report($request);

        return view('reports.index', [
            'report' => $report,
            'people' => $report->query()->paginate(30)->withQueryString(),
            'departments' => $request->user()->role === Role::Hr
                ? Department::query()->orderBy('name')->pluck('name', 'id')
                : null,
        ]);
    }

    public function csv(Request $request): StreamedResponse
    {
        $report = $this->report($request);

        return response()->streamDownload(function () use ($report) {
            $file = fopen('php://output', 'w');
            $write = fn (array $row) => fputcsv($file, array_map($this->safeCell(...), $row), separator: ';', escape: '');

            fwrite($file, "\u{FEFF}");
            $write(['Nome', 'E-mail', 'Setor', 'Aprovados', 'Aguardando', 'Recusados']);

            foreach ($report->query()->lazy(500) as $person) {
                $write([
                    $person->name,
                    $person->email,
                    $person->department->name,
                    $person->approved_count,
                    $person->pending_count,
                    $person->rejected_count,
                ]);
            }

            fclose($file);
        }, "home-office-{$report->month->format('Y-m')}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function report(Request $request): MonthlyReport
    {
        $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
        ]);

        return new MonthlyReport(
            viewer: $request->user(),
            month: $request->filled('month')
                ? CarbonImmutable::createFromFormat('!Y-m', $request->query('month'))
                : CarbonImmutable::now()->startOfMonth(),
            departmentId: $request->filled('department_id') ? $request->integer('department_id') : null,
        );
    }

    /** Texto que começa com =, +, - ou @ viraria fórmula ao abrir na planilha. */
    private function safeCell(string|int $value): string|int
    {
        return is_string($value) && preg_match('/^[=+\-@\t\r]/', $value) ? "'{$value}" : $value;
    }
}
```

**`index`** mostra 30 por página. `withQueryString()` mantém o mês e o setor nos links da paginação; sem ele, a página 2 voltaria pro mês atual.

**`csv`** gera o arquivo. Vale entender cada parte:

- `streamDownload` vai enviando enquanto escreve. O arquivo nunca fica inteiro na memória.
- `php://output` é um arquivo de mentira: o que você escreve nele vai direto pro navegador.
- `lazy(500)` busca de 500 em 500 pessoas e entrega uma por vez. O `get()` traria todas de uma vez.
- `fputcsv` cuida das aspas quando um valor tem ponto e vírgula no meio.
- `separator: ';'` porque o Excel em português usa a vírgula pros decimais e espera ponto e vírgula entre as colunas. Escrever o nome do argumento é um recurso do PHP 8.
- `"\u{FEFF}"` são três bytes invisíveis no começo, o **BOM**. Eles avisam ao Excel que o texto é UTF-8. Sem eles, "Conceição" vira "ConceiÃ§Ã£o".

**`safeCell`** protege quem abre a planilha. Uma célula que começa com `=` é uma **fórmula**. Se alguém se cadastrar com o nome `=HYPERLINK("http://...")`, o Excel de quem abrir vai executar. Um apóstrofo na frente faz virar texto comum. O `$this->safeCell(...)`, com as reticências, passa o método como função pro `array_map`.

**`report`** valida os filtros e cria a classe. Os dois caminhos usam o mesmo, então mostram a mesma coisa.

## As rotas e a tela

O gate novo:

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
        Gate::define('view-reports', fn (User $user) => in_array($user->role, [Role::Manager, Role::Hr], true));
        Gate::define('manage-people', fn (User $user) => $user->role === Role::Hr);
    }
}
```

Ele tem a mesma regra do `review-days`, e mesmo assim é outro. São permissões diferentes que **hoje** coincidem. No dia em que alguém pedir "o RH não avalia mais, mas continua vendo o relatório", muda uma linha.

**`routes/web.php`**

```php
<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\PersonController;
use App\Http\Controllers\RemoteDayController;
use App\Http\Controllers\ReportController;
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

    Route::middleware('can:view-reports')->group(function () {
        Route::get('/relatorio', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/relatorio/csv', [ReportController::class, 'csv'])->name('reports.csv');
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

No menu do layout, entre "Avaliações" e "Pessoas":

```blade
@can('view-reports')
    <x-nav-link route="reports.index">Relatório</x-nav-link>
@endcan
```

**`resources/views/reports/index.blade.php`**

```blade
<x-layout title="Relatório">
    <form method="GET" action="{{ route('reports.index') }}" class="flex flex-wrap items-end gap-4">
        <x-input name="month" label="Mês" type="month" :value="$report->month->format('Y-m')" />

        @if ($departments)
            <x-select name="department_id" label="Setor" :options="$departments" :value="$report->departmentId" placeholder="Todos" />
        @endif

        <x-button>Filtrar</x-button>
        <a class="py-2 text-sm underline" href="{{ route('reports.csv', request()->only('month', 'department_id')) }}">Baixar CSV</a>
    </form>

    <div class="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table class="w-full text-left text-sm">
            <caption class="p-3 text-left font-medium">{{ $report->month->translatedFormat('F \d\e Y') }}</caption>
            <thead class="border-b border-slate-200 text-slate-600">
                <tr>
                    <th class="p-3 font-medium">Nome</th>
                    <th class="p-3 font-medium">Setor</th>
                    <th class="p-3 text-right font-medium">Aprovados</th>
                    <th class="p-3 text-right font-medium">Aguardando</th>
                    <th class="p-3 text-right font-medium">Recusados</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
                @foreach ($people as $person)
                    <tr>
                        <td class="p-3">{{ $person->name }}</td>
                        <td class="p-3">{{ $person->department->name }}</td>
                        <td class="p-3 text-right tabular-nums">{{ $person->approved_count }}</td>
                        <td class="p-3 text-right tabular-nums">{{ $person->pending_count }}</td>
                        <td class="p-3 text-right tabular-nums">{{ $person->rejected_count }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="mt-4">{{ $people->links() }}</div>
</x-layout>
```

- O formulário é `GET`, e não `POST`, porque só consulta. Os filtros ficam no endereço, então dá pra salvar nos favoritos ou mandar o link pra alguém. Por isso também não precisa de `@csrf`.
- `request()->only('month', 'department_id')` leva os mesmos filtros pro link do CSV.
- `tabular-nums` deixa todos os algarismos com a mesma largura, e as colunas de números ficam alinhadas.

## Os testes

**`tests/Feature/ReportTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Models\RemoteDay;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_conta_so_os_dias_do_mes_pedido(): void
    {
        $rita = User::factory()->hr()->create(['name' => 'Rita']);
        $ana = User::factory()->create(['name' => 'Ana']);
        RemoteDay::factory()->for($ana)->approved()->create(['date' => '2026-03-02']);
        RemoteDay::factory()->for($ana)->approved()->create(['date' => '2026-03-31']);
        RemoteDay::factory()->for($ana)->create(['date' => '2026-03-10']);
        RemoteDay::factory()->for($ana)->approved()->create(['date' => '2026-04-01']);

        $resposta = $this->actingAs($rita)->get('/relatorio?month=2026-03')->assertOk();

        $linha = $resposta->viewData('people')->firstWhere('id', $ana->id);
        $this->assertSame([2, 1, 0], [$linha->approved_count, $linha->pending_count, $linha->rejected_count]);
    }

    public function test_gestor_nao_ve_outro_setor_nem_pedindo_pela_url(): void
    {
        $gestor = User::factory()->manager()->create();
        $deFora = User::factory()->create();

        $this->actingAs($gestor)
            ->get("/relatorio?department_id={$deFora->department_id}")
            ->assertOk()
            ->assertDontSee($deFora->name);

        $csv = $this->get("/relatorio/csv?department_id={$deFora->department_id}")->streamedContent();
        $this->assertStringNotContainsString($deFora->email, $csv);
    }

    public function test_csv_abre_certo_na_planilha_e_nao_executa_formula(): void
    {
        $rita = User::factory()->hr()->create(['name' => '=HYPERLINK("http://golpe.example")']);

        $resposta = $this->actingAs($rita)->get('/relatorio/csv?month=2026-03')
            ->assertOk()
            ->assertDownload('home-office-2026-03.csv');

        $csv = $resposta->streamedContent();
        $this->assertStringStartsWith("\u{FEFF}Nome;E-mail;Setor", $csv);
        $this->assertStringContainsString("'=HYPERLINK", $csv);
    }

    public function test_mais_gente_nao_significa_mais_consultas(): void
    {
        $rita = User::factory()->hr()->create();
        $contar = function () use ($rita) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->actingAs($rita)->get('/relatorio')->assertOk();

            return count(DB::getQueryLog());
        };

        $comUma = $contar();
        User::factory()->count(15)->create();

        $this->assertSame($comUma, $contar());
    }

    public function test_colaborador_nao_abre_o_relatorio(): void
    {
        $this->actingAs(User::factory()->create())->get('/relatorio')->assertForbidden();
    }
}
```

- `test_conta_so_os_dias_do_mes_pedido` usa os dias 31/03 e 01/04. Erro de período quase sempre está na borda.
- `test_mais_gente_nao_significa_mais_consultas` conta as consultas com uma pessoa e com dezesseis. O número tem que ser igual. É o teste que pega o N+1 antes de quem usa reclamar.
- `viewData('people')` olha os dados que a tela recebeu, sem depender do HTML.

## Confira

- `php artisan test` mostra 44 testes passando.
- Baixe o CSV como RH e abra no Excel: as colunas separadas e os acentos certos.
- Como gestor, escreva `/relatorio?department_id=2` no endereço: continua aparecendo só o seu setor.
- Troque o `withCount` por contar na tela, com `$person->remoteDays->count()`, e veja o modo rigoroso reclamar. Desfaça.
- Commit: "Adiciona o relatorio mensal com exportacao em CSV".

## Me teste

> [!question]- Por que a regra de quem vê o quê fica na consulta e não na tela?
> Porque a tela e o CSV usam a mesma consulta, e o filtro do endereço pode ser escrito à mão. Na consulta, não há caminho que escape.

> [!question]- O que o `withCount` evita?
> Uma consulta de contagem por pessoa. Ele põe a contagem dentro da consulta principal.

> [!question]- Pra que serve o BOM no começo do arquivo?
> Pra avisar ao Excel que o texto está em UTF-8. Sem ele, os acentos aparecem trocados.

> [!question]+ Por que o CSV usa `lazy(500)` e não `get()`?
> - a) pra não carregar todo mundo na memória de uma vez
> - b) porque `get()` não aceita ordenação
> - c) porque o Excel só lê 500 linhas
> - d) pra o arquivo ficar menor
>
> > [!check]- Resposta
> > **a)** O arquivo final é igual. O que muda é quanto o servidor precisa segurar ao mesmo tempo.

## Conexões

**Antes:** [[Home Office 6 - Pessoas e Senhas]], [[Eloquent ORM]] · **Depois:** [[Home Office 8 - README, CI e Deploy]] · **Relacionados:** [[CSV]], [[CRUD em SQL]] · **Projeto:** [[Registro de Home Office]]
