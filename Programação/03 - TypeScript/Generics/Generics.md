---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Interfaces e Type Aliases]]"
  - "[[Funções]]"
proximo: "[[Utility Types]]"
relacionados:
  - "[[Union Types e Narrowing]]"
  - "[[Classes no TypeScript]]"
  - "[[Repository]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Generics

> [!abstract] Por que isso importa
> Toda biblioteca que você usa é tipada com generics: `useState<T>` no React, `Promise<T>` no Node, o retorno de um cliente HTTP. No trabalho, você vai **ler** muito mais generics do que escrever, e entender o `<T>` é o que transforma uma mensagem de erro de tipo de enigma em pista. Quando precisar escrever um utilitário reaproveitável, é ele que evita o `any`, que um revisor de PR sempre aponta.

**Ao final, você consegue:**
- escrever uma função genérica que mantém o tipo da entrada até a saída, sem `any`;
- restringir um parâmetro de tipo com `extends` (por exemplo, "qualquer coisa que tenha `id`");
- ler assinaturas como `Promise<T>`, `Map<K, V>` e `<K extends keyof T>` nas bibliotecas.

## Uma variável pra tipos

Você quer uma função que devolve o primeiro item de uma lista. De qualquer lista: de textos, de números, de tarefas. Com `string[]`, só serve pra texto. Com `any`, aceita tudo, mas olhe o que acontece:

```ts
function primeiroAny(lista: any[]): any {
  return lista[0];
}

const a = primeiroAny(["x", "y"]); // any: o TypeScript esqueceu que era texto
a.toFixed();                       // compila... e quebra rodando: a.toFixed is not a function
```

Entrou uma lista de textos e saiu "qualquer coisa". Os **generics** resolvem isso: a função serve pra qualquer tipo **sem perder a checagem**.

```ts
function primeiro<T>(lista: T[]): T | undefined {
  return lista[0];
}

const b = primeiro(["x", "y"]); // string | undefined
b?.toFixed();                   // erro: Property 'toFixed' does not exist on type 'string'.
const c = primeiro([1, 2, 3]);  // number | undefined
```

O `<T>` é um **parâmetro de tipo**: uma variável que guarda um tipo em vez de um valor. A assinatura se lê "recebe uma lista de `T` e devolve um `T` (ou `undefined`, se a lista estiver vazia)". A cada chamada, o TypeScript **descobre o `T` sozinho** pelo argumento: passou `["x", "y"]`, então `T` é `string`.

Pense numa caixa de transporte. Com `any`, a caixa não tem etiqueta. Com generic, a etiqueta **acompanha o conteúdo** do começo ao fim. Daí sai o critério de quando usar: generics servem pra **ligar a entrada à saída**. Se o tipo do que entra decide o tipo do que sai, é caso de generic.

Pode haver mais de um parâmetro de tipo. Os nomes são convenção: `T` de *type*, `K` de *key*, `V` de *value*, `R` de *return*.

```ts
function mapear<T, R>(lista: T[], fn: (item: T) => R): R[] {
  const saida: R[] = [];
  for (const item of lista) saida.push(fn(item));
  return saida;
}

mapear([1, 2], (n) => `#${n}`); // string[]: entrou T = number, saiu R = string
```

> [!warning] Erro comum
> Passar o tipo na chamada sem precisar: `primeiro<string>(["a"])` é redundante, porque o TypeScript deduz. Passe explícito só quando ele não tem de onde deduzir, como numa coleção criada vazia: `new Map<string, number>()`. E um generic que aparece uma vez só (`function f<T>(x: T): void`) não liga nada a nada: é um `unknown` mais complicado.

## Qualquer tipo, desde que tenha isto

Às vezes o `T` não pode ser **qualquer** coisa. Se a função usa `.id`, o `T` precisa ter `id`, e o TypeScript recusa usar uma propriedade que ele não sabe se existe. O **`extends`** diz: "qualquer tipo, **desde que** tenha isto".

```ts
interface Tarefa { id: number; titulo: string; concluida: boolean }
interface Usuario { id: number; nome: string }

function porId<T extends { id: number }>(lista: T[], id: number): T | undefined {
  return lista.find((x) => x.id === id);
}

porId(tarefas, 1);  // Tarefa | undefined
porId(usuarios, 1); // Usuario | undefined
porId([10, 20], 1); // erro: number não tem a propriedade id
```

Uma função só serve pra tarefas, usuários, produtos, e devolve o tipo certo de cada um. É o uso de restrição que você mais vai ver em código de time.

O mesmo vale pra **tipos** genéricos. Este é um dos mais úteis, pra representar uma operação que pode dar certo ou errado sem lançar exceção:

```ts
type Resultado<T> =
  | { ok: true; valor: T }
  | { ok: false; erro: string };

function dividir(a: number, b: number): Resultado<number> {
  return b === 0 ? { ok: false, erro: "divisão por zero" } : { ok: true, valor: a / b };
}

const r = dividir(10, 2);
if (r.ok) console.log(r.valor); // dentro do if, o TypeScript sabe que existe valor
else console.error(r.erro);
```

O `if (r.ok)` é o narrowing de [[Union Types e Narrowing]]: depois dele, o TypeScript sabe qual dos dois formatos você tem.

## Os generics que você já usa

Agora você vai reconhecer generics em todo canto. O que está entre `< >` preenche o `T`:

```ts
const nomes: Array<string> = [];              // o mesmo que string[]
const xp = new Map<string, number>();         // chave texto, valor número
async function buscar(): Promise<Tarefa> { /* ... */ } // uma Tarefa que ainda vai chegar
```

Classes também aceitam parâmetro de tipo. Um repositório em memória que serve pra qualquer coisa com `id`:

```ts
class RepositorioMemoria<T extends { id: number }> {
  #itens = new Map<number, T>();

  salvar(item: T): void { this.#itens.set(item.id, item); }
  buscar(id: number): T | undefined { return this.#itens.get(id); }
  listar(): T[] { return [...this.#itens.values()]; }
}

const repoTarefas = new RepositorioMemoria<Tarefa>();
repoTarefas.salvar({ id: 1, titulo: "Estudar", concluida: false });

const repoUsuarios = new RepositorioMemoria<Usuario>();
repoUsuarios.salvar({ id: 1, titulo: "x" }); // erro: 'titulo' does not exist in type 'Usuario'
```

Uma classe escrita uma vez, tipada certinho pra cada uso. É a base do padrão [[Repository]], que aparece no Estágio 3.

> [!info]- Aprofundamento: `keyof` e `T[K]`
> `keyof Tarefa` é a união das chaves: `"id" | "titulo" | "concluida"`. Junto com generics, dá funções que só aceitam chaves que existem:
> ```ts
> function pegar<T, K extends keyof T>(obj: T, chave: K): T[K] {
>   return obj[chave];
> }
> pegar(tarefa, "titulo"); // string
> pegar(tarefa, "prazo");  // erro: '"prazo"' is not assignable to parameter of type 'keyof Tarefa'
> ```
> `T[K]` é "o tipo da propriedade `K` dentro de `T`". Você vai ver muito isso nas tipagens de bibliotecas e nos [[Utility Types]].

Um aviso pra fechar: generic bom deixa o código mais **fácil de usar**, não mais impressionante de ler. Se aparecer um `<T extends keyof U[K]>` de três níveis no seu código, provavelmente o design pode ser mais simples.

## Resumo

- Generics ligam a entrada à saída: entrou `T`, sai `T`. O `any` perde o tipo no caminho.
- O TypeScript descobre o `T` pelo argumento; passe explícito só quando ele não tem de onde deduzir (`new Map<string, number>()`).
- `<T extends X>` restringe: qualquer tipo, desde que tenha o que você precisa.
- `Array<T>`, `Promise<T>` e `Map<K, V>` são generics que você já usa.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/generics/`.

**Desafio (35 min).** Você vai criar dois utilitários genéricos pra reaproveitar em todo projeto, em `praticas/generics/util.ts`. O primeiro, `agruparPor(lista, chave)`, recebe uma lista e uma função que diz a chave de cada item, e devolve um objeto com os itens agrupados. O segundo, `tentar(fn)`, roda uma função e devolve um `Resultado<T>`: `{ ok: true, valor }` se deu certo, `{ ok: false, erro }` se lançou exceção. Teste com uma lista de tarefas que têm `prioridade: "baixa" | "media" | "alta"`.

> [!todo] Pronto quando
> - passando o mouse sobre `agruparPor(tarefas, (t) => t.prioridade).alta`, o editor mostra `Tarefa[] | undefined`;
> - `tentar(() => JSON.parse("{quebrado"))` devolve `{ ok: false, erro: "..." }` sem derrubar o programa;
> - `npx -p typescript tsc --noEmit --strict --target es2022 util.ts` termina sem erro, e não há nenhum `any` no arquivo.

> [!tip]- Dica
> Pra chave do agrupamento, use `K extends PropertyKey` (o tipo de tudo que pode ser chave de objeto: `string | number | symbol`). O retorno pode ser `Partial<Record<K, T[]>>`: "um objeto com chaves `K` e listas de `T`, onde nem toda chave precisa existir".

> [!success]- Solução
> ```ts
> type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };
>
> // T = o tipo do item; K = o tipo da chave (ex.: "baixa" | "media" | "alta")
> export function agruparPor<T, K extends PropertyKey>(
>   lista: T[],
>   chave: (item: T) => K,
> ): Partial<Record<K, T[]>> {
>   const grupos: Partial<Record<K, T[]>> = {};
>   for (const item of lista) {
>     const k = chave(item);
>     (grupos[k] ??= []).push(item); // cria a lista na primeira vez
>   }
>   return grupos;
> }
>
> // O T vem do retorno da função que você passa
> export function tentar<T>(fn: () => T): Resultado<T> {
>   try {
>     return { ok: true, valor: fn() };
>   } catch (erro) {
>     return { ok: false, erro: erro instanceof Error ? erro.message : String(erro) };
>   }
> }
>
> // Teste
> type Tarefa = { id: number; titulo: string; prioridade: "baixa" | "media" | "alta" };
> const tarefas: Tarefa[] = [
>   { id: 1, titulo: "Estudar generics", prioridade: "alta" },
>   { id: 2, titulo: "Revisar PR", prioridade: "alta" },
>   { id: 3, titulo: "Ler a doc", prioridade: "baixa" },
> ];
> console.log(agruparPor(tarefas, (t) => t.prioridade)); // { alta: [...2 itens], baixa: [...1 item] }
> console.log(tentar(() => JSON.parse("{quebrado")));    // { ok: false, erro: "..." }
> ```
> Funciona porque o `T` e o `K` são deduzidos dos argumentos, então o retorno já sai tipado. O erro mais comum é declarar o retorno como `Record<K, T[]>` sem o `Partial`: o tipo promete que toda prioridade tem lista, e `grupos.media.length` compila mas quebra rodando, porque não há tarefa média.

No [[Estruturas de Dados do Zero]], a pilha, a fila e a hash table são classes genéricas: `Pilha<T>`, `Fila<T>`, `HashTable<K, V>`.

## Me teste

> [!question]- Por que generics são melhores que `any`?
> Porque mantêm o tipo: o que entra decide o que sai, e o TypeScript continua checando. O `any` desliga a checagem e deixa passar erros que só aparecem rodando.

> [!question]- O que faz `<T extends { id: number }>`?
> Restringe o `T`: aceita qualquer tipo, desde que tenha a propriedade `id` do tipo `number`. Assim a função pode usar `item.id` com segurança.

> [!question]- Quando vale passar o tipo explicitamente, como em `f<string>(...)`?
> Só quando o TypeScript não consegue deduzir, como numa coleção criada vazia: `new Map<string, number>()`. Nos outros casos, ele descobre pelo argumento.

> [!question]- Cite três generics que você já usa sem perceber.
> `Array<T>` (o mesmo que `T[]`), `Promise<T>` e `Map<K, V>`. Também valem `Set<T>` e `Record<K, V>`.

> [!question]+ `function primeiro<T>(lista: T[]): T | undefined`. Qual o tipo de `primeiro(["a", "b"])`?
> - a) `any`
> - b) `T`
> - c) `string[]`
> - d) `string | undefined`
>
> > [!check]- Resposta
> > **d)** O TypeScript deduz `T = string` pelo argumento, e o retorno é `T | undefined`. A c) é a confusão comum: `T` é o tipo de **um item**, não da lista inteira.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `function f<T>(x: T): T` | Função genérica |
| `type R<T> = { valor: T }` | Tipo genérico |
| `class C<T> { }` | Classe genérica |
| `<T extends X>` | Restrição: T precisa ter o formato de X |
| `keyof T` / `T[K]` | As chaves de T / o tipo da chave K |
| `new Map<string, number>()` | Passar o tipo explicitamente |

- [TypeScript Handbook: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html): vai do básico às classes genéricas, com exemplos curtos.

## Conexões

**Antes:** [[Interfaces e Type Aliases]], [[Funções]] · **Depois:** [[Utility Types]] · **Relacionados:** [[Union Types e Narrowing]], [[Classes no TypeScript]], [[Repository]] · **Projeto:** [[Estruturas de Dados do Zero]]
