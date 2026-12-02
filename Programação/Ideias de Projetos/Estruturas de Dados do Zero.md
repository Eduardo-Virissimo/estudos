---
tipo: projeto
importancia: alta
tempo: 6 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Classes no TypeScript]]"
  - "[[Generics]]"
  - "[[Big O]]"
relacionados:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/projetos
---

# Estruturas de Dados do Zero

> [!abstract] Por que isso importa
> Este é o projeto do Estágio 2 do [[Roadmap]]. Ninguém vai te pedir pra escrever uma hash table no trabalho, mas depois de escrever uma você nunca mais usa um `Map` sem saber quanto ele custa. É isso que a entrevista técnica cobra: resolver um exercício e **explicar o Big-O** da sua solução. Um repositório com as estruturas testadas e 30 exercícios anotados é a prova de que você sabe escolher, não só decorar.

## O que você vai construir

Um repositório em TypeScript onde você mesmo escreve, sem biblioteca nenhuma, as estruturas que todo programa usa por baixo dos panos: pilha, fila, hash table e árvore de busca. Ao lado delas, um caderno de 30 exercícios resolvidos, cada um com a ideia e o Big-O anotados.

```text
estruturas-do-zero/
  src/
    pilha.ts          class Pilha<T>
    fila.ts           class Fila<T>        (sem usar shift)
    hash-table.ts     class TabelaHash<V>
    bst.ts            class ArvoreBusca
  testes/
    pilha.test.ts     node:test + node:assert
    ...
  exercicios/
    001-two-sum.ts
    002-valid-parentheses.ts
    ...
  README.md           a tabela dos 30 exercícios com o Big-O de cada um
```

Cada nota do Estágio 2 termina com um desafio que constrói uma peça daqui. Quando você terminar as notas, o repositório está quase pronto.

Os testes usam o que já vem no Node, sem instalar framework: `node:test` e `node:assert`. O [[Vitest]] chega no Estágio 3.

```ts
// testes/pilha.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { Pilha } from "../src/pilha.js"; // .js mesmo, como em Módulos ES

test("pop devolve o último que entrou", () => {
  const p = new Pilha<number>();
  p.push(1);
  p.push(2);
  assert.equal(p.pop(), 2);
  assert.equal(p.tamanho, 1);
});

test("pop numa pilha vazia devolve undefined", () => {
  assert.equal(new Pilha<number>().pop(), undefined);
});
```

Pra rodar, instale só o `tsx` (ele executa TypeScript direto) e coloque no `package.json` o script `"test": "tsx --test \"testes/**/*.test.ts\""`. As aspas deixam o próprio Node expandir o padrão, do mesmo jeito no Windows e no Linux.

## Requisitos

**Obrigatórios**
- [ ] `Pilha<T>`: `push`, `pop`, `peek`, `tamanho`, `vazia`
- [ ] `Fila<T>`: `enfileirar`, `desenfileirar`, `frente`, `tamanho`, tudo em O(1)
- [ ] `TabelaHash<V>` com chave `string`: `set`, `get`, `has`, `delete`, com tratamento de colisão e redimensionamento
- [ ] `ArvoreBusca`: `inserir`, `contem`, `remover`, `emOrdem`, `altura`
- [ ] um teste pra cada operação, incluindo os casos de borda: estrutura vazia, um elemento só, chave repetida
- [ ] 30 exercícios em `exercicios/`, cada um com um comentário no topo: link do problema, a ideia em uma frase, Big-O de tempo e de espaço
- [ ] TypeScript com `strict: true` e nenhum `any`; as estruturas são genéricas (`Pilha<T>`), não presas a `number`
- [ ] nada de atalho: a `Fila` não usa `shift` (ele é O(n), porque reposiciona todos os itens), a `TabelaHash` não usa `Map` nem objeto por dentro (use um array de baldes) e a árvore é feita de nós com `esquerda` e `direita`

**Extras (se sobrar tempo)**
- [ ] `ListaLigada<T>` com `inverter()`
- [ ] `MinHeap` e uma fila de prioridade em cima dele
- [ ] `Trie` com `comPrefixo("pro")`
- [ ] `Grafo` com lista de adjacência, BFS, DFS e Dijkstra
- [ ] um `benchmark.ts` que compara a sua `Fila` com `array.shift()` em 100 mil itens, com o resultado no README

## Etapas

### Etapa 1: repositório e o primeiro teste
Crie o repositório `estruturas-do-zero` no GitHub, configure o TypeScript com `strict` e faça um teste bobo passar (`assert.equal(1 + 1, 2)`). Usa: [[Git Básico]], [[Configurando um Projeto TypeScript]], [[Módulos ES (import e export)]].
**Pronta quando:** `npm test` mostra 1 teste passando e o primeiro commit está no GitHub.

### Etapa 2: pilha e fila
Escreva as duas classes e os testes delas. Na fila, guarde os itens num objeto ou array e um índice de "quem é o próximo": desenfileirar só avança o índice, sem mover ninguém. Usa: [[Pilhas]], [[Filas]], [[Classes no TypeScript]], [[Generics]].
**Pronta quando:** todos os testes passam, inclusive `desenfileirar` e `pop` em estrutura vazia devolvendo `undefined`.

### Etapa 3: hash table
Um array de baldes; cada balde é uma lista de pares `[chave, valor]`. Quando a quantidade de itens passar de 75% do número de baldes, dobre o array e redistribua tudo. Usa: [[Hash Table]], [[Arrays]], [[Complexidade Amortizada]].
**Pronta quando:** um teste insere 1.000 chaves, lê todas de volta e confirma que o número de baldes cresceu; outro teste força duas chaves no mesmo balde e as duas continuam acessíveis.

### Etapa 4: árvore de busca
Nós com `valor`, `esquerda` e `direita`. O `remover` é a parte difícil: trate os três casos (nó sem filho, com um filho, com dois filhos). Usa: [[Árvore Binária de Busca (BST)]], [[Árvore Binária]], [[Recursão]].
**Pronta quando:** `emOrdem()` devolve os valores ordenados depois de qualquer sequência de inserções, e existe um teste pra cada caso do `remover`.

### Etapa 5: os 30 exercícios
Escolha no [LeetCode](https://leetcode.com/problemset/) (filtro *Easy* e *Medium*) ou no [Beecrowd](https://judge.beecrowd.com/). Uma distribuição que cobre o estágio: 6 de arrays e strings, 4 de hash e set, 4 de pilha e fila, 4 de árvore, 4 de grafo (BFS/DFS), 4 de busca binária e two pointers/sliding window, 4 de programação dinâmica e greedy. Faça um commit por exercício. Usa: [[Big O]], [[Two Pointers]], [[Sliding Window]], [[Busca Binária]], [[BFS (Busca em Largura)]], [[DFS (Busca em Profundidade)]], [[Programação Dinâmica]], [[Greedy]], [[Conventional Commits]].
**Pronta quando:** o README tem uma tabela com 30 linhas, no formato abaixo.

| # | Problema | Ideia | Tempo | Espaço |
|---|---|---|---|---|
| 1 | Two Sum | `Map` de "valor que falta → índice" | O(n) | O(n) |
| 2 | Valid Parentheses | pilha de aberturas | O(n) | O(n) |

### Etapa 6: extras
Só depois de tudo acima. Cada extra é uma estrutura nova com os seus testes, no mesmo padrão. Usa: [[Listas Ligadas]], [[Heap (Estrutura de Dados)]], [[Trie]], [[Grafos]], [[Dijkstra]].
**Pronta quando:** cada extra feito tem testes passando e uma linha no README.

## Pronto quando

> [!todo] Pronto quando
> - as quatro estruturas obrigatórias existem, sem atalho, e `npm test` passa;
> - a tabela do README tem 30 exercícios com ideia, tempo e espaço;
> - você escolhe 5 linhas da tabela ao acaso e explica em voz alta, sem olhar, por que cada Big-O é o que é.

## Como mostrar no portfólio

No README, coloque: o que é o repositório em uma frase, como rodar os testes, uma tabela com cada estrutura e o Big-O de cada operação, e a tabela dos 30 exercícios. Acrescente uma seção "Decisões" com dois ou três porquês: por que a fila não usa `shift`, quando a hash table redimensiona e o que isso faz com o custo médio, qual caso do `remover` deu mais trabalho. Numa entrevista, abra o repositório e explique uma estrutura e um exercício: mostrar que você sabe o custo do que escreveu vale mais que o número de exercícios.

## Conexões

**Tópicos usados:** [[Pilhas]] · [[Filas]] · [[Hash Table]] · [[Árvore Binária de Busca (BST)]] · [[Big O]] · [[Generics]] · [[Classes no TypeScript]] · **Relacionados:** [[Gerenciador de Tarefas no Terminal]]
