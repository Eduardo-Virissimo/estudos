---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Flexbox e Grid]]"
  - "[[CSS Básico]]"
proximo: "[[Tailwind CSS]]"
relacionados:
  - "[[DevTools]]"
  - "[[Performance Web]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Design Responsivo

> [!abstract] Por que isso importa
> A maior parte dos acessos a um site hoje vem do celular. Um layout pensado só no monitor vira, no celular, texto minúsculo, rolagem pros lados e botão que o dedo não acerta. Todo desafio técnico de front-end é avaliado também no celular, e "responsivo" está em toda descrição de vaga. O projeto do Estágio 4 tem isso como requisito obrigatório.

**Ao final, você consegue:**
- configurar a viewport e escrever CSS mobile first com media queries;
- adaptar um layout de uma coluna pra várias com Flexbox e Grid, sem media query quando dá;
- testar no modo de dispositivo das DevTools e evitar os erros que quebram no celular.

## A água que toma a forma do copo

O gancho: um layout responsivo é **água**, que toma a forma do copo onde você coloca (o celular, o tablet, o monitor), em vez de um bloco de gelo de tamanho fixo que não cabe no copo pequeno. Pra isso, três peças: a viewport, medidas flexíveis e media queries.

**1. A viewport.** Sem esta linha no `head`, o celular finge ter uma tela de 980px e encolhe a página inteira:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

**2. Medidas flexíveis.** Em vez de `width: 960px`, use `max-width` e porcentagem:

```css
main { width: 100%; max-width: 64rem; margin: 0 auto; padding: 1rem; }
img { max-width: 100%; height: auto; } /* a imagem nunca passa da largura do pai */
```

**3. Media queries**, que aplicam um CSS só a partir de uma largura.

## Mobile first: comece pelo pequeno

**Mobile first** é escrever o CSS base pro celular e **acrescentar** coisas conforme a tela cresce, com `min-width`:

```css
/* Base: celular, uma coluna */
.resultados { display: grid; gap: 1rem; }

/* A partir de 40rem (~640px): duas colunas */
@media (min-width: 40rem) {
  .resultados { grid-template-columns: repeat(2, 1fr); }
}

/* A partir de 64rem (~1024px): três colunas e filtros na lateral */
@media (min-width: 64rem) {
  .pagina-busca { display: grid; grid-template-columns: 16rem 1fr; }
  .resultados { grid-template-columns: repeat(3, 1fr); }
}
```

Por que começar pelo celular? Porque o layout de uma coluna é o mais simples, e acrescentar colunas é mais fácil que tirar. Escrever pro desktop e depois "consertar" no celular gera um monte de regras desfazendo outras.

Os **breakpoints** (as larguras de corte) devem sair do conteúdo: aumente a janela até o layout ficar ruim e ponha o corte ali. Os valores acima são só pontos de partida comuns.

## Responsivo sem media query

O Grid e o Flexbox já se adaptam sozinhos em muitos casos ([[Flexbox e Grid]]):

```css
/* Quantos cards de no mínimo 16rem couberem, preenchendo a linha */
.resultados {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
```

Uma linha resolve celular, tablet e desktop. E com `clamp`, até a fonte acompanha a tela, sem pular: `font-size: clamp(1.5rem, 4vw, 2.5rem)` (nunca menor que 1.5rem, nunca maior que 2.5rem).

## Os erros que quebram no celular

> [!warning] Erro comum
> Largura fixa em algum lugar (`width: 500px` num card, uma tabela larga, um texto longo sem quebra). Um único elemento mais largo que a tela gera rolagem horizontal na página inteira. Nas DevTools, procure o elemento que "vaza" da tela; use `max-width: 100%`, `overflow-x: auto` pra tabelas, e `overflow-wrap: anywhere` pra textos sem espaço (URLs longas).

> [!warning] Erro comum
> Alvo de toque pequeno demais. O dedo é bem menos preciso que o mouse: botões e links precisam de uma área de pelo menos uns 44px de altura e espaço entre eles. Um link minúsculo colado no outro funciona no desktop e é inutilizável no celular.

Teste sempre no **modo de dispositivo** das [[DevTools]] (Ctrl+Shift+M), passando por várias larguras, e, quando der, no seu celular de verdade (na mesma rede Wi-Fi, abra o endereço que o Vite mostra como `Network`).

## Resumo

- Responsivo é água que toma a forma do copo: medidas flexíveis em vez de tamanho fixo.
- Sem a meta `viewport`, o celular encolhe a página inteira.
- Mobile first: CSS base pro celular e `@media (min-width: ...)` acrescentando pra telas maiores.
- `repeat(auto-fill, minmax(...))` e `clamp()` resolvem muito sem media query.
- Um elemento mais largo que a tela gera rolagem horizontal; alvos de toque precisam de uns 44px.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), no protótipo `web/prototipo/`.

**Desafio (35 min).** Deixe o protótipo da busca responsivo, mobile first: no celular, filtros em cima e uma coluna de cards; no tablet, dois cards por linha; no desktop, filtros numa coluna lateral fixa e três cards por linha. Coloque um card com um nick enorme sem espaços (`OJogadorComUmNickGiganteQueNaoAcabaNunca`) e garanta que ele não quebra o layout.

> [!todo] Pronto quando
> - em 360px de largura não existe rolagem horizontal, nem com o nick gigante;
> - o layout muda em duas larguras, testadas no modo de dispositivo das DevTools;
> - os botões têm pelo menos 44px de altura no celular;
> - o CSS base (sem media query) é o do celular.

> [!tip]- Dica
> Comece com a janela estreita, escreva o layout de uma coluna, e só então vá alargando até o layout pedir mudança. Pro nick gigante, `overflow-wrap: anywhere` no título do card.

> [!success]- Solução
> ```css
> .pagina-busca { display: grid; gap: 1rem; padding: 1rem; }
> .resultados { display: grid; gap: 1rem; }
> article h3 { overflow-wrap: anywhere; }
> button { min-height: 44px; }
>
> @media (min-width: 40rem) {
>   .resultados { grid-template-columns: repeat(2, 1fr); }
> }
> @media (min-width: 64rem) {
>   .pagina-busca { grid-template-columns: 16rem 1fr; align-items: start; }
>   .filtros { position: sticky; top: 1rem; }
>   .resultados { grid-template-columns: repeat(3, 1fr); }
> }
> ```
> O erro mais comum é testar só no tamanho "iPhone" do modo de dispositivo. Arraste a largura devagar de 320px até 1400px: é nas larguras do meio que o layout costuma quebrar.

## Me teste

> [!question]- Pra que serve a meta tag `viewport`?
> Pra o navegador do celular usar a largura real da tela, em vez de fingir uma tela larga e encolher a página inteira.

> [!question]- O que é mobile first, e por que começar pelo celular?
> Escrever o CSS base pro celular e acrescentar regras com `min-width` pras telas maiores. Começar pelo simples (uma coluna) e acrescentar é mais fácil que escrever pro desktop e desfazer.

> [!question]- O que costuma causar rolagem horizontal no celular?
> Um elemento mais largo que a tela: largura fixa, imagem sem `max-width`, tabela larga ou texto longo sem espaços.

> [!question]- Como o Grid de [[Flexbox e Grid]] deixa uma lista de cards responsiva sem media query?
> Com `grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr))`: cabem quantos cards de no mínimo 16rem couberem na linha, e o número de colunas se ajusta sozinho.

> [!question]+ Num CSS mobile first, como é a media query que muda o layout em telas grandes?
> - a) `@media (max-width: 1024px)`
> - b) `@media (min-width: 64rem)`
> - c) `@media (orientation: portrait)`
> - d) Não usa media query
>
> > [!check]- Resposta
> > **b)** No mobile first, a base é o celular, e as media queries com `min-width` acrescentam regras a partir de uma largura. O `max-width` (a) é típico de quem começou pelo desktop e está desfazendo regras pras telas menores.

## Conexões

**Antes:** [[Flexbox e Grid]], [[CSS Básico]] · **Depois:** [[Tailwind CSS]] · **Relacionados:** [[DevTools]], [[Performance Web]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
