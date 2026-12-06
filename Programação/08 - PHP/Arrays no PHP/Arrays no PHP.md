---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[PHP para Quem Sabe TypeScript]]"
proximo: "[[Recursos do PHP 8]]"
relacionados:
  - "[[Objetos e Arrays no JavaScript]]"
  - "[[Hash Table]]"
  - "[[JSON]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/php
nivel: escrito
revisado:
---

# Arrays no PHP

> [!abstract] Por que isso importa
> Em PHP, quase todo dado passa por um array: a linha que vem do banco, o corpo da requisição, a configuração, a resposta em JSON. Quem vem do JavaScript tropeça em três coisas: o array é lista **e** objeto ao mesmo tempo, ele é **copiado** quando você passa pra uma função, e as funções `array_*` têm a ordem dos parâmetros trocada. Saber isso evita o bug clássico de API PHP: a lista que vira objeto no JSON.

**Ao final, você consegue:**
- montar e percorrer listas e arrays associativos com `foreach`, sem warning de chave inexistente;
- filtrar, transformar e ordenar com `array_filter`, `array_map` e `usort`;
- explicar por que `json_encode` às vezes devolve `{"1":...}` em vez de `[...]` e corrigir com `array_values`.

## Um tipo só pra lista e dicionário

No JavaScript você tem array (`[]`) e objeto (`{}`). No PHP, os dois são o **mesmo tipo**: um array é sempre um mapa ordenado de chave pra valor (por dentro, uma [[Hash Table]]). Se você não dá a chave, o PHP numera: 0, 1, 2...

```php
$tags = ['php', 'laravel'];                 // lista: chaves 0 e 1
$tags[] = 'api';                            // [] no fim = push: ganha a chave 2

$tarefa = [                                 // array associativo: o "objeto" do PHP
    'titulo' => 'Estudar arrays',
    'prioridade' => 'alta',
    'feita' => false,
];

echo count($tags);                          // 3
echo $tarefa['titulo'];                     // Estudar arrays

foreach ($tarefa as $campo => $valor) {     // chave => valor, como Object.entries
    echo "$campo: " . var_export($valor, true) . PHP_EOL;
}
```

Uma lista de arrays associativos é o formato que você mais vai ver: é como uma tabela do banco chega quando não há model no meio.

> [!warning] Erro comum
> Ler uma chave que não existe: `$tarefa['prazo']` gera `Warning: Undefined array key "prazo"` e vale `null`. Use `$tarefa['prazo'] ?? null` quando a chave é opcional, ou `array_key_exists('prazo', $tarefa)` pra saber se ela existe (o `isset` responde `false` também quando a chave existe com valor `null`).

## Arrays são copiados, não compartilhados

No JavaScript, passar um array pra uma função passa uma **referência**: a função mexe no mesmo array. No PHP, arrays são **valores**: atribuir ou passar pra uma função cria uma cópia (o PHP só copia de fato se alguém alterar, então não é lento).

```php
function concluir(array $tarefa): array
{
    $tarefa['feita'] = true;   // mexe na CÓPIA local
    return $tarefa;            // por isso, devolva
}

$t = ['titulo' => 'Estudar', 'feita' => false];
concluir($t);
var_dump($t['feita']);         // false: o original não mudou
$t = concluir($t);             // agora sim
```

O exemplo mostrou a regra: função que altera array **devolve** o array novo. Objetos (de [[Orientação a Objetos no PHP]]) funcionam como no JS: a função recebe o mesmo objeto.

> [!info]- Aprofundamento: `foreach` com `&`
> `foreach ($tarefas as &$t) { $t['feita'] = true; }` altera o array original, porque `&` cria uma referência. Depois do laço, `$t` continua apontando pro último item; reusar o nome `$t` em outro `foreach` sobrescreve esse item. Se usar `&`, chame `unset($t);` logo depois do laço. Na dúvida, prefira `array_map` e devolva um array novo.

## Filtrar, transformar e ordenar

As funções se parecem com as do JavaScript, mas são funções soltas, não métodos, e a **ordem dos parâmetros não é a mesma** entre elas:

```php
$tarefas = [
    ['titulo' => 'Revisar Git', 'prioridade' => 'baixa', 'feita' => false],
    ['titulo' => 'Instalar PHP', 'prioridade' => 'alta', 'feita' => true],
    ['titulo' => 'Estudar arrays', 'prioridade' => 'alta', 'feita' => false],
];

// array_filter(ARRAY, função): mantém onde a função devolve true
$pendentes = array_filter($tarefas, fn(array $t) => !$t['feita']);

// array_map(FUNÇÃO, array): ordem invertida em relação ao filter!
$titulos = array_map(fn(array $t) => $t['titulo'], $pendentes);

// array_column: pega um campo de cada linha (atalho pro map acima)
$titulos = array_column($pendentes, 'titulo');

// usort ordena NO PRÓPRIO array e devolve true, não o array ordenado
$ordem = ['alta' => 0, 'media' => 1, 'baixa' => 2];
usort($tarefas, fn($a, $b) => $ordem[$a['prioridade']] <=> $ordem[$b['prioridade']]);
```

O `<=>` (a "nave espacial") devolve -1, 0 ou 1, exatamente o que o comparador do `usort` espera, como o `a - b` do `sort` no JS. Outras do dia a dia: `in_array($x, $lista, true)` (o `true` liga a comparação estrita), `implode(', ', $lista)` (o `join`) e `explode(',', $texto)` (o `split`).

> [!warning] Erro comum
> Escrever `$ordenado = usort($lista, ...)`. O `$ordenado` vale `true`, e quem foi ordenado é o `$lista`. O mesmo vale pra `sort`, `asort` e `ksort`: todas alteram o array que recebem.

## A lista que vira objeto no JSON

O `array_filter` **preserva as chaves**. Filtrar `[0 => A, 1 => B, 2 => C]` tirando o B devolve `[0 => A, 2 => C]`. Pro PHP, tudo bem. Mas o `json_encode` só gera uma lista JSON quando as chaves são 0, 1, 2... em sequência. Com buraco, vira objeto:

```php
$pendentes = array_filter($tarefas, fn($t) => !$t['feita']);
echo json_encode(array_column($pendentes, 'titulo'));  // array_column reindexa: ["Revisar Git","Estudar arrays"]

$nomes = array_filter(['Ana', 'Bia', 'Caio'], fn($n) => $n !== 'Bia');
echo json_encode($nomes);                 // {"0":"Ana","2":"Caio"}   o front quebra no .map
echo json_encode(array_values($nomes));   // ["Ana","Caio"]           array_values renumera
```

Esse é um bug real de API PHP: o front espera um array, recebe um objeto e o `.map is not a function` estoura lá no navegador. Depois de filtrar uma lista que vai virar JSON, passe por `array_values`.

Pra ler JSON, use `json_decode($texto, true)`: o `true` devolve arrays associativos. Sem ele, você recebe objetos `stdClass` e acessa com `->`.

> [!info]- Aprofundamento: desestruturação, spread e Collections
> `[$a, $b] = [1, 2];` e `['titulo' => $t] = $tarefa;` desestruturam como no JS. `[...$a, ...$b]` junta arrays (com chaves de texto, desde o PHP 8.1). No Laravel, você raramente chama `array_*` direto: as **Collections** encadeiam tudo como métodos, no estilo do JavaScript, e reindexam quando você pede: `collect($tarefas)->where('feita', false)->pluck('titulo')->values()`.

## Resumo

- Array do PHP é lista e dicionário ao mesmo tempo; sem chave, o PHP numera a partir de 0.
- Arrays são copiados ao passar pra função: quem altera, devolve.
- `array_filter(array, fn)` e `array_map(fn, array)` têm a ordem trocada; `usort` ordena no lugar e devolve `true`.
- `array_filter` preserva as chaves: antes de `json_encode`, use `array_values` ou a lista vira objeto.
- Chave opcional se lê com `??`.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/php-base`, fora do repositório de estudos (a pasta `php-base` vira um projeto Composer, com pacotes próprios, na nota [[Composer]]).

**Desafio (30 min).** Em `~/lab/php-base`, crie um `tarefas.json` com este conteúdo e um `listar.php` que imprime as tarefas pendentes, da prioridade mais alta pra mais baixa. Com `--json`, em vez do texto, ele imprime só os títulos como lista JSON.

```json
[
  {"titulo": "Revisar Git", "prioridade": "baixa", "feita": false},
  {"titulo": "Estudar arrays", "prioridade": "alta", "feita": false},
  {"titulo": "Instalar PHP", "prioridade": "alta", "feita": true},
  {"titulo": "Ler sobre Composer", "prioridade": "media", "feita": false}
]
```

> [!todo] Pronto quando
> - `php listar.php` imprime, nesta ordem: `[ ] Estudar arrays (alta)`, `[ ] Ler sobre Composer (media)`, `[ ] Revisar Git (baixa)`;
> - `php listar.php --json` imprime `["Estudar arrays","Ler sobre Composer","Revisar Git"]`, com colchetes, não chaves;
> - o arquivo começa com `declare(strict_types=1);` e não aparece nenhum warning.

> [!tip]- Dica
> Leia com `file_get_contents` e `json_decode(..., true)`. Pra saber se veio `--json`: `in_array('--json', $argv, true)`.

> [!success]- Solução
> ```php
> <?php
> declare(strict_types=1);
>
> // flags: JSON_THROW_ON_ERROR lança exceção se o JSON estiver quebrado, em vez de devolver null
> $tarefas = json_decode(file_get_contents(__DIR__ . '/tarefas.json'), true, flags: JSON_THROW_ON_ERROR);
>
> $pendentes = array_filter($tarefas, fn(array $t) => !$t['feita']);
>
> $ordem = ['alta' => 0, 'media' => 1, 'baixa' => 2];
> usort($pendentes, fn($a, $b) => $ordem[$a['prioridade']] <=> $ordem[$b['prioridade']]);
> // usort já renumera as chaves; se você não ordenasse, precisaria de array_values aqui
>
> if (in_array('--json', $argv, true)) {
>     echo json_encode(array_column($pendentes, 'titulo')) . PHP_EOL;
>     exit(0);
> }
>
> foreach ($pendentes as $t) {
>     echo "[ ] {$t['titulo']} ({$t['prioridade']})" . PHP_EOL;
> }
> ```
> O `fn` do `usort` enxerga `$ordem` porque arrow functions capturam sozinhas. O erro mais comum é `$pendentes = usort(...)`, que deixa `$pendentes` valendo `true`.

## Me teste

> [!question]- Por que uma função que recebe um array e altera um item não muda o array de quem chamou?
> Porque arrays no PHP são passados por valor: a função trabalha numa cópia. Pra o chamador ver a mudança, a função devolve o array e quem chamou atribui de volta (`$t = concluir($t);`).

> [!question]- Qual a diferença de ordem dos parâmetros entre `array_filter` e `array_map`?
> `array_filter` recebe primeiro o array e depois a função; `array_map` recebe primeiro a função e depois o array.

> [!question]- Como ler uma chave que pode não existir sem gerar warning?
> Com o operador `??`: `$tarefa['prazo'] ?? null`. Ele devolve o valor da direita se a chave não existir ou for `null`, sem warning.

> [!question]+ `json_encode(array_filter([10, 20, 30], fn($n) => $n > 10))` devolve o quê?
> - a) `[20,30]`
> - b) `{"1":20,"2":30}`
> - c) `[null,20,30]`
> - d) `{"20":true,"30":true}`
>
> > [!check]- Resposta
> > **b)** O `array_filter` preserva as chaves 1 e 2; como elas não começam em 0, o `json_encode` gera um objeto. A a) é o que você esperaria vindo do JS, e só sai assim com `array_values` antes.

> [!question]+ Depois de `$r = usort($lista, fn($a, $b) => $a <=> $b);`, o que vale `$r`?
> - a) A lista ordenada
> - b) Uma cópia ordenada, e `$lista` fica igual
> - c) `true`
> - d) `null`
>
> > [!check]- Resposta
> > **c)** O `usort` ordena o próprio `$lista` e devolve `true`. A a) é a confusão com o `sort` do JavaScript, que devolve o array.

## Consulta rápida

| Função | O que faz | JS equivalente |
|---|---|---|
| `count($a)` | tamanho | `a.length` |
| `$a[] = $x` | adiciona no fim | `a.push(x)` |
| `array_filter($a, $fn)` | filtra (preserva chaves) | `a.filter(fn)` |
| `array_map($fn, $a)` | transforma | `a.map(fn)` |
| `array_column($a, 'campo')` | pega um campo de cada item | `a.map(x => x.campo)` |
| `array_values($a)` | renumera 0, 1, 2... | (não precisa) |
| `in_array($x, $a, true)` | contém? | `a.includes(x)` |
| `usort($a, $fn)` | ordena no lugar | `a.sort(fn)` |
| `implode(', ', $a)` / `explode(',', $s)` | junta / separa | `join` / `split` |

- [PHP Manual: Array Functions](https://www.php.net/manual/en/ref.array.php): a lista completa das `array_*`, com a ordem de parâmetros de cada uma.

## Conexões

**Antes:** [[PHP para Quem Sabe TypeScript]] · **Depois:** [[Recursos do PHP 8]] · **Relacionados:** [[Objetos e Arrays no JavaScript]], [[Hash Table]], [[JSON]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
