---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Big O]]"
  - "[[Arrays]]"
proximo: "[[Trade-offs Tempo x Espaço]]"
relacionados:
  - "[[Hash Table]]"
  - "[[Filas]]"
  - "[[Union-Find (Disjoint Set)]]"
projeto:
tags:
  - programacao/complexidade
nivel: escrito
revisado:
---

# Complexidade Amortizada

> [!abstract] Por que isso importa
> Numa entrevista, você diz que o `push` do array é O(1), e a pessoa pergunta: "mas e quando o array enche e precisa copiar tudo?". A resposta é "O(1) amortizado", e saber explicar por quê mostra que você entende o que acontece por baixo das estruturas que usa todo dia. É uma nota curta, que pode ser pulada no caminho pra primeira vaga, mas fecha uma dúvida que aparece em [[Arrays]], [[Filas]] e [[Hash Table]].

**Ao final, você consegue:**
- explicar, com a conta das cópias, por que o `push` é O(1) amortizado mesmo copiando o array de vez em quando;
- mostrar por que crescer somando um valor fixo, em vez de dobrar, deixa o `push` O(n);
- diferenciar custo amortizado, custo médio e pior caso por operação.

## O seguro do carro e o array que dobra

Você paga R$ 1.200 de seguro uma vez por ano. Naquele dia dói, mas se alguém pergunta quanto custa, você responde "uns R$ 100 por mês". Você **espalhou** o gasto grande pelo ano, e essa média diz mais sobre o orçamento do que o pico.

A **complexidade amortizada** é essa conta aplicada a algoritmos: o custo total de uma sequência de operações dividido pelo número de operações. O exemplo clássico é o `push`. Quase sempre ele só escreve na próxima casa livre, O(1). Mas quando a capacidade reservada acaba, ele aloca um bloco com o dobro do tamanho e **copia tudo**, O(n).

Faça a conta com um array que começa com capacidade 1 e dobra quando enche, inserindo 16 itens:

```text
push 1:  cabe                                    cópias: 0
push 2:  cheio (cap 1) → dobra pra 2, copia 1            1
push 3:  cheio (cap 2) → dobra pra 4, copia 2            2
push 5:  cheio (cap 4) → dobra pra 8, copia 4            4
push 9:  cheio (cap 8) → dobra pra 16, copia 8           8
                                             total:     15
```

Quinze cópias pra 16 inserções. A soma 1 + 2 + 4 + ... até n/2 dá sempre menos que n. Então n inserções custam n escritas mais menos de n cópias: **menos de 2n passos**. Dividindo por n, cada `push` custa menos de 2 passos em média. Constante: **O(1) amortizado**.

> [!warning] Erro comum
> Implementar o próprio array dinâmico crescendo de 10 em 10 (capacidade 10, 20, 30...). Aí cada redimensionamento copia tudo a cada 10 inserções, o total fica perto de n²/20 cópias e o `push` vira O(n) amortizado. É a **multiplicação**, e não a soma, que deixa as cópias cada vez mais raras.

## Amortizado não é "em média", nem "toda vez"

O custo **médio**, como o O(1) da [[Hash Table]], depende dos dados: com um bom hash eles se espalham, mas uma entrada azarada pode fazer tudo colidir e ficar O(n). O custo **amortizado** não depende de sorte: é uma garantia sobre **qualquer** sequência. Faça 1 milhão de `push` com quaisquer valores e o total fica abaixo de uns 2 milhões de passos. Sempre.

O que o amortizado **não** garante é que cada operação seja rápida. Um `push` específico pode copiar 1 milhão de itens. Pra quase todo programa isso não importa, porque o que conta é o tempo total. Num sistema que não pode travar nem por um instante, como o áudio de uma chamada, esse pico importa, e se escolhem estruturas com garantia por operação.

| Garantia | O que diz | Exemplo |
|---|---|---|
| Pior caso | **cada** operação custa no máximo isso | heap: inserir é O(log n) sempre |
| Amortizado | n operações seguidas custam no máximo n × isso | `push`: O(1) amortizado |
| Médio | com dados típicos, custa isso | hash table: O(1) em média |

## Como reconhecer o padrão em outras estruturas

O padrão é sempre "caro de vez em quando, barato quase sempre". Ele aparece na **hash table que redimensiona** (dobra e reespalha tudo quando enche demais, e o `set` continua O(1) amortizado) e na **fila feita com duas pilhas**, em que cada item entra na pilha de entrada, é despejado uma vez pra de saída e sai. Aparece também no [[Union-Find (Disjoint Set)]] com compressão de caminho.

O jeito de verificar é uma pergunta só: **quantas vezes cada item pode participar da operação cara, ao longo da vida inteira dele?** Se for um número constante de vezes, o custo amortizado por operação é constante. Na fila com duas pilhas, cada item é despejado uma única vez, então ela é O(1) amortizado.

## Resumo

- Amortizado é o custo total de uma sequência de operações dividido pelo número de operações.
- O `push` é O(1) amortizado porque o array **dobra**: as cópias somam menos de n.
- Crescer somando um valor fixo em vez de multiplicar deixa o `push` O(n) amortizado.
- Amortizado é garantia sobre qualquer sequência; médio depende dos dados. Nenhum dos dois promete que cada operação é rápida.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/amortizada/`.

**Desafio (30 min).** Você vai ver a diferença entre dobrar e somar com números. Em `praticas/amortizada/crescer.ts`, escreva uma função `simular(n, crescer)` que finge inserir n itens num array com capacidade inicial 1: quando o tamanho chega na capacidade, ela calcula a nova capacidade com `crescer(capacidade)` e soma o tamanho atual nas cópias. Ela devolve o total de cópias e a **maior cópia num único push**. Rode com n = 100.000 pra `c => c * 2` e pra `c => c + 10` e mostre com `console.table`. Se você fez o `ArrayDinamico` da nota de [[Arrays]], pode usar ele no lugar da simulação.

> [!todo] Pronto quando
> - dobrando, o total de cópias fica abaixo de 200 mil (menos de 2 por item);
> - somando 10, o total passa de 400 milhões;
> - você explica por que, dobrando, a maior cópia isolada ainda é grande (dezenas de milhares) e mesmo assim o custo amortizado é O(1).

> [!tip]- Dica
> Você não precisa de um array de verdade: só dos números `tamanho`, `capacidade`, `copias` e `maiorCopia`. A cópia acontece antes de inserir, quando `tamanho === capacidade`, e copia `tamanho` itens.

> [!success]- Solução
> ```ts
> // crescer.ts — rode com: npx tsx crescer.ts
> function simular(n: number, crescer: (cap: number) => number) {
>   let capacidade = 1;
>   let copias = 0;
>   let maiorCopia = 0;
>   for (let tamanho = 0; tamanho < n; tamanho++) {
>     if (tamanho === capacidade) {             // cheio: precisa crescer
>       capacidade = crescer(capacidade);
>       copias += tamanho;                      // copia todos os itens atuais
>       maiorCopia = Math.max(maiorCopia, tamanho);
>     }
>   }
>   return { copias, porItem: (copias / n).toFixed(2), maiorCopia };
> }
>
> const n = 100_000;
> console.table({
>   dobrando: simular(n, (c) => c * 2),
>   somando10: simular(n, (c) => c + 10),
> });
> ```
> Dobrando, as cópias somam 131.071 (1,31 por item), e a maior cópia isolada é de 65.536 itens: o pico existe, mas é raro. Somando 10, são perto de 500 milhões de cópias. O erro mais comum é concluir que um pico grande quebra o O(1) amortizado: o que conta é o total dividido pelo número de operações.

## Me teste

> [!question]- Por que o `push` é O(1) amortizado, se às vezes ele copia o array inteiro?
> Porque o array dobra de capacidade a cada redimensionamento. As cópias somadas ao longo de n inserções dão menos de n, então o custo médio por inserção, na sequência, é constante.

> [!question]- Qual a diferença entre custo amortizado e custo médio?
> O amortizado é uma garantia sobre qualquer sequência de operações, sem depender dos dados. O médio vale pra dados típicos, como numa hash table, e uma entrada azarada pode piorá-lo.

> [!question]- Em que situação o custo amortizado não basta?
> Quando nenhuma operação individual pode demorar, como em áudio ou controle de máquinas em tempo real, porque o amortizado permite picos isolados.

> [!question]+ Um array dinâmico cresce somando 10 posições quando enche, em vez de dobrar. Qual o custo amortizado do `push`?
> - a) O(1), como em qualquer array dinâmico
> - b) O(log n)
> - c) O(n), porque a cada 10 inserções ele copia tudo e o total fica perto de n²/20
> - d) O(10)
>
> > [!check]- Resposta
> > **c)** Crescendo de 10 em 10, há n/10 redimensionamentos, cada um copiando até n itens: cerca de n²/20 cópias, O(n) por `push`. A a) é a confusão comum: o O(1) amortizado depende de crescer **multiplicando**.

## Conexões

**Antes:** [[Big O]], [[Arrays]] · **Depois:** [[Trade-offs Tempo x Espaço]] · **Relacionados:** [[Hash Table]], [[Filas]], [[Union-Find (Disjoint Set)]]
