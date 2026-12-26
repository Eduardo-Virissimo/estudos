---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Observabilidade]]"
  - "[[Tratamento de Erros na API]]"
proximo: "[[Requisitos e User Stories]]"
relacionados:
  - "[[Debugging]]"
  - "[[Exceções e try-catch]]"
  - "[[Logs]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Rastreamento de Erros

> [!abstract] Por que isso importa
> Um erro em produção, enterrado entre milhares de linhas de log, é um erro que ninguém vê. Uma ferramenta de rastreamento de erros (Sentry é a mais conhecida) captura cada exceção, no back e no front, agrupa as repetidas, mostra a stack trace com o seu código de verdade, quem foi afetado e o que a pessoa fez antes, e te avisa quando aparece um erro novo. É a forma mais barata de descobrir bugs antes dos usuários reclamarem.

**Ao final, você consegue:**
- instalar o Sentry no back-end e no front-end;
- ler um evento de erro: stack trace, contexto, breadcrumbs e release;
- configurar source maps e alertas pra erros novos, sem vazar dados pessoais.

## O detector de fumaça

O gancho: os logs são as **câmeras de segurança**: gravam tudo, e você assiste quando já sabe que algo aconteceu. O rastreador de erros é o **detector de fumaça**: fica quieto até sentir um problema, e aí apita na hora, dizendo em qual cômodo. E não apita mil vezes pelo mesmo incêndio: agrupa.

O que ele faz que o log não faz:
- **Agrupa**: 3.000 ocorrências do mesmo erro viram **um item** ("TypeError em `listarMatches`, 3.000 eventos, 412 usuários").
- **Contexto**: navegador, sistema, usuário, rota, versão.
- **Breadcrumbs**: as últimas ações antes do erro (cliques, requisições, logs).
- **Novidade**: avisa quando aparece um erro **novo**, ou quando um resolvido **volta** (regressão).

## No back-end

```ts
// instrument.ts, importado ANTES de tudo no server.ts
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: env.SENTRY_DSN,
  environment: env.AMBIENTE,             // produção, staging
  release: env.VERSAO,                   // o commit ou a tag do deploy
  tracesSampleRate: 0.1,                 // 10% das requisições com trace de performance
  sendDefaultPii: false,                 // não manda IP, cookies, dados pessoais por padrão
});
```

```ts
// depois das rotas, antes do seu middleware de erros
Sentry.setupExpressErrorHandler(app);
```

E no middleware de erros ([[Tratamento de Erros na API]]): **erros esperados** (`ErroApp` com 4xx, como validação ou não encontrado) não são bugs e não devem ir pro Sentry; só os inesperados (5xx).

> [!warning] Erro comum
> Mandar tudo pro rastreador: cada 404, cada validação que falhou, cada senha errada. O painel enche de "erros" que são comportamento normal, e o bug de verdade se perde no meio. Rastreie o que é **bug**: exceções inesperadas e 5xx. O 4xx é o usuário errando, e isso é métrica, não alerta.

## No front-end

Erros no navegador do usuário são invisíveis sem isso: o console dele você nunca vê.

```ts
// main.tsx
import * as Sentry from "@sentry/react";
Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN, environment: import.meta.env.MODE });
```

Com o `Sentry.ErrorBoundary` em volta da aplicação, um erro de renderização mostra uma tela de "algo deu errado" em vez de uma página em branco, e o erro vai pro painel.

**Source maps**: o JavaScript de produção é minificado (`a.b(c)` na linha 1, coluna 48.213). Enviando os *source maps* no build (o plugin do Sentry pro Vite faz isso), a stack trace aparece com os seus arquivos e linhas de verdade. Envie pro Sentry, mas **não publique** os mapas junto com o site.

## Usar no dia a dia

1. Alerta: **erro novo** ou **regressão** em produção vai pro Discord ou e-mail.
2. Abriu o erro: leia a stack trace, os breadcrumbs, a release ("começou na versão 1.4.0?") e quantos usuários.
3. Reproduza localmente, escreva um teste que falha, corrija ([[Debugging]]).
4. Marque como resolvido **na release** da correção: se voltar depois dela, o Sentry avisa a regressão.

O DSN do front é público por natureza (vai no JavaScript) e não é um segredo grave, mas o token usado pra enviar source maps no CI é, e vai nos Secrets ([[Gestão de Secrets]]).

## Resumo

- O rastreador é o detector de fumaça: quieto até o problema, apita na hora, agrupa as repetições.
- Agrupa, dá contexto e breadcrumbs, avisa erros novos e regressões.
- No back, `init` antes de tudo e só erros inesperados (5xx); no front, `ErrorBoundary`.
- Source maps enviados ao Sentry, nunca publicados com o site.
- `release` e `environment` em todo evento; dados pessoais fora por padrão.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (35 min).** Crie uma conta gratuita no Sentry e instale no `api/` e no `web/` do Duos, com `environment` e `release` (o hash do commit, vindo do CI ou da plataforma). Configure os source maps do front no build. Crie uma rota escondida que lança um erro de propósito, e um botão no front que também lança, e confira os dois no painel com a linha certa do seu código.

> [!todo] Pronto quando
> - o erro de propósito da API aparece no Sentry com a stack trace apontando pro seu arquivo `.ts`;
> - o erro do front aparece com o arquivo e a linha do código-fonte, não do bundle minificado;
> - um 404 ou uma validação que falhou **não** aparecem no Sentry;
> - existe um alerta configurado pra erros novos em produção.

> [!tip]- Dica
> Pro filtro de 4xx, a opção `beforeSend` do `Sentry.init` recebe o evento e o erro original: devolva `null` pra descartar quando o erro for um `ErroApp` com status abaixo de 500. A rota escondida só deve existir fora de produção, ou exigir o papel de admin.

> [!success]- Solução
> ```ts
> Sentry.init({
>   dsn: env.SENTRY_DSN,
>   environment: env.AMBIENTE,
>   release: env.VERSAO,
>   sendDefaultPii: false,
>   beforeSend(evento, dica) {
>     const erro = dica.originalException;
>     if (erro instanceof ErroApp && erro.status < 500) return null;   // erro esperado, não é bug
>     return evento;
>   },
> });
> ```
> ```ts
> // vite.config.ts
> import { sentryVitePlugin } from "@sentry/vite-plugin";
> export default defineConfig({
>   build: { sourcemap: "hidden" },   // gera os mapas, sem o comentário que os aponta no bundle
>   plugins: [react(), sentryVitePlugin({ org: "...", project: "duos-web",
>     authToken: process.env.SENTRY_AUTH_TOKEN,
>     sourcemaps: { filesToDeleteAfterUpload: ["./dist/**/*.map"] } })],
> });
> ```
> O erro mais comum é a `release` do envio dos source maps ser diferente da `release` do `init`: o Sentry não liga um ao outro, e a stack trace continua minificada.

## Me teste

> [!question]- O que um rastreador de erros faz que os logs não fazem bem?
> Agrupa ocorrências do mesmo erro, mostra contexto, usuários afetados e as ações anteriores, e avisa quando surge um erro novo ou uma regressão.

> [!question]- O que são source maps e por que eles importam no rastreamento de erros do front?
> São arquivos que ligam o código minificado de produção ao código-fonte original; com eles, a stack trace mostra os seus arquivos e linhas de verdade.

> [!question]- Por que não mandar erros 4xx pro rastreador?
> Porque são comportamento esperado (o usuário errou), não bugs; eles enchem o painel e escondem os erros reais.

> [!question]- Como a separação entre erros esperados e inesperados, de [[Tratamento de Erros na API]], ajuda a configurar o Sentry?
> As classes de erro esperado (`ErroApp` com status 4xx) podem ser filtradas no `beforeSend`, e só o que cai no 500 genérico, que é bug, vai pro rastreador.

> [!question]+ O Sentry mostra o erro do front como `a.b is not a function` em `index-3f9a.js:1:48213`. O que falta?
> - a) Instalar o Sentry no back-end
> - b) Enviar os source maps do build pro Sentry com a mesma release
> - c) Aumentar o `tracesSampleRate`
> - d) Desligar a minificação em produção
>
> > [!check]- Resposta
> > **b)** Os source maps traduzem a posição minificada pro código original. Desligar a minificação (d) resolveria às custas de um site mais pesado.

## Conexões

**Antes:** [[Observabilidade]], [[Tratamento de Erros na API]] · **Depois:** [[Requisitos e User Stories]] · **Relacionados:** [[Debugging]], [[Exceções e try-catch]], [[Logs]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
