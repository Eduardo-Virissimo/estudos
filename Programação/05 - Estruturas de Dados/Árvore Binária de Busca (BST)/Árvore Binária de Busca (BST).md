---
tipo: nota
importancia: media
tempo: 1h20
revisao: 15 min
pre-requisitos:
  - "[[Árvore Binária]]"
proximo: "[[Árvores Balanceadas (AVL e Rubro-Negra)]]"
relacionados:
  - "[[Heap (Estrutura de Dados)]]"
  - "[[Árvores Balanceadas (AVL e Rubro-Negra)]]"
  - "[[Busca Binária]]"
  - "[[Set]]"
  - "[[Recursão]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Árvore Binária de Busca (BST)

> [!abstract] Por que isso importa
> "Implemente uma árvore de busca e diga o custo de cada operação" é pergunta clássica de entrevista, e "valide se esta árvore é uma BST" é a pegadinha que vem em seguida. Fora da entrevista, a ideia está por trás dos índices de banco de dados: é o motivo de uma consulta com `WHERE id = 42` não ler a tabela inteira. Entender a BST, e principalmente o jeito como ela fica lenta, te dá vocabulário pra essas conversas.

**Ao final, você consegue:**
- buscar e inserir numa BST descartando metade da árvore a cada passo;
- explicar por que inserir dados já ordenados deixa a BST tão lenta quanto uma lista;
- remover um nó nos três casos, inclusive o que tem dois filhos.

## A regra que organiza tudo

Lembra do jogo de adivinhar o número de 1 a 100? Você chuta 50, ouve "é menor", chuta 25, ouve "é maior". Cada resposta joga fora metade das possibilidades, e em no máximo 7 chutes você acerta. A **árvore binária de busca** guarda os dados de um jeito que faz essa pergunta por você.

Ela é uma [[Árvore Binária]] com uma regra a mais: pra todo nó, **tudo na subárvore da esquerda é menor que ele, e tudo na subárvore da direita é maior**. Não só os filhos diretos: a subárvore inteira. O exemplo que volta na nota:

```text
          50
        /    \
      30      70
     /  \    /  \
   20   40  60   80
```

Buscar o 60: começa no 50; 60 é maior, vai pra direita. Chega no 70; 60 é menor, vai pra esquerda. Achou, em três comparações. Inserir é a mesma descida: você busca até cair num lugar vazio e pendura o nó novo ali.

```ts
class No {
  constructor(
    public valor: number,
    public esquerda: No | null = null,
    public direita: No | null = null,
  ) {}
}

class ArvoreBusca {
  raiz: No | null = null;

  contem(valor: number): boolean {
    let atual = this.raiz;
    while (atual !== null) {
      if (valor === atual.valor) return true;
      atual = valor < atual.valor ? atual.esquerda : atual.direita; // descarta um lado inteiro
    }
    return false; // caiu num null: não existe
  }

  inserir(valor: number): void {
    const novo = new No(valor);
    if (this.raiz === null) { this.raiz = novo; return; }
    let atual = this.raiz;
    while (true) {
      if (valor === atual.valor) return; // já existe: decidimos não duplicar
      if (valor < atual.valor) {
        if (atual.esquerda === null) { atual.esquerda = novo; return; }
        atual = atual.esquerda;
      } else {
        if (atual.direita === null) { atual.direita = novo; return; }
        atual = atual.direita;
      }
    }
  }
}
```

Os dois custam O(h), em que h é a **altura** da árvore (quantos níveis ela tem). Repare também na decisão sobre valores repetidos: aqui eles são ignorados. Mandar sempre pra direita, ou guardar um contador no nó, também serve. O erro é não decidir.

## A travessia em-ordem sai ordenada

A travessia em-ordem (esquerda, o próprio nó, direita), que você viu em [[Árvore Binária]], visita os valores de uma BST **em ordem crescente**, de graça. Primeiro vem tudo que é menor que a raiz, depois a raiz, depois tudo que é maior, e o mesmo vale dentro de cada lado:

```ts
emOrdem(no = this.raiz, saida: number[] = []): number[] {
  if (no === null) return saida;
  this.emOrdem(no.esquerda, saida); // tudo que é menor
  saida.push(no.valor);             // eu
  this.emOrdem(no.direita, saida);  // tudo que é maior
  return saida;
}
// na árvore do exemplo: [20, 30, 40, 50, 60, 70, 80]
```

Outras perguntas de ordem também ficam fáceis. O **menor** valor é o nó mais à esquerda (desça pela esquerda até não dar mais); o **maior**, o mais à direita. É isso que um [[Set]] não faz: ele responde "existe?" em O(1), mas não "qual o menor?".

> [!warning] Erro comum
> Validar uma BST conferindo só cada pai com os filhos diretos. Na árvore abaixo, cada pai está certo com seus filhos, mas o 60 está na subárvore esquerda do 50, e não pode. O teste confiável é fazer a em-ordem e ver se saiu crescente.
> ```text
>        50
>       /
>     30
>       \
>        60    <- maior que 50, mas está à esquerda dele: NÃO é BST
> ```

## O ponto fraco: dados que chegam em ordem

Insira 10, 20, 30, 40 e 50 numa BST vazia, nessa ordem. O 10 vira raiz. O 20 é maior, vai pra direita. O 30 é maior que os dois, vai pra direita do 20. E assim por diante:

```text
10
  \
   20
     \
      30
        \
         40
           \
            50
```

Isso não é mais uma árvore: é uma [[Listas Ligadas|lista ligada]] deitada. Buscar o 50 passa por todos, e o O(log n) prometido virou **O(n)**. E dados chegando já ordenados são comuns: ids crescentes, datas, nomes em ordem alfabética.

Se esquecer tudo desta nota, lembre disto: **a BST simples só é rápida se ficar baixa, e ela não garante isso**. As árvores que resolvem o problema se reorganizam sozinhas a cada inserção, e são o assunto de [[Árvores Balanceadas (AVL e Rubro-Negra)]]. Os índices dos bancos de dados usam uma prima delas, a B-tree.

| Operação | Equilibrada | Degenerada (pior caso) |
|---|---|---|
| Buscar, inserir, remover | O(log n) | O(n) |
| Menor / maior | O(log n) | O(n) |
| Listar em ordem | O(n) | O(n) |

## Remover, o caso que dá trabalho

Buscar e inserir são tranquilos. Remover tem três casos:

1. **O nó é folha:** só solta ele (o pai passa a apontar pra `null`).
2. **O nó tem um filho:** o pai passa a apontar direto pro neto.
3. **O nó tem dois filhos:** não dá pra simplesmente tirar. Troque o valor dele pelo do **sucessor** (o menor valor da subárvore direita, que é o próximo na ordem) e remova o sucessor lá embaixo. Ele nunca tem filho esquerdo, então cai no caso 1 ou 2.

A versão com [[Recursão]] fica bem mais limpa, porque cada chamada devolve a nova raiz da subárvore:

```ts
private removerDe(no: No | null, valor: number): No | null {
  if (no === null) return null;                        // não achou: nada muda
  if (valor < no.valor) no.esquerda = this.removerDe(no.esquerda, valor);
  else if (valor > no.valor) no.direita = this.removerDe(no.direita, valor);
  else {
    if (no.esquerda === null) return no.direita;       // casos 1 e 2
    if (no.direita === null) return no.esquerda;
    let sucessor = no.direita;                         // caso 3
    while (sucessor.esquerda) sucessor = sucessor.esquerda;
    no.valor = sucessor.valor;
    no.direita = this.removerDe(no.direita, sucessor.valor);
  }
  return no;
}

remover(valor: number): void {
  this.raiz = this.removerDe(this.raiz, valor);
}
```

Remova o 50 da árvore do exemplo acompanhando o código no papel. O sucessor é o 60, que sobe pra raiz, e o 60 original sai da subárvore direita. Fazer isso uma vez à mão vale mais que ler a explicação três vezes.

> [!warning] Erro comum
> Esquecer o `this.raiz = ...` no `remover`. Quando o nó removido é a própria raiz, `removerDe` devolve uma raiz nova; se ninguém guardar, a árvore continua apontando pro nó antigo.

## Resumo

- BST: tudo à esquerda é menor e tudo à direita é maior, na **subárvore inteira**.
- Buscar e inserir descem a árvore descartando um lado a cada passo: custam O(h), a altura.
- A BST simples não se equilibra: dados já ordenados a transformam numa lista, e tudo vira O(n).
- A travessia em-ordem devolve os valores ordenados, e é o teste confiável de que a árvore é BST.
- Remover nó com dois filhos: troque pelo sucessor (o menor da direita) e remova o sucessor.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/bst/`.

**Desafio (40 min).** Em `praticas/bst/bst.ts`, monte a `ArvoreBusca` da nota com `inserir`, `contem`, `remover`, `emOrdem`, `menor` e `altura` (árvore vazia tem altura 0; um nó só, altura 1). Confira com `assert` os três casos de remoção, inclusive remover a raiz, e que `emOrdem()` continua crescente depois de cada um. Depois faça o experimento: insira os números de 1 a 1000 em ordem e imprima a altura; insira os mesmos 1000 embaralhados numa árvore nova e imprima de novo. Rode com `npx tsx bst.ts`.

> [!todo] Pronto quando
> - os `assert` passam pros três casos de remoção e pra remoção da raiz;
> - a árvore com 1 a 1000 em ordem tem altura 1000;
> - a árvore embaralhada tem altura na casa das dezenas (algo como 20 a 30, muda a cada execução).

> [!tip]- Dica
> A altura é recursiva: `1 + Math.max(altura(esquerda), altura(direita))`, com `null` valendo 0. Pra embaralhar, troque cada posição `i` (de trás pra frente) com uma posição aleatória entre 0 e `i`.

> [!success]- Solução
> ```ts
> // bst.ts — rode com: npx tsx bst.ts
> import assert from "node:assert/strict";
>
> class No {
>   constructor(public valor: number, public esquerda: No | null = null, public direita: No | null = null) {}
> }
>
> class ArvoreBusca {
>   raiz: No | null = null;
>
>   inserir(valor: number): void {
>     const novo = new No(valor);
>     if (this.raiz === null) { this.raiz = novo; return; }
>     let atual = this.raiz;
>     while (true) {
>       if (valor === atual.valor) return;
>       if (valor < atual.valor) {
>         if (atual.esquerda === null) { atual.esquerda = novo; return; }
>         atual = atual.esquerda;
>       } else {
>         if (atual.direita === null) { atual.direita = novo; return; }
>         atual = atual.direita;
>       }
>     }
>   }
>
>   contem(valor: number): boolean {
>     let atual = this.raiz;
>     while (atual !== null) {
>       if (valor === atual.valor) return true;
>       atual = valor < atual.valor ? atual.esquerda : atual.direita;
>     }
>     return false;
>   }
>
>   menor(): number | undefined {
>     let atual = this.raiz;
>     while (atual?.esquerda) atual = atual.esquerda; // sempre pela esquerda
>     return atual?.valor;
>   }
>
>   altura(no = this.raiz): number {
>     if (no === null) return 0;
>     return 1 + Math.max(this.altura(no.esquerda), this.altura(no.direita));
>   }
>
>   emOrdem(no = this.raiz, saida: number[] = []): number[] {
>     if (no === null) return saida;
>     this.emOrdem(no.esquerda, saida);
>     saida.push(no.valor);
>     this.emOrdem(no.direita, saida);
>     return saida;
>   }
>
>   remover(valor: number): void {
>     this.raiz = this.removerDe(this.raiz, valor);
>   }
>
>   private removerDe(no: No | null, valor: number): No | null {
>     if (no === null) return null;
>     if (valor < no.valor) no.esquerda = this.removerDe(no.esquerda, valor);
>     else if (valor > no.valor) no.direita = this.removerDe(no.direita, valor);
>     else {
>       if (no.esquerda === null) return no.direita;
>       if (no.direita === null) return no.esquerda;
>       let sucessor = no.direita;
>       while (sucessor.esquerda) sucessor = sucessor.esquerda;
>       no.valor = sucessor.valor;
>       no.direita = this.removerDe(no.direita, sucessor.valor);
>     }
>     return no;
>   }
> }
>
> // A árvore do exemplo
> const t = new ArvoreBusca();
> [50, 30, 70, 20, 40, 60, 80].forEach((v) => t.inserir(v));
> t.remover(20); // caso 1: folha
> assert.deepEqual(t.emOrdem(), [30, 40, 50, 60, 70, 80]);
> t.remover(30); // caso 2: um filho (o 40)
> assert.deepEqual(t.emOrdem(), [40, 50, 60, 70, 80]);
> t.remover(50); // caso 3: a raiz, com dois filhos
> assert.deepEqual(t.emOrdem(), [40, 60, 70, 80]);
> assert.equal(t.raiz?.valor, 60); // o sucessor subiu
> assert.equal(t.menor(), 40);
> assert.equal(t.contem(50), false);
>
> // O experimento
> const ordenada = new ArvoreBusca();
> for (let i = 1; i <= 1000; i++) ordenada.inserir(i);
> console.log("em ordem:", ordenada.altura()); // 1000
>
> const numeros = Array.from({ length: 1000 }, (_, i) => i + 1);
> for (let i = numeros.length - 1; i > 0; i--) {
>   const j = Math.floor(Math.random() * (i + 1));
>   [numeros[i], numeros[j]] = [numeros[j], numeros[i]]; // embaralha (Fisher-Yates)
> }
> const embaralhada = new ArvoreBusca();
> numeros.forEach((n) => embaralhada.inserir(n));
> console.log("embaralhada:", embaralhada.altura()); // por volta de 20 a 30
> ```
> A diferença entre 1000 e umas duas dezenas é a seção do ponto fraco medida por você: com dados em ordem, cada busca anda até 1000 nós; embaralhados, umas 25. O erro mais comum é o `remover` sem `this.raiz =`, que só aparece no teste que remove a raiz.

No [[Estruturas de Dados do Zero]], esta classe vai pra `src/bst.ts`: é uma das quatro estruturas obrigatórias do projeto.

## Me teste

> [!question]- Qual é a regra de uma BST?
> Pra todo nó, todos os valores da subárvore esquerda são menores que ele e todos os da subárvore direita são maiores. Vale pra subárvore inteira, não só pros filhos diretos.

> [!question]- Por que a travessia em-ordem de uma BST sai ordenada?
> Porque ela visita primeiro tudo que é menor (a esquerda), depois o nó, depois tudo que é maior (a direita), e faz o mesmo dentro de cada subárvore.

> [!question]- Como se remove um nó que tem dois filhos?
> Troca-se o valor dele pelo do sucessor (o menor valor da subárvore direita) e remove-se o sucessor, que não tem filho esquerdo e por isso cai no caso fácil.

> [!question]+ Você insere 1, 2, 3, 4 e 5, nessa ordem, numa BST vazia. Quanto custa buscar o 5?
> - a) O(n): a árvore virou uma linha e a busca passa por todos
> - b) O(log n), como em toda BST
> - c) O(1), porque o 5 foi o último inserido
> - d) Não dá pra inserir valores ordenados numa BST
>
> > [!check]- Resposta
> > **a)** Cada valor novo é maior que todos, então vai sempre pra direita, e a árvore degenera numa lista de altura n. A b) é a confusão mais comum: o O(log n) só vale se a árvore estiver equilibrada, e a BST simples não garante isso.

> [!question]+ Numa BST, onde fica o menor valor?
> - a) Sempre na raiz
> - b) Na folha mais funda
> - c) No nó mais à esquerda, descendo só pela esquerda a partir da raiz
> - d) No filho esquerdo da raiz
>
> > [!check]- Resposta
> > **c)** Cada passo pra esquerda leva a valores menores, então o menor é onde não dá mais pra descer pela esquerda. A d) é a confusão comum: o filho esquerdo da raiz pode ter, ele mesmo, filhos menores à esquerda.

## Consulta rápida

| Pergunta | Como |
|---|---|
| Buscar | menor vai pra esquerda, maior vai pra direita, até achar ou cair no `null` |
| Inserir | buscar até o `null` e pendurar ali |
| Menor / maior | sempre pela esquerda / sempre pela direita |
| Ordenado | travessia em-ordem |
| Remover com 2 filhos | trocar pelo sucessor (menor da direita) |
| Custo | O(h): log n equilibrada, n degenerada |

## Conexões

**Antes:** [[Árvore Binária]] · **Depois:** [[Árvores Balanceadas (AVL e Rubro-Negra)]] · **Relacionados:** [[Heap (Estrutura de Dados)]], [[Busca Binária]], [[Set]], [[Recursão]] · **Projeto:** [[Estruturas de Dados do Zero]]
