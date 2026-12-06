---
tipo: nota
importancia: media
tempo: 55 min
revisao: 10 min
pre-requisitos:
  - "[[Recursão]]"
  - "[[DFS (Busca em Profundidade)]]"
proximo: "[[Programação Dinâmica]]"
relacionados:
  - "[[Set]]"
  - "[[Divide and Conquer]]"
  - "[[Big O]]"
projeto:
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Backtracking

> [!abstract] Por que isso importa
> "Gere todos os subconjuntos", "todas as permutações", "todas as combinações que somam X": esses enunciados são clássicos de entrevista nível médio, e todos têm a mesma solução de 15 linhas. No trabalho, a ideia aparece em validadores de regras, geradores de casos de teste e em qualquer busca "tente, e se não der, volte". Quem conhece o molde escreve a resposta com calma; quem não conhece tenta inventar laços aninhados e se perde.

**Ao final, você consegue:**
- escrever o molde escolher-explorar-desfazer pra gerar permutações e combinações;
- estimar o custo de um backtracking pelo tamanho da árvore de escolhas;
- podar galhos inúteis e reconhecer quando o problema é backtracking e quando é programação dinâmica.

## Escolher, explorar, desfazer

Você está num labirinto sem mapa. Numa bifurcação, escolhe a esquerda; mais adiante, esquerda de novo, e dá num beco. Você não desiste do labirinto: volta **até a última bifurcação** e tenta o outro lado.

Isso é **backtracking** (voltar atrás): monte a solução uma escolha por vez; quando um caminho acaba, **desfaça a última escolha** e tente a próxima. É uma [[DFS (Busca em Profundidade)|DFS]] sobre a árvore de escolhas, escrita com [[Recursão]].

O exemplo desta nota: a sprint review tem três apresentações, e você quer listar todas as ordens possíveis.

```ts
function permutacoes(itens: string[]): string[][] {
  const resultado: string[][] = [];
  const atual: string[] = [];
  const usado = new Set<string>();      // supõe itens sem repetição

  function explorar(): void {
    if (atual.length === itens.length) { // solução completa
      resultado.push([...atual]);        // guarda uma CÓPIA
      return;
    }
    for (const item of itens) {
      if (usado.has(item)) continue;
      atual.push(item); usado.add(item);     // 1. escolher
      explorar();                            // 2. explorar
      atual.pop(); usado.delete(item);       // 3. desfazer
    }
  }

  explorar();
  return resultado;
}

permutacoes(["ana", "bia", "caio"]);
// [["ana","bia","caio"], ["ana","caio","bia"], ["bia","ana","caio"], ... 6 no total]
```

O passo 3 é o que dá nome à técnica. Depois de explorar tudo que começa com a Ana, você precisa **tirar a Ana** pra poder começar com a Bia.

> [!warning] Erro comum
> Guardar `resultado.push(atual)` em vez de `resultado.push([...atual])`. Você guarda **o mesmo array** seis vezes, e como ele termina vazio depois do último `pop`, o resultado sai `[[], [], [], [], [], []]`. Array em JavaScript é passado por referência: guarde sempre uma cópia.

## A árvore de escolhas diz o custo

Desenhar a árvore ajuda a pensar. Cada nível é uma escolha e cada folha é uma solução completa:

```text
                       [ ]
          /             |             \
       [ana]          [bia]          [caio]
       /    \         /    \         /    \
   [ana,   [ana,   [bia,   [bia,  [caio,  [caio,
    bia]    caio]   ana]    caio]  ana]    bia]
     |        |       |       |      |       |
   +caio    +bia    +caio   +ana   +bia    +ana
```

O backtracking anda por ela em profundidade: desce até uma folha, volta um nível, desce pelo próximo galho. E o custo é o tamanho da árvore. Pra permutações de n itens são n! folhas: 3! = 6, 10! = 3,6 milhões, 15! passa de 1 trilhão.

| Problema | Soluções |
|---|---|
| Subconjuntos de n itens | 2ⁿ |
| Permutações de n itens | n! |
| Combinações de k entre n | n! / (k! (n − k)!) |

Backtracking é **exponencial** ou pior, em notação [[Big O]]. Ele só funciona com entradas pequenas, algo como n até 10 ou 20. Se o enunciado fala em n até 100 mil, a resposta não é backtracking.

## A poda: não descer onde não há nada

O que torna o backtracking viável é a **poda**: perceber que um galho inteiro não tem solução e nem descer por ele.

O exemplo clássico são as **N rainhas**: coloque N rainhas num tabuleiro N × N sem que nenhuma ataque outra (mesma linha, coluna ou diagonal). Testar todas as posições de 8 rainhas em 64 casas passa de 4 bilhões de combinações. Colocando uma rainha por linha e **desistindo assim que a nova é atacada**, você nunca desce por galhos condenados:

```ts
function nRainhas(n: number): number {
  const colunas = new Set<number>();
  const diag1 = new Set<number>();   // linha - coluna é igual em toda diagonal "\"
  const diag2 = new Set<number>();   // linha + coluna é igual em toda diagonal "/"
  let solucoes = 0;

  function colocar(linha: number): void {
    if (linha === n) { solucoes++; return; }
    for (let c = 0; c < n; c++) {
      if (colunas.has(c) || diag1.has(linha - c) || diag2.has(linha + c)) continue; // PODA
      colunas.add(c); diag1.add(linha - c); diag2.add(linha + c);          // escolher
      colocar(linha + 1);                                                  // explorar
      colunas.delete(c); diag1.delete(linha - c); diag2.delete(linha + c); // desfazer
    }
  }

  colocar(0);
  return solucoes;
}

nRainhas(8); // 92
```

O `continue` da poda é a linha mais importante: ele corta bilhões de folhas pra alguns milhares de passos. E o truque das diagonais transforma "estão na mesma diagonal?" numa consulta de [[Set]] em O(1).

Quanto mais cedo a poda, melhor. Num sudoku, conferir linha, coluna e quadrado **antes** de colocar o número é poda. Numa busca por valores que somam um alvo, parar quando a soma passou do alvo é poda.

> [!warning] Erro comum
> Podar tarde: gerar a solução inteira e só no fim conferir se ela vale. O resultado sai certo, mas você percorre a árvore toda, e o programa que deveria levar milissegundos leva minutos.

## Backtracking ou programação dinâmica?

Sinais de backtracking: o enunciado pede **todas** as soluções (todas as combinações, todas as formas) ou **uma** solução que satisfaça restrições sem fórmula direta (sudoku, horários sem conflito), e a entrada é pequena.

Se o enunciado pede só a **quantidade** de soluções ou o **melhor valor**, e os mesmos subproblemas se repetem, desconfie: provavelmente é [[Programação Dinâmica]], que guarda as respostas já calculadas e roda muito mais rápido.

## Resumo

- Backtracking é escolher, explorar, desfazer: uma DFS sobre a árvore de escolhas.
- Desfaça depois de explorar (`pop`) e guarde **cópias** das soluções (`[...atual]`).
- O custo é o tamanho da árvore (2ⁿ, n!): só pra entradas pequenas.
- Poda: desista de um galho assim que ele violar uma restrição, o mais cedo possível.
- "Todas as soluções" com n pequeno: backtracking. "Quantas" ou "a melhor": pense em programação dinâmica.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/backtracking/`.

**Desafio (35 min).** O caixa de uma loja precisa listar todas as formas de dar um troco usando notas de valores dados, com repetição. Em `praticas/backtracking/troco.ts`, escreva `formasDeTroco(notas: number[], valor: number): number[][]`. A ordem não importa: `[2, 10]` e `[10, 2]` são a mesma forma e só podem aparecer uma vez.

> [!todo] Pronto quando
> - `formasDeTroco([2, 5, 10], 12)` devolve 3 formas: `[2, 2, 2, 2, 2, 2]`, `[2, 5, 5]` e `[2, 10]`;
> - `formasDeTroco([5, 10], 3)` devolve `[]`;
> - o código tem poda: com as notas em ordem crescente, para o laço quando a nota passa do que falta.

> [!tip]- Dica
> Pra não repetir `[2, 10]` e `[10, 2]`, passe pra recursão o índice a partir do qual ela pode escolher. A mesma nota pode ser escolhida de novo (mesmo índice), mas nunca uma anterior.

> [!success]- Solução
> ```ts
> // troco.ts — rode com: npx tsx troco.ts
> function formasDeTroco(notas: number[], valor: number): number[][] {
>   const ordenadas = [...notas].sort((a, b) => a - b); // crescente: permite a poda com break
>   const resultado: number[][] = [];
>   const atual: number[] = [];
>
>   function explorar(inicio: number, falta: number): void {
>     if (falta === 0) { resultado.push([...atual]); return; } // fechou o troco: guarda cópia
>     for (let i = inicio; i < ordenadas.length; i++) {
>       const nota = ordenadas[i];
>       if (nota > falta) break;      // PODA: as próximas são ainda maiores
>       atual.push(nota);             // escolher
>       explorar(i, falta - nota);    // explorar (i, e não i + 1: pode repetir a nota)
>       atual.pop();                  // desfazer
>     }
>   }
>
>   explorar(0, valor);
>   return resultado;
> }
>
> console.log(formasDeTroco([2, 5, 10], 12)); // [[2,2,2,2,2,2], [2,5,5], [2,10]]
> console.log(formasDeTroco([5, 10], 3));     // []
> ```
> O índice `inicio` garante que cada forma sai em ordem crescente, e por isso nunca duplica. O erro mais comum é começar sempre do 0, que gera `[2, 10]` e `[10, 2]` como formas diferentes. O segundo é usar `continue` sem ordenar: funciona, mas sem a poda do `break`.

Quer ir além? Escreva um resolvedor de sudoku que lê o tabuleiro com zeros nas casas vazias. Se ele não resolver um sudoku difícil em menos de um segundo, a sua poda está atrasada.

## Me teste

> [!question]- Quais são os três passos do backtracking?
> Escolher (fazer uma escolha e marcá-la), explorar (chamar a recursão pro próximo passo) e desfazer (reverter a escolha pra tentar a próxima).

> [!question]- Por que guardar `[...atual]` e não `atual` no resultado?
> Porque `atual` é um único array que continua sendo modificado. Guardar a referência faz todas as soluções apontarem pro mesmo array, que termina vazio.

> [!question]- O que é a poda e por que ela importa?
> É desistir de um galho da árvore assim que fica claro que ele não leva a uma solução. Ela corta partes enormes da árvore e é o que deixa o backtracking rápido o bastante.

> [!question]- O enunciado pede "quantas formas existem" de chegar a um valor, com n até 10 mil. Backtracking serve?
> Provavelmente não. Pedir só a quantidade, com entrada grande e subproblemas que se repetem, é sinal de programação dinâmica. Backtracking listaria cada forma, e a árvore seria grande demais.

> [!question]+ No gerador de permutações, você esqueceu `atual.pop(); usado.delete(item);`. O que acontece?
> - a) Sai o resultado certo, só mais devagar
> - b) Dá estouro de pilha
> - c) As permutações saem duplicadas
> - d) Só a primeira permutação é encontrada
>
> > [!check]- Resposta
> > **d)** Sem desfazer, depois de montar a primeira ordem todos os itens continuam marcados como usados, e nenhum outro galho consegue escolher nada. A recursão termina normalmente, então a b) não acontece: só sai uma permutação.

> [!question]+ Quantas folhas tem a árvore de escolhas de todos os subconjuntos de 20 itens?
> - a) 20
> - b) 2²⁰, cerca de 1 milhão
> - c) 20², ou seja, 400
> - d) 20!, cerca de 2,4 quintilhões
>
> > [!check]- Resposta
> > **b)** Cada item tem duas escolhas, entra ou não entra, então são 2 × 2 × ... × 2 = 2²⁰ folhas. A d) é a contagem das permutações, em que a ordem importa; num subconjunto, a ordem não importa.

## Conexões

**Antes:** [[Recursão]], [[DFS (Busca em Profundidade)]] · **Depois:** [[Programação Dinâmica]] · **Relacionados:** [[Set]], [[Divide and Conquer]], [[Big O]]
