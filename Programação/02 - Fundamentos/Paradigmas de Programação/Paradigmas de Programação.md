---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Estruturas de Repetição]]"
proximo: "[[JavaScript e TypeScript]]"
relacionados:
  - "[[Classes no TypeScript]]"
  - "[[Funções Puras e Imutabilidade]]"
  - "[[PostgreSQL]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Paradigmas de Programação

> [!abstract] Por que isso importa
> Num code review, alguém comenta "dá pra fazer isso de forma mais declarativa com `filter`", ou numa entrevista perguntam "você prefere orientação a objetos ou funcional?". Esses nomes são **paradigmas**: estilos de organizar o código. Você não precisa escolher um lado, mas precisa reconhecer cada um e saber dizer por que usou um ou outro naquele trecho.

**Ao final, você consegue:**
- reconhecer se um trecho de código é imperativo, declarativo, orientado a objetos ou funcional;
- reescrever um laço `for` como `filter` e `map`, e o contrário;
- justificar, em uma frase, qual estilo deixa um trecho mais claro.

## Como fazer, ou o que você quer

Peça um café de dois jeitos. No primeiro, você explica tudo: "pegue a xícara, coloque 15 gramas de pó, esquente a água a 92 graus...". No segundo, só diz "um café, por favor" e deixa quem sabe resolver. Os dois chegam no mesmo café, com **formas diferentes de pensar** o pedido.

No código é igual. Vamos somar o XP das tarefas concluídas:

```ts
const tarefas = [
  { titulo: "Estudar", xp: 50, concluida: true },
  { titulo: "Treinar", xp: 30, concluida: false },
  { titulo: "Ler", xp: 20, concluida: true },
];

// Imperativo: você controla cada passo e cada variável que muda
let total = 0;
for (const t of tarefas) {
  if (t.concluida) total += t.xp;
}

// Declarativo: você descreve o resultado
const total2 = tarefas
  .filter((t) => t.concluida)            // as concluídas
  .reduce((soma, t) => soma + t.xp, 0);  // somadas
```

Os dois dão `70`. O **imperativo** diz como fazer, passo a passo, e brilha quando a lógica tem muitos detalhes e casos especiais. O **declarativo** diz o que você quer e se lê quase como frase ("das tarefas, as concluídas, somadas"), ótimo pra transformações simples.

Você já usa declarativo sem perceber. No **SQL** (`SELECT * FROM tarefas WHERE concluida`), você diz quais dados quer e o banco decide como buscar. No **HTML** e no **CSS**, você descreve a página e o navegador desenha.

## Orientação a objetos e funcional

A **orientação a objetos** junta os **dados** e as **ações** sobre eles num mesmo lugar, e o objeto protege as próprias regras:

```ts
class ListaDeTarefas {
  private tarefas: { titulo: string; xp: number; concluida: boolean }[] = [];

  adicionar(titulo: string, xp: number) {
    if (xp < 0) throw new Error("XP não pode ser negativo"); // a regra mora aqui
    this.tarefas.push({ titulo, xp, concluida: false });
  }

  xpTotal(): number {
    return this.tarefas.filter((t) => t.concluida).reduce((s, t) => s + t.xp, 0);
  }
}
```

O `private` impede que alguém de fora mexa na lista direto. O único caminho é pelos métodos, e são eles que garantem as regras. Isso é o essencial da OO, que você vai ver a fundo em [[Classes no TypeScript]]. Uma classe com tudo público e só `get` e `set` não é orientação a objetos: é um objeto com burocracia.

O **funcional** é um declarativo com regras extras: funções **puras** (mesma entrada, mesma saída, sem efeito colateral), **nada é alterado** (em vez de mudar uma lista, você cria uma nova) e **funções são valores**, passadas pra outras funções, como no `map` e no `filter`. É o estilo do React e de boa parte do JavaScript moderno. O assunto continua em [[Funções Puras e Imutabilidade|Funções Puras]].

## Nenhum é o certo

O TypeScript é **multiparadigma**, e um código bom costuma misturar: funções puras pras regras, classes quando existe um estado com regras próprias, e laços imperativos quando a lógica é cheia de passos e exceções. A pergunta certa nunca é "qual paradigma eu sigo?", e sim "qual jeito deixa **este trecho** mais claro?".

| Paradigma | Ideia central | Você vê em |
|---|---|---|
| Imperativo | passos e variáveis que mudam | laços `for`, scripts |
| Declarativo | descrever o resultado | SQL, HTML, CSS, `filter` |
| Orientado a objetos | objetos que protegem o próprio estado | classes, Java, C# |
| Funcional | funções puras, dados que não mudam | `map`/`reduce`, React |

> [!warning] Erro comum
> Usar `map`, `filter` e `reduce` em tudo porque "é moderno". Seis encadeados com lógica complicada dentro ficam ilegíveis, e um `for` claro vence fácil. Pior ainda é um `map` que altera uma variável de fora (um `total += ...` lá dentro): pega o pior dos dois mundos. Se não vai usar a lista que o `map` devolve, era um `for`.

## Resumo

- Nenhum paradigma é o certo: escolha o que deixa cada trecho mais claro.
- Imperativo diz como fazer; declarativo diz o que você quer.
- Orientação a objetos junta dados e ações, e o objeto protege as próprias regras.
- Funcional: funções puras, nada é alterado, funções como valor.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/paradigmas/`.

**Desafio (25 min).** Em `praticas/paradigmas/turma.ts`, dada a lista `alunos` abaixo, gere os nomes dos aprovados (nota de 7 pra cima) em ordem alfabética, de três jeitos: com `for` (imperativo), com `filter`, `map` e `sort` (funcional) e com uma classe `Turma` que tem um método `aprovados()` (orientado a objetos).

```ts
const alunos = [
  { nome: "Bia", nota: 8 },
  { nome: "Caio", nota: 5.5 },
  { nome: "Ana", nota: 7 },
];
```

> [!todo] Pronto quando
> - as três versões mostram `[ 'Ana', 'Bia' ]`;
> - a lista `alunos` continua na ordem original depois de rodar as três;
> - você escreveu, num comentário de duas linhas, qual achou mais fácil de ler e por quê.

> [!tip]- Dica
> O `sort` altera a lista em que é chamado. Na versão funcional ele roda depois do `map`, que já criou uma lista nova, então a original fica intacta.

> [!success]- Solução
> ```ts
> type Aluno = { nome: string; nota: number };
>
> // Imperativo
> const aprovados1: string[] = [];
> for (const a of alunos) if (a.nota >= 7) aprovados1.push(a.nome);
> aprovados1.sort();
>
> // Funcional
> const aprovados2 = alunos
>   .filter((a) => a.nota >= 7)
>   .map((a) => a.nome)
>   .sort();
>
> // Orientado a objetos
> class Turma {
>   constructor(private alunos: Aluno[]) {}
>   aprovados(): string[] {
>     return this.alunos.filter((a) => a.nota >= 7).map((a) => a.nome).sort();
>   }
> }
> const aprovados3 = new Turma(alunos).aprovados();
>
> console.log(aprovados1, aprovados2, aprovados3);
> ```
> O erro mais comum é chamar `alunos.sort(...)` direto: a lista original muda de ordem, e qualquer outra parte do programa que dependia dela é afetada. Pra ordenar sem alterar, use `toSorted()`, que devolve uma cópia ordenada.

## Me teste

> [!question]- Qual a diferença entre imperativo e declarativo?
> Imperativo diz como fazer, passo a passo, com variáveis que mudam. Declarativo diz o que você quer e deixa o como pra linguagem ou ferramenta, como o SQL e o `filter`.

> [!question]- Qual o ponto central da orientação a objetos?
> Juntar dados e as ações sobre eles num objeto que protege as próprias regras: de fora, só dá pra mexer nos dados pelos métodos.

> [!question]- O que caracteriza o estilo funcional?
> Funções puras (mesma entrada, mesma saída, sem efeito colateral), dados que não são alterados (cria-se novos) e funções tratadas como valores.

> [!question]+ Qual destes trechos é **declarativo**?
> - a) `for (let i = 0; i < l.length; i++) if (l[i] > 0) r.push(l[i]);`
> - b) `let i = 0; while (i < l.length) { i++; }`
> - c) `r[r.length] = l[i];`
> - d) `const positivos = l.filter((x) => x > 0);`
>
> > [!check]- Resposta
> > **d)** Diz o que quer ("os positivos") sem dizer como percorrer a lista. A a) faz a mesma coisa, mas descreve cada passo, com índice e `push`: é imperativo.

## Conexões

**Antes:** [[Funções]], [[Estruturas de Repetição]] · **Depois:** [[JavaScript e TypeScript]] · **Relacionados:** [[Classes no TypeScript]], [[Funções Puras e Imutabilidade|Funções Puras]], [[PostgreSQL|SQL]]
