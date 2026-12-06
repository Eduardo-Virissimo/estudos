---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Lógica de Programação]]"
proximo: "[[Operadores e Expressões]]"
relacionados:
  - "[[null e undefined]]"
  - "[[Tipos Básicos do TypeScript]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Variáveis e Tipos de Dados

> [!abstract] Por que isso importa
> Chega um bug: o formulário de notas soma `8` com `7` e mostra `87`. Não é o computador errando conta. O que veio do formulário eram os **textos** `"8"` e `"7"`, e somar texto é colar um no outro. Tudo que entra num programa (formulário, query string de uma API, argumento de terminal, arquivo) chega como texto, e saber o tipo de cada valor é o que evita esse bug silencioso.

**Ao final, você consegue:**
- escolher entre `const` e `let` em cada variável e explicar por que `var` saiu de cena;
- converter um texto que veio de fora em número e detectar quando a conversão falhou;
- prever o resultado de `"5" + 3`, `"5" - 3` e `typeof null` antes de rodar.

> [!tip] Como rodar os exemplos
> Com o [[Node.js]] (versão LTS) instalado, crie um arquivo `teste.ts` e rode `npx tsx teste.ts` no [[Terminal]]. O setup completo de um projeto vem em [[Configurando um Projeto TypeScript]].

## const por padrão, let quando muda

Uma **variável** é um nome que aponta pra um valor guardado na memória. Pense numa etiqueta colada numa caixa: a etiqueta é o nome, dentro da caixa está o valor. Em TypeScript existem dois tipos de etiqueta:

```ts
const nome = "Ana";   // etiqueta presa: não troca de caixa
let pontos = 0;       // etiqueta que pode trocar
pontos = pontos + 10; // ok: agora pontos vale 10
nome = "Bia";         // erro: Cannot assign to 'nome' because it is a constant.
```

A regra do mercado é **comece com `const` e troque pra `let` só quando precisar reatribuir**, como num contador ou num total que vai somando. Quem lê `const` sabe na hora que aquele valor não muda, e é uma coisa a menos pra acompanhar de cabeça. Na prática, a maioria das variáveis de um programa nunca muda.

E o `var`? É o jeito antigo do JavaScript, com regras de [[Escopo]] confusas que causam bugs difíceis de achar. Em código novo ele não aparece, e o [[Linter]] costuma acusar.

> [!warning] Erro comum
> Achar que `const` deixa o valor intocável. Ele prende a **etiqueta na caixa**, mas não tranca a caixa:
> ```ts
> const tarefas: string[] = [];
> tarefas.push("estudar");  // funciona: mexeu dentro da caixa
> tarefas = ["outra"];      // erro: tentou trocar a caixa
> ```
> Mexer no conteúdo de uma lista ou objeto `const` é permitido. Trocar a lista inteira, não.

## Os tipos que você usa todo dia

Todo valor tem um **tipo**, e o tipo diz o que dá pra fazer com ele: números se somam, textos se juntam. Três tipos cobrem quase tudo:

| Tipo | Exemplo | Pra quê |
|---|---|---|
| `string` | `"olá"`, `'olá'`, `` `olá ${nome}` `` | texto |
| `number` | `42`, `3.14`, `-1` | qualquer número, inteiro ou decimal |
| `boolean` | `true`, `false` | sim ou não |

E dois que representam "nada": `undefined` ("ainda não tem valor", como uma variável criada e nunca preenchida) e `null` ("vazio de propósito", alguém decidiu que não tem valor). A diferença entre os dois tem nota própria, [[null e undefined]]. Esses cinco são os **primitivos**. Tudo o que não é primitivo é **objeto**: listas, funções, datas. Isso fica pra [[Objetos e Arrays no JavaScript]].

Pra juntar texto com valores, use **template string**, com crase e `${}`:

```ts
const nivel = 3;
console.log(`Você está no nível ${nivel}!`); // Você está no nível 3!
```

Quando estiver em dúvida sobre o que está na caixa, o `typeof` responde:

```ts
typeof "oi";      // "string"
typeof 42;        // "number"
typeof true;      // "boolean"
typeof undefined; // "undefined"
typeof null;      // "object"  ← erro antigo da linguagem
typeof [1, 2];    // "object"  ← pra listas, use Array.isArray()
```

O `typeof null` dar `"object"` não faz sentido, e não é você que entendeu errado. É um erro da primeira versão do JavaScript, de 1995, mantido até hoje porque consertar quebraria sites antigos. Pra checar `null`, compare direto: `valor === null`.

> [!info]- Aprofundamento: bigint, symbol e o 0.1 + 0.2
> Existem mais dois primitivos que você quase não vai usar: `bigint` (`10n`, pra inteiros gigantes) e `symbol` (identificadores únicos, usados por bibliotecas). E `0.1 + 0.2` dá `0.30000000000000004`, porque o computador guarda decimais de um jeito que nem sempre é exato ([[Ponto Flutuante]] explica). Por isso, dinheiro se guarda em **centavos**, como número inteiro.

## Tudo que vem de fora chega como texto

Volte ao bug do começo, agora num programa de terminal. Ele recebe duas notas como argumento e soma:

```ts
// soma.ts — rode com: npx tsx soma.ts 8 7
const [a, b] = process.argv.slice(2); // os argumentos chegam como string
console.log(a + b);                   // "87": colou os dois textos
```

O `+` faz duas coisas no JavaScript: soma números **e junta textos**. Se um dos lados é texto, ele junta. Os outros operadores (`-`, `*`, `/`) só fazem sentido com números, então o JavaScript converte sozinho:

```ts
"5" + 3   // "53"  ← juntou como texto
"5" - 3   // 2     ← converteu pra número
```

O TypeScript ajuda pela metade: ele recusa `"5" - 3` (*The left-hand side of an arithmetic operation must be of type 'any', 'number'...*), mas aceita `"5" + 3`, porque juntar texto com número é válido. A solução de verdade é **converter você mesmo, explicitamente**, assim que o valor entra:

```ts
Number("10");       // 10
Number("10abc");    // NaN  (Not a Number: não deu pra converter)
Number("3,5");      // NaN  ← vírgula brasileira não é decimal em JS
parseInt("10px");   // 10   (lê o número até onde der)
parseInt("3.9");    // 3    (só a parte inteira)
String(42);         // "42"
(42.5).toFixed(2);  // "42.50" (texto com 2 casas)
```

**`Number` ou `parseInt`?** Pra validar entrada, `Number`: ele recusa o texto inteiro se tiver lixo. O `parseInt("10abc")` dá `10` e esconde o problema. Deixe o `parseInt` pra quando você quer mesmo ler só o começo, como em `"10px"`.

Com isso, o `soma.ts` fica certo, e ainda avisa quando recebe lixo:

```ts
const a = Number(process.argv[2]); // converte na entrada
const b = Number(process.argv[3]); // argumento faltando: Number(undefined) dá NaN

if (Number.isNaN(a) || Number.isNaN(b)) {
  console.error("Use: npx tsx soma.ts <número> <número>");
  process.exitCode = 1;                           // avisa o terminal que falhou
} else {
  console.log(a + b);                             // 15
}
```

O exemplo mostrou o padrão que você vai repetir em toda API e todo CLI: **converteu na entrada, validou, e só então usou**. Com `npx tsx soma.ts 8 abc`, `Number("abc")` dá `NaN` e o programa mostra o uso em vez de um resultado errado. Num back-end de verdade, essa validação na entrada costuma ser feita com uma biblioteca, como em [[Validação com Zod]].

> [!warning] Erro comum
> `Number("")` dá **zero**, não `NaN` (e `Number(" ")` também). Um campo deixado em branco vira `0` e passa na validação sem ninguém perceber: cheque o texto vazio antes de converter. E nunca teste `x === NaN`: o `NaN` é o único valor que não é igual a si mesmo, então isso dá sempre `false`. Use `Number.isNaN(x)`.

## Resumo

- Tudo que vem de fora (formulário, API, terminal, arquivo) é texto: converta com `Number()` na entrada e cheque com `Number.isNaN`.
- `const` por padrão, `let` só quando precisar reatribuir, `var` nunca. `const` não impede mexer dentro de uma lista.
- Os tipos do dia a dia: `string`, `number`, `boolean`, e os "nadas" `undefined` e `null`.
- `"5" + 3` dá `"53"` e `"5" - 3` dá `2`: o `+` junta texto.
- `Number("")` dá `0` e `Number("3,5")` dá `NaN`: duas pegadinhas de formulário brasileiro.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/temperatura/`.

**Desafio (30 min).** Um app de saúde recebe a temperatura digitada pelo usuário e mostra em Fahrenheit. Em `praticas/temperatura/temperatura.ts`, escreva uma função `converter(entrada: string): string` que converte de Celsius pra Fahrenheit (`F = C × 9/5 + 32`) e devolve o texto com uma casa decimal, como `36.5°C = 97.7°F`. Chame com as entradas `"36.5"`, `"36,5"`, `"abc"`, `""` e `"-40"` e mostre cada resultado.

> [!todo] Pronto quando
> - `"36.5"` e `"36,5"` mostram `36.5°C = 97.7°F` (a vírgula é aceita);
> - `"abc"` e `""` mostram uma mensagem de erro clara, e nenhuma vira `0` nem `NaN` na tela;
> - `"-40"` mostra `-40.0°C = -40.0°F` (sim, -40 é igual nas duas escalas).

> [!tip]- Dica
> Faça na ordem: tire os espaços (`trim`), trate o texto vazio, troque a vírgula por ponto, converta com `Number` e só depois cheque o `NaN`.

> [!success]- Solução
> ```ts
> // temperatura.ts — rode com: npx tsx temperatura.ts
> function converter(entrada: string): string {
>   const texto = entrada.trim();
>   if (texto === "") return "Erro: digite uma temperatura.";  // Number("") daria 0
>
>   const celsius = Number(texto.replace(",", "."));          // aceita 36,5
>   if (Number.isNaN(celsius)) return `Erro: "${entrada}" não é um número.`;
>
>   const fahrenheit = (celsius * 9) / 5 + 32;
>   return `${celsius.toFixed(1)}°C = ${fahrenheit.toFixed(1)}°F`;
> }
>
> for (const entrada of ["36.5", "36,5", "abc", "", "-40"]) {
>   console.log(converter(entrada));
> }
> ```
> A ordem é o segredo: o texto vazio é tratado **antes** do `Number`, porque depois ele já virou `0` e parece válido. O erro mais comum é esquecer esse caso e mostrar `0.0°C = 32.0°F` pra um campo em branco.

## Me teste

> [!question]- Quando usar `const` e quando usar `let`?
> `const` por padrão, pra tudo que não vai ser reatribuído. `let` só quando a variável recebe outro valor depois, como um contador. `var` não se usa em código novo.

> [!question]- Um campo de formulário em branco passou na validação como `0`. Por quê?
> Porque `Number("")` dá `0`, e não `NaN`. O certo é checar o texto vazio (de preferência depois de um `trim`) antes de converter.

> [!question]- Por que `x === NaN` não serve pra saber se a conversão falhou?
> Porque `NaN` não é igual a nada, nem a si mesmo: `NaN === NaN` dá `false`. Use `Number.isNaN(x)`.

> [!question]- O que `typeof null` devolve, e como checar `null` direito?
> Devolve `"object"`, um erro antigo do JavaScript mantido por compatibilidade. Pra checar, compare direto: `valor === null`.

> [!question]+ Quanto valem `"5" + 3` e `"5" - 3` em JavaScript?
> - a) `8` e `2`
> - b) `"53"` e `"5-3"`
> - c) `8` e `"2"`
> - d) `"53"` e `2`
>
> > [!check]- Resposta
> > **d)** Com um texto de um lado, o `+` junta: `"53"`. O `-` só existe pra números, então o JavaScript converte `"5"` em 5 e dá `2`. A a) é a confusão mais comum: só daria `8` se você convertesse antes com `Number("5")`.

> [!question]+ `const tarefas: string[] = []; tarefas.push("ler");` O que acontece?
> - a) Funciona: `const` impede trocar a lista, não mexer dentro dela
> - b) Erro: não dá pra alterar uma `const`
> - c) Funciona só se trocar por `let`
> - d) Cria uma lista nova com `"ler"`
>
> > [!check]- Resposta
> > **a)** `const` prende o nome à lista, mas a lista em si continua alterável. O que dá erro é reatribuir: `tarefas = ["outra"]`. A b) é a confusão clássica de quem acha que `const` congela o valor.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `const x = 1` | Variável que não pode ser reatribuída |
| `let x = 1` | Variável que pode receber outro valor |
| `typeof x` | O tipo do valor, em texto |
| `` `Olá ${nome}` `` | Template string |
| `Number("10")` | Texto pra número (`NaN` se falhar) |
| `String(10)` / `n.toFixed(2)` | Número pra texto |
| `Number.isNaN(x)` | Confere se a conversão falhou |

- [MDN: Tipos e estruturas de dados](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Data_structures): a referência oficial, em português, de todos os tipos e de como o JavaScript converte um no outro.

## Conexões

**Antes:** [[Lógica de Programação]] · **Depois:** [[Operadores e Expressões]] · **Relacionados:** [[null e undefined]], [[Tipos Básicos do TypeScript]]
