---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[DevTools]]"
proximo: "[[CSS Básico]]"
relacionados:
  - "[[Acessibilidade (a11y)]]"
  - "[[DOM e Eventos]]"
  - "[[Markdown]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# HTML Semântico

> [!abstract] Por que isso importa
> Uma página feita só de `<div>` funciona na tela e quebra em todo o resto: o leitor de tela não sabe onde está o menu, o Google não sabe qual é o título, e o botão que é uma `div` não funciona com Enter. Em entrevista de front-end, "o que é HTML semântico?" é pergunta certa, e no React você continua escrevendo HTML o tempo todo, só que dentro do JSX.

**Ao final, você consegue:**
- estruturar uma página com `header`, `nav`, `main`, `section`, `article` e `footer`;
- escolher entre `button` e `a`, e montar um formulário com `label` ligado a cada campo;
- explicar o que a semântica muda pra acessibilidade e pra busca.

## A planta da casa

O gancho: o HTML é a **planta da casa**, que diz o que cada cômodo **é** (cozinha, quarto, banheiro). O CSS é a decoração. Uma planta onde tudo se chama "cômodo" funciona até o dia em que alguém precisa achar o banheiro no escuro. A `<div>` é o "cômodo genérico"; as tags semânticas dizem o que cada parte é.

```html
<body>
  <header>
    <a href="/">Duos</a>
    <nav aria-label="Principal">
      <a href="/busca">Buscar</a>
      <a href="/matches">Matches</a>
    </nav>
  </header>

  <main>
    <h1>Encontre seu duo</h1>
    <section aria-labelledby="titulo-filtros">
      <h2 id="titulo-filtros">Filtros</h2>
      <!-- formulário de busca -->
    </section>
    <section aria-labelledby="titulo-resultados">
      <h2 id="titulo-resultados">Jogadores</h2>
      <article>
        <h3>Sova_do_Sul</h3>
        <p>Valorant · Ouro 2 · noite</p>
      </article>
    </section>
  </main>

  <footer>Feito pra estudar</footer>
</body>
```

| Tag | O que é |
|---|---|
| `header` / `footer` | cabeçalho e rodapé (da página ou de uma seção) |
| `nav` | um bloco de links de navegação |
| `main` | o conteúdo principal; **um** por página |
| `section` | uma parte temática, com um título |
| `article` | algo que faz sentido sozinho (um card de jogador, um post) |
| `h1` a `h6` | títulos em ordem: um `h1`, depois `h2`, sem pular nível |

O leitor de tela permite pular direto pro `main`, listar os títulos e ir de `nav` em `nav`. Com `div`, nada disso existe.

## Botão é botão, link é link

A regra que mais aparece em code review: **`button` faz uma ação, `a` leva pra outro lugar**.

```html
<!-- Errado: div fingindo ser botão -->
<div class="botao" onclick="curtir()">Curtir</div>

<!-- Certo -->
<button type="button" onclick="curtir()">Curtir</button>
<a href="/jogadores/7">Ver perfil</a>
```

O `<button>` de graça vem com: foco pelo Tab, clique pelo Enter e pela barra de espaço, e é anunciado como "botão" pelo leitor de tela. A `div` não tem nada disso, e quem usa teclado simplesmente não consegue curtir.

> [!warning] Erro comum
> `<button>` dentro de um `<form>` sem `type`: o padrão é `type="submit"`, então um botão "Cancelar" dentro do formulário **envia** o formulário. Sempre coloque `type="button"` nos botões que não enviam.

## Formulários: cada campo com o seu rótulo

```html
<form action="/sessoes" method="post">
  <label for="email">E-mail</label>
  <input id="email" name="email" type="email" autocomplete="email" required>

  <label for="senha">Senha</label>
  <input id="senha" name="senha" type="password" autocomplete="current-password" required minlength="8">

  <button type="submit">Entrar</button>
</form>
```

O `for` do `label` aponta pro `id` do campo: clicar no texto foca o campo, e o leitor de tela lê "E-mail" quando o campo recebe o foco. O `type="email"` abre o teclado com `@` no celular, e `required`/`minlength` dão validação de graça no navegador (que **não** substitui a validação no servidor). O `autocomplete` deixa o gerenciador de senhas preencher.

> [!warning] Erro comum
> Usar o `placeholder` no lugar do `label`. O texto some quando a pessoa começa a digitar, então ela esquece o que o campo pedia, e muitos leitores de tela não o anunciam como rótulo. O `placeholder` é só um exemplo de preenchimento.

## Imagens e o que vem de brinde

Toda `<img>` tem `alt`: o texto que substitui a imagem pra quem não a vê. Se a imagem é só decoração, `alt=""` (vazio) diz ao leitor de tela pra pular.

```html
<img src="/avatares/7.png" alt="Avatar de Sova_do_Sul">
<img src="/enfeite.svg" alt="">
```

O brinde da semântica não é só acessibilidade ([[Acessibilidade (a11y)]]): buscadores entendem melhor a página (SEO), o modo leitor do navegador funciona, e o CSS fica mais simples, porque você estiliza `nav a` em vez de inventar classes pra tudo.

## Resumo

- O HTML é a planta da casa: diz o que cada parte é; `div` é o cômodo genérico, use quando nenhuma tag diz melhor.
- `header`, `nav`, `main` (um só), `section`, `article`, `footer` e títulos em ordem, sem pular nível.
- `button` faz ação, `a` leva pra outro lugar; `div` clicável não funciona no teclado.
- Todo campo tem um `label` ligado pelo `for`; `placeholder` não é rótulo.
- Toda imagem tem `alt`; decoração leva `alt=""`.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), num arquivo `web/prototipo/busca.html`.

**Desafio (35 min).** Antes do React, faça em HTML puro a tela de busca do Duos: cabeçalho com o nome e a navegação, um formulário de filtros (jogo, região, estilo, com `select` e `label`) e uma lista de três cards de jogador. Nada de CSS ainda. Depois navegue pela página **só com o teclado** (Tab, Shift+Tab, Enter, setas) e, no Chrome, rode o Lighthouse na categoria Acessibilidade.

> [!todo] Pronto quando
> - a página usa `header`, `nav`, `main` e um `article` por jogador, com um `h1` só;
> - todo campo tem `label` com `for`, e clicar no texto foca o campo;
> - dá pra preencher os filtros e "curtir" um jogador só com o teclado;
> - o Lighthouse dá nota de acessibilidade 100 (ou você sabe explicar cada item que faltou).

> [!tip]- Dica
> Pra conferir a estrutura, abra as DevTools → aba Elements e veja a árvore, ou use o painel "Accessibility" do Chrome, que mostra como o leitor de tela enxerga cada elemento.

> [!success]- Solução
> ```html
> <!doctype html>
> <html lang="pt-BR">
> <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Buscar duo · Duos</title></head>
> <body>
>   <header>
>     <a href="/">Duos</a>
>     <nav aria-label="Principal"><a href="/busca" aria-current="page">Buscar</a> <a href="/matches">Matches</a></nav>
>   </header>
>   <main>
>     <h1>Encontre seu duo</h1>
>     <form role="search">
>       <label for="jogo">Jogo</label>
>       <select id="jogo" name="jogo"><option>Valorant</option><option>League of Legends</option></select>
>       <label for="regiao">Região</label>
>       <select id="regiao" name="regiao"><option>BR</option><option>NA</option></select>
>       <button type="submit">Buscar</button>
>     </form>
>     <section aria-labelledby="t-res">
>       <h2 id="t-res">Jogadores</h2>
>       <article>
>         <h3>Sova_do_Sul</h3>
>         <p>Valorant · Ouro 2 · joga à noite</p>
>         <button type="button">Curtir</button>
>       </article>
>     </section>
>   </main>
> </body>
> </html>
> ```
> O erro mais comum é esquecer o `lang="pt-BR"` no `html`: o leitor de tela tenta ler o português com pronúncia de inglês, e o Lighthouse acusa.

## Me teste

> [!question]- O que é HTML semântico?
> Usar a tag que diz o que o conteúdo é (`nav`, `main`, `button`, `article`), em vez de `div` e `span` pra tudo, pra navegador, leitor de tela e buscador entenderem a estrutura.

> [!question]- Quando usar `button` e quando usar `a`?
> `button` pra executar uma ação na página (curtir, enviar, abrir um menu); `a` pra levar a outro lugar (outra página, outra rota).

> [!question]- Por que um botão dentro de um formulário precisa de `type="button"` às vezes?
> Porque o tipo padrão de um `button` num formulário é `submit`; um botão "Cancelar" sem `type="button"` envia o formulário.

> [!question]- Que ferramenta das [[DevTools]] mostra como o leitor de tela enxerga a página?
> O painel Accessibility (ou a árvore de acessibilidade) na aba Elements, e o relatório de acessibilidade do Lighthouse.

> [!question]+ Qual é o jeito certo de dar um rótulo a um campo de e-mail?
> - a) `<input placeholder="E-mail">`
> - b) `<label for="email">E-mail</label><input id="email" type="email">`
> - c) `<div>E-mail</div><input>`
> - d) `<input title="E-mail">`
>
> > [!check]- Resposta
> > **b)** O `label` ligado pelo `for` ao `id` é anunciado pelo leitor de tela e, ao ser clicado, foca o campo. O placeholder (a) some ao digitar e não é um rótulo de verdade.

## Consulta rápida

| Precisa de | Use |
|---|---|
| o conteúdo principal | `main` (um por página) |
| um grupo de links de navegação | `nav` |
| um card que faz sentido sozinho | `article` |
| uma ação | `button type="button"` |
| ir pra outra página | `a href` |
| rótulo de campo | `label for` + `id` |

- [MDN: Elementos HTML](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element): a lista de todas as tags, com o significado e quando usar cada uma.

## Conexões

**Antes:** [[DevTools]] · **Depois:** [[CSS Básico]] · **Relacionados:** [[Acessibilidade (a11y)]], [[DOM e Eventos]], [[Markdown]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
