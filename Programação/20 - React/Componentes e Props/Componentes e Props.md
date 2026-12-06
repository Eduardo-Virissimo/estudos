---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[React]]"
  - "[[Interfaces e Type Aliases]]"
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[Estado e Hooks]]"
relacionados:
  - "[[Composição e Agregação]]"
  - "[[Tailwind CSS]]"
  - "[[Estado Global no React]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Componentes e Props

> [!abstract] Por que isso importa
> Toda tela em React é uma árvore de componentes, e quase toda dúvida de júnior ("onde coloco esse dado?", "como o filho avisa o pai?", "por que o React reclama de `key`?") é sobre como os componentes conversam. Dividir bem a tela em peças é o que deixa o código fácil de mudar; dividir mal gera o componente de 600 linhas que ninguém quer tocar.

**Ao final, você consegue:**
- dividir uma tela em componentes e passar dados de pai pra filho com props tipadas;
- fazer o filho avisar o pai com uma função passada como prop;
- renderizar listas com `key` e explicar por que o índice é uma má `key`.

## Peças com encaixes

O gancho: componentes são **peças de Lego com encaixes**. Cada peça tem formato próprio, e os **props** são os encaixes: o que a peça precisa receber pra funcionar. Um `CardJogador` precisa de um jogador; um `Botao` precisa de um texto e do que fazer ao clicar.

```tsx
type Jogador = { id: number; nick: string; jogo: string; rank: string };

type CardJogadorProps = {
  jogador: Jogador;
  curtido: boolean;
  onCurtir: (id: number) => void;
};

function CardJogador({ jogador, curtido, onCurtir }: CardJogadorProps) {
  return (
    <article>
      <h3>{jogador.nick}</h3>
      <p>{jogador.jogo} · {jogador.rank}</p>
      <button type="button" onClick={() => onCurtir(jogador.id)}>
        {curtido ? "Curtido" : "Curtir"}
      </button>
    </article>
  );
}

// Usando a peça
<CardJogador jogador={j} curtido={false} onCurtir={curtir} />
```

Os props chegam como **um objeto**, que normalmente é desestruturado já na assinatura ([[Objetos e Arrays no JavaScript]]). O tipo do objeto ([[Interfaces e Type Aliases]]) documenta os encaixes: o editor avisa se você esquecer um prop ou passar o tipo errado.

## Os dados descem, os avisos sobem

A regra da árvore: **dados descem** do pai pro filho por props. O filho **não altera** os props que recebeu (eles são só leitura). Quando o filho precisa que algo mude, ele **avisa o pai** chamando uma função que o pai passou:

```tsx
function Busca() {
  const [curtidos, setCurtidos] = useState<number[]>([]);   // o dado mora no pai

  function curtir(id: number) {
    setCurtidos((atual) => [...atual, id]);
  }

  return jogadores.map((j) => (
    <CardJogador
      key={j.id}
      jogador={j}
      curtido={curtidos.includes(j.id)}   // dado desce
      onCurtir={curtir}                    // aviso sobe
    />
  ));
}
```

O `CardJogador` não sabe **como** curtir funciona (se salva na API, se mostra aviso): só avisa "curtiram o 7". Por convenção, props que são avisos começam com `on` (`onCurtir`, `onFechar`).

> [!warning] Erro comum
> Passar a função **chamada** em vez da função: `onClick={onCurtir(jogador.id)}`. Isso executa o `onCurtir` durante a renderização (curtindo todo mundo ao abrir a página) e passa o resultado pro `onClick`. O certo é passar uma função que será chamada no clique: `onClick={() => onCurtir(jogador.id)}`.

## Onde o dado deve morar

Se dois componentes irmãos precisam do mesmo dado (a lista de cards e o contador de curtidos), o dado sobe pro **pai comum mais próximo**, e desce pros dois por props. Isso se chama **elevar o estado** (*lifting state up*). Quando o pai comum fica longe demais e o dado precisa atravessar cinco níveis, aí entra o [[Estado Global no React]].

## `children`: peças que embrulham outras

Um prop especial, `children`, é o que você coloca **entre** as tags. Serve pra componentes que embrulham conteúdo, como um painel ou um modal ([[Composição e Agregação]]):

```tsx
function Painel({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border p-4">
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

<Painel titulo="Seus matches">
  <ListaDeMatches />
</Painel>
```

## Listas e a `key`

Ao renderizar uma lista, cada item precisa de uma `key` **única e estável**: é como o React sabe qual item é qual entre uma renderização e outra.

```tsx
{jogadores.map((j) => <CardJogador key={j.id} jogador={j} ... />)}
```

> [!warning] Erro comum
> Usar o índice como `key` (`map((j, i) => <Card key={i} />)`) numa lista que muda de ordem ou perde itens. Se você remove o primeiro jogador, o que era o índice 1 vira 0, e o React acha que é o **mesmo** componente: o estado interno (um campo digitado, o "Curtido") passa pro jogador errado. Use o id do dado. O índice só é seguro numa lista que nunca muda.

## Resumo

- Componentes são peças de Lego; props são os encaixes, tipados e só de leitura.
- Dados descem por props; avisos sobem por funções passadas como props (`onAlgo`).
- Passe a função, não o resultado: `onClick={() => f(id)}`, não `onClick={f(id)}`.
- O dado mora no pai comum mais próximo de quem usa (elevar o estado).
- `children` é o conteúdo entre as tags; listas precisam de `key` estável, o id, não o índice.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/src/`.

**Desafio (35 min).** Quebre a tela de busca em componentes: `PaginaBusca` (guarda o estado), `Filtros` (avisa o pai quando o jogo escolhido muda, com `onMudarJogo`), `ListaJogadores`, `CardJogador` e um `Painel` com `children`. O contador de curtidos fica fora da lista, num componente `ResumoCurtidas`. Cada componente num arquivo, com os props tipados.

> [!todo] Pronto quando
> - só a `PaginaBusca` tem `useState`; os outros só recebem props;
> - mudar o jogo nos filtros filtra a lista, e curtir atualiza o `ResumoCurtidas`;
> - as listas usam o id como `key`;
> - remover um prop obrigatório de algum uso faz o TypeScript reclamar.

> [!tip]- Dica
> Desenhe a árvore antes de codar: quem precisa de cada dado? Tanto a lista quanto o resumo usam os curtidos, então os curtidos moram no pai deles, a `PaginaBusca`. A lista filtrada não é estado: é calculada a partir do jogo escolhido e da lista completa.

> [!success]- Solução
> ```tsx
> // PaginaBusca.tsx
> export function PaginaBusca() {
>   const [jogo, setJogo] = useState("Todos");
>   const [curtidos, setCurtidos] = useState<number[]>([]);
>   const visiveis = jogo === "Todos" ? jogadores : jogadores.filter((j) => j.jogo === jogo);
>
>   return (
>     <Painel titulo="Encontre seu duo">
>       <Filtros jogo={jogo} onMudarJogo={setJogo} />
>       <ResumoCurtidas total={curtidos.length} />
>       <ListaJogadores
>         jogadores={visiveis}
>         curtidos={curtidos}
>         onCurtir={(id) => setCurtidos((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))}
>       />
>     </Painel>
>   );
> }
>
> // Filtros.tsx
> type FiltrosProps = { jogo: string; onMudarJogo: (jogo: string) => void };
> export function Filtros({ jogo, onMudarJogo }: FiltrosProps) {
>   return (
>     <label>
>       Jogo{" "}
>       <select value={jogo} onChange={(e) => onMudarJogo(e.target.value)}>
>         <option>Todos</option><option>Valorant</option><option>League of Legends</option>
>       </select>
>     </label>
>   );
> }
>
> // ListaJogadores.tsx
> type ListaProps = { jogadores: Jogador[]; curtidos: number[]; onCurtir: (id: number) => void };
> export function ListaJogadores({ jogadores, curtidos, onCurtir }: ListaProps) {
>   return jogadores.map((j) => (
>     <CardJogador key={j.id} jogador={j} curtido={curtidos.includes(j.id)} onCurtir={onCurtir} />
>   ));
> }
> ```
> O erro mais comum é guardar a lista filtrada num segundo estado e esquecer de atualizar quando a lista completa muda. O que dá pra calcular, calcule durante a renderização.

## Me teste

> [!question]- Um componente filho pode alterar os props que recebeu?
> Não. Props são só leitura. Pra mudar algo, o filho chama uma função recebida do pai, e o pai muda o estado dele.

> [!question]- Dois componentes irmãos precisam do mesmo dado. Onde ele deve morar?
> No pai comum mais próximo, que passa o dado pros dois por props (elevar o estado).

> [!question]- Por que o índice do array é uma má `key` numa lista que muda?
> Porque, quando um item sai ou a ordem muda, os índices passam pra outros itens, e o React associa o estado interno de um componente ao item errado.

> [!question]- Como os tipos de [[Interfaces e Type Aliases]] ajudam nos props?
> Documentam o que o componente precisa receber, e o editor avisa na hora se faltar um prop ou se o tipo estiver errado.

> [!question]+ O que acontece com `<button onClick={onCurtir(jogador.id)}>`?
> - a) Curte o jogador ao clicar, normalmente
> - b) Chama `onCurtir` durante a renderização, sem ninguém clicar
> - c) Dá erro de sintaxe
> - d) Não faz nada
>
> > [!check]- Resposta
> > **b)** Os parênteses executam a função na hora em que o JSX é montado, e o `onClick` recebe o resultado. Pra rodar só no clique: `onClick={() => onCurtir(jogador.id)}`.

## Conexões

**Antes:** [[React]], [[Interfaces e Type Aliases]], [[Objetos e Arrays no JavaScript]] · **Depois:** [[Estado e Hooks]] · **Relacionados:** [[Composição e Agregação]], [[Tailwind CSS]], [[Estado Global no React]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
