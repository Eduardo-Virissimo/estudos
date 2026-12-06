---
tipo: nota
importancia: alta
tempo: 1h30
revisao: 20 min
pre-requisitos:
  - "[[Estruturas Condicionais]]"
  - "[[Estruturas de Repetição]]"
proximo: "[[Escopo]]"
relacionados:
  - "[[Funções Puras e Imutabilidade]]"
  - "[[Higher Order Functions e Currying]]"
  - "[[Modularização]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Funções

> [!abstract] Por que isso importa
> Num PR, o comentário mais comum de quem revisa não é "isso está errado", é "essa função faz coisa demais" ou "por que esse cálculo está copiado em três lugares?". Funções pequenas, com nome claro, que recebem o que precisam e devolvem um resultado, são o que torna código testável e fácil de mudar. E "qual a diferença entre `return` e `console.log`?" é pergunta de quem avalia se você entende o básico.

**Ao final, você consegue:**
- escrever funções tipadas que devolvem um valor (em vez de só mostrar), nas formas `function` e arrow;
- separar regra (função pura) de efeito (tela, arquivo, rede) num programa pequeno;
- trocar uma lista longa de parâmetros por um objeto e passar uma função como argumento pra outra.

## Definir e chamar

Imagine o cálculo do total de um pedido copiado em cinco lugares do sistema. Um dia o frete muda, você atualiza quatro e esquece um: esse é o bug. Uma **função** é um pedaço de código com nome, escrito uma vez e usado quantas vezes quiser. Ela recebe dados (os **parâmetros**), faz um trabalho e **devolve** um resultado.

```ts
function calcularTotal(subtotal: number, frete: number): number {
  return subtotal + frete;
}

const total = calcularTotal(100, 20);  // 120
const outro = calcularTotal(250, 0);   // 250
```

Leia por partes. `function calcularTotal` dá o nome. `(subtotal: number, frete: number)` são os **parâmetros**: os "buracos" que a função espera, cada um com o seu tipo. O `: number` depois do parêntese é o **tipo do retorno**, o que ela promete devolver. E o `return` entrega o resultado pra quem chamou.

Na chamada, `100` e `20` são os **argumentos**: os valores de verdade que entram nos buracos. Parâmetro é o nome na definição; argumento é o valor na chamada. Isso aparece direto em mensagem de erro: `Expected 2 arguments, but got 1` quer dizer que você passou um valor só.

> [!warning] Erro comum
> Esquecer os parênteses: `const x = calcularTotal` não chama a função, guarda **a própria função** em `x`. Quem chama são os parênteses. Se aparecer `[Function: calcularTotal]` no console onde você esperava um número, foi isso.

## Devolver não é mostrar

Se um conceito desta nota vale ler duas vezes, é este:

```ts
function media(a: number, b: number) {
  console.log((a + b) / 2); // só mostra na tela
}

function media2(a: number, b: number): number {
  return (a + b) / 2;       // devolve o valor
}

const m1 = media(4, 6);   // aparece 5 na tela, mas m1 é undefined
const m2 = media2(4, 6);  // m2 é 5, e você faz o que quiser com ele
```

O `console.log` **mostra** um valor pra você ver, mas a função não devolve nada: pra quem chamou, o resultado é `undefined`. O `return` **entrega** o valor, que quem chamou pode guardar, somar, comparar ou mandar pra outra função. Pense numa calculadora: o `console.log` é o visor; o `return` é o número, que você continua usando.

Daí sai a regra: **a função calcula e devolve; quem chamou decide se mostra**. Assim a mesma `media2` serve pra tela, pra um arquivo ou pra uma resposta de API.

Dois detalhes. O `return` **encerra** a função na hora: o que vem depois não roda (é isso que faz as guard clauses de [[Estruturas Condicionais]] funcionarem). E função sem `return` devolve `undefined`.

> [!warning] Erro comum
> Esquecer o `return` num caminho da função. O erro aparece longe dali, num `Cannot read properties of undefined` que não diz nada sobre a causa. A proteção é **declarar o tipo do retorno** (`: number`): com ele, o TypeScript acusa na hora `Function lacks ending return statement and return type does not include 'undefined'`.

## A forma curta: arrow function

Existe um jeito mais curto, muito usado em TypeScript: a **arrow function** (função flecha, por causa do `=>`).

```ts
// as duas fazem a mesma coisa
function dobrar(n: number): number {
  return n * 2;
}
const dobrar2 = (n: number): number => n * 2; // o que vem depois da => já é o retorno

// com mais de uma linha, abre chaves e volta a precisar de return
const saudacao = (nome: string): string => {
  const texto = `Olá, ${nome}`;
  return texto;
};
```

Na versão de uma linha, o retorno é **implícito**. Com chaves, o corpo vira um bloco normal, e bloco precisa de `return`.

Quando usar cada uma? `function` pras funções principais do programa, com nome e algumas linhas. Arrow pras curtinhas, principalmente as que você passa pra outras funções, como em `lista.map((n) => n * 2)`.

> [!warning] Erro comum
> `(n) => { n * 2 }` devolve `undefined`. As chaves transformaram o corpo num bloco, e o bloco não tem `return`. Nada quebra, nenhum erro aparece: só um `undefined` onde você esperava o dobro. Ou tire as chaves, ou escreva o `return`.

## Funções puras e efeitos colaterais

Toda função cai em um de dois grupos, e separar os dois muda a qualidade do seu código.

Uma função **pura** só olha pro que recebeu e só devolve um resultado. Pra mesma entrada, dá sempre a mesma saída, e não mexe em nada fora dela. Uma função com **efeito colateral** faz algo no mundo: mostra na tela, escreve arquivo, chama uma API, altera uma variável de fora, lê a hora atual.

```ts
import { writeFileSync } from "node:fs";

type Pedido = { id: number; total: number };

// Pura: só calcula. calcularDesconto(100, 10) é sempre 90.
function calcularDesconto(preco: number, porcentagem: number): number {
  return preco * (1 - porcentagem / 100);
}

// Efeito colateral: mexe no mundo (escreve um arquivo)
function salvarPedido(pedido: Pedido): void {
  writeFileSync("pedido.json", JSON.stringify(pedido));
}
```

Programa sem efeito nenhum não serve pra nada. A ideia não é eliminar os efeitos, é **separar**: regras e cálculos em funções puras, efeitos nas bordas (num `main` que lê a entrada, chama as puras e mostra a saída). Função pura é fácil de **testar** (chama e confere, sem arquivo nem internet) e de **entender** (tudo o que ela usa está nos parâmetros). A nota [[Funções Puras e Imutabilidade|Funções Puras]] aprofunda.

> [!warning] Erro comum
> O efeito colateral escondido. Se a função recebe uma lista e faz `lista.push(item)`, ela altera a lista **de quem chamou**, que não faz ideia de que ela mudou. Pra manter a função pura, devolva uma cópia nova: `[...lista, item]` (ou `{ ...objeto, nome: "x" }` pra objetos).

## Parâmetros que podem faltar, e parâmetros demais

Nem todo parâmetro precisa vir sempre. Dá pra dar um **valor padrão** ou marcar como **opcional** com `?`:

```ts
function cumprimentar(nome: string, saudacao = "Olá", pontuacao?: string): string {
  return `${saudacao}, ${nome}${pontuacao ?? ""}`; // ?? troca undefined por ""
}

cumprimentar("Ana");             // "Olá, Ana"
cumprimentar("Ana", "Oi", "!");  // "Oi, Ana!"
```

`saudacao = "Olá"` usa "Olá" se nada vier. `pontuacao?` pode não vir, e aí vale `undefined`. Opcionais ficam **no fim** da lista, porque não dá pra pular o do meio.

Quando os parâmetros se acumulam, tente adivinhar o que esta chamada faz:

```ts
criarUsuario("Ana", 20, true, false); // true o quê? false o quê?
```

Não dá. Compare com a versão que recebe um objeto:

```ts
type OpcoesUsuario = { nome: string; idade: number; admin?: boolean; ativo?: boolean };

function criarUsuario(opcoes: OpcoesUsuario) {
  // ...
}

criarUsuario({ nome: "Ana", idade: 20, admin: true, ativo: false });
```

Cada valor vem com o nome do lado, a ordem deixa de importar e os opcionais ficam de fora. A regra prática: **mais de 3 parâmetros, ou algum booleano solto, vira objeto**.

## Uma função, uma tarefa, e funções como valor

Um sinal de que a função faz coisa demais é o nome precisar de um "e": `lerEValidarESalvar`. Divida em três. Veja duas funções pequenas trabalhando juntas:

```ts
function aplicarCupom(total: number, cupom: number): number {
  return Math.max(total - cupom, 0); // nunca fica negativo
}

function formatarPreco(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

console.log(formatarPreco(aplicarCupom(180, 30))); // "R$ 150,00"
```

Uma calcula, a outra formata. Dá pra testar cada uma sozinha, e se o preço precisar aparecer de outro jeito, só `formatarPreco` muda.

Em JavaScript, uma função é um **valor** como qualquer outro: dá pra guardar numa variável e **passar pra outra função**. A função que você passa se chama **callback**: você entrega, e a outra chama quando precisar.

```ts
function repetir(vezes: number, acao: (i: number) => void): void {
  for (let i = 0; i < vezes; i++) acao(i); // chama o callback a cada volta
}

repetir(3, (i) => console.log(`tentativa ${i + 1}`)); // tentativa 1, 2, 3
```

`repetir` sabe **quantas vezes**; você diz **o quê**. Você já usa isso em `lista.map((n) => n * 2)`: a arrow é um callback que o `map` chama pra cada item. É a base do `map`, do `filter`, dos eventos de clique e das [[Promises]]. A nota [[Higher Order Functions e Currying|Higher Order Functions]] vai a fundo.

> [!info]- Aprofundamento: devolver mais de uma coisa
> Uma função tem um `return` só, mas ele pode devolver um objeto, que quem chamou desmonta com desestruturação:
> ```ts
> function estatisticas(valores: number[]) {
>   const soma = valores.reduce((acc, v) => acc + v, 0);
>   return { soma, media: soma / valores.length };
> }
> const { soma, media } = estatisticas([10, 20, 30]); // soma = 60, media = 20
> ```

## Resumo

- `return` devolve; `console.log` só mostra. A função calcula e devolve, quem chamou decide se mostra.
- Parâmetro é o nome na definição; argumento é o valor na chamada. Sem parênteses, não chama.
- Arrow com chaves precisa de `return`; sem chaves, o retorno é implícito.
- Regras em funções puras, efeitos (tela, arquivo, rede) nas bordas; não altere a lista de quem chamou.
- Mais de 3 parâmetros ou booleano solto: receba um objeto.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/funcoes/`.

**Desafio (40 min).** O time precisa de utilitários de texto pra validar campos de um formulário. Em `praticas/funcoes/texto.ts`, escreva, sem usar os métodos prontos equivalentes:

- `contarVogais(texto)`: quantas vogais tem (considere só `aeiou`, sem acento);
- `inverter(texto)`: com laço, sem `.reverse()`;
- `ehPalindromo(texto)`: reusando `inverter`, ignorando maiúsculas e espaços;
- `resumo(texto)`: devolve `{ letras, vogais, palindromo }` usando as três (`letras` não conta espaços).

Um `main` no fim chama `resumo` e é o único lugar com `console.log`.

> [!todo] Pronto quando
> - `resumo("Ame a ema")` devolve `{ letras: 7, vogais: 5, palindromo: true }`;
> - nenhuma função além do `main` tem `console.log`;
> - todas têm o tipo do retorno declarado e `npx tsx texto.ts` roda sem erro.

> [!tip]- Dica
> Pra inverter, percorra o texto do último índice (`texto.length - 1`) até o 0, juntando cada letra numa string nova. No palíndromo, normalize antes: `.toLowerCase()` e `.replaceAll(" ", "")`.

> [!success]- Solução
> ```ts
> function contarVogais(texto: string): number {
>   let total = 0;
>   for (const letra of texto.toLowerCase()) {
>     if ("aeiou".includes(letra)) total++;
>   }
>   return total;
> }
>
> function inverter(texto: string): string {
>   let invertido = "";
>   for (let i = texto.length - 1; i >= 0; i--) invertido += texto[i];
>   return invertido;
> }
>
> function ehPalindromo(texto: string): boolean {
>   const limpo = texto.toLowerCase().replaceAll(" ", ""); // normaliza
>   return limpo === inverter(limpo);                      // reusa inverter
> }
>
> function resumo(texto: string): { letras: number; vogais: number; palindromo: boolean } {
>   return {
>     letras: texto.replaceAll(" ", "").length,
>     vogais: contarVogais(texto),
>     palindromo: ehPalindromo(texto),
>   };
> }
>
> function main(): void {
>   console.log(resumo("Ame a ema")); // o único efeito do programa
> }
>
> main();
> ```
> Funciona porque cada função faz uma coisa e devolve o resultado, e só o `main` mostra. O erro mais comum é colocar `console.log` dentro de `inverter` e depois não conseguir reusá-la no `ehPalindromo`.

No [[Gerenciador de Tarefas no Terminal]], a etapa 2 é este tópico na prática: `adicionar`, `concluir` e `remover` como funções puras que recebem a lista e **devolvem uma lista nova**, sem tocar em terminal nem arquivo.

## Me teste

> [!question]- Qual a diferença entre `return` e `console.log` dentro de uma função?
> `return` devolve o valor pra quem chamou, que pode guardar e reusar. `console.log` só mostra na tela; se a função não tiver `return`, quem chamou recebe `undefined`.

> [!question]- Qual a diferença entre parâmetro e argumento?
> Parâmetro é o nome na definição (`subtotal` em `function calcularTotal(subtotal: number)`). Argumento é o valor passado na chamada (`100` em `calcularTotal(100, 20)`).

> [!question]- Por que `lista.push(item)` dentro de uma função é um efeito colateral escondido, e como evitar?
> Porque altera a lista de quem chamou, sem ele saber. Pra manter a função pura, devolva uma lista nova: `return [...lista, item];`.

> [!question]- Quando trocar vários parâmetros por um objeto?
> Quando são mais de 3 ou quando há booleanos soltos, como `criarUsuario("Ana", 20, true, false)`. Com objeto, cada valor vem com o nome do lado e a ordem deixa de importar.

> [!question]+ Qual destas arrow functions devolve `undefined` em vez do dobro?
> - a) `(n) => n * 2`
> - b) `(n) => (n * 2)`
> - c) `(n) => { return n * 2; }`
> - d) `(n) => { n * 2 }`
>
> > [!check]- Resposta
> > **d)** Com chaves, o corpo é um bloco e precisa de `return`. A b) parece igual, mas parênteses não criam bloco: o retorno continua implícito.

> [!question]+ Qual destas funções é pura?
> - a) `const agora = () => Date.now()`
> - b) `const soma = (a: number, b: number) => a + b`
> - c) `const add = (lista: number[], x: number) => { lista.push(x); return lista; }`
> - d) `const log = (m: string) => console.log(m)`
>
> > [!check]- Resposta
> > **b)** Mesma entrada, mesma saída, sem mexer em nada fora. A c) é a pegadinha: ela devolve um valor, mas o `push` altera a lista de quem chamou. `Date.now()` muda a cada chamada e `console.log` mexe na tela.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `function f(a: T): R { return x; }` | Declara uma função |
| `const f = (a: T): R => x` | Arrow com retorno implícito |
| `(a = 10)` | Parâmetro com valor padrão |
| `(a?: T)` | Parâmetro opcional |
| `(opcoes: { nome: string })` | Parâmetros nomeados, num objeto |
| `(cb: (n: number) => void)` | Parâmetro que é uma função |
| `return [...lista, item]` | Devolve cópia, sem alterar a original |

- [MDN: Funções](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Functions): o guia oficial em português, de declaração a arrow functions.
- [TypeScript Handbook: More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html): como tipar callbacks, parâmetros opcionais e retornos.

## Conexões

**Antes:** [[Estruturas Condicionais]], [[Estruturas de Repetição]] · **Depois:** [[Escopo]] · **Relacionados:** [[Funções Puras e Imutabilidade|Funções Puras]], [[Higher Order Functions e Currying|Higher Order Functions]], [[Modularização]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
