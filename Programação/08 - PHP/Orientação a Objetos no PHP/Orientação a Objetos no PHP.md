---
tipo: nota
importancia: media
tempo: 55 min
revisao: 15 min
pre-requisitos:
  - "[[Recursos do PHP 8]]"
  - "[[Classes no TypeScript]]"
proximo: "[[Composer]]"
relacionados:
  - "[[Interfaces e Classes Abstratas]]"
  - "[[Classes no TypeScript]]"
  - "[[Exceções e try-catch]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/php
nivel: escrito
revisado:
---

# Orientação a Objetos no PHP

> [!abstract] Por que isso importa
> Abra qualquer arquivo de um projeto Laravel e a primeira linha depois do `<?php` é um `namespace`, seguida de uma pilha de `use`. Dentro da classe, mais `use` (que agora significa outra coisa), `::class`, `self::` e exceções customizadas. Os conceitos de [[Classes no TypeScript|Classes]] e [[Interfaces e Classes Abstratas|Interfaces]] você já tem; esta nota é o vocabulário do PHP pra eles, pra você ler um model ou controller sem travar.

**Ao final, você consegue:**
- organizar classes em namespaces e importar com `use`, sem o erro "Class not found";
- usar interfaces pra depender de um contrato e traits pra reaproveitar código entre classes;
- criar uma exceção do seu domínio, lançar e tratar com `try/catch`.

## Namespaces: o endereço da classe

Um projeto tem centenas de classes, e duas bibliotecas podem ter uma classe `Request`. O **namespace** é o "sobrenome" da classe, e por convenção segue as pastas: a classe `Task` em `app/Models/Task.php` mora no namespace `App\Models`.

```php
<?php
declare(strict_types=1);

namespace App\Services;              // esta classe se chama App\Services\TaskService

use App\Models\Task;                 // importa: daqui pra baixo, "Task" = App\Models\Task
use DateTimeImmutable;               // classe nativa do PHP também precisa de use (ou de \)

final class TaskService
{
    public function concluir(Task $task): void
    {
        $task->completed_at = new DateTimeImmutable();
    }
}
```

O `use` de cima é o `import` do TypeScript. Uma classe por arquivo, com o nome do arquivo igual ao da classe: é isso que deixa o [[Composer]] carregar tudo sozinho.

> [!warning] Erro comum
> Esquecer o `use` de uma classe nativa dentro de um namespace. `new DateTimeImmutable()` sem o `use` faz o PHP procurar `App\Services\DateTimeImmutable` e quebrar com `Class "App\Services\DateTimeImmutable" not found`. Corrija com `use DateTimeImmutable;` no topo ou escrevendo `new \DateTimeImmutable()` (a barra inicial diz "do namespace global").

## Visibilidade, `static` e `::class`

`public`, `protected` e `private` funcionam como no TypeScript, mas no PHP são **conferidos na execução**: acessar uma propriedade `private` de fora lança `Error`. Dentro da classe, você usa `$this->` pro objeto e `self::` pro que é da classe (constantes e métodos `static`).

```php
final class Prioridades
{
    public const PADRAO = 'media';                 // constante da classe

    public static function todas(): array          // static: chama sem objeto
    {
        return ['alta', self::PADRAO, 'baixa'];    // self:: acessa a constante
    }
}

echo Prioridades::PADRAO;          // media     (:: pra o que é da classe)
echo Prioridades::todas()[0];      // alta
echo Prioridades::class;           // Prioridades (o nome completo, com namespace, como string)
```

O `::class` aparece o tempo todo no Laravel: `TaskController::class` numa rota é só o nome completo da classe, como texto, com a vantagem de o editor avisar se você digitar errado.

## Interfaces e traits

Uma **interface** é um contrato: quem a implementa precisa ter aqueles métodos. Você depende do contrato, não da implementação, e pode trocar uma por outra (em memória nos testes, banco em produção):

```php
interface TaskRepository
{
    public function add(Task $task): void;
    /** @return Task[] */
    public function all(): array;
}

final class InMemoryTaskRepository implements TaskRepository
{
    private array $tasks = [];

    public function add(Task $task): void { $this->tasks[] = $task; }
    public function all(): array { return $this->tasks; }
}
```

Um **trait** é diferente: é um pedaço de código colado dentro da classe, pra reaproveitar métodos entre classes que não têm nada a ver uma com a outra. O PHP só tem herança simples (`extends` de uma classe), e o trait resolve o "quero esse comportamento em várias classes". No Laravel, você vai ver isso em todo model:

```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;   // use FORA da classe: import
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;    // use DENTRO da classe: cola o trait (ganha o método factory())
}
```

> [!warning] Erro comum
> Confundir os dois `use`. Fora da classe, `use` importa um nome (como o `import`). Dentro da classe, `use` aplica um trait. As duas linhas `use ...HasFactory` do exemplo são necessárias: a primeira importa o nome, a segunda cola o código.

> [!info]- Aprofundamento: interface no construtor e o container do Laravel
> Quando um controller pede `TaskRepository $repo` no construtor, o Laravel tenta criar o objeto sozinho (injeção de dependência pelo *service container*). Pra interface, você diz qual classe usar uma vez, num service provider: `$this->app->bind(TaskRepository::class, EloquentTaskRepository::class);`. Pra classe concreta, nem isso: ele descobre sozinho.

## Exceções do seu domínio

Exceções funcionam como no TypeScript: `throw`, `try`, `catch`, `finally`. A diferença é que no PHP você **captura por tipo**, então vale criar exceções com nome do problema:

```php
final class DuplicateTaskException extends RuntimeException
{
    public static function withTitle(string $title): self   // "construtor com nome"
    {
        return new self("Já existe uma tarefa chamada \"$title\".");
    }
}

try {
    $service->add('Estudar PHP');
} catch (DuplicateTaskException $e) {        // pega só esse tipo
    echo $e->getMessage();
} catch (InvalidArgumentException | DomainException $e) {   // vários tipos num catch
    echo 'Dados inválidos: ' . $e->getMessage();
} finally {
    echo 'fim';                              // roda sempre
}
```

Herde de `RuntimeException` (erro que só aparece na execução) ou `DomainException` (regra de negócio violada) em vez de `Exception` puro: quem captura sabe mais sobre o problema. No Laravel, exceção não capturada vira resposta HTTP automaticamente (500, ou 404 no caso do `findOrFail`), assunto de [[Rotas e Controllers no Laravel]].

## Resumo

- `namespace` é o endereço da classe e segue as pastas; `use` fora da classe importa, e classe nativa dentro de namespace precisa de `use` ou `\`.
- `->` é do objeto, `::` é da classe; `::class` dá o nome completo como string.
- Interface é contrato (dependa dela); trait é código colado na classe com `use` **dentro** dela.
- Crie exceções com nome do problema (`extends RuntimeException`) e capture por tipo.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/php-base`, fora do repositório de estudos (a pasta `php-base` vira um projeto Composer, com pacotes próprios, na nota [[Composer]]).

**Desafio (35 min).** Em `~/lab/php-base/oo.php`, crie a interface `TaskRepository` (com `add` e `all`), a implementação `InMemoryTaskRepository` e a exceção `DuplicateTaskException`. O `add` lança a exceção se já existir uma tarefa com o mesmo título, ignorando maiúsculas. No fim do script, adicione "Estudar PHP", "Revisar Git" e "estudar php", capture a exceção e imprima a mensagem e o total.

> [!todo] Pronto quando
> - `php oo.php` imprime `Já existe uma tarefa chamada "estudar php".` e depois `Total: 2`;
> - o script não termina com `Fatal error`;
> - a variável do repositório é tipada pela interface (`TaskRepository $repo` numa função, por exemplo), não pela classe.

> [!tip]- Dica
> Use as tarefas como strings pra focar na OO. Pra comparar ignorando maiúsculas, `mb_strtolower` nos dois lados (o `mb_` respeita acentos).

> [!success]- Solução
> ```php
> <?php
> declare(strict_types=1);
>
> interface TaskRepository
> {
>     public function add(string $title): void;
>     /** @return string[] */
>     public function all(): array;
> }
>
> final class DuplicateTaskException extends RuntimeException
> {
>     public static function withTitle(string $title): self
>     {
>         return new self("Já existe uma tarefa chamada \"$title\".");
>     }
> }
>
> final class InMemoryTaskRepository implements TaskRepository
> {
>     /** @var string[] */
>     private array $titles = [];
>
>     public function add(string $title): void
>     {
>         foreach ($this->titles as $existing) {
>             if (mb_strtolower($existing) === mb_strtolower($title)) {
>                 throw DuplicateTaskException::withTitle($title);
>             }
>         }
>         $this->titles[] = $title;
>     }
>
>     public function all(): array
>     {
>         return $this->titles;
>     }
> }
>
> function seed(TaskRepository $repo): void   // depende do contrato
> {
>     try {
>         foreach (['Estudar PHP', 'Revisar Git', 'estudar php'] as $t) {
>             $repo->add($t);
>         }
>     } catch (DuplicateTaskException $e) {
>         echo $e->getMessage() . PHP_EOL;
>     }
> }
>
> $repo = new InMemoryTaskRepository();
> seed($repo);
> echo 'Total: ' . count($repo->all()) . PHP_EOL;
> ```
> O `$repo` é o mesmo objeto dentro e fora da função (objetos não são copiados como arrays). O erro mais comum é comparar com `strtolower`, que não baixa acentos em UTF-8 de forma confiável.

## Me teste

> [!question]- Dentro do namespace `App\Services`, `new DateTimeImmutable()` quebra com "Class not found". Por quê, e como corrigir?
> Sem `use`, o PHP procura a classe no namespace atual (`App\Services\DateTimeImmutable`). Corrija com `use DateTimeImmutable;` no topo ou com `new \DateTimeImmutable()`.

> [!question]- Qual a diferença entre interface e trait?
> Interface é um contrato: diz quais métodos a classe precisa ter, sem código. Trait é código pronto colado dentro da classe com `use`, pra reaproveitar métodos entre classes sem herança.

> [!question]- Por que criar `DuplicateTaskException` em vez de lançar `Exception` com uma mensagem?
> Porque o `catch` funciona por tipo: com uma exceção própria, quem chama pode tratar só esse problema e deixar os outros subirem. A mensagem sozinha não dá pra capturar de forma confiável.

> [!question]+ Num model do Laravel, o que faz o `use HasFactory;` escrito **dentro** da classe?
> - a) Importa o nome `HasFactory` pra usar no arquivo
> - b) Faz a classe herdar de `HasFactory`
> - c) Cola na classe os métodos do trait `HasFactory`
> - d) Implementa a interface `HasFactory`
>
> > [!check]- Resposta
> > **c)** `use` dentro da classe aplica um trait. A a) é o que o `use` faz **fora** da classe, e por isso o arquivo tem as duas linhas. A b) não existe: herança é com `extends`.

## Consulta rápida

- [PHP Manual: Classes and Objects](https://www.php.net/manual/en/language.oop5.php): visibilidade, interfaces, traits, `static` e tudo de OO.
- [PHP Manual: Namespaces](https://www.php.net/manual/en/language.namespaces.php): como o PHP resolve nomes e quando a barra inicial é necessária.

## Conexões

**Antes:** [[Recursos do PHP 8]], [[Classes no TypeScript|Classes]] · **Depois:** [[Composer]] · **Relacionados:** [[Interfaces e Classes Abstratas|Interfaces]], [[Classes no TypeScript]], [[Exceções e try-catch|Exceptions]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
