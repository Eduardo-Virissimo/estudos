---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Node.js]]"
  - "[[Gerenciador de Pacotes]]"
proximo: "[[Tipos Básicos do TypeScript]]"
relacionados:
  - "[[Módulos ES (import e export)]]"
  - "[[Linter]]"
  - "[[Git Básico]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Configurando um Projeto TypeScript

> [!abstract] Por que isso importa
> No primeiro dia num time, você clona o repositório e roda `npm install`, `npm run dev` e `npm run check`. Num teste técnico para casa, você cria o projeto do zero, e quem avalia olha o `tsconfig.json` e o `.gitignore` antes de ler uma linha do código. Saber montar um projeto sem tutorial aberto, e entender o que cada comando confere, é o que evita o clássico "rodou na minha máquina, mas a CI quebrou".

**Ao final, você consegue:**
- criar um projeto TypeScript do zero, com `package.json`, `tsconfig.json`, `src/` e `.gitignore`, sem consultar tutorial;
- escolher entre `tsx`, `tsc --noEmit` e `tsc` sabendo qual confere os tipos e qual gera JavaScript;
- explicar por que `strict: true` fica ligado e o que vai ou não vai pro Git.

## Montando o projeto do zero

Um `teste.ts` solto rodado com `npx tsx teste.ts` serve pra experimentar. Quando o código ganha vários arquivos, dependências e precisa rodar no computador de outra pessoa, ele vira um **projeto**. O exemplo desta nota é o começo do [[Gerenciador de Tarefas no Terminal]]:

```bash
mkdir tarefas && cd tarefas
git init                                      # versionar desde o começo
npm init -y                                   # cria o package.json
npm install -D typescript tsx @types/node     # -D = só pra desenvolvimento
npx tsc --init                                # cria o tsconfig.json
mkdir src
```

Cada pacote tem um papel. O **`typescript`** traz o compilador `tsc`, que confere os tipos e gera JavaScript. O **`tsx`** roda arquivos `.ts` direto, rápido, sem gerar nada. O **`@types/node`** traz os tipos do próprio Node (`process`, `fs`), pra o editor saber que eles existem.

O `-D` instala como **dependência de desenvolvimento**: coisas que você usa pra programar, mas que o programa não precisa pra rodar (o [[Gerenciador de Pacotes]] detalha a diferença). Depois, edite o `package.json` pra ficar assim:

```json
{
  "name": "tarefas",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/main.ts",
    "check": "tsc --noEmit",
    "build": "tsc",
    "start": "node dist/main.js"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

O `"type": "module"` liga o `import`/`export` moderno ([[Módulos ES (import e export)]]). Os `scripts` são atalhos: `npm run dev` roda e recarrega quando você salva, `npm run check` confere os tipos, `npm run build` gera o JavaScript e `npm start` (que dispensa o `run`) roda o JavaScript gerado.

> [!warning] Erro comum
> `Cannot find name 'process'. Do you need to install type definitions for node?` Faltou o `@types/node`. Sem ele, o TypeScript não sabe que `process`, `fs` e companhia existem. Instale com `npm install -D @types/node`.

## O tsconfig e a opção que mais importa

O `tsconfig.json` é a lista de regras do compilador. Troque o que o `tsc --init` gerou por esta base enxuta pra projetos Node:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "sourceMap": true
  },
  "include": ["src"]
}
```

Duas opções fazem a diferença. **`strict: true`** liga de uma vez todas as checagens importantes, inclusive a que obriga você a tratar [[null e undefined]]. Sem ela, o TypeScript deixa passar boa parte dos bugs que ele existe pra pegar. **`noUncheckedIndexedAccess`** faz `lista[0]` ter o tipo `T | undefined`, porque aquele índice pode não existir.

O resto é encanamento. `rootDir` e `outDir` dizem que o código fica em `src/` e o JavaScript gerado vai pra `dist/`. `module: NodeNext` segue as regras de módulos do Node. `skipLibCheck` pula a checagem dos tipos das bibliotecas (só deixa o build mais rápido). `sourceMap` faz os erros apontarem pra linha do seu `.ts`, e não do `.js` gerado.

> [!warning] Erro comum
> Desligar o `strict` "pra parar de reclamar". Os erros continuam lá; você só para de vê-los, e eles aparecem rodando, em produção, na pior hora. Se o `strict` aponta muita coisa, corrija aos poucos, mas mantenha ligado.

Um detalhe que estranha no começo: com `NodeNext`, os imports entre os seus arquivos levam a extensão **`.js`**, mesmo o arquivo sendo `.ts`: `import { carregar } from "./armazenamento.js"`. É assim mesmo, porque o import aponta pro arquivo que vai existir depois de compilado. O motivo completo está em [[Módulos ES (import e export)]].

## Rodou não quer dizer que está certo

Esta é a ideia mais importante da nota. Existem três comandos, e só dois deles conferem os tipos:

| Comando | Confere tipos? | Gera `.js`? | Quando usar |
|---|---|---|---|
| `npm run dev` (`tsx`) | não | não | enquanto programa, pela rapidez |
| `npm run check` (`tsc --noEmit`) | sim | não | antes do commit e na CI |
| `npm run build` (`tsc`) | sim | sim, em `dist/` | pra gerar a versão de produção |

O `tsx` é rápido justamente porque **não confere nada**: ele apaga os tipos e executa o que sobra. Um erro de tipo só aparece quando aquela linha roda, e às vezes nem isso. Veja:

```ts
// src/main.ts
const tarefas = ["Estudar", "Treinar"];
const sexta = tarefas[5];             // a posição 5 não existe
console.log(sexta.toUpperCase());
```

```bash
npm run dev
# TypeError: Cannot read properties of undefined (reading 'toUpperCase')

npm run check
# src/main.ts:3:13 - error TS18048: 'sexta' is possibly 'undefined'.
```

O `dev` só descobriu o problema quando a linha explodiu. O `check` avisou **antes** de rodar, com o arquivo, a linha e o motivo. A correção é tratar o caso: `console.log(sexta?.toUpperCase() ?? "Não existe tarefa 6")`.

O fluxo do dia a dia fica assim: `npm run dev` enquanto programa (o editor vai sublinhando os erros em vermelho) e `npm run check` antes de cada commit. Em times, a CI roda o `check` em todo PR, então o erro que você não viu localmente aparece lá, com o seu nome.

> [!info]- Aprofundamento: o Node rodando `.ts` direto
> As versões recentes do Node já executam arquivos `.ts` direto (`node src/main.ts`). Funciona do mesmo jeito que o `tsx`: apaga os tipos e roda, **sem conferir** nada. Ele também recusa algumas sintaxes que só existem no TypeScript, como `enum`. Pra conferir os tipos, continua sendo o `tsc`.

## O que vai pro Git

Antes do primeiro commit, crie o `.gitignore`:

```gitignore
node_modules/
dist/
.env
```

O `node_modules/` tem centenas de megabytes e se recria inteiro com `npm install`. O `dist/` se recria com `npm run build`. O `.env` guarda senhas e chaves, e **nunca** vai pro Git.

Já o **`package-lock.json` vai**: ele trava a versão exata de cada pacote, pra que você, um colega e a CI instalem exatamente a mesma coisa. A estrutura final:

```text
tarefas/
├── src/
│   └── main.ts
├── dist/              (gerado, fora do Git)
├── node_modules/      (gerado, fora do Git)
├── .gitignore
├── package.json
├── package-lock.json  (vai pro Git)
└── tsconfig.json
```

> [!warning] Erro comum
> Fazer o primeiro commit antes de criar o `.gitignore`. O `node_modules` entra no histórico, e mesmo que você apague depois, ele continua pesando no repositório. Antes do `git commit`, rode `git status`: se o `node_modules` não aparece na lista, está tudo certo.

## Resumo

- `tsx` roda sem conferir tipos; `tsc --noEmit` só confere; `tsc` confere e gera o `dist/`. Rodou não quer dizer que está certo.
- Um projeto tem `package.json`, `tsconfig.json`, `src/` e `.gitignore`.
- `npm run dev` enquanto programa, `npm run check` antes de cada commit.
- `strict: true` e `noUncheckedIndexedAccess` sempre ligados.
- `node_modules`, `dist` e `.env` ficam fora do Git; o `package-lock.json` vai.

## Pratique

**Onde fazer:** no repositório próprio `modelo-ts`, fora do repositório de estudos: ele é o modelo que [[Git Hooks]] e [[GitHub e Pull Requests]] continuam, então merece ir pro GitHub.

**Desafio (45 min).** Crie na sua pasta de projetos (ex.: `~/projetos/modelo-ts`) um **projeto modelo**, que você vai copiar pra começar todos os próximos. Monte do zero, sem olhar esta nota: `git init`, `package.json` com os quatro scripts, o `tsconfig.json` enxuto e o `.gitignore`. Escreva um `src/main.ts` com o erro do `tarefas[5]` de propósito e confirme a diferença entre `dev` e `check`. Depois corrija, rode `build`, rode `start` e abra o `dist/main.js` pra ver no que o seu TypeScript se transformou. Termine com o primeiro commit.

> [!todo] Pronto quando
> - com o erro, `npm run dev` explode rodando e `npm run check` acusa `TS18048` sem rodar;
> - depois da correção, `npm run check` termina sem erro e `npm start` roda o `dist/main.js`;
> - `git ls-files` lista `package-lock.json` e não lista nada de `node_modules/` nem `dist/`.

> [!tip]- Dica
> Se o `npm start` disser que não acha `dist/main.js`, confira o `rootDir`, o `outDir` e se você rodou o `build` antes. Se o `check` não acusar o `tarefas[5]`, falta o `noUncheckedIndexedAccess`.

> [!success]- Solução
> ```bash
> mkdir -p ~/projetos/modelo-ts && cd ~/projetos/modelo-ts
> git init
> npm init -y
> npm install -D typescript tsx @types/node
> npx tsc --init          # depois troque o conteúdo pelo tsconfig enxuto
> mkdir src
> printf 'node_modules/\ndist/\n.env\n' > .gitignore
> # edite o package.json: "type": "module" e os scripts dev, check, build, start
> npm run check           # com o erro: TS18048
> # corrija o main.ts com ?. e ??
> npm run check && npm run build && npm start
> git status              # node_modules e dist não aparecem
> git add . && git commit -m "chore: projeto modelo TypeScript"
> ```
> Funciona porque o `.gitignore` existe antes do `git add .`, e o `build` gera o `dist/` que o `start` espera. O erro mais comum é rodar o `npm start` antes do `build`: o `dist/` ainda não existe, e o Node responde `Cannot find module`.

No [[Gerenciador de Tarefas no Terminal]], a Etapa 1 é exatamente este desafio: o projeto pronto, com `npm run check` passando e o primeiro commit no GitHub.

## Me teste

> [!question]- Qual a diferença entre `tsx`, `tsc --noEmit` e `tsc`?
> O `tsx` executa o TypeScript direto, sem conferir tipos. O `tsc --noEmit` só confere os tipos, sem gerar arquivo. O `tsc` confere e gera os `.js` na pasta de saída (`dist/`).

> [!question]- O que o `noUncheckedIndexedAccess` muda em `lista[3]`?
> O tipo passa a ser `T | undefined`, porque o índice pode não existir. Isso obriga você a tratar o caso antes de usar o valor, com `?.`, `??` ou um `if`.

> [!question]- Apareceu `Cannot find name 'process'`. O que falta?
> O pacote `@types/node`, com os tipos do Node. Instale com `npm install -D @types/node`.

> [!question]- Por que o `package-lock.json` vai pro Git, e o `node_modules` não?
> O `package-lock.json` é pequeno e trava as versões exatas, pra todo mundo instalar o mesmo. O `node_modules` é enorme e se recria a partir dele com `npm install`.

> [!question]+ Qual comando **só confere os tipos**, sem gerar nenhum arquivo?
> - a) `tsx src/main.ts`
> - b) `tsc`
> - c) `tsc --noEmit`
> - d) `node dist/main.js`
>
> > [!check]- Resposta
> > **c)** O `--noEmit` manda o `tsc` conferir e não gerar nada, ideal pra CI e antes do commit. A confusão mais comum é a a): o `tsx` roda, mas não confere tipo nenhum.

> [!question]+ `npm run dev` rodou sem erro nenhum. O que dá pra concluir?
> - a) Que não há erro de tipo no projeto
> - b) Que o build de produção vai funcionar
> - c) Que a CI vai passar
> - d) Só que o código executou; erros de tipo podem continuar lá
>
> > [!check]- Resposta
> > **d)** O `tsx` apaga os tipos sem conferir, então um erro de tipo só aparece se aquela linha explodir rodando. A a) é a armadilha clássica: quem confere é o `npm run check`.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `npm init -y` | Cria o `package.json` |
| `npm install -D typescript tsx @types/node` | Instala as ferramentas |
| `npx tsc --init` | Cria o `tsconfig.json` |
| `npm run dev` | Roda e recarrega (`tsx watch`) |
| `npm run check` | Confere os tipos (`tsc --noEmit`) |
| `npm run build` | Gera o `dist/` (`tsc`) |
| `npm start` | Roda o JavaScript gerado |

- [Referência do tsconfig](https://www.typescriptlang.org/tsconfig): cada opção explicada, com exemplo e valor padrão.
- [Documentação do tsx](https://tsx.is/): curta e direta, mostra o modo `watch` e as limitações.

## Conexões

**Antes:** [[Node.js]], [[Gerenciador de Pacotes]] · **Depois:** [[Tipos Básicos do TypeScript]] · **Relacionados:** [[Módulos ES (import e export)]], [[Linter]], [[Git Básico]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
