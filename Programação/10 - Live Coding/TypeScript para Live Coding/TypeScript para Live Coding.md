---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Map e Set no JavaScript]]"
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[Quando Você Trava no Live Coding]]"
relacionados:
  - "[[Reconhecer o Padrão do Problema]]"
  - "[[null e undefined]]"
  - "[[Filas]]"
projeto:
  - "[[Treino de Live Coding]]"
tags:
  - programacao/live-coding
nivel: escrito
revisado:
---

# TypeScript para Live Coding

> [!abstract] Por que isso importa
> No live coding, o editor costuma ser mais simples que o seu (às vezes nem completa código), e cada pausa pra lembrar sintaxe parece insegurança. Quase todo problema usa as mesmas dez linhas de TypeScript. Ter essas linhas no automático, e conhecer as três armadilhas da linguagem que mais derrubam gente, libera a cabeça pro que importa: o raciocínio.

**Ao final, você consegue:**
- contar, agrupar e checar existência com `Map` e `Set` sem consultar;
- ordenar números e objetos com o comparador certo, sem cair no `sort` que compara texto;
- criar matriz, pilha e fila com array sem o bug da referência compartilhada.

## Contar, agrupar e checar: Map e Set

Metade dos problemas de entrevista começa contando ou perguntando "já vi isso?". O `Map` guarda chave e valor; o `Set` guarda só valores únicos. Os dois respondem em O(1), e são o "mapa" da tabela de [[Reconhecer o Padrão do Problema]].

```ts
// Contar ocorrências: o padrão mais usado em entrevista
const contagem = new Map<string, number>();
for (const letra of "banana") {
  contagem.set(letra, (contagem.get(letra) ?? 0) + 1); // ?? 0: na primeira vez, get dá undefined
}
// Map { 'b' => 1, 'a' => 3, 'n' => 2 }

// Agrupar: chave -> lista
const porInicial = new Map<string, string[]>();
for (const nome of ["ana", "bia", "alex"]) {
  const inicial = nome[0];
  if (!porInicial.has(inicial)) porInicial.set(inicial, []);
  porInicial.get(inicial)!.push(nome); // ! : acabamos de garantir que existe
}
// Map { 'a' => ['ana', 'alex'], 'b' => ['bia'] }

// Checar existência
const vistos = new Set<number>([1, 2]);
vistos.has(2);   // true
vistos.add(3);

// Percorrer um Map: for...of dá [chave, valor]
for (const [letra, vezes] of contagem) console.log(letra, vezes);
```

O que o exemplo mostrou: `get` devolve `undefined` quando a chave não existe, por isso o `?? 0` na contagem (o `??` troca `null` ou `undefined` por um valor padrão, como em [[null e undefined]]).

> [!warning] Erro comum
> Usar objeto `{}` como mapa com `obj[chave]++`. Na primeira vez, `obj[chave]` é `undefined`, e `undefined + 1` dá `NaN`, sem erro nenhum. Além disso, as chaves de objeto viram texto: `obj[1]` e `obj["1"]` são a mesma chave. Prefira `Map`.

## Ordenar sem cair na armadilha

O `sort` do JavaScript, sem argumento, **converte tudo pra texto** e compara letra a letra. Com números, isso dá errado sem avisar. A regra: com números ou objetos, sempre passe um comparador. Ele recebe dois itens e devolve um número negativo (o primeiro vem antes), positivo (o segundo vem antes) ou zero (empate).

```ts
[10, 9, 1].sort();                // [1, 10, 9]  compara como texto!
[10, 9, 1].sort((a, b) => a - b); // [1, 9, 10]  crescente
[10, 9, 1].sort((a, b) => b - a); // [10, 9, 1]  decrescente

// Objetos: por um campo, e desempate por outro
const pedidos = [
  { cliente: "bia", total: 50 },
  { cliente: "ana", total: 50 },
  { cliente: "caio", total: 80 },
];
pedidos.sort((p, q) => q.total - p.total || p.cliente.localeCompare(q.cliente));
// caio (80), ana (50), bia (50): maior total primeiro; no empate, ordem alfabética
```

O `||` no comparador funciona porque um empate dá `0`, que é falso, e aí vale o segundo critério. O `localeCompare` compara textos do jeito certo, incluindo acentos.

> [!warning] Erro comum
> Esquecer que `sort` **muda o array original**. Se você ordena a entrada da função e depois usa a ordem original dela, o resultado sai errado. Ordene uma cópia: `[...a].sort((x, y) => x - y)`.

> [!info]- Aprofundamento: `toSorted`
> O `toSorted` (ES2023, Node 20+) devolve uma cópia ordenada sem mudar o original. No TypeScript, ele só aparece se o `tsconfig.json` tiver `lib` ou `target` ES2023 ou mais novo. Num editor de entrevista que você não conhece, `[...a].sort(...)` é a aposta segura.

## Strings, matrizes, pilha e fila

String em JavaScript é imutável e não tem `reverse`: pra mexer letra a letra, transforme em array e volte. Matriz é array de arrays. Pilha e fila são arrays com os métodos certos.

```ts
// String e array
"abc".split("");                     // ['a', 'b', 'c']
[..."abc"].reverse().join("");       // 'cba'
"  a  b ".trim().split(/\s+/);       // ['a', 'b']  separa por qualquer quantidade de espaço
"Ana".toLowerCase() === "ana";       // true

// Matriz 3 x 4 com zeros
const grade = Array.from({ length: 3 }, () => new Array<number>(4).fill(0));
grade[1][2] = 5;                     // linha 1, coluna 2

// Pilha: push e pop no FIM, O(1)
const pilha: number[] = [];
pilha.push(1);
pilha.pop();                         // 1; numa pilha vazia, undefined (não dá erro)
pilha[pilha.length - 1];             // o topo sem tirar (undefined se vazia)

// Fila: push no fim, shift no começo
const fila: number[] = [1, 2];
fila.shift();                        // 1, mas é O(n): reposiciona os outros

// Mínimo e máximo começando do "infinito"
let menor = Infinity;
let maior = -Infinity;
```

O que o exemplo mostrou: quase tudo é método de array que você já usa no dia a dia. A diferença no live coding é escrever sem o editor completar, então treine num editor simples ou com o autocompletar desligado.

> [!warning] Erro comum
> `new Array(3).fill([])` pra criar uma matriz. O `fill` coloca **o mesmo array** nas três posições: `grade[0].push(1)` aparece em `grade[1]` e `grade[2]` também. Use `Array.from({ length: 3 }, () => [])`, que roda a função uma vez por linha e cria um array novo pra cada uma.

> [!info]- Aprofundamento: `shift` numa fila grande
> Numa BFS em entrevista, usar `shift` é aceitável **se você disser** que é O(n) e que, com muitos itens, usaria um índice de início: `let inicio = 0;` e `fila[inicio++]` no lugar do `shift`. A [[Filas|nota de filas]] mostra a versão O(1). Dizer o custo mostra mais do que escondê-lo.

## Resumo

- Contagem com `Map` e `?? 0` é a linha mais usada em entrevista: tenha no automático.
- `sort` sem comparador compara como texto; com números, `(a, b) => a - b`. E ele muda o original.
- Matriz com `Array.from({ length: n }, () => ...)`, nunca `fill([])`.
- Pilha é `push`/`pop`; fila com `shift` é O(n), e você diz isso.
- Prefira `Map` a objeto como mapa: sem `NaN` na contagem e sem chave virando texto.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/live-coding/`.

**Desafio (30 min).** O time de observabilidade quer saber as palavras que mais aparecem nos logs de erro do dia. Em `praticas/live-coding/top-palavras.ts`, escreva `topPalavras(texto: string, k: number): string[]`, que devolve as `k` palavras mais frequentes, da mais pra menos frequente, ignorando maiúsculas. No empate, ordem alfabética. Faça **num editor sem autocompletar** (o Bloco de Notas serve) e só rode no final.

```ts
topPalavras("erro timeout erro OK erro Timeout", 2); // ['erro', 'timeout']
```

> [!todo] Pronto quando
> - o exemplo acima dá `['erro', 'timeout']`;
> - `topPalavras("b a b a c", 2)` dá `['a', 'b']` (empate resolvido em ordem alfabética);
> - `topPalavras("", 3)` dá `[]`;
> - você escreveu tudo sem consultar e anotou o que teve que corrigir quando rodou.

> [!tip]- Dica
> Três etapas: contar com um `Map` (cuidado com as palavras vazias que o `split` pode gerar), transformar o `Map` em lista de `[palavra, vezes]` com `[...mapa.entries()]`, e ordenar com dois critérios no comparador antes de cortar com `slice`.

> [!success]- Solução
> ```ts
> // top-palavras.ts — rode com: npx tsx top-palavras.ts
> function topPalavras(texto: string, k: number): string[] {
>   const contagem = new Map<string, number>();
>   for (const palavra of texto.toLowerCase().split(/\s+/)) {
>     if (palavra === "") continue;                         // "".split(/\s+/) dá [""]
>     contagem.set(palavra, (contagem.get(palavra) ?? 0) + 1);
>   }
>   return [...contagem.entries()]
>     .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) // mais vezes primeiro; empate: alfabética
>     .slice(0, k)
>     .map(([palavra]) => palavra);
> }
>
> console.log(topPalavras("erro timeout erro OK erro Timeout", 2)); // [ 'erro', 'timeout' ]
> console.log(topPalavras("b a b a c", 2));                         // [ 'a', 'b' ]
> console.log(topPalavras("", 3));                                  // []
> ```
> O(n log n) por causa da ordenação das palavras distintas. O erro mais comum é esquecer o `continue` das palavras vazias: com texto vazio, a "palavra" `""` aparece no resultado.

## Me teste

> [!question]- Por que a contagem usa `(contagem.get(x) ?? 0) + 1` e não só `contagem.get(x) + 1`?
> Na primeira vez que a chave aparece, `get` devolve `undefined`, e `undefined + 1` dá `NaN`. O `?? 0` troca o `undefined` por 0. O TypeScript, com `strict`, já acusa o erro na versão sem `??`.

> [!question]- Você ordenou a entrada da função com `sort` e depois precisou do índice original de um item. O que deu errado e como evitar?
> O `sort` muda o array original, então os índices não são mais os de antes. Ordene uma cópia com `[...a].sort(...)`, ou guarde os índices junto (`a.map((v, i) => [v, i])`) antes de ordenar.

> [!question]+ Numa entrevista, você escreve `[10, 9, 1].sort()` pra ordenar números. O que volta?
> - a) `[1, 9, 10]`
> - b) `[10, 9, 1]`, porque `sort` sem argumento não faz nada
> - c) `[1, 10, 9]`
> - d) um erro de tipo, porque `sort` exige um comparador
>
> > [!check]- Resposta
> > **c)** Sem comparador, o `sort` converte os itens pra texto e compara letra a letra, e `"10"` vem antes de `"9"` porque `"1"` vem antes de `"9"`. A a) é o que você queria; pra conseguir, use `.sort((a, b) => a - b)`.

> [!question]+ Você criou `const g = new Array(2).fill([])` e fez `g[0].push(1)`. Como fica `g`?
> - a) `[[1], [1]]`, porque as duas posições são o mesmo array
> - b) `[[1], []]`
> - c) `[1, []]`
> - d) dá erro, porque `fill` não aceita array
>
> > [!check]- Resposta
> > **a)** O `fill` avalia o `[]` uma vez só e coloca a mesma referência nas duas posições, então mexer numa mexe na outra. A b) é o que você esperava; pra conseguir, use `Array.from({ length: 2 }, () => [])`.

## Consulta rápida

| Preciso de... | Escreva |
|---|---|
| contar | `m.set(x, (m.get(x) ?? 0) + 1)` |
| "já vi?" | `const vistos = new Set<T>(); vistos.has(x); vistos.add(x)` |
| ordenar números | `[...a].sort((x, y) => x - y)` |
| ordenar por dois critérios | `sort((p, q) => q.n - p.n \|\| p.s.localeCompare(q.s))` |
| inverter string | `[...s].reverse().join("")` |
| matriz n x m | `Array.from({ length: n }, () => new Array(m).fill(0))` |
| topo da pilha | `pilha[pilha.length - 1]` |
| mínimo/máximo | `let menor = Infinity; menor = Math.min(menor, x)` |

## Conexões

**Antes:** [[Map e Set no JavaScript]], [[Objetos e Arrays no JavaScript]] · **Depois:** [[Quando Você Trava no Live Coding]] · **Relacionados:** [[Reconhecer o Padrão do Problema]], [[null e undefined]], [[Filas]] · **Projeto:** [[Treino de Live Coding]]
