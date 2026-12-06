---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Modularização]]"
  - "[[Configurando um Projeto TypeScript]]"
proximo: "[[Classes no TypeScript]]"
relacionados:
  - "[[Gerenciador de Pacotes]]"
  - "[[Organização de Pastas de um Projeto]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Módulos ES (import e export)

> [!abstract] Por que isso importa
> No primeiro dia num projeto Node de verdade, você abre um arquivo e as dez primeiras linhas são `import`. E o primeiro erro que trava um júnior costuma ser um `ERR_MODULE_NOT_FOUND` por causa de uma extensão que faltou. Saber exportar, importar e ler esses erros é o que te deixa dividir o código em arquivos sem medo.

**Ao final, você consegue:**
- separar um programa em arquivos com exports nomeados e `import type`;
- explicar por que o import aponta pra `./tarefas.js` quando o arquivo é `tarefas.ts`;
- diagnosticar `ERR_MODULE_NOT_FOUND`, `Cannot use import statement outside a module` e `__dirname is not defined`.

## Tudo é privado até você exportar

Na nota de [[Modularização]], você decidiu dividir o gerenciador de tarefas em arquivos: regras num, terminal noutro, armazenamento num terceiro. Falta a sintaxe que faz os pedaços se encontrarem.

Em JavaScript moderno, **cada arquivo é um módulo**, e tudo o que você cria nele é privado. Pense numa casa com as portas fechadas: só sai o que passa por uma porta, e o **`export`** é a porta. Outro arquivo pega o que saiu com **`import`**.

```ts
// src/tarefas.ts
export interface Tarefa { id: number; titulo: string; concluida: boolean }

export function criar(id: number, titulo: string): Tarefa {
  return { id, titulo: normalizar(titulo), concluida: false };
}

function normalizar(t: string) { // sem export: só existe neste arquivo
  return t.trim();
}
```

```ts
// src/main.ts
import { criar, type Tarefa } from "./tarefas.js";

const t: Tarefa = criar(1, "  Estudar  ");
```

Por que começar privado? Porque a `normalizar` pode mudar de nome, de lógica ou sumir sem quebrar nenhum outro arquivo: ninguém de fora sabe que ela existe. É o "mostre pouco, esconda o resto" da [[Modularização]], agora com sintaxe.

Algumas variações que você vai ver:

```ts
import { criar as criarTarefa } from "./tarefas.js"; // renomeia na chegada
import * as tarefas from "./tarefas.js";             // tudo num objeto: tarefas.criar(...)
import type { Tarefa } from "./tarefas.js";          // só o tipo
```

O **`import type`** traz só tipos, que somem na compilação. Com a opção `verbatimModuleSyntax` ligada no `tsconfig.json` (comum em projetos novos), importar um tipo sem o `type` vira erro.

## Prefira exports nomeados

Existe também o **`export default`**, o export "principal" do arquivo, sem nome fixo:

```ts
// src/config.ts
export default { meta: 30 };

// src/main.ts
import config from "./config.js"; // sem chaves: quem importa escolhe o nome
```

Parece prático, e esse é o problema. Um arquivo importa como `config`, outro como `cfg`, outro como `opcoes`. O editor não acha mais todos os usos, e renomear vira caça ao tesouro. Com **export nomeado**, o nome é o mesmo em todo lugar, e o "renomear símbolo" do [[VS Code]] funciona no projeto inteiro. Você ainda vai ver `default` no React e em algumas bibliotecas, então reconheça a sintaxe.

> [!warning] Erro comum
> `The requested module './config.js' does not provide an export named 'config'`: você importou com chaves (`import { config }`) algo que foi exportado como `default`, ou esqueceu o `export` no arquivo de origem. Confira como o outro arquivo exporta e importe do mesmo jeito.

## O .js que confunde todo mundo

Num projeto Node com TypeScript configurado do jeito moderno (`"module": "NodeNext"` no `tsconfig.json` e `"type": "module"` no `package.json`), o import entre seus arquivos leva **`.js`**:

```ts
import { criar } from "./tarefas";     // errado: falta a extensão
import { criar } from "./tarefas.js";  // certo, mesmo o arquivo sendo tarefas.ts
```

O motivo: o TypeScript **não reescreve** os imports quando compila. O `tarefas.ts` vira `tarefas.js`, e a linha do import sai exatamente como você escreveu. Quem roda no final é o Node, e ele exige a extensão do arquivo **que vai existir** depois de compilar. O TypeScript, enquanto você programa, entende que `./tarefas.js` se refere ao `./tarefas.ts`.

Todo mundo estranha. Depois de uma semana, você nem pensa mais nisso.

> [!warning] Erro comum
> Sem a extensão, o editor mostra: `Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './tarefas.js'?`. Se rodar mesmo assim, o Node responde `ERR_MODULE_NOT_FOUND`. Quase sempre é a extensão, ou um `../` a mais ou a menos no caminho.

Em projetos com **bundler**, como Vite e Next.js, o import sem extensão funciona, porque a ferramenta resolve o caminho sozinha.

> [!info]- Aprofundamento: rodando `.ts` direto no Node
> As versões recentes do Node rodam `node main.ts` apagando os tipos na hora. Nesse modo, o Node não troca `.js` por `.ts`: o import precisa apontar pro arquivo real, `./tarefas.ts`. Pra o `tsc` aceitar isso, o `tsconfig.json` precisa de `allowImportingTsExtensions` (só checando) ou `rewriteRelativeImportExtensions` (que reescreve pra `.js` ao compilar). Nesta trilha, com `tsx` e `tsc`, o padrão é `.js`.

## De onde vem cada import

O que vem depois do `from` diz ao Node **onde procurar**:

```ts
import { readFile } from "node:fs/promises"; // módulo nativo do Node
import { z } from "zod";                     // pacote do npm, em node_modules
import { criar } from "./tarefas.js";        // arquivo seu
```

**Com `./` ou `../`** no começo, é arquivo seu, procurado a partir do arquivo **atual** (não da pasta onde você rodou o comando). **Sem**, o Node procura um pacote instalado pelo [[Gerenciador de Pacotes]] na pasta `node_modules`, ou um módulo nativo, que começa com `node:`.

## O formato antigo e os erros da mistura

Em tutoriais e projetos mais velhos, você vai encontrar o **CommonJS**, o formato antigo do Node:

```js
const fs = require("fs");     // import antigo
module.exports = { criar };   // export antigo
```

| | ES Modules (use) | CommonJS (legado) |
|---|---|---|
| Sintaxe | `import` / `export` | `require` / `module.exports` |
| Ativa com | `"type": "module"` no package.json, ou `.mjs` | padrão antigo, ou `.cjs` |
| Funciona no navegador | sim | não |

Em projeto novo, sempre ES Modules. Mas reconheça os erros de quando os dois se misturam:

- `Cannot use import statement outside a module`: falta `"type": "module"` no `package.json`.
- `require is not defined in ES module scope`: código antigo num projeto novo. Troque o `require` por `import`.
- `__dirname is not defined in ES module scope`: essa variável não existe em ES Modules. Use `import.meta.dirname` (Node 20.11 ou mais novo).

## Dois cuidados: índices e imports em círculo

Um arquivo pode **reexportar** o que outros exportam, servindo de porta da frente de uma pasta:

```ts
// src/dominio/index.ts
export * from "./tarefa.js";
export { calcularXp } from "./xp.js";

// em outro lugar
import { criar, calcularXp } from "./dominio/index.js";
```

Útil, mas não exagere: índices demais são o jeito mais comum de criar, sem perceber, um **import em círculo**. Isso acontece quando A importa B e B importa A. Um dos dois começa a rodar antes de o outro terminar, e você leva um erro em lugar estranho, como `ReferenceError: Cannot access 'LIMITE' before initialization`.

> [!warning] Erro comum
> Tentar "consertar" o círculo trocando a ordem dos imports. Não resolve de forma estável. A solução é mover o que os dois compartilham pra um **terceiro arquivo**, que os dois importam, e nenhum importa o outro.

## Resumo

- Cada arquivo é um módulo: tudo é privado até ter `export`, e o outro arquivo usa com `import`.
- No Node com TypeScript (`NodeNext`), o import entre seus arquivos leva `.js`, porque aponta pro arquivo que vai existir depois de compilar.
- Prefira exports nomeados; `default` deixa cada arquivo inventar um nome.
- Com `./`, é arquivo seu; sem, é pacote do `node_modules` ou módulo nativo (`node:`).
- Import em círculo se resolve com um terceiro arquivo; `import type` pra tipos.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/modulos`, fora do repositório de estudos (o desafio quebra de propósito o `package.json` do projeto).

**Desafio (35 min).** Você herdou um script de um arquivo só e precisa dividi-lo antes de abrir o PR. Em `~/lab/modulos` (projeto com `"type": "module"`, `tsx` e `tsconfig` com `NodeNext`, como em [[Configurando um Projeto TypeScript]]), crie `src/main.ts` com este conteúdo e depois separe em `tipos.ts`, `regras.ts`, `formatar.ts` e `main.ts`:

```ts
interface Tarefa { id: number; titulo: string; feita: boolean }

function adicionar(lista: Tarefa[], titulo: string): Tarefa[] {
  return [...lista, { id: lista.length + 1, titulo, feita: false }];
}
function concluir(lista: Tarefa[], id: number): Tarefa[] {
  return lista.map((t) => (t.id === id ? { ...t, feita: true } : t));
}
function formatar(t: Tarefa): string {
  return `[${t.feita ? "x" : " "}] ${t.id}. ${t.titulo}`;
}

let lista: Tarefa[] = [];
lista = adicionar(lista, "Estudar módulos");
lista = adicionar(lista, "Abrir PR");
lista = concluir(lista, 1);
lista.map(formatar).forEach((linha) => console.log(linha));
```

Depois, quebre de propósito, um de cada vez, rode `npx tsc --noEmit` e anote a mensagem: tire o `.js` de um import; tire um `export`; erre o nome de um arquivo no caminho (`./regra.js` em vez de `./regras.js`).

> [!todo] Pronto quando
> - `npx tsx src/main.ts` mostra as duas tarefas, a primeira com `[x]`;
> - `npx tsc --noEmit` não mostra nenhum erro;
> - `main.ts` não declara nenhuma função, só importa e usa;
> - você anotou e sabe explicar a mensagem de cada um dos três erros provocados.

> [!tip]- Dica
> Comece pelo `tipos.ts`, que não importa nada. Depois `regras.ts` e `formatar.ts`, que importam só o tipo (`import type`). O `main.ts` importa de todos.

> [!success]- Solução
> ```ts
> // src/tipos.ts
> export interface Tarefa { id: number; titulo: string; feita: boolean }
>
> // src/regras.ts
> import type { Tarefa } from "./tipos.js";
> export function adicionar(lista: Tarefa[], titulo: string): Tarefa[] {
>   return [...lista, { id: lista.length + 1, titulo, feita: false }];
> }
> export function concluir(lista: Tarefa[], id: number): Tarefa[] {
>   return lista.map((t) => (t.id === id ? { ...t, feita: true } : t));
> }
>
> // src/formatar.ts
> import type { Tarefa } from "./tipos.js";
> export function formatar(t: Tarefa): string {
>   return `[${t.feita ? "x" : " "}] ${t.id}. ${t.titulo}`;
> }
>
> // src/main.ts
> import type { Tarefa } from "./tipos.js";
> import { adicionar, concluir } from "./regras.js";
> import { formatar } from "./formatar.js";
>
> let lista: Tarefa[] = [];
> lista = adicionar(lista, "Estudar módulos");
> lista = adicionar(lista, "Abrir PR");
> lista = concluir(lista, 1);
> lista.map(formatar).forEach((linha) => console.log(linha));
> ```
> Os três erros: sem `.js`, o `tsc` pede a extensão explícita (`Did you mean './regras.js'?`); sem `export`, ele diz que o arquivo declara a função mas não a exporta; com o caminho errado, `Cannot find module './regra.js'`. O erro mais comum na divisão é o `regras.ts` importar algo do `main.ts`, criando um círculo: as dependências devem apontar só pra baixo, do `main` pros outros.

No [[Gerenciador de Tarefas no Terminal]], o código fica dividido exatamente assim (`tipos.ts`, `regras.ts`, `armazenamento.ts`, `cli.ts`, `formatar.ts`, `main.ts`), e o [[Estruturas de Dados do Zero]] usa um arquivo por estrutura.

## Me teste

> [!question]- O que acontece com uma função que não tem `export`?
> Fica privada do arquivo: nenhum outro arquivo consegue importá-la. Isso deixa você mudar ou apagar a função sem quebrar o resto do projeto.

> [!question]- Por que preferir export nomeado a `export default`?
> Porque o nome é o mesmo em todo lugar: o editor acha todos os usos e renomeia com segurança. Com `default`, cada arquivo pode importar com um nome diferente.

> [!question]- Qual a diferença entre `import { z } from "zod"` e `import { z } from "./zod.js"`?
> Sem `./`, o Node procura um pacote instalado em `node_modules`. Com `./`, procura um arquivo seu, a partir da pasta do arquivo atual.

> [!question]- Apareceu `Cannot use import statement outside a module`. O que checar?
> Se o `package.json` tem `"type": "module"`. Sem ele, o Node trata os `.js` como CommonJS, onde `import` não existe.

> [!question]- A importa B, B importa A, e aparece `Cannot access 'X' before initialization`. Como resolver?
> Mover o que os dois compartilham pra um terceiro arquivo, que os dois importam, eliminando o círculo. Trocar a ordem dos imports não é solução.

> [!question]+ Em `import { soma } from "./util.js"`, o arquivo real é `util.ts`. Por que `.js`?
> - a) É um erro: devia ser `.ts`
> - b) O Node ignora a extensão
> - c) `.js` é obrigatório só no Windows
> - d) O import aponta pro arquivo que vai existir depois de compilar
>
> > [!check]- Resposta
> > **d)** O TypeScript não reescreve os imports: eles saem iguais no `.js` compilado, e o Node exige a extensão. A a) é a reação de todo mundo na primeira vez, mas com `tsc` e `NodeNext` o `.ts` no import dá erro.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `export function f()` | Export nomeado |
| `import { f } from "./a.js"` | Import nomeado |
| `import { f as g } from "./a.js"` | Renomeia na chegada |
| `import * as a from "./a.js"` | Tudo num objeto |
| `export default x` / `import x from "./a.js"` | Export padrão |
| `import type { T } from "./a.js"` | Só o tipo |
| `export * from "./a.js"` | Reexporta |
| `import.meta.dirname` | Pasta do arquivo atual |

- [TypeScript: Modules Reference](https://www.typescriptlang.org/docs/handbook/modules/reference.html): explica a fundo `NodeNext`, a extensão `.js` e o `verbatimModuleSyntax`.
- [Node.js: ECMAScript modules](https://nodejs.org/api/esm.html): as regras do lado do Node, incluindo `import.meta` e a diferença pro CommonJS.

## Conexões

**Antes:** [[Modularização]], [[Configurando um Projeto TypeScript]] · **Depois:** [[Classes no TypeScript]] · **Relacionados:** [[Gerenciador de Pacotes]], [[Organização de Pastas de um Projeto]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]], [[Estruturas de Dados do Zero]]
