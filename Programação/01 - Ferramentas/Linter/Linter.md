---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Gerenciador de Pacotes]]"
proximo: "[[Formatter]]"
relacionados:
  - "[[Async e Await]]"
  - "[[Configurando um Projeto TypeScript]]"
  - "[[Git Hooks]]"
  - "[[CI e CD com GitHub Actions]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Linter

> [!abstract] Por que isso importa
> Todo projeto profissional de TypeScript tem um ESLint rodando, e a primeira coisa que a CI faz no seu pull request é passar o lint. Se você não sabe ler o que ele aponta, fica travado sem entender por que o PR está vermelho. Sabendo, você pega antes de rodar bugs que levariam uma tarde pra achar, como um `await` esquecido.

**Ao final, você consegue:**
- ler uma saída do ESLint e dizer qual regra disparou, em que linha e que bug ela evita;
- configurar o ESLint com as regras recomendadas num projeto TypeScript;
- desligar uma regra só numa linha, com motivo, em vez de desligar no projeto inteiro.

## Código certo e suspeito ao mesmo tempo

Olhe estas linhas e tente achar o problema:

```js
const nome = "Ana";            // declarada e nunca usada: esqueceu de alguma coisa?
if (idade == "18") { /* ... */ } // == converte tipos: "18" == 18 dá true
```

Nenhuma dá erro. O programa roda. Mas a primeira sugere que você esqueceu algo, e a segunda usa `==`, que converte os tipos antes de comparar e deixa bugs passarem escondidos. É código **certo e suspeito ao mesmo tempo**.

O **linter** é um programa que lê o seu código **sem rodar** (isso se chama **análise estática**) e compara com uma lista de **regras**: "variável nunca usada", "não use `==`", "Promise sem `await`". Em JavaScript e TypeScript, o padrão é o **ESLint**.

```text
src/index.ts
  1:7   error  'nome' is assigned a value but never used  @typescript-eslint/no-unused-vars
  2:11  error  Expected '===' and instead saw '=='         eqeqeq

✖ 2 problems (2 errors, 0 warnings)
```

Cada linha da saída diz **onde** (linha:coluna), **o quê** (a mensagem) e **qual regra** (no fim). O nome da regra é o que você pesquisa: a documentação de cada regra explica o bug que ela evita, com exemplos.

## Linter não é formatter

Os dois andam juntos e vivem sendo confundidos. O **linter** cuida da **qualidade**: o que o código faz pode estar errado. O [[Formatter]] cuida da **aparência**: espaços, aspas, quebras de linha, sem mudar nada do que o código faz. Você quer os dois.

> [!warning] Erro comum
> ESLint e Prettier brigando: um formata de um jeito, o outro reclama daquele jeito. Instale o `eslint-config-prettier`, que desliga as regras de estilo do ESLint, e deixe a aparência só com o formatter.

## Configurando num projeto TypeScript

No ESLint 9 em diante, a configuração fica num `eslint.config.js` (o "flat config"). Tutoriais antigos usam `.eslintrc`, que era o formato anterior. Pra TypeScript, você soma as regras recomendadas do ESLint com as do **typescript-eslint**:

```bash
npm install --save-dev eslint @eslint/js typescript-eslint typescript
```

```js
// eslint.config.js (o projeto precisa de "type": "module" no package.json)
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  js.configs.recommended,          // regras recomendadas pela equipe do ESLint
  ...tseslint.configs.recommended, // as do TypeScript (inclui proibir any explícito)
  {
    rules: {
      eqeqeq: "error",             // exige === em vez de ==
    },
  },
];
```

Cada regra tem três níveis: `"off"` (desligada), `"warn"` (sublinhado amarelo, não falha o comando) e `"error"` (vermelho, o comando falha). **Comece pelo recomendado** e só mude uma regra quando tiver motivo.

Pelo terminal, `npx eslint .` analisa o projeto e `npx eslint . --fix` corrige sozinho o que é seguro corrigir. Mas o passo que mais faz diferença é a **extensão do ESLint no [[VS Code]]**: os problemas aparecem sublinhados enquanto você digita, quando corrigir custa um segundo.

> [!info]- Aprofundamento: regras que precisam dos tipos
> Algumas das regras mais valiosas, como `no-floating-promises` (que pega o `await` esquecido de [[Async e Await]]), precisam que o ESLint leia os tipos do TypeScript. Pra isso, troque `recommended` por `recommendedTypeChecked` e diga onde está o `tsconfig.json`:
> ```js
> ...tseslint.configs.recommendedTypeChecked,
> { languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } } },
> ```
> O lint fica mais lento, mas pega bugs que nenhuma outra regra pega.

## Desligar com motivo, rodar em todo lugar

A tentação aparece logo: a regra reclama, você não entende e desliga. Resista. Quase toda regra existe porque alguém já perdeu horas com aquele bug. Entenda primeiro. Se for mesmo um caso pontual, desligue **só naquela linha**, com o motivo depois de `--`:

```ts
// eslint-disable-next-line no-console -- log de diagnóstico, sai depois do deploy
console.log(dados);
```

E o linter só protege se roda. Crie o script `"lint": "eslint ."` no `package.json` e faça ele rodar em três momentos: **no editor**, enquanto você digita; **antes do commit**, com [[Git Hooks]]; e **na CI**, a cada pull request. A CI é a garantia final: nem quem não configurou o editor consegue juntar código que quebra as regras.

> [!warning] Erro comum
> Ligar o linter num projeto antigo, ver 3.000 avisos e desistir. Comece rodando `--fix` no que é automático, trate os erros antes dos avisos e vá ligando o resto aos poucos, pasta por pasta.

## Resumo

- O linter lê o código sem rodar e aponta bugs prováveis; cada aviso traz a linha e o nome da regra, que é o que você pesquisa.
- Linter cuida da qualidade, formatter da aparência; `eslint-config-prettier` evita a briga.
- Comece com as regras recomendadas (`@eslint/js` + `typescript-eslint`).
- Regra desligada, só numa linha e com motivo.
- Rode no editor, antes do commit e na CI.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/linter`, fora do repositório de estudos (o desafio instala o ESLint num projeto npm próprio).

**Desafio (30 min).** Monte o lint do seu projeto modelo de TypeScript. Em `~/lab/linter`, crie um projeto com `"type": "module"`, instale ESLint e typescript-eslint e configure o `eslint.config.js` com as regras recomendadas, `eqeqeq` e o modo com tipos (`recommendedTypeChecked`). Crie um script `lint`. Depois escreva `src/index.ts` com quatro pecados: uma variável nunca usada, um `==`, um parâmetro tipado como `any` e uma função `async` chamada sem `await`. Rode, leia cada aviso e corrija.

> [!todo] Pronto quando
> - antes de corrigir, `npm run lint` falha citando as quatro regras (variável não usada, `eqeqeq`, `any` e Promise sem `await`);
> - depois de corrigir, `npm run lint` passa sem erros nem avisos;
> - você explica, pra cada regra, que bug ela evita;
> - tirar de novo um `await` faz o lint falhar.

> [!tip]- Dica
> O modo com tipos precisa de um `tsconfig.json` que inclua `src`. Se o ESLint reclamar que o arquivo não está no projeto, é esse `include` que falta.

> [!success]- Solução
> ```js
> // eslint.config.js
> import js from "@eslint/js";
> import tseslint from "typescript-eslint";
>
> export default [
>   { ignores: ["dist", "eslint.config.js"] },       // não analisa o build nem a própria config
>   js.configs.recommended,
>   ...tseslint.configs.recommendedTypeChecked,      // regras que leem os tipos
>   {
>     languageOptions: {
>       parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
>     },
>     rules: { eqeqeq: "error" },
>   },
> ];
> ```
> ```ts
> // src/index.ts, já corrigido
> async function salvar(dado: string): Promise<void> { // era (dado: any)
>   await Promise.resolve(dado);
> }
>
> const idade = Number(process.argv[2]);
> if (idade === 18) {                                // era ==
>   await salvar("maior de idade");                  // era salvar(...) sem await
> }
> ```
> As regras que disparam são `@typescript-eslint/no-unused-vars`, `eqeqeq`, `@typescript-eslint/no-explicit-any` e `@typescript-eslint/no-floating-promises`. O erro mais comum é desligar a regra do `any` no projeto pra "fazer passar": aí o TypeScript para de checar justamente onde mais precisa.

## Me teste

> [!question]- Qual a diferença entre linter e formatter?
> O linter aponta problemas de qualidade e bugs prováveis, como variável não usada ou `==`. O formatter só arruma a aparência e nunca muda o que o código faz.

> [!question]- A CI acusou `2:11 error Expected '===' and instead saw '==' eqeqeq`. O que essa linha te diz?
> Que na linha 2, coluna 11, há um `==` e a regra `eqeqeq` exige `===`. O nome da regra no fim é o que você pesquisa pra entender o motivo.

> [!question]- Por que rodar o linter também na CI, se ele já roda no editor?
> Porque nem todo mundo do time configurou o editor. Na CI, código que quebra as regras não entra na branch principal, não importa quem escreveu.

> [!question]- Quando é aceitável desligar uma regra, e como?
> Quando há um motivo real e pontual. Desligue só na linha, com `// eslint-disable-next-line regra -- motivo`, nunca no projeto inteiro por preguiça.

> [!question]+ Por que o ESLint marca `if (idade == "18")`?
> - a) Porque `==` é mais lento que `===`
> - b) Porque comparar com string é proibido em JavaScript
> - c) Porque falta ponto e vírgula
> - d) Porque `==` converte os tipos antes de comparar e esconde bugs
>
> > [!check]- Resposta
> > **d)** Com `==`, `"18" == 18` dá `true` e `0 == ""` também: a conversão de tipos esconde bugs. O `===` compara valor e tipo. A a) é a confusão comum: a diferença de velocidade não é o motivo da regra.

## Consulta rápida

| Comando / sintaxe | O que faz |
|---|---|
| `npx eslint .` | Analisa o projeto |
| `npx eslint . --fix` | Corrige o que for seguro automaticamente |
| `"off"` / `"warn"` / `"error"` | Níveis de uma regra |
| `// eslint-disable-next-line regra -- motivo` | Ignora a regra só na próxima linha |
| `"source.fixAll.eslint": "explicit"` | Em `editor.codeActionsOnSave`, corrige ao salvar no VS Code |

- [Regras do ESLint](https://eslint.org/docs/latest/rules/): cada regra explica o bug que evita, com exemplos certos e errados.
- [typescript-eslint: Getting Started](https://typescript-eslint.io/getting-started/): a configuração oficial pra TypeScript, incluindo o modo com tipos.

## Conexões

**Antes:** [[Gerenciador de Pacotes]] · **Depois:** [[Formatter]] · **Relacionados:** [[Async e Await]], [[Configurando um Projeto TypeScript]], [[Git Hooks]], [[CI e CD com GitHub Actions|GitHub Actions]]
