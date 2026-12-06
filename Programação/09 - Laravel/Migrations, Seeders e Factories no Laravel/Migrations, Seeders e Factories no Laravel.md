---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Estrutura de um Projeto Laravel]]"
  - "[[Migrations e Seeds]]"
proximo: "[[Eloquent ORM]]"
relacionados:
  - "[[Migrations e Seeds]]"
  - "[[Chaves e Constraints]]"
  - "[[Modelagem e Diagrama ER]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Migrations, Seeders e Factories no Laravel

> [!abstract] Por que isso importa
> No time, ninguém cria tabela clicando num cliente de banco. Você abre um PR com uma migration, o colega roda `php artisan migrate` e o banco dele fica igual ao seu; o deploy faz o mesmo em produção. E quando alguém precisa de 50 tarefas pra testar a listagem, um comando gera tudo. Esta nota é o fluxo de banco do dia a dia no Laravel.

**Ao final, você consegue:**
- criar uma tabela com chave estrangeira por migration e aplicar, desfazer e conferir o estado com o `artisan`;
- mudar uma tabela que já existe com uma migration nova, sem editar a antiga;
- gerar dados de teste realistas com factories e popular o banco inteiro com `migrate:fresh --seed`.

## Migration: a tabela em código

Uma [[Migrations e Seeds|migration]] é um arquivo com duas funções: `up()` aplica a mudança e `down()` desfaz. O Laravel guarda numa tabela (`migrations`) quais já rodaram, então cada uma roda uma vez só em cada banco.

```bash
php artisan make:model Task -mf     # cria o model Task, a migration (-m) e a factory (-f)
```

```php
// database/migrations/2026_12_03_120000_create_tasks_table.php
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();                                   // bigint auto-increment, chave primária
            $table->foreignId('user_id')                    // coluna user_id...
                  ->constrained()                           // ...com chave estrangeira pra users.id
                  ->cascadeOnDelete();                      // apagou o usuário, apaga as tarefas
            $table->string('title', 120);
            $table->string('priority')->default('medium');
            $table->boolean('done')->default(false);
            $table->timestamps();                           // created_at e updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
```

O nome da tabela no plural (`tasks`) e a coluna `user_id` seguem a **convenção** do Laravel. Seguindo ela, o `constrained()` descobre sozinho que a [[Chaves e Constraints|Chave Estrangeira]] aponta pra `users`, e o Eloquent (próxima nota) liga tudo sem configuração.

```bash
php artisan migrate              # roda as migrations pendentes
php artisan migrate:status       # quais rodaram e quais não
php artisan migrate:rollback     # desfaz o último lote (chama os down())
```

## Mudar uma tabela que já existe

Pediram um prazo nas tarefas. O impulso é abrir a migration `create_tasks_table` e adicionar a coluna. **Não faça isso**: ela já rodou no seu banco, no do colega e em produção, e não vai rodar de novo. A mudança vira uma migration nova:

```bash
php artisan make:migration add_due_date_to_tasks_table
```

```php
public function up(): void
{
    Schema::table('tasks', function (Blueprint $table) {   // table, não create
        $table->date('due_date')->nullable();               // nullable: as linhas antigas ficam sem prazo
    });
}

public function down(): void
{
    Schema::table('tasks', function (Blueprint $table) {
        $table->dropColumn('due_date');
    });
}
```

O `nullable()` não é detalhe: a tabela já tem linhas, e uma coluna obrigatória sem valor padrão quebraria a migration num banco com dados.

> [!warning] Erro comum
> Editar uma migration que já rodou e não entender por que "nada mudou". O Laravel vê o nome na tabela `migrations` e pula. No seu banco local, dá pra recomeçar com `php artisan migrate:fresh`, que **apaga todas as tabelas** e roda tudo de novo. Em qualquer banco com dados que importam, a regra é sempre migration nova.

## Factories: dados falsos com cara de verdade

A **factory** sabe montar um model com dados plausíveis. Ela usa o `fake()` (a biblioteca Faker) pra gerar textos, nomes e números:

```php
// database/factories/TaskFactory.php
public function definition(): array
{
    return [
        'user_id' => User::factory(),              // cria um usuário junto, se ninguém passar um
        'title' => fake()->sentence(4),            // frase de 4 palavras
        'priority' => fake()->randomElement(['low', 'medium', 'high']),
        'done' => fake()->boolean(30),             // 30% de chance de true
    ];
}

// um "estado": uma variação com nome
public function done(): static
{
    return $this->state(fn () => ['done' => true]);
}
```

```php
Task::factory()->create();                         // 1 tarefa (e 1 usuário) no banco
Task::factory()->count(5)->done()->create();       // 5 concluídas
Task::factory()->make();                           // monta o objeto, SEM salvar
Task::factory()->create(['title' => 'Específica']); // sobrescreve um campo
```

As factories são o que deixa os [[Testes no Laravel]] curtos: cada teste cria em uma linha exatamente os dados de que precisa.

## Seeders: o banco populado com um comando

O **seeder** decide **o que** popular; a factory sabe **como** criar cada item. O `DatabaseSeeder` é o ponto de entrada:

```php
// database/seeders/DatabaseSeeder.php
public function run(): void
{
    $user = User::factory()->create([
        'name' => 'Usuária de Teste',
        'email' => 'teste@exemplo.com',     // a senha padrão da UserFactory é "password"
    ]);

    Task::factory()->count(20)->create(['user_id' => $user->id]);
}
```

```bash
php artisan db:seed                 # roda o DatabaseSeeder
php artisan migrate:fresh --seed    # apaga tudo, recria e popula: o "reset" do dev
```

O `migrate:fresh --seed` é o comando que você vai rodar mais: mudou a estrutura, quer dados limpos, quer reproduzir um bug com dados conhecidos.

> [!info]- Aprofundamento: seeders em produção
> Dados falsos nunca vão pra produção. Mas há dados **fixos** que todo ambiente precisa, como uma lista de categorias ou o usuário admin inicial. Esses vão num seeder próprio (`php artisan make:seeder CategorySeeder`), sem factory, rodado com `php artisan db:seed --class=CategorySeeder`. Esse seeder deve poder rodar duas vezes sem duplicar nada: use `Category::firstOrCreate(['name' => 'Trabalho'])` em vez de `create`.

## Resumo

- Mudança no banco é sempre uma migration: `up()` aplica, `down()` desfaz, cada uma roda uma vez por banco.
- Migration que já rodou não se edita: crie uma nova (`Schema::table`), com coluna `nullable` ou com `default`.
- Factory sabe **como** criar um model com dados falsos; seeder decide **o que** popular.
- `php artisan migrate:fresh --seed` recria e popula o banco local; nunca rode num banco com dados que importam.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (35 min).** No projeto `tarefas-api`, crie o model `Task` com migration e factory (as colunas desta nota), o estado `done()` e o `DatabaseSeeder` com uma usuária de teste e 20 tarefas dela. Depois, adicione o `due_date` com uma segunda migration e faça a factory preencher um prazo em metade das tarefas.

> [!todo] Pronto quando
> - `php artisan migrate:fresh --seed` roda sem erro;
> - no `php artisan tinker`, `App\Models\Task::count()` devolve `20` e `App\Models\Task::whereNull('due_date')->count()` devolve algo perto de 10;
> - `php artisan migrate:status` mostra as duas migrations da tabela `tasks`;
> - `php artisan migrate:rollback` seguido de `php artisan migrate` funciona (o `down()` da segunda está certo).

> [!tip]- Dica
> Na factory, um campo que às vezes fica vazio: `fake()->optional(0.5)->dateTimeBetween('now', '+1 month')`. O `optional(0.5)` devolve `null` em metade das vezes.

> [!success]- Solução
> A migration `create_tasks_table` e o `DatabaseSeeder` são os da nota. A segunda migration é a da seção "Mudar uma tabela que já existe". Na `TaskFactory`, acrescente o campo:
> ```php
> 'due_date' => fake()->optional(0.5)->dateTimeBetween('now', '+1 month'),
> ```
> Confira no `tinker`:
> ```php
> App\Models\Task::count();                         // 20
> App\Models\Task::whereNull('due_date')->count();  // ~10 (é aleatório)
> App\Models\Task::first()->toArray();              // veja uma tarefa inteira
> ```
> O erro mais comum é colocar o `due_date` na migration de criação em vez de numa nova: funciona no `fresh`, mas num banco que já tinha a tabela, a coluna nunca aparece.

## Me teste

> [!question]- Por que não se edita uma migration que já rodou?
> Porque o Laravel registra na tabela `migrations` as que já rodaram e não roda de novo. A edição não chega ao seu banco, ao dos colegas nem ao de produção. A mudança precisa ser uma migration nova.

> [!question]- Qual a diferença entre factory e seeder?
> A factory sabe **como** criar um model com dados falsos plausíveis (é usada em testes e seeders). O seeder decide **o que** colocar no banco, chamando factories ou criando dados fixos.

> [!question]- Por que a coluna nova `due_date` foi criada com `nullable()`?
> Porque a tabela já tem linhas. Uma coluna obrigatória sem valor padrão não teria valor pras linhas antigas e a migration falharia num banco com dados.

> [!question]+ Qual comando apaga todas as tabelas e recria o banco com dados de teste?
> - a) `php artisan migrate:fresh --seed`
> - b) `php artisan migrate:rollback --seed`
> - c) `php artisan db:seed --fresh`
> - d) `php artisan migrate --seed`
>
> > [!check]- Resposta
> > **a)** O `migrate:fresh` derruba todas as tabelas e roda as migrations do zero; o `--seed` popula no fim. A d) só roda as migrations pendentes e o seeder, sem apagar nada, então duplicaria os dados de teste.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `php artisan make:model Task -mf` | model + migration + factory |
| `php artisan make:migration add_x_to_tasks_table` | migration nova |
| `php artisan migrate` | roda as pendentes |
| `php artisan migrate:status` | o que rodou |
| `php artisan migrate:rollback` | desfaz o último lote |
| `php artisan migrate:fresh --seed` | apaga tudo, recria e popula (só local) |
| `php artisan db:seed [--class=X]` | roda um seeder |

- [Laravel Docs: Migrations](https://laravel.com/docs/migrations): todos os tipos de coluna e modificadores.
- [Laravel Docs: Eloquent Factories](https://laravel.com/docs/eloquent-factories): estados, relacionamentos e sequências.

## Conexões

**Antes:** [[Estrutura de um Projeto Laravel]], [[Migrations e Seeds|Migrations]] · **Depois:** [[Eloquent ORM]] · **Relacionados:** [[Migrations e Seeds|Seeds]], [[Chaves e Constraints|Chave Estrangeira]], [[Modelagem e Diagrama ER]] · **Projeto:** [[API de Tarefas em Laravel]]
