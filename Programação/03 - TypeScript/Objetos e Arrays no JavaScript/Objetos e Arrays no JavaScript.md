---
tipo: nota
importancia: alta
tempo: 1h20
revisao: 15 min
pre-requisitos:
  - "[[Tipos Básicos do TypeScript]]"
  - "[[Funções]]"
proximo: "[[Map e Set no JavaScript]]"
relacionados:
  - "[[Arrays]]"
  - "[[Interfaces e Type Aliases]]"
  - "[[JSON]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Objetos e Arrays no JavaScript

> [!abstract] Por que isso importa
> Abra qualquer PR de um time de TypeScript: a maior parte do código é pegar uma lista que veio da API, filtrar, transformar e devolver um objeto novo. `map`, `filter`, spread e desestruturação aparecem em quase toda função, e o bug de "mudei aqui e mudou lá" é um clássico de entrevista. Dominar isto é o que faz você escrever o código do dia a dia sem consultar.

**Ao final, você consegue:**
- prever quando duas variáveis apontam pro mesmo objeto e copiar com spread ou `structuredClone`;
- atualizar um item numa lista sem alterar a original, no padrão `map` + spread;
- trocar laços `for` por `map`, `filter`, `find`, `reduce` e `toSorted`, sem cair nas armadilhas de cada um.

## Variáveis guardam o endereço, não o objeto

Tente prever o que este código mostra:

```ts
const a = { xp: 10 };
const b = a;
b.xp = 99;
console.log(a.xp); // ?
```

Quase todo mundo responde `10` na primeira vez. O resultado é `99`. O `a` mudou sem você tocar nele.

O motivo: uma variável **não guarda o objeto**, guarda o **endereço** de onde ele está na memória. Pense num endereço escrito num papel. `const b = a` não constrói uma casa nova: copia o **papel**. Agora há dois papéis apontando pra mesma casa, e quem pinta a parede pinta pra todo mundo. Isso se chama passar **por referência**.

Com números e textos isso não acontece: eles são copiados de verdade. Mas objetos e arrays, sempre que vão pra outra variável ou pra uma função, levam só o endereço. Por isso uma função que faz `lista.push(...)` no parâmetro está mexendo na lista de quem chamou.

Pra copiar de verdade, construa uma casa nova:

```ts
const c = { ...a };   // objeto novo, com as mesmas propriedades
c.xp = 1;
console.log(a.xp);    // 99: o original não mudou
```

> [!warning] Erro comum
> O `{ ...a }` copia só o **primeiro nível**. Se o objeto tem uma lista dentro, como `tags`, a cópia aponta pra **mesma** lista: copiou a casa, mas a garagem continua compartilhada. `copia.tags.push("x")` muda o original. Pra copiar tudo, inclusive o que está aninhado, use `structuredClone(a)`.

## Espalhar pra criar versões novas

Os três pontinhos (`...`), o **spread**, tiram tudo de dentro de um objeto ou lista e espalham num novo. São a ferramenta pra criar versões novas sem mexer na original:

```ts
const tarefa = { id: 1, titulo: "Estudar", xp: 50, feita: false };

const atualizada = { ...tarefa, xp: 80 };  // copia tudo, depois sobrescreve o xp
const comNova = [...tarefas, novaTarefa];  // um "push" que não altera a lista original
const juntas = [...listaA, ...listaB];     // junta duas listas
```

A ordem importa: em `{ ...tarefa, xp: 80 }`, o spread copia primeiro e o `xp: 80` sobrescreve depois. A `tarefa` continua com `xp: 50`.

Por que não alterar direto, que é mais curto? Por causa da seção anterior: alterar o original afeta todo mundo que tem o endereço dele, inclusive partes do programa que você nem lembra. Criar uma versão nova é mais seguro, e é exatamente assim que o React detecta mudanças.

O padrão que você vai escrever centenas de vezes é **atualizar um item numa lista**:

```ts
type Tarefa = { id: number; titulo: string; xp: number; feita: boolean };

const concluir = (lista: Tarefa[], id: number): Tarefa[] =>
  lista.map((t) => (t.id === id ? { ...t, feita: true } : t));
```

Leia assim: "pra cada tarefa, se for a do id, devolva uma cópia com `feita: true`; senão, devolva ela mesma". A lista original fica intacta e você recebe uma nova.

## Transformar listas sem laço

Quatro métodos substituem a maioria dos `for` que você escreveria. Todos recebem uma função que roda pra cada item. Com esta lista:

```ts
const tarefas: Tarefa[] = [
  { id: 1, titulo: "Estudar", xp: 50, feita: true },
  { id: 2, titulo: "Treinar", xp: 30, feita: false },
  { id: 3, titulo: "Ler", xp: 20, feita: true },
];

tarefas.map((t) => t.titulo);               // ["Estudar", "Treinar", "Ler"]: transforma cada um
tarefas.filter((t) => t.feita);             // tarefas 1 e 3: fica só com quem passa
tarefas.find((t) => t.id === 2);            // a tarefa 2 (ou undefined): o primeiro que passa
tarefas.reduce((soma, t) => soma + t.xp, 0); // 100: junta tudo num valor só
```

O **`map`** devolve uma lista do mesmo tamanho. O **`filter`**, uma lista menor ou igual. O **`find`**, um item só. E o **`reduce`** é o padrão "acumulador" de [[Estruturas de Repetição]] escrito de outro jeito: a `soma` começa em `0` (o segundo argumento) e, a cada item, vira `soma + t.xp`.

Eles se encadeiam, e o código se lê como uma frase:

```ts
const xpFeito = tarefas
  .filter((t) => t.feita)
  .reduce((soma, t) => soma + t.xp, 0); // 70: "das tarefas, as feitas, somando o xp"
```

> [!warning] Erro comum
> Três armadilhas. **`find` pode não achar**: `tarefas.find(...).titulo` quebra quando volta `undefined` (o TypeScript em modo `strict` já avisa); use `tarefas.find(...)?.titulo`. **`map` com chaves precisa de `return`**: `lista.map((t) => { t.titulo })` devolve uma lista de `undefined`, a mesma armadilha das arrow functions em [[Funções]]. **`reduce` sem valor inicial** numa lista vazia lança `TypeError: Reduce of empty array with no initial value`: sempre passe o `, 0`.

Mais alguns que aparecem toda hora:

| Método | Pra quê | Exemplo |
|---|---|---|
| `some` / `every` | algum passa? todos passam? | `tarefas.some((t) => !t.feita)` → `true` |
| `findIndex` | a posição do primeiro que passa | `tarefas.findIndex((t) => t.id === 2)` → `1` (ou `-1`) |
| `includes` | a lista contém este valor? | `["a", "b"].includes("a")` → `true` |
| `join` | vira texto | `["a", "b"].join(", ")` → `"a, b"` |

O `forEach` também existe, mas só percorre, sem devolver nada. Pra criar uma lista nova, use `map` ou `filter`.

## Tirar o que está dentro

**Desestruturar** é tirar propriedades de um objeto (ou itens de uma lista) e pôr em variáveis, numa linha:

```ts
const { titulo, xp } = tarefa;               // cria as variáveis titulo e xp
const { titulo: nome } = tarefa;             // tira o titulo, mas chama de nome
const [primeira, ...resto] = [10, 20, 30];   // primeira = 10, resto = [20, 30]

// Muito comum nos parâmetros, com valor padrão:
function mostrar({ titulo, xp = 0 }: { titulo: string; xp?: number }) {
  console.log(`${titulo}: ${xp} XP`);
}
mostrar({ titulo: "Ler" }); // "Ler: 0 XP"
```

E o básico de objetos pra ter à mão:

```ts
tarefa.titulo;          // "Estudar"
tarefa["xp"];           // 50: útil quando o nome da chave está numa variável
Object.keys(tarefa);    // ["id", "titulo", "xp", "feita"]
Object.entries(tarefa); // [["id", 1], ["titulo", "Estudar"], ...]
"xp" in tarefa;         // true

const titulo2 = "Treinar";
const nova = { titulo: titulo2, xp: 30 };
const atalho = { titulo2, xp: 30 }; // mesmo nome da variável: escreve uma vez só
```

## O sort e as suas duas armadilhas

Ordenar parece simples, até isto:

```ts
[10, 9, 1].sort();                  // [1, 10, 9]
[10, 9, 1].sort((a, b) => a - b);   // [1, 9, 10]
```

**Primeira armadilha:** sem função de comparação, o `sort` compara tudo **como texto**. E como texto, `"10"` vem antes de `"9"`, do mesmo jeito que "abacaxi" vem antes de "banana": ele olha o primeiro caractere. Pra números, passe sempre `(a, b) => a - b` (crescente) ou `b - a` (decrescente). Pra texto com acento, `localeCompare`:

```ts
tarefas.toSorted((a, b) => b.xp - a.xp);                       // maior xp primeiro
tarefas.toSorted((a, b) => a.titulo.localeCompare(b.titulo));  // alfabética
```

**Segunda armadilha:** o `sort` **altera a lista original**, ao contrário do `map` e do `filter`. O `toSorted` (Node 20+) faz o mesmo, mas devolve uma lista nova. Essa diferença é fonte de muitos bugs:

| Alteram o original | Devolvem um novo |
|---|---|
| `push`, `pop`, `shift`, `splice`, `sort`, `reverse` | `map`, `filter`, `slice`, `concat`, `toSorted`, `toReversed`, spread |

Em código moderno, prefira a coluna da direita.

## Resumo

- Objetos e arrays vão por referência: `b = a` copia o endereço, não o objeto. `{ ...a }` copia o primeiro nível; `structuredClone` copia tudo.
- Atualizar um item sem alterar a lista: `lista.map((t) => (t.id === id ? { ...t, campo } : t))`.
- `map` transforma, `filter` seleciona, `find` acha um (ou `undefined`), `reduce` junta (sempre com valor inicial).
- `sort()` sem função compara como texto e altera o original: use `toSorted((a, b) => a - b)`.
- Desestruture pra tirar o que precisa: `const { titulo, xp } = tarefa`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/filmes/`.

**Desafio (40 min).** Uma API de filmes devolveu uma lista, e a tela de "recomendados" precisa de algumas respostas. Em `praticas/filmes/filmes.ts`, monte uma lista com pelo menos 6 filmes que você conhece, cada um com `titulo`, `ano`, `nota` e `generos` (array de textos). Usando **só métodos de array, sem nenhum `for`**, descubra:

1. os títulos dos filmes com nota 8 ou mais, em ordem alfabética;
2. a média das notas;
3. o filme mais antigo;
4. se existe algum de terror e se todos são depois de 2000;
5. a lista de gêneros sem repetição (use `new Set`, como em [[Map e Set no JavaScript]]);
6. uma lista nova com a nota de um filme alterada.

> [!todo] Pronto quando
> - `npx tsx filmes.ts` mostra as seis respostas, conferidas à mão;
> - o arquivo não tem nenhum `for`, `while` nem `push`;
> - um `console.log` da lista original no fim mostra que nada nela mudou (nem a ordem, nem a nota).

> [!tip]- Dica
> Pro mais antigo, `reduce` comparando dois de cada vez. Pros gêneros, `flatMap` junta as listas internas numa só. Pra ordenar sem mexer na original, `toSorted`.

> [!success]- Solução
> ```ts
> // filmes.ts — rode com: npx tsx filmes.ts
> type Filme = { titulo: string; ano: number; nota: number; generos: string[] };
>
> const filmes: Filme[] = [
>   { titulo: "Matrix", ano: 1999, nota: 8.7, generos: ["ação", "ficção"] },
>   { titulo: "Corra!", ano: 2017, nota: 7.8, generos: ["terror", "suspense"] },
>   { titulo: "Interestelar", ano: 2014, nota: 8.7, generos: ["ficção", "drama"] },
>   { titulo: "Cidade de Deus", ano: 2002, nota: 8.6, generos: ["drama", "crime"] },
>   { titulo: "Up", ano: 2009, nota: 8.3, generos: ["animação", "drama"] },
>   { titulo: "Duna", ano: 2021, nota: 8.0, generos: ["ficção", "aventura"] },
> ];
>
> // 1. nota >= 8, só o título, em ordem alfabética
> const bons = filmes
>   .filter((f) => f.nota >= 8)
>   .map((f) => f.titulo)
>   .toSorted((a, b) => a.localeCompare(b));
>
> // 2. média: soma com reduce (valor inicial 0) e divide pelo total
> const media = filmes.reduce((soma, f) => soma + f.nota, 0) / filmes.length;
>
> // 3. mais antigo: compara dois de cada vez e fica com o menor ano
> const maisAntigo = filmes.reduce((velho, f) => (f.ano < velho.ano ? f : velho));
>
> // 4. some = algum passa; every = todos passam
> const temTerror = filmes.some((f) => f.generos.includes("terror"));
> const todosDepoisDe2000 = filmes.every((f) => f.ano > 2000);
>
> // 5. flatMap junta as listas de gêneros; o Set tira os repetidos
> const generos = [...new Set(filmes.flatMap((f) => f.generos))];
>
> // 6. cópia com um item alterado: map + spread
> const comNotaNova = filmes.map((f) => (f.titulo === "Duna" ? { ...f, nota: 8.5 } : f));
>
> console.log({ bons, media: media.toFixed(2), maisAntigo: maisAntigo.titulo, temTerror, todosDepoisDe2000, generos });
> console.log(comNotaNova.find((f) => f.titulo === "Duna")?.nota); // 8.5
> console.log(filmes.find((f) => f.titulo === "Duna")?.nota);      // 8: o original não mudou
> ```
> O `reduce` do item 3 não tem valor inicial de propósito: ele usa o primeiro filme como ponto de partida, o que só é seguro porque a lista não está vazia. O erro mais comum é usar `sort` no item 1 direto em `filmes`, o que bagunça a ordem da lista original.

No [[Gerenciador de Tarefas no Terminal]], o `regras.ts` é feito todo assim: `adicionar`, `concluir` e `remover` recebem a lista e devolvem uma nova com spread, `map` e `filter`.

## Me teste

> [!question]- Qual a diferença entre `map` e `filter`?
> `map` transforma cada item e devolve uma lista do mesmo tamanho. `filter` devolve só os itens que passam na condição, sem transformá-los.

> [!question]- Como atualizar um item numa lista sem alterar a original?
> `lista.map((t) => (t.id === id ? { ...t, campo: novo } : t))`: copia com alteração o item do id e devolve os outros como estão, numa lista nova.

> [!question]- O que o spread copia num objeto que tem um array dentro?
> Só o primeiro nível: o array interno continua compartilhado com o original. Pra cópia completa, `structuredClone`.

> [!question]- Por que `tarefas.find(...).titulo` é perigoso, e como escrever?
> Porque o `find` devolve `undefined` quando ninguém passa no teste, e acessar `.titulo` de `undefined` quebra. Escreva `tarefas.find(...)?.titulo`.

> [!question]+ `const a = { n: 1 }; const b = a; b.n = 2;` Quanto vale `a.n`?
> - a) `1`
> - b) Erro, porque `a` é `const`
> - c) `2`
> - d) `undefined`
>
> > [!check]- Resposta
> > **c)** `b = a` copia o endereço: as duas variáveis apontam pro mesmo objeto. A b) confunde muita gente, mas `const` só impede trocar o que a variável aponta (`a = {}`), não alterar o objeto por dentro.

> [!question]+ O que `[10, 9, 1].sort()` devolve?
> - a) `[1, 9, 10]`
> - b) `[1, 10, 9]`
> - c) `[10, 9, 1]`
> - d) `[9, 10, 1]`
>
> > [!check]- Resposta
> > **b)** Sem função de comparação, o `sort` compara como texto, e `"10"` vem antes de `"9"`. A a) é o que você queria, e só sai com `sort((a, b) => a - b)`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `const { a, b } = obj` | Desestruturar |
| `{ ...obj, a: 1 }` | Cópia com uma alteração |
| `[...lista, item]` | Adicionar sem alterar |
| `lista.map(fn)` / `lista.filter(fn)` | Transformar / filtrar |
| `lista.find(fn)` | Achar um (ou `undefined`) |
| `lista.reduce((acc, x) => ..., inicial)` | Juntar num valor |
| `lista.some(fn)` / `lista.every(fn)` | Algum passa? / Todos passam? |
| `lista.toSorted((a, b) => a - b)` | Ordenar sem alterar |
| `structuredClone(obj)` | Cópia completa |

- [MDN: Array](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array): todos os métodos com exemplos, e cada página diz se o método altera o array original.
- [MDN: Sintaxe de espalhamento](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax): o spread em objetos, arrays e chamadas de função.

## Conexões

**Antes:** [[Tipos Básicos do TypeScript]], [[Funções]] · **Depois:** [[Map e Set no JavaScript]] · **Relacionados:** [[Arrays]], [[Interfaces e Type Aliases]], [[JSON]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
