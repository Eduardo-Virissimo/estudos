---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Recursão]]"
proximo: "[[Greedy]]"
relacionados:
  - "[[Divide and Conquer]]"
  - "[[Big O]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Programação Dinâmica

> [!abstract] Por que isso importa
> Numa entrevista técnica, o enunciado começa com "de quantas formas..." ou "qual o menor número de...", e a solução óbvia leva minutos pra rodar com uma entrada de 50. É programação dinâmica, a técnica mais temida das entrevistas. No dia a dia ela aparece pouco, mas está por trás de coisas que você usa: o `diff` do Git e o "você quis dizer...?" de um buscador. A boa notícia: depois que você vê a ideia, ela é simples.

**Ao final, você consegue:**
- transformar uma recursão exponencial em O(n) guardando as respostas que se repetem;
- montar uma PD respondendo por escrito três perguntas: estado, transição e casos base;
- resolver o troco mínimo e explicar por que o guloso erra ali.

## Uma recursão que repete trabalho

Uma escada tem 10 degraus, e você sobe dando passos de 1 ou de 2. De quantas formas dá pra chegar no topo? Pense pelo fim. Pra pisar no degrau 10, o último passo veio **ou** do 9 **ou** do 8. Então as formas de chegar no 10 são as do 9 **mais** as do 8. E assim até o degrau 1 (uma forma) e o 2 (duas: 1+1 ou 2).

Essa frase vira código direto:

```ts
function formas(n: number): number {
  if (n <= 2) return n;                  // 1 degrau: 1 forma; 2 degraus: 2 formas
  return formas(n - 1) + formas(n - 2);  // o último passo veio do n-1 ou do n-2
}

formas(45); // segundos e segundos de espera
```

Está certo, mas é exponencial. Pra calcular o 10 você precisa do 9 e do 8; pro 9, do 8 e do 7. O **8 aparece duas vezes**, o 7 três, o 6 cinco. É o mesmo problema do Fibonacci da nota de [[Recursão]]: os mesmos valores calculados milhões de vezes.

**Programação dinâmica** (PD) é resolver cada subproblema **uma vez só** e guardar a resposta. Recursão mais memória. O nome não ajuda (foi escolhido nos anos 1950 pra soar impressionante), mas a ideia é só essa.

## Top-down: anote antes de recalcular

O primeiro jeito é manter a recursão e anotar cada resposta num `Map`. Antes de calcular, você confere se já calculou. Essa técnica se chama **memoização**.

```ts
function formasMemo(n: number, memo = new Map<number, number>()): number {
  if (n <= 2) return n;
  const salvo = memo.get(n);
  if (salvo !== undefined) return salvo;          // já sei: não recalculo
  const r = formasMemo(n - 1, memo) + formasMemo(n - 2, memo);
  memo.set(n, r);                                 // anoto pra próxima vez
  return r;
}

formasMemo(45); // instantâneo
```

Agora cada degrau é calculado uma vez: **O(n)**. Essa versão se chama **top-down** (de cima pra baixo): começa no problema grande e desce, anotando no caminho.

> [!warning] Erro comum
> Esquecer de passar o `memo` na chamada recursiva: `formasMemo(n - 1)` em vez de `formasMemo(n - 1, memo)`. Cada chamada ganha um `Map` novo e vazio, nada é reaproveitado, e você volta pro exponencial sem nenhum erro na tela.

## Bottom-up: preencha uma tabela

Se cada degrau só depende dos anteriores, dá pra inverter: comece de baixo e vá subindo, preenchendo uma tabela. Sem recursão nenhuma.

```ts
function formasTabela(n: number): number {
  if (n <= 2) return n;
  const dp = new Array<number>(n + 1);
  dp[1] = 1;
  dp[2] = 2;
  for (let i = 3; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}
```

Essa é a versão **bottom-up**. Mesma complexidade, mas sem risco de estourar a pilha. A top-down com `n` na casa das dezenas de milhares quebra com `RangeError: Maximum call stack size exceeded`; a tabela não tem esse limite.

E a tabela revela uma economia: cada passo só usa os **dois** valores anteriores. Duas variáveis bastam, e a memória cai de O(n) pra O(1):

```ts
function formasEnxuta(n: number): number {
  if (n <= 2) return n;
  let anterior = 1, atual = 2;                  // degraus 1 e 2
  for (let i = 3; i <= n; i++) [anterior, atual] = [atual, anterior + atual];
  return atual;
}
```

As duas versões são PD. Escreva primeiro a recursão, que é onde mora o raciocínio, e transforme depois.

## As três perguntas que montam qualquer PD

O difícil da PD nunca é o código, é achar a recursão. Três perguntas guiam isso, e vale respondê-las **por escrito** antes de codar:

1. **Qual é o estado?** Que informação define um subproblema? Na escada, só o número do degrau. Em problemas maiores, pode ser um par (posição na lista, dinheiro restante).
2. **Qual é a transição?** Como a resposta de um estado sai de estados menores? Na escada: `dp[i] = dp[i-1] + dp[i-2]`.
3. **Quais são os casos base?** Os estados pequenos com resposta óbvia. Na escada: 1 e 2.

Dois sinais dizem que o problema é de PD. Primeiro, ele pede uma **contagem** ("de quantas formas"), um **ótimo** ("o menor", "o maior") ou um **sim/não** ("é possível?"). Segundo, quando você escreve a recursão, os **subproblemas se repetem**.

## O troco mínimo

Você tem moedas de 1, 3 e 4 centavos, quantas quiser. Qual o **menor número de moedas** pra dar 6 de troco?

O instinto é ser guloso: pegar a maior que cabe. 4, sobra 2; depois 1 e 1. Três moedas. Mas 3 + 3 dá 6 com **duas**. O guloso errou (a nota de [[Greedy]] explica quando ele acerta). A PD acerta porque considera todas as moedas em cada valor, sem recalcular nada.

As três perguntas. **Estado**: o valor que falta pagar. **Transição**: pra pagar `v`, a última moeda foi alguma `m`, então `dp[v] = 1 + o menor dp[v - m]` entre as moedas que cabem. **Caso base**: `dp[0] = 0`, pagar zero não precisa de moeda.

```ts
function trocoMinimo(moedas: number[], valor: number): number {
  const dp = new Array<number>(valor + 1).fill(Infinity); // Infinity = "ainda não sei pagar"
  dp[0] = 0;
  for (let v = 1; v <= valor; v++) {
    for (const m of moedas) {
      if (m <= v && dp[v - m] + 1 < dp[v]) dp[v] = dp[v - m] + 1;
    }
  }
  return dp[valor] === Infinity ? -1 : dp[valor];         // -1: impossível pagar
}

trocoMinimo([1, 3, 4], 6); // 2
```

```text
v:   0  1  2  3  4  5  6
dp:  0  1  2  1  1  2  2   <- dp[6] = dp[3] + 1, ou seja, 3 + 3
```

O custo é O(valor × moedas). Testar todas as combinações seria exponencial: é a diferença entre milissegundos e nunca terminar.

> [!warning] Erro comum
> Começar a tabela com `0` em vez de `Infinity`. Com zero, a condição `dp[v - m] + 1 < dp[v]` nunca é verdadeira e tudo sai `0`. E sem o `-1` no fim, um valor impossível de pagar devolve `Infinity`, que vaza pra tela como se fosse resposta.

> [!info]- Aprofundamento: a família do troco
> O mesmo formato (uma tabela em que cada casa olha casas anteriores) resolve a **mochila** (quais itens levar sem passar do peso, maximizando o valor), a **maior subsequência comum** entre dois textos (o problema que o `diff` resolve) e a **distância de edição** (quantas letras trocar pra transformar uma palavra em outra). Os dois últimos usam uma tabela de duas dimensões, com estado (posição no texto 1, posição no texto 2), mas as três perguntas são as mesmas.

## Resumo

- PD é recursão em que os subproblemas se repetem, mais guardar cada resposta pra calcular uma vez só.
- Top-down: recursão com memo. Bottom-up: tabela dos menores pros maiores, sem risco de estourar a pilha.
- Antes de codar, escreva o estado, a transição e os casos base.
- Sinais: pede contagem, ótimo ou "é possível?", e a recursão repete subproblemas.
- Guloso pode errar onde a PD acerta: o troco de 6 com moedas 1, 3 e 4.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/pd/`.

**Desafio (35 min).** Um e-commerce vende parafusos só em pacotes de 6, 9 e 20 unidades, e o cliente quer uma quantidade **exata**. Em `praticas/pd/pacotes.ts`, escreva `menorPedido(pacotes: number[], qtd: number): number[] | null`, que devolve **quais** pacotes mandar usando o menor número possível, ou `null` se não der. Escreva no comentário do topo o estado, a transição e os casos base **antes** do código.

> [!todo] Pronto quando
> - `menorPedido([6, 9, 20], 24)` devolve 3 pacotes (9, 9 e 6, em qualquer ordem), e não falha como o guloso, que pega 20 e fica preso com 4;
> - `menorPedido([6, 9, 20], 44)` devolve 4 pacotes que somam 44;
> - `menorPedido([6, 9, 20], 43)` devolve `null`;
> - `menorPedido([6, 9, 20], 0)` devolve `[]`.

> [!tip]- Dica
> É o troco mínimo da nota. Pra saber **quais** pacotes, guarde num segundo array qual pacote deu o melhor resultado em cada quantidade. No fim, ande de trás pra frente: de `qtd`, subtraia o pacote guardado, até chegar em zero.

> [!success]- Solução
> ```ts
> // pacotes.ts — rode com: npx tsx pacotes.ts
> // Estado: quantidade que falta. Transição: dp[v] = 1 + menor dp[v - p].
> // Caso base: dp[0] = 0 (zero unidades, zero pacotes).
> function menorPedido(pacotes: number[], qtd: number): number[] | null {
>   const dp = new Array<number>(qtd + 1).fill(Infinity);
>   const ultimo = new Array<number>(qtd + 1).fill(0); // pacote que deu o melhor em cada v
>   dp[0] = 0;
>
>   for (let v = 1; v <= qtd; v++) {
>     for (const p of pacotes) {
>       if (p <= v && dp[v - p] + 1 < dp[v]) {
>         dp[v] = dp[v - p] + 1;
>         ultimo[v] = p;
>       }
>     }
>   }
>   if (dp[qtd] === Infinity) return null;   // nenhuma combinação fecha a conta
>
>   // Reconstrução: volta de qtd até 0 pelos pacotes anotados
>   const usados: number[] = [];
>   for (let v = qtd; v > 0; v -= ultimo[v]) usados.push(ultimo[v]);
>   return usados;
> }
>
> console.log(menorPedido([6, 9, 20], 24)); // [ 6, 9, 9 ]
> console.log(menorPedido([6, 9, 20], 44)); // 4 pacotes
> console.log(menorPedido([6, 9, 20], 43)); // null
> ```
> Funciona porque cada quantidade guarda o melhor jeito de ser montada, e o array `ultimo` é o rastro desse melhor jeito. O erro mais comum é só calcular o número de pacotes e depois tentar descobrir quais "no olho": sem o rastro, você teria que refazer a busca inteira.

No [[Estruturas de Dados do Zero]], traga pro caderno de exercícios os clássicos *Climbing Stairs*, *House Robber* e *Coin Change* do LeetCode, cada um com o estado e a transição no comentário do topo.

## Me teste

> [!question]- O que caracteriza um problema de programação dinâmica?
> Ele se quebra em subproblemas menores do mesmo tipo, e esses subproblemas se repetem. Normalmente pede uma contagem, um valor ótimo ou se algo é possível.

> [!question]- Qual a diferença entre top-down e bottom-up?
> Top-down é a recursão com memo: começa do problema grande e anota as respostas ao descer. Bottom-up preenche uma tabela a partir dos casos base, sem recursão, e por isso não estoura a pilha.

> [!question]- Quais são as três perguntas pra montar uma PD?
> Qual é o estado (o que define um subproblema), qual é a transição (como a resposta sai de estados menores) e quais são os casos base.

> [!question]- No troco com moedas 1, 3 e 4 e valor 6, por que o guloso falha e a PD acerta?
> O guloso pega 4 e depois 1 + 1, três moedas, sem considerar outra opção. A PD calcula o melhor pra cada valor de 0 a 6 testando todas as moedas e acha 3 + 3, duas moedas.

> [!question]+ Na escada com passos de 1 ou 2, qual é a transição correta?
> - a) `dp[i] = dp[i - 1] + 1`
> - b) `dp[i] = dp[i - 1] * 2`
> - c) `dp[i] = Math.max(dp[i - 1], dp[i - 2])`
> - d) `dp[i] = dp[i - 1] + dp[i - 2]`
>
> > [!check]- Resposta
> > **d)** Pra chegar no degrau i, o último passo veio do i − 1 ou do i − 2, e as formas de cada caminho se somam. A c) usa `max`, que é de problema de ótimo: aqui você quer contar todas as formas, não achar a melhor.

## Consulta rápida

| Problema | Estado | Transição |
|---|---|---|
| Escada | degrau `i` | `dp[i] = dp[i-1] + dp[i-2]` |
| House Robber (não roubar vizinhas) | casa `i` | `dp[i] = max(dp[i-1], dp[i-2] + valor[i])` |
| Troco mínimo | valor `v` | `dp[v] = 1 + min(dp[v - m])` |
| Maior subsequência comum | par `(i, j)` | iguais: `dp[i-1][j-1] + 1`; senão `max(dp[i-1][j], dp[i][j-1])` |

## Conexões

**Antes:** [[Recursão]] · **Depois:** [[Greedy]] · **Relacionados:** [[Divide and Conquer]], [[Big O]] · **Projeto:** [[Estruturas de Dados do Zero]]
