---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Variáveis e Tipos de Dados]]"
  - "[[Terminal]]"
proximo: "[[Estruturas Condicionais]]"
relacionados:
  - "[[Ler e Escrever Arquivos]]"
  - "[[Async e Await]]"
  - "[[Bash]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Entrada e Saída

> [!abstract] Por que isso importa
> Todo script que o seu time roda no terminal (um seed de banco, um gerador de relatório, um CLI interno) recebe dados de fora e devolve um resultado. Quando a entrada vem torta, ou o erro sai no canal errado, o script quebra de um jeito que ninguém entende, ou o pipeline de CI passa quando devia ter parado. Saber fazer entrada e saída direito é o que transforma um cálculo seu num programa que outra pessoa consegue usar.

**Ao final, você consegue:**
- receber argumentos com `process.argv` e perguntas com `readline`, convertendo e validando o que chega;
- mandar resultado pro `console.log` e problema pro `console.error`, sabendo por que isso importa;
- terminar o programa com o código de saída certo, pra um script ou a CI saber se deu errado.

## Tudo o que chega de fora é texto

Imagine uma calculadora de IMC com `const peso = 70` fixo no código. Pra calcular de outra pessoa, você abre o arquivo, troca o número e roda de novo. Funciona, mas não é um programa: é um cálculo que só você usa. Ao longo desta nota, ela vai virar um programa de verdade.

Antes das ferramentas, a ideia que mais evita bug: **tudo o que vem de fora chega como string**. O usuário digitou `10`? O programa recebe `"10"`. E com string, o `+` não soma, junta:

```ts
const a = "10";
const b = "5";
console.log(a + b);                 // "105": juntou os textos
console.log(Number(a) + Number(b)); // 15: agora sim
```

Então, toda entrada passa por dois passos: **converter** e **validar**. O usuário pode digitar "abc", deixar em branco, ou escrever `1,75` com vírgula, do jeito brasileiro.

```ts
const resposta = "  1,75 ";
const altura = Number(resposta.trim().replace(",", ".")); // 1.75

// Number("abc") não dá erro: devolve NaN ("Not a Number")
if (Number.isNaN(altura) || altura <= 0) {
  console.error("Altura inválida");
}
```

O `.trim()` tira os espaços das pontas e o `.replace(",", ".")` aceita a vírgula. Pense sempre em três casos: o **vazio**, o **não numérico** e o **fora do intervalo** (uma altura de 175 metros).

> [!warning] Erro comum
> Achar que entrada vazia vira `NaN`. Não vira: `Number("")` e `Number("   ")` dão **`0`**. Se você só checar `Number.isNaN`, um Enter em branco passa como "zero quilos". Por isso a validação acima também exige `altura > 0`.

## Dois canais de saída: stdout e stderr

Um programa tem **dois canais de saída** separados. O `console.log` escreve no **stdout** (a saída normal) e o `console.error` no **stderr** (a saída de erro):

```ts
console.log("IMC: 22.9");     // stdout: o resultado
console.error("Peso inválido"); // stderr: o problema
console.table([{ nome: "Ana", imc: 22.9 }, { nome: "Bia", imc: 19.5 }]); // tabela, no stdout
```

No terminal os dois aparecem igual, então pra que separar? Porque quem usa o programa trata cada um de um jeito. Com `npx tsx relatorio.ts > saida.txt`, o `>` manda **só o stdout** pro arquivo. Os erros continuam aparecendo na tela, sem sujar o relatório. Se o erro tivesse saído no `console.log`, a frase "arquivo não encontrado" iria parar no meio do relatório, e ninguém perceberia.

A regra: **resultado no `console.log`, problema no `console.error`**. No [[Bash]], o `2>` redireciona só os erros.

## Argumentos: dados junto com o comando

Em `git commit -m "mensagem"`, o `-m` e a `"mensagem"` são **argumentos**: dados passados junto com o comando. Os seus programas recebem argumentos no `process.argv`:

```ts
// rodando: npx tsx imc.ts 70 1.75
console.log(process.argv);
// [ "C:\\...\\node.exe", "C:\\...\\imc.ts", "70", "1.75" ]

const [peso, altura] = process.argv.slice(2).map(Number); // 70 e 1.75
```

Vieram quatro coisas, não duas. As duas primeiras posições são **sempre** o caminho do Node e o caminho do seu arquivo. Os argumentos de verdade começam na terceira, por isso o `.slice(2)`.

Argumento é ótimo pra ferramenta que roda de uma vez, sem conversa: o `tarefas add "Estudar"` do [[Gerenciador de Tarefas no Terminal]] funciona assim. E se o texto tiver espaço? É o terminal que separa os argumentos: `add Estudar TS` chega como dois (`"Estudar"` e `"TS"`), e `add "Estudar TS"`, com aspas, chega como um só.

> [!info]- Aprofundamento: flags como `--prioridade alta`
> Separar flags na mão vira uma pilha de `if`. O Node já traz um leitor pronto, o `parseArgs`:
> ```ts
> import { parseArgs } from "node:util";
>
> // npx tsx tarefas.ts add "Estudar" --prioridade alta
> const { values, positionals } = parseArgs({
>   args: process.argv.slice(2),
>   options: { prioridade: { type: "string", short: "p" } }, // aceita --prioridade e -p
>   allowPositionals: true,                                  // permite "add" e "Estudar"
> });
> console.log(positionals);       // [ 'add', 'Estudar' ]
> console.log(values.prioridade); // 'alta' (ou undefined, se não veio)
> ```
> Uma flag que não está em `options` faz o `parseArgs` lançar um erro: trate com `try/catch` (ver [[Exceções e try-catch]]) e mostre o jeito certo de usar.

> [!warning] Erro comum
> Esquecer o `.slice(2)`. Aí o seu "primeiro argumento" é o caminho do `node.exe`, e `Number` disso dá `NaN`. Na primeira vez, esse erro confunde muito, porque você jura que passou um número.

## Perguntar e esperar a resposta

Quando o programa precisa **conversar** (perguntar, esperar o Enter e seguir), use o `readline`:

```ts
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

async function main() {
  const rl = readline.createInterface({ input, output }); // liga teclado e tela
  const nome = await rl.question("Qual seu nome? ");      // mostra e espera o Enter
  console.log(`Bem-vindo, ${nome.trim()}!`);
  rl.close(); // sem isso o programa não termina
}

main();
```

O `await` é o que faz o programa esperar a resposta em vez de seguir em frente. Você vai entender a fundo em [[Async e Await]]; por enquanto, copie a estrutura: perguntas com `await rl.question(...)`, dentro de uma função `async`.

> [!warning] Erro comum
> Esquecer o `rl.close()`. O programa mostra a mensagem e fica pendurado no terminal, sem terminar. Enquanto o `readline` está aberto, o Node acha que ainda pode chegar coisa do teclado e espera. Fechou as perguntas, feche o `readline`.

## A calculadora pronta, com código de saída

Agora a calculadora vira programa. Um padrão comum em CLIs: aceitar os dados por argumento (rápido pra quem já sabe usar) e, se não vierem, **perguntar**.

```ts
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// Pergunta até vir um número válido, em vez de quebrar o programa
async function lerNumero(rl: readline.Interface, pergunta: string): Promise<number> {
  while (true) {
    const n = Number((await rl.question(pergunta)).trim().replace(",", "."));
    if (!Number.isNaN(n) && n > 0) return n;
    console.error("Digite um número maior que zero.");
  }
}

async function main() {
  let [peso, altura] = process.argv.slice(2).map(Number);
  if (!(peso > 0 && altura > 0)) { // faltou argumento ou veio inválido (NaN, 0, negativo): pergunta
    const rl = readline.createInterface({ input, output });
    peso = await lerNumero(rl, "Peso (kg): ");
    altura = await lerNumero(rl, "Altura (m): ");
    rl.close();
  }
  console.log(`IMC: ${(peso / altura ** 2).toFixed(1)}`);
}

main();
```

Repare no `lerNumero`: resposta inválida não derruba nada. Ele avisa no `console.error` e pergunta de novo.

Falta uma última saída, que você não vê mas outros programas leem: o **código de saída**. Todo programa, ao terminar, devolve um número pro sistema. **`0` é sucesso**; qualquer outro é erro. Scripts, [[Git Hooks]] e a CI usam esse número pra decidir se continuam ou param.

```ts
if (!entradaValida) {
  console.error("Entrada inválida");
  process.exitCode = 1; // o programa termina normalmente, mas sinalizando erro
}
```

Pra ver o código do último comando: `echo $?` no Bash, `$LASTEXITCODE` no PowerShell.

E o `process.exit(1)`? Ele também sinaliza erro, mas **mata o programa na hora**: o que ainda estava sendo escrito na tela ou num arquivo redirecionado pode ser cortado no meio. O `process.exitCode = 1` deixa o programa terminar o que falta e sair sozinho. Use o `exitCode`; o `exit()` só quando precisar parar ali mesmo.

## Resumo

- Tudo o que vem de fora é string: converta com `Number()` e valide o vazio (que vira `0`), o `NaN` e o fora do intervalo.
- Resultado no `console.log` (stdout), problema no `console.error` (stderr).
- Argumentos de verdade: `process.argv.slice(2)`.
- Perguntas: `await rl.question(...)` e `rl.close()` no fim.
- Deu errado? `process.exitCode = 1`, pra script e CI saberem.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/quiz/`.

**Desafio (35 min).** Crie `praticas/quiz/quiz.ts`: um quiz de 3 perguntas no terminal (a capital do Brasil, quanto é 7 x 8 e o ano atual). Pergunte com `readline`, compare cada resposta ignorando maiúsculas e espaços, mostre a pontuação e uma tabela com `console.table` (pergunta, sua resposta, se acertou). Se acertar menos de 2, termine com código de saída `1`.

> [!todo] Pronto quando
> - responder `" BRASÍLIA "` conta como certo;
> - o programa termina sozinho depois da última pergunta;
> - `npx tsx quiz.ts; echo $?` (no PowerShell, `npx tsx quiz.ts; $LASTEXITCODE`) mostra `1` quando você erra de propósito e `0` quando acerta tudo.

> [!tip]- Dica
> Guarde as perguntas num array de objetos `{ texto, certa }` e percorra com `for...of`. Normalize a resposta com `.trim().toLowerCase()` antes de comparar.

> [!success]- Solução
> ```ts
> import * as readline from "node:readline/promises";
> import { stdin as input, stdout as output } from "node:process";
>
> const perguntas = [
>   { texto: "Qual a capital do Brasil? ", certa: "brasília" },
>   { texto: "Quanto é 7 x 8? ", certa: "56" },
>   { texto: "Em que ano estamos? ", certa: String(new Date().getFullYear()) },
> ];
>
> async function main() {
>   const rl = readline.createInterface({ input, output });
>   const linhas: { pergunta: string; resposta: string; acertou: boolean }[] = [];
>   let acertos = 0;
>
>   for (const p of perguntas) {
>     const resposta = (await rl.question(p.texto)).trim().toLowerCase(); // normaliza
>     const acertou = resposta === p.certa;
>     if (acertou) acertos++;
>     linhas.push({ pergunta: p.texto.trim(), resposta, acertou });
>   }
>   rl.close(); // senão o programa fica pendurado
>
>   console.log(`Você acertou ${acertos} de ${perguntas.length}.`);
>   console.table(linhas);
>   if (acertos < 2) process.exitCode = 1; // sinaliza "foi mal" pro terminal
> }
>
> main();
> ```
> Funciona porque toda resposta é normalizada antes de comparar, e o código de saída só muda no fim. O erro mais comum é esquecer o `rl.close()` e achar que o programa travou.

No [[Gerenciador de Tarefas no Terminal]], a etapa da linha de comando usa exatamente isto: `process.argv.slice(2)` vira o comando, erro vai pro `console.error` e falha termina com código `1`.

## Me teste

> [!question]- Por que se usa `process.argv.slice(2)`?
> Porque as duas primeiras posições do `process.argv` são o caminho do Node e o caminho do arquivo. Os argumentos que o usuário passou começam na terceira posição.

> [!question]- Qual a diferença entre `console.log` e `console.error`, e por que importa?
> O `log` escreve no stdout (saída normal) e o `error` no stderr (saída de erro). Dá pra redirecionar cada um separado: com `> saida.txt`, só o stdout vai pro arquivo e os erros continuam na tela.

> [!question]- O programa mostrou a resposta e ficou parado no terminal, sem terminar. O que checar?
> Se faltou o `rl.close()`. Com o `readline` aberto, o Node continua esperando entrada do teclado e não encerra.

> [!question]- O que significa o código de saída `0`, e como você sinaliza erro?
> `0` é sucesso; qualquer outro número é erro. Pra sinalizar, use `process.exitCode = 1`. Scripts, hooks e a CI leem esse número pra decidir se continuam.

> [!question]+ Você roda `npx tsx soma.ts 2 3` e o código faz `process.argv[2] + process.argv[3]`. O que aparece?
> - a) `5`
> - b) `NaN`
> - c) `undefined`
> - d) `"23"`
>
> > [!check]- Resposta
> > **d)** Tudo o que chega por argumento é string, e `"2" + "3"` junta os textos. A a) é o que a gente espera, mas só sai com `Number(...)` antes de somar.

> [!question]+ O usuário só aperta Enter numa pergunta de peso. O que `Number(resposta)` devolve?
> - a) `0`
> - b) `NaN`
> - c) `undefined`
> - d) Um erro
>
> > [!check]- Resposta
> > **a)** String vazia (ou só com espaços) vira `0`, não `NaN`. Por isso checar só `Number.isNaN` deixa passar entrada vazia: valide também o intervalo, como `n > 0`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `console.log(x)` | Mostra na saída normal (stdout) |
| `console.error(x)` | Mostra na saída de erro (stderr) |
| `console.table(lista)` | Mostra uma tabela |
| `process.argv.slice(2)` | Os argumentos passados no terminal |
| `parseArgs({ ... })` (`node:util`) | Lê flags como `--prioridade alta` |
| `await rl.question("?")` | Pergunta e espera a resposta |
| `rl.close()` | Encerra a leitura do teclado |
| `process.exitCode = 1` | Termina sinalizando erro |

- [Node.js: readline, Promises API](https://nodejs.org/api/readline.html#promises-api): a referência do `rl.question`, com exemplos curtos.
- [Node.js: process.argv](https://nodejs.org/api/process.html#processargv): mostra exatamente o que vem em cada posição.

## Conexões

**Antes:** [[Variáveis e Tipos de Dados]], [[Terminal]] · **Depois:** [[Estruturas Condicionais]] · **Relacionados:** [[Ler e Escrever Arquivos]], [[Async e Await]], [[Bash]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
