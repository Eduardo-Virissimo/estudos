---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Testes E2E com Playwright]]"
  - "[[DOM e Eventos]]"
  - "[[Funções]]"
proximo: "[[Componentes e Props]]"
relacionados:
  - "[[Vite]]"
  - "[[Funções Puras e Imutabilidade]]"
  - "[[Next.js]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# React

> [!abstract] Por que isso importa
> React é a biblioteca de interface mais pedida em vagas de front-end e full stack no Brasil. Ele existe porque manter a tela em sincronia com os dados na mão, como você fez em [[DOM e Eventos]], vira um caos quando a tela cresce: cada mudança exige lembrar quais partes atualizar. O React inverte isso: você descreve **como a tela deve ser** pra cada estado dos dados, e ele cuida de atualizar.

**Ao final, você consegue:**
- explicar o que o React resolve e a ideia de "a tela é uma função dos dados";
- escrever JSX com expressões, condições e listas;
- criar um projeto React e um componente que reage a um clique.

## A tela é uma função dos dados

O gancho: o React é uma **receita de bolo**, não uma lista de reparos. No jeito antigo, você dá ordens ("acha o botão, troca o texto, esconde aquele card, mostra este"). No React, você escreve a receita ("com estes dados, a tela é assim"), e quando os dados mudam, ele faz o bolo de novo e troca só o que mudou.

Compare. No DOM puro:

```js
// Toda mudança exige lembrar o que atualizar
botao.addEventListener("click", () => {
  curtidas++;
  contador.textContent = curtidas;
  botao.textContent = curtidas > 0 ? "Curtido" : "Curtir";
  if (curtidas === 1) aviso.hidden = false;
});
```

No React:

```tsx
function BotaoCurtir() {
  const [curtidas, setCurtidas] = useState(0);
  return (
    <div>
      <button onClick={() => setCurtidas(curtidas + 1)}>
        {curtidas > 0 ? "Curtido" : "Curtir"}
      </button>
      <span>{curtidas}</span>
      {curtidas === 1 && <p>Primeira curtida!</p>}
    </div>
  );
}
```

O clique só muda o dado (`setCurtidas`). A tela inteira é descrita a partir de `curtidas`, e o React se encarrega de atualizar o texto do botão, o contador e o aviso. Com dez partes dependendo do mesmo dado, a diferença é enorme.

## JSX: HTML dentro do JavaScript

O que parece HTML dentro da função é **JSX**: uma sintaxe que o [[Vite]] converte em chamadas de função. Três regras resolvem quase tudo:

```tsx
const nick = "Sova_do_Sul";
const online = true;
const jogos = ["Valorant", "LoL"];

return (
  <section className="perfil">                     {/* class vira className */}
    <h2>{nick}</h2>                                {/* {} insere uma expressão JS */}
    {online ? <span>online</span> : <span>offline</span>}  {/* condição com ternário */}
    {online && <button>Convidar</button>}          {/* mostra só se for verdadeiro */}
    <ul>
      {jogos.map((jogo) => <li key={jogo}>{jogo}</li>)}  {/* lista com map */}
    </ul>
  </section>
);
```

1. **`{}` insere JavaScript**: variáveis, contas, chamadas de função. Só expressões (o que dá um valor), não `if` nem `for`. Por isso condição é ternário ou `&&`, e lista é `map`.
2. **Um elemento raiz**: o componente devolve um elemento só. Pra não criar uma `div` à toa, use o fragmento `<>...</>`.
3. **Atributos em camelCase**: `className`, `onClick`, `htmlFor` (o `for` do label).

> [!warning] Erro comum
> `{quantidade && <p>Você tem {quantidade} matches</p>}` com `quantidade` igual a 0: o React mostra um **"0"** solto na tela, porque `0 && ...` dá `0`, e números são renderizados. Use uma condição booleana: `{quantidade > 0 && ...}`.

## Componentes são funções

Um **componente** é uma função que começa com letra **maiúscula** e devolve JSX. Você usa como se fosse uma tag:

```tsx
function Saudacao() {
  return <h1>Encontre seu duo</h1>;
}

export default function App() {
  return (
    <main>
      <Saudacao />
      <BotaoCurtir />
      <BotaoCurtir />  {/* cada um tem o seu próprio contador */}
    </main>
  );
}
```

A letra maiúscula é obrigatória: `<saudacao />` em minúsculo o React trata como uma tag HTML desconhecida. A próxima nota, [[Componentes e Props]], mostra como passar dados pra eles.

## O que acontece quando um dado muda

Quando você chama `setCurtidas`, o React **chama a função do componente de novo** (isso é uma *renderização*), compara o JSX novo com o anterior e altera no DOM só o que ficou diferente. Duas consequências:

- A função do componente roda **muitas vezes**. Ela deve ser como uma [[Funções Puras e Imutabilidade|função pura]]: só calcular o JSX a partir dos dados, sem buscar dados na API ou mexer em coisas fora dela no meio do caminho (pra isso existe o `useEffect`, em [[Estado e Hooks]]).
- Variável comum não serve pra guardar dado que muda: a cada renderização, `let curtidas = 0` volta a zero. Dado que muda e deve atualizar a tela é **estado** (`useState`).

## Começar um projeto

```bash
npm create vite@latest web -- --template react-ts
cd web && npm install && npm run dev
```

O ponto de entrada é o `src/main.tsx`, que encaixa o `<App />` numa `div` do `index.html`. A partir daí, tudo é componente dentro de componente.

## Resumo

- React é a receita do bolo: você descreve a tela pra cada estado dos dados, e ele atualiza o que mudou.
- JSX: `{}` pra expressões, um elemento raiz (ou `<>`), `className` e `onClick`.
- Condição com ternário ou `&&` (cuidado com o `0`); listas com `map` e `key`.
- Componente é uma função com letra maiúscula que devolve JSX.
- Mudar o estado renderiza o componente de novo; a função deve ser pura, e dado que muda vai em estado.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/`.

**Desafio (30 min).** Num projeto Vite com React, refaça em React a lista do desafio de [[DOM e Eventos]]: um array de jogadores (dados fixos no código), cada um com nick, jogo e um botão Curtir que alterna pra "Curtido", e um contador no topo dizendo quantos foram curtidos. Sem `document.querySelector` e sem `addEventListener`.

> [!todo] Pronto quando
> - a lista vem de um `map` sobre o array, com `key`;
> - clicar em Curtir muda o botão daquele jogador e o contador do topo, sem você atualizar nenhum dos dois "na mão";
> - não há `querySelector` nem `addEventListener` no código;
> - com zero curtidos, o topo mostra "Nenhum curtido ainda", e não um "0" solto.

> [!tip]- Dica
> Guarde no estado o conjunto de ids curtidos: `useState<number[]>([])`. Curtir é criar um array novo com ou sem o id (`[...curtidos, id]` ou `curtidos.filter(...)`). O contador é só `curtidos.length`: não precisa de um estado separado.

> [!success]- Solução
> ```tsx
> import { useState } from "react";
>
> const jogadores = [
>   { id: 1, nick: "Sova_do_Sul", jogo: "Valorant" },
>   { id: 2, nick: "Mid_or_Feed", jogo: "League of Legends" },
>   { id: 3, nick: "Ana_Suporte", jogo: "League of Legends" },
> ];
>
> export default function App() {
>   const [curtidos, setCurtidos] = useState<number[]>([]);
>
>   function alternar(id: number) {
>     setCurtidos(curtidos.includes(id) ? curtidos.filter((x) => x !== id) : [...curtidos, id]);
>   }
>
>   return (
>     <main>
>       <p>{curtidos.length > 0 ? `${curtidos.length} curtido(s)` : "Nenhum curtido ainda"}</p>
>       <ul>
>         {jogadores.map((j) => (
>           <li key={j.id}>
>             {j.nick} · {j.jogo}{" "}
>             <button type="button" onClick={() => alternar(j.id)}>
>               {curtidos.includes(j.id) ? "Curtido" : "Curtir"}
>             </button>
>           </li>
>         ))}
>       </ul>
>     </main>
>   );
> }
> ```
> O erro mais comum é criar um segundo estado `const [total, setTotal]` e atualizar os dois juntos: um dia eles ficam diferentes. O que pode ser calculado a partir do estado não vira estado.

## Me teste

> [!question]- Que problema o React resolve em relação a manipular o DOM na mão?
> Manter a tela em sincronia com os dados. Em vez de lembrar quais partes atualizar a cada mudança, você descreve a tela a partir dos dados e o React atualiza o que mudou.

> [!question]- Por que não dá pra usar `if` dentro das chaves do JSX?
> Porque as chaves aceitam só expressões (algo que resulta num valor), e `if` é uma instrução. Por isso se usa ternário, `&&` ou um `if` antes do `return`.

> [!question]- O que acontece quando o estado de um componente muda?
> O React chama a função do componente de novo, compara o JSX novo com o anterior e altera no DOM só o que ficou diferente.

> [!question]- Por que, em [[DOM e Eventos]], você precisava de uma função `desenhar()`, e o que faz esse papel no React?
> Porque cada mudança nos dados exigia redesenhar a lista na mão. No React, mudar o estado dispara a renderização sozinha: o próprio componente é a função de desenhar.

> [!question]+ Com `const matches = 0`, o que aparece na tela com `{matches && <p>Você tem matches</p>}`?
> - a) Nada
> - b) Um "0"
> - c) "Você tem matches"
> - d) Um erro
>
> > [!check]- Resposta
> > **b)** `0 && ...` resulta em `0`, e o React renderiza números. Com `false` ou `null` não apareceria nada (a). Use `{matches > 0 && ...}`.

## Consulta rápida

| Quero | JSX |
|---|---|
| inserir um valor | `{variavel}` |
| mostrar se verdadeiro | `{cond && <X />}` (cond booleana) |
| um ou outro | `{cond ? <A /> : <B />}` |
| lista | `{itens.map((i) => <Item key={i.id} />)}` |
| sem div extra | `<>...</>` |
| classe CSS | `className="..."` |

- [react.dev: Quick Start](https://react.dev/learn): o tutorial oficial, interativo, com os mesmos conceitos desta nota.

## Conexões

**Antes:** [[Testes E2E com Playwright]], [[DOM e Eventos]], [[Funções]] · **Depois:** [[Componentes e Props]] · **Relacionados:** [[Vite]], [[Funções Puras e Imutabilidade]], [[Next.js]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
