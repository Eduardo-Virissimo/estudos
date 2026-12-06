---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Arrays]]"
  - "[[Big O]]"
proximo: "[[Busca Binária]]"
relacionados:
  - "[[Hash Table]]"
  - "[[Set]]"
  - "[[Map e Set no JavaScript]]"
  - "[[Trade-offs Tempo x Espaço]]"
projeto:
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Busca Linear

> [!abstract] Por que isso importa
> Um endpoint que junta pedidos com clientes responde em 20 ms no ambiente de teste e leva 15 segundos em produção. Na revisão do PR, o culpado é um `find` dentro de um `map`: uma busca linear escondida dentro de outro laço. Você usa busca linear todo dia (`includes`, `find`, `some`), e enxergar o custo dela é o que te faz achar esse bug antes do deploy.

**Ao final, você consegue:**
- dizer o custo de `includes`, `indexOf`, `find`, `some` e `filter`, e qual deles para no primeiro achado;
- achar um `find` ou `includes` dentro de um laço num PR e trocar por um `Map` ou `Set`;
- decidir quando a busca linear é a escolha certa, pela quantidade de itens e de buscas.

## Olhar um por um

Você perdeu a chave e procura nos bolsos: o da frente esquerdo, o da frente direito, os de trás. Não há atalho, porque a chave pode estar em qualquer um e os bolsos não seguem ordem nenhuma. A **busca linear** é isso: percorrer os itens do primeiro ao último, comparando cada um com o que se procura.

```ts
function buscar<T>(lista: T[], alvo: T): number {
  for (let i = 0; i < lista.length; i++) {
    if (lista[i] === alvo) return i; // achou: para na hora
  }
  return -1;                         // olhou tudo e não achou
}
```

O `return` dentro do laço faz a busca **parar no primeiro** que encontra. O `-1` no fim é a convenção pra "não achei", a mesma do `indexOf`.

Quanto custa? Se o alvo está na primeira posição, um passo (o **melhor caso**). Se está na última, ou não existe, n passos (o **pior caso**). Em [[Big O]], que olha como o custo cresce com a entrada, a busca linear é **O(n)**: dobrou a lista, dobrou o trabalho.

E o pior caso mais comum não é o alvo estar no fim, é ele **não existir**. Perguntar "este e-mail já está cadastrado?" numa lista de 100 mil usuários, quando a resposta é não (o caso normal num cadastro), olha os 100 mil.

## Os métodos que escondem um laço

Todos estes são busca linear disfarçada:

```ts
lista.includes(x);              // existe?           → para no primeiro
lista.indexOf(x);               // em que posição?   → para no primeiro
lista.find((u) => u.id === 7);  // qual objeto?      → para no primeiro
lista.some((u) => u.admin);     // algum satisfaz?   → para no primeiro
lista.every((u) => u.ativo);    // todos satisfazem? → para no primeiro que FALHA
lista.filter((u) => u.ativo);   // todos que...      → olha SEMPRE a lista inteira
```

O `find` e o `some` param cedo, o `filter` não. Se você só quer saber se **existe** algum, `lista.filter(...).length > 0` percorre tudo e ainda cria um array à toa; `lista.some(...)` para no primeiro.

> [!warning] Erro comum
> Procurar um objeto por conteúdo com `includes` ou `indexOf`. Eles comparam como o `===`, que pra objetos compara a **referência** (se é o mesmo objeto na memória), e não o conteúdo:
> ```ts
> const usuarios = [{ id: 1 }, { id: 2 }];
> usuarios.includes({ id: 1 });      // false: é outro objeto, recém-criado
> usuarios.some((u) => u.id === 1);  // true: compara o que importa
> ```

> [!info]- Aprofundamento: `includes`, `indexOf` e o `NaN`
> Os dois comparam quase como o `===`, com uma diferença: o `includes` acha `NaN` e o `indexOf` não. `[NaN].includes(NaN)` dá `true`, e `[NaN].indexOf(NaN)` dá `-1`. Raramente importa, mas explica uma diferença que pode aparecer num teste.

## O laço dentro do laço

A busca linear sozinha quase nunca machuca. O problema é ela **dentro de outro laço**. Cada `find` é O(n), e se você fizer um pra cada item de outra lista, o total vira O(n × m):

```ts
// Pra cada um dos 10 mil pedidos, olha até 10 mil clientes: até 100 milhões de comparações
const comCliente = pedidos.map((p) => ({
  ...p,
  cliente: clientes.find((c) => c.id === p.clienteId),
}));

// Monta um Map uma vez (10 mil passos) e cada consulta vira O(1)
const porId = new Map(clientes.map((c) => [c.id, c]));
const comCliente2 = pedidos.map((p) => ({ ...p, cliente: porId.get(p.clienteId) }));
```

As duas versões devolvem o mesmo resultado. A segunda troca até 100 milhões de comparações por uns 20 mil passos: 10 mil pra montar o `Map` e 10 mil consultas.

Esse é talvez o problema de performance mais comum em código de verdade, e ele é invisível em teste com 20 itens. Quando você vir um `find`, `includes` ou `indexOf` dentro de um `for`, `map` ou `filter`, acenda a luz amarela. A cura quase sempre é uma [[Hash Table]], que no JavaScript é o `Map` ou o [[Set]]: estruturas que respondem "existe?" e "qual?" em O(1) em média.

> [!warning] Erro comum
> Montar o `Set` **dentro** do laço: `pedidos.filter((p) => new Set(ids).has(p.id))`. Montar um `Set` é O(n), então isso é tão lento quanto o `includes`, ou pior. Monte uma vez, **antes** do laço, e reuse.

## Quando a busca linear é a certa

Depois disso tudo, parece que a busca linear é vilã. Não é. Ela é a escolha certa em vários casos:

- **Lista pequena.** Com 50 itens, montar um `Map` custa mais que procurar. O computador faz centenas de milhões de comparações simples por segundo.
- **Uma busca só.** Converter pra `Set` (O(n)) custa o mesmo que procurar uma vez (O(n)). Só compensa com muitas buscas.
- **Condição sem chave.** "O primeiro pedido acima de R$ 500 feito num domingo" não tem índice que ajude: tem que olhar.
- **Dados que mudam o tempo todo.** Manter um índice atualizado também custa.

A pergunta certa nunca é "busca linear é ruim?". É: **quantas vezes eu vou procurar, e em quantos itens?** Uma vez em mil itens: linear. Mil vezes em mil itens: `Map` ou `Set`. Muitas vezes em dados já ordenados: [[Busca Binária]], o assunto da próxima nota.

## Resumo

- Busca linear olha um por um: O(n), e o pior caso mais comum é o alvo não existir.
- Busca linear dentro de laço vira O(n × m): monte um `Map` ou `Set` uma vez, antes do laço.
- `includes`, `indexOf`, `find`, `some` e `every` param cedo; `filter` sempre olha tudo.
- `includes` e `indexOf` comparam objetos pela referência: pra conteúdo, use `some` ou `find` com uma condição.
- Lista pequena, uma busca só ou condição sem chave: a linear é a escolha certa.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (30 min).** O gerenciador de tarefas do seu time ganhou um comando que recebe a lista de ids concluídos pelo celular e marca as tarefas. Funciona com 20 tarefas, mas um usuário com 50 mil reclamou de lentidão. No [[Estruturas de Dados do Zero]], crie `exercicios/concluir-tarefas.ts` com 50 mil tarefas e 50 mil ids e escreva duas versões da função que marca as concluídas: uma com `includes` dentro do `map` e outra com um `Set`. Meça cada uma com `performance.now()` e anote os dois tempos e o Big-O de cada versão num comentário no topo do arquivo.

> [!todo] Pronto quando
> - `npx tsx exercicios/concluir-tarefas.ts` imprime o tempo e a quantidade de concluídas das duas versões;
> - as duas versões marcam exatamente a mesma quantidade de tarefas;
> - a versão com `Set` leva poucos milissegundos e a com `includes`, centenas, e o comentário explica a diferença com o Big-O.

> [!tip]- Dica
> Gere as tarefas com `Array.from({ length: 50_000 }, (_, i) => ...)`. Pra ter casos de "não achei" (o pior caso), use ids que só existem pela metade, como os números pares até 100 mil.

> [!success]- Solução
> ```ts
> // exercicios/concluir-tarefas.ts — rode com: npx tsx exercicios/concluir-tarefas.ts
> // includes dentro do map: O(n × m). Set: O(n + m).
> interface Tarefa { id: number; titulo: string; concluida: boolean }
>
> const N = 50_000;
> const tarefas: Tarefa[] = Array.from({ length: N }, (_, i) => ({ id: i, titulo: `Tarefa ${i}`, concluida: false }));
> const idsConcluidos = Array.from({ length: N }, (_, i) => i * 2); // pares até 100 mil: metade existe
>
> // Pra cada tarefa, o includes pode olhar os 50 mil ids
> function comIncludes(tarefas: Tarefa[], ids: number[]): Tarefa[] {
>   return tarefas.map((t) => ({ ...t, concluida: ids.includes(t.id) }));
> }
>
> // O Set é montado UMA vez; cada has é O(1) em média
> function comSet(tarefas: Tarefa[], ids: number[]): Tarefa[] {
>   const concluidos = new Set(ids);
>   return tarefas.map((t) => ({ ...t, concluida: concluidos.has(t.id) }));
> }
>
> function medir(nome: string, marcar: () => Tarefa[]) {
>   const inicio = performance.now();
>   const resultado = marcar();
>   const ms = Math.round(performance.now() - inicio);
>   console.log(`${nome}: ${ms} ms, ${resultado.filter((t) => t.concluida).length} concluídas`);
> }
>
> medir("includes", () => comIncludes(tarefas, idsConcluidos));
> medir("Set", () => comSet(tarefas, idsConcluidos));
> ```
> As duas marcam 25 mil tarefas. A versão com `includes` faz da ordem de 50 mil × 50 mil comparações; a com `Set` faz uns 100 mil passos. O erro mais comum é testar com poucos itens (mil, por exemplo): aí as duas parecem iguais e a medição não prova nada.

## Me teste

> [!question]- Qual o custo da busca linear no melhor e no pior caso?
> Melhor caso O(1), quando o alvo é o primeiro. Pior caso O(n), quando é o último ou não existe.

> [!question]- Qual a diferença entre `some` e `filter(...).length > 0` pra saber se algum item satisfaz uma condição?
> O resultado é o mesmo, mas o `some` para no primeiro que satisfaz. O `filter` sempre percorre a lista inteira e ainda cria um array novo.

> [!question]- Por que `lista.includes({ id: 1 })` devolve `false` mesmo havendo `{ id: 1 }` na lista?
> Porque o `includes` compara objetos pela referência, como o `===`. O objeto do argumento é outro objeto na memória. Use `lista.some((u) => u.id === 1)`.

> [!question]- Quando a busca linear é a melhor escolha?
> Em listas pequenas, quando se faz uma busca só, quando a condição não tem uma chave que dê pra indexar, ou quando os dados mudam o tempo todo.

> [!question]+ Um `pedidos.map((p) => clientes.find((c) => c.id === p.clienteId))`, com 20 mil pedidos e 20 mil clientes, faz cerca de quantas comparações no pior caso?
> - a) 20 mil
> - b) 40 mil
> - c) 20 mil × log(20 mil)
> - d) 400 milhões
>
> > [!check]- Resposta
> > **d)** Pra cada um dos 20 mil pedidos, o `find` pode olhar os 20 mil clientes: 20 mil × 20 mil = 400 milhões. A b) é a confusão mais comum: é o custo com um `Map` montado antes (20 mil pra montar e 20 mil consultas O(1)).

## Consulta rápida

| Método | Devolve | Para cedo? |
|---|---|---|
| `includes(x)` | `boolean` | sim |
| `indexOf(x)` | índice ou `-1` | sim |
| `find(f)` / `findIndex(f)` | item ou `undefined` / índice ou `-1` | sim |
| `findLast(f)` / `findLastIndex(f)` | o último que satisfaz | sim (de trás pra frente) |
| `some(f)` / `every(f)` | `boolean` | sim |
| `filter(f)` | array novo | **não** |

- [MDN: Array.prototype.includes()](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/includes): explica a comparação usada e a diferença com o `indexOf` no caso do `NaN`.

## Conexões

**Antes:** [[Arrays]], [[Big O]] · **Depois:** [[Busca Binária]] · **Relacionados:** [[Hash Table]], [[Set]], [[Map e Set no JavaScript]], [[Trade-offs Tempo x Espaço]]
