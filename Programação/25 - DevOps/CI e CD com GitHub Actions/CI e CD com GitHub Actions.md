---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Docker Compose]]"
  - "[[GitHub e Pull Requests]]"
  - "[[Testes de Integração]]"
proximo: "[[Deploy]]"
relacionados:
  - "[[Linter]]"
  - "[[Gestão de Secrets]]"
  - "[[Auditoria de Dependências]]"
  - "[[YAML]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# CI e CD com GitHub Actions

> [!abstract] Por que isso importa
> "Na minha máquina funciona" deixa de ser desculpa quando, a cada push, um robô roda o lint, os testes e o build numa máquina limpa, e bloqueia o merge se algo quebrar. Isso é CI. E quando o código chega na `main` e o mesmo robô publica a versão nova sozinho, isso é CD. Todo time sério tem um pipeline, e um repositório com o selo verde do CI no seu portfólio mostra que você sabe trabalhar assim.

**Ao final, você consegue:**
- escrever um workflow do GitHub Actions que roda lint, testes e build a cada push e PR;
- usar serviços (Postgres) e secrets dentro do pipeline;
- tornar o CI obrigatório pro merge e entender como o CD publica depois.

## A linha de montagem com inspetor

O gancho: CI é o **inspetor da linha de montagem**. Cada peça nova (cada push) passa pelas mesmas estações: confere o formato (lint), testa se funciona (testes), monta o produto (build). Se alguma estação reprova, a peça **não entra** na caixa (a `main`). CD é a **esteira que leva a caixa aprovada pro caminhão** sozinha: o deploy.

- **CI (*Continuous Integration*)**: integrar o código de todos com frequência, sempre conferido automaticamente.
- **CD (*Continuous Delivery/Deployment*)**: todo código aprovado na `main` está pronto pra ir pro ar (*delivery*), ou vai sozinho (*deployment*).

## O primeiro workflow

Workflows são arquivos [[YAML]] em `.github/workflows/`:

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push: { branches: [main] }
  pull_request:

jobs:
  api:
    runs-on: ubuntu-latest
    defaults:
      run: { working-directory: api }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: api/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm test
      - run: npm run build
```

O vocabulário:
- **workflow**: o arquivo; **on**: quando roda (push, PR, horário, manual).
- **job**: um conjunto de passos numa máquina nova (`runs-on`). Jobs diferentes rodam **em paralelo**.
- **step**: um comando (`run`) ou uma ação pronta (`uses`), em sequência; se um falha, o job para.

O `npm ci` (e não `npm install`) instala exatamente o que está no lockfile ([[Auditoria de Dependências]]), e o `cache: npm` evita baixar tudo de novo a cada execução.

## Banco de verdade no pipeline

Os [[Testes de Integração]] precisam de um Postgres. O Actions sobe um como serviço do job:

```yaml
  api:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17-alpine
        env: { POSTGRES_USER: duos, POSTGRES_PASSWORD: teste, POSTGRES_DB: duos_teste }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U duos" --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgresql://duos:teste@localhost:5432/duos_teste
    steps:
      # ... checkout, setup-node, npm ci
      - run: npx prisma migrate deploy
      - run: npm test
```

A senha aqui é de um banco descartável, que nasce e morre com o job: pode ficar no arquivo. Já um token de deploy ou uma chave de API vai nos **Secrets** do repositório e é usado como `${{ secrets.NOME }}` ([[Gestão de Secrets]]). O Actions esconde o valor nos logs.

## Tornar obrigatório

Um CI que pode ser ignorado é decoração. Em **Settings → Branches → Branch protection rules** (ou *Rulesets*) da `main`:
- exija PR pra mesclar;
- exija que os checks do CI passem ("Require status checks to pass");
- e, se quiser, que o branch esteja atualizado com a `main`.

Agora nenhum código chega na `main` sem passar pelo inspetor, nem o seu.

> [!warning] Erro comum
> Pipeline vermelho que "todo mundo sabe que é assim". Um teste instável (*flaky*) que às vezes falha ensina o time a clicar em "Re-run" e a desconfiar do CI, até o dia em que a falha é real. Teste instável se conserta ou se remove; nunca se normaliza.

## E o CD

Com o CI verde na `main`, o deploy pode ser mais um job, que só roda depois do CI e só na `main`:

```yaml
  deploy:
    needs: [api, web]                         # só roda se os dois passaram
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "${{ secrets.RENDER_DEPLOY_HOOK }}"
```

Muitas plataformas (Render, Railway, Vercel) também fazem o deploy sozinhas a cada push na `main`, e você só configura pra elas esperarem o CI passar. O deploy em si é assunto da próxima nota ([[Deploy]]).

## Resumo

- CI é o inspetor da linha de montagem: lint, tipos, testes e build a cada push e PR, numa máquina limpa.
- Workflow → jobs (paralelos, máquinas novas) → steps (em sequência).
- `npm ci` com cache; serviços sobem um Postgres de teste; segredos de verdade em `secrets`.
- Proteção de branch torna o CI obrigatório; teste instável se conserta, não se normaliza.
- CD: com o CI verde na `main`, o deploy acontece sozinho (`needs` + `if`).

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (45 min).** Crie o CI do Duos com dois jobs em paralelo: `api` (lint, tipos, migrations num Postgres de serviço, testes, build e `npm audit --omit=dev --audit-level=high`) e `web` (lint, tipos, testes e build). Proteja a `main` exigindo os dois checks. Prove que funciona: abra um PR com um teste quebrado de propósito e veja o merge ser bloqueado; corrija e veja liberar. Coloque o selo do CI no topo do README.

> [!todo] Pronto quando
> - todo PR mostra os checks `api` e `web` rodando;
> - o PR com o teste quebrado fica com o botão de merge bloqueado;
> - os dois jobs rodam em paralelo, e uma execução completa leva poucos minutos;
> - o README mostra o selo verde do CI.

> [!tip]- Dica
> O selo fica em `https://github.com/SEU-USUARIO/duos/actions/workflows/ci.yml/badge.svg`, e no README: `![CI](url-do-selo)`. Se a execução estiver lenta, confira se o `cache: npm` aponta pro `package-lock.json` certo com `cache-dependency-path`.

> [!success]- Solução
> ```yaml
> name: CI
> on:
>   push: { branches: [main] }
>   pull_request:
>
> jobs:
>   api:
>     runs-on: ubuntu-latest
>     defaults: { run: { working-directory: api } }
>     services:
>       postgres:
>         image: postgres:17-alpine
>         env: { POSTGRES_USER: duos, POSTGRES_PASSWORD: teste, POSTGRES_DB: duos_teste }
>         ports: ["5432:5432"]
>         options: --health-cmd "pg_isready -U duos" --health-interval 5s --health-retries 10
>     env:
>       DATABASE_URL: postgresql://duos:teste@localhost:5432/duos_teste
>     steps:
>       - uses: actions/checkout@v4
>       - uses: actions/setup-node@v4
>         with: { node-version: 22, cache: npm, cache-dependency-path: api/package-lock.json }
>       - run: npm ci
>       - run: npm run lint
>       - run: npx tsc --noEmit
>       - run: npx prisma migrate deploy
>       - run: npm test
>       - run: npm run build
>       - run: npm audit --omit=dev --audit-level=high
>
>   web:
>     runs-on: ubuntu-latest
>     defaults: { run: { working-directory: web } }
>     steps:
>       - uses: actions/checkout@v4
>       - uses: actions/setup-node@v4
>         with: { node-version: 22, cache: npm, cache-dependency-path: web/package-lock.json }
>       - run: npm ci
>       - run: npm run lint
>       - run: npx tsc --noEmit
>       - run: npm test -- --run
>       - run: npm run build
> ```
> Repare que no job, sem Compose, o Postgres é acessado por `localhost`: o job roda direto na máquina, e a porta do serviço é publicada nela. O erro mais comum é copiar a `DATABASE_URL` do Compose, com `@db:5432`, e o job não achar o banco.

## Me teste

> [!question]- Qual a diferença entre CI e CD?
> CI é integrar o código com frequência, conferindo cada mudança automaticamente com lint, testes e build; CD é deixar cada versão aprovada pronta pra ir pro ar, ou publicá-la automaticamente.

> [!question]- Qual a diferença entre job e step no GitHub Actions?
> Jobs rodam em máquinas separadas e, por padrão, em paralelo; steps são os comandos dentro de um job, executados em sequência.

> [!question]- Como garantir que nenhum código entre na `main` sem passar no CI?
> Com uma regra de proteção de branch que exige PR e exige que os checks do CI passem antes do merge.

> [!question]- Por que usar `npm ci` no pipeline, e não `npm install`, segundo o que você viu em [[Auditoria de Dependências]]?
> Porque o `npm ci` instala exatamente as versões do lockfile, sem atualizar nada, então o CI testa o mesmo que vai pra produção.

> [!question]+ Um teste falha às vezes no CI e passa quando você clica em "Re-run". O que fazer?
> - a) Continuar clicando em "Re-run" quando falhar
> - b) Investigar e consertar o teste (ou removê-lo), porque um CI que mente ensina o time a ignorá-lo
> - c) Tirar a exigência do CI pro merge
> - d) Aumentar o timeout de todos os testes
>
> > [!check]- Resposta
> > **b)** Teste instável destrói a confiança no pipeline. Normalmente a causa é ordem entre testes, dados compartilhados ou tempo; consertar é o caminho. Aumentar todos os timeouts (d) só esconde.

## Conexões

**Antes:** [[Docker Compose]], [[GitHub e Pull Requests]], [[Testes de Integração]] · **Depois:** [[Deploy]] · **Relacionados:** [[Linter]], [[Gestão de Secrets]], [[Auditoria de Dependências]], [[YAML]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
