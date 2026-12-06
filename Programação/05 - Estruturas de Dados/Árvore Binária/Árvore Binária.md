---
tipo: nota
importancia: media
tempo: 55 min
revisao: 10 min
pre-requisitos:
  - "[[Recursão]]"
  - "[[Listas Ligadas]]"
proximo: "[[Árvore Binária de Busca (BST)]]"
relacionados:
  - "[[Filas]]"
  - "[[BFS (Busca em Largura)]]"
  - "[[DFS (Busca em Profundidade)]]"
  - "[[Árvores Balanceadas (AVL e Rubro-Negra)]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Árvore Binária

> [!abstract] Por que isso importa
> Numa entrevista com live coding, "inverta esta árvore binária" ou "qual a profundidade máxima desta árvore?" aparecem o tempo todo, e quem trava costuma travar no raciocínio, não no código. No trabalho, árvores estão por toda parte: o DOM de uma página React, as pastas de um projeto, um JSON aninhado, uma thread de comentários. A árvore binária é o caso mais simples, onde você aprende o jeito de pensar que resolve todas elas.

**Ao final, você consegue:**
- montar uma árvore binária em TypeScript e usar raiz, folha, altura e subárvore sem confundir os termos;
- escrever funções recursivas sobre árvores com o caso base no `null`, sem `if` extra pra nó com um filho só;
- dizer a saída das quatro travessias (pré, em, pós-ordem e por nível) de uma árvore desenhada no papel.

## Um nó com duas setas

Até aqui, toda estrutura era uma **linha**: array, lista, pilha, fila. Cada item tem no máximo um vizinho de cada lado. A árvore é a primeira que **se ramifica**: um nó no topo se divide em filhos, que se dividem em filhos, até as pontas.

Pense no chaveamento de um campeonato, de cabeça pra baixo: a final no topo, as semis embaixo dela, depois as quartas. Numa **árvore binária**, cada nó tem **no máximo dois filhos**, o da esquerda e o da direita. O nó é o de uma [[Listas Ligadas|lista ligada]] com duas setas em vez de uma:

```ts
class NoArvore<T> {
  constructor(
    public valor: T,
    public esquerda: NoArvore<T> | null = null, // filho da esquerda (ou nenhum)
    public direita: NoArvore<T> | null = null,  // filho da direita (ou nenhum)
  ) {}
}

//        1
//       / \
//      2   3
//     / \   \
//    4   5   6
const raiz = new NoArvore(1,
  new NoArvore(2, new NoArvore(4), new NoArvore(5)),
  new NoArvore(3, null, new NoArvore(6)),
);
```

Esta árvore vai voltar na nota inteira. O vocabulário, de uma vez: a **raiz** é o nó do topo (o 1), o único sem pai. Os **filhos** de um nó saem dele (2 e 3 são filhos de 1). Uma **folha** não tem filhos (4, 5 e 6). A **profundidade** de um nó é quantos passos ele está da raiz, e a **altura** da árvore é a maior profundidade (aqui, 2).

E a propriedade que faz tudo funcionar: **cada filho é a raiz de uma árvore menor**, uma subárvore. O 2, com o 4 e o 5, é uma árvore completa por si só.

## Pensar em subárvores

Quase todo problema de árvore se resolve com uma pergunta: **"se eu já soubesse a resposta da subárvore da esquerda e da direita, como juntaria as duas?"**. É a pergunta da [[Recursão]] (uma função que resolve o problema chamando a si mesma num pedaço menor), aplicada a árvores.

Quantos nós a árvore tem? Os da esquerda, mais os da direita, mais eu. Qual a altura? A da subárvore mais alta, mais um andar:

```ts
function contar<T>(no: NoArvore<T> | null): number {
  if (no === null) return 0;                         // árvore vazia: zero nós
  return 1 + contar(no.esquerda) + contar(no.direita);
}

function altura<T>(no: NoArvore<T> | null): number {
  if (no === null) return -1;                        // vazia: -1, assim uma folha dá 0
  return 1 + Math.max(altura(no.esquerda), altura(no.direita));
}

contar(raiz);  // 6
altura(raiz);  // 2
```

As duas visitam cada nó uma vez, então custam O(n). E usam memória proporcional à **altura**, porque é até onde a pilha de chamadas cresce.

> [!warning] Erro comum
> Usar a folha como caso base: `if (!no.esquerda && !no.direita) return 1`. Parece natural, mas quebra no nó 3, que só tem o filho da direita: a função chama `contar(no.esquerda)` com `null` e estoura em `TypeError: Cannot read properties of null (reading 'esquerda')`. Com o caso base no **`null`**, a recursão trata sozinha qualquer combinação de filhos.

## As quatro formas de percorrer

Visitar todos os nós de uma árvore é uma **travessia**. Três delas são recursivas e só mudam **quando** você olha o nó atual em relação aos filhos:

```ts
function preOrdem(no: NoArvore<number> | null, saida: number[] = []): number[] {
  if (no === null) return saida;
  saida.push(no.valor);           // EU primeiro
  preOrdem(no.esquerda, saida);   // depois a esquerda inteira
  preOrdem(no.direita, saida);    // depois a direita inteira
  return saida;
}
// em-ordem: mova o push pra entre as duas chamadas (esquerda, EU, direita)
// pós-ordem: mova o push pro fim (esquerda, direita, EU)
```

O nome diz onde fica o "eu": **pré** é antes dos filhos, **em** é no meio, **pós** é depois. Na árvore do exemplo:

| Travessia | Ordem | Resultado | Pra que serve |
|---|---|---|---|
| Pré-ordem | eu, esq, dir | 1 2 4 5 3 6 | copiar a árvore, imprimir pastas com recuo |
| Em-ordem | esq, eu, dir | 4 2 5 1 3 6 | numa BST, sai **ordenado** |
| Pós-ordem | esq, dir, eu | 4 5 2 6 3 1 | calcular de baixo pra cima (tamanho de uma pasta) |
| Por nível | andar por andar | 1 2 3 4 5 6 | menor profundidade, imprimir por níveis |

A quarta, **por nível**, não é recursiva. Ela usa uma [[Filas|fila]]: põe a raiz, e a cada passo tira um nó, visita e põe os filhos dele no fim. Como a fila sai na ordem em que entrou, os nós saem andar por andar.

```ts
function porNivel<T>(raiz: NoArvore<T> | null): T[] {
  const saida: T[] = [];
  const fila: NoArvore<T>[] = raiz ? [raiz] : [];
  let i = 0;                               // índice de início, em vez de shift (que é O(n))
  while (i < fila.length) {
    const no = fila[i++]!;                 // i < length garante que existe
    saida.push(no.valor);
    if (no.esquerda) fila.push(no.esquerda);
    if (no.direita) fila.push(no.direita);
  }
  return saida;
}
```

As três recursivas são formas de [[DFS (Busca em Profundidade)]], que desce até o fundo antes de voltar. A por nível é a [[BFS (Busca em Largura)]] aplicada a árvores. Você vai rever as duas em grafos.

## Árvore cheia, árvore torta

Uma árvore binária com 1 milhão de nós **bem distribuídos** tem só uns 20 andares, porque cada andar dobra a quantidade de nós. Uma árvore assim, com altura perto de log₂ n, se chama **balanceada**. É por isso que árvores aparecem em índices de banco de dados: descer 20 andares é quase de graça.

Mas nada obriga uma árvore binária a ser balanceada. Se cada nó só tiver o filho da direita, a "árvore" é uma linha de n andares, e você está de volta numa lista ligada, com custo O(n) pra chegar ao fundo.

> [!warning] Erro comum
> Recursão numa árvore torta e muito funda (dezenas de milhares de andares) pode estourar a pilha de chamadas com `RangeError: Maximum call stack size exceeded`. Numa árvore balanceada isso não acontece, porque a profundidade é pequena. Se a árvore pode ficar torta, use a versão com fila.

Guarde essa imagem da árvore torta: ela é o grande problema da [[Árvore Binária de Busca (BST)]] e o motivo de existirem as [[Árvores Balanceadas (AVL e Rubro-Negra)]].

## Resumo

- Cada filho é a raiz de uma subárvore: pergunte "se eu soubesse a resposta da esquerda e da direita, como juntaria?".
- Use o nó `null` como caso base, não a folha.
- Pré, em e pós-ordem dizem onde o "eu" fica em relação aos filhos; por nível usa uma fila.
- Em-ordem numa BST devolve os valores ordenados.
- Balanceada tem altura perto de log n; torta vira lista e custa O(n).

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (40 min).** No [[Estruturas de Dados do Zero]], crie `src/arvore.ts` com a `NoArvore` desta nota e quatro funções recursivas, todas com o caso base no `null`: `contarFolhas`, `espelhar` (troca esquerda e direita em todos os nós, o famoso *Invert Binary Tree*), `iguais(a, b)` (mesma forma e mesmos valores) e `caminhos` (todos os caminhos da raiz até cada folha). Antes de cada uma, escreva num comentário a frase "a resposta de um nó é...". Teste com a árvore do exemplo e com `null`.

> [!todo] Pronto quando
> - `contarFolhas(raiz)` dá `3` e `contarFolhas(null)` dá `0`;
> - `caminhos(raiz)` dá `["1→2→4", "1→2→5", "1→3→6"]` e `caminhos(null)` dá `[]`;
> - depois de `espelhar(raiz)`, a pré-ordem é `1 3 6 2 5 4`;
> - `iguais(raiz, raiz)` dá `true`, e `iguais(raiz, null)` dá `false`.

> [!tip]- Dica
> Em `caminhos`, a resposta de uma folha é `[ "valor" ]`. A de qualquer outro nó é: os caminhos da esquerda mais os da direita, cada um com `valor→` na frente. Em `iguais`, trate primeiro o caso em que algum dos dois é `null`.

> [!success]- Solução
> ```ts
> // src/arvore.ts
> export class NoArvore<T> {
>   constructor(
>     public valor: T,
>     public esquerda: NoArvore<T> | null = null,
>     public direita: NoArvore<T> | null = null,
>   ) {}
> }
>
> // A resposta de um nó é: 1 se ele não tem filhos; senão, as folhas da esquerda + as da direita.
> export function contarFolhas<T>(no: NoArvore<T> | null): number {
>   if (no === null) return 0;
>   if (no.esquerda === null && no.direita === null) return 1;
>   return contarFolhas(no.esquerda) + contarFolhas(no.direita);
> }
>
> // A resposta de um nó é: ele mesmo, com a esquerda espelhada na direita e vice-versa.
> // Altera a própria árvore e devolve a raiz.
> export function espelhar<T>(no: NoArvore<T> | null): NoArvore<T> | null {
>   if (no === null) return null;
>   const esquerdaEspelhada = espelhar(no.esquerda); // guarda antes de sobrescrever
>   no.esquerda = espelhar(no.direita);
>   no.direita = esquerdaEspelhada;
>   return no;
> }
>
> // A resposta de dois nós é: mesmo valor, esquerdas iguais e direitas iguais.
> export function iguais<T>(a: NoArvore<T> | null, b: NoArvore<T> | null): boolean {
>   if (a === null || b === null) return a === b; // os dois nulos: iguais; só um: diferentes
>   return a.valor === b.valor && iguais(a.esquerda, b.esquerda) && iguais(a.direita, b.direita);
> }
>
> // A resposta de um nó é: os caminhos dos filhos, cada um com "valor→" na frente.
> export function caminhos<T>(no: NoArvore<T> | null): string[] {
>   if (no === null) return [];
>   if (no.esquerda === null && no.direita === null) return [String(no.valor)];
>   return [...caminhos(no.esquerda), ...caminhos(no.direita)].map((resto) => `${no.valor}→${resto}`);
> }
> ```
> Repare que `contarFolhas` e `caminhos` testam "é folha?" **depois** do `null`: não é o caso base, é a própria pergunta do problema. O erro mais comum no `espelhar` é fazer `no.esquerda = espelhar(no.direita)` primeiro e perder a esquerda original; por isso ela é guardada antes.

## Me teste

> [!question]- O que é a altura de uma árvore, e por que ela importa?
> É a maior distância da raiz até uma folha. Ela define o custo de descer na árvore e o tamanho da pilha de chamadas da recursão: balanceada tem altura perto de log n, torta pode ter altura n.

> [!question]- Por que é melhor usar o nó `null` como caso base em vez da folha?
> Porque com o `null` a recursão trata sozinha os nós com um filho só. Com a folha como caso base, um nó com só um filho chama a função com `null` e quebra, a menos que você cheque cada filho antes.

> [!question]- Qual estrutura a travessia por nível usa, e por quê?
> Uma fila: os filhos de cada nó entram no fim e saem na ordem em que foram descobertos, o que processa a árvore andar por andar.

> [!question]- Que travessia devolve os valores de uma BST em ordem crescente?
> A em-ordem (esquerda, eu, direita). Numa BST, tudo à esquerda é menor e tudo à direita é maior, então visitar nessa ordem sai ordenado.

> [!question]+ Na árvore com raiz 1, filhos 2 (com filhos 4 e 5) e 3 (com filho direito 6), qual é a pós-ordem?
> - a) 1 2 4 5 3 6
> - b) 4 2 5 1 3 6
> - c) 4 5 2 6 3 1
> - d) 1 2 3 4 5 6
>
> > [!check]- Resposta
> > **c)** Pós-ordem visita esquerda, direita e só então o nó, por isso a raiz é sempre a última. A a) é a pré-ordem (a confusão mais comum), a b) é a em-ordem e a d) é por nível.

## Conexões

**Antes:** [[Recursão]], [[Listas Ligadas]] · **Depois:** [[Árvore Binária de Busca (BST)]] · **Relacionados:** [[Filas]], [[BFS (Busca em Largura)]], [[DFS (Busca em Profundidade)]], [[Árvores Balanceadas (AVL e Rubro-Negra)]]
