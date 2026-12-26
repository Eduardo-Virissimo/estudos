---
tipo: etapa
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Kanban 1 - O Estado do Quadro]]"
  - "[[Componentes e Props]]"
proximo: "[[Kanban 3 - Arrastar, Teclado e Desfazer]]"
relacionados:
  - "[[Formulários no React]]"
  - "[[Acessibilidade (a11y)]]"
projeto:
  - "[[Quadro Kanban]]"
tags:
  - oficina/kanban
nivel: escrito
revisado:
---

# Kanban 2 - A Tela

> [!abstract] Por que isso importa
> Com o estado pronto, a tela fica quase sem decisões: desenha o quadro e avisa o que a pessoa pediu. O ponto delicado é o navegador guardar os dados, porque o que volta de lá não é confiável.

**Ao final, você consegue:**
- ligar um reducer a componentes que só desenham;
- salvar no navegador e sobreviver a dado corrompido;
- dar nome a cada campo e botão pra leitor de tela.

## Guardar e recuperar

**`src/armazenamento.ts`**

```ts
import { COLUNAS, QUADRO_VAZIO, type Quadro } from "./quadro";

const CHAVE = "quadro-kanban:v1";

function pareceQuadro(x: unknown): x is Quadro {
  if (typeof x !== "object" || x === null) return false;
  return COLUNAS.every(({ id }) => {
    const lista = (x as Record<string, unknown>)[id];
    return Array.isArray(lista) && lista.every((c) => typeof c?.id === "string" && typeof c?.titulo === "string");
  });
}

/** Dado ausente, corrompido ou de outro formato vira quadro vazio, nunca uma tela quebrada. */
export function carregar(guarda: Pick<Storage, "getItem"> = localStorage): Quadro {
  try {
    const lido: unknown = JSON.parse(guarda.getItem(CHAVE) ?? "null");
    return pareceQuadro(lido) ? lido : QUADRO_VAZIO;
  } catch {
    return QUADRO_VAZIO;
  }
}

export function salvar(quadro: Quadro, guarda: Pick<Storage, "setItem"> = localStorage): void {
  try {
    guarda.setItem(CHAVE, JSON.stringify(quadro));
  } catch (erro) {
    console.warn("Não deu pra salvar o quadro", erro); // armazenamento cheio ou bloqueado
  }
}
```

O que está no `localStorage` pode ter sido gravado por uma versão antiga, editado à mão ou cortado pela metade. Escrever `as Quadro` calaria o TypeScript e deixaria a tela quebrar mais tarde, longe da causa. A função `pareceQuadro` confere de verdade.

O `:v1` na chave é uma saída de emergência: se o formato mudar, a versão nova usa `:v2` e decide o que fazer com o dado antigo.

**`src/armazenamento.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { carregar } from "./armazenamento";
import { QUADRO_VAZIO } from "./quadro";

describe("carregar", () => {
  it.each([null, "{quebrado", '{"fazer":[]}', '{"fazer":[{"id":1}],"fazendo":[],"feito":[]}'])("dado ruim (%s) vira quadro vazio", (texto) => {
    expect(carregar({ getItem: () => texto })).toEqual(QUADRO_VAZIO);
  });
  it("lê o que foi salvo", () => {
    const salvo = { ...QUADRO_VAZIO, feito: [{ id: "a", titulo: "A" }] };
    expect(carregar({ getItem: () => JSON.stringify(salvo) })).toEqual(salvo);
  });
});
```

O parâmetro `guarda` deixa o teste passar um objeto falso, sem simular um navegador.

## Os componentes

**`src/NovoCartao.tsx`**

```tsx
import { useState, type FormEvent } from "react";

export function NovoCartao({ coluna, aoCriar }: { coluna: string; aoCriar: (titulo: string) => void }) {
  const [titulo, setTitulo] = useState("");

  function enviar(evento: FormEvent) {
    evento.preventDefault(); // sem isto, o navegador recarrega a página
    if (!titulo.trim()) return;
    aoCriar(titulo);
    setTitulo("");
  }

  return (
    <form onSubmit={enviar}>
      <input value={titulo} onChange={(e) => setTitulo(e.target.value)} aria-label={`Novo cartão em ${coluna}`} placeholder="Novo cartão" maxLength={120} />
      <button>Adicionar</button>
    </form>
  );
}
```

O `<form>` dá o Enter de graça. O texto digitado é estado **deste** componente: ninguém mais precisa saber dele até o envio.

**`src/Coluna.tsx`**

```tsx
import { NovoCartao } from "./NovoCartao";
import type { Acao, Cartao, ColunaId } from "./quadro";

interface Props {
  id: ColunaId;
  nome: string;
  cartoes: Cartao[];
  despachar: (acao: Acao) => void;
}

export function Coluna({ id, nome, cartoes, despachar }: Props) {
  return (
    <section aria-label={nome} className="coluna">
      <h2>{nome} <small>{cartoes.length}</small></h2>
      <ul>
        {cartoes.map((cartao) => (
          <li key={cartao.id}>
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

O botão mostra só um `×`, e um leitor de tela diria "vezes, botão". O `aria-label` diz o que ele faz e com qual cartão. A `key` é o `id`, nunca a posição, senão o React confunde os cartões quando a ordem muda.

**`src/App.tsx`**

```tsx
import { useEffect, useReducer } from "react";
import { carregar, salvar } from "./armazenamento";
import { Coluna } from "./Coluna";
import { COLUNAS, mudar } from "./quadro";

export function App() {
  // O terceiro argumento roda só na primeira vez: lê o que estava salvo.
  const [quadro, despachar] = useReducer(mudar, undefined, () => carregar());

  useEffect(() => salvar(quadro), [quadro]);

  return (
    <main>
      <header>
        <h1>Quadro</h1>
      </header>
      <div className="colunas">
        {COLUNAS.map(({ id, nome }) => (
          <Coluna key={id} id={id} nome={nome} cartoes={quadro[id]} despachar={despachar} />
        ))}
      </div>
    </main>
  );
}
```

**`src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./estilo.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

O `useReducer` guarda o quadro e entrega o `despachar`, que é a única porta de entrada pra mudanças. O `useEffect` salva sempre que o quadro muda.

## O estilo

**`src/estilo.css`**

```css
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: #1c1c1c; background: #f3f3f1; }
main { max-width: 72rem; margin: auto; padding: 1.5rem; }
header { display: flex; align-items: center; gap: .5rem; }
h1 { margin: 0 auto 0 0; }
.colunas { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; margin-top: 1rem; }
.coluna { padding: 1rem; border: 2px solid transparent; border-radius: 8px; background: #e5e5e1; }
.coluna.recebendo { border-color: #1c1c1c; }
h2 { margin: 0; font-size: 1.1rem; }
ul { min-height: 3rem; margin: .75rem 0; padding: 0; list-style: none; }
li { display: flex; justify-content: space-between; gap: .5rem; margin-bottom: .5rem; padding: .6rem .75rem; border-radius: 6px; background: #fff; cursor: grab; overflow-wrap: anywhere; }
form { display: flex; gap: .5rem; }
input { flex: 1; min-width: 0; }
input, button { padding: .4rem .6rem; font: inherit; }
li button { align-self: start; padding: 0 .4rem; border: 0; background: none; cursor: pointer; }
:focus-visible { outline: 3px solid #2457c5; outline-offset: 2px; }
```

O `repeat(auto-fit, minmax(16rem, 1fr))` resolve a tela estreita: as colunas se empilham quando não cabem lado a lado, sem nenhuma `@media`. O contorno do `:focus-visible` vai ser essencial na próxima etapa.

## Confira

- `npm run dev`: criar e remover funciona, e o contador ao lado do título acompanha.
- Recarregue a página: os cartões continuam lá.
- No console do navegador, rode `localStorage.setItem("quadro-kanban:v1", "{ruim")` e recarregue: o quadro abre vazio, sem tela branca.
- `npm test` mostra 11 testes passando.

## Me teste

> [!question]- Por que não basta `JSON.parse(texto) as Quadro` ao carregar?
> O `as` só cala o compilador, não confere nada em execução. Um dado antigo ou corrompido entraria no estado e quebraria a tela depois.

> [!question]- Por que o texto do campo fica em `NovoCartao`, e não no reducer?
> Só aquele componente o usa. No reducer, cada tecla viraria uma mudança do quadro, e mais tarde ocuparia o histórico do desfazer.

> [!question]+ O que acontece ao usar a posição como `key` e remover o primeiro cartão?
> - a) erro de compilação
> - b) o cartão não é removido
> - c) o React pode reaproveitar o elemento errado
> - d) nada, é equivalente
>
> > [!check]- Resposta
> > **c)** As posições mudam, e o React acha que o último saiu, não o primeiro. Foco e estado interno ficam no cartão errado. A d) só vale pra lista que nunca muda.

## Conexões

**Antes:** [[Kanban 1 - O Estado do Quadro]], [[Componentes e Props]] · **Depois:** [[Kanban 3 - Arrastar, Teclado e Desfazer]] · **Relacionados:** [[Formulários no React]], [[Acessibilidade (a11y)]] · **Projeto:** [[Quadro Kanban]]
