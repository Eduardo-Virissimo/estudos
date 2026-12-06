---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Arrays no PHP]]"
proximo: "[[Orientação a Objetos no PHP]]"
relacionados:
  - "[[Union Types e Narrowing]]"
  - "[[Classes no TypeScript]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/php
nivel: escrito
revisado:
---

# Recursos do PHP 8

> [!abstract] Por que isso importa
> Se o seu PHP vem da faculdade ou de tutorial antigo, você vai abrir um projeto Laravel e estranhar: construtor sem corpo, `enum`, `match`, `readonly`, argumento com nome. Esse é o PHP 8, e é ele que as vagas usam. Ele também deixa o código bem mais parecido com o TypeScript que você já escreve: tipos de verdade, valores que não mudam e erros que aparecem cedo.

**Ao final, você consegue:**
- escrever uma classe de dados com promoção no construtor e propriedades `readonly`;
- trocar constantes soltas por um `enum` com valor e converter texto em enum com `from` e `tryFrom`;
- usar `match`, argumentos nomeados e `?->` no lugar de `switch`, parâmetros posicionais confusos e `if` aninhado.

## Construtor enxuto e `readonly`

Antes do PHP 8, uma classe com três campos tinha três declarações, três parâmetros e três atribuições. A **promoção no construtor** faz tudo numa linha por campo, como o `constructor(public titulo: string)` do TypeScript. E `readonly` impede que o valor mude depois de criado.

```php
<?php
declare(strict_types=1);

final class Tarefa
{
    public function __construct(
        public readonly string $titulo,          // declara, recebe e atribui
        public readonly Prioridade $prioridade,  // tipo é um enum (próxima seção)
        public bool $feita = false,              // sem readonly: pode mudar
    ) {}                                         // corpo vazio: nada a fazer
}

$t = new Tarefa('Estudar PHP 8', Prioridade::Alta);
$t->feita = true;                // ok
$t->titulo = 'Outro';            // Error: Cannot modify readonly property Tarefa::$titulo
```

O exemplo mostrou o padrão que você vai ver em todo projeto moderno: dados entram pelo construtor e o que não deve mudar fica `readonly`. A vírgula depois do último parâmetro é permitida e facilita o diff no Git.

> [!info]- Aprofundamento: os tipos do PHP 8
> `?string` aceita string ou `null`. `int|string` é uma união, como no TS. `mixed` aceita qualquer coisa. `static` como retorno significa "a própria classe de quem chamou" (comum em métodos encadeáveis). O PHP confere tudo isso na execução, diferente do TypeScript, que confere só na compilação.

## Enums: o fim das strings mágicas

Prioridade como string solta (`'alta'`, `'media'`) aceita qualquer coisa, inclusive `'Alta'` e `'urgente'`. Um **enum** fecha o conjunto. Com `: string`, cada caso tem um valor que vai pro banco e pro JSON:

```php
enum Prioridade: string
{
    case Alta = 'alta';
    case Media = 'media';
    case Baixa = 'baixa';

    // enum pode ter métodos
    public function peso(): int
    {
        return match ($this) {
            self::Alta => 0,
            self::Media => 1,
            self::Baixa => 2,
        };
    }
}

$p = Prioridade::from('alta');      // Prioridade::Alta
echo $p->value;                     // alta   (o valor)
echo $p->name;                      // Alta   (o nome do caso)
Prioridade::from('urgente');        // lança ValueError
Prioridade::tryFrom('urgente');     // null: você decide o que fazer
Prioridade::cases();                // [Prioridade::Alta, Prioridade::Media, Prioridade::Baixa]
```

Use `from` quando um valor inválido é bug (deve quebrar) e `tryFrom` quando o valor vem de fora, como da linha de comando, e você quer responder com uma mensagem. No Laravel, o model converte a coluna do banco direto pro enum, e a validação aceita só os valores dele.

> [!warning] Erro comum
> Comparar o enum com string: `$p === 'alta'` é sempre `false`, porque `$p` é um objeto do enum. Compare caso com caso (`$p === Prioridade::Alta`) ou valor com valor (`$p->value === 'alta'`).

## `match`: o `switch` que devolve valor

O `match` é uma expressão: devolve um valor, compara com `===` (estrito), não precisa de `break` e **reclama** se nenhum caso bater.

```php
$status = 404;

$mensagem = match ($status) {
    200, 201 => 'ok',                 // vários valores no mesmo braço
    404 => 'não encontrado',
    500 => 'erro no servidor',
    default => 'outro status',        // sem default e sem caso: UnhandledMatchError
};

// match(true): uma cadeia de if/elseif mais legível
$faixa = match (true) {
    $status >= 500 => 'servidor',
    $status >= 400 => 'cliente',
    default => 'sucesso',
};
```

O `switch` compara com `==` e cai pro próximo caso se você esquecer o `break`. O `match` não tem nenhum dos dois problemas: no código novo, prefira ele.

## Argumentos nomeados e `?->`

**Argumentos nomeados** passam o valor pelo nome do parâmetro. Isso deixa claro o que é cada `true` e deixa pular parâmetros opcionais:

```php
// Ilegível: o que é esse true?
$t = new Tarefa('Deploy', Prioridade::Alta, true);

// Claro, e na ordem que você quiser
$t = new Tarefa(titulo: 'Deploy', prioridade: Prioridade::Alta, feita: true);

// Com funções do PHP também: pula os parâmetros do meio
$dados = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
```

O **nullsafe** `?->` é o `?.` do JavaScript: se o lado esquerdo for `null`, a expressão inteira vira `null` em vez de quebrar.

```php
$cidade = $usuario?->endereco?->cidade ?? 'não informada';
```

> [!warning] Erro comum
> Renomear um parâmetro achando que não quebra nada. Com argumentos nomeados, o nome do parâmetro faz parte do contrato: quem chama `new Tarefa(titulo: ...)` quebra se você renomear `$titulo` pra `$nome`.

## Resumo

- Promoção no construtor + `readonly` é o jeito moderno de escrever classes de dados.
- `enum` com `: string` fecha um conjunto de valores; `from` quebra com valor inválido, `tryFrom` devolve `null`.
- `match` devolve valor, compara com `===` e lança erro se nenhum caso bater: prefira ao `switch`.
- Argumentos nomeados deixam a chamada legível e pulam opcionais; `?->` é o `?.` do JS.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/php-base`, fora do repositório de estudos (a pasta `php-base` vira um projeto Composer, com pacotes próprios, na nota [[Composer]]).

**Desafio (30 min).** Em `~/lab/php-base`, reescreva o `tarefa.php` da nota [[PHP para Quem Sabe TypeScript]] como `tarefa8.php`: crie o enum `Prioridade` (com o método `peso()`), a classe `Tarefa` com promoção e `readonly`, e um método `formatar(): string` na classe. A prioridade vem do terminal; se for inválida, mostre uma mensagem com as opções e saia com código 1.

> [!todo] Pronto quando
> - `php tarefa8.php "Estudar enums" alta` imprime `[ ] Estudar enums (alta)`;
> - `php tarefa8.php "Estudar enums" urgente` imprime `Prioridade inválida: urgente. Use: alta, media, baixa` e sai com código 1;
> - nenhuma comparação com as strings `'alta'`, `'media'` ou `'baixa'` fora do enum.

> [!tip]- Dica
> `Prioridade::tryFrom($argv[2] ?? 'media')` resolve o valor padrão e o inválido de uma vez. Pra listar as opções: `array_column(Prioridade::cases(), 'value')`.

> [!success]- Solução
> ```php
> <?php
> declare(strict_types=1);
>
> enum Prioridade: string
> {
>     case Alta = 'alta';
>     case Media = 'media';
>     case Baixa = 'baixa';
>
>     public function peso(): int
>     {
>         return match ($this) {
>             self::Alta => 0,
>             self::Media => 1,
>             self::Baixa => 2,
>         };
>     }
> }
>
> final class Tarefa
> {
>     public function __construct(
>         public readonly string $titulo,
>         public readonly Prioridade $prioridade = Prioridade::Media,
>         public bool $feita = false,
>     ) {}
>
>     public function formatar(): string
>     {
>         $caixa = $this->feita ? '[x]' : '[ ]';
>         return "$caixa {$this->titulo} ({$this->prioridade->value})";
>     }
> }
>
> $prioridade = Prioridade::tryFrom($argv[2] ?? 'media');
> if ($prioridade === null) {
>     $opcoes = implode(', ', array_column(Prioridade::cases(), 'value'));
>     echo "Prioridade inválida: {$argv[2]}. Use: $opcoes" . PHP_EOL;
>     exit(1);
> }
>
> $tarefa = new Tarefa(titulo: $argv[1] ?? 'Sem título', prioridade: $prioridade);
> echo $tarefa->formatar() . PHP_EOL;
> ```
> A lista de opções sai do próprio enum: se você criar `case Urgente`, a mensagem se atualiza sozinha. O erro mais comum é usar `from` aqui, que lança `ValueError` em vez de deixar você mostrar a mensagem.

## Me teste

> [!question]- Quando usar `Prioridade::from()` e quando usar `Prioridade::tryFrom()`?
> `from` quando um valor inválido é um bug que deve quebrar (lança `ValueError`). `tryFrom` quando o valor vem de fora (usuário, terminal, arquivo) e você quer tratar o inválido, porque ele devolve `null`.

> [!question]- Cite duas vantagens do `match` sobre o `switch`.
> O `match` devolve um valor, compara com `===` (sem conversão surpresa), não precisa de `break` e lança `UnhandledMatchError` se nenhum caso bater, em vez de seguir em silêncio.

> [!question]- O que a promoção no construtor faz em `public function __construct(public readonly string $titulo) {}`?
> Declara a propriedade `$titulo`, recebe o parâmetro e atribui, tudo numa linha. O `readonly` impede que o valor seja alterado depois que o objeto foi criado.

> [!question]+ Com `$p = Prioridade::Alta;` (enum com `case Alta = 'alta'`), qual comparação dá `true`?
> - a) `$p === 'alta'`
> - b) `$p == 'alta'`
> - c) `$p->name === 'alta'`
> - d) `$p->value === 'alta'`
>
> > [!check]- Resposta
> > **d)** `->value` é o valor do caso (`'alta'`). A a) e a b) comparam um objeto de enum com uma string e dão `false`. A c) também falha: `->name` é o nome do caso, `'Alta'`, com maiúscula.

## Consulta rápida

- [PHP Manual: Enumerations](https://www.php.net/manual/en/language.enumerations.php): enums com e sem valor, métodos, interfaces e constantes.
- [PHP Manual: match](https://www.php.net/manual/en/control-structures.match.php): a expressão `match` e as diferenças pro `switch`.

## Conexões

**Antes:** [[Arrays no PHP]] · **Depois:** [[Orientação a Objetos no PHP]] · **Relacionados:** [[Union Types e Narrowing]], [[Classes no TypeScript]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
