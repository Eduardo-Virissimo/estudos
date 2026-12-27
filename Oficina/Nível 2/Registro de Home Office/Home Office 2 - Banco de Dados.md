---
tipo: etapa
importancia: alta
tempo: 2h30
revisao: 20 min
pre-requisitos:
  - "[[Home Office 1 - Ambiente e Projeto]]"
  - "[[Migrations, Seeders e Factories no Laravel]]"
proximo: "[[Home Office 3 - Login]]"
relacionados:
  - "[[Eloquent ORM]]"
  - "[[Modelagem e Diagrama ER]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 2 - Banco de Dados

> [!abstract] Por que isso importa
> Tela se refaz numa tarde. Tabela errada, depois que tem dado de verdade dentro, é dor por anos. Aqui você decide o que o sistema guarda e quais erros o próprio banco vai impedir, mesmo que o seu código falhe.

**Ao final, você consegue:**
- criar e alterar tabelas com migrations;
- ligar tabelas com chave estrangeira e navegar entre elas com o Eloquent;
- encher o banco com dados de exemplo num comando só.

## O desenho

São três tabelas:

```text
departments (setores)
  id, name

users (pessoas)
  id, department_id ──> departments
  name, email, password, role, active

remote_days (dias em home office)
  id, user_id ──> users
  date, activities, status
  reviewed_by ──> users, reviewed_at, rejection_reason
```

- Um setor tem várias pessoas, e cada pessoa tem um setor.
- Uma pessoa tem vários dias, e cada dia é de uma pessoa.
- `remote_days` aponta pra `users` **duas vezes**: `user_id` é de quem é o dia, e `reviewed_by` é quem avaliou.

## Os valores fixos viram enums

O papel de uma pessoa só pode ser um de três. Guardar isso como texto solto deixa passar `'gestor'`, `'Gestor'` e `'gestro'`. Um **enum** é uma lista fechada: valor fora dela é erro na hora.

```powershell
mkdir app/Enums
php artisan make:enum Role --string
php artisan make:enum RemoteDayStatus --string
```

O `make:enum` cria o arquivo com a casca pronta. Ele usa a pasta `app/Enums` **se ela existir**; por isso o `mkdir` vem antes. Preencha os dois:

**`app/Enums/Role.php`**

```php
<?php

namespace App\Enums;

enum Role: string
{
    case Employee = 'employee';
    case Manager = 'manager';
    case Hr = 'hr';

    public function label(): string
    {
        return match ($this) {
            self::Employee => 'Colaborador',
            self::Manager => 'Gestor',
            self::Hr => 'RH',
        };
    }
}
```

**`app/Enums/RemoteDayStatus.php`**

```php
<?php

namespace App\Enums;

enum RemoteDayStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Aguardando',
            self::Approved => 'Aprovado',
            self::Rejected => 'Recusado',
        };
    }
}
```

- `namespace App\Enums;` é o endereço da classe, e segue as pastas: `app/Enums/Role.php` é `App\Enums\Role`. É assim que o PHP acha o arquivo sem `require`.
- `enum Role: string` diz que cada opção tem um texto por trás, que é o que vai pro banco.
- `case Employee = 'employee'` é uma opção. No código você escreve `Role::Employee`.
- `label()` devolve o nome pra mostrar na tela.
- `match ($this)` compara e devolve o valor da linha que bater. É um `switch` sem `break`. Se um dia você criar outro `case` e esquecer dele aqui, dá erro em vez de passar em silêncio.

## As migrations

**Migration** é um arquivo que descreve uma mudança no banco. Em vez de rodar SQL na mão e torcer pra todo mundo ter rodado igual, a mudança fica no Git, e o `php artisan migrate` aplica as que faltam. É como o banco ter commits.

```powershell
php artisan make:model Department -mf
php artisan make:migration add_work_fields_to_users_table --table=users
php artisan make:model RemoteDay -mf
```

O `-mf` cria, junto com o model, a **m**igration e a **f**actory. **Rode nessa ordem:** o nome de cada migration começa com a data e a hora, e elas são executadas em ordem de nome. `users` vai apontar pra `departments`, então `departments` precisa existir antes.

Abra `database/migrations/`. O começo do nome dos seus arquivos será diferente do que está aqui, porque é a hora em que você rodou. Troque o conteúdo de cada um.

A que termina com `create_departments_table.php`:

**`database/migrations/..._create_departments_table.php`**

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('departments');
    }
};
```

- `up()` roda no `migrate`, e `down()` desfaz.
- `return new class extends Migration` é uma classe sem nome, porque ninguém vai chamá-la pelo nome.
- `Schema::create('departments', function (Blueprint $table) { ... })` cria a tabela. O `$table` é o rascunho dela, e cada linha acrescenta uma coluna.
- `id()` é a chave primária que conta sozinha: 1, 2, 3.
- `string('name')->unique()` é um `VARCHAR(255)` que não aceita repetido.
- `timestamps()` cria `created_at` e `updated_at`, que o Laravel preenche sozinho.

A que termina com `add_work_fields_to_users_table.php`:

**`database/migrations/..._add_work_fields_to_users_table.php`**

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('department_id')->after('id')->constrained()->restrictOnDelete();
            $table->string('role', 20)->after('password')->default('employee');
            $table->boolean('active')->after('role')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('department_id');
            $table->dropColumn(['role', 'active']);
        });
    }
};
```

- `Schema::table` (e não `create`) **altera** uma tabela que já existe. A `users` veio pronta com o Laravel.
- `foreignId('department_id')` cria a coluna, e `constrained()` a liga em `departments`. O nome da tabela sai do nome da coluna: `department_id`, `departments`.
- `restrictOnDelete()` faz o banco recusar apagar um setor que ainda tem gente. A outra opção seria `cascadeOnDelete()`, que apagaria as pessoas junto. Aqui seria um desastre.
- `after('id')` só escolhe a posição da coluna.
- `default('employee')` é o valor de quem não informar.
- `active` permite **desativar** em vez de apagar. Quem saiu da empresa não entra mais, mas o histórico continua.

A que termina com `create_remote_days_table.php`:

**`database/migrations/..._create_remote_days_table.php`**

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('remote_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->date('date');
            $table->string('activities', 500);
            $table->string('status', 20)->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->string('rejection_reason', 300)->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'date']);
            $table->index(['status', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('remote_days');
    }
};
```

- `date('date')` guarda só o dia, sem hora.
- `nullable()` deixa a coluna vazia: um dia que ninguém avaliou ainda não tem avaliador.
- `constrained('users')` diz a tabela na mão. De `reviewed_by`, o Laravel procuraria uma tabela chamada `reviewed_bies`.
- `unique(['user_id', 'date'])` é a linha mais importante do arquivo: a **combinação** pessoa e dia não se repete. A tela também vai conferir, mas dois cliques rápidos podem passar pela conferência ao mesmo tempo. O banco não deixa.
- `index(['status', 'date'])` acelera a busca "o que está aguardando, em ordem de data", como o índice de um livro. Veja [[Índices e EXPLAIN]].

Aplique:

```powershell
php artisan migrate
```

> [!warning] Erro comum
> Errou uma migration que já rodou? Corrigir o arquivo e rodar `migrate` de novo não faz nada: o Laravel anotou que ela já foi. Enquanto o projeto está só na sua máquina, use `php artisan migrate:fresh`, que **apaga todas as tabelas** e recomeça. Em produção, isso nunca: lá você cria outra migration com a correção.

## Os models

**Model** é a classe que representa uma tabela. Cada objeto é uma linha. É o [[Eloquent ORM]], o jeito do Laravel de falar com o banco sem escrever SQL na maior parte do tempo.

**`app/Models/Department.php`**

```php
<?php

namespace App\Models;

use Database\Factories\DepartmentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name'])]
class Department extends Model
{
    /** @use HasFactory<DepartmentFactory> */
    use HasFactory;

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}
```

- `extends Model` já dá tudo: `Department::all()`, `->save()`, `->delete()`. A tabela é o plural do nome em inglês, `departments`.
- `#[Fillable(['name'])]` é um **atributo**, uma etiqueta que o Laravel lê. Ela lista os campos que podem ser preenchidos de uma vez, a partir de um formulário. Daqui a pouco você vê por que isso é segurança.
- `use HasFactory;` **dentro** da classe não é importação: é um *trait*, um pacote de métodos que a classe ganha. Este permite `Department::factory()`.
- `users()` descreve a relação. Com ela, `$setor->users` traz as pessoas do setor.

**`app/Models/RemoteDay.php`**

```php
<?php

namespace App\Models;

use App\Enums\RemoteDayStatus;
use Database\Factories\RemoteDayFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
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

- **`Fillable` só com `date` e `activities`.** Imagine alguém acrescentando `status=approved` no formulário pelo navegador. Se `status` estivesse na lista, a pessoa aprovaria o próprio dia. Fora dela, o valor é ignorado. Esse ataque se chama *mass assignment*.
- `$attributes` são os valores de um objeto novo. O banco já tem `pending` como padrão, mas o objeto em memória só saberia disso depois de reler a linha.
- `casts()` converte na leitura e na gravação: `status` sai do banco como texto e chega em você como `RemoteDayStatus::Pending`; `date` chega como objeto de data, com `->format()` e `->isWeekend()`.
- *Immutable* quer dizer que somar um dia devolve **outra** data em vez de mudar a original. Evita um bug clássico: `$fim = $inicio->addDays(7)` mudando o `$inicio` junto.
- `belongsTo` é o outro lado da relação: este dia **pertence a** uma pessoa. Em `reviewer()`, o nome da coluna vai escrito porque não segue o padrão.

Troque também o `User`, que já existe:

**`app/Models/User.php`**

```php
<?php

namespace App\Models;

use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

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

- Ele estende `Authenticatable` em vez de `Model`: é um model que também sabe fazer login.
- `#[Hidden]` tira a senha quando o objeto vira JSON.
- O cast `'password' => 'hashed'` transforma a senha em hash ao gravar. Você escreve `$user->password = 'abc'` e o banco recebe `$2y$12$...`. Ver [[Hash de Senha (bcrypt e Argon2)]].
- `role` e `active` ficam **fora** do `Fillable`, pelo mesmo motivo do `status`.

## Dados de exemplo

**Factory** é a receita de um registro inventado. Serve pra testes e pra ter o que ver na tela.

**`database/factories/DepartmentFactory.php`**

```php
<?php

namespace Database\Factories;

use App\Models\Department;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Department>
 */
class DepartmentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->company(),
        ];
    }
}
```

**`database/factories/UserFactory.php`**

```php
<?php

namespace Database\Factories;

use App\Enums\Role;
use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'department_id' => Department::factory(),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'role' => Role::Employee,
            'active' => true,
            'remember_token' => Str::random(10),
        ];
    }

    public function manager(): static
    {
        return $this->state(fn () => ['role' => Role::Manager]);
    }

    public function hr(): static
    {
        return $this->state(fn () => ['role' => Role::Hr]);
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['active' => false]);
    }
}
```

**`database/factories/RemoteDayFactory.php`**

```php
<?php

namespace Database\Factories;

use App\Enums\RemoteDayStatus;
use App\Models\RemoteDay;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RemoteDay>
 */
class RemoteDayFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'date' => today()->nextWeekday(),
            'activities' => fake()->sentence(),
            'status' => RemoteDayStatus::Pending,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn () => [
            'status' => RemoteDayStatus::Approved,
            'reviewed_by' => User::factory()->manager(),
            'reviewed_at' => now(),
        ]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => [
            'status' => RemoteDayStatus::Rejected,
            'reviewed_by' => User::factory()->manager(),
            'reviewed_at' => now(),
            'rejection_reason' => 'Reunião presencial neste dia.',
        ]);
    }
}
```

- `definition()` devolve um registro completo e válido.
- `fake()` inventa valores: nome, e-mail, frase. O `unique()` não repete.
- `'department_id' => Department::factory()` cria um setor junto **se** você não disser qual.
- `static::$password ??= Hash::make('password')` calcula o hash uma vez só e reaproveita. O hash é lento de propósito, e calcular pra cada pessoa deixaria os testes arrastados. Todas têm a senha `password`.
- `manager()`, `hr()` e `approved()` são **estados**: variações da receita. `User::factory()->manager()->create()` cria um gestor.

O **seeder** usa as receitas pra montar um cenário:

**`database/seeders/DatabaseSeeder.php`**

```php
<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\RemoteDay;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $ti = Department::factory()->create(['name' => 'Tecnologia']);
        $rh = Department::factory()->create(['name' => 'Recursos Humanos']);

        User::factory()->hr()->for($rh)->create(['name' => 'Rita do RH', 'email' => 'rh@example.com']);

        $gestor = User::factory()->manager()->for($ti)->create([
            'name' => 'Gustavo Gestor',
            'email' => 'gestor@example.com',
        ]);

        $ana = User::factory()->for($ti)->create(['name' => 'Ana Souza', 'email' => 'ana@example.com']);

        $equipe = User::factory()->count(4)->for($ti)->create()->push($ana);

        foreach ($equipe as $pessoa) {
            RemoteDay::factory()->for($pessoa)->create([
                'date' => today()->previousWeekday(),
                'status' => 'approved',
                'reviewed_by' => $gestor->id,
                'reviewed_at' => now(),
            ]);

            RemoteDay::factory()->for($pessoa)->create(['date' => today()->nextWeekday()]);
        }
    }
}
```

- `for($ti)` liga ao setor que já existe, em vez de criar outro.
- `count(4)` cria quatro de uma vez, e `push($ana)` junta a Ana na lista.
- Os e-mails fixos são os que você vai usar pra entrar. A terminação `example.com` é reservada pra exemplos: nunca chega em ninguém.
- `previousWeekday()` e `nextWeekday()` são o dia útil anterior e o próximo, então o cenário faz sentido em qualquer data.

Recrie tudo com os dados:

```powershell
php artisan migrate:fresh --seed
```

> [!warning] Erro comum
> Rodar `migrate` com pessoas já cadastradas **antes** de existir o `department_id` dá erro: o MySQL não sabe que setor pôr nas linhas antigas de uma coluna obrigatória. Aqui o `migrate:fresh` resolve. Num sistema em uso, você criaria a coluna com `nullable()`, preencheria as linhas e só depois a tornaria obrigatória.

## Conversar com o banco

O **Tinker** é um terminal que roda PHP dentro do seu projeto. É o melhor lugar pra entender o Eloquent:

```powershell
php artisan tinker
```

Digite uma linha por vez:

```php
$ana = App\Models\User::where('email', 'ana@example.com')->first();
$ana->name;                          // "Ana Souza"
$ana->role->label();                 // "Colaborador"
$ana->department->name;              // "Tecnologia"
$ana->remoteDays()->count();         // 2
$ana->remoteDays->first()->date->format('d/m/Y');
```

Repare na diferença entre `$ana->remoteDays()` e `$ana->remoteDays`:
- **com parênteses**, é uma consulta ainda em montagem. Dá pra acrescentar `->where(...)` ou `->count()`, e o banco faz o trabalho;
- **sem parênteses**, é o resultado: uma lista com todos os dias, já buscada.

Pra saber quantos dias são, `remoteDays()->count()` pergunta o número ao banco. `remoteDays->count()` traria todos os registros pra contar no PHP. Saia com `exit`.

Agora o teste. Rode `php artisan make:test RemoteDayModelTest` e preencha:

**`tests/Feature/RemoteDayModelTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Enums\RemoteDayStatus;
use App\Models\RemoteDay;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RemoteDayModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_um_dia_novo_comeca_aguardando(): void
    {
        $dia = RemoteDay::factory()->create()->fresh();

        $this->assertSame(RemoteDayStatus::Pending, $dia->status);
        $this->assertNull($dia->reviewer);
    }

    public function test_o_banco_recusa_o_mesmo_dia_duas_vezes(): void
    {
        $dia = RemoteDay::factory()->create();

        $this->expectException(UniqueConstraintViolationException::class);

        RemoteDay::factory()->for($dia->user)->create(['date' => $dia->date]);
    }
}
```

- `use RefreshDatabase;` prepara o banco de testes e desfaz o que cada teste gravou. Um não atrapalha o outro.
- `fresh()` lê o registro de novo no banco, pra conferir o que foi **gravado**, não o que está na memória.
- `expectException` diz que a próxima ação **tem que** dar erro. Se o banco aceitasse o dia repetido, o teste falharia.

## Confira

- `php artisan migrate:fresh --seed` termina sem erro.
- `php artisan test` mostra 3 testes passando.
- Apague a linha do `unique(['user_id', 'date'])` e rode os testes: só `test_o_banco_recusa_o_mesmo_dia_duas_vezes` falha. É a prova de que ele testa o que diz. Desfaça.
- Commit: `git add .` e `git commit -m "Cria setores, pessoas e dias de home office"`.

## Me teste

> [!question]- Pra que serve o `unique(['user_id', 'date'])` se a tela já vai conferir?
> Duas requisições quase juntas podem passar pela conferência antes de qualquer uma gravar. O banco é o único lugar que vê as duas, então a garantia de verdade fica nele.

> [!question]- Qual é a diferença entre `$ana->remoteDays()` e `$ana->remoteDays`?
> Com parênteses é a consulta, que ainda aceita filtros. Sem parênteses é o resultado já buscado.

> [!question]- Por que desativar a pessoa em vez de apagar?
> Os dias dela e as avaliações que ela fez apontam pra linha em `users`. Apagar levaria o histórico junto ou seria recusado pelo banco.

> [!question]+ Por que `status` não está no `Fillable` do `RemoteDay`?
> - a) porque enum não pode ser preenchido
> - b) porque o banco já tem um valor padrão
> - c) porque deixaria a consulta mais lenta
> - d) porque alguém poderia mandar `status=approved` no formulário
>
> > [!check]- Resposta
> > **d)** O `Fillable` é a lista do que pode vir de fora. O valor padrão no banco (b) existe, mas não impediria um valor enviado de propósito.

## Conexões

**Antes:** [[Home Office 1 - Ambiente e Projeto]], [[Migrations, Seeders e Factories no Laravel]] · **Depois:** [[Home Office 3 - Login]] · **Relacionados:** [[Eloquent ORM]], [[Modelagem e Diagrama ER]] · **Projeto:** [[Registro de Home Office]]
