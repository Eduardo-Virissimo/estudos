---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Roteiro de Live Coding]]"
  - "[[Hash Table]]"
  - "[[Two Pointers]]"
  - "[[Sliding Window]]"
proximo: "[[TypeScript para Live Coding]]"
relacionados:
  - "[[Pilhas]]"
  - "[[Busca Binária]]"
  - "[[BFS (Busca em Largura)]]"
  - "[[DFS (Busca em Profundidade)]]"
  - "[[Heap (Estrutura de Dados)]]"
  - "[[Programação Dinâmica]]"
projeto:
  - "[[Treino de Live Coding]]"
tags:
  - programacao/live-coding
nivel: escrito
revisado:
---

# Reconhecer o Padrão do Problema

> [!abstract] Por que isso importa
> No passo de otimizar do [[Roteiro de Live Coding]], a pergunta é "qual técnica resolve isso?". Você não precisa ter visto o problema antes: problemas de entrevista nível júnior caem quase sempre num punhado de padrões, e o enunciado entrega o padrão por um **sinal** ("ordenado", "substring contínua", "parênteses"). Reconhecer o sinal transforma um problema novo num problema conhecido.

**Ao final, você consegue:**
- ler um enunciado e apontar o sinal que indica mapa, dois ponteiros, janela, pilha, busca binária, BFS/DFS, heap ou programação dinâmica;
- escrever de memória o esqueleto dos cinco padrões que mais caem;
- perceber quando um padrão **não** serve, antes de gastar tempo com ele.

## A tabela de sinais

Decorar soluções de problemas não escala: são milhares. Decorar **sinais** escala: são uns dez. Use esta tabela no passo 4 do roteiro, lendo o enunciado de novo procurando as palavras da primeira coluna.

| Sinal no enunciado | Padrão provável | Nota |
|---|---|---|
| "já apareceu?", contar, agrupar, achar o par que soma X | mapa ou conjunto | [[Hash Table]], [[Set]] |
| array **ordenado**; par com soma; palíndromo; "no lugar" | dois ponteiros | [[Two Pointers]] |
| "maior/menor **subarray** ou **substring** contínuo que..." | janela deslizante | [[Sliding Window]] |
| parênteses balanceados; desfazer; "o próximo maior" | pilha | [[Pilhas]] |
| ordenado e "encontre" em menos que O(n); "o menor valor que funciona" | busca binária | [[Busca Binária]] |
| grade, mapa, rede, "caminho mais curto", "quantas ilhas" | BFS ou DFS | [[BFS (Busca em Largura)]], [[DFS (Busca em Profundidade)]] |
| "os k maiores", "o menor a cada momento" | heap | [[Heap (Estrutura de Dados)]] |
| "todas as combinações/permutações" | backtracking | [[Backtracking]] |
| "de quantas formas", "o mínimo de passos", e a força bruta repete subproblemas | programação dinâmica | [[Programação Dinâmica]] |

Veja dois enunciados passando pela tabela:

```ts
// "Dado um texto, devolva o tamanho da maior substring sem letras repetidas."
// Sinal: "maior substring" -> janela deslizante, com um Set das letras dentro da janela. O(n).

// "Numa grade de 0 e 1, conte quantas ilhas (grupos de 1 vizinhos) existem."
// Sinal: "grade" e "grupos vizinhos" -> DFS ou BFS a partir de cada 1 ainda não visitado. O(linhas × colunas).
```

O que o exemplo mostrou: o padrão sai de uma ou duas palavras do enunciado, não do problema inteiro. A ideia é ter um **palpite** em um minuto e confirmar com um exemplo pequeno.

## O esqueleto dos padrões que mais caem

Reconhecer o padrão ajuda pouco se você não sabe escrever o começo dele. Estes cinco esqueletos cobrem a maioria dos problemas Easy e Medium. Cada um está explicado em detalhe na nota do padrão; aqui é a forma que tem que sair sem consultar.

```ts
// MAPA: contar e perguntar "já vi?"  (Hash Table)
const contagem = new Map<string, number>();
for (const x of itens) contagem.set(x, (contagem.get(x) ?? 0) + 1);

// DOIS PONTEIROS: das pontas pro meio, em array ORDENADO  (Two Pointers)
let esq = 0, dir = a.length - 1;
while (esq < dir) {
  const soma = a[esq] + a[dir];
  if (soma === alvo) return [esq, dir];
  if (soma > alvo) dir--; else esq++;
}

// JANELA: cresce pela direita, encolhe pela esquerda  (Sliding Window)
let inicio = 0;
for (let fim = 0; fim < s.length; fim++) {
  // coloca s[fim] na janela
  // while (a janela ficou inválida) { tira s[inicio]; inicio++; }
  // atualiza a resposta com o tamanho fim - inicio + 1
}

// PILHA: o último que abriu é o primeiro que fecha  (Pilhas)
const pilha: string[] = [];
// abriu: pilha.push(c)   fechou: confere pilha.pop()

// BUSCA BINÁRIA: corta o intervalo ao meio, em array ORDENADO  (Busca Binária)
let lo = 0, hi = a.length - 1;
while (lo <= hi) {                       // <=: o intervalo de um elemento ainda é testado
  const meio = Math.floor((lo + hi) / 2);
  if (a[meio] === alvo) return meio;
  if (a[meio] < alvo) lo = meio + 1; else hi = meio - 1;
}
return -1;
```

Juntando a janela com o primeiro exemplo do tópico anterior, a maior substring sem letras repetidas fica assim:

```ts
function maiorSemRepetir(s: string): number {
  const naJanela = new Set<string>();
  let inicio = 0;
  let maior = 0;
  for (let fim = 0; fim < s.length; fim++) {
    while (naJanela.has(s[fim])) {   // a letra nova repete: encolhe até ela sair
      naJanela.delete(s[inicio]);
      inicio++;
    }
    naJanela.add(s[fim]);
    maior = Math.max(maior, fim - inicio + 1);
  }
  return maior;
}

maiorSemRepetir("abcabcbb"); // 3 ("abc")
```

> [!warning] Erro comum
> Escrever `while (lo < hi)` na busca binária. Com `[5]` e alvo 5, o laço nem roda e a função devolve `-1`. Com `<=`, o intervalo de um elemento só ainda é testado. Esse é o bug do desafio de [[Quando Você Trava no Live Coding]].

## Quando o sinal engana

A tabela dá um palpite, não uma certeza. O sinal mais traiçoeiro é "par que soma X": se o array é **ordenado**, dois ponteiros resolvem em O(n) sem memória extra; se **não** é, dois ponteiros erram sem dar erro, devolvendo "não achei" quando o par existe. Sem ordem, o padrão é o mapa de "valor que falta".

```ts
// Array DESORDENADO: mapa de "quanto falta pra chegar no alvo"
function parComSoma(a: number[], alvo: number): [number, number] | null {
  const posicaoDe = new Map<number, number>(); // valor -> índice onde apareceu
  for (let i = 0; i < a.length; i++) {
    const falta = alvo - a[i];
    const j = posicaoDe.get(falta);
    if (j !== undefined) return [j, i];         // o que falta já apareceu antes
    posicaoDe.set(a[i], i);
  }
  return null;
}

parComSoma([5, 1, 9, 7, 2], 12); // [0, 3]  (5 + 7)
```

O que o exemplo mostrou: o mesmo enunciado pede padrões diferentes conforme **uma** palavra ("ordenado"). Por isso, no passo 1 do roteiro, "a entrada está ordenada?" é uma das primeiras perguntas.

> [!warning] Erro comum
> Forçar um padrão que você acabou de estudar. Quem passou a semana em programação dinâmica vê DP em tudo. Confira o sinal no enunciado; se nenhum bate, volte pra força bruta e pergunte o que ela repete à toa.

## Resumo

- Decore **sinais**, não soluções: uma ou duas palavras do enunciado apontam o padrão.
- Os cinco que mais caem: mapa, dois ponteiros, janela, pilha e busca binária; tenha o esqueleto de cada um de memória.
- "Ordenado" muda tudo: com ordem, dois ponteiros ou busca binária; sem ordem, mapa.
- A tabela dá um palpite; confirme com um exemplo pequeno antes de codar.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/live-coding/`.

### Exercícios

Para cada enunciado, diga o padrão provável e o sinal que te levou a ele.

1. Quantas vezes cada palavra aparece num arquivo de log.
2. Num array **ordenado**, existem dois números que somam X?
3. A maior soma de vendas em 7 dias **consecutivos**.
4. Validar se as tags HTML de um trecho abrem e fecham na ordem certa.
5. Numa lista ordenada de 1 milhão de versões, ache a primeira que tem um bug, sabendo que depois dela todas têm.
6. Num mapa em grade, ache o menor número de passos da entrada até a saída.
7. Os 3 produtos mais vendidos de um catálogo enorme.
8. De quantas formas dá pra subir uma escada de n degraus, subindo 1 ou 2 por vez.

> [!success]- Gabarito
> 1. Mapa: "quantas vezes cada" é contar.
> 2. Dois ponteiros: "ordenado" e "par que soma".
> 3. Janela deslizante: "consecutivos" é subarray contínuo, aqui com tamanho fixo 7.
> 4. Pilha: abre e fecha na ordem.
> 5. Busca binária: ordenado e "a primeira que funciona" (aqui, que falha); é o *First Bad Version* do LeetCode.
> 6. BFS: grade e "menor número de passos" sem peso.
> 7. Heap: "os k maiores". Com poucos itens, ordenar e pegar 3 também serve (O(n log n)); diga isso.
> 8. Programação dinâmica: "de quantas formas", e a força bruta recalcula os mesmos degraus muitas vezes.

**Desafio (25 min).** O app de investimentos mostra, para o histórico de preços de uma ação (um por dia), o maior lucro que daria pra ter tido comprando num dia e vendendo num dia **depois**. Em `praticas/live-coding/lucro.ts`, escreva `maiorLucro(precos: number[]): number`, que devolve 0 se não der pra lucrar. Antes de codar, escreva num comentário o sinal e o padrão que você escolheu.

> [!todo] Pronto quando
> - `maiorLucro([7, 1, 5, 3, 6, 4])` dá `5` (compra a 1, vende a 6);
> - `maiorLucro([7, 6, 4, 3, 1])` dá `0` e `maiorLucro([])` dá `0`;
> - a solução passa pela lista uma vez só (O(n)) e o comentário diz o sinal.

> [!tip]- Dica
> A força bruta testa todo par (compra, venda), O(n²). Pense na janela: o início dela é o dia mais barato visto **até agora**; a cada dia, a pergunta é "e se eu vendesse hoje?".

> [!success]- Solução
> ```ts
> // lucro.ts — rode com: npx tsx lucro.ts
> // Sinal: comprar antes de vender numa sequência contínua -> janela (início = dia mais barato até agora).
> function maiorLucro(precos: number[]): number {
>   let menor = Infinity; // o preço mais barato visto até hoje
>   let lucro = 0;        // começa em 0: não negociar nunca dá prejuízo
>   for (const preco of precos) {
>     menor = Math.min(menor, preco);         // talvez hoje seja o melhor dia pra comprar
>     lucro = Math.max(lucro, preco - menor); // e se eu vendesse hoje?
>   }
>   return lucro;
> }
>
> console.log(maiorLucro([7, 1, 5, 3, 6, 4])); // 5
> console.log(maiorLucro([7, 6, 4, 3, 1]));    // 0
> console.log(maiorLucro([]));                 // 0
> ```
> O(n) de tempo e O(1) de memória. Funciona porque o melhor dia pra vender hoje é sempre contra o menor preço **anterior**, e esse você já guardou. O erro mais comum é `Math.max(...precos) - Math.min(...precos)`, que ignora a ordem: em `[7, 6, 4, 3, 1]` daria 6, vendendo antes de comprar.

## Me teste

> [!question]- Por que decorar sinais funciona melhor do que decorar soluções?
> Porque existem milhares de problemas, mas uns dez padrões. O sinal (uma ou duas palavras do enunciado) transforma um problema que você nunca viu num padrão que você já sabe escrever.

> [!question]- Um enunciado pede "os k elementos mais frequentes". Que padrões entram e em que ordem?
> Primeiro um mapa pra contar a frequência de cada elemento. Depois, pra pegar os k maiores, um heap, ou ordenar as contagens e pegar os k primeiros, que é O(n log n) e costuma ser aceito se você disser o custo.

> [!question]- O que muda numa busca binária se você escrever `while (lo < hi)` em vez de `while (lo <= hi)`?
> O intervalo de um elemento só deixa de ser testado. Com `[5]` e alvo 5 o laço nem roda, e com `[1, 3, 5, 7]` e alvo 7 a busca para antes de olhar a última posição: nos dois casos devolve `-1` com o alvo no array.

> [!question]+ "Dado um texto, devolva o tamanho da maior substring sem letras repetidas." Qual padrão o enunciado sugere?
> - a) Busca binária, porque é um problema de "maior"
> - b) Pilha, porque é um problema de texto
> - c) Dois ponteiros das pontas pro meio
> - d) Janela deslizante, com um `Set` das letras dentro da janela
>
> > [!check]- Resposta
> > **d)** "Maior substring contínua que..." é o sinal da janela: ela cresce pela direita e encolhe pela esquerda quando entra uma letra repetida, em O(n). A c) não serve porque o texto não está ordenado e as pontas não dizem nada sobre o meio.

> [!question]+ Num array **desordenado**, você precisa achar dois números que somam X. Qual a melhor escolha?
> - a) Dois ponteiros das pontas pro meio, direto no array
> - b) Um mapa de "valor que falta", numa passada só
> - c) Busca binária pra cada elemento, direto no array
> - d) Janela deslizante
>
> > [!check]- Resposta
> > **b)** O mapa não depende de ordem e resolve em O(n) de tempo, com O(n) de memória. A a) é o erro clássico: sem ordem, os dois ponteiros descartam elementos que formariam o par e devolvem "não achei". A c) também exige ordem.

## Conexões

**Antes:** [[Roteiro de Live Coding]], [[Hash Table]], [[Two Pointers]], [[Sliding Window]] · **Depois:** [[TypeScript para Live Coding]] · **Relacionados:** [[Pilhas]], [[Busca Binária]], [[BFS (Busca em Largura)]], [[DFS (Busca em Profundidade)]], [[Heap (Estrutura de Dados)]], [[Programação Dinâmica]] · **Projeto:** [[Treino de Live Coding]]
