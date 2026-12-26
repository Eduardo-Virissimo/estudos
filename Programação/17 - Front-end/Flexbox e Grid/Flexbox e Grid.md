---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[CSS Básico]]"
proximo: "[[Design Responsivo]]"
relacionados:
  - "[[Tailwind CSS]]"
  - "[[HTML Semântico]]"
  - "[[DevTools]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Flexbox e Grid

> [!abstract] Por que isso importa
> A tela de busca do Matchmaking tem uma grade de cards de jogadores e, dentro de cada card, avatar, nick e rank lado a lado. Montar isso com `float` ou `position` é briga de uma tarde; com Flexbox e Grid são cinco linhas de CSS. É o assunto de CSS que mais aparece em teste técnico de front ("centralize esta div", "faça esta grade responsiva"), e é o que você vai escrever em toda tela, com CSS puro ou com [[Tailwind CSS]].

**Ao final, você consegue:**
- montar uma linha de itens com Flexbox, controlando alinhamento, espaço e quem cresce;
- criar uma grade de cards que se reorganiza sozinha conforme a largura, sem media query;
- escolher entre Flexbox e Grid e consertar o item que não encolhe.

## Flexbox: itens numa direção só

O **Flexbox** organiza os filhos de um elemento numa linha ou numa coluna. Você liga com `display: flex` no pai, e os filhos viram **itens flex**. Tudo gira em torno de dois eixos: o **eixo principal** (a direção em que os itens se enfileiram) e o **eixo cruzado** (o perpendicular a ele).

O topo do card de perfil do Matchmaking:

```html
<div class="card-topo">
  <span class="avatar">SS</span>
  <strong class="nick">Sova_do_Sul</strong>
  <span class="rank">Ouro 2</span>
</div>
```

```css
.card-topo {
  display: flex;            /* filhos lado a lado (flex-direction: row é o padrão) */
  justify-content: space-between; /* eixo principal: distribui o espaço que sobra */
  align-items: center;      /* eixo cruzado: centraliza na altura */
  gap: 8px;                 /* espaço ENTRE os itens, sem margin */
}
```

O que o exemplo mostrou: `justify-content` mexe no eixo principal (`flex-start`, `center`, `space-between`, `flex-end`) e `align-items` no cruzado (`stretch`, que é o padrão, `center`, `flex-start`, `flex-end`). O `gap` substitui aquele `margin-right` em todo item menos o último.

Com `flex-direction: column`, os eixos **trocam**: o principal vira vertical. Agora `justify-content: center` centraliza na altura e `align-items: center` na largura.

> [!warning] Erro comum
> Decorar "`justify-content` é horizontal, `align-items` é vertical". Isso só vale pra `row`. Num card com `flex-direction: column`, você coloca `justify-content: center` esperando centralizar na largura e nada acontece na horizontal. Pense em **eixo principal e cruzado**, não em horizontal e vertical.

### Quando não cabe: flex-wrap

Por padrão o Flexbox espreme todos os itens numa linha só, mesmo que estourem. Pras etiquetas do card (função, horário, estilo de jogo), você quer que quebrem pra linha de baixo:

```css
.tags {
  display: flex;
  flex-wrap: wrap;  /* o que não cabe desce pra próxima linha */
  gap: 6px;         /* vale entre colunas e entre linhas */
}
```

## Quem cresce e quem encolhe

Cada item flex tem três números: quanto **cresce** quando sobra espaço (`flex-grow`), quanto **encolhe** quando falta (`flex-shrink`) e de que tamanho **parte** (`flex-basis`). O atalho que você vai usar 90% das vezes é `flex: 1`, que significa "cresça pra ocupar o que sobrar".

```css
.nick {
  flex: 1;        /* ocupa todo o espaço livre: empurra o rank pra direita */
}
.avatar,
.rank {
  flex-shrink: 0; /* nunca espreme o avatar nem a etiqueta de rank */
}
```

Com o `flex: 1` no nick, nem precisa do `space-between`: o nick estica e o rank fica colado na direita. Dois itens com `flex: 1` dividem o espaço meio a meio; `flex: 2` num deles faz esse pegar o dobro.

### O nick enorme que estoura o card

Agora o bug clássico. Um jogador se cadastra como `Sova_do_Sul_main_iniciador_desde_2020`. Você põe reticências no nick e o card estoura mesmo assim:

```css
.nick {
  flex: 1;
  white-space: nowrap;      /* tudo numa linha */
  overflow: hidden;         /* esconde o que passar */
  text-overflow: ellipsis;  /* e mostra "..." no fim */
  min-width: 0;             /* SEM ISTO, nada acima funciona */
}
```

O motivo: todo item flex nasce com `min-width: auto`, que quer dizer "nunca fique mais estreito que o seu conteúdo". Um texto sem quebra tem a largura do texto inteiro, então o item se recusa a encolher e empurra o card. O **`min-width: 0`** libera o item pra encolher, e aí o `overflow` e as reticências entram em ação.

> [!warning] Erro comum
> Tentar resolver o estouro com `overflow: hidden` no card ou com `max-width` chutado. O texto some cortado no meio, sem reticências, e quebra de novo com outro nick. A causa é o `min-width: auto` do item flex. O mesmo vale pra um item que contém uma tabela ou um bloco de código: `min-width: 0` no item. (Em coluna, o equivalente é `min-height: 0`.)

## Grid: linhas e colunas ao mesmo tempo

O **Grid** organiza em duas dimensões. Você define as colunas (e, se quiser, as linhas) no pai, e os filhos se encaixam nas células. A lista de jogadores:

```css
.lista-jogadores {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 3 colunas de largura igual */
  gap: 16px;
}
```

A unidade **`fr`** (fração) divide o espaço livre: `1fr 1fr 1fr` são três partes iguais, `2fr 1fr` dá dois terços pra primeira. Dá pra misturar com tamanho fixo: `grid-template-columns: 240px 1fr` é uma coluna de filtros de 240px e a lista ocupando o resto.

Três colunas fixas ficam apertadas no celular. A linha que resolve isso sem nenhuma media query:

```css
.lista-jogadores {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
```

Lendo de dentro pra fora: cada coluna tem **no mínimo 220px e no máximo `1fr`** (`minmax`). O `auto-fill` pede "quantas colunas couberem". Numa tela de 1200px cabem cinco; num celular de 360px, uma. As colunas sempre esticam pra preencher a linha, porque o máximo é `1fr`.

O que o exemplo mostrou: Grid pensa na grade inteira; você não diz onde cada card vai, só as regras das colunas, e os itens se distribuem.

> [!warning] Erro comum
> Em tela mais estreita que o mínimo (um celular de 320px com padding), a coluna de 220px não cabe e aparece rolagem horizontal. A versão à prova disso é `minmax(min(220px, 100%), 1fr)`: o mínimo vira "220px ou a largura toda, o que for menor".

> [!info]- Aprofundamento: auto-fill × auto-fit
> A diferença só aparece com poucos itens. Com 2 cards numa tela de 1200px, o `auto-fill` cria as cinco colunas e deixa três vazias (os cards ficam com 220px e pouco). O `auto-fit` cria as colunas e depois **colapsa as vazias**, então os 2 cards esticam até ocupar a linha toda. Pra grade de cards, `auto-fill` costuma ficar melhor: um resultado de busca sozinho não vira um card gigante.

## Áreas nomeadas: o layout da página

Pro esqueleto da página, o Grid deixa você **desenhar o layout com nomes**:

```css
.pagina-busca {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-areas:
    "topo    topo"     /* o topo ocupa as duas colunas */
    "filtros lista";
  gap: 16px;
}
.topo    { grid-area: topo; }
.filtros { grid-area: filtros; }
.lista   { grid-area: lista; }
```

Cada string é uma linha da grade, e cada palavra é uma célula. Repetir o nome (`topo topo`) faz a área ocupar as duas colunas. Pra mudar o layout no celular, você só reescreve o `grid-template-areas` dentro de uma media query, sem tocar no HTML (é o assunto de [[Design Responsivo]]).

A ordem do HTML continua importando: leitor de tela e tecla Tab seguem o HTML, não a posição visual. Mantenha o HTML na ordem lógica de leitura ([[HTML Semântico]]).

## Qual usar e como centralizar qualquer coisa

A regra prática:

- **Flexbox** quando o **conteúdo** manda no tamanho e os itens vão numa direção: barra de navegação, botões lado a lado, o topo do card, etiquetas.
- **Grid** quando o **layout** manda e você pensa em linhas e colunas: grade de cards, esqueleto da página, formulário com rótulos alinhados.

Eles se combinam o tempo todo. Na tela de busca: Grid na página, Grid na lista, Flexbox dentro de cada card. Não existe "projeto de Flexbox" ou "projeto de Grid".

Centralizar na horizontal e na vertical, a pergunta de entrevista mais antiga do CSS:

```css
/* Jeito curto, com Grid */
.tela-vazia {
  display: grid;
  place-items: center;  /* atalho pra align-items + justify-items */
  min-height: 100dvh;   /* altura da tela visível */
}

/* Jeito com Flexbox, mesmo resultado */
.tela-vazia {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100dvh;
}
```

> [!warning] Erro comum
> "Centralizei e não ficou no meio da tela na vertical." O contêiner tem a altura do próprio conteúdo, então já está "centralizado" dentro de si mesmo. Sem uma altura (`min-height: 100dvh` pra tela inteira, ou a altura do card), não há espaço vertical pra distribuir. No [[DevTools]], passe o mouse no elemento e veja o tamanho real dele: as etiquetas `flex` e `grid` no painel Elements desenham os eixos e as linhas na página.

## Resumo

- Flexbox é uma dimensão (linha ou coluna); Grid é duas (linhas e colunas). Combine: Grid no layout, Flexbox dentro dos componentes.
- `justify-content` atua no eixo principal e `align-items` no cruzado; com `flex-direction: column`, os eixos trocam.
- `flex: 1` faz o item ocupar o espaço livre; `flex-shrink: 0` impede que ele seja espremido.
- Item flex que não encolhe (texto longo estourando) pede `min-width: 0`.
- `repeat(auto-fill, minmax(min(220px, 100%), 1fr))` faz uma grade responsiva sem media query.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/cards-flex-grid/`.

**Desafio (30 min).** Em `praticas/cards-flex-grid`, crie um `index.html` e um `estilo.css` com a lista de jogadores do Matchmaking: 8 cards, cada um com avatar (um círculo com as iniciais), nick, rank, 3 etiquetas e um botão "Curtir". Coloque um nick bem longo em pelo menos um card e mais etiquetas em outro. Abra o arquivo direto no navegador e use o modo dispositivo do DevTools (`Ctrl+Shift+M` com o DevTools aberto) pra testar larguras.

> [!todo] Pronto quando
> - com 1280px de largura aparecem 4 ou 5 colunas; com 320px, 1 coluna, sem rolagem horizontal;
> - o nick longo termina em "..." e o rank continua visível na direita;
> - as etiquetas quebram de linha quando não cabem;
> - os botões "Curtir" ficam alinhados no rodapé dos cards da mesma linha, mesmo com cards de conteúdo diferente;
> - não existe nenhum `@media` no CSS.

> [!tip]- Dica
> A lista é Grid; o card é Flexbox em coluna; o topo do card é Flexbox em linha. Os cards de uma linha do Grid já ficam da mesma altura (o padrão é esticar); falta empurrar o botão pro fim do card, e uma `margin` automática num item flex come todo o espaço livre daquele lado.

> [!success]- Solução
> ```html
> <!doctype html>
> <html lang="pt-BR">
> <head>
>   <meta charset="utf-8">
>   <meta name="viewport" content="width=device-width, initial-scale=1">
>   <title>Jogadores</title>
>   <link rel="stylesheet" href="estilo.css">
> </head>
> <body>
>   <main class="lista">
>     <article class="card">
>       <div class="card-topo">
>         <span class="avatar">SS</span>
>         <strong class="nick">Sova_do_Sul_main_iniciador_desde_2020</strong>
>         <span class="rank">Ouro 2</span>
>       </div>
>       <ul class="tags">
>         <li>iniciador</li><li>noite</li><li>ranqueada</li>
>       </ul>
>       <button>Curtir</button>
>     </article>
>     <!-- copie o article mais 7 vezes, variando nick e etiquetas -->
>   </main>
> </body>
> </html>
> ```
> ```css
> * { box-sizing: border-box; }
> body { margin: 0; font-family: system-ui, sans-serif; background: #f4f4f5; }
>
> .lista {
>   display: grid;
>   grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
>   gap: 16px;
>   padding: 16px;
> }
>
> .card {
>   display: flex;
>   flex-direction: column;  /* topo, etiquetas e botão empilhados */
>   gap: 12px;
>   padding: 16px;
>   background: #fff;
>   border-radius: 8px;
> }
>
> .card-topo { display: flex; align-items: center; gap: 8px; }
>
> .avatar {
>   flex-shrink: 0;                       /* não espreme o círculo */
>   width: 40px; height: 40px;
>   border-radius: 50%;
>   display: grid; place-items: center;   /* centraliza as iniciais */
>   background: #e4e4e7;
> }
>
> .nick {
>   flex: 1;
>   min-width: 0;                         /* deixa encolher: sem isso, estoura */
>   white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
> }
>
> .rank { flex-shrink: 0; font-size: 0.875rem; }
>
> .tags {
>   display: flex; flex-wrap: wrap; gap: 6px;
>   list-style: none; margin: 0; padding: 0;
> }
> .tags li { padding: 2px 8px; border-radius: 999px; background: #e0e7ff; font-size: 0.75rem; }
>
> .card button { margin-top: auto; }      /* come o espaço livre acima: botão vai pro rodapé */
> ```
> Funciona porque cada camada usa a ferramenta certa: Grid decide quantas colunas cabem, Flexbox arruma cada card. O erro mais comum é esquecer o `min-width: 0` e achar que o `text-overflow` não funciona; o segundo é usar `minmax(220px, 1fr)` puro e ver rolagem horizontal em 320px.

No [[Plataforma de Matchmaking para Duos em Jogos|Matchmaking]], a Etapa 6 (o front-end) usa exatamente essa grade na tela de busca e o Flexbox no card de perfil.

## Me teste

> [!question]- Quando usar Flexbox e quando usar Grid?
> Flexbox pra itens numa direção só, em que o conteúdo define o tamanho (barra, botões, topo de um card). Grid quando você pensa em linhas e colunas ao mesmo tempo (grade de cards, esqueleto da página). Na prática, eles se combinam: Grid no layout, Flexbox dentro dos componentes.

> [!question]- O que `repeat(auto-fill, minmax(220px, 1fr))` faz, e qual o problema dele num celular de 320px?
> Cria quantas colunas couberem, cada uma com no mínimo 220px e esticando até dividir o espaço igualmente. Se a área disponível for menor que 220px, a coluna não cabe e surge rolagem horizontal; `minmax(min(220px, 100%), 1fr)` resolve.

> [!question]- O nick longo está estourando o card mesmo com `overflow: hidden` e `text-overflow: ellipsis`. Por quê, e qual o conserto?
> Item flex tem `min-width: auto` por padrão, então não encolhe abaixo da largura do conteúdo (o texto inteiro, sem quebra). Colocando `min-width: 0` no item, ele pode encolher e as reticências aparecem.

> [!question]+ Um contêiner tem `display: flex; flex-direction: column` e altura definida. Qual propriedade centraliza os itens na vertical?
> - a) `align-items: center`
> - b) `vertical-align: middle`
> - c) `justify-content: center`
> - d) `text-align: center`
>
> > [!check]- Resposta
> > **c)** Em `column`, o eixo principal é o vertical, e `justify-content` atua no eixo principal. A a) é a confusão comum de quem decorou "align = vertical": em coluna, `align-items` centraliza na horizontal.

> [!question]+ Você aplicou `display: grid; place-items: center` no contêiner, mas o conteúdo continua grudado no topo da tela. O que falta?
> - a) Trocar por Flexbox, porque Grid não centraliza na vertical
> - b) Dar altura ao contêiner, como `min-height: 100dvh`
> - c) Adicionar `margin: auto` em todos os filhos
> - d) Colocar `position: absolute` no filho
>
> > [!check]- Resposta
> > **b)** Sem altura definida, o contêiner tem a altura do próprio conteúdo, então não sobra espaço vertical pra centralizar. A a) é falsa: Grid e Flexbox centralizam igualmente bem.

## Consulta rápida

| Propriedade | Onde | O que faz |
|---|---|---|
| `display: flex` / `grid` | pai | liga o Flexbox / o Grid |
| `flex-direction` | pai flex | `row` (padrão) ou `column`; define o eixo principal |
| `justify-content` | pai | alinha no eixo principal |
| `align-items` | pai | alinha no eixo cruzado |
| `gap` | pai | espaço entre itens (flex e grid) |
| `flex-wrap: wrap` | pai flex | deixa os itens quebrarem de linha |
| `flex: 1` | item flex | ocupa o espaço livre |
| `flex-shrink: 0` | item flex | não encolhe |
| `min-width: 0` | item flex | permite encolher abaixo do conteúdo |
| `grid-template-columns` | pai grid | define as colunas (`240px 1fr`, `repeat(...)`) |
| `grid-template-areas` / `grid-area` | pai / item grid | layout por nomes |
| `place-items: center` | pai grid | centraliza nos dois eixos |

- [MDN: Flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout): referência de todas as propriedades, com exemplos pra mexer no navegador.
- [MDN: Grid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout): o guia completo, incluindo linhas nomeadas e posicionamento manual de itens.

## Conexões

**Antes:** [[CSS Básico]] · **Depois:** [[Design Responsivo]] · **Relacionados:** [[Tailwind CSS]], [[HTML Semântico]], [[DevTools]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
