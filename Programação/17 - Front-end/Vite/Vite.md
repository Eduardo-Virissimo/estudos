---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Web Storage]]"
  - "[[Gerenciador de Pacotes]]"
  - "[[Módulos ES (import e export)]]"
proximo: "[[Acessibilidade (a11y)]]"
relacionados:
  - "[[React]]"
  - "[[Variáveis de Ambiente]]"
  - "[[Deploy]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Vite

> [!abstract] Por que isso importa
> Vite é a ferramenta padrão pra criar e rodar projetos front-end hoje: React, Vue e Svelte começam com ela, e a documentação oficial do React recomenda frameworks e ferramentas desse tipo pra projetos novos. Você vai usar três comandos dele todo dia (`dev`, `build`, `preview`), e entender o que cada um faz evita os sustos clássicos: a variável de ambiente que é `undefined` e o site que funciona no `dev` e quebra depois do deploy.

**Ao final, você consegue:**
- criar um projeto React com TypeScript usando o Vite e rodar com recarga instantânea;
- usar variáveis de ambiente no front-end sabendo o que é público;
- gerar o build de produção e entender o que vai pra pasta `dist`.

## A cozinha de testes e a marmita

O gancho: o Vite tem dois modos, como um restaurante. O **`dev`** é a **cozinha de testes**: você mexe na receita e prova na hora (cada vez que salva, a página atualiza em milissegundos, sem perder o estado). O **`build`** é a **marmita pronta pra entrega**: tudo cozido, compactado e embalado em arquivos estáticos que qualquer servidor entrega.

```bash
npm create vite@latest web -- --template react-ts
cd web
npm install
npm run dev       # cozinha: http://localhost:5173, com recarga instantânea
npm run build     # marmita: gera a pasta dist/
npm run preview   # prova a marmita: serve o dist/ localmente
```

No `dev`, o Vite entrega os seus arquivos quase como estão, um por um, usando os [[Módulos ES (import e export)|módulos ES]] que o navegador já entende: por isso ele liga em menos de um segundo. No `build`, ele junta tudo em poucos arquivos otimizados, com nomes que mudam a cada versão (`index-a1b2c3.js`), pra o navegador não usar uma versão velha guardada em cache.

## A estrutura do projeto

```text
web/
  index.html        o ponto de entrada (sim, o HTML é a porta de entrada)
  src/
    main.tsx        renderiza o <App /> dentro do index.html
    App.tsx
  public/           arquivos copiados sem mudança (favicon, robots.txt)
  vite.config.ts    a configuração (plugins, proxy)
```

Imagens e CSS importados no código (`import logo from "./logo.svg"`) passam pelo Vite e ganham nome com hash; o que está em `public/` é servido do jeito que está.

## Variáveis de ambiente no front

```bash
# .env.local (não vai pro Git)
VITE_API_URL=http://localhost:3000
SEGREDO=nao-aparece
```

```ts
const api = import.meta.env.VITE_API_URL; // "http://localhost:3000"
import.meta.env.SEGREDO;                    // undefined: sem o prefixo VITE_, não chega no front
```

Só as variáveis que começam com **`VITE_`** chegam no código do navegador. Isso é uma proteção: o resto do `.env` (senhas da API, chaves) não vaza pro front sem querer.

> [!warning] Erro comum
> Achar que `VITE_` guarda segredo. Tudo que vai pro front é **público**: o valor fica escrito dentro do JavaScript que qualquer pessoa baixa e lê nas DevTools. Chave de API paga, senha de banco ou token de serviço **nunca** vão numa `VITE_`. Se o front precisa usar um serviço com chave secreta, a chamada passa pela sua API, que guarda a chave ([[Gestão de Secrets]]).

## Falar com a API no dev: o proxy

Em desenvolvimento, o front roda na 5173 e a API na 3000, que são origens diferentes ([[CORS]]). O Vite pode repassar as chamadas pra API, fazendo o navegador achar que é tudo a mesma origem:

```ts
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": { target: "http://localhost:3000", rewrite: (p) => p.replace(/^\/api/, "") } },
  },
});
```

Agora `fetch("/api/jogadores")` no front vai parar em `http://localhost:3000/jogadores`. Isso vale **só no `dev`**: em produção, quem faz esse papel é o servidor ou a configuração de deploy.

> [!warning] Erro comum
> Testar só com `npm run dev` e descobrir os problemas depois do deploy. O `build` pode falhar por erro de tipo que o `dev` deixou passar, e o site de produção não tem o proxy. Antes de publicar, rode `npm run build && npm run preview` e use o site como o usuário usaria.

## Resumo

- `dev` é a cozinha de testes (recarga instantânea); `build` é a marmita pronta (arquivos otimizados em `dist/`).
- `npm create vite@latest` cria o projeto; `index.html` é a entrada e `src/main.tsx` monta o React.
- Só variáveis com prefixo `VITE_` chegam no front, e tudo que chega no front é público.
- O `server.proxy` repassa `/api` pra API em desenvolvimento, evitando CORS só no `dev`.
- Antes do deploy, `build` + `preview`: o `dev` esconde problemas.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/`.

**Desafio (30 min).** Crie (ou ajuste) o front do Duos com Vite, React e TypeScript. Configure `VITE_API_URL` num `.env.local` e um proxy de `/api` pra porta 3000. Faça a página inicial mostrar o resultado de um `fetch("/api/health")` (pode ser uma rota de teste na API). Rode `npm run build`, abra a pasta `dist` e veja o que foi gerado, e depois `npm run preview`.

> [!todo] Pronto quando
> - `npm run dev` abre a página e mudar um texto no código atualiza sem recarregar;
> - o `fetch("/api/health")` funciona no `dev` sem erro de CORS;
> - o `.env.local` está no `.gitignore`;
> - você sabe dizer por que a mesma chamada não funcionaria igual no `preview`.

> [!tip]- Dica
> O template do Vite já traz um `.gitignore` com `*.local`, que cobre o `.env.local`. Confira com `git status` que ele não aparece. No `preview` não há proxy: a chamada `/api` vai pro próprio servidor de preview e dá 404.

> [!success]- Solução
> ```ts
> // web/vite.config.ts
> import { defineConfig } from "vite";
> import react from "@vitejs/plugin-react";
>
> export default defineConfig({
>   plugins: [react()],
>   server: { proxy: { "/api": { target: "http://localhost:3000", rewrite: (p) => p.replace(/^\/api/, "") } } },
> });
>
> // web/src/App.tsx
> import { useEffect, useState } from "react";
> export default function App() {
>   const [status, setStatus] = useState("verificando...");
>   useEffect(() => {
>     fetch("/api/health").then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
>       .then((d) => setStatus(d.status)).catch(() => setStatus("API fora do ar"));
>   }, []);
>   return <p>API: {status}</p>;
> }
> ```
> O erro mais comum é colocar a URL completa (`http://localhost:3000/health`) no `fetch` e se perguntar por que o proxy não está sendo usado: o proxy só intercepta caminhos relativos que começam com `/api`.

## Me teste

> [!question]- Qual a diferença entre `npm run dev` e `npm run build`?
> O `dev` serve os arquivos em desenvolvimento, com recarga instantânea. O `build` gera a versão de produção, otimizada, em arquivos estáticos na pasta `dist/`.

> [!question]- Por que uma variável do `.env` aparece como `undefined` no front?
> Porque só as variáveis com o prefixo `VITE_` são expostas ao código do navegador; as outras ficam de fora de propósito.

> [!question]- Uma variável `VITE_` é segura pra guardar uma chave de API secreta?
> Não. Tudo que vai pro front fica escrito no JavaScript baixado pelo navegador e qualquer um pode ler. Segredos ficam no servidor.

> [!question]- Que problema de [[CORS]] o proxy do Vite resolve, e por que só em desenvolvimento?
> Faz o navegador chamar a mesma origem do front, e o Vite repassa pra API, então o navegador não bloqueia. Em produção não existe o servidor do Vite, e o roteamento é feito pelo servidor ou pela plataforma de deploy.

> [!question]+ O que vai pra pasta `dist/` depois do `npm run build`?
> - a) O código-fonte TypeScript, do jeito que está
> - b) HTML, CSS e JavaScript otimizados e com hash no nome, prontos pra qualquer servidor estático
> - c) O `node_modules` inteiro
> - d) Um servidor Node que precisa rodar em produção
>
> > [!check]- Resposta
> > **b)** O build compila, junta e otimiza tudo em arquivos estáticos. Não precisa de Node pra servir (d), nem leva o código-fonte (a) ou as dependências (c).

## Consulta rápida

| Comando | O que faz |
|---|---|
| `npm create vite@latest nome -- --template react-ts` | cria o projeto |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção em `dist/` |
| `npm run preview` | serve o `dist/` localmente |
| `import.meta.env.VITE_X` | variável de ambiente pública |

- [Documentação do Vite](https://vite.dev/guide/): começar um projeto, variáveis de ambiente e a configuração do servidor.

## Conexões

**Antes:** [[Web Storage]], [[Gerenciador de Pacotes]], [[Módulos ES (import e export)]] · **Depois:** [[Acessibilidade (a11y)]] · **Relacionados:** [[React]], [[Variáveis de Ambiente]], [[Deploy]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
