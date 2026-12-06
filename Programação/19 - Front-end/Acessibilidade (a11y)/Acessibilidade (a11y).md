---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[HTML Semântico]]"
  - "[[Vite]]"
proximo: "[[Performance Web]]"
relacionados:
  - "[[CSS Básico]]"
  - "[[Testing Library]]"
  - "[[DevTools]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Acessibilidade (a11y)

> [!abstract] Por que isso importa
> Uma parte grande das pessoas usa a web com alguma limitação: visão baixa, daltonismo, só teclado, leitor de tela, braço quebrado, sol batendo na tela. No Brasil, a Lei Brasileira de Inclusão exige acessibilidade em sites, e empresas grandes avaliam isso no review. A boa notícia: a maior parte vem de graça quando o HTML é bem feito, e o resto são poucos hábitos.

**Ao final, você consegue:**
- fazer uma tela funcionar inteira com teclado, com foco sempre visível;
- garantir contraste suficiente e não depender só de cor pra passar informação;
- usar atributos ARIA no pouco que o HTML não resolve, e testar com Lighthouse e leitor de tela.

## A rampa ao lado da escada

O gancho: acessibilidade é a **rampa ao lado da escada**. Ela é obrigatória pra quem usa cadeira de rodas, e acaba sendo usada por todo mundo: quem empurra carrinho de bebê, quem carrega mala. Na web é igual: legenda ajuda o surdo e quem está no ônibus sem fone; contraste ajuda quem tem visão baixa e quem está no sol. O apelido **a11y** vem de "a", 11 letras, "y".

Quatro hábitos resolvem a maior parte:

## Tudo funciona com teclado

Pegue o mouse, guarde na gaveta, e use a sua tela só com Tab, Shift+Tab, Enter, Espaço e as setas. Tudo que se faz com o mouse precisa dar pra fazer assim.

O que garante isso de graça é o [[HTML Semântico]]: `button`, `a`, `input` e `select` já recebem foco e respondem ao teclado. O que quebra é a `div` clicável. E o foco precisa ser **visível**:

```css
/* Nunca isto sozinho: */
button:focus { outline: none; }

/* Se for mudar o visual do foco, coloque outro no lugar */
button:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
```

> [!warning] Erro comum
> Tirar o contorno de foco porque "fica feio". Quem usa teclado fica perdido, sem saber onde está na página. É um dos erros de acessibilidade mais comuns da web. O `:focus-visible` mostra o foco no teclado e não no clique do mouse, que costuma ser o que o design quer.

## Contraste e cor

Texto precisa de contraste suficiente com o fundo: a referência (WCAG) pede uma razão de pelo menos **4.5:1** pra texto normal. Cinza clarinho em fundo branco é o caso clássico de falha. As [[DevTools]] mostram a razão de contraste ao passar o mouse sobre a cor no painel Styles.

E **nunca use só a cor** pra passar uma informação:

```html
<!-- Só cor: quem é daltônico não distingue -->
<span class="text-red-600">Offline</span>

<!-- Cor e texto (ou ícone) -->
<span class="text-red-600">● Offline</span>
```

## Texto alternativo e rótulos

Imagem com informação tem `alt`; decoração tem `alt=""`. Todo campo tem `label`. Todo botão tem um nome que diz o que faz, mesmo que seja só um ícone:

```html
<!-- O leitor de tela diria só "botão" -->
<button><svg>...</svg></button>

<!-- Agora diz "Curtir Sova_do_Sul, botão" -->
<button aria-label="Curtir Sova_do_Sul"><svg aria-hidden="true">...</svg></button>
```

## ARIA: só pro que o HTML não resolve

ARIA são atributos que dão significado a elementos pra tecnologias assistivas. A primeira regra do ARIA é **não usar ARIA** quando existe um elemento HTML que já faz o trabalho. Os casos em que você vai usar com frequência:

| Atributo | Pra quê |
|---|---|
| `aria-label` | dar nome a um botão só com ícone |
| `aria-live="polite"` | anunciar uma mensagem que aparece sozinha ("Deu match!", "3 resultados") |
| `aria-expanded` | dizer se um menu ou acordeão está aberto |
| `aria-current="page"` | marcar o link da página atual no menu |
| `aria-hidden="true"` | esconder decoração do leitor de tela |

```html
<p aria-live="polite">{{ mensagem }}</p> <!-- o leitor de tela lê quando o texto muda -->
```

> [!warning] Erro comum
> `<div role="button">` em vez de `<button>`. O `role` só **anuncia** "botão"; não dá foco pelo Tab nem faz o Enter funcionar. Você teria que reimplementar tudo à mão. Use o elemento certo.

## Testar

Três camadas, da mais rápida pra mais completa: o **Lighthouse** (aba das DevTools, categoria Accessibility) pega os erros automáticos; a **navegação só com teclado** pega o que a ferramenta não vê; e o **leitor de tela** (NVDA no Windows, grátis, ou o Narrador, com Ctrl+Win+Enter) mostra a experiência real. Na prática, os testes do React com [[Testing Library]] já empurram pra acessibilidade, porque buscam os elementos pelo papel e pelo nome, como o leitor de tela.

## Resumo

- Acessibilidade é a rampa ao lado da escada: obrigatória pra uns, útil pra todo mundo.
- Tudo funciona no teclado, e o foco é sempre visível (`:focus-visible`, nunca só `outline: none`).
- Contraste de pelo menos 4.5:1 no texto, e nunca só a cor pra passar informação.
- `alt` nas imagens, `label` nos campos, nome nos botões de ícone (`aria-label`).
- ARIA só onde o HTML não resolve; teste com Lighthouse, teclado e leitor de tela.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/`.

**Desafio (30 min).** Faça uma auditoria de acessibilidade da tela de busca do Duos. Rode o Lighthouse e corrija tudo que ele apontar. Depois use a tela só com teclado e corrija o que travar. Por fim, ligue o leitor de tela (Narrador ou NVDA) e confira que o botão de curtir diz **qual** jogador vai ser curtido, e que a mensagem "Deu match!" é anunciada quando aparece.

> [!todo] Pronto quando
> - o Lighthouse dá 100 em Accessibility na tela de busca;
> - dá pra filtrar, curtir e chegar nos matches sem mouse, com o foco sempre visível;
> - o leitor de tela anuncia "Curtir <nick>" em cada botão;
> - a mensagem de match é anunciada sem você precisar navegar até ela.

> [!tip]- Dica
> Pra mensagem ser anunciada, o elemento com `aria-live` precisa **já existir** na página antes, vazio; aí você troca só o texto dele. Se o elemento for criado junto com a mensagem, muitos leitores de tela não anunciam.

> [!success]- Solução
> ```tsx
> function CardJogador({ jogador, onCurtir }: { jogador: Jogador; onCurtir: (id: number) => void }) {
>   return (
>     <article>
>       <h3>{jogador.nick}</h3>
>       <p>{jogador.jogo} · {jogador.rank}</p>
>       <button type="button" onClick={() => onCurtir(jogador.id)} aria-label={`Curtir ${jogador.nick}`}>
>         <IconeCoracao aria-hidden="true" /> Curtir
>       </button>
>     </article>
>   );
> }
>
> // Na página: a região de aviso existe desde o começo, só o texto muda
> <p aria-live="polite" className="sr-only">{aviso}</p>
> ```
> A classe `sr-only` (do Tailwind) esconde da tela mas mantém pro leitor de tela. O erro mais comum é renderizar o `<p aria-live>` só quando há aviso (`{aviso && <p aria-live>...}`): ele nasce com o texto e o leitor não anuncia.

## Me teste

> [!question]- Por que tirar o contorno de foco é um problema?
> Porque quem navega pelo teclado deixa de saber em qual elemento está. Se o visual do foco mudar, outro indicador visível precisa ficar no lugar.

> [!question]- Por que não usar só cor pra indicar um estado?
> Porque pessoas daltônicas ou com visão baixa podem não distinguir a cor; a informação precisa vir também em texto ou ícone.

> [!question]- Qual a primeira regra do ARIA?
> Não usar ARIA quando existe um elemento HTML que já faz o trabalho. ARIA só anuncia significado; não dá comportamento como foco ou teclado.

> [!question]- Por que o [[HTML Semântico]] já resolve boa parte da acessibilidade?
> Porque elementos como `button`, `a`, `label` e `nav` já trazem foco, comportamento de teclado e significado pro leitor de tela, sem nenhum código a mais.

> [!question]+ Um botão tem só um ícone de coração. O que o leitor de tela precisa pra anunciar algo útil?
> - a) Nada: o ícone já basta
> - b) Um `aria-label` dizendo a ação, como "Curtir Sova_do_Sul"
> - c) Trocar por uma `div` com `role="button"`
> - d) Uma cor mais forte no ícone
>
> > [!check]- Resposta
> > **b)** Sem texto, o leitor de tela anuncia só "botão". O `aria-label` dá o nome da ação. A `div` com role (c) perderia o foco e o teclado que o `button` já tem.

## Conexões

**Antes:** [[HTML Semântico]], [[Vite]] · **Depois:** [[Performance Web]] · **Relacionados:** [[CSS Básico]], [[Testing Library]], [[DevTools]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
