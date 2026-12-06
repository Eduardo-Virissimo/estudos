---
tipo: nota
importancia: media
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Arrays]]"
proximo: "[[Pilhas]]"
relacionados:
  - "[[Filas]]"
  - "[[Deque]]"
  - "[[Hash Table]]"
  - "[[Árvore Binária]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Listas Ligadas

> [!abstract] Por que isso importa
> No código do dia a dia você quase nunca vai escrever uma lista ligada: o array do JavaScript resolve. Mas "inverta uma lista ligada" é um dos exercícios mais pedidos em entrevista, e o jeito de pensar com **referências** (quem aponta pra quem) volta em árvores, grafos e em caches como o LRU. Quem domina isto não trava quando o entrevistador pede pra desenhar setas no quadro.

**Ao final, você consegue:**
- montar uma lista ligada com cabeça e cauda e inserir ou remover no começo em O(1);
- trocar as referências na ordem certa, sem perder o resto da lista;
- inverter uma lista ligada em O(n) de tempo e O(1) de memória, explicando cada variável.

## Um nó, e depois uma corrente de nós

Lembra da fileira de armários de [[Arrays]], em que pôr um armário novo no começo obrigava todo mundo a se mudar? Agora pense num trem. Cada vagão só sabe qual vagão vem engatado atrás dele. Pra pôr um vagão novo na frente, você engata o novo na locomotiva e o antigo primeiro vagão atrás dele. Duas ligações trocadas, tenha o trem 5 vagões ou 5 mil.

Isso é uma **lista ligada**: uma sequência de **nós**, em que cada nó guarda um valor e uma referência pro próximo.

```ts
class No<T> {
  valor: T;
  proximo: No<T> | null; // o vagão de trás, ou null se este é o último

  constructor(valor: T, proximo: No<T> | null = null) {
    this.valor = valor;
    this.proximo = proximo;
  }
}

// montando à mão: 1 → 2 → 3
const um = new No(1, new No(2, new No(3)));

// percorrer é seguir as setas até cair no null
let atual: No<number> | null = um;
while (atual !== null) {
  console.log(atual.valor);
  atual = atual.proximo;
}
```

A lista inteira é acessada pela **cabeça** (o primeiro nó), e o último aponta pra `null`. Esse laço do `while` é o coração de tudo que se faz com listas ligadas.

Repare no preço: pra chegar no terceiro elemento, você passa pelo primeiro e pelo segundo. Não existe `lista[2]`. **Acessar a posição i custa O(n)**. É a troca que a lista faz com o array: perde o acesso direto, ganha inserir e remover sem empurrar ninguém.

## A classe, com cabeça e cauda

Na prática, você embrulha os nós numa classe que guarda a cabeça, a **cauda** (o último nó, pra inserir no fim sem percorrer tudo) e o tamanho:

```ts
class ListaLigada<T> {
  private cabeca: No<T> | null = null;
  private cauda: No<T> | null = null;
  tamanho = 0;

  inserirNoInicio(valor: T): void {
    const novo = new No(valor, this.cabeca); // o novo aponta pro antigo primeiro
    this.cabeca = novo;                      // e vira a cabeça
    if (this.cauda === null) this.cauda = novo; // lista estava vazia
    this.tamanho++;
  }

  inserirNoFim(valor: T): void {
    const novo = new No(valor);
    if (this.cauda === null) {
      this.cabeca = this.cauda = novo; // vazia: o novo é cabeça e cauda
    } else {
      this.cauda.proximo = novo;
      this.cauda = novo;
    }
    this.tamanho++;
  }

  removerDoInicio(): T | undefined {
    if (this.cabeca === null) return undefined;
    const valor = this.cabeca.valor;
    this.cabeca = this.cabeca.proximo;
    if (this.cabeca === null) this.cauda = null; // ficou vazia
    this.tamanho--;
    return valor;
  }
}
```

As três operações são O(1): nenhuma percorre a lista. E todas têm um `if` pro caso da **lista vazia**.

> [!warning] Erro comum
> Quase todo bug de lista ligada mora nas pontas: esquecer de zerar a `cauda` quando o último nó sai, ou de definir a `cauda` quando o primeiro entra numa lista vazia. O sintoma aparece depois: um `inserirNoFim` pendura o nó novo num nó que já saiu da lista, e ele "some". Ao testar, comece sempre pela lista vazia e pela lista de um elemento só.

## A ordem em que você troca as setas

Inserir no meio, logo depois de um nó `a`, é trocar duas setas. E a ordem importa:

```ts
// certo: primeiro o novo segura o que vinha depois de a
novo.proximo = a.proximo;
a.proximo = novo;

// errado: a já aponta pro novo, e o resto da lista se perdeu
a.proximo = novo;
novo.proximo = a.proximo; // é o próprio novo: ele aponta pra si mesmo
```

Na versão errada, quando você faz `a.proximo = novo`, a única referência pro resto do trem some. Ninguém mais sabe onde estão os vagões seguintes, e percorrer a lista vira um laço infinito no nó novo.

A regra é: **antes de soltar uma seta, garanta que alguém está segurando o que ela apontava**. Quando travar, desenhe caixinhas e setas no papel. Todo mundo que é bom em ponteiros faz isso, inclusive em entrevista.

## Inverter a lista, o exercício clássico

Inverter (1 → 2 → 3 vira 3 → 2 → 1) usa exatamente a regra acima. Você anda pela lista com três variáveis:

```ts
function inverter<T>(cabeca: No<T> | null): No<T> | null {
  let anterior: No<T> | null = null; // o pedaço já invertido
  let atual = cabeca;                // o nó que vai ser virado
  while (atual !== null) {
    const proximo = atual.proximo; // 1. segura o resto antes de soltar
    atual.proximo = anterior;      // 2. vira a seta pra trás
    anterior = atual;              // 3. anda os dois um passo
    atual = proximo;
  }
  return anterior; // o antigo último é a nova cabeça
}
```

O(n) de tempo e O(1) de memória: nenhum array, nenhuma cópia. Faça uma vez no papel com três nós, anotando as três variáveis em cada volta, e a lista ligada deixa de ser mistério.

## Onde a lista ligada existe de verdade

Se cada nó também guardar o **anterior**, você tem uma lista **duplamente ligada**. Ela anda nos dois sentidos e remove um nó em O(1) quando você já tem a referência pra ele, porque sabe quem vem antes sem procurar. O custo é uma seta a mais pra manter certa em cada operação.

No JavaScript do dia a dia, o array quase sempre ganha: é compacto e muito otimizado. A lista ligada aparece por baixo de outras coisas: [[Filas]] e [[Deque|deques]] eficientes, o histórico de voltar e avançar, e o **cache LRU** (que descarta o item usado há mais tempo), que junta uma [[Hash Table]] com uma lista duplamente ligada pra fazer tudo em O(1). E uma [[Árvore Binária]] é, no fundo, um nó com duas setas em vez de uma.

| | Array | Lista ligada |
|---|---|---|
| Acessar posição i | O(1) | O(n) |
| Inserir ou remover no começo | O(n) | O(1) |
| Inserir no fim | O(1) amortizado | O(1) com cauda |
| Inserir no meio, já tendo o nó | O(n) | O(1) |
| Memória | compacta | um objeto por item, mais as setas |

## Resumo

- Lista ligada são nós com valor e referência pro próximo: inserir e remover no começo é O(1), acessar a posição i é O(n).
- Antes de soltar uma seta, guarde o que ela apontava (`const proximo = atual.proximo`).
- Teste sempre a lista vazia e a de um elemento: é lá que moram os bugs de cabeça e cauda.
- Inverter é o exercício clássico: três variáveis (`anterior`, `atual`, `proximo`), O(1) de memória.
- No dia a dia, prefira array; a lista é a base de filas, caches LRU e árvores.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (40 min).** No [[Estruturas de Dados do Zero]], crie `src/lista-ligada.ts` com o `No` e a `ListaLigada<T>` desta nota e complete com `obter(i)`, `removerValor(valor)` (remove a primeira ocorrência e devolve `true` ou `false`), `inverter()` e `[Symbol.iterator]`, pra que `[...lista]` funcione. O `removerValor` é o difícil: escreva os testes em `testes/lista-ligada.test.ts` **antes** do método, cobrindo remover a cabeça, remover a cauda, remover o único elemento e não achar nada. Rode com `npx tsx --test "testes/**/*.test.ts"`.

> [!todo] Pronto quando
> - os testes passam, incluindo remover a cauda e depois `inserirNoFim` (o novo aparece no fim de `[...lista]`);
> - `[...lista]` depois de `inverter()` mostra a ordem contrária, e inverter uma lista vazia não quebra;
> - `tamanho` sempre bate com `[...lista].length`.

> [!tip]- Dica
> No `removerValor`, ande com duas variáveis, `anterior` e `atual`. Quando achar, há dois casos pra religar (era a cabeça ou não) e um pra conferir depois: se `atual` era a cauda, a nova cauda é `anterior`.

> [!success]- Solução
> ```ts
> // métodos novos dentro da classe ListaLigada<T>
> obter(i: number): T | undefined {
>   if (i < 0 || i >= this.tamanho) return undefined;
>   let atual = this.cabeca!;
>   for (let k = 0; k < i; k++) atual = atual.proximo!; // anda i setas: O(n)
>   return atual.valor;
> }
>
> removerValor(valor: T): boolean {
>   let anterior: No<T> | null = null;
>   let atual = this.cabeca;
>   while (atual !== null && atual.valor !== valor) {
>     anterior = atual;
>     atual = atual.proximo;
>   }
>   if (atual === null) return false;                  // não achou
>   if (anterior === null) this.cabeca = atual.proximo; // era a cabeça
>   else anterior.proximo = atual.proximo;              // pula o nó
>   if (atual === this.cauda) this.cauda = anterior;    // era a cauda
>   this.tamanho--;
>   return true;
> }
>
> inverter(): void {
>   this.cauda = this.cabeca; // a cabeça antiga vai virar a cauda
>   let anterior: No<T> | null = null;
>   let atual = this.cabeca;
>   while (atual !== null) {
>     const proximo = atual.proximo;
>     atual.proximo = anterior;
>     anterior = atual;
>     atual = proximo;
>   }
>   this.cabeca = anterior;
> }
>
> *[Symbol.iterator](): Generator<T> {
>   for (let atual = this.cabeca; atual !== null; atual = atual.proximo) yield atual.valor;
> }
> ```
> ```ts
> // testes/lista-ligada.test.ts
> import { test } from "node:test";
> import assert from "node:assert/strict";
> import { ListaLigada } from "../src/lista-ligada.js";
>
> const lista = (...xs: number[]) => {
>   const l = new ListaLigada<number>();
>   for (const x of xs) l.inserirNoFim(x);
>   return l;
> };
>
> test("remover a cauda atualiza a cauda", () => {
>   const l = lista(1, 2, 3);
>   assert.equal(l.removerValor(3), true);
>   l.inserirNoFim(4);
>   assert.deepEqual([...l], [1, 2, 4]);
> });
>
> test("remover o único elemento deixa a lista vazia", () => {
>   const l = lista(1);
>   l.removerValor(1);
>   l.inserirNoFim(9);
>   assert.deepEqual([...l], [9]);
>   assert.equal(l.tamanho, 1);
> });
>
> test("remover a cabeça e não achar nada", () => {
>   const l = lista(1, 2);
>   assert.equal(l.removerValor(1), true);
>   assert.equal(l.removerValor(7), false);
>   assert.deepEqual([...l], [2]);
> });
>
> test("inverter", () => {
>   const l = lista(1, 2, 3);
>   l.inverter();
>   assert.deepEqual([...l], [3, 2, 1]);
>   l.inserirNoFim(0); // a cauda nova precisa estar certa
>   assert.deepEqual([...l], [3, 2, 1, 0]);
> });
> ```
> Lembre de exportar a classe (`export class ListaLigada<T>`). O erro mais comum é esquecer a linha `if (atual === this.cauda)`: o teste de remover a cauda e depois inserir no fim pega isso, porque o nó novo seria pendurado no nó removido.

## Me teste

> [!question]- Por que acessar a posição i numa lista ligada é O(n)?
> Porque não há conta de endereço: a única forma de chegar no i-ésimo nó é começar na cabeça e seguir as referências `proximo`, uma a uma.

> [!question]- Pra que serve guardar a `cauda` além da `cabeca`?
> Pra inserir no fim em O(1). Sem ela, cada inserção no fim teria que percorrer a lista inteira até o último nó.

> [!question]- Quais casos de teste pegam a maioria dos bugs de lista ligada?
> Lista vazia, lista com um elemento só e operações nas pontas, principalmente remover o último nó e esquecer de atualizar a `cauda`.

> [!question]- Explique as três variáveis do algoritmo de inverter a lista.
> `anterior` é o pedaço já invertido, `atual` é o nó sendo virado e `proximo` segura o resto da lista antes de a seta de `atual` ser virada pra trás. No fim, `anterior` é a nova cabeça.

> [!question]+ Pra inserir `novo` logo depois do nó `a`, qual ordem está certa?
> - a) `a.proximo = novo; novo.proximo = a.proximo;`
> - b) `novo.proximo = a; a.proximo = novo;`
> - c) Tanto faz a ordem, o resultado é o mesmo
> - d) `novo.proximo = a.proximo; a.proximo = novo;`
>
> > [!check]- Resposta
> > **d)** Primeiro o novo segura o resto da lista, depois `a` passa a apontar pro novo. Na a), quando você lê `a.proximo` ele já é o `novo`, então o nó aponta pra si mesmo e o resto da lista se perde.

## Conexões

**Antes:** [[Arrays]] · **Depois:** [[Pilhas]] · **Relacionados:** [[Filas]], [[Deque]], [[Hash Table]], [[Árvore Binária]] · **Projeto:** [[Estruturas de Dados do Zero]]
