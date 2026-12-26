---
tipo: etapa
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Estado e Hooks]]"
  - "[[Funções Puras e Imutabilidade]]"
proximo: "[[Kanban 2 - A Tela]]"
relacionados:
  - "[[Vitest]]"
  - "[[Union Types e Narrowing]]"
projeto:
  - "[[Quadro Kanban]]"
tags:
  - oficina/kanban
nivel: escrito
revisado:
---

# Kanban 1 - O Estado do Quadro

> [!abstract] Por que isso importa
> A tentação é começar pela tela. O problema é que, quando um cartão some ao ser arrastado, ninguém sabe se o defeito está no mouse ou na lógica. Começando pelo estado, a lógica já está testada quando a tela chegar.

**Ao final, você consegue:**
- escolher uma estrutura em que estados inválidos não cabem;
- concentrar as mudanças num reducer puro;
- testar mover e remover sem navegador.

## O projeto

```bash
npm create vite@latest quadro-kanban -- --template react-ts
cd quadro-kanban && npm install && npm install -D vitest
git init
```

Apague de `src/` o que veio de exemplo (`App.css`, `index.css`, `assets/`) e acrescente ao `package.json` o comando `"test": "vitest run"`. O `App.tsx` e o `main.tsx` serão trocados na próxima etapa.

## A forma dos dados

Duas estruturas parecem boas. Na primeira, uma lista única em que cada cartão tem `coluna` e `ordem`. Na segunda, uma lista por coluna.

| | Lista única com `ordem` | Uma lista por coluna |
|---|---|---|
| mover | recalcular a `ordem` dos vizinhos | tirar de uma, pôr na outra |
| o que pode dar errado | dois cartões com a mesma `ordem` | nada: a posição é a da lista |

A segunda vence porque **o erro não tem como ser escrito**. A posição não é um dado guardado, é onde o cartão está.

**`src/quadro.ts`**

```ts
export const COLUNAS = [
  { id: "fazer", nome: "A fazer" },
  { id: "fazendo", nome: "Fazendo" },
  { id: "feito", nome: "Feito" },
] as const;

export type ColunaId = (typeof COLUNAS)[number]["id"];

export interface Cartao {
  id: string;
  titulo: string;
}

/** A posição do cartão é a posição dele na lista: não existe um campo "ordem" pra ficar errado. */
export type Quadro = Record<ColunaId, Cartao[]>;

export type Acao =
  | { tipo: "adicionar"; coluna: ColunaId; id: string; titulo: string }
  | { tipo: "remover"; id: string }
  | { tipo: "mover"; id: string; para: ColunaId; indice: number };

export const QUADRO_VAZIO: Quadro = { fazer: [], fazendo: [], feito: [] };

export function achar(quadro: Quadro, id: string) {
  for (const { id: coluna } of COLUNAS) {
    const indice = quadro[coluna].findIndex((c) => c.id === id);
    if (indice >= 0) return { coluna, indice, cartao: quadro[coluna][indice]! };
  }
  return null;
}

/** Recebe um quadro e devolve outro. Se nada muda, devolve o MESMO objeto. */
export function mudar(quadro: Quadro, acao: Acao): Quadro {
  if (acao.tipo === "adicionar") {
    const titulo = acao.titulo.trim();
    if (!titulo) return quadro;
    return { ...quadro, [acao.coluna]: [...quadro[acao.coluna], { id: acao.id, titulo }] };
  }

  const origem = achar(quadro, acao.id);
  if (!origem) return quadro;
  const semEle = { ...quadro, [origem.coluna]: quadro[origem.coluna].filter((c) => c.id !== acao.id) };
  if (acao.tipo === "remover") return semEle;

  // O índice vale pra lista já sem o cartão. Fora do intervalo, encosta na ponta.
  const indice = Math.max(0, Math.min(acao.indice, semEle[acao.para].length));
  if (origem.coluna === acao.para && origem.indice === indice) return quadro;
  return { ...semEle, [acao.para]: semEle[acao.para].toSpliced(indice, 0, origem.cartao) };
}
```

- **`Acao` é uma união discriminada.** Conferido o `tipo`, o TypeScript sabe quais campos existem.
- **O `id` chega pronto na ação.** Gerar dentro da função a deixaria impura: a mesma entrada daria saídas diferentes, e o React chama o reducer duas vezes em desenvolvimento justamente pra flagrar isso.
- **O índice vale pra lista já sem o cartão.** É a decisão mais traiçoeira do projeto, e a etapa 3 depende dela.
- **Nada mudou, mesmo objeto.** O React compara a referência e nem redesenha. O histórico também vai usar isso.

O `toSpliced` é o `splice` que devolve uma lista nova em vez de alterar a original.

## Testar as mudanças

**`src/quadro.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { mudar, type Quadro } from "./quadro";

const c = (id: string) => ({ id, titulo: id.toUpperCase() });
const inicial: Quadro = { fazer: [c("a"), c("b"), c("d")], fazendo: [c("x")], feito: [] };
const ids = (q: Quadro) => [q.fazer, q.fazendo, q.feito].map((lista) => lista.map((x) => x.id).join(""));

describe("mudar", () => {
  it("adiciona no fim e ignora título em branco", () => {
    expect(ids(mudar(inicial, { tipo: "adicionar", coluna: "feito", id: "n", titulo: " Novo " }))).toEqual(["abd", "x", "n"]);
    expect(mudar(inicial, { tipo: "adicionar", coluna: "feito", id: "n", titulo: "  " })).toBe(inicial);
  });
  it.each([
    ["pra outra coluna, no começo", "b", "fazendo", 0, ["ad", "bx", ""]],
    ["dentro da coluna, pra baixo", "a", "fazer", 1, ["bad", "x", ""]],
    ["índice grande demais vai pro fim", "a", "fazendo", 99, ["bd", "xa", ""]],
    ["índice negativo vai pro começo", "d", "fazer", -1, ["dab", "x", ""]],
  ] as const)("move %s", (_nome, id, para, indice, esperado) => {
    expect(ids(mudar(inicial, { tipo: "mover", id, para, indice }))).toEqual(esperado);
  });
  it("não altera o quadro original e devolve o mesmo objeto se nada muda", () => {
    mudar(inicial, { tipo: "remover", id: "a" });
    expect(ids(inicial)).toEqual(["abd", "x", ""]);
    expect(mudar(inicial, { tipo: "mover", id: "a", para: "fazer", indice: 0 })).toBe(inicial);
    expect(mudar(inicial, { tipo: "remover", id: "nada" })).toBe(inicial);
  });
});
```

A função `ids` transforma o quadro em três textos curtos. Com `["ad", "bx", ""]`, dá pra ver o quadro inteiro numa linha, e a falha do teste vira um desenho do que aconteceu.

## Confira

- `npm test` mostra 6 testes passando.
- `npx tsc --noEmit -p tsconfig.app.json` não acusa nada em `quadro.ts`.
- Troque `toSpliced` por `splice` e rode de novo: os testes de mover falham, porque o `splice` devolve os itens **removidos**. Desfaça e faça o commit.

## Me teste

> [!question]- Por que o reducer não gera o `id` do cartão?
> Ele precisa ser puro: a mesma ação sobre o mesmo quadro dá sempre o mesmo resultado. O sorteio fica em quem dispara a ação.

> [!question]- Qual a vantagem de uma lista por coluna sobre um campo `ordem`?
> A posição deixa de ser um dado que pode ficar errado. Não existem dois cartões na mesma posição nem buracos na numeração.

> [!question]+ A lista é `[a, b, d]`. Mover `a` pro índice 1 da mesma coluna resulta em quê?
> - a) `[b, a, d]`
> - b) `[a, b, d]`
> - c) `[b, d, a]`
> - d) `[a, d, b]`
>
> > [!check]- Resposta
> > **a)** Primeiro o `a` sai e sobra `[b, d]`; depois entra na posição 1. A b) seria o resultado se o índice contasse o próprio cartão.

## Conexões

**Antes:** [[Estado e Hooks]], [[Funções Puras e Imutabilidade]] · **Depois:** [[Kanban 2 - A Tela]] · **Relacionados:** [[Vitest]], [[Union Types e Narrowing]] · **Projeto:** [[Quadro Kanban]]
