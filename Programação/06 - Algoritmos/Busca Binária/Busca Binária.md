---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Busca Linear]]"
  - "[[Big O]]"
proximo: "[[Ordenações Simples (Bubble, Selection, Insertion)]]"
relacionados:
  - "[[Árvore Binária de Busca (BST)]]"
  - "[[Divide and Conquer]]"
  - "[[Two Pointers]]"
projeto:
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Busca Binária

> [!abstract] Por que isso importa
> É um dos algoritmos que mais caem em entrevista, e o mais fácil de escrever errado: um `<` no lugar de um `<=` e o laço nunca termina ou pula o alvo. No trabalho, ela aparece quando você procura num log ordenado por horário, acha onde inserir num ranking ou roda `git bisect` pra descobrir qual commit quebrou o build. Aprender a escrevê-la certa, sem decorar, vale pra vida toda.

**Ao final, você consegue:**
- escrever a busca binária de cabeça, justificando cada `<=`, `+1` e `-1` pela regra do intervalo;
- adaptar o código pra achar a primeira posição maior ou igual a um valor (onde inserir, primeira ocorrência);
- reconhecer um problema de "busca binária na resposta" e usar `git bisect` pra achar o commit que introduziu um bug.

## Abrir no meio e descartar metade

Procurar "ornitorrinco" num dicionário de papel: você abre mais ou menos no meio, cai no "L", sabe que o "O" vem depois e ignora a metade da esquerda inteira. Abre no meio do que sobrou, cai no "R", volta um pouco. Em poucas aberturas você chega, num livro de mil páginas.

Isso só funciona porque **o dicionário está em ordem**. A **busca binária** é esse método: num array ordenado, olhe o meio, descarte a metade em que o alvo não pode estar, repita.

```text
procurando o 23 em [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
                    0  1  2  3   4   5   6   7   8   9

ini=0 fim=9  meio=4 → 16 < 23: o alvo está à direita  → ini=5
ini=5 fim=9  meio=7 → 56 > 23: o alvo está à esquerda → fim=6
ini=5 fim=6  meio=5 → 23: achou!
```

Três comparações, onde a [[Busca Linear]] (olhar um por um) faria seis. E a vantagem cresce rápido.

## Por que é O(log n)

A cada passo, o trecho onde o alvo pode estar cai pela metade. Começando com n itens, depois de k passos sobram n / 2ᵏ. Quando sobra 1, acabou. Então o número de passos é quantas vezes dá pra dividir n por 2 até chegar em 1, que é o **log₂ n**. Em [[Big O]], a busca binária é **O(log n)**.

| Itens | Busca linear (pior caso) | Busca binária (pior caso) |
|---|---|---|
| 1.000 | 1.000 | 10 |
| 1.000.000 | 1.000.000 | 20 |
| 1.000.000.000 | 1.000.000.000 | 30 |

Multiplicar os dados por mil acrescenta só 10 passos. Essa é a cara de um algoritmo O(log n), e vale ter esses números na cabeça pra entrevista.

## Escrevendo certo: a regra do intervalo

O jeito de não errar é decidir **o que `ini` e `fim` significam** e nunca violar isso. A regra mais comum: **o alvo, se existir, está entre `ini` e `fim`, incluindo os dois**.

```ts
function buscaBinaria(lista: number[], alvo: number): number {
  let ini = 0;
  let fim = lista.length - 1;            // fim INCLUÍDO: é um índice válido

  while (ini <= fim) {                   // ini === fim ainda é um item pra olhar
    const meio = Math.floor((ini + fim) / 2);
    const valor = lista[meio]!;          // meio está entre ini e fim: o item existe
    if (valor === alvo) return meio;
    if (valor < alvo) ini = meio + 1;    // o meio já foi olhado: começa DEPOIS dele
    else fim = meio - 1;                 // termina ANTES dele
  }
  return -1;                             // o trecho ficou vazio: não existe
}

buscaBinaria([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], 23); // 5
```

O `!` depois de `lista[meio]` existe porque, com `noUncheckedIndexedAccess` ligado (o padrão da trilha), todo acesso por índice tem tipo `number | undefined`. Aqui você sabe que o índice é válido, então afirma isso.

Cada linha sai da regra:

- `fim = lista.length - 1`, porque `fim` é um índice que pode conter o alvo.
- `while (ini <= fim)`, porque quando `ini === fim` ainda sobra um candidato.
- `ini = meio + 1` e `fim = meio - 1`, porque o `meio` já foi comparado e não é o alvo.

> [!warning] Erro comum
> Os três erros da vida inteira de busca binária, e o que cada um causa:
> - `while (ini < fim)`: o último candidato nunca é olhado, e um alvo que existe vira `-1`.
> - `ini = meio` em vez de `meio + 1`: num trecho de dois itens, o `meio` se repete pra sempre e o laço não termina (o processo trava, sem erro nenhum).
> - `fim = lista.length`: o `meio` pode cair fora do array, e `lista[meio]` vira `undefined`.
>
> Teste sempre cinco casos: alvo na **primeira** posição, na **última**, array de **um** item, array **vazio** e alvo que **não existe**.

> [!info]- Aprofundamento: por que alguns códigos escrevem `ini + Math.floor((fim - ini) / 2)`
> Em Java ou C, `ini + fim` pode estourar o limite de inteiros de 32 bits quando os índices são enormes. A forma `ini + (fim - ini) / 2` dá o mesmo meio sem estourar. No JavaScript os números aguentam muito mais que qualquer array, então tanto faz, mas é bom reconhecer a forma quando aparecer.

## A pré-condição: dados ordenados

A busca binária **exige** dados ordenados. Num array fora de ordem ela não dá erro: devolve uma resposta errada, em silêncio, e isso é pior que um erro.

```ts
buscaBinaria([16, 2, 91, 8, 23], 23); // -1, mesmo com o 23 lá dentro
```

Se os dados não estão em ordem, você tem duas saídas: ordenar antes (O(n log n), compensa se for buscar muitas vezes) ou usar busca linear ou um `Set` (O(1) em média pra "existe?").

> [!warning] Erro comum
> Ordenar números com `sort()` sem argumento. `[10, 9, 1].sort()` dá `[1, 10, 9]`, porque o `sort` padrão compara como **texto**. A busca binária em cima disso erra em silêncio. Pra números, sempre `sort((a, b) => a - b)`. A nota de [[Ordenações Simples (Bubble, Selection, Insertion)|ordenações]] explica o porquê.

## Achar a fronteira: onde começa

Muitas vezes você não quer "achar o 20", e sim "**o primeiro índice em que o valor é maior ou igual a 20**". Isso responde onde inserir mantendo a ordem, qual a primeira ocorrência de um valor repetido e a partir de onde estão os logs das 14h. Esse ponto se chama *lower bound*.

A mudança é pequena: quando o meio serve, você **guarda** como candidato e continua procurando à esquerda, porque pode haver um anterior que também serve.

```ts
// primeiro índice com lista[i] >= x (ou lista.length, se nenhum serve)
function primeiroMaiorOuIgual(lista: number[], x: number): number {
  let ini = 0;
  let fim = lista.length - 1;
  let resposta = lista.length;           // ninguém serve: a posição é o fim
  while (ini <= fim) {
    const meio = Math.floor((ini + fim) / 2);
    if (lista[meio]! >= x) {
      resposta = meio;                   // serve: guarda...
      fim = meio - 1;                    // ...e tenta mais à esquerda
    } else {
      ini = meio + 1;
    }
  }
  return resposta;
}

primeiroMaiorOuIgual([10, 20, 20, 20, 30], 20); // 1: a PRIMEIRA ocorrência
primeiroMaiorOuIgual([10, 20, 30], 25);         // 2: o 25 entraria antes do 30
primeiroMaiorOuIgual([10, 20, 30], 99);         // 3: entraria no fim
```

O exemplo mostrou as três respostas úteis: a primeira ocorrência de um repetido, a posição de inserção e o "depois de todos" (`lista.length`).

## Busca binária na resposta

Esta é a ideia mais poderosa, e a mais escondida. Às vezes não há array nenhum, mas há uma pergunta de **sim ou não que muda uma vez só**.

Exemplo: "qual a menor capacidade de caminhão pra entregar estes pacotes, na ordem, em até 5 dias?". Com capacidade pequena, não dá; a partir de algum valor, sempre dá. Então você faz busca binária **nos valores de capacidade**, testando cada meio:

```ts
// Com esta capacidade, os pacotes (na ordem) cabem em até `dias` dias?
function cabe(pesos: number[], dias: number, capacidade: number): boolean {
  let diasUsados = 1;
  let carga = 0;
  for (const p of pesos) {
    if (carga + p > capacidade) { diasUsados++; carga = 0; } // não cabe hoje: amanhã
    carga += p;
  }
  return diasUsados <= dias;
}

function menorCapacidade(pesos: number[], dias: number): number {
  let ini = Math.max(...pesos);                   // menos que o maior pacote nunca dá
  let fim = pesos.reduce((a, b) => a + b, 0);     // tudo num dia só sempre dá
  let resposta = fim;
  while (ini <= fim) {
    const meio = Math.floor((ini + fim) / 2);
    if (cabe(pesos, dias, meio)) { resposta = meio; fim = meio - 1; } // dá: tenta menor
    else ini = meio + 1;                                              // não dá: precisa de mais
  }
  return resposta;
}

menorCapacidade([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5); // 15
```

É o mesmo esqueleto da fronteira, só que o "array" são os números de `ini` a `fim` e o teste é a função `cabe`. Quando um problema pede "o **menor** valor tal que..." e testar um valor é fácil, pense nisto.

O `git bisect` usa a mesma ideia no histórico do Git: "neste commit o bug existe?" muda de não pra sim uma vez só. Você marca um commit bom e um ruim, e o Git faz você testar o do meio até achar o culpado:

```bash
git bisect start
git bisect bad              # o commit atual tem o bug
git bisect good v1.2.0      # nesta versão funcionava
# o Git faz checkout do commit do meio; teste e responda:
git bisect good             # ou: git bisect bad
# ...repita até ele mostrar "<hash> is the first bad commit"
git bisect reset            # volta pra onde você estava
```

Com 1.000 commits entre o bom e o ruim, são uns 10 testes.

## Resumo

- Busca binária só funciona em dados ordenados: olha o meio, descarta a metade errada, e é O(log n) (um milhão de itens, 20 passos).
- Regra do intervalo fechado: `fim = length - 1`, `while (ini <= fim)`, `ini = meio + 1`, `fim = meio - 1`.
- Teste os cinco casos: primeiro, último, um item, vazio, inexistente.
- Fronteira (*lower bound*): quando o meio serve, guarde e continue à esquerda.
- "Menor valor tal que..." com teste fácil é busca binária na resposta; `git bisect` é a mesma ideia nos commits.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (40 min).** O serviço do seu time grava logs em ordem de horário (`ts`, em milissegundos), e o suporte sempre pede "tudo a partir das 14h". No [[Estruturas de Dados do Zero]], crie `exercicios/busca-binaria.ts` com duas funções: `buscaBinaria(lista, alvo)`, escrita **sem olhar a nota**, só lembrando da regra do intervalo, e `aPartirDe(logs, desde)`, que devolve todos os logs com `ts >= desde`. Escreva os testes em `testes/busca-binaria.test.ts` com `node:test` e rode com `npx tsx --test "testes/**/*.test.ts"`.

> [!todo] Pronto quando
> - os testes cobrem os cinco casos de borda da `buscaBinaria` e todos passam;
> - com horários repetidos (`10, 20, 20, 30`), `aPartirDe(logs, 20)` devolve os três últimos, começando pelo **primeiro** 20;
> - `aPartirDe` com um horário depois de todos devolve `[]`, e com um antes de todos devolve a lista inteira.

> [!tip]- Dica
> `aPartirDe` é o `primeiroMaiorOuIgual` comparando `logs[meio].ts` em vez do número, seguido de um `slice` a partir da posição achada. Se ninguém servir, a posição é `logs.length`, e o `slice` dá vazio sozinho.

> [!success]- Solução
> ```ts
> // exercicios/busca-binaria.ts
> export function buscaBinaria(lista: number[], alvo: number): number {
>   let ini = 0;
>   let fim = lista.length - 1;
>   while (ini <= fim) {
>     const meio = Math.floor((ini + fim) / 2);
>     const valor = lista[meio]!;
>     if (valor === alvo) return meio;
>     if (valor < alvo) ini = meio + 1;
>     else fim = meio - 1;
>   }
>   return -1;
> }
>
> export interface Log { ts: number; msg: string }
>
> // Todos os logs com ts >= desde. Pré-condição: logs em ordem de ts.
> export function aPartirDe(logs: Log[], desde: number): Log[] {
>   let ini = 0;
>   let fim = logs.length - 1;
>   let primeiro = logs.length;                // ninguém serve: slice vazio
>   while (ini <= fim) {
>     const meio = Math.floor((ini + fim) / 2);
>     if (logs[meio]!.ts >= desde) { primeiro = meio; fim = meio - 1; }
>     else ini = meio + 1;
>   }
>   return logs.slice(primeiro);
> }
> ```
> ```ts
> // testes/busca-binaria.test.ts
> import { test } from "node:test";
> import assert from "node:assert/strict";
> import { buscaBinaria, aPartirDe } from "../exercicios/busca-binaria.js";
>
> test("buscaBinaria nos casos de borda", () => {
>   const lista = [2, 5, 8, 12, 16];
>   assert.equal(buscaBinaria(lista, 2), 0);   // primeiro
>   assert.equal(buscaBinaria(lista, 16), 4);  // último
>   assert.equal(buscaBinaria([7], 7), 0);     // um item só
>   assert.equal(buscaBinaria([], 7), -1);     // vazio
>   assert.equal(buscaBinaria(lista, 9), -1);  // não existe
> });
>
> test("aPartirDe com horário repetido e fora da faixa", () => {
>   const logs = [{ ts: 10, msg: "a" }, { ts: 20, msg: "b" }, { ts: 20, msg: "c" }, { ts: 30, msg: "d" }];
>   assert.deepEqual(aPartirDe(logs, 20).map((l) => l.msg), ["b", "c", "d"]);
>   assert.equal(aPartirDe(logs, 0).length, 4);
>   assert.deepEqual(aPartirDe(logs, 99), []);
> });
> ```
> Funciona porque o candidato só é guardado quando serve, e a busca continua à esquerda até o trecho esvaziar. O erro mais comum é usar a `buscaBinaria` comum pra achar o 20: ela devolve **um** 20 qualquer, não necessariamente o primeiro. Com `10, 20, 20, 20, 20, 30`, ela para no índice 2 e o log do índice 1 fica de fora.

Depois, leve pro caderno de exercícios do projeto três problemas do LeetCode: *Binary Search* (o básico), *Search Insert Position* (a fronteira) e *Koko Eating Bananas* (busca na resposta). No Koko, antes de codar, escreva em uma frase qual é a pergunta de sim ou não e por que ela muda uma vez só.

## Me teste

> [!question]- Por que a busca binária é O(log n)?
> Porque cada comparação descarta metade dos candidatos. O número de passos é quantas vezes dá pra dividir n por 2 até sobrar 1, que é log₂ n.

> [!question]- O que acontece se você rodar busca binária num array desordenado?
> Ela não dá erro: devolve uma resposta errada (geralmente `-1` pra algo que existe), porque a decisão de ir pra esquerda ou pra direita deixa de fazer sentido.

> [!question]- Por que `ini = meio + 1`, e não `ini = meio`?
> Porque o meio já foi comparado e não é o alvo. Com `ini = meio`, num trecho de dois itens o meio pode se repetir pra sempre, e o laço não termina.

> [!question]- Como achar a primeira ocorrência de um valor repetido?
> Com a busca da fronteira: quando `lista[meio] >= x`, guarde o `meio` como resposta e continue procurando à esquerda (`fim = meio - 1`). No fim, a resposta guardada é o primeiro índice que serve.

> [!question]+ Com `fim = lista.length - 1`, qual condição do `while` está certa?
> - a) `while (ini < fim)`
> - b) `while (ini <= fim)`
> - c) `while (lista[meio] !== alvo)`
> - d) `while (fim - ini > 1)`
>
> > [!check]- Resposta
> > **b)** Com o `fim` incluído, um trecho de um item tem `ini === fim` e ainda precisa ser olhado. A a) é o erro mais comum: ignora esse último candidato, e um alvo que existe vira `-1`. A c) nunca termina quando o alvo não existe.

> [!question]+ "Qual a menor velocidade pra terminar a tarefa em até H horas?", e testar uma velocidade é fácil. Qual técnica usar?
> - a) Busca linear em todas as velocidades, sempre
> - b) Ordenar as velocidades e usar `indexOf`
> - c) Busca binária nos valores possíveis da velocidade, testando cada meio
> - d) Não dá pra usar busca binária, porque não há array
>
> > [!check]- Resposta
> > **c)** A pergunta "dá com esta velocidade?" muda de não pra sim uma vez só, então dá pra fazer busca binária nos valores da resposta. A d) é a confusão mais comum: a busca binária não precisa de array, precisa de uma ordem em que o "sim" começa num ponto.

## Consulta rápida

| Quero | Padrão |
|---|---|
| Achar o índice de um valor | `while (ini <= fim)`; igual: devolve; menor: `ini = meio + 1`; maior: `fim = meio - 1` |
| Primeiro índice com valor ≥ x | serve: `resposta = meio; fim = meio - 1`; não serve: `ini = meio + 1` |
| Menor valor que passa num teste | o mesmo da linha acima, com `ini` e `fim` sendo a faixa de respostas |
| Achar o commit que quebrou | `git bisect start`, `bad`, `good <ref>`, responder até o fim, `reset` |

- [Git: git-bisect](https://git-scm.com/docs/git-bisect): a documentação oficial, incluindo o `git bisect run`, que roda um script de teste em cada passo sozinho.

## Conexões

**Antes:** [[Busca Linear]], [[Big O]] · **Depois:** [[Ordenações Simples (Bubble, Selection, Insertion)]] · **Relacionados:** [[Árvore Binária de Busca (BST)]], [[Divide and Conquer]], [[Two Pointers]]
