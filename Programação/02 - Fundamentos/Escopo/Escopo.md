---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Variáveis e Tipos de Dados]]"
proximo: "[[Recursão]]"
relacionados:
  - "[[Closures]]"
  - "[[Modularização]]"
  - "[[Ler Mensagens de Erro]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Escopo

> [!abstract] Por que isso importa
> Muito bug "impossível" é escopo: a variável que você acabou de criar "não existe", ou um valor muda sem ninguém ter mexido nele. Em revisão de código, uma variável global que várias funções alteram é das primeiras coisas apontadas. E o laço com `var` que imprime `3, 3, 3` é pergunta clássica de entrevista. Entender escopo faz esses bugs pararem de parecer mágica.

**Ao final, você consegue:**
- explicar e corrigir um "X is not defined" causado por variável usada fora do bloco onde nasceu;
- prever o que um trecho com `let`, `const` e `var` imprime, inclusive o caso clássico do laço;
- trocar uma variável global por parâmetro e retorno, e reconhecer uma closure quando vê uma.

## Dentro enxerga fora, fora não enxerga dentro

Você está escrevendo o cálculo do total de um carrinho. Cria o desconto dentro de um `if` e, duas linhas depois, fora dele, usa. O TypeScript reclama: `Cannot find name 'desconto'`. Se rodar mesmo assim, o JavaScript quebra com `ReferenceError: desconto is not defined`. Mas você acabou de criar o `desconto`!

Aconteceu **escopo**: a regra que diz em que região do código uma variável existe. Uma variável criada com `let` ou `const` só vive dentro do bloco `{ }` onde nasceu. Saiu do bloco, ela some.

Pense numa casa. Do quarto, você vê o corredor pela porta. Do corredor, você não vê o que está dentro do armário do quarto. Com variáveis é igual:

```ts
const MOEDA = "BRL";                     // do módulo: visível no arquivo todo

function calcularTotal(subtotal: number) {
  const frete = 20;                      // da função: só existe em calcularTotal
  if (subtotal > 200) {
    const desconto = subtotal * 0.1;     // do bloco: só existe dentro deste if
    console.log(MOEDA, frete, desconto); // de dentro, enxerga tudo o que está fora
  }
  // console.log(desconto);              // erro: desconto não existe aqui
}
// console.log(frete);                   // erro: frete não existe aqui
```

São três níveis, um dentro do outro: o **módulo** (o arquivo), a **função** e o **bloco**. Uma variável é visível onde nasceu e em todos os níveis de dentro. Nunca nos de fora.

Então, quando aparecer "is not defined" e você tiver certeza de que criou a variável, quase sempre é isto: você está usando fora do bloco dela. A correção é **declarar no nível de fora** e só **atribuir** dentro do bloco:

```ts
function calcularTotal(subtotal: number): number {
  let desconto = 0;                // declarada onde vai ser usada
  if (subtotal > 200) {
    desconto = subtotal * 0.1;     // dentro do bloco, só atribui
  }
  return subtotal - desconto + 20; // agora existe aqui
}
```

O que o exemplo mostrou: o lugar da declaração decide onde a variável pode ser usada. Declare no nível mais de fora em que você **precisa** dela, e não mais de fora que isso.

## Todo par de chaves é um bloco, e o var ignora isso

Qualquer `{ }` cria um escopo novo: o de um `if`, de um `for`, de um `while`. Isso é bom. O `i` de um laço é detalhe do laço e não tem por que vazar pro resto da função:

```ts
for (let i = 0; i < 3; i++) {
  // i existe aqui
}
// i não existe mais aqui
```

Antes do `let` e do `const`, o JavaScript só tinha o `var`. E o `var` **ignora blocos**: só respeita funções. Olhe o bug clássico:

```ts
const acoes: (() => void)[] = [];
for (var i = 0; i < 3; i++) {
  acoes.push(() => console.log(i)); // guarda uma função pra rodar depois
}
acoes.forEach((a) => a()); // 3, 3, 3
```

Você esperava `0, 1, 2`. Mas com `var` existe **um `i` só**, compartilhado por todas as voltas. Quando as funções rodam, o laço já terminou e esse único `i` vale 3. Com `let`, cada volta ganha o seu próprio `i`, e o resultado vira `0, 1, 2`. Por isso, em código novo, **não se usa `var`**: o seu [[Linter]] provavelmente já acusa com a regra `no-var`.

> [!warning] Erro comum
> Usar a variável antes da linha que a declara: `console.log(total); let total = 0;` dá `ReferenceError: Cannot access 'total' before initialization`. A variável já pertence ao bloco inteiro, mas só pode ser usada **depois** da declaração. O trecho antes dela se chama **zona morta temporal** (*temporal dead zone*). Solução: declare antes de usar.

## Globais: o valor que qualquer um muda

Se escopo pequeno protege, escopo enorme é o contrário. Uma variável **global** (no topo do arquivo, alterada por várias funções) pode mudar de qualquer lugar. Parece prático, até o dia em que ela aparece com o valor errado e você não sabe **quem** mudou: pode ter sido qualquer uma das 30 funções do arquivo.

```ts
// Ruim: todo mundo mexe em total
let total = 0;
function adicionarItem(preco: number) {
  total += preco;  // efeito escondido: quem chama nem vê que total mudou
}

// Bom: recebe o que precisa e devolve o resultado
function adicionarItem2(total: number, preco: number): number {
  return total + preco;
}
```

Na segunda versão, tudo o que a função usa está à vista na assinatura, e ela não mexe em nada que não seja dela. É a regra que você viu em [[Funções]]: **passe por parâmetro, receba pelo retorno**.

Constantes no topo do arquivo, como o `MOEDA` lá de cima, não são problema: ninguém consegue mudá-las. O perigo é o `let` global que várias funções alteram.

> [!info]- Aprofundamento: variável global sem querer
> Em JavaScript antigo, sem módulos e sem modo estrito, escrever `x = 5` sem declarar criava uma global silenciosamente. Em módulos ES e com TypeScript isso vira erro, o que é mais um motivo pra sempre declarar com `let` ou `const`.

## O mesmo nome em dois lugares

Criar, dentro de uma função, uma variável com o mesmo nome de uma de fora não dá erro. A de dentro "faz sombra" sobre a de fora: naquele bloco, só a nova é visível. Isso se chama **shadowing**.

```ts
const situacao = "ativo";
function verificar(situacao: string) { // o parâmetro esconde a situacao de fora
  console.log(situacao);             // mostra o que foi passado, não "ativo"
}
verificar("pendente"); // "pendente"
console.log(situacao); // "ativo": a de fora não mudou
```

Funciona, mas confunde quem lê: você vê `situacao` e precisa descobrir qual das duas é. Acontece muito sem querer, com parâmetro de mesmo nome de uma variável de fora. Prefira nomes diferentes; o ESLint tem a regra `no-shadow` pra isso.

## A função que lembra de onde nasceu

Aqui o escopo deixa de ser regra e vira ferramenta. Uma função criada dentro de outra **leva junto** o escopo onde nasceu e continua enxergando as variáveis de lá, mesmo depois que a função de fora terminou:

```ts
function criarGeradorDeId() {
  let ultimo = 0;          // vive no escopo de criarGeradorDeId
  return () => ++ultimo;   // a função de dentro continua enxergando ultimo
}

const proximoId = criarGeradorDeId();
proximoId(); // 1
proximoId(); // 2
```

`criarGeradorDeId` já terminou, mas a função que ela devolveu ainda acessa o `ultimo` e lembra do valor entre uma chamada e outra. E ninguém de fora consegue mexer no `ultimo` diretamente. Isso se chama **closure**: o jeito do JavaScript guardar um estado privado. A nota [[Closures]] vai a fundo.

## Resumo

- `let` e `const` vivem só no bloco `{ }` onde nasceram: de dentro você enxerga fora, de fora não enxerga dentro.
- "is not defined" com variável que você criou: ela está sendo usada fora do bloco. Declare no nível de fora.
- Não use `var`: ele ignora blocos e causa o bug do `3, 3, 3`.
- Evite `let` global alterado por várias funções: passe por parâmetro, receba pelo retorno.
- Closure é uma função que lembra das variáveis do escopo onde nasceu.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/escopo/`.

**Desafio (30 min).** Em `praticas/escopo/`, faça duas coisas.

Primeiro, um teste de previsão. Antes de rodar, escreva num papel o que cada `console.log` mostra, na ordem:

```ts
let a = 1;
function f() {
  let a = 2;
  { let a = 3; console.log(a); }
  console.log(a);
}
f();
console.log(a);
```

Depois, crie `cofre.ts` com uma função `criarCofre(senha: string)` que devolve um objeto `{ abrir(tentativa: string): boolean }`. O `abrir` devolve `true` só com a senha certa e, depois de 3 tentativas erradas, passa a devolver `false` pra sempre, mesmo com a senha certa. A senha e o contador de erros não podem ser acessíveis de fora.

> [!todo] Pronto quando
> - a sua previsão bate com o que o programa mostra;
> - `cofre.abrir("certa")` devolve `true` antes de 3 erros e `false` depois deles;
> - o arquivo não tem nenhuma variável `let` fora de função, e `cofre.senha` dá erro de tipo.

> [!tip]- Dica
> Na previsão, cada `{ }` cria um `a` novo que só vale ali dentro. No cofre, use o mesmo padrão do `criarGeradorDeId`: declare o contador dentro de `criarCofre` e devolva um objeto cuja função `abrir` enxerga esse contador.

> [!success]- Solução
> A previsão mostra `3`, `2` e `1`: cada bloco tem o seu próprio `a`, e o de fora nunca muda.
> ```ts
> function criarCofre(senha: string) {
>   let erros = 0; // privado: só abrir() enxerga
>
>   return {
>     abrir(tentativa: string): boolean {
>       if (erros >= 3) return false;          // bloqueado pra sempre
>       if (tentativa === senha) return true;
>       erros++;
>       return false;
>     },
>   };
> }
>
> const cofre = criarCofre("1234");
> console.log(cofre.abrir("0000")); // false
> console.log(cofre.abrir("1234")); // true
> cofre.abrir("a"); cofre.abrir("b"); // mais dois erros: total 3
> console.log(cofre.abrir("1234")); // false: bloqueado
> // cofre.senha -> erro: a propriedade 'senha' não existe
> ```
> Funciona porque `senha` (o parâmetro) e `erros` vivem no escopo de `criarCofre`, e só a função `abrir` foi criada lá dentro. O erro mais comum é declarar `let erros = 0` no topo do arquivo: funciona com um cofre, mas dois cofres passam a dividir o mesmo contador.

## Me teste

> [!question]- O TypeScript diz `Cannot find name 'titulo'`, mas você declarou `titulo` duas linhas acima. O que checar?
> Se a declaração está dentro de um bloco (`if`, `for`, chaves) e o uso está fora dele. `let` e `const` só existem no bloco onde nasceram. Declare no nível de fora e só atribua dentro do bloco.

> [!question]- Por que o `var` causa bugs de escopo?
> Porque ignora blocos: a variável vaza do `if` ou do `for` pra função inteira. Num laço, todas as voltas compartilham o mesmo `var`, e funções guardadas pra depois veem só o valor final.

> [!question]- Por que evitar uma variável `let` global alterada por várias funções?
> Porque qualquer parte do código pode mudá-la. Quando ela aparece com o valor errado, fica difícil descobrir quem mudou. Passando por parâmetro e recebendo pelo retorno, tudo o que a função usa fica visível na assinatura.

> [!question]- O que é uma closure?
> Uma função que continua acessando as variáveis do escopo onde foi criada, mesmo depois que a função de fora terminou. É o jeito de guardar estado privado, como o contador de um gerador de ids.

> [!question]+ O que este código imprime? `let x = 1; { let x = 2; } console.log(x);`
> - a) `2`
> - b) Erro: `x` já foi declarado
> - c) `1`
> - d) `undefined`
>
> > [!check]- Resposta
> > **c)** O `x` de dentro das chaves é outra variável, que só existe naquele bloco (shadowing). Fora dele, vale o `x` de fora. A b) seria verdade só se os dois `let x` estivessem no mesmo bloco.

> [!question]+ O que imprime `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));`?
> - a) `0 1 2`
> - b) `3 3 3`
> - c) `0 0 0`
> - d) `undefined` três vezes
>
> > [!check]- Resposta
> > **b)** Com `var` existe um `i` só, que já vale 3 quando os callbacks rodam. A a) é o que acontece trocando `var` por `let`, que dá a cada volta o seu próprio `i`.

## Consulta rápida

| Situação | Resultado |
|---|---|
| `let`/`const` dentro de `{ }` | Só existe no bloco |
| `var` dentro de `if` ou `for` | Vaza pra função inteira (não use) |
| De dentro pra fora | Enxerga |
| De fora pra dentro | `is not defined` |
| Usar antes do `let` | `Cannot access ... before initialization` |
| Função que devolve função | Closure: lembra das variáveis de onde nasceu |

- [MDN: Escopo](https://developer.mozilla.org/pt-BR/docs/Glossary/Scope): a definição curta, em português, com os tipos de escopo.
- [MDN: Closures](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Closures): a referência oficial sobre closures, com exemplos práticos.

## Conexões

**Antes:** [[Funções]], [[Variáveis e Tipos de Dados]] · **Depois:** [[Recursão]] · **Relacionados:** [[Closures]], [[Modularização]], [[Ler Mensagens de Erro]]
