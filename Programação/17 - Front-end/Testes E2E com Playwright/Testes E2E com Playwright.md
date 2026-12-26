---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Performance Web]]"
  - "[[Testes Automatizados]]"
  - "[[Acessibilidade (a11y)]]"
proximo: "[[React]]"
relacionados:
  - "[[Testing Library]]"
  - "[[CI e CD com GitHub Actions]]"
  - "[[Testes de Integração]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Testes E2E com Playwright

> [!abstract] Por que isso importa
> Os testes unitários conferem as peças; o teste **ponta a ponta** (*end-to-end*, E2E) confere se o produto funciona do jeito que o usuário usa: abre o navegador, clica, digita e vê o resultado. É ele que pega o "cada parte funciona, mas juntas não". Poucos testes E2E bem escolhidos (login, o fluxo principal) dão uma segurança enorme pra fazer deploy, e Playwright é a ferramenta mais usada hoje pra isso.

**Ao final, você consegue:**
- escrever um teste que abre o site, preenche um formulário e confere o resultado;
- achar elementos pelo papel e pelo nome, como o usuário vê, em vez de por classes de CSS;
- decidir o que merece teste E2E e o que fica nos testes menores.

## O cliente oculto

O gancho: o teste E2E é o **cliente oculto** de uma loja. Ele não abre a cozinha pra ver se o fogão funciona: entra como um cliente qualquer, faz o pedido, e confere se o prato chega certo. Se algo der errado em qualquer etapa (cozinha, garçom, caixa), ele percebe.

```bash
npm init playwright@latest   # instala, baixa os navegadores e cria um exemplo
npx playwright test          # roda os testes
npx playwright test --ui     # modo visual: vê cada passo, volta no tempo
```

```ts
// e2e/busca.spec.ts
import { test, expect } from "@playwright/test";

test("filtrar por jogo mostra só jogadores daquele jogo", async ({ page }) => {
  await page.goto("http://localhost:5173/busca");

  await page.getByLabel("Jogo").selectOption("Valorant");
  await page.getByRole("button", { name: "Buscar" }).click();

  const cards = page.getByRole("article");
  await expect(cards).not.toHaveCount(0);
  await expect(cards.first()).toContainText("Valorant");
});
```

## Ache as coisas como o usuário acha

O Playwright recomenda encontrar os elementos **pelo que a pessoa vê**, não pelo HTML por dentro:

| Use | Em vez de |
|---|---|
| `getByRole("button", { name: "Buscar" })` | `locator(".btn-primary")` |
| `getByLabel("E-mail")` | `locator("#input-3")` |
| `getByText("Deu match!")` | `locator("div > span:nth-child(2)")` |

Dois ganhos. O teste não quebra quando alguém muda uma classe de CSS ou reorganiza o HTML, só quando o comportamento muda de verdade. E ele empurra pra acessibilidade: se o `getByRole("button", { name: "Curtir" })` não acha o botão, o leitor de tela também não acha ([[Acessibilidade (a11y)]]).

## Esperar sem sleep

O Playwright **espera sozinho**: antes de clicar, espera o botão aparecer e ficar clicável; o `expect(...)` tenta de novo por alguns segundos até a condição ficar verdadeira. Por isso você quase nunca precisa de pausa manual.

> [!warning] Erro comum
> Colocar `await page.waitForTimeout(3000)` "pra dar tempo de carregar". O teste fica lento (3 segundos sempre) e ainda falha de vez em quando, no dia em que a API demorar 3,1 s. Esse é o teste instável (*flaky*), que todo mundo aprende a ignorar. Use as asserções que esperam: `await expect(page.getByText("3 jogadores")).toBeVisible()`.

## O que testar ponta a ponta

Teste E2E é lento (abre navegador, sobe tudo) e mais frágil que um teste unitário. Por isso, a pirâmide de [[Testes Automatizados]]: muitos unitários, alguns de integração e **poucos** E2E, cobrindo só os fluxos que, se quebrarem, o produto para:

- login e cadastro;
- o fluxo principal (no Duos: buscar, curtir, dar match);
- pagamento, se houver.

Regras de negócio com dez casos (o cálculo de compatibilidade, por exemplo) ficam nos testes unitários, que rodam em milissegundos.

> [!info]- Aprofundamento: rodar no CI
> O `npm init playwright` já oferece criar um workflow do GitHub Actions. No CI, o Playwright sobe o seu app sozinho com a opção `webServer` do `playwright.config.ts` (rodando `npm run build && npm run preview`), e guarda um *trace* dos testes que falharam, que você abre depois com `npx playwright show-trace` pra ver cada passo, como um vídeo ([[CI e CD com GitHub Actions]]).

## Resumo

- O E2E é o cliente oculto: usa o produto inteiro como o usuário e confere o resultado.
- Ache elementos por papel, rótulo e texto (`getByRole`, `getByLabel`), não por classe de CSS.
- O Playwright espera sozinho; `waitForTimeout` deixa o teste lento e instável.
- Poucos E2E, só nos fluxos que param o produto; o resto fica nos testes menores.
- `--ui` e o trace mostram cada passo quando algo falha.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/e2e/`.

**Desafio (35 min).** Instale o Playwright no front do Duos e escreva dois testes: (1) a busca filtra os jogadores pelo jogo escolhido; (2) curtir um jogador muda o botão pra "Curtido" e mostra o aviso. Configure o `webServer` pra o Playwright subir o front sozinho. Se a API ainda não existir, use dados fixos no front por enquanto.

> [!todo] Pronto quando
> - `npx playwright test` sobe o front e passa os dois testes, sem você rodar `npm run dev` antes;
> - nenhum seletor usa classe de CSS ou id;
> - não existe nenhum `waitForTimeout`;
> - quebrar o botão de curtir de propósito faz um teste falhar com uma mensagem que diz o que faltou.

> [!tip]- Dica
> No `playwright.config.ts`: `webServer: { command: "npm run dev", url: "http://localhost:5173", reuseExistingServer: true }` e `use: { baseURL: "http://localhost:5173" }`. Com o `baseURL`, o teste faz só `page.goto("/busca")`.

> [!success]- Solução
> ```ts
> import { test, expect } from "@playwright/test";
>
> test("busca filtra pelo jogo", async ({ page }) => {
>   await page.goto("/busca");
>   await page.getByLabel("Jogo").selectOption("League of Legends");
>   await page.getByRole("button", { name: "Buscar" }).click();
>   const cards = page.getByRole("article");
>   await expect(cards).not.toHaveCount(0);
>   for (const card of await cards.all()) {
>     await expect(card).toContainText("League of Legends");
>   }
> });
>
> test("curtir marca o jogador e avisa", async ({ page }) => {
>   await page.goto("/busca");
>   const card = page.getByRole("article").filter({ hasText: "Sova_do_Sul" });
>   await card.getByRole("button", { name: /Curtir/ }).click();
>   await expect(card.getByRole("button", { name: /Curtido/ })).toBeVisible();
>   await expect(page.getByText(/curtiu Sova_do_Sul/i)).toBeVisible();
> });
> ```
> O erro mais comum é procurar o botão na página inteira (`page.getByRole("button", { name: "Curtir" })`): com vários cards, há vários botões iguais e o Playwright reclama que o seletor é ambíguo. O `filter({ hasText })` no card resolve.

## Me teste

> [!question]- O que um teste E2E confere que um teste unitário não confere?
> Se as partes funcionam juntas do jeito que o usuário usa: navegador, front, API e banco, num fluxo completo.

> [!question]- Por que achar elementos com `getByRole` e `getByLabel` em vez de classes de CSS?
> Porque o teste passa a depender do que o usuário vê, não da estrutura interna: não quebra ao mudar o CSS e ainda acusa problemas de acessibilidade.

> [!question]- Por que `waitForTimeout` é um mau sinal num teste?
> Porque deixa o teste sempre lento e ainda falha quando a espera real passa do tempo fixo, criando um teste instável. As asserções do Playwright já esperam a condição.

> [!question]- Pela pirâmide de [[Testes Automatizados]], quantos testes E2E ter, e por quê?
> Poucos, só nos fluxos críticos, porque são lentos e mais frágeis; a maior parte da cobertura fica em testes unitários, rápidos e precisos.

> [!question]+ Qual destes merece um teste E2E no Duos?
> - a) As 15 combinações do cálculo de compatibilidade entre dois jogadores
> - b) O fluxo de buscar, curtir e dar match
> - c) A formatação da data de criação do perfil
> - d) A cor do botão no hover
>
> > [!check]- Resposta
> > **b)** É o fluxo principal: se quebrar, o produto para. As 15 combinações (a) e a formatação (c) são regras isoladas, testadas muito mais rápido em testes unitários.

## Conexões

**Antes:** [[Performance Web]], [[Testes Automatizados]], [[Acessibilidade (a11y)]] · **Depois:** [[React]] · **Relacionados:** [[Testing Library]], [[CI e CD com GitHub Actions]], [[Testes de Integração]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
