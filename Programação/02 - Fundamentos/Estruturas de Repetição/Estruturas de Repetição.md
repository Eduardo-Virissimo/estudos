---
tipo: nota
importancia: alta
tempo: 1h10
revisao: 15 min
pre-requisitos:
  - "[[Estruturas Condicionais]]"
proximo: "[[Funções]]"
relacionados:
  - "[[Objetos e Arrays no JavaScript]]"
  - "[[Entrada e Saída]]"
  - "[[Big O]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Estruturas de Repetição

> [!abstract] Por que isso importa
> Percorrer uma lista é das coisas que você mais faz no trabalho: somar os pedidos do dia, achar o usuário com mais acessos, filtrar as tarefas atrasadas. Em entrevista técnica, quase todo exercício começa com um laço, e o erro de "um a mais" no índice é o bug que mais aparece na hora. Quem reconhece os quatro padrões de laço escreve esse código no automático.

**Ao final, você consegue:**
- escolher entre `for...of`, `for` clássico e `while` pela pergunta que o problema faz;
- escrever os quatro padrões de laço (somar, contar, achar o maior, montar lista nova) sem consultar;
- evitar o *off-by-one*, o laço infinito e o `for...in` em array.

## Para cada item da lista: for...of

Você tem os valores dos pedidos do dia e quer o total. Com quatro pedidos, dá pra escrever `pedidos[0] + pedidos[1] + ...`. Com uma lista que cresce todo dia, é impossível: você nem sabe quantos itens vão ser. Os **laços** (*loops*) repetem um bloco quantas vezes for preciso.

Na maior parte do tempo, você quer fazer algo **com cada item**. Pra isso existe o `for...of`:

```ts
const clientes = ["Ana", "Bruno", "Carla"];

for (const cliente of clientes) {
  console.log(`Enviando e-mail pra ${cliente}`); // uma volta por item, na ordem
}

// Precisa da posição também? .entries() entrega [índice, item]
for (const [i, cliente] of clientes.entries()) {
  console.log(`${i + 1}. ${cliente}`); // 1. Ana, 2. Bruno, 3. Carla
}
```

Lê-se "para cada `cliente` **de** `clientes`". Você não mexe com índice nem precisa saber o tamanho da lista: o laço cuida disso.

> [!warning] Erro comum
> Usar `for...in` num array. Ele percorre as **chaves**, e num array as chaves são os índices como texto: `"0"`, `"1"`, `"2"`, não os itens. Aí `"0" + 1` vira `"01"` e o bug fica estranho. `for...in` é pra objetos; pra listas, é sempre `for...of`.

## Quando o número importa: for clássico

Às vezes importa **contar**: de 1 a 10, as próximas 5 páginas, de 2 em 2. O `for` clássico tem três partes separadas por `;`:

```ts
//   início       condição   passo
for (let pagina = 1; pagina <= 5; pagina++) {
  console.log(`Buscando página ${pagina}`);
}
```

O **início** roda uma vez, antes de tudo. A **condição** é testada antes de cada volta; ficou falsa, o laço acaba. O **passo** (`pagina++`, que soma 1) roda no fim de cada volta.

> [!warning] Erro comum
> O erro de **um a mais** (*off-by-one*). Arrays começam no índice **0**, então o último é `lista.length - 1`. Com `for (let i = 0; i <= lista.length; i++)`, o laço dá uma volta a mais e lê `lista[lista.length]`, que é `undefined`. Use `<`, ou melhor, use `for...of` e esqueça índices.

## Enquanto valer: while

O `while` repete **enquanto** uma condição for verdadeira. É pra quando você não sabe quantas voltas vão ser. O uso mais comum é o menu que se repete até o usuário sair:

```ts
while (true) {
  const opcao = (await rl.question("[a]dicionar, [l]istar, [s]air: ")).trim();
  if (opcao === "s") break; // sai do laço
  if (opcao === "a") { /* ... */ }
  if (opcao === "l") { /* ... */ }
}
```

O `rl.question` é a pergunta no terminal que você viu em [[Entrada e Saída]]. Um `while (true)` assusta, mas com um `break` claro, logo no topo, é perfeitamente aceitável.

Existe também o `do { ... } while (cond)`, que roda o bloco **pelo menos uma vez** antes de testar. É raro no dia a dia; saiba que existe.

> [!warning] Erro comum
> O **laço infinito**: nada lá dentro muda a condição, então ela nunca fica falsa. Um `while (i < 10)` sem nenhum `i++` roda pra sempre e o programa trava. Se acontecer, `Ctrl + C` no [[Terminal]] para o programa.

## Os quatro padrões

Esta é a parte mais importante da nota. Quase todo laço que percorre uma lista faz uma destas quatro coisas:

```ts
const pedidos = [120, 80, 200, 50]; // valores em reais

// 1. SOMAR: começa em 0 e vai somando
let total = 0;
for (const valor of pedidos) total += valor;              // 450

// 2. CONTAR: começa em 0 e soma 1 quando a condição bate
let grandes = 0;
for (const valor of pedidos) if (valor > 100) grandes++;  // 2

// 3. MAIOR (ou menor): guarda o recorde e troca quando acha um melhor
let maior = -Infinity;
for (const valor of pedidos) if (valor > maior) maior = valor; // 200

// 4. LISTA NOVA: começa vazia e vai adicionando
const comTaxa: number[] = [];
for (const valor of pedidos) comTaxa.push(valor * 1.1);   // cada um com 10% a mais
```

Os quatro têm a mesma forma: **uma variável criada antes do laço** (o acumulador) e **uma atualização dentro dele**. O total dos pedidos do começo da nota é o padrão 1.

Por que o maior começa em `-Infinity` e não em `0`? Se todos os números forem negativos (saldos devedores, por exemplo), nenhum supera o 0 e o resultado sai 0, um número que nem está na lista. Comece em `-Infinity` ou no primeiro item.

Em [[Objetos e Arrays no JavaScript]], você vai trocar esses laços por métodos prontos: `reduce` pra somar, `filter` pra selecionar, `map` pra lista nova. Mas entenda o laço primeiro: é exatamente isso que esses métodos fazem por dentro.

## Controlando o laço por dentro

Duas palavras interferem no laço enquanto ele roda:

```ts
for (const valor of [30, 80, -1, 50]) {
  if (valor < 0) break;          // break: para o laço inteiro
  if (valor < 50) continue;      // continue: pula pra próxima volta
  console.log(valor);            // só mostra 80
}
```

O `break` sai do laço na hora. O `continue` abandona só a volta atual e segue pra próxima.

> [!warning] Erro comum
> Remover itens da lista **enquanto** percorre ela. Com `splice` dentro do laço, os índices andam e o laço pula elementos. Se precisa tirar itens, monte uma lista nova só com o que fica (o padrão 4).

Laço dentro de laço funciona, mas fique de olho no custo: o de dentro roda inteiro a cada volta do de fora. Duas listas de 1.000 itens viram 1 milhão de voltas. A nota de [[Big O]] mede isso.

## Resumo

- `for...of` pra cada item; `for` clássico pra contar; `while` pra "enquanto valer".
- Quatro padrões: somar, contar, achar o maior, montar lista nova. Acumulador antes, atualização dentro.
- Índices vão de `0` a `length - 1`: use `<`, não `<=`.
- `for...in` é pra chaves de objeto, não pra array.
- Laço infinito é a condição que nunca muda; `Ctrl + C` para o programa.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/adivinhe/`.

**Desafio (35 min).** Crie `praticas/adivinhe/jogo.ts`: o jogo "adivinhe o número". Sorteie um número de 1 a 100 com `Math.floor(Math.random() * 100) + 1`. Num `while`, peça um palpite com `readline` e responda "maior", "menor" ou "acertou". Conte as tentativas e mostre no fim. Se o usuário digitar algo que não é número, avise e **não** conte como tentativa.

> [!todo] Pronto quando
> - dá pra jogar até acertar, e o programa termina sozinho;
> - digitar `abc` mostra um aviso e não muda o contador;
> - a mensagem final mostra o número certo de tentativas válidas.

> [!tip]- Dica
> Converta o palpite com `Number(...)` e, se for `NaN` ou estiver fora de 1 a 100, use `continue` antes de somar a tentativa. Quando acertar, `break`.

> [!success]- Solução
> ```ts
> import * as readline from "node:readline/promises";
> import { stdin as input, stdout as output } from "node:process";
>
> async function main() {
>   const rl = readline.createInterface({ input, output });
>   const secreto = Math.floor(Math.random() * 100) + 1;
>   let tentativas = 0;
>
>   while (true) {
>     const palpite = Number((await rl.question("Seu palpite (1 a 100): ")).trim());
>     if (Number.isNaN(palpite) || palpite < 1 || palpite > 100) {
>       console.error("Digite um número de 1 a 100.");
>       continue; // volta inválida: não conta
>     }
>     tentativas++;
>     if (palpite === secreto) break;
>     console.log(palpite < secreto ? "maior" : "menor");
>   }
>
>   rl.close();
>   console.log(`Acertou em ${tentativas} tentativa(s)!`);
> }
>
> main();
> ```
> Funciona porque o `continue` vem **antes** do `tentativas++`, então a entrada inválida nunca é contada. O erro mais comum é somar a tentativa logo no topo do laço; o segundo é esquecer o `rl.close()` e o programa não terminar.

## Me teste

> [!question]- Quando usar `for...of`, `for` clássico e `while`?
> `for...of` pra fazer algo com cada item de uma lista. `for` clássico quando importa contar (de 1 a 10, de 2 em 2). `while` quando a repetição depende de uma condição que muda e você não sabe quantas voltas vão ser.

> [!question]- Qual a diferença entre `break` e `continue`?
> `break` sai do laço inteiro na hora. `continue` pula o resto da volta atual e vai pra próxima.

> [!question]- O programa travou e não responde depois de um `while`. O que checar?
> Se algo dentro do laço muda a condição. Se a variável testada nunca muda (faltou o `i++`, por exemplo), a condição nunca fica falsa e o laço é infinito. `Ctrl + C` encerra o programa.

> [!question]- Por que começar o "maior" em `-Infinity` e não em `0`?
> Porque, se todos os números forem negativos, nenhum supera o 0 e o resultado sai 0, um valor que nem está na lista.

> [!question]+ `for (const x in ["a", "b"])` percorre o quê?
> - a) `"a"` e `"b"`
> - b) `0` e `1`, como números
> - c) `"0"` e `"1"`, os índices como texto
> - d) Dá erro em array
>
> > [!check]- Resposta
> > **c)** `for...in` percorre as chaves, e as chaves de um array são os índices como texto. A a) é o que o `for...of` faz, e é ele que você quer pra listas.

> [!question]+ Uma lista tem 5 itens. Quantas voltas dá `for (let i = 0; i <= lista.length; i++)`?
> - a) 6, e a última lê `undefined`
> - b) 5
> - c) 4
> - d) Infinitas
>
> > [!check]- Resposta
> > **a)** Com `<=`, o `i` vai de 0 a 5, ou seja, 6 voltas, e `lista[5]` não existe. A b) é o que acontece com `<`, que é o certo.

## Consulta rápida

| Sintaxe | Quando |
|---|---|
| `for (const x of lista)` | Cada item |
| `for (const [i, x] of lista.entries())` | Item e índice |
| `for (let i = 0; i < n; i++)` | Contar n vezes |
| `for (const chave in objeto)` | Chaves de um objeto |
| `while (cond)` | Enquanto valer |
| `do { } while (cond)` | Pelo menos uma vez |
| `break` / `continue` | Sair do laço / pular a volta |

- [MDN: Laços e iterações](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Loops_and_iteration): o guia oficial em português, com todos os tipos de laço lado a lado.

## Conexões

**Antes:** [[Estruturas Condicionais]] · **Depois:** [[Funções]] · **Relacionados:** [[Objetos e Arrays no JavaScript]], [[Entrada e Saída]], [[Big O]]
