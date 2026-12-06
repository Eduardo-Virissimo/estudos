---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Configurando um Projeto TypeScript]]"
  - "[[Variáveis e Tipos de Dados]]"
proximo: "[[Objetos e Arrays no JavaScript]]"
relacionados:
  - "[[Union Types e Narrowing]]"
  - "[[Interfaces e Type Aliases]]"
  - "[[Linter]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Tipos Básicos do TypeScript

> [!abstract] Por que isso importa
> Num code review de TypeScript, o comentário mais comum pra quem está começando é "tira esse `any`". O segundo é "isso devia ser uma união de literais". Os tipos básicos são o vocabulário de toda linha que você vai escrever, e saber a diferença entre `any` e `unknown` é pergunta quase certa em entrevista pra vaga de TypeScript.

**Ao final, você consegue:**
- anotar parâmetros, retornos e listas, e deixar a inferência cuidar do resto;
- trocar strings soltas por tipos literais com `as const`, pegando erro de digitação na compilação;
- tratar dado de fora como `unknown` e conferir antes de usar, em vez de `any` e `as`.

## Primitivos, listas e quando anotar

O seu gerenciador de tarefas aceita uma prioridade: "baixa", "média" ou "alta". Um dia alguém escreve `"Alta"`, com maiúscula; em outro canto, `"media"`, sem acento. Nada dá erro, o programa roda, e o filtro de prioridade alta para de achar essas tarefas. Esse é o tipo de bug que esta nota vai resolver.

Começando pelo básico: os tipos dos valores simples são os do JavaScript, em minúsculo.

```ts
let titulo: string = "Estudar";
let xp: number = 120;          // inteiro ou decimal: tudo é number
let concluida: boolean = false;

const tags: string[] = ["ts", "node"];
const notas: Array<number> = [7, 8.5]; // mesma coisa, outra forma de escrever
```

Na prática, quando a variável já nasce com valor, você **não precisa** anotar: `let xp = 120` já é `number`, por **inferência**. A regra do dia a dia é **anotar parâmetros e retornos de função, e deixar a inferência cuidar do resto**:

```ts
function calcularXp(minutos: number, bonus: boolean): number {
  const base = minutos * 2;       // inferido: number
  return bonus ? base * 1.5 : base;
}
```

> [!warning] Erro comum
> Lista que nasce vazia sem anotação. Num objeto como `const estado = { tarefas: [] }`, o TypeScript não tem pista do que vai dentro e infere `never[]`, um array onde nada cabe: `estado.tarefas.push("x")` dá `Argument of type 'string' is not assignable to parameter of type 'never'`. Anote o tipo: `const estado: { tarefas: string[] } = { tarefas: [] }`. Variável solta também: `const tags: string[] = []`.

Um detalhe que confunde: `String`, `Number` e `Boolean`, com maiúscula, também existem, mas são objetos "embrulho" que quase ninguém usa. Escreva sempre em minúsculo.

## Só estes valores, e nenhum outro

Agora a solução pro bug da prioridade. Às vezes um texto não pode ser **qualquer** texto: só alguns valores. O TypeScript deixa você dizer isso:

```ts
type Prioridade = "baixa" | "média" | "alta";

let p: Prioridade = "média";  // ok
p = "Alta";  // erro: Type '"Alta"' is not assignable to type 'Prioridade'.
```

O `|` se lê "ou", e cada valor ali é um **tipo literal**. Isso ajuda de dois jeitos: erro de digitação vira erro de compilação, sublinhado em vermelho na hora; e o editor passa a **sugerir** os valores enquanto você digita. Combinações com `|` têm uma nota própria, [[Union Types e Narrowing]].

Muitas vezes você precisa da lista de valores pra duas coisas: como tipo e pra mostrar ao usuário ("use: baixa, média, alta"). Pra não escrever duas vezes, use **`as const`**:

```ts
const PRIORIDADES = ["baixa", "média", "alta"] as const;
type Prioridade = (typeof PRIORIDADES)[number]; // "baixa" | "média" | "alta"

console.log(`Use: ${PRIORIDADES.join(", ")}`);  // a mesma lista serve pra mensagem
```

Sem o `as const`, `PRIORIDADES` seria só um `string[]`, que aceita qualquer texto. Com ele, a lista fica congelada e cada valor vira um literal. A segunda linha se lê: "o tipo de qualquer item dessa lista".

> [!info]- Aprofundamento: e o `enum`?
> O TypeScript tem `enum`, que parece feito pra isso. Funciona, mas gera código JavaScript extra e não roda no modo do Node que só apaga os tipos (`node arquivo.ts`). Em código novo, prefira a união de literais com `as const`. Você vai ver `enum` em projetos mais antigos, então reconheça.

## any desliga, unknown obriga a conferir

A distinção mais importante da nota. `any` e `unknown` aceitam **qualquer valor**, mas são opostos em segurança.

O **`any`** desliga o TypeScript. Você faz o que quiser com o valor, e ninguém confere nada:

```ts
const a: any = JSON.parse('{"nome": "Ana"}');
a.endereco.rua.toUpperCase(); // compila... e quebra rodando: Cannot read properties of undefined
```

O **`unknown`** diz "eu não sei o que é isso", e por isso **obriga você a conferir** antes de usar:

```ts
const u: unknown = JSON.parse('{"nome": "Ana"}');
u.nome; // erro: 'u' is of type 'unknown'.

if (typeof u === "object" && u !== null && "nome" in u) {
  console.log(u.nome); // ok: só depois de conferir
}
```

Pense no `unknown` como uma caixa que chegou pelo correio: antes de usar o conteúdo, você abre e confere. O `any` é usar sem abrir, torcendo pra ser o que você imagina.

A regra: **dado de origem desconhecida é `unknown`**. O resultado de um `JSON.parse`, o corpo de uma resposta de API, o erro capturado num `catch`. O `any` fica como último recurso, e temporário.

> [!warning] Erro comum
> Achar que um `any` "só aqui" não faz mal. O `any` **se espalha**: tudo o que sai de uma variável `any` também é `any`, e a checagem vai sumindo pelo código em volta sem você perceber. Ligue a regra `no-explicit-any` no seu [[Linter]] pra ele avisar toda vez que um aparecer.

## as não confere nada

Você vai ver o **`as`**, que **afirma** um tipo:

```ts
type Tarefa = { titulo: string; feita: boolean };
const t = JSON.parse(texto) as Tarefa; // "confia em mim, é uma Tarefa"
```

O `as` não converte nem confere nada. É você dizendo ao compilador "pode confiar". Se o JSON vier sem `titulo`, o TypeScript acredita, e o erro aparece só rodando, longe dali. Usar `as` pra calar um erro num dado que você não validou é mentir pro compilador. Sempre que der, confira com um `if`.

Fechando o problema da prioridade: o texto que vem do terminal é uma `string` qualquer, e só vira `Prioridade` depois de conferido.

```ts
const PRIORIDADES = ["baixa", "média", "alta"] as const;
type Prioridade = (typeof PRIORIDADES)[number];

// "valor is Prioridade": se devolver true, o TypeScript passa a tratar valor como Prioridade
function ehPrioridade(valor: string): valor is Prioridade {
  return (PRIORIDADES as readonly string[]).includes(valor);
}

const entrada = process.argv[2] ?? "média";
if (!ehPrioridade(entrada)) {
  console.error(`Prioridade inválida. Use: ${PRIORIDADES.join(", ")}`);
  process.exit(1);
}
// daqui pra baixo, entrada é Prioridade
```

A lista é escrita uma vez e serve pro tipo, pra validação e pra mensagem de erro. Esse `valor is Prioridade` se chama type guard, e é aprofundado em [[Union Types e Narrowing]].

## Tuplas, void e never

Uma **tupla** é um array em que cada posição tem tipo e lugar fixos:

```ts
function minMax(nums: number[]): [number, number] {
  return [Math.min(...nums), Math.max(...nums)];
}
const [menor, maior] = minMax([3, 9, 1]); // 1 e 9
```

Útil pra devolver dois valores rápido. Com mais de dois ou três, prefira um objeto: `{ menor, maior }` diz o que é cada coisa, `[1, 9]` não.

E dois tipos de retorno de função:

```ts
function log(msg: string): void {     // faz algo, não devolve nada útil
  console.log(msg);
}

function falhar(msg: string): never { // nunca termina normalmente: sempre lança erro
  throw new Error(msg);
}
```

O **`void`** é o comum. O **`never`** é o tipo de algo que não pode acontecer: uma função que nunca chega ao fim, ou um caso que o TypeScript prova ser impossível (você vai usar isso pra garantir que um `switch` tratou todos os casos, em [[Union Types e Narrowing]]).

## Resumo

- Dado de fora é `unknown`: confira antes de usar. `any` desliga a checagem e se espalha; `as` não confere nada.
- Anote parâmetros e retornos; deixe a inferência no resto. Lista que nasce vazia precisa de anotação.
- Tipos literais (`"baixa" | "alta"`) transformam erro de digitação em erro de compilação.
- `as const` + `(typeof LISTA)[number]`: escreva os valores uma vez só.
- `void` não devolve nada útil; `never` nunca acontece.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/tipos/`.

**Desafio (35 min).** O quadro de tarefas do time tem três colunas e uma tela de estatísticas. Em `praticas/tipos/quadro.ts` (num projeto com `strict: true`), escreva, **sem nenhum `any` e sem nenhum `as`** (o `as const` é permitido):

1. `type Status` com `"a fazer"`, `"fazendo"` e `"feito"`, derivado de uma lista com `as const`;
2. `avancar(status: Status): Status`, que leva de "a fazer" pra "fazendo", de "fazendo" pra "feito", e mantém "feito";
3. `lerNumeros(texto: string): number[]`, que recebe algo como `"3,7,x,10"` e devolve só os números válidos;
4. `estatisticas(nums: number[]): [number, number, number]`, com mínimo, máximo e média.

> [!todo] Pronto quando
> - `avancar("feito")` devolve `"feito"` e `avancar("feitto")` dá erro de compilação;
> - `lerNumeros("3,7,x,10")` devolve `[3, 7, 10]`;
> - `estatisticas([3, 7, 10])` devolve `[3, 10, 6.666...]`;
> - `npx tsc --noEmit` passa sem erro, e uma busca por `any` e por ` as ` no arquivo só acha o `as const`.

> [!tip]- Dica
> Em `lerNumeros`, transforme com `Number` e filtre com `Number.isFinite`, que descarta o `NaN` do `"x"`. Em `avancar`, um `switch` com os três casos resolve.

> [!success]- Solução
> ```ts
> // quadro.ts — rode com: npx tsx quadro.ts
> const STATUS = ["a fazer", "fazendo", "feito"] as const;
> type Status = (typeof STATUS)[number];
>
> function avancar(status: Status): Status {
>   switch (status) {
>     case "a fazer": return "fazendo";
>     case "fazendo": return "feito";
>     case "feito":   return "feito";
>   }
> }
>
> function lerNumeros(texto: string): number[] {
>   return texto
>     .split(",")
>     .map((parte) => Number(parte.trim())) // "x" vira NaN
>     .filter((n) => Number.isFinite(n));   // tira NaN e Infinity
> }
>
> function estatisticas(nums: number[]): [number, number, number] {
>   const soma = nums.reduce((acc, n) => acc + n, 0);
>   return [Math.min(...nums), Math.max(...nums), soma / nums.length];
> }
>
> console.log(avancar("feito"));                  // "feito"
> console.log(lerNumeros("3,7,x,10"));            // [3, 7, 10]
> console.log(estatisticas(lerNumeros("3,7,10"))); // [3, 10, 6.666666666666667]
> ```
> O `switch` não precisa de `default`: o TypeScript sabe que os três casos cobrem todo o `Status`. O erro mais comum é filtrar com `!isNaN(n)` ou `n !== NaN`; o segundo nunca funciona, porque `NaN` não é igual a nada, nem a si mesmo. (Uma lista vazia em `estatisticas` daria `Infinity` e `NaN`; tratar isso é um bom extra.)

## Me teste

> [!question]- Quando anotar o tipo e quando deixar a inferência?
> Anote parâmetros e retornos de função, e variáveis declaradas sem valor ou listas que nascem vazias. No resto, como `const xp = 120`, a inferência já acerta o tipo.

> [!question]- O que é um tipo literal, e que bug ele evita?
> Um tipo que aceita só valores específicos, como `"baixa" | "alta"`. Ele transforma erro de digitação (`"Alta"`, `"media"`) em erro de compilação, em vez de um bug silencioso rodando.

> [!question]- Pra que serve `as const` numa lista?
> Pra manter cada valor como literal e a lista somente leitura. Assim você deriva o tipo com `(typeof LISTA)[number]` e usa a mesma lista no tipo e nas mensagens.

> [!question]- Qual a diferença entre `void` e `never` no retorno de uma função?
> `void`: a função termina, mas não devolve nada útil. `never`: ela nunca termina normalmente, porque sempre lança um erro.

> [!question]+ Você recebeu o corpo de uma requisição e ainda não validou. Qual tipo usar?
> - a) `unknown`, e conferir antes de usar
> - b) `any`, porque aceita qualquer coisa
> - c) `as Usuario`, porque a API sempre manda certo
> - d) `object`, porque é sempre um objeto
>
> > [!check]- Resposta
> > **a)** Dado de fora é `unknown`: o TypeScript obriga a conferir antes de usar. A b) é a tentação comum: `any` desliga a checagem e se espalha. A c) só afirma, não confere: se vier diferente, quebra rodando.

> [!question]+ O que `JSON.parse(texto) as Tarefa` faz quando o JSON não tem o campo `titulo`?
> - a) Lança um erro na hora do `as`
> - b) Preenche `titulo` com `undefined` e avisa no console
> - c) Não reclama: o `as` não confere nada, e o erro aparece depois, ao usar `titulo`
> - d) Converte o objeto pro formato de `Tarefa`
>
> > [!check]- Resposta
> > **c)** O `as` só afirma o tipo pro compilador; não roda nenhuma checagem. A d) é a confusão mais comum: `as` não converte nada.

## Consulta rápida

| Tipo | Exemplo |
|---|---|
| Primitivos | `string`, `number`, `boolean` |
| Array | `string[]` ou `Array<string>` |
| Tupla | `[number, number]` |
| Literal | `"baixa" \| "alta"` |
| Derivar de uma lista | `(typeof LISTA)[number]` com `as const` |
| Desconhecido | `unknown` (confira antes) |
| Sem retorno | `void` |
| Impossível | `never` |

- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html): a referência oficial de tudo desta nota, com mais exemplos.
- [TypeScript: Playground](https://www.typescriptlang.org/play): teste um tipo no navegador e passe o mouse pra ver o que o TypeScript inferiu.

## Conexões

**Antes:** [[Configurando um Projeto TypeScript]], [[Variáveis e Tipos de Dados]] · **Depois:** [[Objetos e Arrays no JavaScript]] · **Relacionados:** [[Union Types e Narrowing]], [[Interfaces e Type Aliases]], [[Linter]]
