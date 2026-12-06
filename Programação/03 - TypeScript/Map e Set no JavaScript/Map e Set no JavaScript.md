---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[Datas e Fusos Horários]]"
relacionados:
  - "[[Set]]"
  - "[[Hash Table]]"
  - "[[Big O]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Map e Set no JavaScript

> [!abstract] Por que isso importa
> Um endpoint que cruza duas listas grandes com `includes` dentro de um laço funciona no teste com dez itens e trava em produção com cem mil. Na revisão do PR, alguém vai comentar: "troca por um `Set`". `Map` e `Set` são as estruturas prontas do JavaScript pra busca rápida, valores únicos e contagem, e aparecem em pergunta de entrevista o tempo todo.

**Ao final, você consegue:**
- tirar os repetidos de uma lista e comparar dois grupos com `Set`;
- contar, indexar por id e agrupar dados com `Map`;
- decidir entre `Map` e objeto, e salvar um `Map` em JSON sem perder os dados.

## Set: cada valor uma vez só

Imagine a lista de quem participou das sessões de estudo do mês: cem mil registros, muitos nomes repetidos. Quantas pessoas **diferentes** vieram? Um **`Set`** responde isso, porque é uma coleção de **valores únicos**. Como uma lista de convidados: cada nome entra uma vez, não importa quantas vezes você tente adicionar.

```ts
const tags = new Set<string>(["ts", "node", "ts"]);
tags.size;          // 2: o "ts" repetido sumiu
tags.add("git");    // adiciona
tags.has("node");   // true: "existe aqui?"
tags.delete("ts");  // remove
for (const t of tags) console.log(t); // percorre na ordem de inserção

// O truque mais usado: tirar repetidos de uma lista
const unicos = [...new Set([3, 1, 3, 2, 1])]; // [3, 1, 2]
```

O `Set` descarta os repetidos, e o spread (`...`) transforma de volta em array. Outro uso natural é **comparar dois grupos**:

```ts
const ontem = new Set(["ana", "bia", "caio"]);
const hoje = new Set(["bia", "caio", "duda"]);

const voltaram = [...hoje].filter((u) => ontem.has(u));  // ["bia", "caio"]
const sairam   = [...ontem].filter((u) => !hoje.has(u)); // ["ana"]
```

O exemplo mostrou o padrão: transforme um grupo em `Set` e pergunte `has` pra cada item do outro.

> [!warning] Erro comum
> `new Set([{ id: 1 }, { id: 1 }])` tem **dois** itens. O `Set` compara objetos por **referência** (endereço na memória), não por conteúdo, como você viu em [[Objetos e Arrays no JavaScript]]. Pra tirar repetidos de uma lista de objetos, use um `Map` com o id como chave (próxima seção).

> [!info]- Aprofundamento: união, interseção e diferença prontas
> Desde o Node 22, o `Set` tem métodos de conjunto: `hoje.intersection(ontem)`, `ontem.difference(hoje)` e `hoje.union(ontem)`, que devolvem um `Set` novo. Se o TypeScript disser que o método não existe, o `target`/`lib` do seu `tsconfig.json` está antigo: use `ESNext`.

## Por que o has é tão rápido

Essa é a razão principal de usar um `Set`. Numa lista, perguntar "este valor está aqui?" obriga o computador a olhar **item por item** até achar. Num `Set`, ele vai direto.

```ts
const ids = Array.from({ length: 100_000 }, (_, i) => i);
ids.includes(99_999);     // olha até 100 mil itens: O(n)

const idsSet = new Set(ids);
idsSet.has(99_999);       // vai direto: O(1)
```

Pense numa pilha de papéis bagunçada contra uma agenda organizada por letra. Na pilha, você olha papel por papel. Na agenda, abre na letra certa, tenha ela cem nomes ou cem mil. O `Set` é a agenda (por dentro ele é uma [[Hash Table]]).

Uma checagem sozinha não faz diferença perceptível. O problema aparece **dentro de um laço**: cruzar duas listas de 100 mil com `includes` são bilhões de comparações; com `Set`, 100 mil. A regra: **vai perguntar "existe?" muitas vezes? Transforme a lista num `Set` antes.** A nota de [[Big O]] explica essa conta.

## Map: cada chave leva a um valor

A segunda pergunta do começo era "quantas vezes cada pessoa veio?". Pra isso existe o **`Map`**: um dicionário em que cada **chave** aponta pra um **valor**, e a chave pode ser de qualquer tipo.

```ts
const xp = new Map<string, number>();
xp.set("ana", 120);
xp.get("ana");    // 120
xp.get("caio");   // undefined: a chave não existe
xp.has("ana");    // true
xp.size;          // 1
for (const [nome, pontos] of xp) console.log(nome, pontos);
```

Três usos aparecem o tempo todo:

```ts
// 1. CONTAR quantas vezes cada coisa aparece
const presencas = ["ana", "bia", "ana", "caio", "ana"];
const contagem = new Map<string, number>();
for (const nome of presencas) {
  contagem.set(nome, (contagem.get(nome) ?? 0) + 1); // "quanto já tem, ou 0" + 1
}
// Map { "ana" => 3, "bia" => 1, "caio" => 1 }

// 2. INDEXAR: achar por id sem percorrer a lista toda
const tarefas = [{ id: 1, titulo: "Estudar", feita: true }, { id: 2, titulo: "Ler", feita: false }];
const porId = new Map(tarefas.map((t) => [t.id, t]));
porId.get(2); // { id: 2, titulo: "Ler", feita: false }

// 3. AGRUPAR (Node 21+)
const grupos = Map.groupBy(tarefas, (t) => (t.feita ? "feitas" : "pendentes"));
```

O contador é o padrão mais usado. O **indexar** resolve o mesmo problema de velocidade do `Set`: você monta o `Map` uma vez e depois vai direto pelo id. E como cada chave existe uma vez só, ele também tira objetos repetidos: `[...new Map(lista.map((x) => [x.id, x])).values()]`.

> [!warning] Erro comum
> Esquecer o `?? 0` no contador. Na primeira vez, `get` devolve `undefined`, e `undefined + 1` dá `NaN`. Todo o contador vira `NaN`, sem nenhum erro. (O TypeScript em modo `strict` costuma acusar isso antes, porque `get` devolve `number | undefined`.)

> [!warning] Erro comum
> Usar colchetes: `contagem["ana"] = 3`. Isso **não** grava no `Map`: cria uma propriedade solta no objeto, que o `.get()` nem enxerga. No `Map`, é sempre `.get()` e `.set()`.

## Map ou objeto?

Os dois guardam chave e valor. A diferença está no uso:

| | Objeto `{}` | `Map` |
|---|---|---|
| Chave | texto (ou symbol) | qualquer tipo |
| Tamanho | `Object.keys(o).length` | `.size` |
| Vira JSON direto | sim | não |
| Bom pra | **formato fixo** (`{ titulo, xp }`) | **coleção que cresce e encolhe** |

A regra que resolve quase todo caso: se as chaves são **campos** (titulo, xp, concluida), use objeto. Se as chaves são **dados** (ids, nomes, datas), use `Map`.

Na hora de salvar, cuidado: `JSON.stringify(mapa)` devolve `"{}"`, sem erro nenhum, e os dados somem em silêncio. Converta antes:

```ts
const obj = Object.fromEntries(contagem);  // Map → objeto (pra salvar em JSON)
const deVolta = new Map(Object.entries(obj)); // objeto → Map (ao carregar)
const lista = [...tags];                      // Set → array
```

## Resumo

- `Set` guarda valores únicos e responde `has` direto; `Map` guarda chave → valor com qualquer tipo de chave.
- `[...new Set(lista)]` tira repetidos de valores simples; objetos se comparam por referência.
- Vai perguntar "existe?" muitas vezes num laço? Troque `includes` por um `Set`.
- Contador: `map.set(k, (map.get(k) ?? 0) + 1)`. No `Map`, nunca colchetes.
- Chaves que são campos: objeto. Chaves que são dados: `Map`. Pra JSON, `Object.fromEntries`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/palavras/`.

**Desafio (30 min).** O time quer saber quais palavras aparecem mais nas mensagens de commit do projeto, pra montar um guia de estilo. Crie `praticas/palavras/contar.ts`, que recebe um texto (pode ser a saída de `git log --oneline` de qualquer repositório seu, colada numa constante) e mostra as 5 palavras mais frequentes, ignorando palavras muito comuns (`de`, `a`, `o`, `e`, `que`, `the`, `to`). Mostre também quantas palavras **diferentes** existem.

> [!todo] Pronto quando
> - `npx tsx contar.ts` mostra um ranking de 5 palavras com a contagem de cada uma;
> - nenhuma palavra da lista de ignoradas aparece no ranking;
> - o código usa `has` de um `Set` (e não `includes`) pra checar as ignoradas, e um `Map` pra contar.

> [!tip]- Dica
> Quebre o texto com `.toLowerCase().split(/[^\p{L}\p{N}]+/u)`, que aceita acentos. Pra ordenar o `Map`, transforme em array de pares: `[...mapa]` vira `[["fix", 7], ...]`.

> [!success]- Solução
> ```ts
> // contar.ts — rode com: npx tsx contar.ts
> const texto = `
> feat: adiciona filtro de tarefas
> fix: corrige filtro de data
> docs: atualiza readme
> fix: corrige leitura do arquivo de tarefas
> `;
>
> const ignoradas = new Set(["de", "a", "o", "e", "que", "do", "da", "the", "to"]);
>
> const palavras = texto
>   .toLowerCase()
>   .split(/[^\p{L}\p{N}]+/u)          // quebra em tudo que não é letra ou número
>   .filter((p) => p && !ignoradas.has(p)); // tira vazias e ignoradas
>
> const contagem = new Map<string, number>();
> for (const p of palavras) contagem.set(p, (contagem.get(p) ?? 0) + 1);
>
> const top5 = [...contagem].sort((a, b) => b[1] - a[1]).slice(0, 5);
> console.log(`Palavras diferentes: ${new Set(palavras).size}`);
> console.table(top5.map(([palavra, vezes]) => ({ palavra, vezes })));
> ```
> Funciona porque o `Set` de ignoradas responde `has` direto, e o `Map` acumula a contagem por palavra. O erro mais comum é esquecer o `?? 0` (tudo vira `NaN`) ou ordenar com `.sort()` sem função, que compara como texto.

## Me teste

> [!question]- Como tirar os repetidos de `[3, 1, 3, 2]` numa linha?
> `[...new Set(lista)]`. O `Set` descarta os repetidos e o spread transforma de volta em array: `[3, 1, 2]`.

> [!question]- Por que `set.has(x)` é mais rápido que `lista.includes(x)` numa lista grande?
> Porque o `has` vai direto ao valor (O(1)), como abrir a agenda na letra certa. O `includes` olha item por item até achar (O(n)). A diferença pesa quando a pergunta se repete dentro de um laço.

> [!question]- Você precisa guardar a quantidade de acessos por id de usuário. Objeto ou `Map`? Por quê?
> `Map`: as chaves são dados (ids), a coleção cresce e encolhe, e o id pode ser número. Objeto fica pra formato fixo de campos, como `{ titulo, xp }`.

> [!question]- Por que o contador vira `NaN` sem o `?? 0`?
> Porque na primeira vez que a chave aparece, `get` devolve `undefined`, e `undefined + 1` é `NaN`. O `?? 0` troca o `undefined` por zero.

> [!question]+ O que `JSON.stringify(new Map([["ana", 3]]))` devolve?
> - a) `'{"ana":3}'`
> - b) `'[["ana",3]]'`
> - c) `'{}'`
> - d) Lança um erro
>
> > [!check]- Resposta
> > **c)** O JSON não sabe representar um `Map` e devolve um objeto vazio, sem erro: os dados somem em silêncio. A a) é o que você queria, e só sai convertendo antes com `JSON.stringify(Object.fromEntries(mapa))`.

> [!question]+ Quantos itens tem `new Set([{ id: 1 }, { id: 1 }])`?
> - a) 1
> - b) 2
> - c) 0
> - d) Dá erro de tipo
>
> > [!check]- Resposta
> > **b)** São dois objetos diferentes na memória, e o `Set` compara por referência, não por conteúdo. A a) é a confusão comum. Pra tirar objetos repetidos, indexe num `Map` pelo id.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `new Set(lista)` | Conjunto sem repetidos |
| `set.add(x)` / `set.has(x)` / `set.delete(x)` | Adicionar / existe? / remover |
| `[...new Set(lista)]` | Tirar repetidos |
| `new Map<K, V>()` | Dicionário chave → valor |
| `map.set(k, v)` / `map.get(k)` | Gravar / ler |
| `map.set(k, (map.get(k) ?? 0) + 1)` | Contar |
| `new Map(lista.map((x) => [x.id, x]))` | Indexar por id |
| `Map.groupBy(lista, fn)` | Agrupar |
| `Object.fromEntries(map)` | Map → objeto (pra JSON) |

- [MDN: Map](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Map): todos os métodos, com uma seção comparando `Map` e objeto.
- [MDN: Set](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set): a referência dos métodos, incluindo os de conjunto (`union`, `intersection`).

## Conexões

**Antes:** [[Objetos e Arrays no JavaScript]] · **Depois:** [[Datas e Fusos Horários]] · **Relacionados:** [[Set]], [[Hash Table]], [[Big O]]
