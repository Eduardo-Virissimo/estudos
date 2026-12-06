---
tipo: nota
importancia: baixa
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Operadores e Expressões]]"
proximo: "[[Big O]]"
relacionados:
  - "[[Bash]]"
  - "[[Hash Table]]"
  - "[[Binário e Hexadecimal]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Manipulação de Bits

> [!abstract] Por que isso importa
> Você abre o banco de um sistema legado e acha uma coluna `permissoes` com o valor `13`. Não é um código mágico: são quatro "sim ou não" guardados num número só, e quem não conhece bits não consegue ler nem mudar isso sem quebrar. Em desenvolvimento web isso aparece pouco, mas aparece: flags, permissões, o `chmod 755` e alguns truques clássicos de entrevista.

**Ao final, você consegue:**
- ler um número em binário e usar os operadores `&`, `|`, `^`, `~`, `<<` e `>>`;
- ligar, conferir, desligar e inverter flags num número, sem cair na pegadinha da precedência;
- explicar o truque do XOR e o limite de 32 bits dos operadores no JavaScript.

## Binário e os seis operadores

Um número em binário é escrito com potências de 2, da direita pra esquerda: 1, 2, 4, 8...

```ts
// 13 = 8 + 4 + 0 + 1  →  1101
(13).toString(2);    // "1101"
parseInt("1101", 2); // 13
0b1101;              // 13: literal binário
```

Os operadores de bit comparam a **mesma posição** dos dois números:

| Operador | Bit do resultado é 1 quando... | Exemplo |
|---|---|---|
| `a & b` (E) | os **dois** são 1 | `0b1100 & 0b1010` = `0b1000` |
| `a \| b` (OU) | **algum** é 1 | `0b1100 \| 0b1010` = `0b1110` |
| `a ^ b` (XOR) | são **diferentes** | `0b1100 ^ 0b1010` = `0b0110` |
| `~a` (NÃO) | inverte todos | `~0` = `-1` |
| `a << n` | anda n casas pra esquerda (× 2ⁿ) | `1 << 3` = `8` |
| `a >> n` | anda n casas pra direita (÷ 2ⁿ, arredondando pra baixo) | `13 >> 1` = `6` |

Não confunda com os lógicos: `&` não é `&&`, e `|` não é `||`. O `&&` trabalha com verdadeiro e falso; o `&` trabalha com os bits de números. Trocar um pelo outro dá resultado errado, e não erro.

## Flags: vários sim ou não num número só

O `chmod 755` do [[Bash]] funciona assim: ler vale 4, escrever vale 2, executar vale 1. São `100`, `010` e `001` em binário, ou seja, **um bit cada**. O 7 é tudo ligado; o 5 é ler e executar.

```ts
const LER = 1 << 2;      // 4 → 100
const ESCREVER = 1 << 1; // 2 → 010
const EXECUTAR = 1 << 0; // 1 → 001

let perm = LER | EXECUTAR;          // 5: liga os dois bits
const podeLer = (perm & LER) !== 0; // true: confere um bit
perm |= ESCREVER;                   // liga o ESCREVER: agora 7
perm &= ~EXECUTAR;                  // desliga o EXECUTAR: agora 6
perm ^= LER;                        // inverte o LER: agora 2
```

São quatro padrões. **Ligar** é `x | BIT`: o OU com 1 liga, com 0 não mexe. **Conferir** é `(x & BIT) !== 0`: o E só deixa passar o bit que interessa. **Desligar** é `x & ~BIT`: o `~BIT` tem todos os bits ligados menos aquele, e o E apaga só ele. **Inverter** é `x ^ BIT`.

> [!warning] Erro comum
> Tirar os parênteses: `perm & LER !== 0`. O `!==` tem prioridade **maior** que o `&`, então isso vira `perm & (LER !== 0)`, que é `perm & true`, que é `perm & 1`. Confere o bit errado, sem nenhum erro. Com operador de bit, ponha parênteses sempre.

## Truques de entrevista e o limite de 32 bits

**Par ou ímpar:** o último bit de um ímpar é sempre 1, então `(n & 1) === 1` diz se é ímpar.

**O número que aparece uma vez só.** Numa lista em que todo número aparece duas vezes, menos um, ache o solitário. O XOR tem duas propriedades: `x ^ x = 0` e `x ^ 0 = x`, e a ordem não importa. Fazendo o XOR de todos, os pares se cancelam e sobra o solitário, em O(n) e sem memória extra:

```ts
const solitario = (nums: number[]) => nums.reduce((acc, n) => acc ^ n, 0);
solitario([4, 1, 2, 1, 2]); // 4
```

**É potência de 2?** Uma potência de 2 tem um bit ligado só (`1000`), e ela menos um tem todos os de baixo ligados (`0111`). O E dos dois dá zero: `n > 0 && (n & (n - 1)) === 0`.

Agora a pegadinha. No JavaScript, os números têm 64 bits com casas decimais, mas os operadores de bit **convertem tudo pra inteiro de 32 bits com sinal** antes de operar:

```ts
2 ** 31 | 0;       // -2147483648: passou do limite e o bit mais alto virou o sinal
(2 ** 32 + 5) | 0; // 5: os bits acima de 32 foram cortados
-8 >> 1;           // -4: o >> mantém o sinal
-8 >>> 1;          // 2147483644: o >>> trata o número como sem sinal
```

Até uns 2 bilhões, tudo funciona. Acima disso, bits somem sem aviso. Pra mais, o `BigInt` (`1n << 40n`) tem os mesmos operadores sem esse limite. E o `>>> 0`, que aparece em funções de hash como a da [[Hash Table]], serve pra forçar um inteiro sem sinal. Os negativos são guardados em [[Binário e Hexadecimal|Complemento de Dois]], por isso `~0` dá `-1`.

## Resumo

- Um número é uma fileira de bits; cada bit pode ser um "sim ou não" (uma flag).
- Ligar `x | B`, conferir `(x & B) !== 0`, desligar `x & ~B`, inverter `x ^ B`.
- Parênteses sempre: `===` e `!==` têm prioridade maior que `&`, `|` e `^`.
- XOR: `x ^ x = 0`, então o XOR de todos cancela os pares.
- No JavaScript, operadores de bit trabalham com 32 bits com sinal; pra mais, `BigInt`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/bits/`.

**Desafio (25 min).** O painel admin do seu time guarda as permissões de cada usuário numa coluna inteira, em vez de cinco colunas booleanas. Em `praticas/bits/permissoes.ts`, defina cinco permissões (ver, criar, editar, apagar, administrar) e as funções `conceder(perm, nome)`, `revogar(perm, nome)`, `tem(perm, nome)` e `listar(perm)`, que devolve os nomes das permissões ligadas. Rode com `npx tsx permissoes.ts`.

> [!todo] Pronto quando
> - conceder "ver" e "editar" a partir de `0` dá `5`, e `listar(5)` devolve `["ver", "editar"]`;
> - conceder ou revogar a mesma permissão **duas vezes** dá o mesmo resultado que uma vez (conferido com `assert`);
> - você explica, sem olhar, por que `x & ~B` desliga só um bit.

> [!tip]- Dica
> Guarde as permissões num objeto `{ ver: 1 << 0, criar: 1 << 1, ... } as const` e tire o tipo dos nomes com `keyof typeof`. Pra revogar, pense em qual dos quatro padrões continua certo se rodar duas vezes.

> [!success]- Solução
> ```ts
> // permissoes.ts — rode com: npx tsx permissoes.ts
> import assert from "node:assert/strict";
>
> const PERMISSOES = {
>   ver: 1 << 0,         // 1
>   criar: 1 << 1,       // 2
>   editar: 1 << 2,      // 4
>   apagar: 1 << 3,      // 8
>   administrar: 1 << 4, // 16
> } as const;
> type Permissao = keyof typeof PERMISSOES;
>
> const conceder = (perm: number, p: Permissao) => perm | PERMISSOES[p];
> const revogar = (perm: number, p: Permissao) => perm & ~PERMISSOES[p];
> const tem = (perm: number, p: Permissao) => (perm & PERMISSOES[p]) !== 0;
> const listar = (perm: number) => (Object.keys(PERMISSOES) as Permissao[]).filter((p) => tem(perm, p));
>
> let u = conceder(conceder(0, "ver"), "editar");
> assert.equal(u, 5);
> assert.deepEqual(listar(u), ["ver", "editar"]);
> assert.equal(conceder(u, "ver"), u);                   // conceder de novo não muda nada
> u = revogar(u, "editar");
> assert.equal(tem(u, "editar"), false);
> assert.equal(revogar(u, "editar"), u);                 // revogar de novo também não
> assert.deepEqual(listar(revogar(u, "ver")), []);
> console.log("tudo certo");
> ```
> Os dois erros mais comuns quebram justamente a repetição. Conceder com `+` em vez de `|`: dar "ver" duas vezes soma 1 + 1 = 2, que é "criar". Revogar com `^` em vez de `& ~`: revogar duas vezes **devolve** a permissão.

## Me teste

> [!question]- Como conferir se a flag `ESCREVER` está ligada em `perm`?
> `(perm & ESCREVER) !== 0`, com os parênteses, porque o `!==` tem prioridade maior que o `&`.

> [!question]- Por que o XOR de todos os elementos acha o número que aparece uma vez só?
> Porque `x ^ x = 0`, `x ^ 0 = x` e a ordem do XOR não importa: todos os pares se cancelam e sobra só o solitário.

> [!question]- Por que `2 ** 31 | 0` dá um número negativo no JavaScript?
> Porque os operadores de bit convertem o número pra inteiro de 32 bits com sinal; 2³¹ passa do maior positivo representável e o bit mais alto vira o sinal.

> [!question]+ Qual expressão diz corretamente se `n` é par usando bits?
> - a) `n & 1 === 0`
> - b) `(n & 1) === 0`
> - c) `n && 1`
> - d) `n | 1 === n`
>
> > [!check]- Resposta
> > **b)** O último bit de um par é 0, e `n & 1` isola esse bit. A a) é a pegadinha: sem parênteses, o JavaScript calcula `1 === 0` primeiro (dá `false`) e depois `n & false`, que é sempre `0`, então nenhum número parece par. A c) usa o `&&` lógico, que não olha bits.

> [!question]+ Qual operação desliga o bit `B` de `x`, e continua certa se rodar duas vezes?
> - a) `x ^ B`
> - b) `x - B`
> - c) `x & ~B`
> - d) `x | ~B`
>
> > [!check]- Resposta
> > **c)** O `~B` tem todos os bits ligados menos o de B, e o E com ele apaga só aquele bit; rodar de novo não muda nada. A a) é o erro comum: o XOR **inverte**, então na segunda vez liga o bit de volta. A b) só funciona se o bit estiver ligado.

## Consulta rápida

| Quero | Código |
|---|---|
| Bit da posição i | `1 << i` |
| Ligar | `x \| B` |
| Conferir | `(x & B) !== 0` |
| Desligar | `x & ~B` |
| Inverter | `x ^ B` |
| É ímpar? | `(n & 1) === 1` |
| Potência de 2? | `n > 0 && (n & (n - 1)) === 0` |
| Ver em binário | `n.toString(2)` |

- [MDN: Precedência de operadores](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Operator_precedence): a tabela que mostra por que `&` perde pro `!==` e os parênteses são obrigatórios.
- [MDN: AND bit a bit](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Bitwise_AND): explica a conversão pra 32 bits, com links pros outros operadores no menu lateral.

## Conexões

**Antes:** [[Operadores e Expressões]] · **Depois:** [[Big O]] · **Relacionados:** [[Bash]], [[Hash Table]], [[Binário e Hexadecimal|Complemento de Dois]]
