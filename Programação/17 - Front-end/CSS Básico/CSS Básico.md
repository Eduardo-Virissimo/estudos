---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[HTML Semântico]]"
proximo: "[[Flexbox e Grid]]"
relacionados:
  - "[[DevTools]]"
  - "[[Tailwind CSS]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# CSS Básico

> [!abstract] Por que isso importa
> "Por que esse estilo não pega?" e "de onde veio essa margem?" são as duas perguntas que mais fazem dev perder tempo no front-end. Elas têm resposta em três ideias: seletores, cascata com especificidade, e o box model. Mesmo usando Tailwind ou uma biblioteca de componentes, quando algo fica torto, é esse conhecimento que você usa pra descobrir por quê.

**Ao final, você consegue:**
- escrever seletores e prever qual regra vence quando duas mexem no mesmo elemento;
- explicar o box model e por que `box-sizing: border-box` muda o tamanho final;
- descobrir de onde vem um estilo usando as DevTools.

## A caixa de presente

O gancho: **todo elemento é uma caixa de presente**. Dentro, o conteúdo; em volta, o enchimento (`padding`); depois, o papel de presente (`border`); e por fora, o espaço até a próxima caixa na prateleira (`margin`). Isso é o **box model**, e é a resposta pra metade dos "por que está desalinhado".

```css
.card {
  width: 300px;
  padding: 16px;           /* enchimento: entre o conteúdo e a borda */
  border: 2px solid #ccc;  /* o papel */
  margin: 24px;            /* espaço por fora, até o vizinho */
}
```

Quanto esse card ocupa de largura? Por padrão (`content-box`), o `width` vale **só pro conteúdo**: 300 + 16 + 16 + 2 + 2 = **336px**. Isso surpreende todo mundo, e por isso quase todo projeto começa com:

```css
*, *::before, *::after { box-sizing: border-box; }
```

Com `border-box`, o `width: 300px` já **inclui** padding e borda: o card tem 300px e ponto. Muito mais fácil de prever.

> [!warning] Erro comum
> Duas `margin` verticais encostadas não se somam: a maior "engole" a menor. Um `h2` com `margin-bottom: 24px` seguido de um `p` com `margin-top: 16px` dá 24px de espaço, não 40px. Isso se chama *margin collapse* e só acontece na vertical, entre blocos.

## Seletores: escolhendo quem recebe o estilo

```css
p { }                    /* toda tag p */
.card { }                /* todo elemento com class="card" */
#principal { }           /* o elemento com id="principal" */
nav a { }                /* todo a dentro de um nav (descendente) */
.card > h3 { }           /* h3 filho direto de .card */
button:hover { }         /* botão com o mouse em cima */
input:focus-visible { }  /* campo focado pelo teclado */
a[href^="http"] { }      /* links que começam com http */
```

No dia a dia, você estiliza quase tudo por **classe**. Id e tag ficam pra casos específicos.

## Cascata e especificidade: quem vence

Quando duas regras mexem na mesma propriedade do mesmo elemento, o navegador decide por três critérios, nesta ordem:

1. **Importância**: `!important` vence o resto (e é por isso que você quase nunca deve usar).
2. **Especificidade**: o seletor mais específico vence.
3. **Ordem**: empatou? A regra que vem **depois** no CSS vence.

A especificidade é uma pontuação. Pense em três colunas, comparadas da esquerda pra direita:

| Seletor | id | classe, atributo, pseudo-classe | tag |
|---|---|---|---|
| `p` | 0 | 0 | 1 |
| `.card p` | 0 | 1 | 1 |
| `#principal p` | 1 | 0 | 1 |
| `.card.destaque p` | 0 | 2 | 1 |

```css
#principal p { color: blue; }  /* (1, 0, 1) */
.card.destaque p { color: red; } /* (0, 2, 1) */
```

O texto fica **azul**: um id vence qualquer quantidade de classes, porque a primeira coluna é comparada antes.

> [!warning] Erro comum
> Resolver o "meu estilo não pega" com `!important`. Funciona agora e cria uma guerra: o próximo estilo que precisar vencer esse também vai precisar de `!important`. A solução é descobrir **qual regra está vencendo** (DevTools, abaixo) e escrever um seletor do mesmo peso, mais abaixo no arquivo.

## Herança e unidades

Algumas propriedades **passam de pai pra filho**: cor e fonte, principalmente. Por isso você define `font-family` e `color` no `body` uma vez, e tudo herda. Já `margin`, `padding`, `border` e `width` não herdam.

As unidades que você mais vai usar:

| Unidade | É relativa a | Bom pra |
|---|---|---|
| `px` | nada (fixa) | bordas, detalhes |
| `rem` | o tamanho da fonte do `html` (normalmente 16px) | fonte, espaçamentos |
| `%` | o elemento pai | larguras |
| `vh` / `vw` | a altura / largura da tela | seções de tela cheia |

Use `rem` pra fonte: se a pessoa aumentar o tamanho do texto no navegador, a página acompanha.

## Descobrir de onde vem um estilo

Nas [[DevTools]], clique no elemento (aba Elements). O painel **Styles** mostra todas as regras que se aplicam, da que vence pra que perde, com as perdedoras **riscadas**. O painel **Computed** mostra o valor final de cada propriedade e um desenho do box model com os números de margin, border e padding. Com esses dois, todo "de onde veio isso?" se resolve em segundos.

## Resumo

- Todo elemento é uma caixa de presente: conteúdo, padding (enchimento), border (papel) e margin (espaço até o vizinho).
- Use `box-sizing: border-box` em tudo, pra largura incluir padding e borda.
- Quem vence: `!important`, depois especificidade (id > classe > tag), depois a ordem no arquivo.
- Cor e fonte herdam; margin, padding e width não. Fonte em `rem`.
- No painel Styles, as regras riscadas são as que perderam; o Computed mostra o valor final.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), no arquivo `web/prototipo/busca.css`.

**Desafio (35 min).** Estilize o protótipo da nota [[HTML Semântico]] só com CSS puro: `border-box` em tudo, fonte e cor no `body`, os cards de jogador com padding, borda arredondada e margem entre eles, e um estado de foco visível nos botões e campos. Depois provoque um conflito de propósito (duas regras dando cor diferente ao título do card) e use o painel Styles pra provar qual venceu e por quê, sem usar `!important`.

> [!todo] Pronto quando
> - os cards têm a largura que você definiu, conferida no painel Computed;
> - Tab mostra claramente qual elemento está focado;
> - você explica o conflito provocado pela especificidade, mostrando a regra riscada;
> - não há nenhum `!important` no arquivo.

> [!tip]- Dica
> Pra foco visível, use `:focus-visible` (aparece no teclado e não no clique do mouse): `button:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }`. Nunca tire o `outline` sem colocar outra marca no lugar.

> [!success]- Solução
> ```css
> *, *::before, *::after { box-sizing: border-box; }
> body { margin: 0; font-family: system-ui, sans-serif; color: #1f2937; line-height: 1.5; }
> main { max-width: 40rem; margin: 0 auto; padding: 1rem; }
>
> article {
>   padding: 1rem;
>   border: 1px solid #d1d5db;
>   border-radius: 0.5rem;
>   margin-bottom: 1rem;
> }
> article h3 { margin: 0 0 0.25rem; }
>
> button, select { font: inherit; padding: 0.5rem 1rem; }
> button:focus-visible, select:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
> ```
> O erro mais comum é o `font: inherit` faltando: botões e campos não herdam a fonte do `body` por padrão, e ficam com a fonte do sistema, menor e diferente.

## Me teste

> [!question]- Quais são as camadas do box model, de dentro pra fora?
> Conteúdo, padding, border e margin.

> [!question]- O que o `box-sizing: border-box` muda?
> Faz o `width` e o `height` incluírem o padding e a borda, então o elemento tem exatamente o tamanho declarado.

> [!question]- Como o navegador decide entre duas regras que mudam a mesma propriedade?
> Primeiro pelo `!important`, depois pela especificidade (id vence classe, classe vence tag) e, empatando, pela ordem: a que vem depois vence.

> [!question]- Por que as tags semânticas de [[HTML Semântico]] deixam o CSS mais simples?
> Porque dá pra estilizar pela estrutura (`nav a`, `article h3`) em vez de inventar e espalhar uma classe pra cada elemento.

> [!question]+ Um `div` tem `width: 200px`, `padding: 20px` e `border: 5px`, sem mudar o `box-sizing`. Qual a largura total na tela?
> - a) 200px
> - b) 225px
> - c) 250px
> - d) 240px
>
> > [!check]- Resposta
> > **c)** No padrão `content-box`, o width vale só pro conteúdo: 200 + 20 + 20 + 5 + 5 = 250px. Com `border-box`, seria 200px (a).

## Conexões

**Antes:** [[HTML Semântico]] · **Depois:** [[Flexbox e Grid]] · **Relacionados:** [[DevTools]], [[Tailwind CSS]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
