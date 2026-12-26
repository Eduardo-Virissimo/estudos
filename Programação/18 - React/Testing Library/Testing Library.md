---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Roteamento no Front-end]]"
  - "[[Vitest]]"
  - "[[Mocks e Stubs]]"
proximo: "[[Next.js]]"
relacionados:
  - "[[Testes E2E com Playwright]]"
  - "[[Acessibilidade (a11y)]]"
  - "[[Testes Automatizados]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Testing Library

> [!abstract] Por que isso importa
> Componentes React têm lógica: o botão que muda de texto, o formulário que mostra erro, a lista que filtra. Testar isso só com o Playwright é lento; testar olhando o estado interno do componente quebra a cada refatoração. A Testing Library fica no meio: renderiza o componente rápido, dentro do [[Vitest]], e testa **como o usuário usa**. É o padrão de teste de componentes React no mercado.

**Ao final, você consegue:**
- renderizar um componente num teste e encontrar elementos pelo papel e pelo texto;
- simular cliques e digitação com `user-event` e conferir o resultado;
- testar estados assíncronos (carregando, erro) com `findBy` e a API simulada.

## Testar pela frente da loja

O gancho: a Testing Library testa pela **frente da loja**, não pelos fundos. Você não abre o componente pra ver se a variável `curtido` virou `true`; você olha a tela como um cliente: o botão agora diz "Curtido"? É a mesma ideia do [[Testes E2E com Playwright|Playwright]], só que num componente isolado e em milissegundos.

```bash
npm install -D @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

```ts
// vite.config.ts (ou vitest.config.ts)
test: { environment: "jsdom", setupFiles: ["./src/teste-setup.ts"] }
// src/teste-setup.ts
import "@testing-library/jest-dom/vitest";   // asserções como toBeInTheDocument
```

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

test("curtir muda o texto do botão e avisa o pai", async () => {
  const user = userEvent.setup();
  const onCurtir = vi.fn();
  render(<CardJogador jogador={{ id: 7, nick: "Sova_do_Sul", jogo: "Valorant", rank: "Ouro 2" }} onCurtir={onCurtir} />);

  await user.click(screen.getByRole("button", { name: /curtir/i }));

  expect(onCurtir).toHaveBeenCalledWith(7);
  expect(screen.getByRole("button", { name: /curtido/i })).toBeInTheDocument();
});
```

## Encontrar como o usuário encontra

As buscas seguem uma ordem de preferência, da mais parecida com o usuário pra menos:

1. `getByRole("button", { name: "Salvar" })`: papel e nome acessível. A primeira escolha quase sempre.
2. `getByLabelText("Nick")`: campos de formulário.
3. `getByText("Nenhum jogador encontrado")`: textos.
4. `getByTestId("...")`: último recurso, quando nada visível identifica o elemento.

E três variações de cada busca:

| Prefixo | Se não achar | Use quando |
|---|---|---|
| `getBy` | lança erro | o elemento deve estar lá **agora** |
| `queryBy` | devolve `null` | quer provar que **não** está lá |
| `findBy` | espera (até ~1 s) e lança | o elemento vai aparecer **depois** (assíncrono) |

```tsx
expect(screen.queryByText("Carregando...")).not.toBeInTheDocument();
expect(await screen.findByText("Sova_do_Sul")).toBeInTheDocument();
```

> [!warning] Erro comum
> `expect(screen.getByText("Erro")).not.toBeInTheDocument()`. O `getBy` lança erro **antes** do `expect`, então o teste falha justamente quando o elemento não está lá. Pra provar ausência, use `queryBy`.

## Interagir com user-event

O `user-event` simula o usuário de verdade: `click` dispara foco, mousedown, mouseup e click; `type` digita letra por letra. Sempre com `await`:

```tsx
const user = userEvent.setup();
await user.type(screen.getByLabelText("Nick"), "ab");
await user.click(screen.getByRole("button", { name: "Salvar" }));
expect(await screen.findByText("Mínimo de 3")).toBeInTheDocument();
```

## Componentes que buscam dados

Componente que usa a API precisa de uma resposta controlada no teste. O jeito mais simples é simular o `fetch` com `vi.spyOn` ([[Mocks e Stubs]]); e se ele usa TanStack Query ou o roteador, embrulhe nos provedores:

```tsx
function renderizar(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); // sem retry: o erro aparece na hora
  return render(<QueryClientProvider client={client}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);
}

test("mostra mensagem quando a API falha", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 500 }));
  renderizar(<ListaJogadores jogo="lol" />);
  expect(await screen.findByText(/não deu pra carregar/i)).toBeInTheDocument();
});
```

> [!info]- Aprofundamento: MSW
> Em projetos maiores, o MSW (*Mock Service Worker*) simula a API no nível da rede: você descreve "GET /api/jogadores devolve isto", e qualquer `fetch` do código recebe essa resposta, sem simular função nenhuma. Os mesmos simuladores servem pros testes e pra rodar o front sem a API pronta.

> [!warning] Erro comum
> Testar detalhes de implementação: conferir o estado interno, quantas vezes o componente renderizou, ou o nome de uma classe CSS. O teste quebra a cada refatoração sem nada ter mudado pro usuário. Pergunte: "o usuário perceberia essa diferença?". Se não, não teste.

## Resumo

- Testing Library testa pela frente da loja: o que o usuário vê e faz, não o estado interno.
- Busque por papel e nome (`getByRole`), depois rótulo e texto; `testid` é o último recurso.
- `getBy` deve estar lá, `queryBy` pra provar ausência, `findBy` pra o que aparece depois.
- `user-event` simula o usuário de verdade, sempre com `await`.
- API simulada (`vi.spyOn(fetch)` ou MSW) e provedores em volta; QueryClient sem retry nos testes.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/src/`, com arquivos `*.test.tsx` ao lado dos componentes.

**Desafio (40 min).** Escreva testes pra três componentes do Duos: (1) `CardJogador`: curtir chama o `onCurtir` com o id e o botão muda; (2) o formulário de perfil: enviar vazio mostra os erros, e o nick "admin" mostra o erro da API; (3) a lista de jogadores: mostra carregando, depois os jogadores, e mostra a mensagem de erro quando a API devolve 500.

> [!todo] Pronto quando
> - `npx vitest` roda os testes e todos passam;
> - nenhum teste usa `getByTestId` nem classe CSS;
> - os testes de ausência usam `queryBy`;
> - mudar o texto de um botão faz o teste correspondente falhar.

> [!tip]- Dica
> No teste do erro da API do formulário, a função `salvarPerfil` simulada demora 1 segundo; o `findBy` espera só 1 segundo por padrão. Ou reduza a espera da função falsa no teste, ou passe a função como prop e use `vi.fn().mockResolvedValue(409)`.

> [!success]- Solução
> ```tsx
> test("enviar vazio mostra os erros de cada campo", async () => {
>   const user = userEvent.setup();
>   render(<CriarPerfil salvar={vi.fn()} />);
>   await user.click(screen.getByRole("button", { name: /criar perfil/i }));
>   expect(await screen.findByText("Mínimo de 3")).toBeInTheDocument();
>   expect(screen.getByText("Escolha um jogo")).toBeInTheDocument();
> });
>
> test("nick em uso mostra o erro da API no campo", async () => {
>   const user = userEvent.setup();
>   render(<CriarPerfil salvar={vi.fn().mockResolvedValue(409)} />);
>   await user.type(screen.getByLabelText("Nick"), "admin");
>   await user.selectOptions(screen.getByLabelText("Jogo"), "valorant");
>   await user.selectOptions(screen.getByLabelText("Região"), "br");
>   await user.selectOptions(screen.getByLabelText("Estilo"), "casual");
>   await user.click(screen.getByRole("button", { name: /criar perfil/i }));
>   expect(await screen.findByText("Esse nick já está em uso")).toBeInTheDocument();
> });
>
> test("lista mostra carregando e depois os jogadores", async () => {
>   vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([{ id: 1, nick: "Sova_do_Sul", jogo: "lol", rank: "Ouro" }]));
>   renderizar(<ListaJogadores jogo="lol" />);
>   expect(screen.getByText("Carregando...")).toBeInTheDocument();
>   expect(await screen.findByText("Sova_do_Sul")).toBeInTheDocument();
>   expect(screen.queryByText("Carregando...")).not.toBeInTheDocument();
> });
> ```
> Passar `salvar` como prop deixa o formulário fácil de testar: é a [[Dependency Injection]] aplicada a componentes. O erro mais comum é esquecer o `await` no `user.click`, e a asserção rodar antes do clique terminar.

## Me teste

> [!question]- Qual a diferença entre `getBy`, `queryBy` e `findBy`?
> `getBy` lança erro se não achar agora; `queryBy` devolve `null` (bom pra provar ausência); `findBy` espera o elemento aparecer, pra conteúdo assíncrono.

> [!question]- Por que preferir `getByRole` a `getByTestId`?
> Porque encontra o elemento como o usuário e o leitor de tela encontram, pelo papel e pelo nome; se o teste não acha, provavelmente a acessibilidade também está ruim.

> [!question]- Por que desligar o retry da TanStack Query nos testes?
> Porque, com as três tentativas padrão e a espera entre elas, o estado de erro demora a aparecer e o `findBy` desiste antes.

> [!question]- Que ideia de [[Mocks e Stubs]] permite testar a lista sem a API de verdade?
> Substituir a dependência externa por um dublê controlado: simular o `fetch` pra devolver a resposta que o teste precisa, inclusive erros.

> [!question]+ Você quer provar que a mensagem "Erro ao carregar" **não** aparece. Qual linha usar?
> - a) `expect(screen.getByText("Erro ao carregar")).not.toBeInTheDocument()`
> - b) `expect(screen.queryByText("Erro ao carregar")).not.toBeInTheDocument()`
> - c) `expect(await screen.findByText("Erro ao carregar")).toBeNull()`
> - d) `expect(screen.getByTestId("erro")).toBeFalsy()`
>
> > [!check]- Resposta
> > **b)** O `queryBy` devolve `null` quando não acha, e o `expect` confere. O `getBy` (a) lança erro antes do `expect` quando o elemento não existe; o `findBy` (c) espera e lança.

## Conexões

**Antes:** [[Roteamento no Front-end]], [[Vitest]], [[Mocks e Stubs]] · **Depois:** [[Next.js]] · **Relacionados:** [[Testes E2E com Playwright]], [[Acessibilidade (a11y)]], [[Testes Automatizados]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
