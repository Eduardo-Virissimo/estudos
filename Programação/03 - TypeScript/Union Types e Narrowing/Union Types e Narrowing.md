---
tipo: nota
importancia: alta
tempo: 1h20
revisao: 15 min
pre-requisitos:
  - "[[Interfaces e Type Aliases]]"
  - "[[null e undefined]]"
proximo: "[[Módulos ES (import e export)]]"
relacionados:
  - "[[Tipos Básicos do TypeScript]]"
  - "[[Validação com Zod]]"
  - "[[Generics]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Union Types e Narrowing

> [!abstract] Por que isso importa
> Um bug clássico de front-end: a tela mostra o "carregando" **e** a mensagem de erro ao mesmo tempo. Um clássico de back-end: tratar a resposta de uma API como sucesso quando ela veio com erro. Os dois somem quando o tipo descreve cada situação separadamente. Uniões discriminadas aparecem em todo código TypeScript sério, de reducers no React a parsers de CLI, e são assunto recorrente em entrevista.

**Ao final, você consegue:**
- usar um valor `A | B` com segurança, estreitando com `typeof`, `in`, `instanceof` e `Array.isArray`;
- modelar estados (carregando, sucesso, erro) como união discriminada, sem combinações impossíveis;
- fazer o compilador apontar todo `switch` que esqueceu um caso novo, com `never`.

## Um entre vários

Um **union type** diz que um valor pode ser **um entre vários tipos**:

```ts
let id: string | number;
id = 42;     // ok
id = "a42";  // ok
id = true;   // erro: Type 'boolean' is not assignable to type 'string | number'.
```

O `|` se lê "ou". Isso aparece o tempo todo: um id que vem como texto ou número, uma função que aceita um item ou uma lista, um campo que pode estar vazio (`string | undefined`, como em [[null e undefined]]).

O detalhe que muda tudo: com uma união, você só pode usar o que é **comum a todos** os tipos dela.

```ts
function mostrar(id: string | number) {
  return id.toUpperCase();
  // erro: Property 'toUpperCase' does not exist on type 'string | number'.
}
```

Faz sentido: se o `id` for número, `toUpperCase` não existe e o programa quebraria. O TypeScript não deixa você arriscar. Antes de usar, você descobre qual é.

## Fazendo a pergunta certa

**Narrowing** (estreitar) é fazer uma pergunta que reduz as possibilidades. Dentro do bloco, o TypeScript sabe a resposta:

```ts
function mostrar(id: string | number) {
  if (typeof id === "string") {
    return id.toUpperCase(); // aqui id é string
  }
  return id.toFixed(0);      // aqui só sobrou number
}
```

Repare no segundo `return`: você não perguntou "é número?". Se não é string e só havia duas opções, **só pode** ser number. O TypeScript deduz sozinho, como um detetive eliminando suspeitos.

Cada situação tem a sua pergunta:

```ts
// existe? (tira o undefined)
function saudar(nome: string | undefined) {
  if (!nome) return "Olá!";
  return `Olá, ${nome}`;            // aqui nome é string
}

// é um erro de verdade? (instanceof)
function mensagem(erro: unknown) {
  if (erro instanceof Error) return erro.message;
  return String(erro);
}

// é uma lista?
function normalizar(x: string | string[]): string[] {
  return Array.isArray(x) ? x : [x];
}

// tem esta propriedade? (in)
type Admin = { nome: string; permissoes: string[] };
type Visitante = { nome: string };
function podeEditar(u: Admin | Visitante) {
  return "permissoes" in u && u.permissoes.includes("editar"); // depois do in, u é Admin
}
```

> [!warning] Erro comum
> `typeof null` dá `"object"`, por um erro da primeira versão do JavaScript que nunca foi corrigido. Então `typeof x === "object"` deixa o `null` passar, e o `x.campo` seguinte quebra. Pra checar objeto de verdade: `typeof x === "object" && x !== null`.

> [!warning] Erro comum
> Pular a pergunta com `as`: `(r as { dados: string[] }).dados` compila sem conferir nada, e quebra rodando se `r` não tiver `dados`. O `as` só afirma. Pergunte de verdade, com `if` ou `switch`.

## A tela que não pode estar em dois estados

Agora o bug do começo. O jeito ingênuo de modelar uma tela que busca dados:

```ts
// Permite estados impossíveis
type ResultadoRuim = { carregando: boolean; dados?: string[]; erro?: string };
```

Nada impede `carregando: true` **e** `erro: "falhou"` ao mesmo tempo, ou um sucesso sem dados. O tipo aceita combinações sem sentido, e o código que usa vira uma pilha de `if` tentando adivinhar qual está acontecendo.

A **união discriminada** muda a abordagem: descreve **cada situação separadamente**, com um campo em comum de valor fixo, o **discriminante**, que diz qual é:

```ts
type Resultado =
  | { status: "carregando" }
  | { status: "sucesso"; dados: string[] }
  | { status: "erro"; mensagem: string };

function render(r: Resultado): string {
  switch (r.status) {
    case "carregando": return "Carregando...";
    case "sucesso":    return r.dados.join(", "); // dados só existe aqui
    case "erro":       return `Erro: ${r.mensagem}`; // mensagem só existe aqui
  }
}
```

Agora o estado impossível **nem pode ser escrito**: não existe jeito de montar um `Resultado` carregando e com erro. E dentro de cada `case`, o TypeScript sabe quais campos existem: `r.dados` no caso de erro dá erro de compilação.

Pra funcionar, o discriminante precisa ter valores **literais** (`"sucesso"`, `"erro"`). Se o campo for só `status: string`, o TypeScript não consegue separar os casos.

## O compilador avisa quando falta um caso

Dá pra ir um passo além e fazer o TypeScript garantir que **nenhum caso ficou de fora**:

```ts
function render(r: Resultado): string {
  switch (r.status) {
    case "carregando": return "Carregando...";
    case "sucesso":    return r.dados.join(", ");
    case "erro":       return `Erro: ${r.mensagem}`;
    default: {
      const impossivel: never = r; // só compila se não sobrou nenhum caso
      return impossivel;
    }
  }
}
```

O `never` é o tipo de algo que não pode existir. Com todos os casos tratados, não sobra nada pro `default`, `r` ali é `never`, e a linha compila. Meses depois, alguém adiciona `{ status: "vazio" }` e esquece de tratar. Agora sobra esse caso, ele não é `never`, e o TypeScript dá erro **exatamente nessa linha**: `Type '{ status: "vazio"; }' is not assignable to type 'never'.` Na prática, adicionou uma variante, e o compilador te entrega a lista de todos os `switch` que precisam ser atualizados.

## Exemplo completo: os comandos do terminal

O texto que chega do terminal é bagunçado: comando inexistente, id que não é número, título vazio. Um padrão excelente é transformar esse texto **uma vez só** numa união discriminada, e deixar o resto do programa trabalhar com dados limpos:

```ts
type Comando =
  | { tipo: "add"; titulo: string }
  | { tipo: "done"; id: number }
  | { tipo: "list" }
  | { tipo: "invalido"; motivo: string };

function interpretar(args: string[]): Comando {
  const [cmd, ...resto] = args;
  if (cmd === "list") return { tipo: "list" };
  if (cmd === "add") {
    const titulo = resto.join(" ").trim();
    return titulo ? { tipo: "add", titulo } : { tipo: "invalido", motivo: "título vazio" };
  }
  if (cmd === "done") {
    const id = Number(resto[0]);
    return Number.isInteger(id) ? { tipo: "done", id } : { tipo: "invalido", motivo: "id inválido" };
  }
  return { tipo: "invalido", motivo: `comando desconhecido: ${cmd ?? "(nenhum)"}` };
}

const c = interpretar(process.argv.slice(2));
switch (c.tipo) {
  case "add":      console.log(`Adicionando "${c.titulo}"`); break;
  case "done":     console.log(`Concluindo #${c.id}`); break;
  case "list":     console.log("Listando..."); break;
  case "invalido": console.error(c.motivo); process.exitCode = 1; break;
}
```

Toda a bagunça fica no `interpretar`. Depois dele, o `switch` não confere mais nada: no caso `"done"`, `c.id` é garantidamente um inteiro.

> [!info]- Aprofundamento: o seu próprio type guard
> Você pode escrever funções que estreitam, com o retorno especial `x is Tipo`:
> ```ts
> type Tarefa = { titulo: string; concluida: boolean };
>
> function ehTarefa(x: unknown): x is Tarefa {
>   return typeof x === "object" && x !== null
>     && "titulo" in x && typeof x.titulo === "string"
>     && "concluida" in x && typeof x.concluida === "boolean";
> }
>
> const dado: unknown = JSON.parse(texto);
> if (ehTarefa(dado)) console.log(dado.titulo); // aqui dado é Tarefa
> ```
> Isso se chama **type guard**: "se devolver `true`, trate o valor como `Tarefa`". Bibliotecas como a da nota [[Validação com Zod]] fazem isso por você, sem escrever cada checagem à mão.

## Resumo

- União discriminada: cada situação é uma variante com um campo literal (`status`, `tipo`); estados impossíveis nem compilam.
- `A | B` só deixa usar o que é comum aos dois, até você perguntar qual é.
- `typeof`, `in`, `instanceof`, `Array.isArray` e `if (!x)` estreitam o tipo dentro do bloco. Cuidado: `typeof null === "object"`.
- `const impossivel: never = r` no `default` faz o compilador apontar o caso esquecido.
- Transforme a entrada bagunçada numa união uma vez só; o resto do código trabalha com dados limpos.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/download/`.

**Desafio (40 min).** Você está fazendo o indicador de downloads de um app. Em `praticas/download/download.ts`, modele o estado com uma união discriminada de quatro variantes: `"pendente"`; `"baixando"`, com `progresso: number` (0 a 100); `"concluido"`, com `caminho: string`; e `"falhou"`, com `erro: string` e `tentativas: number`. Escreva:

1. `descrever(d: Download): string`, com `switch` e a checagem exaustiva com `never`;
2. `avancar(d: Download): Download`, que simula o próximo passo: pendente → baixando 0% → +25% a cada chamada → concluído (com um caminho qualquer) ao chegar em 100.

Por fim, o teste de verdade: adicione a variante `"cancelado"` e veja o compilador apontar onde falta tratar.

> [!todo] Pronto quando
> - chamar `avancar` em sequência a partir de `{ status: "pendente" }` e imprimir `descrever` mostra pendente, 0%, 25%, 50%, 75% e concluído;
> - ao adicionar `"cancelado"`, `npx tsc --noEmit` mostra erro na linha do `never` em `descrever` (e em `avancar`, se ela também tiver checagem);
> - depois de tratar `"cancelado"`, o `tsc` passa sem erros.

> [!tip]- Dica
> No `avancar`, o caso `"baixando"` decide: se `progresso + 25` chegar a 100, devolve `concluido`; senão, devolve um novo `baixando` com o progresso somado. `concluido` e `falhou` devolvem o próprio `d`.

> [!success]- Solução
> ```ts
> // download.ts — rode com: npx tsx download.ts
> type Download =
>   | { status: "pendente" }
>   | { status: "baixando"; progresso: number }
>   | { status: "concluido"; caminho: string }
>   | { status: "falhou"; erro: string; tentativas: number };
>
> function descrever(d: Download): string {
>   switch (d.status) {
>     case "pendente":  return "Na fila";
>     case "baixando":  return `Baixando: ${d.progresso}%`;
>     case "concluido": return `Salvo em ${d.caminho}`;
>     case "falhou":    return `Falhou (${d.tentativas}x): ${d.erro}`;
>     default: {
>       const impossivel: never = d; // erro aqui se faltar um case
>       return impossivel;
>     }
>   }
> }
>
> function avancar(d: Download): Download {
>   switch (d.status) {
>     case "pendente": return { status: "baixando", progresso: 0 };
>     case "baixando": {
>       const progresso = d.progresso + 25;
>       return progresso >= 100
>         ? { status: "concluido", caminho: "~/Downloads/arquivo.zip" }
>         : { status: "baixando", progresso };
>     }
>     case "concluido":
>     case "falhou":
>       return d; // estados finais não mudam
>     default: {
>       const impossivel: never = d;
>       return impossivel;
>     }
>   }
> }
>
> let d: Download = { status: "pendente" };
> for (let i = 0; i < 6; i++) {
>   console.log(descrever(d));
>   d = avancar(d);
> }
> ```
> Ao adicionar `| { status: "cancelado" }`, os dois `default` acusam `Type '{ status: "cancelado"; }' is not assignable to type 'never'.`. O erro mais comum é colocar `default: return "?"` sem o `never`: compila, mas esconde o caso esquecido pra sempre.

No [[Gerenciador de Tarefas no Terminal]], o `cli.ts` faz exatamente o `interpretar` desta nota: transforma `process.argv` num `Comando` (união discriminada), e o `main.ts` decide com um `switch` exaustivo.

## Me teste

> [!question]- O que é narrowing?
> É o TypeScript deduzir um tipo mais específico dentro de um bloco, depois de uma checagem como `typeof`, `in`, `instanceof`, `Array.isArray` ou `if (!x)`.

> [!question]- Por que `{ carregando: boolean; dados?: string[]; erro?: string }` é pior que uma união discriminada?
> Porque permite estados impossíveis, como carregando e com erro ao mesmo tempo, ou sucesso sem dados. A união discriminada descreve cada situação separadamente, e essas combinações nem compilam.

> [!question]- Pra que serve `const impossivel: never = r` no `default` de um `switch`?
> Pra garantir que todos os casos foram tratados. Se alguém adicionar uma variante e não tratar, sobra um tipo que não é `never`, e o compilador dá erro naquela linha.

> [!question]- Por que `typeof x === "object"` não basta pra saber se `x` é um objeto?
> Porque `typeof null` também dá `"object"`. Complete com `&& x !== null`.

> [!question]+ `function f(x: string | number) { if (typeof x === "string") { ... } else { ... } }`. Qual o tipo de `x` dentro do `else`?
> - a) `string | number`
> - b) `unknown`
> - c) `number`
> - d) `never`
>
> > [!check]- Resposta
> > **c)** Se não é string e só havia string ou number, sobrou number: o TypeScript elimina as opções sozinho. A a) é a confusão comum de achar que só o `if` estreita; o `else` também.

> [!question]+ Uma união discriminada usa `status: string` em todas as variantes. O que acontece no `switch (r.status)`?
> - a) Funciona igual, o TypeScript descobre os valores
> - b) O TypeScript não consegue separar as variantes, porque o discriminante precisa ser literal
> - c) Dá erro de sintaxe no `switch`
> - d) Funciona, mas só com `if`, não com `switch`
>
> > [!check]- Resposta
> > **b)** O discriminante precisa de valores literais fixos, como `"sucesso"` e `"erro"`. Com `string`, qualquer texto serve pra qualquer variante, e o TypeScript não tem como saber qual é. A a) é o que muita gente supõe.

## Consulta rápida

| Sintaxe | Estreita para |
|---|---|
| `typeof x === "string"` | Primitivos |
| `x instanceof Error` | Instância de uma classe |
| `"campo" in x` | Objeto que tem o campo |
| `Array.isArray(x)` | Array |
| `if (!x) return` | Tira `null`, `undefined` e valores falsos |
| `switch (x.tipo)` | Variante da união discriminada |
| `const n: never = x` | Checagem exaustiva |
| `(x: unknown): x is T` | Type guard próprio |

- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html): todas as formas de estreitar, incluindo uniões discriminadas e a checagem com `never`.

## Conexões

**Antes:** [[Interfaces e Type Aliases]], [[null e undefined]] · **Depois:** [[Módulos ES (import e export)]] · **Relacionados:** [[Tipos Básicos do TypeScript]], [[Validação com Zod]], [[Generics]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
