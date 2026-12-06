---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Filas]]"
proximo: "[[Hash Table]]"
relacionados:
  - "[[Pilhas]]"
  - "[[Listas Ligadas]]"
  - "[[Sliding Window]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Deque

> [!abstract] Por que isso importa
> O seu editor guarda os últimos 50 arquivos abertos: o novo entra na frente e, passando do limite, o mais antigo sai pelo fundo. Isso não é pilha nem fila, é um **deque**. Ele aparece pouco no dia a dia, mas é a ferramenta exata pra "os últimos N" e pro problema de máximo em janela deslizante, que cai em entrevista.

**Ao final, você consegue:**
- explicar por que um array com `unshift` e `shift` não serve como deque;
- escrever um buffer circular que insere e remove nas duas pontas em O(1);
- reconhecer os problemas que pedem deque: "os últimos N" e máximo de janela.

## Entrar e sair pelas duas pontas

**Deque** (pronuncia-se "dék", de *double-ended queue*) é uma fila de duas pontas: dá pra inserir e remover tanto na frente quanto no fim. Ele generaliza as duas notas anteriores. Usando só o fim, é uma [[Pilhas|pilha]]. Entrando pelo fim e saindo pela frente, é uma [[Filas|fila]].

```text
  inserirNaFrente               inserirNoFim
        ↓                            ↓
      [ A ][ B ][ C ][ D ][ E ]
        ↑                            ↑
  removerDaFrente               removerDoFim
```

O JavaScript não tem deque pronto. O array até tem as quatro operações (`unshift`, `push`, `shift`, `pop`), mas `unshift` e `shift` são O(n), porque movem todos os outros itens ([[Arrays]]). Pra ter as quatro em O(1), há dois caminhos: uma [[Listas Ligadas|lista duplamente ligada]] ou um **buffer circular**, o mais usado.

## O buffer circular

Imagine um array de tamanho fixo com as pontas **coladas**, como um relógio: depois da posição 7 vem a 0 de novo. Você guarda onde está a frente e quantos itens há. Inserir na frente é recuar a frente uma casa (dando a volta se precisar); inserir no fim é escrever logo depois do último.

```ts
class Deque<T> {
  private buf: (T | undefined)[] = new Array(8);
  private frente = 0;
  tamanho = 0;

  // a posição i contada a partir da frente, dando a volta no array
  private indice(i: number): number {
    return (this.frente + i) % this.buf.length;
  }

  inserirNaFrente(x: T): void {
    if (this.tamanho === this.buf.length) this.crescer();
    this.frente = (this.frente - 1 + this.buf.length) % this.buf.length;
    this.buf[this.frente] = x;
    this.tamanho++;
  }

  removerDoFim(): T | undefined {
    if (this.tamanho === 0) return undefined;
    const i = this.indice(this.tamanho - 1);
    const x = this.buf[i];
    this.buf[i] = undefined; // solta a referência
    this.tamanho--;
    return x;
  }

  // inserirNoFim, removerDaFrente e crescer ficam pro desafio
}
```

O segredo é o `%` (resto da divisão). Com 8 posições, `(7 + 1) % 8` dá 0: passou do fim, voltou pro começo. Quando enche, `crescer` copia tudo pra um array com o dobro do tamanho, "desenrolando" o círculo a partir da frente. É raro, então o custo médio continua O(1).

> [!warning] Erro comum
> Escrever `(this.frente - 1) % n` pra recuar. Em JavaScript, `-1 % 8` dá `-1`, não `7`, e `buf[-1]` vira uma propriedade solta, fora do array: o item some sem erro nenhum. Somar `n` antes do `%`, como em `(frente - 1 + n) % n`, garante um índice entre 0 e n-1.

## Onde o deque brilha

**Os últimos N.** O histórico de arquivos: insere na frente e, se passou do limite, remove do fim. O mesmo serve pra "as últimas 100 linhas de log" ou "os últimos 10 comandos".

**O máximo de cada janela.** Dado um array de temperaturas, qual a máxima de cada janela de 3 dias seguidos? Olhar os 3 de cada janela custa O(n × k). Com deque, você guarda os **índices** dos candidatos a máximo, em ordem decrescente de valor. Cada dia novo expulsa pelo fim os mais frios que ele (eles nunca mais vão ser o máximo), e o da frente sai quando a janela passa dele. Cada índice entra e sai uma vez, então o total é O(n). Volte a essa ideia quando estudar [[Sliding Window]]: é o problema *Sliding Window Maximum* do LeetCode.

## Resumo

- Deque é uma fila de duas pontas; pilha e fila são casos particulares dele.
- Array com `unshift`/`shift` não serve: mexer na frente é O(n).
- O buffer circular faz as quatro operações em O(1), com `%` pra dar a volta e `(i - 1 + n) % n` pra não ficar negativo.
- Use pra "os últimos N" e pra máximo ou mínimo de janela deslizante.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/deque/`.

**Desafio (25 min).** Em `praticas/deque/deque.ts`, copie o `Deque` da nota, troque a capacidade inicial pra 4 e complete `inserirNoFim`, `removerDaFrente`, `crescer` e um `*[Symbol.iterator]` que percorre da frente pro fim. Teste a volta no círculo: insira no fim 1, 2 e 3, remova da frente duas vezes, insira no fim 4, 5, 6 e 7 (o quarto obriga a crescer no meio da volta) e imprima `[...deque]`. Rode com `npx tsx deque.ts`.

> [!todo] Pronto quando
> - o teste imprime `[3, 4, 5, 6, 7]`;
> - `removerDaFrente()` e `removerDoFim()` num deque vazio devolvem `undefined`.

> [!tip]- Dica
> No `crescer`, não copie `buf[0]`, `buf[1]`... na ordem do array: copie `buf[this.indice(0)]`, `buf[this.indice(1)]`... e depois zere a `frente`.

> [!success]- Solução
> ```ts
> // métodos novos dentro da classe Deque<T>
> inserirNoFim(x: T): void {
>   if (this.tamanho === this.buf.length) this.crescer();
>   this.buf[this.indice(this.tamanho)] = x; // a casa logo depois do último
>   this.tamanho++;
> }
>
> removerDaFrente(): T | undefined {
>   if (this.tamanho === 0) return undefined;
>   const x = this.buf[this.frente];
>   this.buf[this.frente] = undefined;
>   this.frente = (this.frente + 1) % this.buf.length; // anda a frente, dando a volta
>   this.tamanho--;
>   return x;
> }
>
> private crescer(): void {
>   const novo = new Array<T | undefined>(this.buf.length * 2);
>   for (let i = 0; i < this.tamanho; i++) novo[i] = this.buf[this.indice(i)]; // desenrola
>   this.buf = novo;
>   this.frente = 0;
> }
>
> *[Symbol.iterator](): Generator<T> {
>   for (let i = 0; i < this.tamanho; i++) yield this.buf[this.indice(i)] as T;
> }
> ```
> ```ts
> // fora da classe: o teste da volta
> const d = new Deque<number>();
> d.inserirNoFim(1); d.inserirNoFim(2); d.inserirNoFim(3);
> d.removerDaFrente(); d.removerDaFrente();
> for (const x of [4, 5, 6, 7]) d.inserirNoFim(x);
> console.log([...d]); // [3, 4, 5, 6, 7]
> ```
> O erro mais comum é o `crescer` copiar o array na ordem física (`novo[i] = this.buf[i]`): depois de dar a volta, a ordem sai embaralhada, e o teste mostra `[5, 6, 3, 4, 7]`.

## Me teste

> [!question]- Como um deque pode se comportar como pilha e como fila?
> Usando só uma ponta (inserir e remover no fim), é pilha. Inserindo no fim e removendo da frente, é fila.

> [!question]- O que é um buffer circular?
> Um array em que, depois da última posição, se volta pra primeira (índice calculado com `%`). Guardando a frente e o tamanho, inserir e remover nas duas pontas é O(1).

> [!question]- Por que `(frente - 1 + n) % n` e não só `(frente - 1) % n`?
> Porque em JavaScript o `%` de número negativo dá negativo (`-1 % 8` é `-1`). Somar `n` antes garante um índice válido entre 0 e n-1.

> [!question]+ Por que não basta usar um array do JavaScript com `unshift` e `shift` como deque?
> - a) Porque essas operações não existem em arrays
> - b) Porque arrays não aceitam inserir no começo
> - c) Pode usar sem problema, elas são O(1)
> - d) Porque elas deslocam todos os outros elementos e custam O(n)
>
> > [!check]- Resposta
> > **d)** Elas existem e funcionam, mas mexer no começo de um array move todos os outros itens. Com muitos itens e muitas operações, fica lento. A c) é a confusão comum: só `push` e `pop` são O(1). O buffer circular só muda um índice.

## Conexões

**Antes:** [[Filas]] · **Depois:** [[Hash Table]] · **Relacionados:** [[Pilhas]], [[Listas Ligadas]], [[Sliding Window]]
