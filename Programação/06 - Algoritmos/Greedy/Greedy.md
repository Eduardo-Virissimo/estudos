---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Programação Dinâmica]]"
proximo: "[[Sliding Window]]"
relacionados:
  - "[[Backtracking]]"
  - "[[Dijkstra]]"
  - "[[Árvore Geradora Mínima (Kruskal e Prim)]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Greedy

> [!abstract] Por que isso importa
> Em entrevista, a primeira ideia que vem pra um problema de "o melhor" costuma ser gulosa: pegue sempre a maior, a mais barata, a que termina antes. Às vezes ela está certa e é a solução mais rápida possível. Às vezes está errada, e o entrevistador está esperando você perceber. Saber montar um guloso **e** saber quebrá-lo com um contraexemplo é o que separa as duas situações.

**Ao final, você consegue:**
- montar um algoritmo guloso no formato "ordene pelo critério certo e pegue enquanto couber";
- escolher o critério certo na agenda de reuniões e explicar por que os outros falham;
- derrubar uma ideia gulosa errada com um contraexemplo ou um teste de estresse.

## A escolha que parece melhor agora

Você está no caixa e precisa dar R$ 0,87 de troco com o menor número de moedas. Ninguém faz conta: pega a maior moeda que cabe (50 centavos), depois a maior que cabe no que sobrou (25), depois 10, 1 e 1. Cinco moedas, e é o mínimo possível.

Esse jeito de decidir se chama **guloso** (*greedy*): a cada passo, você faz a escolha que parece **melhor agora**, sem olhar pra frente e sem voltar atrás. É o algoritmo mais simples de escrever e, quando funciona, o mais rápido. Quase todo guloso tem o mesmo formato: **ordene as opções pelo critério certo e pegue uma por uma, enquanto couber**.

```ts
function trocoGuloso(moedas: number[], valor: number): number[] {
  const usadas: number[] = [];
  for (const m of moedas.toSorted((a, b) => b - a)) { // da maior pra menor
    while (valor >= m) {
      usadas.push(m);
      valor -= m;
    }
  }
  return usadas;
}

trocoGuloso([50, 25, 10, 5, 1], 87); // [50, 25, 10, 1, 1]: certo
trocoGuloso([4, 3, 1], 6);           // [4, 1, 1]: errado, o ótimo é [3, 3]
```

Mesmo código, uma resposta certa e uma errada. Com as moedas do real, o guloso sempre acerta, porque o sistema foi desenhado pra isso. Com moedas arbitrárias, não. A diferença não está no código, está no **problema**. Por isso guloso pede desconfiança.

## A agenda de reuniões, onde o critério é tudo

Você tem uma sala e uma lista de reuniões, cada uma com início e fim. Quantas cabem, no máximo, sem sobreposição? Existem três critérios "óbvios" pra escolher qual pegar primeiro:

- **A mais curta?** Falha: uma reunião curta no meio pode bloquear duas longas, uma antes e uma depois dela.
- **A que começa mais cedo?** Falha: uma reunião das 8h às 18h bloqueia o dia inteiro.
- **A que termina mais cedo?** Funciona.

```ts
type Reuniao = { inicio: number; fim: number };

function maximoDeReunioes(rs: Reuniao[]): Reuniao[] {
  const escolhidas: Reuniao[] = [];
  let livreAPartirDe = -Infinity;
  for (const r of rs.toSorted((a, b) => a.fim - b.fim)) { // termina mais cedo primeiro
    if (r.inicio >= livreAPartirDe) {                      // cabe depois da última escolhida?
      escolhidas.push(r);
      livreAPartirDe = r.fim;
    }
  }
  return escolhidas;
}
```

Por que "termina mais cedo" funciona? Porque a reunião que termina primeiro é a que **deixa mais tempo livre** pro resto. Qualquer solução ótima pode trocar a primeira reunião dela por essa sem perder nada, já que essa termina antes ou junto. Esse **argumento de troca** ("dá pra trocar a escolha da solução ótima pela minha sem piorar") é o jeito clássico de provar que um guloso está certo.

O custo é o da ordenação, O(n log n), mais uma passada. Testar todos os subconjuntos de reuniões custaria 2ⁿ.

> [!warning] Erro comum
> Ordenar pelo início porque "parece natural" pra agenda. Com `[{8h-18h}, {9h-10h}, {11h-12h}]`, ordenar pelo início pega a reunião de 8h às 18h e mais nenhuma; ordenar pelo fim pega as duas curtas.

## Como desconfiar de um guloso

Esta é a habilidade que vale mais que qualquer algoritmo da nota. Antes de confiar numa ideia gulosa, **tente quebrá-la**:

1. Escreva a regra em uma frase ("pegue sempre a maior moeda").
2. Invente 3 ou 4 exemplos **pequenos e maldosos**: valores repetidos, um item enorme, itens que se bloqueiam.
3. Resolva cada um à mão, testando todas as possibilidades, e compare com o guloso.
4. Achou um contraexemplo? A ideia está errada; pense em [[Programação Dinâmica]] ou [[Backtracking]]. Não achou? Tente o argumento de troca.

O passo 3 fica muito melhor automatizado: escreva uma versão de **força bruta** (ou de PD) que sempre acerta e compare as duas em centenas de entradas aleatórias pequenas. Isso se chama **teste de estresse**, e acha bugs de guloso que nenhuma intuição acharia.

| Problema | Guloso funciona? | Critério |
|---|---|---|
| Troco com moedas do real | sim | maior moeda primeiro |
| Troco com moedas quaisquer | **não** | precisa de PD |
| Máximo de reuniões numa sala | sim | termina mais cedo primeiro |
| Mochila com itens fracionáveis (meio saco de arroz vale) | sim | maior valor por quilo |
| Mochila com itens inteiros | **não** | precisa de PD |
| Árvore geradora mínima | sim | aresta mais barata ([[Árvore Geradora Mínima (Kruskal e Prim)\|Kruskal]]) |
| Caminho mais curto com pesos não negativos | sim | o mais próximo primeiro ([[Dijkstra]]) |

As duas últimas linhas mostram que gulosos famosos funcionam, cada um com uma prova por trás.

## Guloso ou programação dinâmica?

As duas resolvem problemas de "o melhor". O guloso faz **uma** escolha a cada passo e nunca reconsidera. A PD **considera todas** as escolhas de cada subproblema e guarda as melhores. A PD é mais segura e mais lenta; o guloso é mais rápido e só funciona quando a escolha local nunca atrapalha o futuro.

Na prática, numa entrevista: tendo uma ideia gulosa, tente quebrá-la por dois minutos, em voz alta. Se não quebrar e você conseguir explicar por que funciona, use. Se quebrar, vá pra PD. O entrevistador quer ver exatamente esse raciocínio.

## Resumo

- Guloso: a cada passo, a escolha que parece melhor agora, sem voltar atrás.
- Quase sempre é "ordene pelo critério certo e pegue enquanto couber"; o critério é tudo.
- Ele pode estar errado: tente quebrá-lo com exemplos pequenos antes de confiar.
- Agenda de reuniões: ordene pelo fim, não pela duração nem pelo início.
- Quando o guloso falha, a resposta costuma ser programação dinâmica.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/guloso/`.

**Desafio (35 min).** Seu time vai lançar uma máquina de troco num país com moedas diferentes, e alguém propôs usar o algoritmo guloso. Você vai provar, com código, quando isso é seguro. Em `praticas/guloso/estresse.ts`, escreva `trocoGuloso(moedas, valor)` e `trocoMinimo(moedas, valor)` (a versão com programação dinâmica, que sempre acerta), as duas devolvendo **quantas moedas** usam. Depois faça um teste de estresse: gere conjuntos de moedas aleatórios (sempre com a de 1, pra todo valor ter troco), valores de 1 a 50, e imprima o primeiro caso em que os dois discordam. Rode com `npx tsx estresse.ts`.

> [!todo] Pronto quando
> - `trocoGuloso([50, 25, 10, 5, 1], 87)` e `trocoMinimo` com os mesmos dados dão `5`;
> - `trocoMinimo([4, 3, 1], 6)` dá `2` e `trocoGuloso([4, 3, 1], 6)` dá `3`;
> - o teste de estresse acha um contraexemplo sozinho e o imprime;
> - com as moedas do real (1, 5, 10, 25, 50 e 100 centavos), os dois concordam em todos os valores de 1 a 500.

> [!tip]- Dica
> No `trocoMinimo`, monte um array `melhor` em que `melhor[v]` é o menor número de moedas pra dar `v`. `melhor[0]` é 0, e pra cada `v` você testa cada moeda `m <= v`: `melhor[v - m] + 1`.

> [!success]- Solução
> ```ts
> // estresse.ts — rode com: npx tsx estresse.ts
> import assert from "node:assert/strict";
>
> function trocoGuloso(moedas: number[], valor: number): number {
>   let quantidade = 0;
>   for (const m of moedas.toSorted((a, b) => b - a)) {
>     while (valor >= m) {
>       valor -= m;
>       quantidade++;
>     }
>   }
>   return quantidade;
> }
>
> // PD: melhor[v] = menor número de moedas pra dar v
> function trocoMinimo(moedas: number[], valor: number): number {
>   const melhor = new Array<number>(valor + 1).fill(Infinity);
>   melhor[0] = 0;
>   for (let v = 1; v <= valor; v++) {
>     for (const m of moedas) {
>       if (m <= v) melhor[v] = Math.min(melhor[v], melhor[v - m] + 1);
>     }
>   }
>   return melhor[valor];
> }
>
> assert.equal(trocoGuloso([50, 25, 10, 5, 1], 87), 5);
> assert.equal(trocoMinimo([50, 25, 10, 5, 1], 87), 5);
> assert.equal(trocoGuloso([4, 3, 1], 6), 3);
> assert.equal(trocoMinimo([4, 3, 1], 6), 2);
>
> // Com as moedas do real, o guloso nunca erra
> const real = [1, 5, 10, 25, 50, 100];
> for (let v = 1; v <= 500; v++) assert.equal(trocoGuloso(real, v), trocoMinimo(real, v));
>
> // Teste de estresse: moedas aleatórias até achar um contraexemplo
> const sortear = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
> let achou = false;
> for (let t = 0; t < 10_000 && !achou; t++) {
>   const moedas = [1, sortear(2, 12), sortear(2, 12)]; // sempre com a de 1
>   const valor = sortear(1, 50);
>   const g = trocoGuloso(moedas, valor);
>   const p = trocoMinimo(moedas, valor);
>   if (g !== p) {
>     console.log(`contraexemplo: moedas ${moedas}, valor ${valor}: guloso ${g}, ótimo ${p}`);
>     achou = true;
>   }
> }
> assert.ok(achou);
> console.log("tudo certo");
> ```
> O teste de estresse acha em poucas tentativas casos como moedas 1, 3 e 4 com valor 6. O erro mais comum é sortear conjuntos sem a moeda de 1: aí alguns valores não têm troco, o guloso devolve uma resposta que não soma o valor e a comparação fica sem sentido.

No [[Estruturas de Dados do Zero]], o caderno de exercícios tem uma parte de greedy. Bons candidatos: *Jump Game*, *Non-overlapping Intervals* (a agenda ao contrário: quantas reuniões remover?) e *Gas Station*. Pra cada um, anote no comentário a frase da ideia gulosa e o exemplo que você tentou usar pra quebrá-la.

## Me teste

> [!question]- O que caracteriza um algoritmo guloso?
> A cada passo ele faz a escolha que parece melhor naquele momento, sem considerar as consequências futuras e sem voltar atrás.

> [!question]- Por que o critério "termina mais cedo" funciona na agenda de reuniões?
> Porque a reunião que termina primeiro deixa mais tempo livre pras outras. Qualquer solução ótima pode trocar a primeira reunião dela por essa sem perder nada.

> [!question]- Como testar se uma ideia gulosa está certa?
> Procurando contraexemplos pequenos e maldosos, resolvendo-os à mão ou com força bruta e comparando. O teste de estresse automatiza isso com centenas de entradas aleatórias.

> [!question]- Qual a diferença entre guloso e programação dinâmica?
> O guloso faz uma escolha por passo e nunca reconsidera. A PD considera todas as escolhas de cada subproblema e guarda as melhores. A PD é mais segura; o guloso é mais rápido quando funciona.

> [!question]+ Pra escolher o máximo de reuniões sem sobreposição numa sala, qual critério guloso funciona?
> - a) Pegar primeiro a que começa mais cedo
> - b) Pegar primeiro a mais curta
> - c) Pegar primeiro a que termina mais cedo
> - d) Pegar primeiro a que tem menos conflitos com as outras
>
> > [!check]- Resposta
> > **c)** A que termina mais cedo deixa o máximo de tempo livre pro resto, e o argumento de troca prova que ela nunca piora a solução. A a) é o erro mais comum: uma reunião que começa cedo pode durar o dia todo e bloquear tudo.

> [!question]+ Com moedas de 1, 3 e 4, quantas moedas o guloso usa pra dar 6, e qual o mínimo?
> - a) Guloso 2, mínimo 2
> - b) Guloso 3, mínimo 2
> - c) Guloso 3, mínimo 3
> - d) Guloso 6, mínimo 2
>
> > [!check]- Resposta
> > **b)** O guloso pega 4 e depois 1 + 1: três moedas. O mínimo é 3 + 3: duas. Quem marca a) supõe que o guloso sempre acerta no troco, o que só vale pra sistemas de moedas como o do real.

## Conexões

**Antes:** [[Programação Dinâmica]] · **Depois:** [[Sliding Window]] · **Relacionados:** [[Backtracking]], [[Dijkstra]], [[Árvore Geradora Mínima (Kruskal e Prim)]] · **Projeto:** [[Estruturas de Dados do Zero]]
