---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Sistemas Operacionais]]"
  - "[[Recursão]]"
proximo: "[[Memória Virtual e Paginação]]"
relacionados:
  - "[[Funções Puras e Imutabilidade]]"
  - "[[Garbage Collector]]"
  - "[[Ponteiros]]"
tags:
  - programacao/sistemas-operacionais
nivel: escrito
revisado:
---

# Stack e Heap (Memória)

> [!abstract] Por que isso importa
> "Maximum call stack size exceeded", objetos que mudam "sozinhos" quando você altera uma cópia, e a pergunta de entrevista "qual a diferença entre stack e heap?" têm a mesma raiz: as duas regiões de memória onde o seu programa guarda as coisas. Entender onde ficam as variáveis locais e onde ficam os objetos explica a passagem por referência, o estouro de pilha na recursão e por que o JavaScript precisa de um coletor de lixo.

**Ao final, você consegue:**
- explicar o que fica na stack e o que fica no heap;
- explicar o estouro de pilha e como evitá-lo numa recursão;
- ligar o modelo de memória à passagem por valor e por referência.

## A pilha de pratos e o depósito

O gancho:
- A **stack** (pilha) é uma **pilha de pratos**: cada função chamada coloca um prato em cima, com as variáveis locais dela; quando a função termina, o prato de cima sai. Só se mexe no topo. É rápida e organizada, mas pequena.
- O **heap** é um **depósito** grande: as coisas ficam onde houver espaço, com uma etiqueta de endereço. Cabe muito e o tamanho varia, mas alguém precisa limpar o que ninguém usa mais.

## A stack: um prato por chamada

```ts
function dobro(n: number) { return n * 2; }
function calcular() {
  const x = 10;
  return dobro(x) + 1;
}
calcular();
```

```text
chamou calcular()  →  [calcular: x=10]
chamou dobro(10)   →  [dobro: n=10] [calcular: x=10]
dobro terminou     →  [calcular: x=10]
calcular terminou  →  (vazia)
```

Cada prato (o *stack frame*) guarda os parâmetros, as variáveis locais e o ponto pra onde voltar. É a mesma pilha de chamadas da stack trace dos erros ([[Ler Mensagens de Erro]]).

A pilha tem um tamanho limitado (no Node, alguns milhares de chamadas em profundidade). Uma recursão sem caso base, ou profunda demais, empilha pratos até não caber mais:

```ts
function contar(n: number): number { return contar(n + 1); }   // sem caso base
contar(0);   // RangeError: Maximum call stack size exceeded
```

> [!warning] Erro comum
> Achar que o estouro de pilha só acontece com recursão infinita. Uma recursão **correta**, mas profunda (percorrer uma lista ligada de 100 mil itens recursivamente, por exemplo), também estoura. Pra profundidades grandes ou desconhecidas, troque a recursão por um laço com uma pilha própria num array, que mora no heap e cresce o quanto precisar ([[Recursão]]).

## O heap: onde moram os objetos

Objetos, arrays e funções ficam no **heap**. A variável na stack guarda só uma **referência** (o endereço do objeto no depósito):

```ts
function exemplo() {
  const nivel = 18;                          // stack: o próprio valor
  const ana = { nick: "Ana_Suporte" };       // stack: a referência; heap: o objeto
  const outra = ana;                         // copia a REFERÊNCIA: as duas apontam pro mesmo objeto
  outra.nick = "Ana_Mid";
  console.log(ana.nick);                     // "Ana_Mid"
}
```

Isso explica a passagem **por valor** e **por referência** em JavaScript: valores primitivos (números, textos, booleanos) são copiados; objetos são acessados pela referência, e alterar o objeto pela cópia altera o original ([[Funções Puras e Imutabilidade]]).

Quando a função termina, o prato dela sai da stack, mas o objeto continua no heap. Se nenhuma variável aponta mais pra ele, ele vira lixo, e o [[Garbage Collector]] o recolhe. Em linguagens sem coletor, como C, é você quem devolve essa memória ([[malloc e free]]).

## Comparando

| | Stack | Heap |
|---|---|---|
| guarda | chamadas, parâmetros, variáveis locais, referências | objetos, arrays, closures |
| organização | pilha: entra e sai pelo topo | blocos onde houver espaço |
| velocidade | muito rápida | mais lenta pra alocar |
| tamanho | pequeno e fixo | grande, cresce conforme o uso |
| quem limpa | sai sozinho quando a função termina | o garbage collector (ou você, em C) |

O "out of memory" do Node é o heap cheio (`JavaScript heap out of memory`), um problema diferente do estouro de pilha.

## Resumo

- A stack é a pilha de pratos: um prato por chamada, com as variáveis locais; sai quando a função termina.
- Recursão profunda demais estoura a pilha; troque por laço com uma pilha própria.
- O heap é o depósito dos objetos; as variáveis guardam referências.
- Primitivos são copiados; objetos são compartilhados pela referência.
- Objetos sem referência viram lixo e são recolhidos pelo GC; heap cheio é outro erro.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Stack ou heap? (a) o parâmetro `n` de uma função; (b) o array `[1, 2, 3]` criado dentro de uma função; (c) a referência pra esse array; (d) um objeto de configuração criado na inicialização.
2. Desenhe a pilha de chamadas no momento mais profundo de `fatorial(3)` recursivo.
3. Uma função recursiva percorre uma árvore de pastas e estoura a pilha num diretório muito profundo. Como reescrever?
4. Por que `const b = a; b.push(4)` altera o array `a`?
5. Qual a diferença entre "Maximum call stack size exceeded" e "JavaScript heap out of memory"?

> [!success]- Gabarito
> 1. (a) stack; (b) heap; (c) stack; (d) heap.
> 2. Do topo pra baixo: `fatorial(1)`, `fatorial(2)`, `fatorial(3)`, e a função que chamou.
> 3. Com um laço e uma pilha própria num array: começa com a pasta raiz, e a cada volta tira uma pasta da pilha, processa e coloca as subpastas na pilha.
> 4. Porque `b` recebeu uma cópia da referência; as duas variáveis apontam pro mesmo array no heap.
> 5. O primeiro é a pilha de chamadas cheia (recursão profunda demais); o segundo é o heap cheio (objetos demais na memória, muitas vezes um vazamento).

## Me teste

> [!question]- O que fica na stack e o que fica no heap?
> Na stack ficam as chamadas de função, com parâmetros, variáveis locais e referências; no heap ficam os objetos, arrays e closures.

> [!question]- O que causa um "Maximum call stack size exceeded"?
> Chamadas aninhadas demais (normalmente recursão sem caso base ou muito profunda) enchendo a pilha de chamadas.

> [!question]- Por que alterar um objeto recebido como argumento altera o original?
> Porque a função recebe uma cópia da referência, que aponta pro mesmo objeto no heap.

> [!question]- Como a pilha de chamadas explica a "descida" e a "volta" da [[Recursão]]?
> Cada chamada recursiva empilha um prato novo; ao atingir o caso base, os pratos vão saindo um a um, e cada função termina o seu cálculo com o resultado da de cima.

> [!question]+ O que acontece com o objeto criado dentro de uma função quando ela termina?
> - a) Some junto com o prato da stack
> - b) Continua no heap e, se nada mais apontar pra ele, é recolhido pelo garbage collector
> - c) Fica pra sempre na memória
> - d) É copiado pra função que chamou
>
> > [!check]- Resposta
> > **b)** O prato da stack sai, mas o objeto mora no heap. Se ele foi retornado ou guardado em algum lugar, continua vivo; se não, vira lixo coletável.

## Conexões

**Antes:** [[Sistemas Operacionais]], [[Recursão]] · **Depois:** [[Memória Virtual e Paginação]] · **Relacionados:** [[Funções Puras e Imutabilidade]], [[Garbage Collector]], [[Ponteiros]]
