---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[Matrizes]]"
relacionados:
  - "[[Big O]]"
  - "[[Complexidade Amortizada]]"
  - "[[Listas Ligadas]]"
  - "[[Set]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Arrays

> [!abstract] Por que isso importa
> Um script que processa a fila de pedidos funciona com mil itens no teste e trava com cem mil em produção. Na revisão do PR, o culpado é uma linha só: um `shift()` dentro de um laço. Saber quanto custa cada operação de array é o que te deixa achar esse bug antes do deploy, e é a primeira pergunta de quase toda entrevista com live coding.

**Ao final, você consegue:**
- dizer o custo (O(1) ou O(n)) de `arr[i]`, `push`, `shift`, `splice` e `includes` e explicar o porquê;
- trocar um `includes` dentro de um laço por um `Set` quando a lista é grande;
- evitar o erro de um índice a mais e o bug de remover itens enquanto percorre.

## Ler pela posição é instantâneo

Pense numa fileira de armários numerados num vestiário. Com a ficha "armário 37", você vai direto nele: não abre o 1, o 2, o 3 até achar. Basta saber onde a fileira começa e andar 37 portas.

Um array, no sentido clássico, é exatamente isso: um bloco **contíguo** de memória, com os elementos grudados um no outro e todos do mesmo tamanho. Se ele começa no endereço 1000 e cada número ocupa 8 bytes, o elemento `i` está num lugar que se calcula:

```text
endereço = início + i × tamanho
arr[0] → 1000
arr[1] → 1008
arr[5] → 1000 + 5 × 8 = 1040
```

Uma multiplicação e uma soma, tenha o array 10 ou 10 milhões de itens. Por isso `arr[i]` custa **O(1)**, tempo constante: o custo não cresce com o tamanho. A notação O(...) é o assunto de [[Big O]]; aqui basta a ideia.

É também por isso que o índice começa no zero. Ele é a **distância** desde o começo, e o primeiro elemento está a zero passos do início.

## Mexer no começo custa caro

Agora imagine que alguém quer um armário novo **no começo** da fileira. Todo mundo precisa mudar as coisas uma porta pra frente: o do 1 vai pro 2, o do 2 vai pro 3, até o fim. Em código:

```ts
const pedidos = ["p1", "p2", "p3", "p4"];

pedidos.push("p5");        // no fim: ocupa o próximo lugar livre, O(1)
pedidos.pop();             // tira do fim: ninguém se mexe, O(1)
pedidos.unshift("p0");     // no começo: todos andam uma casa pra frente, O(n)
pedidos.shift();           // tira do começo: todos andam uma casa pra trás, O(n)
pedidos.splice(2, 0, "x"); // no meio: todos DEPOIS da posição 2 andam, O(n)
```

O fim é barato porque está livre. O começo e o meio são caros porque os outros precisam se mover. E procurar um **valor** (não uma posição) obriga a olhar um por um:

| Operação                      | Custo | Por quê                           |
| ----------------------------- | ----- | --------------------------------- |
| `arr[i]`, `arr[i] = x`        | O(1)  | conta de endereço                 |
| `push`, `pop`                 | O(1)  | mexe só no fim                    |
| `unshift`, `shift`            | O(n)  | move todos                        |
| `splice` no meio              | O(n)  | move os que vêm depois            |
| `includes`, `indexOf`, `find` | O(n)  | olha um por um ([[Busca Linear]]) |

> [!warning] Erro comum
> Consumir uma lista grande com `while (pedidos.length) { const p = pedidos.shift(); ... }`. Com mil itens ninguém percebe. Com cem mil, cada `shift` move o que sobrou, e o laço inteiro vira bilhões de movimentos: no Node 24, esvaziar 300 mil itens assim leva perto de 10 segundos. Se a ordem não importa, use `pop`. Se importa, use um índice de início, como mostra a nota de [[Filas]].

## Perguntar "existe?" muitas vezes

O mesmo raciocínio vale pra busca. Um `includes` sozinho é O(n), e tudo bem. O problema é quando ele vai **dentro de um laço**:

```ts
// Quais pedidos têm cliente bloqueado?
// 100 mil pedidos × 10 mil bloqueados = 1 bilhão de comparações
const suspeitos = pedidos.filter((p) => bloqueados.includes(p.clienteId));

// Monte um Set uma vez (O(n)) e pergunte em O(1) a cada pedido
const bloqueadosSet = new Set(bloqueados);
const suspeitos2 = pedidos.filter((p) => bloqueadosSet.has(p.clienteId));
```

O [[Set]] guarda os valores numa estrutura feita pra responder "está aqui?" sem percorrer tudo (é uma [[Hash Table]] por baixo). Trocar um `includes` em laço por um `Set` é uma das melhorias mais comuns em revisão de código.

## E quando o array enche?

Em C ou Java, o array clássico tem **tamanho fixo**: você pede 10 posições e ganha 10. Os arrays do JavaScript parecem crescer pra sempre, mas por baixo fazem um truque: reservam mais espaço do que o necessário e, quando ele acaba, **alocam um bloco maior e copiam tudo pra lá**.

Copiar tudo é O(n), então um `push` de vez em quando sai caro. Mas, como o bloco novo é proporcional ao antigo (algo como o dobro), as cópias ficam cada vez mais raras. Na média, cada `push` custa O(1). Esse jeito de medir, a média ao longo de muitas operações, se chama [[Complexidade Amortizada]], e é o que o desafio desta nota deixa você ver com números.

> [!info]- Aprofundamento: quanto custam as cópias, somadas
> Começando com capacidade 2 e dobrando, pra chegar a 1000 itens você copia 2 + 4 + 8 + ... + 512 = 1022 elementos no total. Mil inserções, mais ou menos mil cópias: uma cópia por inserção, em média. Se o bloco crescesse de 10 em 10 em vez de dobrar, as cópias somariam perto de 50 mil.

## Os erros de índice

Dois tropeços acompanham arrays pela vida toda. O primeiro é o **erro de um** (*off-by-one*): o último índice é `length - 1`, não `length`.

```ts
const notas = [7, 8, 9];
notas[notas.length];     // undefined: passou do fim
notas[notas.length - 1]; // 9
notas.at(-1);            // 9: o jeito moderno de pegar o último

for (let i = 0; i <= notas.length; i++) {} // <= roda uma vez a mais
for (let i = 0; i < notas.length; i++) {}  // <  certo
```

O JavaScript não reclama quando você lê fora do array: só devolve `undefined`, e o erro estoura três funções depois, longe de onde nasceu. Em Java, isso derruba o programa na hora (`ArrayIndexOutOfBoundsException`), o que é até melhor pra achar o bug.

O segundo é **remover itens enquanto percorre**:

```ts
const ids = [1, 2, 2, 3];
for (let i = 0; i < ids.length; i++) {
  if (ids[i] === 2) ids.splice(i, 1); // remove e todo mundo anda uma casa pra trás...
}
console.log(ids); // [1, 2, 3]: o segundo 2 escapou, porque o i andou pra frente
```

Quando você remove o item `i`, o próximo cai na posição `i`, mas o laço já pula pra `i + 1`. Pra filtrar, crie um array novo com `ids.filter((x) => x !== 2)`, ou percorra de trás pra frente.

## Resumo

- Ler e escrever pela posição (`arr[i]`) é O(1); mexer no começo ou no meio (`shift`, `unshift`, `splice`) é O(n), porque os outros se movem.
- `push` e `pop` são baratos: use-os sempre que a ordem permitir.
- `includes` dentro de laço com lista grande: troque por um `Set`.
- O array cresce copiando tudo pra um bloco maior, e mesmo assim o `push` é O(1) amortizado.
- O último índice é `length - 1` (ou `.at(-1)`); não remova itens de um array enquanto anda nele pra frente.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/array-dinamico/`.

**Desafio (35 min).** Monte o seu próprio array dinâmico pra ver a [[Complexidade Amortizada]] acontecer. Em `praticas/array-dinamico/array-dinamico.ts`, crie a classe `ArrayDinamico<T>` **sem usar `push`**: ela guarda um array interno com capacidade inicial 2, um contador `tamanho` e um contador `copias`. Os métodos são `adicionar(x)`, `obter(i)` e `removerUltimo()`. Quando a capacidade acabar, crie um array interno com o dobro do tamanho e copie os elementos um a um, somando 1 em `copias` a cada elemento copiado. No fim do arquivo, adicione mil números e imprima `tamanho` e `copias`. Rode com `npx tsx array-dinamico.ts`.

> [!todo] Pronto quando
> - adicionando 1000 itens, o programa imprime `copias` perto de 1000 (e não perto de meio milhão);
> - `obter(1000)` e `obter(-1)` lançam um erro com mensagem clara, em vez de devolver `undefined`;
> - `removerUltimo()` numa estrutura vazia devolve `undefined` sem quebrar.

> [!tip]- Dica
> O array só cresce dentro do `adicionar`, e só quando `tamanho === capacidade`. Separe isso num método privado `crescer()`, que é onde `copias` aumenta.

> [!success]- Solução
> ```ts
> // array-dinamico.ts — rode com: npx tsx array-dinamico.ts
> class ArrayDinamico<T> {
>   private dados: (T | undefined)[] = new Array(2);
>   private capacidade = 2;
>   tamanho = 0;
>   copias = 0;
>
>   adicionar(x: T): void {
>     if (this.tamanho === this.capacidade) this.crescer();
>     this.dados[this.tamanho] = x; // escreve na próxima posição livre
>     this.tamanho++;
>   }
>
>   obter(i: number): T {
>     if (!Number.isInteger(i) || i < 0 || i >= this.tamanho) {
>       throw new RangeError(`índice ${i} fora do intervalo 0 a ${this.tamanho - 1}`);
>     }
>     return this.dados[i] as T;
>   }
>
>   removerUltimo(): T | undefined {
>     if (this.tamanho === 0) return undefined;
>     this.tamanho--;
>     const x = this.dados[this.tamanho];
>     this.dados[this.tamanho] = undefined; // solta a referência
>     return x;
>   }
>
>   private crescer(): void {
>     this.capacidade *= 2;
>     const novo = new Array<T | undefined>(this.capacidade);
>     for (let i = 0; i < this.tamanho; i++) {
>       novo[i] = this.dados[i]; // a cópia que custa O(n)...
>       this.copias++;
>     }
>     this.dados = novo; // ...mas acontece cada vez mais raramente
>   }
> }
>
> const arr = new ArrayDinamico<number>();
> for (let i = 0; i < 1000; i++) arr.adicionar(i);
> console.log({ tamanho: arr.tamanho, copias: arr.copias }); // { tamanho: 1000, copias: 1022 }
> console.log(arr.obter(999)); // 999
> ```
> As cópias somam 2 + 4 + ... + 512 = 1022: cerca de uma por inserção, por isso o custo médio é O(1). O erro mais comum é crescer de um em um (`capacidade + 1`): aí cada inserção copia tudo, e mil inserções viram meio milhão de cópias.

## Me teste

> [!question]- Por que acessar `arr[i]` custa O(1), seja qual for o tamanho do array?
> Porque os elementos ficam contíguos na memória e o endereço sai de uma conta: início + i × tamanho do elemento. Não é preciso percorrer nada.

> [!question]- Por que `push` é barato e `unshift` é caro?
> O `push` ocupa a próxima posição livre no fim. O `unshift` precisa deslocar todos os elementos uma posição pra frente pra abrir espaço no começo: O(n).

> [!question]- Se o array é um bloco contíguo, como ele "cresce"?
> Quando a capacidade acaba, aloca-se um bloco maior (algo como o dobro) e copia-se tudo. A cópia é cara, mas rara, então na média o `push` é O(1) amortizado.

> [!question]+ Você precisa perguntar "este id está bloqueado?" pra cada um de 100 mil pedidos, numa lista de 10 mil ids bloqueados. Qual a melhor saída?
> - a) Montar um `Set` com os bloqueados uma vez e usar `has` a cada pedido
> - b) Usar `includes`, que já é O(1) em arrays
> - c) Ordenar os pedidos antes de usar `includes`
> - d) Trocar `includes` por `indexOf`, que é mais rápido
>
> > [!check]- Resposta
> > **a)** Montar o `Set` custa O(n) uma vez, e cada `has` é O(1) em média. A b) é a confusão comum: `includes` olha item por item, O(n) a cada pergunta, o que dá um bilhão de comparações aqui. `indexOf` tem o mesmo custo de `includes`.

> [!question]+ Um laço processa 100 mil pedidos com `while (pedidos.length) { const p = pedidos.shift(); ... }`. Qual o problema?
> - a) Nenhum: `shift` é O(1), como `pop`
> - b) O `while` nunca termina
> - c) Cada `shift` move todos os itens restantes, então o laço todo fica O(n²)
> - d) `shift` não funciona em arrays de objetos
>
> > [!check]- Resposta
> > **c)** Tirar do começo obriga a puxar todo mundo uma casa pra trás: um `shift` é O(n), e n deles dão O(n²). A a) confunde com `pop`, que é O(1) porque mexe no fim. Se a ordem importa, use um índice de início ([[Filas]]).

## Consulta rápida

| Operação | Custo |
|---|---|
| `arr[i]`, `arr.at(-1)` | O(1) |
| `push`, `pop` | O(1) amortizado |
| `shift`, `unshift`, `splice` | O(n) |
| `includes`, `indexOf`, `find` | O(n) |
| `slice`, `[...arr]`, `concat` | O(n): copiam |
| `sort` | O(n log n) |

- [MDN: Array](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array): a lista completa de métodos, com o que cada um muda (ou não muda) no array original.

## Conexões

**Antes:** [[Objetos e Arrays no JavaScript]] · **Depois:** [[Matrizes]] · **Relacionados:** [[Big O]], [[Complexidade Amortizada]], [[Listas Ligadas]], [[Set]]
