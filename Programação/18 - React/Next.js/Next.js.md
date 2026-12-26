---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Testing Library]]"
  - "[[Roteamento no Front-end]]"
  - "[[React]]"
proximo: "[[Servidor HTTP com Node.js]]"
relacionados:
  - "[[Vite]]"
  - "[[Performance Web]]"
  - "[[Deploy]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Next.js

> [!abstract] Por que isso importa
> Next.js é o framework React mais pedido em vagas, e a documentação oficial do React o cita como forma de começar um projeto. Ele resolve o que o React puro com Vite não resolve: páginas que chegam prontas do servidor (boas pra busca do Google e pra primeira carga), rotas criadas por pastas e código de servidor no mesmo projeto. Você não precisa dele pro Duos, mas precisa saber o que ele muda pra ler um projeto Next e decidir quando usar.

**Ao final, você consegue:**
- explicar a diferença entre renderizar no navegador e no servidor, e quando cada uma vale;
- criar rotas pelo App Router (pastas e `page.tsx`);
- distinguir Server Components de Client Components e saber quando usar `"use client"`.

## O restaurante que já entrega montado

O gancho: um app React com Vite é um **kit de montar**: o navegador recebe um HTML quase vazio e o JavaScript, e **monta** a página lá. O Next pode entregar o **prato já montado**: o servidor gera o HTML com o conteúdo, e o navegador mostra na hora; o JavaScript chega depois só pra deixar a página interativa.

| | React com Vite (SPA) | Next.js |
|---|---|---|
| primeira carga | HTML vazio, depois monta | HTML com conteúdo |
| SEO (Google) | pior, o conteúdo vem do JS | bom, o conteúdo está no HTML |
| rotas | você configura (React Router) | pelas pastas |
| código de servidor | outro projeto (a API) | no mesmo projeto |
| deploy | arquivos estáticos em qualquer lugar | precisa de um servidor Node (ou de uma plataforma que rode Next) |

Regra prática: área logada, painel, ferramenta interna (como o Duos), em que SEO não importa, React com Vite resolve com menos complexidade. Site público que precisa aparecer no Google (blog, loja, landing page), o Next vale o custo.

## Rotas são pastas

No **App Router**, cada pasta dentro de `app/` é um pedaço da URL, e o arquivo `page.tsx` é a página:

```text
app/
  layout.tsx              layout comum (html, body, menu)
  page.tsx                "/"
  busca/
    page.tsx              "/busca"
  perfil/
    [id]/
      page.tsx            "/perfil/7"  (pasta entre colchetes = parâmetro)
  api/
    jogadores/
      route.ts            "GET /api/jogadores" (um endpoint de API)
```

```tsx
// app/perfil/[id]/page.tsx
export default async function Perfil({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jogador = await db.jogador.findUnique({ where: { id: Number(id) } }); // roda no servidor
  if (!jogador) notFound();
  return <h1>{jogador.nick}</h1>;
}
```

Repare: o componente é `async` e acessa o banco **direto**. Isso é um Server Component.

## Server Components e Client Components

No App Router, todo componente é, por padrão, um **Server Component**: roda só no servidor, pode ser `async`, acessar banco e segredos, e o código dele **não vai** pro navegador. Mas ele não pode ter interatividade: nada de `useState`, `useEffect` ou `onClick`.

Quando precisa de interação, marque o arquivo com `"use client"` no topo:

```tsx
// app/busca/BotaoCurtir.tsx
"use client";
import { useState } from "react";

export function BotaoCurtir({ id }: { id: number }) {
  const [curtido, setCurtido] = useState(false);
  return <button onClick={() => setCurtido(true)}>{curtido ? "Curtido" : "Curtir"}</button>;
}
```

A estratégia: deixe a página como Server Component (busca os dados) e torne cliente só as **folhas** interativas (o botão, o formulário).

> [!warning] Erro comum
> Colocar `"use client"` no topo da página inteira "porque deu erro de `useState`". Funciona, mas joga fora a vantagem do Next: tudo vira JavaScript no navegador de novo. Extraia só a parte interativa pra um componente cliente.

> [!warning] Erro comum
> Usar um segredo num componente cliente. Tudo que está num arquivo `"use client"` vai pro navegador. No Next, só variáveis com o prefixo `NEXT_PUBLIC_` chegam no cliente, a mesma ideia do `VITE_` ([[Vite]]); a chave do banco fica só nos Server Components e nas rotas de API.

## Resumo

- Vite entrega um kit de montar no navegador; o Next pode entregar o prato montado pelo servidor.
- Next vale pra sites públicos que precisam de SEO e primeira carga rápida; painéis logados vão bem com Vite.
- App Router: pastas são a URL, `page.tsx` é a página, `[id]` é parâmetro, `route.ts` é um endpoint.
- Por padrão, Server Component: roda no servidor, pode acessar o banco, sem interatividade.
- `"use client"` só nas folhas interativas; segredos nunca em componente cliente.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Next.js ou React com Vite? (a) a loja de uma marca de roupas, que precisa aparecer no Google; (b) o painel interno de uma empresa, só pra funcionários logados; (c) o blog técnico pessoal.
2. Que URL cada arquivo cria? `app/matches/page.tsx`, `app/jogos/[slug]/page.tsx`, `app/api/curtidas/route.ts`.
3. Um componente usa `useState` e dá erro no Next. Quais são as duas formas de resolver, e qual é a melhor?
4. Por que um Server Component pode usar a senha do banco e um Client Component não?
5. Uma página de perfil mostra os dados do jogador e tem um botão de curtir. Como dividir em Server e Client Components?

> [!success]- Gabarito
> 1. (a) Next (SEO e primeira carga); (b) React com Vite (sem SEO, mais simples); (c) Next, ou um gerador de site estático.
> 2. `/matches`; `/jogos/valorant` (qualquer slug); o endpoint `/api/curtidas` (POST, GET... conforme as funções exportadas).
> 3. Pôr `"use client"` na página inteira, ou extrair a parte com estado pra um componente cliente. A segunda é melhor: o resto continua no servidor.
> 4. Porque o código do Server Component roda só no servidor e não vai pro navegador; o do Client Component é enviado ao navegador, onde qualquer um pode ler.
> 5. A página é Server Component (busca o jogador e renderiza os dados); o botão de curtir é um Client Component pequeno, recebendo o id por prop.

## Me teste

> [!question]- Qual a principal diferença entre renderizar no navegador e no servidor?
> No navegador, o HTML chega vazio e o JavaScript monta a página; no servidor, o HTML já chega com o conteúdo, o que melhora a primeira carga e o SEO.

> [!question]- Como se cria a rota `/perfil/7` no App Router?
> Com o arquivo `app/perfil/[id]/page.tsx`; a pasta entre colchetes vira o parâmetro `id`.

> [!question]- O que um Server Component pode fazer que um Client Component não pode, e vice-versa?
> O Server Component pode ser `async`, acessar banco e segredos, e não envia o código ao navegador. O Client Component pode ter estado, efeitos e eventos (`onClick`).

> [!question]- Que regra de variáveis de ambiente do [[Vite]] tem equivalente no Next?
> Só variáveis com prefixo (`VITE_` no Vite, `NEXT_PUBLIC_` no Next) chegam ao código do navegador, e tudo que chega lá é público.

> [!question]+ Pra qual destes projetos o Next.js traz mais vantagem sobre React com Vite?
> - a) Um painel administrativo interno
> - b) Uma loja online que depende de aparecer no Google
> - c) Um jogo que roda todo no navegador
> - d) Uma extensão do Chrome
>
> > [!check]- Resposta
> > **b)** SEO e primeira carga rápida são o ponto forte da renderização no servidor. No painel interno (a), ninguém busca pelo Google e o Vite é mais simples.

## Conexões

**Antes:** [[Testing Library]], [[Roteamento no Front-end]], [[React]] · **Depois:** [[Servidor HTTP com Node.js]] · **Relacionados:** [[Vite]], [[Performance Web]], [[Deploy]]
