---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Variáveis e Tipos de Dados]]"
proximo: "[[Entrada e Saída]]"
relacionados:
  - "[[null e undefined]]"
  - "[[Estruturas Condicionais]]"
  - "[[Linter]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Operadores e Expressões

> [!abstract] Por que isso importa
> Um usuário abre um chamado: "coloquei o volume no zero e ele volta sozinho pra 50". O código é `const volume = config.volume || 50`, não dá erro nenhum e parece certo. O culpado é um operador. Esse tipo de bug, que não quebra nada e só dá o resultado errado, é exatamente o que um bom revisor pega num PR, e cai muito em entrevista como "o que este código imprime?".

**Ao final, você consegue:**
- comparar valores com `===` e explicar por que o `==` engana;
- dizer de cabeça quais valores são falsy e corrigir um `if (lista)` que entra com a lista vazia;
- escolher entre `||` e `??` pra dar valor padrão sem apagar um `0` válido.

## Comparação: sempre três iguais

Uma **expressão** é qualquer pedaço de código que resulta num valor: `2 + 3`, `idade >= 18`, `nome || "anônimo"`. Os **operadores** são os símbolos que montam essas expressões. A maioria é igual à matemática da escola. Os perigosos são poucos, e o primeiro é o de igualdade.

O JavaScript tem dois jeitos de comparar, e um deles é uma armadilha:

```ts
5 === 5            // true
5 === "5"          // false: tipos diferentes (número e texto)
5 == "5"           // true  ← converteu antes de comparar
0 == ""            // true  ← ninguém espera isso
null == undefined  // true
5 !== 3            // true (diferente)
```

O `==` tenta "ajudar": converte os dois lados pro mesmo tipo e só depois compara. O resultado são verdades estranhas como `0 == ""`. O `===` compara **valor e tipo**, sem converter nada. A regra é simples: **sempre `===` e `!==`**. Faça de conta que o `==` não existe; a regra `eqeqeq` do [[Linter]] cobra isso por você. A única exceção que você vai ver em código de time é `x == null`, que pega `null` e `undefined` de uma vez; se o seu time não usa, escreva `x === null || x === undefined`.

> [!warning] Erro comum
> `if (x = 5)`, com um igual só, não compara nada: **guarda** 5 em `x`, e o `if` entra sempre. O ESLint acusa com a regra `no-cond-assign`, que já vem ligada na configuração recomendada.

## Truthy e falsy: o que o if entende como falso

Num `if`, qualquer valor vira verdadeiro ou falso, mesmo que não seja booleano. Isso é prático (`if (nome)` checa se o nome foi preenchido), mas exige saber quais valores viram falso. Os que você vai encontrar são seis, os **falsy**:

`false` · `0` · `""` (texto vazio) · `null` · `undefined` · `NaN`

**Todo o resto é truthy**, inclusive coisas que parecem vazias:

```ts
if ("0") console.log("entra");  // "0" é um texto com um caractere
if (" ") console.log("entra");  // um espaço também
if ([]) console.log("entra");   // lista vazia é um objeto: truthy
if ({}) console.log("entra");   // objeto vazio também
```

O exemplo mostrou a regra que confunde: o `if` não pergunta "tem conteúdo?", pergunta "é um dos seis falsy?". Uma lista vazia não é nenhum deles.

> [!warning] Erro comum
> `if (tarefas)` pra checar se a lista tem itens. Ele entra **mesmo com a lista vazia**, porque `[]` é truthy, e a tela mostra um cabeçalho "Suas tarefas:" sem nada embaixo. Pergunte o que você quer saber de verdade: `if (tarefas.length > 0)`.

> [!info]- Aprofundamento: os falsy raros
> Pra ser exato, `-0` e `0n` (o zero do tipo `bigint`) também são falsy. Você quase nunca vai esbarrar neles, mas eles existem, e é por isso que algumas referências falam em oito valores.

## || e ?? : o mistério do volume zero

Você conhece os operadores lógicos: `&&` (E), `||` (OU) e `!` (NÃO). O detalhe que quase ninguém conta é que `&&` e `||` **não devolvem `true` ou `false`**: devolvem **um dos dois valores**. O `||` devolve o primeiro truthy que encontrar; o `&&`, o primeiro falsy (ou o último, se todos forem truthy):

```ts
"Ana" || "anônimo"   // "Ana"
"" || "anônimo"      // "anônimo"
"Ana" && "Bia"       // "Bia": os dois são truthy, devolve o último
null && "Bia"        // null: parou no primeiro falsy
```

Por isso tanta gente usa `||` pra valor padrão. E funciona, até o dia em que `0` ou `""` são valores **válidos**. Agora o bug do começo se resolve:

```ts
const volume = 0;   // o usuário escolheu volume zero
volume || 50        // 50  ← o || achou que 0 era "vazio"
volume ?? 50        // 0   ← certo
```

Como `0` é falsy, o `||` trocou por 50. O `??` (*nullish coalescing*) só troca quando o valor é `null` ou `undefined`, ou seja, quando ele **não existe**. Zero e texto vazio passam intactos. **Pra valor padrão, use `??`**. Use `||` só quando você quer mesmo trocar texto vazio e zero, como mostrar "sem apelido" pra um apelido em branco.

O primo do `??` é o `?.`, que lê uma propriedade só se o objeto existir: `usuario?.nome` dá `undefined` em vez de quebrar quando `usuario` é `null`. Os dois são o assunto de [[null e undefined]].

## Contas, atalhos e precedência

Os operadores de conta são os de sempre, `+ - * /`, mais dois que você vai usar mais do que imagina:

| Operador | Exemplo | Resultado |
|---|---|---|
| `/` divisão | `7 / 2` | `3.5` (não arredonda) |
| `%` resto | `7 % 2` | `1` |
| `**` potência | `2 ** 10` | `1024` |

O `%` resolve problemas reais: saber se um número é **par** (`n % 2 === 0`), fazer algo **a cada N** voltas num laço (`i % 3 === 0`) e **dar a volta** num ciclo, como no relógio: `(22 + 5) % 24` dá `3`. Pra divisão inteira, `Math.floor(7 / 2)` dá `3`.

Dois cuidados com contas. Com negativo, o resto fica negativo: `(2 - 5) % 24` dá `-3`, não `21`; pra voltar no relógio, some o ciclo antes, `(2 - 5 + 24) % 24`. E nunca compare decimais com `===`: `0.1 + 0.2 === 0.3` dá `false`, porque `0.1 + 0.2` vale `0.30000000000000004` (o porquê está em [[Ponto Flutuante]]). Com dinheiro, faça a conta em centavos inteiros.

Dois atalhos aparecem em todo código. A **atribuição composta**, que pega o valor atual, faz a conta e guarda de volta, e o **ternário**, que escolhe entre dois valores numa linha:

```ts
let xp = 100;
xp += 50;   // o mesmo que xp = xp + 50 → 150
xp *= 2;    // 300
xp++;       // soma 1 → 301

const status = media >= 7 ? "aprovado" : "reprovado";
// condição ? valor se verdadeiro : valor se falso
```

O ternário é ótimo pra coisas curtas. Se você se pegar colocando um ternário dentro de outro, troque por um `if`: ninguém consegue revisar aquilo.

Por fim, a ordem das operações. Como na matemática, `*` e `/` vêm antes de `+` e `-`, e `&&` vem antes de `||`: `2 + 3 * 4` dá `14`, e `(2 + 3) * 4` dá `20`. Ninguém decora a tabela inteira de precedência, nem quem programa há vinte anos. Na dúvida, **use parênteses**: garantem o resultado e mostram a intenção pra quem lê.

> [!warning] Erro comum
> `!a === b` é lido como `(!a) === b`, e não como "a diferente de b". O `!` é aplicado primeiro. Pra diferença, existe o `a !== b`.

## Resumo

- Pra valor padrão, use `??`: ele só troca `null` e `undefined`, e não apaga um `0` ou `""` válido.
- Sempre `===` e `!==`. O `==` converte os tipos e gera verdades como `0 == ""`.
- Falsy são `false`, `0`, `""`, `null`, `undefined` e `NaN`. `[]`, `{}` e `"0"` são truthy: lista vazia se checa com `.length > 0`.
- `||` e `&&` devolvem um dos valores, não um booleano.
- `%` é o resto (par, "a cada N", dar a volta). Na dúvida sobre precedência, parênteses.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/operadores/`.

**Desafio (30 min).** Duas partes, em `praticas/operadores`.

**Parte 1, previsão (10 min).** Antes de rodar, escreva num papel o resultado de cada linha. Depois abra o `node` no terminal (o modo interativo aceita JavaScript direto), cole uma por uma e compare:

```js
10 % 3;  2 ** 3;  "3" + 4 + 5;  3 + 4 + "5";  0 || "x";  0 ?? "x";
"" && "y";  null ?? undefined ?? "z";  [] ? "sim" : "não";  1 < 2 < 3;  3 > 2 > 1;
```

**Parte 2, revisão de PR (20 min).** Um colega abriu este PR. A regra do produto: volume `0` é válido; apelido em branco mostra "sem apelido"; lista de atalhos vazia mostra "nenhum atalho". Ache e corrija os bugs em `preferencias.ts`, sem reescrever o que já está certo:

```ts
type Preferencias = { volume?: number; apelido?: string; atalhos?: string[] };

function descrever(p: Preferencias): string {
  const volume = p.volume || 50;
  const apelido = p.apelido || "sem apelido";
  const atalhos = p.atalhos ? `${p.atalhos.length} atalho(s)` : "nenhum atalho";
  return `${apelido} · volume ${volume} · ${atalhos}`;
}

console.log(descrever({ volume: 0, apelido: "", atalhos: [] }));
console.log(descrever({}));
console.log(descrever({ volume: 80, apelido: "Bia", atalhos: ["ctrl+s"] }));
```

> [!todo] Pronto quando
> - na Parte 1, você acertou pelo menos 9 das 11 e sabe explicar cada erro em uma linha;
> - `npx tsx preferencias.ts` mostra `sem apelido · volume 0 · nenhum atalho`, depois `sem apelido · volume 50 · nenhum atalho`, depois `Bia · volume 80 · 1 atalho(s)`;
> - você mudou só as linhas com bug.

> [!tip]- Dica
> Pra Parte 1: numa comparação, `true` vira `1` e `false` vira `0`, e o `+` é lido da esquerda pra direita. Pra Parte 2: das três linhas com `||` ou `?`, uma está certa.

> [!success]- Solução
> **Parte 1:** `1` · `8` · `"345"` · `"75"` · `"x"` · `0` · `""` · `"z"` · `"sim"` · `true` · `false`. As duas últimas: `1 < 2` dá `true`, e `true < 3` vira `1 < 3`, que é `true`; `3 > 2` dá `true`, e `true > 1` vira `1 > 1`, que é `false`.
>
> **Parte 2:**
> ```ts
> function descrever(p: Preferencias): string {
>   const volume = p.volume ?? 50;                 // bug 1: || trocava o 0 por 50
>   const apelido = p.apelido || "sem apelido";    // certo: aqui "" deve virar o padrão
>   const qtd = p.atalhos?.length ?? 0;            // sem lista = 0 atalhos
>   const atalhos = qtd > 0 ? `${qtd} atalho(s)` : "nenhum atalho"; // bug 2: [] é truthy
>   return `${apelido} · volume ${volume} · ${atalhos}`;
> }
> ```
> O erro mais comum é trocar **todos** os `||` por `??` no automático: aí o apelido em branco aparece vazio. A escolha depende da regra do produto, não do operador da moda.

## Me teste

> [!question]- Qual a diferença entre `==` e `===`?
> O `===` compara valor e tipo, sem converter. O `==` converte os dois lados antes, o que gera resultados como `0 == ""` ser `true`. Use sempre `===`.

> [!question]- Por que `if (tarefas)` não serve pra saber se a lista tem itens?
> Porque `[]` é truthy: o `if` entra mesmo com a lista vazia. Pra saber se tem itens, use `tarefas.length > 0`.

> [!question]- O que `"Ana" && "Bia"` devolve, e por quê?
> `"Bia"`. O `&&` devolve o primeiro valor falsy que encontrar ou, se todos forem truthy, o último.

> [!question]- Quando o `||` é a escolha certa pra valor padrão, e não o `??`?
> Quando texto vazio ou zero também devem ser trocados pelo padrão, como um apelido em branco que vira "sem apelido". Se `0` ou `""` forem valores válidos, use `??`.

> [!question]+ `const qtd = 0;` Quanto valem `qtd || 10` e `qtd ?? 10`?
> - a) `10` e `10`
> - b) `0` e `0`
> - c) `0` e `10`
> - d) `10` e `0`
>
> > [!check]- Resposta
> > **d)** O `||` troca qualquer falsy, e `0` é falsy, então dá `10`. O `??` só troca `null` e `undefined`, então o `0` passa. A a) é o erro de quem acha que os dois operadores fazem a mesma coisa.

> [!question]+ Qual destes valores é **truthy**?
> - a) `""`
> - b) `0`
> - c) `"0"`
> - d) `NaN`
>
> > [!check]- Resposta
> > **c)** `"0"` é um texto com um caractere, e todo texto não vazio é truthy. A confusão comum é achar que ele vale como o número `0`, mas o `if` não converte texto em número.

## Consulta rápida

| Operador | O que faz |
|---|---|
| `===` `!==` | Igual / diferente (valor e tipo) |
| `&&` `\|\|` `!` | E / OU / NÃO (os dois primeiros devolvem um dos valores) |
| `??` | Padrão só pra `null` e `undefined` |
| `?.` | Lê a propriedade só se o objeto existir |
| `%` | Resto da divisão |
| `**` | Potência |
| `+=` `-=` `*=` `++` | Atribuição composta e incremento |
| `c ? a : b` | Ternário |

- [MDN: Expressões e operadores](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Expressions_and_operators): a referência oficial, em português, com a tabela completa de precedência pra quando os parênteses não bastarem.

## Conexões

**Antes:** [[Variáveis e Tipos de Dados]] · **Depois:** [[Entrada e Saída]] · **Relacionados:** [[null e undefined]], [[Estruturas Condicionais]], [[Linter]]
