---
tipo: etapa
importancia: alta
tempo: 1h30
revisao: 20 min
pre-requisitos:
  - "[[Kanban 2 - A Tela]]"
  - "[[DOM e Eventos]]"
proximo:
relacionados:
  - "[[Acessibilidade (a11y)]]"
  - "[[Testes E2E com Playwright]]"
  - "[[Deploy]]"
projeto:
  - "[[Quadro Kanban]]"
tags:
  - oficina/kanban
nivel: escrito
revisado:
---

# Kanban 3 - Arrastar, Teclado e Desfazer

> [!abstract] Por que isso importa
> Arrastar é o que impressiona, e também o que exclui quem não usa mouse. Esta etapa faz os dois caminhos chegarem à mesma ação, e por isso o desfazer funciona igual pra ambos.

**Ao final, você consegue:**
- usar o arrastar e soltar do navegador sem biblioteca;
- oferecer o mesmo movimento pelo teclado, mantendo o foco;
- acrescentar desfazer sem mexer nas regras do quadro.

## Desfazer: um reducer em volta do outro

**`src/historico.ts`**

```ts
import { mudar, type Acao, type Quadro } from "./quadro";

export interface Historico {
  passado: Quadro[];
  atual: Quadro;
  futuro: Quadro[];
}

export type AcaoHistorico = Acao | { tipo: "desfazer" } | { tipo: "refazer" };

const LIMITE = 50;

export const comecar = (atual: Quadro): Historico => ({ passado: [], atual, futuro: [] });

export function comHistorico(h: Historico, acao: AcaoHistorico): Historico {
  if (acao.tipo === "desfazer") {
    const anterior = h.passado.at(-1);
    return anterior ? { passado: h.passado.slice(0, -1), atual: anterior, futuro: [h.atual, ...h.futuro] } : h;
  }
  if (acao.tipo === "refazer") {
    const [proximo, ...resto] = h.futuro;
    return proximo ? { passado: [...h.passado, h.atual], atual: proximo, futuro: resto } : h;
  }
  const atual = mudar(h.atual, acao);
  if (atual === h.atual) return h; // nada mudou: não gasta um "desfazer"
  return { passado: [...h.passado, h.atual].slice(-LIMITE), atual, futuro: [] };
}
```

São três pedaços: o que passou, o agora e o que foi desfeito. O `mudar` não sabe que o histórico existe. Guardar o quadro inteiro a cada passo parece caro, mas os cartões que não mudaram são **os mesmos objetos** na memória, então cada passo custa pouco.

Uma ação nova depois de desfazer joga o futuro fora, como em qualquer editor. E ação que não muda nada não gasta um passo, graças ao "mesmo objeto" da etapa 1.

**`src/historico.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { comecar, comHistorico } from "./historico";
import type { Quadro } from "./quadro";

const inicial: Quadro = { fazer: [{ id: "a", titulo: "A" }], fazendo: [{ id: "x", titulo: "X" }], feito: [] };

describe("histórico", () => {
  it("desfaz, refaz e joga fora o futuro depois de uma ação nova", () => {
    let h = comHistorico(comecar(inicial), { tipo: "remover", id: "x" });
    h = comHistorico(h, { tipo: "desfazer" });
    expect(h.atual).toBe(inicial);
    expect(comHistorico(h, { tipo: "refazer" }).atual.fazendo).toEqual([]);
    h = comHistorico(h, { tipo: "remover", id: "a" });
    expect(h.futuro).toEqual([]);
  });
  it("desfazer sem passado não quebra", () => {
    const h = comecar(inicial);
    expect(comHistorico(h, { tipo: "desfazer" })).toBe(h);
  });
});
```

## Mover: dois caminhos, uma ação

**`src/Coluna.tsx`**

```tsx
import { useState, type DragEvent, type KeyboardEvent } from "react";
import { NovoCartao } from "./NovoCartao";
import { COLUNAS, type Acao, type Cartao, type ColunaId } from "./quadro";

interface Props {
  id: ColunaId;
  nome: string;
  cartoes: Cartao[];
  despachar: (acao: Acao) => void;
}

export function Coluna({ id, nome, cartoes, despachar }: Props) {
  const [recebendo, setRecebendo] = useState(false);

  function soltar(evento: DragEvent, indice: number) {
    evento.preventDefault();
    evento.stopPropagation(); // soltou num cartão: a coluna não deve tratar de novo
    setRecebendo(false);
    const cartao = evento.dataTransfer.getData("text/plain");
    // Descendo na mesma coluna: tirar o cartão puxa os de baixo uma posição pra cima.
    const origem = cartoes.findIndex((c) => c.id === cartao);
    despachar({ tipo: "mover", id: cartao, para: id, indice: origem >= 0 && origem < indice ? indice - 1 : indice });
  }

  function teclar(evento: KeyboardEvent, cartao: Cartao, indice: number) {
    if (!evento.altKey) return;
    const aqui = COLUNAS.findIndex((c) => c.id === id);
    const destino = {
      ArrowUp: { para: id, indice: indice - 1 },
      ArrowDown: { para: id, indice: indice + 1 },
      ArrowLeft: { para: COLUNAS[aqui - 1]?.id, indice },
      ArrowRight: { para: COLUNAS[aqui + 1]?.id, indice },
    }[evento.key];
    if (!destino?.para) return;
    evento.preventDefault(); // Alt+seta também é "voltar" no navegador
    despachar({ tipo: "mover", id: cartao.id, para: destino.para, indice: destino.indice });
  }

  return (
    <section
      aria-label={nome}
      className={recebendo ? "coluna recebendo" : "coluna"}
      onDragOver={(e) => { e.preventDefault(); setRecebendo(true); }}
      onDragLeave={() => setRecebendo(false)}
      onDrop={(e) => soltar(e, cartoes.length)}
    >
      <h2>{nome} <small>{cartoes.length}</small></h2>
      <ul>
        {cartoes.map((cartao, indice) => (
          <li
            key={cartao.id}
            id={cartao.id}
            tabIndex={0}
            draggable
            aria-describedby="ajuda"
            onDragStart={(e) => e.dataTransfer.setData("text/plain", cartao.id)}
            onDrop={(e) => soltar(e, indice)}
            onKeyDown={(e) => teclar(e, cartao, indice)}
          >
            <span>{cartao.titulo}</span>
            <button aria-label={`Remover ${cartao.titulo}`} onClick={() => despachar({ tipo: "remover", id: cartao.id })}>×</button>
          </li>
        ))}
      </ul>
      <NovoCartao coluna={nome} aoCriar={(titulo) => despachar({ tipo: "adicionar", coluna: id, id: crypto.randomUUID(), titulo })} />
    </section>
  );
}
```

**O mouse.** Ao começar, o cartão põe o próprio `id` no `dataTransfer`. Ao soltar, a coluna lê e despacha `mover`. O `preventDefault` no `onDragOver` é obrigatório: sem ele, o navegador entende que ali não se pode soltar, e o `onDrop` nunca acontece.

**A conta do índice.** Na lista `[a, b, d]`, soltar `a` em cima de `d` significa ficar antes dele. O `d` está no índice 2, mas o reducer conta sem o `a`, e nessa lista ele está no 1. Daí o `indice - 1`, só quando se desce na mesma coluna.

**O teclado.** O `tabIndex={0}` permite chegar ao cartão com Tab. Alt com as setas move. Na ponta do quadro, `COLUNAS[aqui - 1]` não existe, `para` fica `undefined` e nada acontece.

## O foco que foge

**`src/App.tsx`**

```tsx
import { useEffect, useReducer, useRef } from "react";
import { carregar, salvar } from "./armazenamento";
import { Coluna } from "./Coluna";
import { comecar, comHistorico } from "./historico";
import { COLUNAS, type Acao } from "./quadro";

export function App() {
  // O terceiro argumento roda só na primeira vez: lê o que estava salvo.
  const [historico, despachar] = useReducer(comHistorico, undefined, () => comecar(carregar()));
  const movido = useRef<string | null>(null);

  useEffect(() => salvar(historico.atual), [historico.atual]);

  // Mudar de coluna recria o <li> e o foco se perde: devolve pra quem está no teclado.
  useEffect(() => {
    if (movido.current) document.getElementById(movido.current)?.focus();
    movido.current = null;
  }, [historico.atual]);

  function agir(acao: Acao) {
    if (acao.tipo === "mover") movido.current = acao.id;
    despachar(acao);
  }

  return (
    <main>
      <header>
        <h1>Quadro</h1>
        <button onClick={() => despachar({ tipo: "desfazer" })} disabled={!historico.passado.length}>Desfazer</button>
        <button onClick={() => despachar({ tipo: "refazer" })} disabled={!historico.futuro.length}>Refazer</button>
      </header>
      <div className="colunas">
        {COLUNAS.map(({ id, nome }) => (
          <Coluna key={id} id={id} nome={nome} cartoes={historico.atual[id]} despachar={agir} />
        ))}
      </div>
      <p id="ajuda">Arraste um cartão, ou selecione com Tab e mova com Alt e as setas.</p>
    </main>
  );
}
```

Ao mudar de coluna, o React apaga o `<li>` de um lugar e cria outro. O foco estava no que foi apagado e volta pro começo da página, então quem usa teclado teria que percorrer tudo de novo. O `movido` guarda quem se mexeu, e o efeito devolve o foco depois que a tela atualiza.

Ele é um `useRef`, e não `useState`, porque mudar esse valor não deve redesenhar nada.

## Confira

- `npm test` mostra 13 testes passando.
- Arraste um cartão pra outra coluna e, depois, pra cima e pra baixo na mesma.
- Solte o mouse. Com Tab, chegue a um cartão e mova três vezes seguidas com Alt e as setas: o contorno azul acompanha.
- *Desfazer* volta um passo por vez, e fica desabilitado no fim.
- `npm run build` gera a pasta `dist/`, que qualquer hospedagem de site estático aceita. Publique e marque `v1.0.0`.

Daqui pra frente começam os *Extras* do [[Quadro Kanban]]. O primeiro que vale a pena é o arrastar no celular, porque o recrutador pode abrir o link por lá.

## Me teste

> [!question]- Por que o `onDrop` não dispara sem `preventDefault` no `onDragOver`?
> O padrão do navegador é recusar que algo seja solto num elemento. Cancelar esse padrão é o jeito de dizer que ali pode.

> [!question]- Por que o desfazer funciona igual pro mouse e pro teclado?
> Os dois despacham a mesma ação `mover`. O histórico enxerga ações, não o dispositivo que as causou.

> [!question]- Por que é preciso devolver o foco à mão depois de mover pra outra coluna?
> O elemento é destruído numa lista e criado na outra. O foco estava no que deixou de existir.

> [!question]+ Depois de desfazer duas vezes, a pessoa cria um cartão. O que acontece com o "refazer"?
> - a) continua com dois passos
> - b) fica com um passo
> - c) refaz antes de criar
> - d) fica vazio
>
> > [!check]- Resposta
> > **d)** A ação nova abre outro caminho, e o futuro antigo não faz mais sentido. Na a), refazer traria um quadro sem o cartão recém-criado.

## Conexões

**Antes:** [[Kanban 2 - A Tela]], [[DOM e Eventos]] · **Relacionados:** [[Acessibilidade (a11y)]], [[Testes E2E com Playwright]], [[Deploy]] · **Projeto:** [[Quadro Kanban]]
