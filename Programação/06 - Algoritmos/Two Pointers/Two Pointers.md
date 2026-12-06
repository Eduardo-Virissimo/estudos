---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Arrays]]"
  - "[[Sliding Window]]"
proximo: "[[Manipulação de Bits]]"
relacionados:
  - "[[Hash Table]]"
  - "[[Listas Ligadas]]"
  - "[[Merge Sort]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Two Pointers

> [!abstract] Por que isso importa
> Na entrevista, o enunciado diz "o array está ordenado" e o entrevistador espera que você aproveite isso. Dois ponteiros é o padrão que transforma O(n²) em O(n) sem gastar memória, e aparece em problemas de par com soma, palíndromo, remover repetidos e ciclo em lista ligada. No trabalho, a mesma ideia compara duas listas ordenadas, como pedidos do gateway de pagamento contra pedidos do banco, sem carregar tudo num `Set`.

**Ao final, você consegue:**
- achar um par com soma alvo num array ordenado em O(n), andando das pontas pro meio;
- filtrar ou comparar listas ordenadas no lugar, com um ponteiro de leitura e um de escrita;
- detectar um ciclo numa lista ligada com um ponteiro rápido e um lento.

## Das pontas pro meio

Uma loja tem os preços numa lista **ordenada**, e um cliente quer gastar um vale de exatamente R$ 100 em **dois** produtos. Testar todos os pares é O(n²). Mas a ordem dá uma ideia melhor.

Ponha um dedo no mais barato e outro no mais caro, e some. Passou de 100? O caro é caro demais pra qualquer par, porque nem com o mais barato coube: mova o dedo da direita. Ficou abaixo? O barato é barato demais, porque nem com o mais caro chegou: mova o da esquerda. Deu 100, achou.

```ts
function parComSoma(precos: number[], alvo: number): [number, number] | null {
  let esq = 0;
  let dir = precos.length - 1;
  while (esq < dir) {                 // < e não <=: um produto não faz par consigo mesmo
    const soma = precos[esq] + precos[dir];
    if (soma === alvo) return [esq, dir];
    if (soma > alvo) dir--;           // grande demais: troca o caro por um mais barato
    else esq++;                       // pequena demais: troca o barato por um mais caro
  }
  return null;
}
```

Isso é **dois ponteiros** (*two pointers*): dois índices andando de um jeito coordenado, em que **cada passo descarta possibilidades sem testá-las**. Quando a soma passou, o `dir` não forma par com ninguém que sobrou, então sai da disputa. Um elemento descartado por passo dá no máximo n passos: **O(n)**, com O(1) de memória.

O mesmo formato verifica **palíndromo** (compara primeira com última, segunda com penúltima) e **inverte um array no lugar** (troca as pontas e aproxima).

> [!warning] Erro comum
> Usar em array **desordenado**. Em `[5, 1, 9, 7, 2]` com alvo 12, o algoritmo não acha o par 5 + 7, porque "a soma passou, descarto o da direita" só é verdade se todos os da esquerda forem menores. Sem ordem, ordene antes (O(n log n)) ou use um `Map` de "valor que falta" ([[Hash Table]]), que é O(n) sem ordenar, mas gasta O(n) de memória.

## Os dois na mesma direção

Aqui os dois ponteiros andam pra frente em ritmos diferentes: um **lê** todos os elementos e o outro marca **onde escrever** os que interessam. O clássico é remover repetidos de um array ordenado **no próprio array**:

```ts
function removerRepetidos(a: number[]): number {
  if (a.length === 0) return 0;
  let escrita = 1;                         // a[0] sempre fica
  for (let leitura = 1; leitura < a.length; leitura++) {
    if (a[leitura] !== a[escrita - 1]) {   // é novo: guarda na posição de escrita
      a[escrita] = a[leitura];
      escrita++;
    }
  }
  return escrita;                          // os primeiros `escrita` itens são os únicos
}

const nums = [1, 1, 2, 3, 3, 3, 4];
removerRepetidos(nums); // 4; nums agora começa com [1, 2, 3, 4, ...]
```

É um `filter` sem memória extra: O(n) de tempo, O(1) de espaço. No dia a dia de JavaScript você usaria o `filter`, mas "faça no lugar" é pedido frequente em entrevista.

A variação com **duas listas ordenadas** usa um ponteiro em cada uma e avança sempre o que aponta pro menor valor. É assim que o `intercalar` do [[Merge Sort]] junta as duas metades, e é assim que você acha o que está numa lista e não na outra sem montar um `Set`: se os valores são iguais, avance os dois; se não, avance o menor, que já sabe que não tem par.

## Um rápido e um lento

Numa [[Listas Ligadas|lista ligada]], como saber se ela tem um **ciclo** (um nó aponta de volta pra um anterior, e percorrer nunca termina)? Guardar os nós visitados num `Set` funciona, mas gasta memória.

O truque de Floyd, a "tartaruga e a lebre": os dois saem da cabeça, a tartaruga anda **um** nó por vez e a lebre anda **dois**. Sem ciclo, a lebre chega no fim. Com ciclo, os dois entram nele e a lebre, mais rápida, **alcança a tartaruga** por trás, como numa pista de corrida.

```ts
type No<T> = { valor: T; proximo: No<T> | null };

function temCiclo<T>(cabeca: No<T> | null): boolean {
  let lenta = cabeca;
  let rapida = cabeca;
  while (rapida !== null && rapida.proximo !== null) {
    lenta = lenta!.proximo;              // se a rápida existe, a lenta (atrás dela) também
    rapida = rapida.proximo.proximo;
    if (lenta === rapida) return true;   // a lebre alcançou: há ciclo
  }
  return false;                          // a lebre chegou no fim
}
```

O(n) de tempo e O(1) de memória. O mesmo par acha o **meio** de uma lista numa passada só: quando a lebre chega no fim, a tartaruga está no meio.

> [!warning] Erro comum
> Conferir só `rapida !== null` no `while`. Se a lista tem número ímpar de nós, a lebre para no último, onde `rapida.proximo` é `null`, e `rapida.proximo.proximo` quebra com `TypeError: Cannot read properties of null (reading 'proximo')`. Confira os dois, nessa ordem.

## Resumo

- Dois ponteiros: dois índices coordenados em que cada passo descarta possibilidades sem testá-las.
- Das pontas pro meio exige dados **ordenados**: soma grande, anda a direita; pequena, anda a esquerda.
- Mesma direção: um lê tudo e o outro marca onde escrever; com duas listas ordenadas, avance o menor.
- Rápido e lento (Floyd): detecta ciclo e acha o meio de lista ligada.
- Quase sempre transforma O(n²) em O(n), sem memória extra.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/dois-ponteiros/`.

**Desafio (30 min).** Toda noite, o financeiro compara os pedidos **pagos no gateway** com os pedidos **registrados no banco**. Pedido pago e não registrado é cliente que pagou e não vai receber. As duas listas de IDs chegam ordenadas e podem ter milhões de itens. Em `praticas/dois-ponteiros/conciliar.ts`, escreva `soNoGateway(gateway: number[], banco: number[]): number[]`, que devolve os IDs que estão no gateway e não estão no banco, em O(n + m) e **sem** `Set` ou `Map`.

```ts
const gateway = [101, 102, 105, 107, 110];
const banco   = [100, 101, 105, 108, 110];
```

> [!todo] Pronto quando
> - com as listas acima, o resultado é `[102, 107]`;
> - com o banco vazio, o resultado é a lista inteira do gateway;
> - cada lista é percorrida uma vez só (nenhum laço dentro de laço, nenhum `includes`).

> [!tip]- Dica
> Um ponteiro `i` no gateway e um `j` no banco. Compare `gateway[i]` com `banco[j]`: iguais, avance os dois; o do gateway é menor, ele não tem par (guarde e avance `i`); o do banco é menor, avance `j`. Cuidado com o banco acabando antes do gateway.

> [!success]- Solução
> ```ts
> // conciliar.ts — rode com: npx tsx conciliar.ts
> function soNoGateway(gateway: number[], banco: number[]): number[] {
>   const faltando: number[] = [];
>   let i = 0; // ponteiro no gateway
>   let j = 0; // ponteiro no banco
>   while (i < gateway.length) {
>     if (j >= banco.length || gateway[i] < banco[j]) {
>       faltando.push(gateway[i]); // o banco já passou desse ID (ou acabou): não tem par
>       i++;
>     } else if (gateway[i] > banco[j]) {
>       j++;                       // esse do banco não interessa: avança o menor
>     } else {
>       i++;                       // iguais: o pedido está nos dois
>       j++;
>     }
>   }
>   return faltando;
> }
>
> console.log(soNoGateway([101, 102, 105, 107, 110], [100, 101, 105, 108, 110])); // [ 102, 107 ]
> console.log(soNoGateway([1, 2, 3], []));                                         // [ 1, 2, 3 ]
> ```
> Funciona porque, com as duas listas ordenadas, o menor dos dois valores nunca vai encontrar par mais à frente na outra lista. O erro mais comum é `gateway.filter((id) => !banco.includes(id))`: dá o resultado certo, mas é O(n × m) e não termina com milhões de pedidos.

No [[Estruturas de Dados do Zero]], traga pro caderno *Two Sum II*, *Remove Duplicates from Sorted Array* e *Linked List Cycle*, do LeetCode, um de cada forma. No comentário do Two Sum II, compare com a solução de `Map` do Two Sum original: qual gasta menos memória e qual exige o quê.

## Me teste

> [!question]- Por que, no par com soma alvo, é seguro mover o ponteiro da direita quando a soma passou do alvo?
> Porque a lista está ordenada: o elemento da direita, somado ao menor elemento ainda disponível, já passa do alvo. Ele não forma par com ninguém que sobrou e pode ser descartado.

> [!question]- Como remover repetidos de um array ordenado sem criar outro array?
> Com um ponteiro de leitura que percorre tudo e um de escrita que só avança quando acha um valor diferente do último escrito, copiando-o pra posição de escrita.

> [!question]- Como a tartaruga e a lebre detectam ciclo numa lista ligada?
> Um ponteiro anda um nó por vez e o outro anda dois. Se há ciclo, o rápido alcança o lento dentro dele; se não há, o rápido chega ao fim.

> [!question]+ Two Sum com `Map` ou com dois ponteiros: qual é a troca?
> - a) Dois ponteiros usam O(1) de memória mas exigem o array ordenado; o `Map` não exige ordem mas usa O(n) de memória
> - b) O `Map` é O(n²) e os dois ponteiros são O(n)
> - c) Os dois ponteiros funcionam em qualquer array; o `Map` só em ordenado
> - d) Não há troca: os dois ponteiros são sempre melhores
>
> > [!check]- Resposta
> > **a)** Os dois são O(n) de tempo. Dois ponteiros dependem da ordem pra descartar elementos e não guardam nada; o `Map` guarda os valores vistos e não precisa de ordem. A c) inverte a exigência: quem precisa de ordem são os dois ponteiros.

> [!question]+ Você usou dois ponteiros das pontas pro meio pra achar soma 12 em `[5, 1, 9, 7, 2]`, e não encontrou nada, embora 5 + 7 = 12. Por quê?
> - a) Dois ponteiros só funcionam com números positivos
> - b) A condição deveria ser `esq <= dir`
> - c) Os ponteiros deveriam começar no meio
> - d) O array não está ordenado, e a técnica depende da ordem pra descartar elementos
>
> > [!check]- Resposta
> > **d)** "A soma passou, então descarto o da direita" só vale se todos os da esquerda forem menores. Sem ordem, a técnica descarta elementos que formariam o par. A b) faria um elemento formar par consigo mesmo.

## Consulta rápida

| Sinal no enunciado | Forma | Esqueleto |
|---|---|---|
| Array **ordenado**, par com uma soma; palíndromo | pontas pro meio | `while (esq < dir) { ... esq++ ou dir-- }` |
| "No lugar", remover ou filtrar | mesma direção | `if (vale) a[escrita++] = a[leitura]` |
| Duas listas ordenadas | um ponteiro em cada | avance o que aponta pro menor |
| Lista ligada: ciclo, meio | rápido e lento | `lenta = lenta.proximo; rapida = rapida.proximo.proximo` |

## Conexões

**Antes:** [[Arrays]], [[Sliding Window]] · **Depois:** [[Manipulação de Bits]] · **Relacionados:** [[Hash Table]], [[Listas Ligadas]], [[Merge Sort]] · **Projeto:** [[Estruturas de Dados do Zero]]
