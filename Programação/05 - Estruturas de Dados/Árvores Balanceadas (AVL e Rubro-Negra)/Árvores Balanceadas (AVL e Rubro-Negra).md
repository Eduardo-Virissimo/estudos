---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Árvore Binária de Busca (BST)]]"
proximo: "[[Heap (Estrutura de Dados)]]"
relacionados:
  - "[[Árvore Binária]]"
  - "[[Busca Binária]]"
  - "[[Hash Table]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Árvores Balanceadas (AVL e Rubro-Negra)

> [!abstract] Por que isso importa
> Você cria um índice numa tabela de 10 milhões de linhas e a consulta cai de segundos pra milissegundos, mesmo com os dados chegando em ordem. Quem garante isso é uma árvore que se arruma sozinha. Você não vai implementar uma no trabalho (elas vêm prontas), mas entender a ideia responde a pergunta de entrevista "por que a busca no índice não degrada?" e explica por que o JavaScript não tem um `TreeMap`.

**Ao final, você consegue:**
- desenhar uma rotação à esquerda num trio de nós e mostrar que a ordem da BST continua valendo;
- explicar em uma frase a regra da AVL e a ideia da rubro-negra, e quando cada uma é melhor;
- escolher, em JavaScript, entre array ordenado, heap ou biblioteca quando precisar de dados ordenados.

## O problema: a BST que vira lista

A [[Árvore Binária de Busca (BST)]] guarda os menores à esquerda e os maiores à direita, e busca em O(log n) quando está bem distribuída. O problema: insira 10, 20, 30, 40 nessa ordem, e cada valor vai pra direita do anterior. A árvore vira uma linha, e a busca cai pra O(n).

Dados em ordem são o caso **comum**: ids que crescem, datas, timestamps. Uma **árvore balanceada** resolve isso se reorganizando a cada inserção e remoção, pra altura nunca passar de algo proporcional a log n.

## A rotação: o giro que conserta

A ferramenta de toda árvore balanceada é a **rotação**: um giro de dois nós que abaixa o lado alto sem quebrar a regra da BST. O caso mais simples, depois de inserir 10, 20, 30:

```text
  10                         20
    \                       /  \
     20      rotação →    10    30
       \     à esquerda
        30
```

O 20 sobe pra raiz e o 10 desce pra esquerda dele. Confira: 10 < 20 < 30, tudo no lugar certo. No código, é troca de ponteiros, como em [[Listas Ligadas]]:

```ts
// x é a raiz torta; devolve a nova raiz desta subárvore
function rotacaoEsquerda(x: No): No {
  const y = x.direita!;   // o filho da direita vai subir
  x.direita = y.esquerda; // o que estava à esquerda de y passa pra direita de x
  y.esquerda = x;         // x desce pra esquerda de y
  return y;
}
```

A linha do meio é a sutil. Um filho esquerdo de `y` é maior que `x` (está à direita dele) e menor que `y`, então o lugar certo dele agora é à direita de `x`. Mudam só três setas, por isso a rotação custa **O(1)**. A rotação à direita é o espelho exato.

Às vezes uma rotação só não basta. Se os nós fazem zigue-zague (10, depois 30 à direita, depois 20 à esquerda do 30), você primeiro gira o 30 pra direita, endireitando a linha, e depois gira o 10 pra esquerda. Isso é a **rotação dupla**.

> [!warning] Erro comum
> Esquecer de religar o pai. A `rotacaoEsquerda` devolve a nova raiz da subárvore; quem chamou precisa guardá-la (`pai.direita = rotacaoEsquerda(pai.direita)`). Sem isso, o pai continua apontando pro nó que desceu e metade da árvore some.

## AVL e rubro-negra

A **AVL** (das iniciais de Adelson-Velsky e Landis, de 1962) guarda a altura em cada nó. A regra: em todo nó, a altura da esquerda e a da direita diferem em **no máximo 1**. Depois de cada inserção, ela sobe pelo caminho até a raiz e, se achar diferença 2, gira ali. É a mais baixa possível, então a melhor pra **buscar**, mas gira bastante.

A **rubro-negra** pinta os nós de vermelho ou preto e mantém regras sobre as cores. Não precisa decorar as regras, só a consequência: o caminho mais longo nunca passa do **dobro** do mais curto. Ela fica um pouco mais alta que a AVL, mas gira bem menos nas inserções e remoções.

| | AVL | Rubro-negra |
|---|---|---|
| Regra | alturas diferem no máximo 1 | regras de cor; caminho mais longo até 2× o mais curto |
| Altura | a menor possível | um pouco maior (até 2 log n) |
| Melhor pra | muitas buscas, poucas mudanças | muitas inserções e remoções |
| Onde está | alguns bancos em memória | `TreeMap` (Java), `std::map` (C++), kernel do Linux |

As duas garantem **O(log n)** em busca, inserção e remoção. O "pouco mais alta, mas com menos manutenção" fez da rubro-negra a padrão das bibliotecas.

## E no JavaScript e no banco?

O JavaScript **não tem** árvore balanceada pronta. `Map` e `Set` são [[Hash Table|hash tables]]: O(1) em média, mas sem ordem de valor (só a de inserção). Quando você precisa de dados ordenados que mudam (um ranking, uma agenda por horário), as opções são:

- um **array ordenado**, achando a posição com [[Busca Binária]] e inserindo com `splice` (O(n), mas rápido na prática até alguns milhares de itens);
- um [[Heap (Estrutura de Dados)|heap]], se só importa o menor ou o maior;
- uma biblioteca, quando o volume justificar.

E os bancos de dados usam a **B-tree**, uma prima destas com centenas de filhos por nó. Com isso a árvore fica com 3 ou 4 andares pra milhões de linhas, e cada andar é uma leitura de disco. O índice padrão que você cria no Postgres é uma B-tree.

## Resumo

- Árvore balanceada se reorganiza a cada mudança pra altura ficar perto de log n: O(log n) garantido, mesmo com dados em ordem.
- A rotação sobe um filho e desce o pai, em O(1), sem quebrar a ordem da BST.
- AVL: alturas diferem no máximo 1; mais baixa, melhor pra buscas.
- Rubro-negra: equilíbrio mais frouxo, menos rotações; é a das bibliotecas.
- JavaScript não tem uma pronta (`Map` é hash); bancos usam B-tree.

## Pratique

**Onde fazer:** no navegador (a visualização da USFCA) e no papel; não sobra código pra guardar.

**Desafio (25 min).** Sem implementar a árvore inteira. Abra a [visualização de AVL da USFCA](https://www.cs.usfca.edu/~galles/visualization/AVLtree.html) e insira 10, 20, 30, 40, 50, 25, um de cada vez. Antes de cada inserção, desenhe no papel como a árvore vai ficar e qual rotação vai acontecer (nenhuma, simples ou dupla). Depois compare com a animação. Por fim, repita com os mesmos números na [rubro-negra](https://www.cs.usfca.edu/~galles/visualization/RedBlack.html) e anote qual das duas terminou mais baixa.

> [!todo] Pronto quando
> - você previu certo o formato final da AVL antes de ver a animação;
> - você sabe dizer em qual inserção houve a rotação dupla e por quê;
> - você anotou a altura final da AVL e da rubro-negra.

> [!tip]- Dica
> Depois de cada inserção, calcule a diferença de altura de cada nó no caminho até a raiz, de baixo pra cima. O primeiro nó com diferença 2 é onde a rotação acontece. Se o caminho até o novo nó faz curva (direita e depois esquerda), é dupla.

> [!success]- Solução
> Na AVL: 10, 20 não giram. O 30 deixa o 10 com diferença 2: rotação à esquerda, raiz 20. O 40 não gira. O 50 desequilibra o 30: rotação à esquerda ali, e o 40 fica com 30 e 50. O 25 desequilibra a raiz 20, com o caminho direita (40) e depois esquerda (30): **rotação dupla**, e o 30 vira a raiz.
> ```text
>         30
>        /  \
>      20    40
>     /  \     \
>   10    25    50
> ```
> Altura final 2. O erro mais comum é girar no nó errado: a rotação é sempre no **primeiro** nó desequilibrado, olhando de baixo pra cima.

## Me teste

> [!question]- Que problema as árvores balanceadas resolvem?
> A degeneração da BST: com inserções em ordem, ela vira uma lista e as operações ficam O(n). As balanceadas se reorganizam pra altura ficar perto de log n e garantir O(log n).

> [!question]- O que uma rotação faz, e por que ela não quebra a BST?
> Sobe um filho pro lugar do pai e desce o pai pro lado oposto, passando a subárvore do meio de um pro outro. Todos os valores continuam com os menores à esquerda e os maiores à direita.

> [!question]- Por que as bibliotecas preferem a rubro-negra à AVL?
> Porque ela gira menos nas inserções e remoções, e o equilíbrio dela (caminho mais longo até o dobro do mais curto) já basta pra garantir O(log n).

> [!question]+ Qual estrutura está por trás do `Map` do JavaScript?
> - a) Uma árvore rubro-negra
> - b) Uma B-tree
> - c) Uma árvore AVL
> - d) Uma hash table
>
> > [!check]- Resposta
> > **d)** O `Map` é uma hash table: O(1) em média, sem ordem de valor, só a de inserção. A a) é a confusão mais comum, porque o `TreeMap` do Java e o `std::map` do C++ são rubro-negras. O JavaScript não tem árvore balanceada pronta.

## Conexões

**Antes:** [[Árvore Binária de Busca (BST)]] · **Depois:** [[Heap (Estrutura de Dados)]] · **Relacionados:** [[Árvore Binária]], [[Busca Binária]], [[Hash Table]]
