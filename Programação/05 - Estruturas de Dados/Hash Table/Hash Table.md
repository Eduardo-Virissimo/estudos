---
tipo: nota
importancia: alta
tempo: 1h20
revisao: 15 min
pre-requisitos:
  - "[[Arrays]]"
  - "[[Map e Set no JavaScript]]"
proximo: "[[Set]]"
relacionados:
  - "[[Big O]]"
  - "[[Complexidade Amortizada]]"
  - "[[Trade-offs Tempo x Espaço]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Hash Table

> [!abstract] Por que isso importa
> O `Map`, o `Set` e os objetos do JavaScript, os índices de banco de dados e os caches são todos hash tables por baixo. Em entrevista, quando a solução óbvia tem dois laços aninhados, a resposta esperada quase sempre é "guarde o que já viu num `Map`", e o entrevistador vai perguntar por que aquilo é O(1). Entender a estrutura é o que transforma essa resposta decorada numa explicação.

**Ao final, você consegue:**
- explicar como uma função de hash leva uma chave direto à posição certa, e por que isso é O(1) em média;
- dizer o que é colisão, como o encadeamento resolve e quando o pior caso vira O(n);
- reescrever uma solução O(n²) como O(n) usando um `Map` ("já vi isso?").

## Da chave à posição, sem procurar

Você entrega a mochila no guarda-volumes de um show. Agora imagine que não existe ficha, mas existe uma **regra** que transforma o seu nome num número de armário: qualquer funcionário calcula "Marina → 214" e vai direto lá, tanto pra guardar quanto pra buscar. Essa regra é uma **função de hash**, e a estrutura que guarda as coisas nos armários calculados por ela é a **hash table** (tabela de dispersão).

Por baixo, a hash table é um array comum de **baldes** (os armários). Pra guardar `"marina" → "mochila azul"`, ela calcula `hash("marina")`, um número grande, reduz a uma posição válida com `hash % quantidadeDeBaldes` e guarda o par naquele balde. Pra buscar, faz as mesmas contas e vai direto no balde. Calcular e acessar um array por índice são O(1), então **buscar, inserir e remover custam O(1) em média**.

Uma função de hash simples pra texto, só pra ver a ideia:

```ts
function hash(chave: string): number {
  let h = 0;
  for (const ch of chave) {
    h = (h * 31 + ch.charCodeAt(0)) >>> 0; // >>> 0 mantém um inteiro positivo de 32 bits
  }
  return h;
}

hash("ana"); // sempre o mesmo número pra "ana"
hash("anb"); // outro número
```

Uma boa função de hash tem duas propriedades. É **determinística**: a mesma chave dá sempre o mesmo número, senão você nunca acharia a mochila de novo. E **espalha bem**: chaves parecidas caem em posições diferentes, pra os baldes ficarem ocupados por igual. O `* 31` serve pra isso: sem ele, `"ab"` e `"ba"` dariam a mesma soma e cairiam juntas.

## Quando duas chaves caem no mesmo balde

Existem infinitas chaves possíveis e um número limitado de baldes, então duas chaves diferentes **vão** cair no mesmo balde. Isso é uma **colisão**, e não é bug: faz parte do projeto. A pergunta é só como lidar com ela.

O jeito mais comum é o **encadeamento**: cada balde guarda uma listinha de pares. Na colisão, o par novo entra na lista. Pra buscar, você vai no balde e procura **dentro da lista**, comparando a chave de verdade.

```ts
export class TabelaHash<V> {
  private baldes: [string, V][][] = Array.from({ length: 8 }, () => []);
  tamanho = 0;

  private balde(chave: string): [string, V][] {
    return this.baldes[hash(chave) % this.baldes.length]!;
  }

  set(chave: string, valor: V): void {
    const balde = this.balde(chave);
    const par = balde.find(([k]) => k === chave);
    if (par) {
      par[1] = valor; // chave já existe: só atualiza
      return;
    }
    balde.push([chave, valor]);
    this.tamanho++;
    if (this.tamanho > this.baldes.length * 0.75) this.redimensionar();
  }

  get(chave: string): V | undefined {
    return this.balde(chave).find(([k]) => k === chave)?.[1];
  }

  private redimensionar(): void {
    const antigos = this.baldes.flat();
    this.baldes = Array.from({ length: this.baldes.length * 2 }, () => []);
    for (const [k, v] of antigos) this.balde(k).push([k, v]); // reespalha tudo
  }
}
```

O `get` compara a chave de verdade (`k === chave`), não só o hash. Dois hashes iguais não querem dizer duas chaves iguais.

> [!warning] Erro comum
> No `set`, esquecer de procurar a chave antes de inserir. Aí `set("ana", 1)` seguido de `set("ana", 2)` guarda **dois** pares, o `tamanho` vira 2 e o `get` devolve o valor velho, porque o `find` acha o primeiro. Teste sempre "atualizar uma chave que já existe".

## Fator de carga: por que a tabela cresce

Se você enfiar mil itens em 8 baldes, cada balde vira uma lista de uns 125 itens, e buscar volta a ser lento. Quem controla isso é o **fator de carga**: itens divididos por baldes. Quando passa de um limite (0,75 é o clássico, e é o padrão do `HashMap` do Java), a tabela **dobra o número de baldes e reespalha tudo**. Reespalhar é obrigatório: com mais baldes, `hash % baldes.length` muda pra quase todo mundo.

Reespalhar é O(n), mas fica cada vez mais raro (a tabela dobra), então o custo médio do `set` continua O(1), como no array que cresce ([[Complexidade Amortizada]]).

E o O(1) é **em média**. Se todas as chaves colidirem no mesmo balde, por uma função de hash ruim ou de propósito num ataque, a tabela vira uma lista e cada operação é O(n). As linguagens se protegem com funções de hash boas, e algumas sorteiam uma semente a cada execução pra ninguém prever as colisões.

| Operação | Média | Pior caso |
|---|---|---|
| `set`, `get`, `has`, `delete` | O(1) | O(n) |
| Percorrer tudo | O(n) | O(n) |

## No dia a dia, você usa o Map

No trabalho você não escreve hash table: usa o `Map`, cuja API está em [[Map e Set no JavaScript]]. Mas agora duas coisas sobre ele deixam de ser mágica.

A primeira: **por que objeto como chave de objeto comum quebra**. Num `{}`, toda chave vira texto, e todo objeto vira o mesmo texto:

```js
// JavaScript puro (o TypeScript nem deixa compilar isto, e com razão)
const visitas = {};
const a = { id: 1 };
const b = { id: 2 };
visitas[a] = 1;
visitas[b] = 2;
console.log(visitas); // { "[object Object]": 2 }: os dois viraram a mesma chave
```

O `Map` aceita qualquer valor como chave e, com objetos, usa a **identidade** (o mesmo objeto na memória), então `a` e `b` ficam separados.

A segunda: **o padrão "já vi isso?"**. O problema Two Sum pede os índices de dois números da lista que somam um alvo. Dois laços testam todos os pares: O(n²). Com um `Map` você percorre uma vez e, pra cada número, pergunta se o que falta já passou:

```ts
function twoSum(nums: number[], alvo: number): [number, number] | null {
  const visto = new Map<number, number>(); // valor → índice
  for (let i = 0; i < nums.length; i++) {
    const falta = alvo - nums[i]!;
    if (visto.has(falta)) return [visto.get(falta)!, i]; // o par já passou
    visto.set(nums[i]!, i);
  }
  return null;
}

twoSum([2, 7, 11, 15], 9); // [0, 1]
```

O(n) de tempo, pagando O(n) de memória. Essa troca, memória por velocidade, é o assunto de [[Trade-offs Tempo x Espaço]], e a hash table é o exemplo número um. O mesmo vale pra **contar e agrupar**: contar palavras, agrupar pedidos por cliente, indexar usuários por e-mail. Tudo isso é um `Map` preenchido num laço só.

> [!info]- Aprofundamento: o outro jeito de tratar colisão
> Além do encadeamento existe o **endereçamento aberto**: em vez de uma lista por balde, na colisão você procura o próximo balde livre no próprio array (por exemplo, o seguinte). Ocupa menos memória e é mais amigável ao cache do processador, mas remover fica mais delicado. Muitas implementações reais usam alguma variação dele.

## Resumo

- A função de hash leva a chave direto ao balde: buscar, inserir e remover são O(1) em média.
- Colisões são inevitáveis; no encadeamento, cada balde é uma lista e a busca compara a chave de verdade.
- Passou do fator de carga (~0,75), a tabela dobra e reespalha: O(1) amortizado. O pior caso, com tudo colidindo, é O(n).
- "Já vi isso?" com um `Map` transforma muito O(n²) em O(n), gastando memória.
- Objeto como chave: use `Map`, nunca `{}`.

## Pratique

**Onde fazer:** no repositório próprio `estruturas-do-zero` (projeto [[Estruturas de Dados do Zero]]).

**Desafio (40 min).** No [[Estruturas de Dados do Zero]], coloque a `TabelaHash<V>` e a função `hash` desta nota em `src/hash-table.ts` e complete com `has(chave)`, `delete(chave)` (devolve `true` ou `false` e diminui o `tamanho`) e `estatisticas()`, que devolve o tamanho do maior balde e quantos baldes estão vazios. Num `estatisticas.ts`, insira 10 mil chaves (`"usuario-0"` a `"usuario-9999"`) e imprima as estatísticas. Depois troque a função de hash por uma ruim, que só soma os códigos das letras, e rode de novo.

> [!todo] Pronto quando
> - com a função boa, o maior balde tem poucos itens (algo perto de 5 ou menos);
> - com a função ruim, o maior balde fica muito maior, e você consegue explicar por quê;
> - um teste confirma que `set` numa chave existente não aumenta o `tamanho` e que `delete` de uma chave inexistente devolve `false`.

> [!tip]- Dica
> O `delete` é um `findIndex` no balde seguido de `splice`. Pra trocar a função de hash sem duplicar a classe, passe a função no construtor com um valor padrão: `constructor(private fnHash = hash)`.

> [!success]- Solução
> ```ts
> // dentro da classe TabelaHash<V> (troque as chamadas hash(chave) por this.fnHash(chave))
> constructor(private fnHash: (chave: string) => number = hash) {}
>
> has(chave: string): boolean {
>   return this.balde(chave).some(([k]) => k === chave);
> }
>
> delete(chave: string): boolean {
>   const balde = this.balde(chave);
>   const i = balde.findIndex(([k]) => k === chave);
>   if (i === -1) return false;
>   balde.splice(i, 1); // o balde é curto, então isto é barato
>   this.tamanho--;
>   return true;
> }
>
> estatisticas() {
>   const tamanhos = this.baldes.map((b) => b.length);
>   return {
>     baldes: this.baldes.length,
>     maiorBalde: Math.max(...tamanhos),
>     vazios: tamanhos.filter((t) => t === 0).length,
>   };
> }
> ```
> ```ts
> // estatisticas.ts — rode com: npx tsx estatisticas.ts
> import { TabelaHash } from "./src/hash-table.js";
>
> const somaDasLetras = (chave: string) => [...chave].reduce((s, ch) => s + ch.charCodeAt(0), 0);
>
> for (const [nome, fn] of [["boa", undefined], ["soma das letras", somaDasLetras]] as const) {
>   const t = new TabelaHash<number>(fn);
>   for (let i = 0; i < 10_000; i++) t.set(`usuario-${i}`, i);
>   console.log(nome, t.estatisticas());
> }
> ```
> Somando só as letras, `"usuario-12"` e `"usuario-21"` dão o mesmo número, e as 10 mil chaves se amontoam em menos de cem somas diferentes. Rodando, a função boa deixa o maior balde com 4 itens; a soma das letras, com mais de 600, e quase todos os outros 16 mil baldes vazios. O `* 31` faz a posição de cada letra contar. O erro mais comum no `delete` é esquecer o `tamanho--`, o que faz a tabela redimensionar antes da hora.

## Me teste

> [!question]- Por que buscar numa hash table é O(1) em média?
> Porque a função de hash calcula direto o índice do balde onde a chave está, e acessar um array por índice é O(1). Não é preciso percorrer os outros itens.

> [!question]- O que é uma colisão e como o encadeamento resolve?
> Duas chaves diferentes caindo no mesmo balde. No encadeamento, cada balde guarda uma lista de pares, e a busca percorre essa lista curta comparando a chave real.

> [!question]- O que é o fator de carga e o que acontece quando ele fica alto?
> É itens divididos por baldes. Quando passa do limite (por exemplo 0,75), a tabela dobra o número de baldes e redistribui todos os itens, pra manter as listas curtas.

> [!question]- Como o Two Sum sai de O(n²) pra O(n)?
> Percorrendo a lista uma vez e guardando num `Map` cada valor já visto com o seu índice. Pra cada número, pergunta em O(1) se o complemento (`alvo - num`) já apareceu.

> [!question]+ Qual o custo de `get` numa hash table no pior caso?
> - a) O(n), quando todas as chaves colidem no mesmo balde
> - b) O(1), sempre
> - c) O(log n), porque os baldes são ordenados
> - d) O(n²), por causa do redimensionamento
>
> > [!check]- Resposta
> > **a)** O O(1) é a média com uma boa função de hash. Se tudo colide, o balde vira uma lista com n itens e a busca percorre todos. A b) é a confusão comum de quem decorou o "O(1)"; e o redimensionamento afeta o `set`, não o `get`.

> [!question]+ Você usa objetos `{ id }` como chaves num objeto comum `{}`. O que acontece?
> - a) Cada objeto vira uma chave separada, como no `Map`
> - b) O JavaScript lança um `TypeError`
> - c) Todos viram a chave `"[object Object]"` e se sobrescrevem
> - d) A chave vira o valor do `id`
>
> > [!check]- Resposta
> > **c)** Num objeto comum, toda chave é convertida pra texto, e qualquer objeto vira `"[object Object]"`. A a) descreve o `Map`, que usa a identidade do objeto: é ele que você deve usar nesse caso.

## Consulta rápida

| Conceito | Em uma linha |
|---|---|
| Função de hash | chave → número, sempre o mesmo, bem espalhado |
| Índice do balde | `hash(chave) % baldes.length` |
| Colisão | duas chaves no mesmo balde; normal |
| Encadeamento | cada balde é uma lista de pares |
| Fator de carga | itens / baldes; passou de ~0,75, dobra |
| Custo | O(1) médio, O(n) pior |

- [MDN: Map](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Map): a hash table pronta do JavaScript, com a comparação entre `Map` e objeto comum.

## Conexões

**Antes:** [[Arrays]], [[Map e Set no JavaScript]] · **Depois:** [[Set]] · **Relacionados:** [[Big O]], [[Complexidade Amortizada]], [[Trade-offs Tempo x Espaço]] · **Projeto:** [[Estruturas de Dados do Zero]]
