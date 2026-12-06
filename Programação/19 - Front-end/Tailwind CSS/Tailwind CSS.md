---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Design Responsivo]]"
  - "[[CSS Básico]]"
proximo: "[[DOM e Eventos]]"
relacionados:
  - "[[Componentes e Props]]"
  - "[[Vite]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Tailwind CSS

> [!abstract] Por que isso importa
> Tailwind é a forma mais comum de estilizar projetos React novos, e aparece em boa parte das vagas de front-end e full stack. Ele assusta à primeira vista (o HTML fica cheio de classes), mas resolve um problema real: CSS que cresce sem controle e nomes de classe inventados que ninguém lembra. Quem entende o CSS por baixo aprende Tailwind numa tarde.

**Ao final, você consegue:**
- estilizar componentes com classes utilitárias de espaçamento, cor, tipografia e layout;
- fazer o layout responsivo e os estados (hover, foco) com prefixos;
- organizar classes repetidas em componentes, em vez de copiar a mesma lista em todo lugar.

## Lego de estilo

O gancho: Tailwind é um **kit de peças de Lego de CSS**. Cada classe é uma peça pequena que faz uma coisa só (`p-4` é padding, `text-lg` é tamanho de fonte, `flex` é display flex), e você monta o visual encaixando peças direto no HTML, sem escrever arquivo CSS.

```html
<!-- CSS tradicional: inventa um nome e escreve o estilo em outro arquivo -->
<article class="card-jogador">...</article>

<!-- Tailwind: o estilo está nas classes -->
<article class="rounded-lg border border-gray-300 p-4 shadow-sm">
  <h3 class="text-lg font-semibold">Sova_do_Sul</h3>
  <p class="text-sm text-gray-600">Valorant · Ouro 2 · noite</p>
  <button class="mt-3 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
    Curtir
  </button>
</article>
```

Cada classe é uma propriedade de CSS que você já conhece ([[CSS Básico]]): `p-4` é `padding: 1rem`, `mt-3` é `margin-top: 0.75rem`, `rounded-lg` é um `border-radius`. As vantagens aparecem com o projeto crescendo: você não inventa nomes, não procura em qual arquivo está o estilo, e apagar o componente apaga o estilo junto (não sobra CSS morto).

## A escala: poucas opções, de propósito

Os números não são pixels soltos: seguem uma **escala** em que cada passo é 0.25rem (4px). `p-1` é 4px, `p-2` é 8px, `p-4` é 16px, `p-8` é 32px. As cores também vêm em escala (`gray-100` clarinho até `gray-900` quase preto).

Isso é uma limitação útil: com menos opções, o visual fica consistente sozinho. Em vez de cada tela ter 13px, 14px e 15px de espaçamento, tudo usa os mesmos degraus.

## Responsivo e estados com prefixos

Os prefixos aplicam uma classe só numa condição. Os de tamanho são **mobile first**, como as media queries com `min-width` ([[Design Responsivo]]):

```html
<!-- 1 coluna no celular, 2 a partir de sm (640px), 3 a partir de lg (1024px) -->
<section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

<!-- estados -->
<button class="bg-blue-600 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-800 disabled:opacity-50">
```

`sm:`, `md:`, `lg:` e `xl:` são as larguras; `hover:`, `focus-visible:`, `disabled:` e `dark:` são os estados.

> [!warning] Erro comum
> Montar o nome da classe com texto dinâmico: `` `bg-${cor}-600` ``. O Tailwind gera o CSS lendo o seu código atrás das classes **escritas por inteiro**; uma classe montada em tempo de execução não aparece lá, e o estilo simplesmente não existe. Escreva as classes completas e escolha entre elas: `cor === "erro" ? "bg-red-600" : "bg-blue-600"`.

## Não repita: extraia componentes

O medo comum é copiar a mesma lista de 10 classes em todo botão. A solução no React é o **componente**: a lista fica num lugar só ([[Componentes e Props]]).

```tsx
function Botao({ className = "", ...props }: React.ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50 ${className}`}
    />
  );
}
```

Agora todo botão do projeto é `<Botao>`, e mudar o estilo é mexer num lugar. O `className` recebido é **somado** às classes do botão (`<Botao className="mt-3">`), em vez de substituí-las: por isso ele é separado dos outros props e o `className` final vem depois do `{...props}`.

## Instalar no Vite

No Tailwind 4, a instalação num projeto [[Vite]] é curta:

```bash
npm install tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({ plugins: [react(), tailwindcss()] });
```

```css
/* src/index.css */
@import "tailwindcss";
```

> [!info]- Aprofundamento: versão 3 x versão 4
> No Tailwind 3, que você ainda vai ver em muitos projetos e tutoriais, a configuração ficava num `tailwind.config.js` e o CSS começava com três linhas `@tailwind base; @tailwind components; @tailwind utilities;`. As classes do dia a dia são praticamente as mesmas. Confira a versão no `package.json` antes de seguir um tutorial.

## Resumo

- Tailwind é Lego de estilo: cada classe é uma propriedade de CSS, montada direto no HTML.
- A escala de espaçamento (degraus de 4px) e de cores deixa o visual consistente sozinho.
- Prefixos: `sm:`/`md:`/`lg:` são mobile first; `hover:`, `focus-visible:` e `disabled:` são estados.
- Nunca monte nome de classe com texto dinâmico: escreva as classes completas.
- Lista de classes repetida vira componente, não cópia.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/`.

**Desafio (30 min).** Num projeto Vite com React (crie com `npm create vite@latest web -- --template react-ts` se ainda não tiver), instale o Tailwind e refaça o card de jogador e a grade de resultados do protótipo só com classes utilitárias: responsivo (1, 2 e 3 colunas), com hover e foco visível no botão. Extraia o botão num componente `Botao`.

> [!todo] Pronto quando
> - não existe nenhum arquivo `.css` com estilo seu além do `@import "tailwindcss"`;
> - a grade muda de 1 pra 2 e 3 colunas conforme a largura;
> - Tab mostra o foco no botão Curtir;
> - todo botão da tela usa o componente `Botao`.

> [!tip]- Dica
> Instale a extensão "Tailwind CSS IntelliSense" no VS Code: ela completa os nomes das classes e mostra o CSS de cada uma ao passar o mouse, o que acelera muito o aprendizado.

> [!success]- Solução
> ```tsx
> function CardJogador({ nick, jogo, rank }: { nick: string; jogo: string; rank: string }) {
>   return (
>     <article className="rounded-lg border border-gray-300 p-4 shadow-sm">
>       <h3 className="text-lg font-semibold [overflow-wrap:anywhere]">{nick}</h3>
>       <p className="text-sm text-gray-600">{jogo} · {rank}</p>
>       <Botao type="button" className="mt-3">Curtir</Botao>
>     </article>
>   );
> }
>
> export function Resultados({ jogadores }: { jogadores: { id: number; nick: string; jogo: string; rank: string }[] }) {
>   return (
>     <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
>       {jogadores.map((j) => <CardJogador key={j.id} {...j} />)}
>     </section>
>   );
> }
> ```
> Repare que o `Botao` recebeu `className="mt-3"` e continuou azul: é porque ele soma a classe recebida às dele. O erro mais comum é escrever `<button className="..." {...props}>`: o `className` que vem nos props sobrescreve a lista inteira, e o botão perde o estilo.

## Me teste

> [!question]- O que é uma classe utilitária?
> Uma classe que aplica uma propriedade de CSS só, como `p-4` (padding) ou `text-lg` (tamanho da fonte), montada direto no HTML em vez de um estilo escrito num arquivo separado.

> [!question]- Por que a escala de espaçamento ajuda o visual?
> Porque limita as opções a degraus fixos (4px, 8px, 16px...), e o projeto inteiro fica com espaçamentos consistentes sem ninguém precisar combinar.

> [!question]- Por que `` `text-${cor}-600` `` não funciona no Tailwind?
> Porque o Tailwind gera o CSS lendo as classes escritas por inteiro no código; uma classe montada em tempo de execução não é encontrada, e o estilo dela não existe.

> [!question]- Como o `sm:` do Tailwind se relaciona com o mobile first de [[Design Responsivo]]?
> É uma media query com `min-width`: sem prefixo vale pro celular, e `sm:grid-cols-2` acrescenta as duas colunas a partir de 640px.

> [!question]+ O mesmo conjunto de 12 classes aparece em 30 botões. O que fazer?
> - a) Continuar copiando, é o jeito do Tailwind
> - b) Criar um componente `Botao` com as classes num lugar só
> - c) Voltar pro CSS tradicional
> - d) Usar `!important` em todas
>
> > [!check]- Resposta
> > **b)** No React, a reutilização de estilo vem do componente. Copiar (a) espalha a mesma decisão em 30 lugares, e mudar o botão vira caça ao tesouro.

## Conexões

**Antes:** [[Design Responsivo]], [[CSS Básico]] · **Depois:** [[DOM e Eventos]] · **Relacionados:** [[Componentes e Props]], [[Vite]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
