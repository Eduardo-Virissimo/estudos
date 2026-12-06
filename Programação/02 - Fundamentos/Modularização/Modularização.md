---
tipo: nota
importancia: alta
tempo: 1h10
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Escopo]]"
proximo: "[[Nomes e Comentários]]"
relacionados:
  - "[[Módulos ES (import e export)]]"
  - "[[Clean Code]]"
  - "[[Code Smells e Refatoração]]"
  - "[[Organização de Pastas de um Projeto]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Modularização

> [!abstract] Por que isso importa
> No seu primeiro dia num time, você não vai abrir um arquivo de 500 linhas: vai abrir um projeto com dezenas de arquivos pequenos e precisar achar onde mexer. E no seu primeiro PR, o revisor vai perguntar "por que essa regra está no controller?". Saber dividir o código por responsabilidade é o que transforma um script que funciona num projeto que dá pra manter, testar e mostrar numa entrevista.

**Ao final, você consegue:**
- dividir um programa em módulos perguntando "por que motivo este código mudaria?";
- decidir o que um módulo exporta e o que fica escondido dentro dele;
- separar as regras do programa de tudo que fala com terminal e arquivo, com as dependências numa direção só.

## A pergunta que diz onde cortar

Imagine o [[Gerenciador de Tarefas no Terminal]] inteiro num arquivo só. Ele lê os argumentos, valida, decide o que fazer, formata a saída e salva em JSON, tudo misturado. Um dia você quer mudar como a lista aparece na tela. Rola o arquivo procurando, mexe, e torce pra não ter quebrado o salvamento, que usava a mesma variável logo do lado.

**Modularizar** é dividir o código em partes pequenas, cada uma com **uma responsabilidade**: funções que fazem uma coisa e arquivos que agrupam o que é do mesmo assunto. A sintaxe de juntar arquivos (`import` e `export`) fica pra [[Módulos ES (import e export)]]. Aqui o assunto é o que nenhuma sintaxe ensina: **onde cortar**.

Uma pergunta resolve a maioria dos casos: **"por que motivo este código mudaria?"** Se um pedaço pode mudar por dois motivos diferentes, provavelmente ele é dois módulos. No gerenciador, os motivos são claros:

| Muda quando... | Módulo |
|---|---|
| a regra muda (não aceitar título repetido) | `regras.ts` |
| o jeito de mostrar muda (outra cor, outro formato) | `formatar.ts` |
| o jeito de ler comandos muda (novos argumentos) | `cli.ts` |
| o jeito de guardar muda (JSON vira banco) | `armazenamento.ts` |

Se um dia as tarefas forem pra um banco de dados, você mexe só no `armazenamento.ts`. As regras e a formatação nem ficam sabendo. Esse princípio tem nome e nota própria: [[Clean Code|Responsabilidade Única]].

> [!warning] Erro comum
> O arquivo `utils.ts`. Ele começa com uma função inocente e um ano depois tem 40 funções sem relação nenhuma. "Utilitário" não é uma responsabilidade, é uma gaveta de bagunça. Se a função é de datas, vai pra `datas.ts`; se é de texto, pra `texto.ts`.

## Mostre pouco, esconda o resto

Todo módulo tem dois lados: a **interface pública**, que é o que ele exporta e os outros usam, e os **detalhes**, que ficam só lá dentro.

```ts
// armazenamento.ts
import type { Tarefa } from "./tipos.js";

const ARQUIVO = "tarefas.json";               // detalhe: só este arquivo sabe o nome
function caminhoCompleto() {                  // detalhe
  return `./dados/${ARQUIVO}`;
}

export async function carregar(): Promise<Tarefa[]> {      // público
  // lê caminhoCompleto() e converte o JSON
}
export async function salvar(tarefas: Tarefa[]): Promise<void> { // público
  // grava em caminhoCompleto()
}
```

Quem usa esse módulo só conhece `carregar` e `salvar`. É como uma tomada: você liga o aparelho sem saber como é a fiação dentro da parede. Se amanhã você trocar o JSON por um banco, **nenhum outro arquivo muda**, porque ninguém dependia de `ARQUIVO` nem de `caminhoCompleto()`. (O `.js` no `import`, mesmo o arquivo sendo `.ts`, é exigência do Node com módulos ES; a nota de módulos explica.)

Daí vem uma regra que parece mesquinha mas é sábia: **exporte só o que os outros realmente usam**. Cada `export` é uma promessa. Alguém começa a usar, e a partir daí você não muda aquilo sem quebrar quem usa. O que fica privado continua livre pra mudar.

## As regras não falam com o mundo

Se for guardar uma ideia desta nota, guarde esta. Separe as **regras** (os cálculos, as decisões) de tudo que fala com o mundo de fora: terminal, arquivos, rede. As regras recebem dados e devolvem dados. Sem `console.log`, sem `fs`, sem `process`.

```ts
// regras.ts: só dados entrando e saindo
import type { Tarefa } from "./tipos.js";

export function adicionar(tarefas: Tarefa[], titulo: string): Tarefa[] {
  const id = tarefas.length === 0 ? 1 : Math.max(...tarefas.map((t) => t.id)) + 1;
  return [...tarefas, { id, titulo, concluida: false }]; // lista nova, a original fica intacta
}

export function concluir(tarefas: Tarefa[], id: number): Tarefa[] {
  return tarefas.map((t) => (t.id === id ? { ...t, concluida: true } : t));
}
```

E o `main.ts` só **orquestra**, chamando cada parte na ordem certa:

```ts
// main.ts (simplificado: no projeto, ler os argumentos fica no cli.ts)
import { carregar, salvar } from "./armazenamento.js";
import { adicionar } from "./regras.js";
import { formatarLista } from "./formatar.js";

const titulo = process.argv.slice(2).join(" ");
const tarefas = adicionar(await carregar(), titulo);
await salvar(tarefas);
console.log(formatarLista(tarefas));
```

Ler essas linhas conta a história do programa inteiro, e nenhuma regra mora ali. As setas de quem importa quem vão **numa direção só**:

```text
main.ts ──► cli.ts, formatar.ts, armazenamento.ts ──► regras.ts, tipos.ts
```

As regras não importam ninguém além dos tipos. O ganho é enorme: você testa `adicionar` chamando a função e conferindo a lista devolvida, sem terminal e sem arquivo. É a ideia de função pura de [[Funções]], agora no tamanho de arquivos.

> [!warning] Erro comum
> Import em círculo: `regras.ts` importa `formatar.ts`, e `formatar.ts` importa `regras.ts`. As duas partes dependem uma da outra, então na prática são uma só, cortada no lugar errado. Em módulos ES isso ainda pode estourar em tempo de execução com `ReferenceError: Cannot access 'x' before initialization`. Repense o corte: quase sempre, o pedaço que os dois usam deve ir pra um terceiro módulo.

## Quando dividir, e quando não

Sinais de que um arquivo pede divisão: ele passou de umas 300 linhas (ou uma função passou de umas 30); você rola a tela procurando as coisas; o nome é genérico (`utils.ts`, `helpers.ts`); ou mudar uma regra exige mexer em cinco lugares.

O exagero oposto também atrapalha. Dez arquivos de cinco linhas obrigam a abrir dez abas pra entender uma coisa simples. O conselho é **comece com um arquivo e divida quando doer**. Uma boa divisão nasce de refatorar um código que você já entende ([[Code Smells e Refatoração|Refatoração]]), não de prever o futuro. Dividir antes de entender o problema cria fronteiras nos lugares errados, e mover fronteira depois dá mais trabalho do que não ter dividido.

> [!info]- Aprofundamento: módulos profundos
> No livro *A Philosophy of Software Design*, John Ousterhout chama de **módulo profundo** aquele com uma interface pequena e muita coisa escondida, como o `armazenamento.ts`, que expõe duas funções e esconde arquivo, caminho e formato. Módulo raso é o contrário: interface grande que esconde pouco. Quanto mais profundo, menos quem usa precisa saber.

## Resumo

- As regras não falam com o mundo: nada de `console.log`, `fs` ou `process` nelas, e as dependências vão numa direção só.
- Pergunte "por que motivo isto mudaria?". Motivos diferentes, módulos diferentes.
- Exporte só o necessário; os detalhes ficam escondidos e livres pra mudar.
- O `main` só orquestra.
- Comece com um arquivo e divida quando doer.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/notas`, fora do repositório de estudos (o desafio cria um `package.json` próprio).

**Desafio (40 min).** Herdaram pra você este script de notas escolares, tudo num arquivo só. Em `~/lab/notas`, rode `npm init -y` e `npm pkg set type=module` (pra usar `await` no topo do arquivo), salve o código como `notas.ts` e confira que ele funciona com `npx tsx notas.ts 8 6.5 9`. Depois divida em `regras.ts`, `terminal.ts`, `historico.ts` e `main.ts`.

```ts
// notas.ts — rode com: npx tsx notas.ts 8 6.5 9
import { appendFile } from "node:fs/promises";

const notas = process.argv.slice(2).map(Number);
if (notas.length === 0 || notas.some(Number.isNaN)) {
  console.error("Use: npx tsx notas.ts <nota> <nota> ...");
  process.exit(1);
}

let soma = 0;
for (const n of notas) soma += n;
const media = soma / notas.length;

let situacao = "reprovado";
if (media >= 7) situacao = "aprovado";
else if (media >= 5) situacao = "recuperação";

console.log(`Média: ${media.toFixed(1)} (${situacao})`);
await appendFile("historico.txt", `${notas.join(",")} -> ${media.toFixed(1)}\n`);
```

> [!todo] Pronto quando
> - `npx tsx main.ts 8 6.5 9` mostra `Média: 7.8 (aprovado)` e acrescenta uma linha no `historico.txt`, igual ao original;
> - `regras.ts` não tem `console`, `process` nem `fs`, e não importa nenhum outro arquivo seu;
> - um arquivo novo `conferir.ts` importa `calcularMedia` e `situacao` de `regras.ts`, imprime `situacao(calcularMedia([4, 6]))` e mostra `recuperação` sem passar pelo terminal nem pelo histórico;
> - o `main.ts` tem menos de 15 linhas.

> [!tip]- Dica
> Antes de mexer, marque cada linha do script com R (regra), T (terminal) ou H (histórico). A validação das notas é regra (decide se a entrada é válida), mas a mensagem de erro e o `process.exit` são terminal.

> [!success]- Solução
> ```ts
> // regras.ts: só dados entrando e saindo
> export function notasValidas(notas: number[]): boolean {
>   return notas.length > 0 && !notas.some(Number.isNaN);
> }
>
> export function calcularMedia(notas: number[]): number {
>   return notas.reduce((soma, n) => soma + n, 0) / notas.length;
> }
>
> export function situacao(media: number): string {
>   if (media >= 7) return "aprovado";
>   if (media >= 5) return "recuperação";
>   return "reprovado";
> }
> ```
> ```ts
> // terminal.ts: tudo que fala com o terminal
> export function lerNotas(): number[] {
>   return process.argv.slice(2).map(Number);
> }
>
> export function mostrarResultado(media: number, sit: string): void {
>   console.log(`Média: ${media.toFixed(1)} (${sit})`);
> }
>
> export function falhar(mensagem: string): never {
>   console.error(mensagem);
>   process.exit(1);
> }
> ```
> ```ts
> // historico.ts: o único arquivo que usa fs
> import { appendFile } from "node:fs/promises";
>
> const ARQUIVO = "historico.txt"; // detalhe escondido
>
> export async function registrar(notas: number[], media: number): Promise<void> {
>   await appendFile(ARQUIVO, `${notas.join(",")} -> ${media.toFixed(1)}\n`);
> }
> ```
> ```ts
> // main.ts: só orquestra
> import { notasValidas, calcularMedia, situacao } from "./regras.js";
> import { lerNotas, mostrarResultado, falhar } from "./terminal.js";
> import { registrar } from "./historico.js";
>
> const notas = lerNotas();
> if (!notasValidas(notas)) falhar("Use: npx tsx main.ts <nota> <nota> ...");
>
> const media = calcularMedia(notas);
> mostrarResultado(media, situacao(media));
> await registrar(notas, media);
> ```
> O tipo `never` em `falhar` diz ao TypeScript que a função nunca volta (o programa encerra ali). O erro mais comum é deixar o `console.error` dentro de `notasValidas`: aí a regra volta a falar com o terminal, e o `conferir.ts` passa a imprimir mensagens que ninguém pediu.

Este é o mesmo corte do [[Gerenciador de Tarefas no Terminal]]: na etapa 2 você escreve as regras puras, e na etapa 4 a linha de comando, já separadas desde o início.

## Me teste

> [!question]- Que pergunta ajuda a decidir onde dividir o código em módulos?
> "Por que motivo este código mudaria?" Cada motivo diferente (regra, formato da tela, leitura de comandos, armazenamento) merece o seu módulo.

> [!question]- Por que exportar só o necessário?
> Porque cada `export` é uma promessa: alguém pode começar a usar, e aí você não muda aquilo sem quebrar quem usa. O que fica sem `export` continua livre pra mudar, como o nome do arquivo dentro do `armazenamento.ts`.

> [!question]- O que um import em círculo (A importa B, B importa A) indica, e como resolver?
> Que as duas partes dependem uma da outra, então o corte está no lugar errado. Normalmente o pedaço que as duas usam deve ir pra um terceiro módulo, que não importa nenhum dos dois de volta.

> [!question]- Cite dois sinais de que um arquivo está pedindo pra ser dividido.
> Ele ficou grande (centenas de linhas), tem nome genérico como `utils.ts`, você rola a tela procurando as coisas, ou uma mudança simples exige mexer em vários pontos dele.

> [!question]+ Num gerenciador de tarefas, onde deve ficar a função que decide se uma tarefa está atrasada?
> - a) No `main.ts`, junto com a leitura dos argumentos
> - b) No módulo que salva o JSON, porque é lá que estão as datas
> - c) Num módulo de regras, sem `console.log` nem `fs`
> - d) Num `utils.ts` com tudo que sobrou
>
> > [!check]- Resposta
> > **c)** É regra de negócio: recebe a tarefa e a data de hoje, devolve sim ou não. Assim dá pra testar sem terminal nem arquivo. A b) é a confusão comum: o armazenamento só guarda e devolve dados, ele não decide nada sobre eles.

## Consulta rápida

| Ideia | Na prática |
|---|---|
| Uma responsabilidade | Um motivo pra mudar por módulo |
| Interface pública | `export` só no que os outros usam |
| Esconder detalhes | Constantes e funções auxiliares sem `export` |
| Dependência numa direção | Regras não importam terminal nem arquivo |
| `main` fino | Só orquestra |

## Conexões

**Antes:** [[Funções]], [[Escopo]] · **Depois:** [[Nomes e Comentários]] · **Relacionados:** [[Módulos ES (import e export)]], [[Clean Code|Responsabilidade Única]], [[Code Smells e Refatoração|Refatoração]], [[Organização de Pastas de um Projeto]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
