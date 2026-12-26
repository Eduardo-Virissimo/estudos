---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Estado Global no React]]"
  - "[[Estado e Hooks]]"
  - "[[Fetch API]]"
proximo: "[[Roteamento no Front-end]]"
relacionados:
  - "[[Cache]]"
  - "[[Paginação e Filtros]]"
  - "[[Retry, Timeout e Fallback]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# TanStack Query

> [!abstract] Por que isso importa
> Buscar dados com `useEffect` na mão funciona pra uma tela, e vira um problema quando o app cresce: duas telas buscam a mesma coisa duas vezes, os dados ficam velhos depois de uma mudança, e todo componente repete o trio carregando/erro/dados. TanStack Query (antes chamado React Query) resolve isso e está em boa parte dos projetos React profissionais. Depois de usar, você não volta a buscar dados com `useEffect`.

**Ao final, você consegue:**
- buscar dados com `useQuery` e mostrar carregando, erro e resultado;
- explicar a chave da query, o cache e quando os dados são considerados velhos;
- alterar dados com `useMutation` e invalidar o cache pra tela se atualizar.

## A geladeira com etiqueta de validade

O gancho: TanStack Query é uma **geladeira com etiqueta de validade**. Cada dado do servidor fica guardado com um nome (a **chave**) e uma data. Quando um componente pede, a geladeira entrega na hora o que tem; se a etiqueta diz que está velho, ela entrega o que tem **e** vai buscar um fresco no mercado, trocando quando chegar.

```tsx
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

const queryClient = new QueryClient();
// main.tsx
<QueryClientProvider client={queryClient}><App /></QueryClientProvider>
```

```tsx
function ListaJogadores({ jogo }: { jogo: string }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["jogadores", { jogo }],          // o nome na geladeira
    queryFn: () => buscarJogadores(jogo),       // como buscar no mercado
  });

  if (isPending) return <p>Carregando...</p>;
  if (isError) return <p>Não deu pra carregar. <button onClick={() => refetch()}>Tentar de novo</button></p>;
  if (data.length === 0) return <p>Nenhum jogador com esses filtros.</p>;
  return <ul>{data.map((j) => <li key={j.id}>{j.nick}</li>)}</ul>;
}

async function buscarJogadores(jogo: string): Promise<Jogador[]> {
  const r = await fetch(`/api/jogadores?${new URLSearchParams({ jogo })}`);
  if (!r.ok) throw new Error(`status ${r.status}`);   // a query só sabe que falhou se você lançar
  return r.json();
}
```

Compare com o `useEffect` da nota [[Estado e Hooks]]: sem estado de carregando, sem `AbortController`, sem limpeza. Tudo isso vem pronto.

> [!warning] Erro comum
> A `queryFn` não lançar erro em resposta 404 ou 500. O `fetch` não rejeita nesses casos ([[Fetch API]]), então a query acha que deu certo e guarda a página de erro como dado. Confira o `r.ok` e lance.

## A chave é o endereço na geladeira

A `queryKey` identifica o dado. Tudo que muda o resultado entra na chave:

```tsx
["jogadores", { jogo: "valorant" }]   // uma entrada
["jogadores", { jogo: "lol" }]        // outra entrada
["jogador", 7]                        // o perfil do jogador 7
```

Quando o `jogo` muda, a chave muda, e a query busca sozinha. Se outro componente usar a mesma chave, recebe o **mesmo** dado do cache, sem uma segunda requisição.

## Velho, mas não jogado fora

Dois tempos controlam a geladeira:

- **`staleTime`** (padrão: 0): por quanto tempo o dado é **fresco**. Fresco, não busca de novo. Velho, entrega o que tem e busca em segundo plano.
- **`gcTime`** (padrão: 5 min): quanto tempo um dado que ninguém está usando fica guardado antes de ir pro lixo.

Com `staleTime` 0, o dado é recarregado ao montar o componente, ao voltar pra aba do navegador e ao reconectar a internet. Pra dados que mudam pouco (a lista de jogos suportados), aumente: `staleTime: 5 * 60_000`. A ideia de fresco e velho é a mesma de qualquer [[Cache]].

E a query tenta de novo sozinha quando falha (3 vezes, com espera crescente), o mesmo padrão de [[Retry, Timeout e Fallback]].

## Mudar dados: useMutation e invalidar

Pra criar, alterar ou apagar, use `useMutation`. Depois que der certo, **invalide** as queries afetadas: a geladeira marca como velhas e busca de novo.

```tsx
const queryClient = useQueryClient();

const curtir = useMutation({
  mutationFn: (id: number) => fetch(`/api/jogadores/${id}/curtidas`, { method: "POST" }).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<{ match: boolean }>;
  }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["matches"] });  // a lista de matches pode ter mudado
  },
});

<button disabled={curtir.isPending} onClick={() => curtir.mutate(jogador.id)}>Curtir</button>
```

> [!warning] Erro comum
> Fazer a mutação e esquecer de invalidar: a API salvou, mas a tela mostra o dado velho do cache até a pessoa recarregar. Sempre pergunte "quais listas esta mudança afeta?" e invalide as chaves delas. Invalidar `["jogadores"]` também invalida todas as chaves que começam com ela, como `["jogadores", { jogo: "lol" }]`.

## Resumo

- TanStack Query é a geladeira com etiqueta de validade: guarda os dados do servidor por chave e busca de novo quando ficam velhos.
- `useQuery` com `queryKey` e `queryFn` dá `data`, `isPending`, `isError` e `refetch`, sem `useEffect`.
- Tudo que muda o resultado entra na chave; mesma chave em dois lugares, uma requisição só.
- `staleTime` diz por quanto tempo o dado é fresco; falhas são tentadas de novo sozinhas.
- `useMutation` pra alterar, e `invalidateQueries` nas listas afetadas.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/src/`.

**Desafio (35 min).** Troque a busca feita com `useEffect` por TanStack Query: a lista de jogadores com `useQuery` (chave com o jogo e o nick), e o curtir com `useMutation`, invalidando a lista de matches. Instale o `@tanstack/react-query-devtools` e use-o pra ver o cache.

> [!todo] Pronto quando
> - não existe mais `useEffect` com `fetch` na tela de busca;
> - trocar de jogo e voltar mostra a lista na hora, vinda do cache, e atualiza em segundo plano;
> - curtir atualiza a página de matches sem recarregar;
> - nas devtools da query, você vê uma entrada por combinação de jogo e nick.

> [!tip]- Dica
> Junte com o `useDebounce` da nota anterior: `const nick = useDebounce(texto, 300)` e a chave `["jogadores", { jogo, nick }]`. Pra não buscar com o campo vazio, use `enabled: nick.length > 0`.

> [!success]- Solução
> ```tsx
> export function BuscaJogadores() {
>   const [texto, setTexto] = useState("");
>   const [jogo, setJogo] = useState("valorant");
>   const nick = useDebounce(texto.trim(), 300);
>
>   const jogadores = useQuery({
>     queryKey: ["jogadores", { jogo, nick }],
>     queryFn: () => buscarJogadores({ jogo, nick }),
>     enabled: nick.length > 0,
>   });
>
>   const queryClient = useQueryClient();
>   const curtir = useMutation({
>     mutationFn: curtirJogador,
>     onSuccess: () => queryClient.invalidateQueries({ queryKey: ["matches"] }),
>   });
>
>   return (
>     <>
>       {/* campos de nick e jogo */}
>       {jogadores.isPending && nick && <p>Carregando...</p>}
>       {jogadores.isError && <p>Não deu pra buscar.</p>}
>       {jogadores.data?.map((j) => (
>         <CardJogador key={j.id} jogador={j} onCurtir={(id) => curtir.mutate(id)} />
>       ))}
>     </>
>   );
> }
> ```
> Repare no `isPending && nick`: com `enabled: false`, a query fica pendente pra sempre (nunca buscou), e sem o `&& nick` a tela mostraria "Carregando..." com o campo vazio. Esse é o erro mais comum ao usar `enabled`.

## Me teste

> [!question]- O que a `queryKey` faz?
> Identifica o dado no cache. Tudo que muda o resultado entra nela; quando ela muda, a query busca de novo, e componentes com a mesma chave compartilham o mesmo dado.

> [!question]- O que significa um dado estar "stale" (velho)?
> Que passou o `staleTime`: a query continua mostrando o dado, mas busca de novo em segundo plano na próxima oportunidade (montar, voltar pra aba, reconectar).

> [!question]- Por que invalidar queries depois de uma mutação?
> Porque o cache ainda tem os dados de antes da mudança; invalidar marca como velhos e faz buscar de novo, atualizando a tela.

> [!question]- Por que a `queryFn` precisa conferir `r.ok`, pensando no que você viu em [[Fetch API]]?
> Porque o `fetch` não rejeita em 404 ou 500; sem lançar um erro, a query trataria a resposta de erro como sucesso e guardaria no cache.

> [!question]+ Dois componentes na mesma tela usam `useQuery({ queryKey: ["matches"], ... })`. Quantas requisições saem ao abrir a tela?
> - a) Duas, uma por componente
> - b) Uma, compartilhada pelos dois
> - c) Nenhuma, até alguém clicar
> - d) Depende do `gcTime`
>
> > [!check]- Resposta
> > **b)** Mesma chave é o mesmo dado: a TanStack Query faz uma requisição e entrega o resultado aos dois. É a deduplicação que, com `useEffect`, você teria de fazer na mão.

## Conexões

**Antes:** [[Estado Global no React]], [[Estado e Hooks]], [[Fetch API]] · **Depois:** [[Roteamento no Front-end]] · **Relacionados:** [[Cache]], [[Paginação e Filtros]], [[Retry, Timeout e Fallback]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
