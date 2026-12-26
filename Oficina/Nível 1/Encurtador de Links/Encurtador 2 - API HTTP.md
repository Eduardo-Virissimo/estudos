---
tipo: etapa
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Encurtador 1 - Regras e Banco]]"
  - "[[REST]]"
  - "[[Status Codes]]"
proximo: "[[Encurtador 3 - Testes e Limite de Uso]]"
relacionados:
  - "[[HTTP]]"
  - "[[Tratamento de Erros na API]]"
projeto:
  - "[[Encurtador de Links]]"
tags:
  - oficina/encurtador
nivel: escrito
revisado:
---

# Encurtador 2 - API HTTP

> [!abstract] Por que isso importa
> Com as regras prontas, a API vira uma tradução: de pedido HTTP pra chamada de função, e do resultado pra um status. O que dá trabalho, e o que aparece em entrevista, é escolher o status certo e não vazar erro interno.

**Ao final, você consegue:**
- separar a montagem da API de quem a põe no ar;
- escolher entre 301 e 302 sabendo a consequência;
- devolver todo erro em JSON, sem expor detalhe interno.

## Montar sem ligar

```bash
npm install express
npm install -D @types/express
```

**`src/app.ts`**

```ts
import express, { type ErrorRequestHandler, type Express } from "express";
import type { Links } from "./links.ts";
import { validarUrl } from "./url.ts";

export interface Opcoes {
  links: Links;
  /** Endereço público, usado pra montar o link curto. Ex.: https://curto.exemplo.com */
  base: string;
}

export function criarApp({ links, base }: Opcoes): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  app.get("/saude", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/links", (req, res) => {
    const validacao = validarUrl(req.body?.url);
    if (!validacao.ok) {
      res.status(422).json({ erro: validacao.erro });
      return;
    }
    const link = links.criar(validacao.url);
    res.status(201).location(`/api/links/${link.codigo}`).json({ ...link, curto: `${base}/${link.codigo}` });
  });

  app.get("/api/links/:codigo", (req, res) => {
    const link = links.buscar(req.params.codigo);
    if (!link) {
      res.status(404).json({ erro: "Link não encontrado." });
      return;
    }
    res.json({ ...link, curto: `${base}/${link.codigo}` });
  });

  // Por último: esta rota aceita qualquer coisa depois da barra.
  app.get("/:codigo", (req, res) => {
    const url = links.acessar(req.params.codigo);
    if (!url) {
      res.status(404).json({ erro: "Link não encontrado." });
      return;
    }
    res.set("Cache-Control", "no-store").redirect(302, url);
  });

  const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
    const status = typeof erro.status === "number" ? erro.status : 500;
    if (status >= 500) console.error(erro);
    res.status(status).json({ erro: status >= 500 ? "Erro interno." : "Pedido inválido. Confira o JSON enviado." });
  };
  app.use(tratarErro);

  return app;
}
```

`criarApp` **não chama** `listen`. Quem usa decide o banco e a porta: o programa usa um arquivo e a 3000, o teste usa memória e uma porta livre.

## As escolhas de cada resposta

| Situação | Status | Por quê |
|---|---|---|
| criou | 201 e `Location` | algo novo existe, e o cabeçalho diz onde |
| url recusada | 422 | o JSON está certo, o conteúdo não |
| JSON quebrado | 400 | nem deu pra ler |
| código desconhecido | 404 | não existe |
| defeito nosso | 500 | o detalhe vai pro log, nunca pra resposta |

O redirecionamento usa **302**, temporário. O 301 é permanente, e o navegador guarda: da segunda vez em diante ele iria direto ao destino, e o acesso não seria contado. O `no-store` reforça isso com os intermediários.

A rota `/:codigo` vem por último porque aceita qualquer coisa depois da barra. Se viesse primeiro, `/saude` seria tratado como um código.

O tratador de erros tem **quatro parâmetros**, e é assim que o Express o reconhece. O `_next` parece sobrar, mas sem ele a função vira uma rota comum.

## Pôr no ar

**`src/index.ts`**

```ts
import { criarApp } from "./app.ts";
import { Links } from "./links.ts";

const porta = Number(process.env.PORT ?? 3000);
const base = process.env.BASE_URL ?? `http://localhost:${porta}`;
const links = new Links(process.env.BANCO ?? "links.db");

const app = criarApp({ links, base });

app.listen(porta, () => console.log(`Ouvindo em ${base}`));
```

A configuração vem de [[Variáveis de Ambiente]], com um padrão que funciona no desenvolvimento.

## Confira

Com `npm run dev` rodando em um terminal, em outro:

```bash
curl -i -X POST localhost:3000/api/links -H "Content-Type: application/json" -d '{"url":"https://exemplo.com"}'
curl -i localhost:3000/CODIGO          # 302, com Location
curl localhost:3000/api/links/CODIGO   # "acessos":1
curl -i -X POST localhost:3000/api/links -H "Content-Type: application/json" -d '{"url":"javascript:alert(1)"}'   # 422
```

No PowerShell, use `curl.exe` e, em versões anteriores à 7.3, escape as aspas do JSON com `\"`. Um cliente como o Insomnia evita o problema. Inclua `*.db*` e `node_modules/` no `.gitignore` antes do commit.

## Me teste

> [!question]- Por que 302 e não 301 neste projeto?
> O navegador guarda o 301 e passa a ir direto ao destino, sem passar pelo servidor. Os acessos seguintes não seriam contados, e trocar o destino não teria efeito pra quem já visitou.

> [!question]- Por que `criarApp` não chama `listen`?
> Pra que o teste possa criar a mesma API com outro banco e em qualquer porta livre.

> [!question]+ O corpo chegou como `{"url":` e nada mais. Qual o status?
> - a) 422
> - b) 404
> - c) 500
> - d) 400
>
> > [!check]- Resposta
> > **d)** O JSON nem pôde ser lido. A a) é pra quando a leitura deu certo, mas o conteúdo não passa na regra.

## Conexões

**Antes:** [[Encurtador 1 - Regras e Banco]], [[REST]], [[Status Codes]] · **Depois:** [[Encurtador 3 - Testes e Limite de Uso]] · **Relacionados:** [[HTTP]], [[Tratamento de Erros na API]] · **Projeto:** [[Encurtador de Links]]
