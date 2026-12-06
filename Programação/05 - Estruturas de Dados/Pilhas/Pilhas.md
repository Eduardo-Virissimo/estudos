---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Arrays]]"
  - "[[Recursão]]"
proximo: "[[Filas]]"
relacionados:
  - "[[DFS (Busca em Profundidade)]]"
  - "[[Classes no TypeScript]]"
  - "[[Generics]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Pilhas

> [!abstract] Por que isso importa
> Você aperta Ctrl+Z no editor e volta a última coisa que fez; aperta de novo e volta a anterior. Um erro de recursão infinita derruba o Node com `Maximum call stack size exceeded`. As duas cenas são a mesma estrutura: a pilha. Ela é simples (três operações) e cai muito em entrevista, porque um monte de problema que parece difícil fica fácil quando você percebe que "o mais recente importa primeiro".

**Ao final, você consegue:**
- implementar uma `Pilha<T>` com `push`, `pop` e `peek` em O(1);
- resolver o problema de parênteses balanceados com uma pilha;
- trocar uma recursão por um laço com pilha explícita, quando a recursão estoura.

## Três operações, e um array já resolve

Pense numa pilha de pratos: o último que entrou é o primeiro a sair. Essa regra tem nome, **LIFO** (*last in, first out*), e a pilha só deixa mexer no **topo**:

- `push(x)`: põe x no topo;
- `pop()`: tira e devolve o do topo;
- `peek()`: olha o do topo sem tirar.

No JavaScript, um array já faz isso, porque `push` e `pop` mexem no fim, e o fim é barato (visto em [[Arrays]]). O exemplo que volta na nota é o histórico de desfazer de um editor:

```ts
const desfazer: string[] = [];
desfazer.push("escreveu frase");
desfazer.push("apagou palavra");
desfazer.push("colou parágrafo");

desfazer.pop();   // "colou parágrafo": o último que entrou sai primeiro
desfazer.at(-1);  // "apagou palavra": o peek, sem tirar
```

Então por que escrever uma classe? Porque o array deixa fazer **tudo**: `shift`, `splice`, `arr[0] = ...`. Uma classe `Pilha` restringe de propósito, e essa restrição documenta: quem lê `Pilha` sabe que ali só se mexe no topo. Com [[Classes no TypeScript]] e [[Generics]], fica assim:

```ts
class Pilha<T> {
  private itens: T[] = [];

  push(item: T): void { this.itens.push(item); }
  pop(): T | undefined { return this.itens.pop(); }
  peek(): T | undefined { return this.itens.at(-1); }
  get tamanho(): number { return this.itens.length; }
  vazia(): boolean { return this.itens.length === 0; }
}
```

Todas as operações são O(1). E o `private` garante que ninguém de fora mexa no array por baixo.

> [!warning] Erro comum
> `pop()` numa pilha vazia não dá erro: devolve `undefined`. Se a sua pilha pode guardar `undefined` como valor, você não sabe se ela estava vazia ou se o topo era `undefined`. Por isso existe o `vazia()`: confira antes de tirar quando isso importar.

## Parênteses balanceados

É o exercício clássico, e o melhor exemplo de "o mais recente importa primeiro". Dada uma string como `"{[()]}"`, os parênteses fecham direito?

Pense no que acontece quando você lê um `)`. Ele precisa fechar **o último que foi aberto e ainda não fechou**. Não o primeiro: o último. Isso é uma pilha:

```ts
function balanceado(texto: string): boolean {
  const pares: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const abertos = new Pilha<string>();

  for (const ch of texto) {
    if (ch === "(" || ch === "[" || ch === "{") {
      abertos.push(ch);                               // abriu: guarda
    } else if (ch in pares) {
      if (abertos.pop() !== pares[ch]) return false;  // fechou o errado, ou nada aberto
    }
  }
  return abertos.vazia(); // sobrou algum aberto?
}

balanceado("{[()]}"); // true
balanceado("([)]");   // false: o ] tenta fechar o (
balanceado("((");     // false: sobrou aberto
balanceado(")(");     // false: fechou sem nada aberto
```

O exemplo mostrou as duas bordas que derrubam quem resolve isso pela primeira vez. Fechar com a pilha vazia é tratado de graça: `pop()` devolve `undefined`, que é diferente de `"("`. E o `return abertos.vazia()` no fim pega quem abriu e nunca fechou.

> [!warning] Erro comum
> Terminar com `return true` em vez de `return abertos.vazia()`. Durante o laço, `"(("` nunca dá erro: as aberturas só ficam na pilha. Sem a conferência final, ela passa como balanceada.

É assim que o seu editor destaca o parêntese que combina, e que o compilador reclama de chave faltando.

## A pilha escondida em todo lugar

Depois que você enxerga, vê em todo canto. O botão **voltar** do navegador é uma pilha de páginas. A **call stack** é uma pilha de chamadas de função, cada uma esperando a de cima terminar, como você viu em [[Recursão]]. Uma recursão sem fim empilha chamadas até o limite, e o Node para com `RangeError: Maximum call stack size exceeded`.

Daí sai um truque útil: **toda recursão pode virar um laço com uma pilha sua**. A pilha guarda o que falta visitar. É exatamente como se faz [[DFS (Busca em Profundidade)]] sem recursão:

```ts
type Pasta = { nome: string; subpastas: Pasta[] };

function listar(raiz: Pasta): void {
  const faltam = new Pilha<Pasta>();
  faltam.push(raiz);
  while (!faltam.vazia()) {
    const pasta = faltam.pop()!;               // o ! diz: aqui nunca é undefined
    console.log(pasta.nome);
    for (const sub of pasta.subpastas) faltam.push(sub);
  }
}
```

A recursão usa a pilha do sistema, que tem tamanho limitado. A versão com laço usa uma pilha sua, guardada na memória comum do programa, que só acaba quando a memória acaba. Pra estruturas muito fundas, essa troca evita o estouro.

> [!info]- Aprofundamento: pilha monotônica
> Uma família de problemas mais avançada usa a pilha pra responder, pra cada item, "qual o próximo maior que ele?" (por exemplo, "quantos dias até um dia mais quente?") em O(n). A pilha guarda os itens que ainda esperam resposta, e cada item novo resolve todos os da pilha que são menores que ele. No LeetCode, procure por *Daily Temperatures* quando quiser treinar.

## Resumo

- Pilha é LIFO: o último a entrar é o primeiro a sair.
- `push`, `pop` e `peek` são O(1); um array usando só `push`/`pop` já é uma pilha.
- Se o problema fala de "o mais recente que ainda não foi resolvido", pense em pilha.
- Parênteses balanceados: empilha na abertura, desempilha no fechamento e confere se sobrou algo.
- Toda recursão vira laço com uma pilha explícita, o que evita estourar a call stack.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/pilha/`.

**Desafio (35 min).** Você vai escrever uma calculadora de **notação polonesa reversa**, o formato que calculadoras HP e muitos interpretadores usam por dentro: os operadores vêm depois dos números, então `"3 4 + 2 *"` dá 14. Cada número vai pra pilha; cada operador tira dois, calcula e empilha o resultado. Em `praticas/pilha/rpn.ts`, crie `calcularRPN(expressao)` usando a `Pilha<T>` da nota, com `+`, `-`, `*` e `/`. Expressões quebradas, como `"3 +"`, `"1 2"` ou `""`, devem lançar um erro com mensagem clara. Rode com `npx tsx rpn.ts`.

> [!todo] Pronto quando
> - `calcularRPN("3 4 + 2 *")` dá `14` e `calcularRPN("10 4 -")` dá `6` (não `-6`);
> - `"3 +"`, `"1 2"`, `""` e `"3 x +"` lançam erro, conferido com `assert.throws`;
> - o Big-O de tempo e de espaço está anotado num comentário.

> [!tip]- Dica
> Quando chega um operador, o primeiro `pop()` devolve o **segundo** operando (o de cima). Em `-` e `/` a ordem muda o resultado. E no fim, uma expressão válida deixa exatamente um número na pilha.

> [!success]- Solução
> ```ts
> // rpn.ts — O(n) de tempo e O(n) de espaço (n = número de tokens)
> import assert from "node:assert/strict";
>
> class Pilha<T> {
>   private itens: T[] = [];
>   push(item: T): void { this.itens.push(item); }
>   pop(): T | undefined { return this.itens.pop(); }
>   get tamanho(): number { return this.itens.length; }
> }
>
> function calcularRPN(expressao: string): number {
>   const pilha = new Pilha<number>();
>   const tokens = expressao.split(/\s+/).filter(Boolean); // "" vira [], e não [""]
>
>   for (const token of tokens) {
>     if (["+", "-", "*", "/"].includes(token)) {
>       const b = pilha.pop(); // o de cima é o SEGUNDO operando
>       const a = pilha.pop();
>       if (a === undefined || b === undefined) throw new Error(`faltam números antes de "${token}"`);
>       if (token === "+") pilha.push(a + b);
>       else if (token === "-") pilha.push(a - b);
>       else if (token === "*") pilha.push(a * b);
>       else pilha.push(a / b);
>     } else {
>       const n = Number(token);
>       if (Number.isNaN(n)) throw new Error(`token inválido: "${token}"`);
>       pilha.push(n);
>     }
>   }
>
>   if (pilha.tamanho !== 1) throw new Error("expressão incompleta: sobrou mais de um número, ou nenhum");
>   return pilha.pop()!;
> }
>
> assert.equal(calcularRPN("3 4 + 2 *"), 14);
> assert.equal(calcularRPN("10 4 -"), 6);
> assert.throws(() => calcularRPN("3 +"));
> assert.throws(() => calcularRPN("1 2"));
> assert.throws(() => calcularRPN(""));
> assert.throws(() => calcularRPN("3 x +"));
> console.log("tudo certo");
> ```
> O erro mais comum é tirar os operandos na ordem errada e calcular `b - a`: `"10 4 -"` daria `-6`. O segundo é esquecer o `filter(Boolean)`: `Number("")` é `0`, e a expressão vazia devolveria 0 em vez de erro.

No [[Estruturas de Dados do Zero]], esta `Pilha<T>` vai pra `src/pilha.ts` com os testes, e o parênteses balanceados vira um dos 30 exercícios.

## Me teste

> [!question]- O que significa LIFO? Dê dois exemplos do dia a dia de um dev.
> *Last in, first out*: o último a entrar é o primeiro a sair. Exemplos: o Ctrl+Z do editor, o botão voltar do navegador e a call stack.

> [!question]- Por que um array do JavaScript serve como pilha eficiente?
> Porque `push` e `pop` mexem no fim do array, que é O(1). Basta nunca mexer no começo.

> [!question]- No algoritmo de parênteses balanceados, por que conferir se a pilha está vazia no fim?
> Porque aberturas que nunca foram fechadas, como em `"(("`, não geram erro durante o laço: só ficam na pilha. Se sobrou algo, não está balanceado.

> [!question]- Como percorrer uma árvore muito profunda sem estourar a call stack?
> Trocando a recursão por um laço com uma pilha explícita, que guarda os nós que faltam visitar. Ela fica na memória comum do programa, sem o limite da call stack.

> [!question]+ Você empilha 1, 2 e 3, nessa ordem, e faz `pop()` duas vezes. O que sai?
> - a) 1 e depois 2
> - b) 3 e depois 1
> - c) 3 e depois 2
> - d) 1 e depois 3
>
> > [!check]- Resposta
> > **c)** O último a entrar (3) sai primeiro, e depois o que estava embaixo dele (2). Quem responde "1 e 2" está pensando em fila, que é FIFO: o primeiro a entrar sai primeiro.

## Consulta rápida

| Operação | Com array | Custo |
|---|---|---|
| Empilhar | `arr.push(x)` | O(1) |
| Desempilhar | `arr.pop()` | O(1) |
| Olhar o topo | `arr.at(-1)` | O(1) |
| Está vazia? | `arr.length === 0` | O(1) |

- [MDN: Array.prototype.pop](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/pop): confirma o comportamento com array vazio (devolve `undefined`) e que o array original é alterado.

## Conexões

**Antes:** [[Arrays]], [[Recursão]] · **Depois:** [[Filas]] · **Relacionados:** [[DFS (Busca em Profundidade)]], [[Classes no TypeScript]], [[Generics]] · **Projeto:** [[Estruturas de Dados do Zero]]
