---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Formulários no React]]"
  - "[[Componentes e Props]]"
proximo: "[[TanStack Query]]"
relacionados:
  - "[[Padrões Comportamentais (Strategy, Observer e Command)]]"
  - "[[Web Storage]]"
  - "[[Autenticação]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Estado Global no React

> [!abstract] Por que isso importa
> Alguns dados são usados pela aplicação inteira: o usuário logado, o tema, o idioma. Passá-los de pai pra filho por cinco níveis de componentes que nem usam o dado (o *prop drilling*) deixa o código frágil. Context e Zustand resolvem isso. E saber **quando não** usar estado global é tão importante quanto: muita aplicação vira bagunça por colocar tudo nele.

**Ao final, você consegue:**
- reconhecer o prop drilling e decidir se o dado é mesmo global;
- compartilhar um dado com Context e um hook próprio;
- usar uma store simples com Zustand, e saber por que dados de servidor não vão pra lá.

## O mural da sala

O gancho: passar props é **mandar bilhete de mão em mão** numa fila: cada pessoa passa adiante, mesmo sem ler. Estado global é o **mural da sala**: quem precisa olha direto, sem depender da fila.

O problema do bilhete, em código:

```tsx
<App usuario={usuario}>
  <Layout usuario={usuario}>           {/* não usa, só repassa */}
    <Cabecalho usuario={usuario}>      {/* não usa, só repassa */}
      <MenuUsuario usuario={usuario} /> {/* finalmente usa */}
```

Mudou o formato de `usuario`? Quatro arquivos pra mexer, três deles sem nenhum motivo.

## Context: o mural do próprio React

O **Context** permite que um componente lá em cima "publique" um valor e qualquer descendente o leia, sem passar pelos do meio. O padrão que funciona bem: um provedor e um hook próprio.

```tsx
// sessao.tsx
type Sessao = { usuario: Usuario | null; entrar: (u: Usuario) => void; sair: () => void };
const SessaoContext = createContext<Sessao | null>(null);

export function SessaoProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const valor = { usuario, entrar: setUsuario, sair: () => setUsuario(null) };
  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao() {
  const ctx = useContext(SessaoContext);
  if (!ctx) throw new Error("useSessao precisa estar dentro de <SessaoProvider>");
  return ctx;
}
```

```tsx
// main.tsx: o provedor embrulha a aplicação
<SessaoProvider><App /></SessaoProvider>

// qualquer componente, em qualquer profundidade
function MenuUsuario() {
  const { usuario, sair } = useSessao();
  return usuario ? <button onClick={sair}>Sair ({usuario.nick})</button> : <a href="/entrar">Entrar</a>;
}
```

O hook `useSessao` esconde o Context e dá um erro claro se alguém esquecer o provedor.

> [!warning] Erro comum
> Colocar num Context só um valor que muda o tempo todo (a posição do mouse, o texto digitado num campo). **Todo** componente que lê o Context renderiza de novo quando o valor muda. Context é ótimo pra dados que mudam pouco: usuário, tema, idioma.

## Zustand: uma store pequena

Quando o estado compartilhado muda com frequência ou tem várias ações, o **Zustand** é a opção mais simples: uma store fora dos componentes, e cada componente escolhe **só o pedaço** que usa.

```ts
import { create } from "zustand";

type FiltrosStore = {
  jogo: string;
  regiao: string;
  setJogo: (jogo: string) => void;
  limpar: () => void;
};

export const useFiltros = create<FiltrosStore>((set) => ({
  jogo: "todos",
  regiao: "br",
  setJogo: (jogo) => set({ jogo }),
  limpar: () => set({ jogo: "todos", regiao: "br" }),
}));
```

```tsx
const jogo = useFiltros((s) => s.jogo);       // só renderiza de novo quando jogo mudar
const setJogo = useFiltros((s) => s.setJogo);
```

Por baixo, é o padrão Observer ([[Padrões Comportamentais (Strategy, Observer e Command)]]): a store avisa quem está inscrito naquele pedaço. Com o middleware `persist`, a store é salva no [[Web Storage|localStorage]] sozinha.

## O que é global e o que não é

Antes de pôr um dado no mural, pergunte de que tipo ele é:

| Tipo de dado | Exemplo | Onde mora |
|---|---|---|
| local de um componente | o menu está aberto? | `useState` no componente |
| compartilhado entre vizinhos | curtidos da busca | estado no pai comum |
| global, de interface | usuário logado, tema | Context ou Zustand |
| **do servidor** | lista de jogadores, matches | [[TanStack Query]] |
| na URL | página, filtros compartilháveis | parâmetros da rota |

> [!warning] Erro comum
> Guardar dados da API (a lista de jogadores, os matches) no Zustand ou no Context. Aí você precisa reinventar carregamento, erro, recarregar quando ficam velhos e evitar buscar duas vezes. Dados do servidor são um **cache** de algo que mora em outro lugar, e a próxima nota, [[TanStack Query]], é a ferramenta pra isso.

## Resumo

- Prop drilling é o bilhete passado de mão em mão; estado global é o mural que quem precisa lê direto.
- Context com um provedor e um hook próprio (`useSessao`), pra dados que mudam pouco.
- Zustand: uma store fora dos componentes, cada um lendo só o pedaço que usa.
- Antes de globalizar, classifique: local, do pai comum, global de interface, do servidor ou da URL.
- Dados do servidor vão pra TanStack Query, não pro estado global.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Onde mora cada dado no Duos? (a) se o modal de "Deu match!" está aberto; (b) o usuário logado; (c) a lista de matches vinda da API; (d) o tema claro ou escuro; (e) a página atual da lista de resultados, que deve funcionar se a pessoa copiar o link.
2. O `useSessao` lança um erro quando não acha o provedor. Por que isso é melhor que devolver `null` em silêncio?
3. Um Context guarda `{ usuario, textoDaBusca }`, e o texto muda a cada tecla. Qual o problema?
4. Por que `useFiltros((s) => s.jogo)` é melhor que `const { jogo } = useFiltros()`?
5. Um colega guarda a lista de jogadores da API no Zustand e busca de novo em todo `useEffect`. Que três problemas ele vai ter de resolver na mão?

> [!success]- Gabarito
> 1. (a) `useState` no componente; (b) Context ou Zustand; (c) TanStack Query; (d) Context ou Zustand (persistido no localStorage); (e) na URL, como parâmetro da rota.
> 2. Porque o erro aparece na hora, com uma mensagem que diz o que falta; o `null` silencioso só quebraria depois, longe da causa.
> 3. Todo componente que lê o Context, inclusive os que só usam o `usuario`, renderiza de novo a cada tecla. O texto da busca deveria ser estado local.
> 4. Porque, com o seletor, o componente só renderiza de novo quando `jogo` muda; pegando a store inteira, renderiza quando qualquer coisa nela muda.
> 5. Estados de carregamento e erro, saber quando os dados ficaram velhos e precisam ser buscados de novo, e evitar buscar duas vezes ao mesmo tempo (o cache).

## Me teste

> [!question]- O que é prop drilling?
> Passar um dado por vários níveis de componentes que não o usam, só pra ele chegar a um componente lá embaixo.

> [!question]- Por que Context não é ideal pra um valor que muda a cada tecla?
> Porque todo componente que lê o Context renderiza de novo quando o valor muda, inclusive os que não se importam com aquela parte.

> [!question]- Por que dados da API não devem ir pro estado global?
> Porque são um cache de dados do servidor: precisam de carregamento, erro, atualização quando ficam velhos e deduplicação, e isso é o que a TanStack Query faz.

> [!question]- Que ideia de [[Componentes e Props]] resolve o caso de dois irmãos que compartilham um dado, antes de partir pro estado global?
> Elevar o estado pro pai comum mais próximo e passar por props. Estado global só quando o pai comum fica longe demais.

> [!question]+ Qual destes dados faz mais sentido num estado global (Context ou Zustand)?
> - a) Se o menu de um card está aberto
> - b) O usuário logado
> - c) A lista de jogadores vinda da API
> - d) O texto digitado num campo de busca
>
> > [!check]- Resposta
> > **b)** É usado em muitas telas e muda pouco. O menu (a) e o texto (d) são locais; a lista da API (c) é dado de servidor, pra TanStack Query.

## Conexões

**Antes:** [[Formulários no React]], [[Componentes e Props]] · **Depois:** [[TanStack Query]] · **Relacionados:** [[Padrões Comportamentais (Strategy, Observer e Command)]], [[Web Storage]], [[Autenticação]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
