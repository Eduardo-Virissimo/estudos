---
tipo: etapa
importancia: alta
tempo: 1h30
revisao: 15 min
pre-requisitos:
  - "[[CRUD em SQL]]"
  - "[[Configurando um Projeto TypeScript]]"
proximo: "[[Encurtador 2 - API HTTP]]"
relacionados:
  - "[[Regex]]"
  - "[[SQL Injection]]"
projeto:
  - "[[Encurtador de Links]]"
tags:
  - oficina/encurtador
nivel: escrito
revisado:
---

# Encurtador 1 - Regras e Banco

> [!abstract] Por que isso importa
> As regras vêm antes do HTTP porque são o que o projeto tem de próprio. Separadas, elas se testam em milissegundos e continuam valendo se a API virar outra coisa.

**Ao final, você consegue:**
- gerar códigos que ninguém adivinha;
- recusar endereços perigosos;
- gravar no SQLite sem perder dado em disputa.

## O projeto

O Node 24 roda TypeScript direto e já traz o SQLite, então esta etapa não instala nada pra funcionar, só pra conferir os tipos.

```bash
mkdir encurtador && cd encurtador && git init
npm init -y && mkdir src test
npm install -D typescript @types/node
```

No `package.json`, ajuste o tipo de módulo e os comandos:

```json
"type": "module",
"scripts": {
  "dev": "node --watch src/index.ts",
  "start": "node src/index.ts",
  "test": "node --test",
  "check": "tsc --noEmit"
}
```

**`tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src", "test"]
}
```

O Node só **apaga** os tipos, não os confere. Por isso o `check` existe, e o `erasableSyntaxOnly` proíbe o que não dá pra apagar, como `enum`. Os `import` levam a extensão `.ts`.

## O código curto

**`src/codigo.ts`**

```ts
import { randomInt } from "node:crypto";

// Sem 0/O, 1/l/I: quem digita o código de um cartaz não erra.
const ALFABETO = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";

export function gerarCodigo(tamanho = 6): string {
  let codigo = "";
  for (let i = 0; i < tamanho; i++) codigo += ALFABETO[randomInt(ALFABETO.length)];
  return codigo;
}
```

São 55 símbolos em 6 posições: mais de 27 bilhões de combinações. O `randomInt` vem do módulo de criptografia. Com `Math.random()`, alguém poderia prever os próximos códigos, e com um contador (`1`, `2`, `3`) bastaria somar um pra ver o link de outra pessoa.

## Validar a URL

**`src/url.ts`**

```ts
export type Validacao = { ok: true; url: string } | { ok: false; erro: string };

export function validarUrl(entrada: unknown): Validacao {
  if (typeof entrada !== "string" || entrada.trim() === "") return { ok: false, erro: "Informe a url." };
  if (entrada.length > 2048) return { ok: false, erro: "A url passa de 2048 caracteres." };

  const url = URL.parse(entrada.trim()); // devolve null em vez de lançar exceção
  if (!url) return { ok: false, erro: "A url é inválida. Exemplo: https://exemplo.com" };
  if (url.protocol !== "https:" && url.protocol !== "http:") return { ok: false, erro: "Só http e https são aceitos." };
  if (url.username || url.password) return { ok: false, erro: "A url não pode ter usuário e senha." };

  return { ok: true, url: url.href };
}
```

Checar só se "parece uma URL" não basta: `javascript:alert(1)` é uma URL válida. A lista diz o que **é aceito**, porque uma lista do que é proibido sempre esquece alguém. Usuário e senha no endereço ficam de fora por causa de truques como `https://banco.com@golpe.com`, que leva ao segundo site.

O retorno é um valor, não uma exceção: entrada errada é esperada, e quem chama é obrigado a olhar o `ok`.

## O banco

**`src/links.ts`**

```ts
import { DatabaseSync } from "node:sqlite";
import { gerarCodigo } from "./codigo.ts";

export interface Link {
  codigo: string;
  url: string;
  criadoEm: string;
  acessos: number;
}

const COLUNAS = "codigo, url, criado_em AS criadoEm, acessos";
const CHAVE_REPETIDA = 1555; // SQLITE_CONSTRAINT_PRIMARYKEY

export class Links {
  #banco: DatabaseSync;
  #gerar: () => string;

  constructor(caminho: string, gerar: () => string = gerarCodigo) {
    this.#gerar = gerar;
    this.#banco = new DatabaseSync(caminho);
    this.#banco.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS links (
        codigo    TEXT PRIMARY KEY,
        url       TEXT NOT NULL,
        criado_em TEXT NOT NULL,
        acessos   INTEGER NOT NULL DEFAULT 0
      ) STRICT;
    `);
  }

  criar(url: string): Link {
    const inserir = this.#banco.prepare("INSERT INTO links (codigo, url, criado_em) VALUES (?, ?, ?)");
    for (let tentativa = 1; tentativa <= 5; tentativa++) {
      const link: Link = { codigo: this.#gerar(), url, criadoEm: new Date().toISOString(), acessos: 0 };
      try {
        inserir.run(link.codigo, link.url, link.criadoEm);
        return link;
      } catch (erro) {
        // Código repetido: sorteia outro. Qualquer outro erro é problema de verdade.
        if ((erro as { errcode?: number }).errcode !== CHAVE_REPETIDA) throw erro;
      }
    }
    throw new Error("Cinco códigos repetidos seguidos: aumente o tamanho do código.");
  }

  buscar(codigo: string): Link | undefined {
    return this.#banco.prepare(`SELECT ${COLUNAS} FROM links WHERE codigo = ?`).get(codigo) as Link | undefined;
  }

  /** Conta o acesso e devolve a url de destino, numa operação só. */
  acessar(codigo: string): string | undefined {
    const linha = this.#banco.prepare("UPDATE links SET acessos = acessos + 1 WHERE codigo = ? RETURNING url").get(codigo);
    return linha?.url as string | undefined;
  }

  fechar(): void {
    this.#banco.close();
  }
}
```

Três decisões estão aqui:

- **Código repetido não é conferido antes.** Consultar e depois inserir deixa uma brecha entre os dois passos. A chave primária é quem garante; se ela recusar, sorteia-se outro.
- **`acessos = acessos + 1` acontece dentro do banco.** Ler o número, somar no JavaScript e gravar perderia acessos simultâneos.
- **O gerador entra pelo construtor.** Assim um teste consegue forçar a repetição, que por sorteio nunca aconteceria.

O valor nunca é colado no texto do SQL: os `?` cuidam disso.

## Testar as regras

**`test/regras.test.ts`**

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { gerarCodigo } from "../src/codigo.ts";
import { Links } from "../src/links.ts";
import { validarUrl } from "../src/url.ts";

test("código tem o tamanho pedido e nenhum caractere ambíguo", () => {
  for (let i = 0; i < 1000; i++) assert.match(gerarCodigo(), /^[^0O1lI]{6}$/);
});

test("aceita http e https e normaliza", () => {
  assert.deepEqual(validarUrl(" https://Exemplo.com "), { ok: true, url: "https://exemplo.com/" });
});

for (const ruim of ["", "exemplo.com", "javascript:alert(1)", "ftp://exemplo.com", "https://ana:123@exemplo.com", 42, undefined]) {
  test(`recusa ${JSON.stringify(ruim)}`, () => assert.equal(validarUrl(ruim).ok, false));
}

test("código repetido: sorteia outro", () => {
  const sorteios = ["aaaaaa", "aaaaaa", "bbbbbb"];
  const links = new Links(":memory:", () => sorteios.shift()!);
  assert.equal(links.criar("https://a.com/").codigo, "aaaaaa");
  assert.equal(links.criar("https://b.com/").codigo, "bbbbbb");
  links.fechar();
});

test("acessar conta e devolve o destino", () => {
  const links = new Links(":memory:");
  const { codigo } = links.criar("https://a.com/");
  assert.equal(links.acessar(codigo), "https://a.com/");
  links.acessar(codigo);
  assert.equal(links.buscar(codigo)?.acessos, 2);
  assert.equal(links.acessar("naoexiste"), undefined);
  links.fechar();
});
```

O `:memory:` cria um banco que só existe durante o teste.

## Confira

- `npm test` mostra 11 testes passando. Dependendo da versão do Node, aparece também um aviso de que o SQLite é experimental.
- `npm run check` não mostra nada.
- Troque `errcode !== CHAVE_REPETIDA` por `errcode === CHAVE_REPETIDA`: o teste do código repetido tem que falhar. Desfaça e faça o commit.

## Me teste

> [!question]- Por que não consultar se o código existe antes de inserir?
> Entre a consulta e a inserção, outro pedido pode gravar o mesmo código. A chave primária decide numa operação só.

> [!question]- Por que aceitar só `http` e `https`, em vez de bloquear `javascript:`?
> Porque existem outros esquemas perigosos, e a lista de proibidos sempre fica incompleta. A de permitidos recusa até o que ninguém previu.

> [!question]+ O que daria errado com `Math.random()` no código?
> - a) os códigos ficariam mais longos
> - b) seria possível prever os próximos
> - c) o Node não aceita
> - d) geraria caracteres ambíguos
>
> > [!check]- Resposta
> > **b)** Ele não foi feito pra segurança: observando alguns valores, dá pra calcular os seguintes. A d) depende só do alfabeto escolhido.

## Conexões

**Antes:** [[CRUD em SQL]], [[Configurando um Projeto TypeScript]] · **Depois:** [[Encurtador 2 - API HTTP]] · **Relacionados:** [[Regex]], [[SQL Injection]] · **Projeto:** [[Encurtador de Links]]
