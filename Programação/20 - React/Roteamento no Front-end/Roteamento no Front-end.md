---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[TanStack Query]]"
  - "[[Componentes e Props]]"
proximo: "[[Testing Library]]"
relacionados:
  - "[[Autenticação]]"
  - "[[Deploy]]"
  - "[[Next.js]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Roteamento no Front-end

> [!abstract] Por que isso importa
> Uma aplicação React é uma página só (SPA), mas o usuário espera várias "páginas": `/busca`, `/perfil/7`, `/matches`, com o botão voltar funcionando e links que dá pra compartilhar. O roteador faz isso. Todo app com mais de uma tela usa um, e as rotas protegidas (só pra quem está logado) são pergunta certa em entrevista de front-end.

**Ao final, você consegue:**
- configurar rotas com React Router, incluindo um layout comum e página 404;
- ler parâmetros da URL (`/perfil/:id`) e da query string (`?jogo=lol`);
- proteger rotas que exigem login e navegar pelo código depois de uma ação.

## O mapa do shopping

O gancho: o roteador é o **mapa do shopping**. O endereço (a URL) diz em qual loja você está, e o mapa decide qual componente aparece. Trocar de loja não sai do shopping (a página não recarrega): só troca o que está na vitrine.

```tsx
import { createBrowserRouter, RouterProvider } from "react-router";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,              // cabeçalho e menu comuns a todas
    errorElement: <PaginaErro />,
    children: [
      { index: true, element: <Inicio /> },        // "/"
      { path: "busca", element: <Busca /> },        // "/busca"
      { path: "perfil/:id", element: <Perfil /> },  // "/perfil/7"
      { path: "*", element: <NaoEncontrada /> },    // qualquer outra: 404
    ],
  },
]);

// main.tsx
<RouterProvider router={router} />
```

O `Layout` mostra o que é comum e marca onde entra a página da vez com `<Outlet />`:

```tsx
function Layout() {
  return (
    <>
      <header>
        <NavLink to="/busca">Buscar</NavLink> <NavLink to="/matches">Matches</NavLink>
      </header>
      <main><Outlet /></main>
    </>
  );
}
```

> [!warning] Erro comum
> Usar `<a href="/busca">` pra navegar dentro do app. A tag `a` comum recarrega a página inteira: o estado se perde e tudo é baixado de novo. Dentro do app, use `<Link to="/busca">` (ou `NavLink`, que marca o link ativo com `aria-current="page"`). O `<a>` fica pra links externos.

## Parâmetros: a URL carrega dados

Dois jeitos de pôr dados na URL:

```tsx
// /perfil/7: parte do caminho, pra identificar O recurso
function Perfil() {
  const { id } = useParams();                  // "7" (sempre texto)
  const perfil = useQuery({ queryKey: ["jogador", id], queryFn: () => buscarJogador(Number(id)) });
  // ...
}

// /busca?jogo=lol&regiao=br: query string, pra filtros e opções
function Busca() {
  const [params, setParams] = useSearchParams();
  const jogo = params.get("jogo") ?? "todos";
  return <select value={jogo} onChange={(e) => setParams({ jogo: e.target.value })}>...</select>;
}
```

Guardar os filtros na URL (em vez de num `useState`) tem um ganho enorme: dá pra copiar o link e mandar pra alguém, o botão voltar desfaz o filtro, e recarregar a página não perde nada.

## Rotas protegidas

Algumas telas só fazem sentido logado. Um componente de guarda decide: se tem usuário, mostra; se não, manda pro login, lembrando de onde veio.

```tsx
function RotaProtegida() {
  const { usuario } = useSessao();
  const local = useLocation();
  if (!usuario) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />;
  return <Outlet />;
}

// nas rotas
{ element: <RotaProtegida />, children: [
  { path: "matches", element: <Matches /> },
  { path: "perfil/editar", element: <EditarPerfil /> },
]}
```

Depois do login, navegue pelo código pra onde a pessoa queria ir:

```tsx
const navigate = useNavigate();
const de = (useLocation().state as { de?: string } | null)?.de ?? "/busca";
async function aoEntrar() { await entrar(); navigate(de, { replace: true }); }
```

> [!warning] Erro comum
> Achar que a rota protegida protege os dados. Ela só esconde a **tela**; qualquer um chama a API direto. Quem protege os dados é a API, conferindo o token em cada requisição ([[Autenticação]]).

## O 404 do servidor

Em produção, se alguém abre `seusite.com/perfil/7` direto, o servidor procura um arquivo `perfil/7` que não existe e devolve 404. A SPA precisa que o servidor devolva o `index.html` pra **qualquer** caminho, e o roteador resolve no navegador. Cada plataforma de [[Deploy]] tem a configuração pra isso (um *rewrite* pra `/index.html`).

## Resumo

- O roteador é o mapa do shopping: a URL escolhe o componente, sem recarregar a página.
- Rotas com `children`, um `Layout` com `<Outlet />` e uma rota `*` pra 404.
- Navegue com `<Link>`/`NavLink`, nunca `<a>` dentro do app.
- `useParams` pro recurso (`/perfil/:id`), `useSearchParams` pros filtros (`?jogo=lol`): link compartilhável.
- Rota protegida esconde a tela; quem protege os dados é a API. Em produção, o servidor devolve o `index.html` pra todo caminho.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/src/`.

**Desafio (35 min).** Monte as rotas do Duos: `/` (início), `/busca` (com jogo e região na query string), `/perfil/:id`, `/entrar`, e as protegidas `/matches` e `/perfil/editar`. Um `Layout` com o menu, o link ativo marcado, e uma página 404. Use a sessão falsa do [[Estado Global no React]] (um botão "Entrar" que define um usuário fixo).

> [!todo] Pronto quando
> - filtrar na busca muda a URL, e colar essa URL numa aba nova abre com os mesmos filtros;
> - abrir `/matches` deslogado leva pro `/entrar`, e entrar leva de volta pro `/matches`;
> - o botão voltar do navegador desfaz uma troca de filtro;
> - `/qualquer-coisa` mostra a página 404 com o menu.

> [!tip]- Dica
> Pra mudar só um filtro sem apagar os outros: `setParams((p) => { p.set("jogo", valor); return p; })`. O `setParams({ jogo })` substitui a query string inteira.

> [!success]- Solução
> ```tsx
> const router = createBrowserRouter([
>   {
>     path: "/",
>     element: <Layout />,
>     children: [
>       { index: true, element: <Inicio /> },
>       { path: "busca", element: <Busca /> },
>       { path: "perfil/:id", element: <Perfil /> },
>       { path: "entrar", element: <Entrar /> },
>       { element: <RotaProtegida />, children: [
>         { path: "matches", element: <Matches /> },
>         { path: "perfil/editar", element: <EditarPerfil /> },
>       ]},
>       { path: "*", element: <NaoEncontrada /> },
>     ],
>   },
> ]);
>
> function Busca() {
>   const [params, setParams] = useSearchParams();
>   const jogo = params.get("jogo") ?? "todos";
>   const regiao = params.get("regiao") ?? "br";
>   function mudar(chave: string, valor: string) {
>     setParams((p) => { p.set(chave, valor); return p; });
>   }
>   return (
>     <>
>       <select value={jogo} onChange={(e) => mudar("jogo", e.target.value)}>...</select>
>       <select value={regiao} onChange={(e) => mudar("regiao", e.target.value)}>...</select>
>       <ListaJogadores jogo={jogo} regiao={regiao} />
>     </>
>   );
> }
> ```
> Repare que `perfil/editar` vem antes de `perfil/:id` só por clareza: o React Router escolhe a rota mais específica sozinho, então `/perfil/editar` nunca cai como `id = "editar"`. O erro mais comum é guardar os filtros em `useState` e na URL ao mesmo tempo, e os dois ficarem diferentes.

## Me teste

> [!question]- Por que usar `<Link>` em vez de `<a>` pra navegar dentro do app?
> Porque o `<a>` recarrega a página inteira, perdendo o estado e baixando tudo de novo; o `<Link>` só troca o componente, sem recarregar.

> [!question]- Quando usar parâmetro de rota (`/perfil/:id`) e quando usar query string (`?jogo=lol`)?
> Parâmetro de rota pra identificar o recurso; query string pra filtros, ordem e opções que mudam a visão do mesmo recurso.

> [!question]- Por que uma SPA dá 404 ao abrir `/perfil/7` direto em produção, e como resolver?
> Porque o servidor procura um arquivo nesse caminho e não acha. A solução é configurar o servidor pra devolver o `index.html` em qualquer caminho, e o roteador decide no navegador.

> [!question]- Por que a rota protegida não substitui a checagem do token na API, segundo [[Autenticação]]?
> Porque ela só esconde a tela no navegador; qualquer pessoa pode chamar a API direto, então a API precisa conferir quem está pedindo em cada requisição.

> [!question]+ Onde guardar os filtros da busca pra que o link possa ser compartilhado?
> - a) Num `useState`
> - b) No localStorage
> - c) Na query string da URL
> - d) Num Context
>
> > [!check]- Resposta
> > **c)** Só a URL viaja com o link. `useState` (a) e Context (d) somem ao recarregar, e o localStorage (b) fica só no navegador de quem filtrou.

## Conexões

**Antes:** [[TanStack Query]], [[Componentes e Props]] · **Depois:** [[Testing Library]] · **Relacionados:** [[Autenticação]], [[Deploy]], [[Next.js]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
