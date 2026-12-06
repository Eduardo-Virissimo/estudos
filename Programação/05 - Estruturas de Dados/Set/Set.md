---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Hash Table]]"
proximo: "[[Árvore Binária]]"
relacionados:
  - "[[Map e Set no JavaScript]]"
  - "[[Big O]]"
  - "[[Grafos]]"
  - "[[BFS (Busca em Largura)]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Set

> [!abstract] Por que isso importa
> Num code review, você vê `pedidos.filter((p) => !bloqueados.includes(p.cliente))`. Com dez mil itens de cada lado, isso são cem milhões de comparações, e a rota da API leva segundos. Trocar a lista por um Set resolve em uma linha. Saber quando o Set cabe é o que faz você escrever (e apontar no PR dos outros) código que não engasga quando os dados crescem.

**Ao final, você consegue:**
- trocar `includes` dentro de laço por um Set e explicar o ganho em Big O;
- responder perguntas de negócio com interseção, diferença e união;
- usar um Set de "visitados" pra um algoritmo não andar em círculos.

## O Set é uma hash table sem valores

Um **Set** (conjunto) é uma coleção de valores **únicos**: sem repetição e sem ordem que importe. A pergunta que ele responde melhor que qualquer outra estrutura é uma só: **está ou não está?**

Por baixo, ele é uma [[Hash Table]] que guarda só as chaves. Inserir calcula o hash e coloca no balde, se ainda não estiver lá. Checar calcula o hash e olha o balde. Daí saem as duas propriedades: **unicidade de graça** (inserir de novo não faz nada) e **`has` em O(1)**. A API completa (`add`, `has`, `delete`, `size`) está em [[Map e Set no JavaScript]]; aqui o assunto é quando usar.

O exemplo que volta na nota: você organiza um campeonato e tem a lista de inscrições, com gente que mandou o formulário duas ou três vezes.

```ts
const inscricoes = ["ana", "bia", "ana", "caio", "bia"]; // 5 mil, na vida real

inscricoes.includes("caio");            // O(n): olha um por um

const jogadores = new Set(inscricoes);  // O(n), uma vez só
jogadores.size;                         // 3: as repetições sumiram
jogadores.has("caio");                  // O(1), quantas vezes quiser
```

Montar o Set custa O(n). Depois disso, cada pergunta é instantânea. Se você vai fazer **uma** pergunta, a lista basta. Se vai fazer **muitas** (o check-in inteiro, ou um laço que pergunta a cada volta), o Set ganha de longe.

## A armadilha do includes dentro do laço

Esta é a troca que mais aparece em revisão de código:

```ts
// O(n × m): pra cada pedido, percorre a lista inteira de bloqueados
pedidos.filter((p) => !bloqueados.includes(p.cliente));

// O(n + m): monta o Set uma vez e pergunta em O(1)
const bloq = new Set(bloqueados);
pedidos.filter((p) => !bloq.has(p.cliente));
```

Com 10 mil pedidos e 10 mil bloqueados, a primeira versão faz até 100 milhões de comparações. A segunda faz cerca de 20 mil operações. O código quase não mudou; o [[Big O]] mudou de categoria.

> [!warning] Erro comum
> Criar o Set **dentro** do laço: `pedidos.filter((p) => !new Set(bloqueados).has(p.cliente))`. Agora cada volta monta um Set inteiro, e você voltou pro O(n × m), só que gastando mais memória. Monte o Set uma vez, antes.

## Operações de conjunto respondem perguntas de negócio

União, interseção e diferença, aqueles círculos da escola, viram perguntas reais no código:

```ts
const semana1 = new Set(["ana", "bia", "caio"]);
const semana2 = new Set(["bia", "caio", "duda"]);

// interseção: quem jogou nas duas semanas?
const fieis = [...semana1].filter((x) => semana2.has(x));     // ["bia", "caio"]

// diferença: quem jogou na 1 e não voltou?
const perdidos = [...semana1].filter((x) => !semana2.has(x)); // ["ana"]

// união: quem jogou em alguma?
const todos = new Set([...semana1, ...semana2]);              // ana, bia, caio, duda
```

Cada uma é O(n), graças ao `has` em O(1). O `[...semana1]` transforma o Set em array pra poder usar `filter`.

> [!info]- Aprofundamento: os métodos prontos
> No Node 22 em diante, o Set já tem `union`, `intersection`, `difference` e `isSubsetOf`: `semana1.intersection(semana2)` devolve um Set novo. Dependendo do `lib` configurado no tsconfig, o TypeScript pode ainda não reconhecer esses métodos. Vale saber escrever à mão, porque em entrevista e em outras linguagens o raciocínio é o mesmo.

## A memória de "já passei aqui"

O uso mais importante em algoritmos é o Set de **visitados**. Quando um algoritmo anda por um [[Grafos|grafo]] (cidades ligadas por estradas, páginas ligadas por links), ele precisa lembrar por onde já passou, senão anda em círculos pra sempre:

```ts
const estradas = new Map<string, string[]>([
  ["SP", ["RJ", "BH"]],
  ["RJ", ["SP"]],         // RJ volta pra SP: um ciclo
  ["BH", ["SP"]],
]);

const visitados = new Set<string>();
function visitar(cidade: string): void {
  if (visitados.has(cidade)) return; // já estive aqui: não volto
  visitados.add(cidade);
  for (const vizinha of estradas.get(cidade) ?? []) visitar(vizinha);
}

visitar("SP"); // visitados: SP, RJ, BH, e termina
```

Sem a primeira linha da função, SP chamaria RJ, que chamaria SP de novo, até o `Maximum call stack size exceeded`. Você vai ver esse mesmo `if` em [[DFS (Busca em Profundidade)]] e [[BFS (Busca em Largura)]].

O truque também detecta repetição em qualquer coisa: "a lista tem duplicado?" vira "inserir um por um e ver se já estava".

## O que o Set não faz

Três limites, pra não se surpreender. O Set **não conta**: pra saber quantas vezes algo apareceu, use um `Map` de valor pra número. O Set **não ordena**: o do JavaScript mantém a ordem de inserção, mas não dá "o menor" nem "o próximo depois de 10" sem percorrer tudo (pra isso existe a [[Árvore Binária de Busca (BST)]]).

E o Set **compara objetos por referência**: dois `{ id: 1 }` criados separadamente são dois itens diferentes, porque são objetos diferentes na memória.

```ts
new Set([{ id: 1 }, { id: 1 }]).size;       // 2
new Set([{ id: 1 }, { id: 1 }].map((o) => o.id)).size; // 1: deduplica pelo id
```

## Resumo

- Set = valores únicos com `has` em O(1): é uma hash table só de chaves.
- Pra perguntar "existe?" muitas vezes, converta a lista em Set uma vez, fora do laço.
- `includes` dentro de laço é O(n × m); com Set vira O(n + m).
- Interseção, diferença e união resolvem perguntas de negócio em O(n).
- O Set de visitados impede algoritmos de grafo de andarem em círculo; objetos são comparados por referência.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/set/`.

**Desafio (35 min).** O campeonato acabou e o organizador quer um relatório. Em `praticas/set/campeonato.ts`, comece com duas listas: `inscricoes = ["ana", "bia", "ana", "caio", "bia", "duda"]` e `checkins = ["bia", "caio", "edu", "caio"]`. Escreva funções que respondam, todas em O(n):

- quem se inscreveu mais de uma vez;
- quem se inscreveu e não apareceu;
- quem fez check-in sem estar inscrito.

Depois, a parte difícil: `maiorSequencia(nums)`, que devolve o tamanho do maior trecho de números consecutivos, sem ordenar. Em `[100, 4, 200, 1, 3, 2]`, a resposta é 4 (por causa de 1, 2, 3 e 4). Rode com `npx tsx campeonato.ts`.

> [!todo] Pronto quando
> - o relatório mostra `["ana", "bia"]` repetidos, `["ana", "duda"]` ausentes e `["edu"]` intruso;
> - `maiorSequencia([100, 4, 200, 1, 3, 2])` dá `4` e `maiorSequencia([])` dá `0`;
> - nenhuma função usa `includes` nem `sort`.

> [!tip]- Dica
> Pros repetidos, use dois Sets: um de "já vi" e outro de "repetidos". Na sequência, um número só **começa** um trecho se o anterior a ele não está no Set; só a partir desses vale contar pra frente.

> [!success]- Solução
> ```ts
> // campeonato.ts — rode com: npx tsx campeonato.ts
> const inscricoes = ["ana", "bia", "ana", "caio", "bia", "duda"];
> const checkins = ["bia", "caio", "edu", "caio"];
>
> function repetidos(lista: string[]): string[] {
>   const vistos = new Set<string>();
>   const rep = new Set<string>();
>   for (const x of lista) {
>     if (vistos.has(x)) rep.add(x); // já tinha visto: é repetido
>     else vistos.add(x);
>   }
>   return [...rep];
> }
>
> // a menos b: o que está em a e não está em b
> function diferenca(a: string[], b: string[]): string[] {
>   const emB = new Set(b);
>   return [...new Set(a)].filter((x) => !emB.has(x));
> }
>
> function maiorSequencia(nums: number[]): number {
>   const s = new Set(nums);
>   let melhor = 0;
>   for (const n of s) {
>     if (s.has(n - 1)) continue; // n não é o começo de um trecho
>     let tamanho = 1;
>     while (s.has(n + tamanho)) tamanho++;
>     melhor = Math.max(melhor, tamanho);
>   }
>   return melhor;
> }
>
> console.log("repetidos:", repetidos(inscricoes));             // ["ana", "bia"]
> console.log("ausentes:", diferenca(inscricoes, checkins));    // ["ana", "duda"]
> console.log("intrusos:", diferenca(checkins, inscricoes));    // ["edu"]
> console.log(maiorSequencia([100, 4, 200, 1, 3, 2]));          // 4
> console.log(maiorSequencia([]));                              // 0
> ```
> A `maiorSequencia` é O(n) mesmo com um `while` dentro do `for`: o `while` só roda a partir do começo de cada trecho, então cada número é contado no máximo uma vez no total. O erro mais comum é tirar o `if (s.has(n - 1)) continue`, que faz cada número recontar o trecho inteiro e volta pro O(n²).

## Me teste

> [!question]- Por que `set.has(x)` é O(1) e `array.includes(x)` é O(n)?
> O Set é uma hash table: calcula o hash de x e olha direto no balde. O array não sabe onde x está e precisa comparar item por item.

> [!question]- Quando converter uma lista em Set não compensa?
> Quando você vai fazer uma única pergunta: montar o Set custa O(n), o mesmo que um `includes`. Compensa quando há muitas perguntas.

> [!question]- Como achar quem está em duas listas ao mesmo tempo em O(n)?
> Convertendo uma delas em Set e filtrando a outra com `has`: `a.filter((x) => setB.has(x))`.

> [!question]- Pra que serve o Set de visitados num algoritmo de grafo?
> Pra não visitar o mesmo nó duas vezes. Sem ele, num grafo com ciclo, o algoritmo anda em círculos até travar ou estourar a call stack.

> [!question]+ `new Set([{ id: 1 }, { id: 1 }]).size` dá quanto?
> - a) `1`, porque os objetos são iguais
> - b) `0`, porque Set não aceita objetos
> - c) Dá erro de compilação
> - d) `2`, porque o Set compara objetos por referência
>
> > [!check]- Resposta
> > **d)** Os dois objetos têm o mesmo conteúdo, mas são objetos diferentes na memória, e o Set compara pela identidade. Quem responde a) está pensando em comparação por conteúdo. Pra deduplicar, use os ids: `new Set(lista.map((o) => o.id))`.

## Consulta rápida

| Pergunta | Código | Custo |
|---|---|---|
| Tirar repetidos | `[...new Set(lista)]` | O(n) |
| Existe? | `set.has(x)` | O(1) |
| Interseção | `[...a].filter((x) => b.has(x))` | O(n) |
| Diferença | `[...a].filter((x) => !b.has(x))` | O(n) |
| União | `new Set([...a, ...b])` | O(n) |
| Tem duplicado? | `new Set(lista).size !== lista.length` | O(n) |

- [MDN: Set](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set): todos os métodos, incluindo os de conjunto (`union`, `intersection`), com a tabela de suporte.

## Conexões

**Antes:** [[Hash Table]] · **Depois:** [[Árvore Binária]] · **Relacionados:** [[Map e Set no JavaScript]], [[Big O]], [[Grafos]], [[BFS (Busca em Largura)]]
