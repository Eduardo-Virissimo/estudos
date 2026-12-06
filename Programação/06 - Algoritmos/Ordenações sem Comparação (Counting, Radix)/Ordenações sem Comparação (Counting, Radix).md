---
tipo: nota
importancia: baixa
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Merge Sort]]"
  - "[[Arrays]]"
proximo: "[[DFS (Busca em Profundidade)]]"
relacionados:
  - "[[Heap Sort]]"
  - "[[Hash Table]]"
  - "[[Big O]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Ordenações sem Comparação (Counting, Radix)

> [!abstract] Por que isso importa
> Um painel de monitoramento precisa mostrar o p95 do tempo de resposta da API, calculado sobre milhões de requisições por hora. Ordenar tudo a cada atualização sai caro. Como os tempos são inteiros num intervalo conhecido, dá pra contar em vez de comparar, em O(n). Esse é o tema da nota: dá pra pular no caminho da primeira vaga, mas a ideia de usar o valor como índice resolve problemas bem além de ordenar.

**Ao final, você consegue:**
- ordenar inteiros de um intervalo pequeno com counting sort em O(n + k);
- explicar por que o radix sort ordena dígito por dígito e por que precisa de estabilidade;
- reconhecer quando um array de contagem ou baldes por categoria resolvem melhor que um `sort`.

## Counting sort: conte, depois espalhe

Uma escola quer 50 mil alunos ordenados pela nota da prova, de 0 a 10, inteira. Só existem **11 notas possíveis**. Pegue 11 caixinhas, passe pela lista jogando cada aluno na caixa da sua nota e depois esvazie as caixas em ordem. Nenhum aluno foi comparado com outro.

Toda ordenação que compara pares de itens tem um limite: no pior caso, ela não fica mais rápida que **O(n log n)**. As desta nota escapam porque **não comparam**: usam o **valor** do item como endereço num array.

```ts
function countingSort(nums: number[], max: number): number[] {
  const contagem = new Array<number>(max + 1).fill(0);
  for (const x of nums) contagem[x]++;      // quantos de cada valor?

  const saida: number[] = [];
  for (let v = 0; v <= max; v++) {
    for (let k = 0; k < contagem[v]; k++) saida.push(v); // escreve cada valor, quantas vezes apareceu
  }
  return saida;
}

countingSort([3, 0, 2, 3, 1, 0], 3); // [0, 0, 1, 2, 3, 3]
```

O custo é uma passada pela lista (n) mais uma pelas caixas (k, o tamanho do intervalo): **O(n + k)**. Os dois laços aninhados do fim não multiplicam: somando todas as voltas, o laço de dentro roda n vezes no total.

> [!warning] Erro comum
> Usar counting sort com intervalo grande. Pra valores de 0 a 1 bilhão, o array de contagem tem 1 bilhão de posições, mesmo que você ordene 10 números. Ele só vale quando **k é pequeno perto de n**: notas, idades, dias do mês, códigos de status.

## Radix sort: dígito por dígito

E números grandes, como ids de 6 dígitos? O intervalo é enorme, mas cada **dígito** só vai de 0 a 9. O radix sort ordena **um dígito por vez**, começando pela unidade, com uma passada estável em cada dígito:

```text
          [170, 45, 75, 90, 802, 24, 2, 66]
unidade → [170, 90, 802, 2, 24, 45, 75, 66]
dezena  → [802, 2, 24, 45, 66, 170, 75, 90]
centena → [2, 24, 45, 66, 75, 90, 170, 802]
```

O segredo é a **estabilidade** (manter a ordem dos empates). Na passada das dezenas, o 802 e o 2 empatam (dezena 0), e ficam na ordem que a passada das unidades deixou. Cada passada ordena por um dígito sem desfazer as anteriores.

```ts
function radixSort(nums: number[]): number[] {
  let a = [...nums];
  const max = Math.max(...a);
  for (let casa = 1; Math.floor(max / casa) > 0; casa *= 10) {
    const baldes: number[][] = Array.from({ length: 10 }, () => []);
    for (const x of a) baldes[Math.floor(x / casa) % 10].push(x); // push mantém a ordem de chegada
    a = baldes.flat();
  }
  return a;
}
```

O custo é O(d × n), em que d é o número de dígitos do maior. Com d fixo, é linear. Esta versão só aceita **inteiros não negativos**; negativos e decimais pedem adaptação.

## Onde a ideia aparece de verdade

No código do dia a dia, o `sort` pronto resolve. A ideia, porém, aparece toda hora:

- **Contar com array** quando as chaves são inteiros pequenos: as 26 letras de um texto com `new Array(26).fill(0)` e `ch.charCodeAt(0) - 97`. Com chaves quaisquer, o mesmo papel é de um `Map` (a [[Hash Table]] do JavaScript).
- **Agrupar em baldes** quando a chave tem poucos valores: pedidos por status, tarefas por prioridade. Três listas e uma passada.
- **Percentis** de tempos inteiros, como o p95 do painel: o array de contagem, somado da esquerda pra direita, diz em que valor está a posição 95%.

| | Counting | Radix |
|---|---|---|
| Tempo | O(n + k) | O(d × n) |
| Memória | O(k) | O(n) |
| Funciona com | inteiros num intervalo pequeno | inteiros de tamanho fixo |
| Estável | sim | sim |

## Resumo

- Ordenações por comparação não passam de O(n log n); as sem comparação usam o valor como endereço.
- Counting sort: conte cada valor e reescreva, em O(n + k); só vale com k pequeno.
- Radix sort: dígito por dígito, da unidade pra cima, com passadas estáveis.
- No dia a dia, a ideia vale mais que o algoritmo: array de contagem e baldes por categoria.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/ordenacao/`.

**Desafio (25 min).** O painel de monitoramento do seu time precisa do p50, do p95 e do p99 dos tempos de resposta. Em `praticas/ordenacao/percentis.ts`, gere 1 milhão de tempos inteiros entre 0 e 5000 ms e escreva `percentil(tempos, max, p)` usando um array de contagem, **sem ordenar**. Use o método do posto mais próximo: o percentil p é o valor na posição `Math.ceil(p / 100 * n)` da lista ordenada (contando a partir de 1). Rode com `npx tsx percentis.ts`.

> [!todo] Pronto quando
> - p50, p95 e p99 batem com os valores lidos de `tempos.toSorted((a, b) => a - b)`;
> - lista vazia e tempo fora do intervalo (negativo, decimal ou acima de `max`) lançam erro com mensagem clara;
> - você mediu as duas versões com `console.time` e anotou qual foi mais rápida.

> [!tip]- Dica
> Depois de contar, ande pelo array de contagem somando. O primeiro valor em que a soma alcança a posição procurada é o percentil.

> [!success]- Solução
> ```ts
> // percentis.ts — rode com: npx tsx percentis.ts
> import assert from "node:assert/strict";
>
> function percentil(tempos: number[], max: number, p: number): number {
>   if (tempos.length === 0) throw new Error("sem tempos pra calcular percentil");
>   const contagem = new Array<number>(max + 1).fill(0);
>   for (const t of tempos) {
>     // sem isto, contagem[-1]++ ou contagem[3.5]++ falham em silêncio
>     if (!Number.isInteger(t) || t < 0 || t > max) throw new RangeError(`tempo fora do intervalo: ${t}`);
>     contagem[t]++;
>   }
>   const posicao = Math.ceil((p / 100) * tempos.length); // posição na lista ordenada, a partir de 1
>   let acumulado = 0;
>   for (let v = 0; v <= max; v++) {
>     acumulado += contagem[v];
>     if (acumulado >= posicao) return v;
>   }
>   return max;
> }
>
> const MAX = 5000;
> const tempos = Array.from({ length: 1_000_000 }, () => Math.floor(Math.random() * (MAX + 1)));
>
> console.time("contando");
> const r = [50, 95, 99].map((p) => percentil(tempos, MAX, p));
> console.timeEnd("contando");
>
> console.time("ordenando");
> const ordenados = tempos.toSorted((a, b) => a - b);
> const esperado = [50, 95, 99].map((p) => ordenados[Math.ceil((p / 100) * ordenados.length) - 1]);
> console.timeEnd("ordenando");
>
> assert.deepEqual(r, esperado);
> assert.throws(() => percentil([], MAX, 95));
> assert.throws(() => percentil([10, -1], MAX, 95));
> assert.throws(() => percentil([10, 2.5], MAX, 95));
> assert.throws(() => percentil([10, 9000], MAX, 95));
> console.log("p50, p95, p99:", r);
> ```
> A versão contando é O(n + k) e costuma ganhar com folga da que ordena, O(n log n), mesmo calculando os três percentis. O erro mais comum é não validar a entrada: `contagem[-1]++` não dá erro em JavaScript, cria uma propriedade solta no array, e o tempo some da conta sem aviso.

## Me teste

> [!question]- Por que o counting sort consegue ser mais rápido que O(n log n)?
> Porque não compara itens entre si: usa o valor de cada item como índice num array de contagem. O limite de O(n log n) só vale pra ordenações por comparação.

> [!question]- Quando o counting sort é uma má ideia?
> Quando o intervalo de valores (k) é muito maior que a quantidade de itens: o array de contagem fica enorme e quase vazio.

> [!question]- Por que o radix sort precisa de uma passada estável em cada dígito?
> Pra não desfazer o que as passadas anteriores ordenaram: itens com o mesmo dígito atual precisam continuar na ordem dos dígitos menos significativos.

> [!question]+ Você precisa ordenar 1 milhão de idades (de 0 a 120). Qual o custo do counting sort?
> - a) O(n log n), como qualquer ordenação
> - b) O(n²), por causa dos dois laços aninhados
> - c) O(n + k), praticamente O(n), porque k = 121 é minúsculo perto de n
> - d) O(k²)
>
> > [!check]- Resposta
> > **c)** Uma passada pra contar (n) e uma pelas 121 caixas (k). Quem marca b) contou laços em vez de operações: o laço de dentro, somado, roda n vezes no total.

## Conexões

**Antes:** [[Merge Sort]], [[Arrays]] · **Depois:** [[DFS (Busca em Profundidade)]] · **Relacionados:** [[Heap Sort]], [[Hash Table]], [[Big O]]
