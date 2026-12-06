---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Terminal]]"
proximo: "[[Paradigmas de Programação]]"
relacionados:
  - "[[Debugger no VS Code]]"
  - "[[Debugging]]"
  - "[[Como Fazer Boas Perguntas]]"
  - "[[Escopo]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Ler Mensagens de Erro

> [!abstract] Por que isso importa
> No primeiro emprego, o que mais pesa não é saber tudo: é conseguir se virar quando algo quebra. Quem cola o erro inteiro no chat do time com "deu isso aqui" gasta o tempo de alguém; quem lê a mensagem, acha a linha e chega dizendo "o `usuario` vem `undefined` daqui, mas não sei por quê" ganha confiança rápido. A mensagem de erro não é uma bronca: é o computador contando o que deu errado, e quase sempre ele conta.

**Ao final, você consegue:**
- separar uma mensagem de erro em tipo, o quê e onde, e abrir a linha certa no editor;
- achar, numa pilha de chamadas, a primeira linha que é do seu código;
- voltar do sintoma (onde o erro estourou) até a causa (onde o valor ficou errado).

## As três partes de toda mensagem

Você roda o programa e o terminal se enche de texto vermelho. O impulso é copiar tudo e colar em algum lugar perguntando "o que é isso?". Antes, olhe com calma:

```text
/home/ana/tarefas/src/main.ts:12
  console.log(tarefa.titulo.toUpperCase());
                            ^
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
    at listar (/home/ana/tarefas/src/main.ts:12:29)
    at main (/home/ana/tarefas/src/main.ts:20:3)
    at ... node:internal ...
```

Parece assustador, mas são só três informações.

O **tipo** é `TypeError`: você usou um valor do jeito errado. O **o quê** é a frase depois dos dois pontos: "não consigo ler propriedades de `undefined` (tentando ler `toUpperCase`)". Ou seja, alguma coisa antes do `.toUpperCase()` é `undefined`, e olhando a linha, é `tarefa.titulo`. O **onde** é `main.ts:12:29`: arquivo, linha 12, coluna 29. O erro até desenha um `^` apontando.

As linhas que começam com `at` são a **pilha de chamadas** (o **stack trace**): o caminho que o programa fez até o erro. A de cima é onde explodiu; a de baixo, quem chamou essa função; e assim por diante. A pilha pode ter dezenas de linhas. A dica de ouro: **procure a primeira linha que é do seu código** e ignore `node:internal` e `node_modules`.

> [!warning] Erro comum
> Ler só a primeira palavra. "Deu TypeError" não ajuda ninguém, nem você. A resposta está na frase inteira e no `arquivo:linha`. No [[VS Code]], `Ctrl + clique` no caminho do erro abre o arquivo direto na linha.

## O erro mostra o sintoma, não a causa

Esta é a parte mais importante da nota. Veja este código e o erro que ele dá:

```ts
const tarefas = [{ titulo: "Estudar" }, { titulo: "Treinar" }];
for (let i = 0; i <= tarefas.length; i++) {
  console.log(tarefas[i].titulo);
}
```

```text
Estudar
Treinar
TypeError: Cannot read properties of undefined (reading 'titulo')
    at main.ts:3:26
```

O erro aponta a linha 3. Mas a linha 3 está certa: `tarefas[i].titulo` é exatamente o que você queria. Então investigue, como detetive:

- **O quê?** `tarefas[i]` era `undefined` quando o código tentou ler `.titulo`.
- **Quando?** Os dois títulos apareceram antes da quebra: foi na terceira volta, com `i = 2`.
- **Por quê?** `tarefas[2]` não existe, a lista só tem as posições 0 e 1. O laço vai até `i <= length`, uma volta a mais.

A **correção** está na **linha 2**: `i < tarefas.length`, ou um `for...of`, que nem tem esse problema. É o raciocínio que você vai usar a vida inteira: **o erro aparece onde o valor ruim foi usado, não onde ele foi criado**. Você volta pelo caminho até achar onde o valor ficou errado.

> [!warning] Erro comum
> Colocar `?.` em tudo (`tarefas[i]?.titulo`) pra "resolver". O erro some, mas o bug continua: o programa segue com dados errados e o problema volta mais tarde, de outro jeito e mais difícil de achar. Descubra **por que** o valor veio vazio.

## Um roteiro pra quando travar

Siga esta ordem. Você vai se surpreender com quantas vezes o problema some antes do passo 5:

1. **Leia a mensagem inteira**, devagar.
2. **Vá na linha indicada** (a primeira do seu código na pilha).
3. **Pergunte: que valor eu esperava aqui, e que valor tem de verdade?** Um `console.log` logo antes da linha responde.
4. **Reduza ao menor caso possível.** Tire tudo o que não importa até o erro aparecer em poucas linhas; nesse processo, muitas vezes a causa aparece.
5. **Pesquise a mensagem exata**, sem os seus nomes de variável: `"Cannot read properties of undefined"`.
6. **Ainda travado?** Pergunte com contexto: a mensagem inteira, o trecho do código e o que você já tentou. A nota [[Como Fazer Boas Perguntas]] fala disso.

Vale também pra IA: colar o erro sem ler tira de você exatamente a habilidade desta nota. Leia primeiro; se precisar de ajuda, mande a mensagem **inteira** e o código, não só "deu erro".

## Os erros que você mais vai ver

Alguns erros aparecem tanto que vale conhecer a tradução. Saber o que querem dizer já é metade da solução:

| Erro | Tradução | Causa típica |
|---|---|---|
| `TypeError: Cannot read properties of undefined (reading 'x')` | tentou ler `.x` de algo vazio | dado não carregou, índice errado |
| `TypeError: x is not a function` | chamou algo que não é função | nome errado, import errado, esqueceu de exportar |
| `ReferenceError: x is not defined` | essa variável não existe aqui | erro de digitação, fora do [[Escopo]] |
| `SyntaxError: Unexpected token` | código ou JSON mal escrito | faltou `}`, `)` ou vírgula; JSON inválido |
| `RangeError: Maximum call stack size exceeded` | função chamando a si mesma sem parar | faltou o caso base da [[Recursão]] |
| `Error: ENOENT: no such file or directory` | o arquivo não existe | caminho errado, pasta atual errada |
| `Cannot find module 'x'` | o import não foi encontrado | pacote não instalado (`npm install`) ou caminho errado |

Quando o erro estoura dentro de `node_modules`, dá vontade de culpar a biblioteca. Quase sempre, o culpado é o valor que **você** passou pra ela. Ache a primeira linha sua na pilha.

## Os erros do TypeScript

O TypeScript avisa **antes** de rodar: sublinha em vermelho no editor e aparece no `npx tsc --noEmit`. A mensagem tem outra cara:

```text
src/main.ts:8:15 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

O `TS2345` é o código do erro; pesquisar o código traz explicações prontas. Essas mensagens ficam mais fáceis lidas de trás pra frente: "o **parâmetro** espera `number`, e você passou uma `string`". Quando a mensagem for longa, cheia de tipos aninhados, a **última** linha costuma ser a causa mais específica.

Um erro de tipo costuma gerar outros em cascata. Corrija o **primeiro** da lista; muitas vezes os outros somem junto.

> [!warning] Erro comum
> Achar que o `tsx` checa tipos. Ele só remove os tipos e roda: um `const n: number = "5"` roda sem reclamar. Quem acusa erro de tipo é o editor e o `npx tsc --noEmit`. Rode os dois antes de abrir um PR.

## Resumo

- O erro aparece onde o valor ruim foi usado; o bug está onde ele foi criado. Volte o caminho.
- Toda mensagem tem tipo, o quê e onde: leia a frase inteira e abra o `arquivo:linha`.
- Na pilha, procure a primeira linha do seu código; ignore `node:internal` e `node_modules`.
- Não esconda o sintoma com `?.`: descubra por que o valor veio vazio.
- No TypeScript, corrija o primeiro erro da lista; e lembre que o `tsx` não checa tipos.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/erros/`.

**Desafio (35 min).** Quebrar as coisas de propósito é o jeito mais rápido de perder o medo delas. Em `praticas/erros/erros.ts`, provoque estes erros, **um de cada vez** (comente o anterior antes de escrever o próximo), rodando com `npx tsx erros.ts`:

1. um `ReferenceError`;
2. um `TypeError` de `undefined`;
3. um `x is not a function`;
4. um `RangeError` (uma função que chama a si mesma sem parar);
5. um `ENOENT` (leia um arquivo que não existe com `readFileSync` de `node:fs`).

Por fim, num arquivo separado, `tipo.ts`, escreva `const n: number = "5";` e rode com `npx tsx tipo.ts`. Depois veja o erro de tipo no editor (passe o mouse no sublinhado vermelho) ou com `npx tsc --noEmit tipo.ts`, se o TypeScript estiver instalado na pasta. Pra cada um dos 6, anote numa tabela: tipo, a frase do "o quê", `arquivo:linha` e a causa em uma linha.

> [!todo] Pronto quando
> - a tabela tem os 6 erros, cada um com tipo, frase, local e causa;
> - você consegue dizer a causa de cada um só olhando a mensagem, sem ver o código;
> - você sabe explicar por que o erro 6 não apareceu no `npx tsx`.

> [!tip]- Dica
> O TypeScript vai sublinhar a maioria desses erros no editor antes de você rodar: tudo bem, é isso que ele faz. O `tsx` roda mesmo assim, e é o erro de execução que você quer ver.

> [!success]- Solução
> ```ts
> import { readFileSync } from "node:fs";
>
> // 1. ReferenceError: total is not defined
> // console.log(total);
>
> // 2. TypeError: Cannot read properties of undefined (reading 'nome')
> // const usuarios = [{ nome: "Ana" }];
> // console.log(usuarios[5].nome);
>
> // 3. TypeError: usuario.salvar is not a function
> // const usuario = { nome: "Ana" }; // o editor sublinha, mas o tsx roda
> // usuario.salvar();
>
> // 4. RangeError: Maximum call stack size exceeded
> // function contar(n: number): number { return contar(n + 1); } // sem caso base
> // contar(0);
>
> // 5. Error: ENOENT: no such file or directory, open 'nao-existe.json'
> // readFileSync("nao-existe.json", "utf-8");
> ```
> E no `tipo.ts`, `const n: number = "5";` roda sem erro no `tsx`, mas o editor e o `tsc` mostram `error TS2322: Type 'string' is not assignable to type 'number'.`
> O 6 não aparece no `npx tsx` porque ele não checa tipos: só o `tsc` e o editor checam. O erro mais comum no desafio é rodar tudo de uma vez: o programa para no primeiro erro e os outros nunca aparecem.

## Me teste

> [!question]- Quais são as três informações de uma mensagem de erro?
> O tipo (`TypeError`, `ReferenceError`...), a frase que descreve o que aconteceu e o local, no formato `arquivo:linha:coluna`.

> [!question]- Por que a linha do erro nem sempre é a linha do bug?
> Porque o erro estoura onde o valor ruim foi usado. O bug pode estar antes, onde esse valor foi criado ou calculado, como o `<=` no laço que leu uma posição que não existia.

> [!question]- A pilha tem 30 linhas, a maioria de `node_modules`. Por onde começar?
> Pela primeira linha que é do seu código. Quase sempre o problema é o valor que você passou pra biblioteca, não a biblioteca.

> [!question]- Por que colocar `?.` em tudo não resolve o bug?
> O erro some, mas o valor continua errado. O programa segue com dados ruins e o problema volta mais tarde, escondido e mais difícil de achar.

> [!question]+ `TypeError: Cannot read properties of undefined (reading 'nome')` na linha `console.log(usuario.nome)`. Qual o problema?
> - a) A propriedade `nome` não existe no objeto
> - b) `nome` é `undefined`
> - c) Falta importar `nome`
> - d) `usuario` é `undefined`
>
> > [!check]- Resposta
> > **d)** O erro é ao **ler de** `undefined`: quem é `undefined` é o que vem antes do ponto, o `usuario`. A a) é a confusão comum: se só faltasse `nome`, o resultado seria `undefined`, sem erro nenhum.

> [!question]+ `const n: number = "5"` roda sem erro com `npx tsx`. Por quê?
> - a) O `tsx` só remove os tipos e roda; quem checa tipos é o `tsc` e o editor
> - b) O TypeScript converte `"5"` em número sozinho
> - c) Erros de tipo só aparecem em produção
> - d) Falta o `strict: true` no `tsconfig.json`
>
> > [!check]- Resposta
> > **a)** O `tsx` executa sem checar tipos. A d) é tentadora, mas atribuir string a `number` é erro mesmo sem `strict`; só que ele aparece no `npx tsc --noEmit` e no editor, não no `tsx`.

## Consulta rápida

| Erro | Primeiro suspeito |
|---|---|
| `Cannot read properties of undefined` | Dado vazio, índice errado |
| `is not a function` | Nome ou import errado |
| `is not defined` | Digitação, escopo |
| `Unexpected token` | Faltou `}`, `)`, `,` ou JSON inválido |
| `Maximum call stack size exceeded` | Recursão sem caso base |
| `ENOENT` | Caminho do arquivo, pasta atual |
| `Cannot find module` | `npm install` ou caminho do import |
| `TS2345` / `TS2322` | Tipo do argumento ou da atribuição errado |

- [MDN: Referência de erros do JavaScript](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Errors): uma página pra cada mensagem, com o que causa e como corrigir.
- [Node.js: Common system errors](https://nodejs.org/api/errors.html#common-system-errors): o que significa cada código de sistema, como `ENOENT` e `EACCES`.

## Conexões

**Antes:** [[Funções]], [[Terminal]] · **Depois:** [[Paradigmas de Programação]] · **Relacionados:** [[Debugging]], [[Debugger no VS Code]], [[Como Fazer Boas Perguntas]], [[Escopo]]
