---
tipo: nota
importancia: media
tempo: 45 min
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Variáveis e Tipos de Dados]]"
proximo: "[[Arrays no PHP]]"
relacionados:
  - "[[Tipos Básicos do TypeScript]]"
  - "[[Escopo]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/php
nivel: escrito
revisado:
---

# PHP para Quem Sabe TypeScript

> [!abstract] Por que isso importa
> Muita vaga júnior no Brasil pede "PHP/Laravel", e muito sistema que paga salário roda em PHP: lojas, ERPs, painéis internos. Você não precisa aprender a programar de novo: já sabe variáveis, funções e tipos em TypeScript. Esta nota traduz o que você sabe pro PHP e mostra as três diferenças que mais derrubam quem vem do JavaScript.

**Ao final, você consegue:**
- rodar um script PHP no terminal e subir um servidor de teste com `php -S`;
- escrever funções tipadas com `strict_types` e ler o `TypeError` quando o tipo não bate;
- explicar por que uma variável de fora "some" dentro de uma função PHP e corrigir com parâmetro ou `use`.

## Rodando PHP

O PHP nasceu pra web, mas hoje roda igual ao Node: um interpretador de linha de comando. No Windows, o jeito mais simples de instalar é o **Laravel Herd**, que traz PHP e [[Composer]] juntos; no Linux, o pacote `php` da distribuição. Confira com `php -v` (use 8.3 ou mais novo).

```php
<?php
// ola.php: todo arquivo PHP começa com <?php.
// Arquivo só de PHP não fecha a tag (?>): evita espaço em branco acidental na resposta.

$nome = 'Ana';                      // variável sempre começa com $
echo "Olá, $nome!" . PHP_EOL;       // . concatena; PHP_EOL é a quebra de linha
```

```bash
php ola.php                 # Olá, Ana!
php -a                      # modo interativo, pra testar uma linha
php -S localhost:8000       # servidor de teste: abre index.php no navegador
```

O `php ola.php` é o seu `node ola.js`. O `php -S` é útil pra brincar, mas o Laravel tem o próprio comando pra isso.

## A sintaxe, traduzida

A maior parte é igual ao TypeScript com outra roupa. Guarde esta tabela:

| TypeScript | PHP | Observação |
|---|---|---|
| `let nome = "Ana"` | `$nome = 'Ana';` | sem `let`/`const`; `;` obrigatório |
| `` `Olá, ${nome}` `` | `"Olá, $nome"` | só aspas **duplas** interpolam |
| `"a" + "b"` | `'a' . 'b'` | `+` é só pra números |
| `obj.titulo` | `$obj->titulo` | `->` acessa propriedade e método |
| `console.log(x)` | `var_dump($x);` | mostra tipo e valor |
| `x ?? "padrão"` | `$x ?? 'padrão'` | igual, e não reclama se `$x` não existir |
| `for (const t of lista)` | `foreach ($lista as $t)` | o `foreach` é o laço do dia a dia |

```php
$tarefa = 'Estudar PHP';
echo 'Tarefa: $tarefa';    // Tarefa: $tarefa      (aspas simples: texto literal)
echo "Tarefa: $tarefa";    // Tarefa: Estudar PHP  (aspas duplas: interpola)
echo "Total: {$lista->total}"; // expressão com -> dentro da string: use chaves
```

O exemplo mostrou a regra das aspas: simples pra texto fixo, duplas quando precisa interpolar.

> [!warning] Erro comum
> Somar strings com `+`. Em PHP, `'10' + '5'` dá `15` (número) e `'a' + 'b'` lança `TypeError: Unsupported operand types: string + string`. Pra juntar texto, é sempre `.`.

## Tipos de verdade: `===` e `strict_types`

Como no JavaScript, o `==` converte antes de comparar, e o `===` compara valor **e** tipo. Use sempre `===`.

O PHP aceita tipos nos parâmetros e no retorno, parecido com o TypeScript. A diferença: o TypeScript confere na compilação e some; o PHP confere **na execução**. Só que, por padrão, ele tenta converter o valor antes de reclamar. Pra desligar isso, a primeira linha do arquivo é `declare(strict_types=1);`:

```php
<?php
declare(strict_types=1);   // sem isso, soma('5', 3) viraria 8 em silêncio

function soma(int $a, int $b): int
{
    return $a + $b;
}

echo soma(5, 3);     // 8
echo soma('5', 3);   // Fatal error: Uncaught TypeError: soma(): Argument #1 ($a)
                     // must be of type int, string given
```

O `strict_types` vale **por arquivo**, pras chamadas feitas naquele arquivo. Por isso todo projeto PHP moderno começa cada arquivo com ele: é o seu `strict: true` do `tsconfig`.

> [!info]- Aprofundamento: os tipos que você vai ver
> `int`, `float`, `string`, `bool`, `array`, `null`, `void` (função sem retorno), `mixed` (qualquer coisa, o `unknown` do PHP), `?string` (string ou null) e uniões como `int|string`. Os detalhes do PHP 8 estão em [[Recursos do PHP 8]].

## Funções e escopo: a pegadinha de quem vem do JS

No JavaScript, uma função enxerga as variáveis de fora ([[Escopo]] léxico). No PHP, **não**: dentro de uma função nomeada, só existem os parâmetros e o que foi criado ali.

```php
$prefixo = '[ ]';

function formatar(string $titulo): string
{
    return "$prefixo $titulo";   // Warning: Undefined variable $prefixo
}                                // e o resultado sai " Estudar PHP"
```

A correção é passar como parâmetro. Com funções anônimas, você pode **capturar** a variável: a `function` precisa de `use`, e a arrow function `fn` captura sozinha.

```php
$prefixo = '[ ]';

$formatar = function (string $titulo) use ($prefixo): string {
    return "$prefixo $titulo";   // agora funciona: $prefixo foi capturado com use
};

$formatarCurto = fn(string $titulo): string => "$prefixo $titulo"; // fn captura sozinha

echo $formatar('Estudar PHP');   // [ ] Estudar PHP
```

Repare que o PHP não para no `Undefined variable`: ele avisa (Warning), usa `null` e segue. Por isso, leia os warnings: um bug assim passa despercebido fácil.

> [!warning] Erro comum
> Achar que o `use` acompanha mudanças. Ele copia o valor **no momento em que a função é criada**. Se `$prefixo` mudar depois, a função continua com o valor antigo. O mesmo vale pro `fn`.

## Resumo

- PHP se traduz quase linha a linha do TypeScript: `$variável`, `.` concatena, `->` acessa, `foreach` percorre.
- Comece todo arquivo com `declare(strict_types=1);` e compare com `===`: é o que deixa o PHP previsível.
- Função nomeada **não** enxerga variáveis de fora; passe por parâmetro ou capture com `use` (o `fn` captura sozinho).
- Só aspas duplas interpolam; pra expressão com `->` dentro da string, use `{}`.
- Warning não para o script: leia todos.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/php-base`, fora do repositório de estudos (a pasta `php-base` vira um projeto Composer, com pacotes próprios, na nota [[Composer]]).

**Desafio (25 min).** Em `~/lab/php-base`, crie `tarefa.php`: ele recebe pelo terminal um título e uma prioridade opcional e imprime a tarefa formatada. Use `strict_types`, uma função `formatarTarefa(string $titulo, bool $feita, string $prioridade = 'media'): string` e leia os argumentos em `$argv` (o `process.argv` do PHP: `$argv[1]` é o primeiro argumento). Sem título, mostre como usar e saia com código 1.

> [!todo] Pronto quando
> - `php tarefa.php "Estudar PHP" alta` imprime `[ ] Estudar PHP (alta)`;
> - `php tarefa.php "Estudar PHP"` imprime `[ ] Estudar PHP (media)`;
> - `php tarefa.php` imprime `Uso: php tarefa.php "<título>" [prioridade]` e `echo $?` (no Bash) mostra `1`.

> [!tip]- Dica
> `$argv[2] ?? 'media'` resolve a prioridade opcional sem warning. Pra sair com código 1, `exit(1);`.

> [!success]- Solução
> ```php
> <?php
> declare(strict_types=1);
>
> function formatarTarefa(string $titulo, bool $feita, string $prioridade = 'media'): string
> {
>     $caixa = $feita ? '[x]' : '[ ]';      // ternário igual ao do TS
>     return "$caixa $titulo ($prioridade)";
> }
>
> $titulo = $argv[1] ?? null;               // ?? não reclama se o índice não existir
> if ($titulo === null || trim($titulo) === '') {
>     echo 'Uso: php tarefa.php "<título>" [prioridade]' . PHP_EOL;
>     exit(1);
> }
>
> echo formatarTarefa($titulo, false, $argv[2] ?? 'media') . PHP_EOL;
> ```
> O `$argv` existe aqui porque o código está fora de função; dentro de uma, ele não existiria (a pegadinha do escopo). O erro mais comum é escrever `$argv[2]` sem o `??` e ganhar um `Warning: Undefined array key 2`.

## Me teste

> [!question]- O que o `declare(strict_types=1);` muda?
> Faz o PHP recusar valores do tipo errado nas chamadas de função feitas naquele arquivo, lançando `TypeError`. Sem ele, o PHP tenta converter (a string `'5'` vira o int `5`) e o erro passa em silêncio.

> [!question]- Uma função nomeada usa `$taxa`, definida fora dela, e o resultado sai errado. Por quê, e como corrigir?
> Funções nomeadas no PHP não enxergam variáveis de fora: `$taxa` lá dentro não existe, gera um Warning e vale `null`. Corrija passando `$taxa` como parâmetro (ou, numa função anônima, com `use ($taxa)` ou `fn`).

> [!question]- Qual a diferença entre `'Olá, $nome'` e `"Olá, $nome"`?
> Aspas simples são texto literal e imprimem `$nome` como está. Aspas duplas interpolam e imprimem o valor da variável.

> [!question]+ Qual linha junta duas strings em PHP?
> - a) `$texto = $a + $b;`
> - b) `$texto = $a . $b;`
> - c) `$texto = $a & $b;`
> - d) `$texto = concat($a, $b);`
>
> > [!check]- Resposta
> > **b)** O operador de concatenação é o ponto. A a) é o reflexo de quem vem do JavaScript: em PHP, `+` é só soma numérica e com texto lança `TypeError`.

> [!question]+ Este código roda sem `strict_types`: `function dobro(int $n): int { return $n * 2; } echo dobro('4');`. O que acontece?
> - a) Imprime `8`, porque o PHP converte a string `'4'` pra int
> - b) Lança `TypeError`
> - c) Imprime `44`
> - d) Não roda: erro de sintaxe
>
> > [!check]- Resposta
> > **a)** Sem `strict_types`, o PHP converte valores escalares compatíveis antes de chamar. A b) é o que aconteceria **com** `declare(strict_types=1);` no arquivo da chamada.

## Consulta rápida

- [PHP Manual: Language Reference](https://www.php.net/manual/en/langref.php): a referência oficial da sintaxe, com exemplos em cada página.
- [PHP Manual: Type declarations](https://www.php.net/manual/en/language.types.declarations.php): todos os tipos aceitos e como o `strict_types` funciona.

## Conexões

**Antes:** [[Funções]], [[Variáveis e Tipos de Dados]] · **Depois:** [[Arrays no PHP]] · **Relacionados:** [[Tipos Básicos do TypeScript]], [[Escopo]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
