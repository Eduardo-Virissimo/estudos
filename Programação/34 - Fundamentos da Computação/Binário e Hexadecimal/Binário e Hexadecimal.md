---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[O que Acontece ao Digitar uma URL]]"
  - "[[Operadores e Expressões]]"
proximo: "[[Unicode e UTF-8]]"
relacionados:
  - "[[Endereços IP e Sub-redes]]"
  - "[[Ponto Flutuante]]"
  - "[[Lógica Booleana e Conjuntos]]"
tags:
  - programacao/computacao
nivel: escrito
revisado:
---

# Binário e Hexadecimal

> [!abstract] Por que isso importa
> Por baixo de tudo, o computador só guarda zeros e uns. Você topa com isso o tempo todo sem perceber: cores `#FF6600` no CSS, permissões `755`, máscaras `/24`, hashes `3f9a2c...`, o limite de 255 num número de IP, o `0x` em mensagens de erro. Saber ler binário e hexadecimal transforma esses números "mágicos" em coisas óbvias, e explica por que um inteiro "dá a volta" e vira negativo.

**Ao final, você consegue:**
- converter números entre decimal, binário e hexadecimal;
- explicar bits, bytes e quantos valores cabem em N bits;
- explicar como os negativos são guardados (complemento de dois) e o estouro de inteiros.

## O hodômetro do carro

O gancho: o **hodômetro** de um carro antigo tem rodinhas de 0 a 9. Quando a da direita passa do 9, volta pro 0 e **empurra** a da esquerda uma casa. Isso é a base 10. Agora imagine um hodômetro com rodinhas que só têm **0 e 1**: a da direita vai 0, 1, e na próxima volta pro 0 empurrando a vizinha: `0, 1, 10, 11, 100, 101...`. Isso é binário. E se as rodinhas tivessem 16 símbolos (`0` a `9` e depois `A` a `F`)? Hexadecimal. E o que acontece quando **todas** as rodinhas estão no máximo e o carro anda mais um quilômetro? Elas voltam todas pra zero: o estouro.

## Bases: o valor de cada casa

Em qualquer base, cada casa vale a base elevada à posição, da direita pra esquerda, começando do 0.

```text
decimal  347   = 3×100 + 4×10 + 7×1
binário  1011  = 1×8 + 0×4 + 1×2 + 1×1          = 11
hexa     2F    = 2×16 + 15×1                    = 47
```

**Binário → decimal**: some os valores das casas com 1. As casas valem `128 64 32 16 8 4 2 1`:

```text
1100 1000  →  128 + 64 + 8 = 200
```

**Decimal → binário**: vá tirando a maior potência de 2 que cabe:

```text
45 = 32 + 8 + 4 + 1  →  0010 1101
```

## Bits, bytes e quantos valores cabem

- **bit**: um 0 ou 1.
- **byte**: 8 bits. Guarda `2^8 = 256` valores: de 0 a 255.
- Com **N bits**, cabem `2^N` valores.

Daí vem o 255 de cada parte de um IPv4 (4 bytes) ([[Endereços IP e Sub-redes]]), o 255 de cada canal de cor (`rgb(255, 102, 0)`) e o limite dos tipos de inteiros:

| Bits | Valores | Sem sinal | Com sinal |
|---|---|---|---|
| 8 | 256 | 0 a 255 | −128 a 127 |
| 16 | 65.536 | 0 a 65.535 | −32.768 a 32.767 |
| 32 | ~4,3 bilhões | 0 a 4.294.967.295 | ~−2,1 bi a ~2,1 bi |
| 64 | ~1,8 × 10¹⁹ | | |

## Hexadecimal: binário pra humanos

Um dígito hexa representa **exatamente 4 bits**. Por isso o hexa é o jeito compacto de escrever binário: um byte são dois dígitos.

```text
binário  1111 1111   0110 0110   0000 0000
hexa        F    F      6    6      0    0     →  #FF6600 (laranja: muito vermelho, um pouco de verde, nada de azul)
```

| Hexa | 0 | 1 | ... | 9 | A | B | C | D | E | F |
|---|---|---|---|---|---|---|---|---|---|---|
| Decimal | 0 | 1 | ... | 9 | 10 | 11 | 12 | 13 | 14 | 15 |

Aparece em cores CSS, hashes (SHA-256 são 64 dígitos hexa = 32 bytes), UUIDs, endereços de memória (`0x7ffd...`) e códigos de caracteres (`U+00E7`, [[Unicode e UTF-8]]).

Em JavaScript:

```ts
0b1011;                 // 11  (literal binário)
0xff;                   // 255 (literal hexa)
(200).toString(2);      // "11001000"
(255).toString(16);     // "ff"
parseInt("ff", 16);     // 255
```

## Negativos: complemento de dois

Como guardar −5 só com zeros e uns? O truque usado por todos os processadores é o **complemento de dois**: o bit mais à esquerda passa a valer **negativo**. Em 8 bits, as casas valem `−128 64 32 16 8 4 2 1`.

```text
0000 0101  =  5
1111 1011  = −128 + 64 + 32 + 16 + 8 + 2 + 1 = −5
```

Pra trocar o sinal: **inverta todos os bits e some 1**. (`0000 0101` → `1111 1010` → `1111 1011`.) A vantagem: a soma funciona igual pra positivos e negativos, sem circuito especial.

E o **estouro** é o hodômetro dando a volta: em 8 bits com sinal, `127 + 1` vira `−128`.

> [!warning] Erro comum
> Achar que isso não importa em JavaScript porque o `number` "não estoura". Ele não estoura como inteiro, mas perde precisão acima de `2^53` (`Number.MAX_SAFE_INTEGER`): `9007199254740993` vira `9007199254740992`. IDs grandes de APIs (como os do Twitter/X e do Discord) chegam como **texto** por isso, e em JS você usa `BigInt` (`123n`) quando precisa de inteiros enormes ([[Ponto Flutuante]]). E os operadores bit a bit (`|`, `&`, `>>`) convertem pra 32 bits com sinal: `2 ** 31 | 0` dá `−2147483648`.

## Resumo

- Bases são hodômetros: cada casa vale base^posição; quando estoura, volta pra zero e empurra a vizinha.
- Bit é 0 ou 1; byte são 8 bits, 256 valores (0 a 255); N bits guardam 2^N valores.
- Um dígito hexa = 4 bits; um byte = 2 dígitos hexa (`#FF6600`, hashes, endereços).
- Negativos em complemento de dois: o bit da esquerda vale negativo; trocar o sinal é inverter e somar 1.
- Estouro dá a volta; em JS, inteiros perdem precisão acima de 2^53 (use `BigInt` ou texto).

## Pratique

**Onde fazer:** no papel ou de cabeça (confira no console do navegador); não sobra código.

### Exercícios

1. Converta pra decimal: (a) `1010`; (b) `1111 1111`; (c) `0x1F`; (d) `0xC0`.
2. Converta pra binário e hexa: (a) 13; (b) 100; (c) 192.
3. Quantos valores cabem em 10 bits? E em 24 bits (as cores RGB)?
4. A cor `#00FF80` tem quanto de vermelho, verde e azul, em decimal?
5. Em 8 bits com sinal, quanto vale `1000 0000`? E quanto dá `127 + 1`?

> [!success]- Gabarito
> 1. (a) 10; (b) 255; (c) 31; (d) 192.
> 2. (a) `1101`, `0xD`; (b) `0110 0100`, `0x64`; (c) `1100 0000`, `0xC0`.
> 3. 1.024; 16.777.216 (as famosas "16 milhões de cores").
> 4. Vermelho 0, verde 255, azul 128.
> 5. −128 (só o bit que vale −128 está ligado); `127 + 1` estoura e dá −128.

## Me teste

> [!question]- Quantos valores diferentes cabem em N bits?
> 2^N; um byte (8 bits) guarda 256 valores, de 0 a 255.

> [!question]- Por que o hexadecimal é tão usado pra representar dados binários?
> Porque cada dígito hexa corresponde exatamente a 4 bits; um byte vira dois dígitos, muito mais curto e legível que o binário.

> [!question]- Como o complemento de dois representa números negativos?
> O bit mais significativo passa a ter peso negativo; o negativo de um número se obtém invertendo todos os bits e somando 1.

> [!question]- Como o tamanho de um byte explica o limite de 255 em cada parte de um IPv4, visto em [[Endereços IP e Sub-redes]]?
> Cada parte do IPv4 é um byte de 8 bits, que guarda valores de 0 a 255.

> [!question]+ Quanto vale `0xFF` em decimal?
> - a) 16
> - b) 255
> - c) 256
> - d) 1515
>
> > [!check]- Resposta
> > **b)** `F` vale 15: 15×16 + 15 = 255, o maior valor de um byte. 256 (c) já precisaria de 9 bits.

## Conexões

**Antes:** [[O que Acontece ao Digitar uma URL]], [[Operadores e Expressões]] · **Depois:** [[Unicode e UTF-8]] · **Relacionados:** [[Endereços IP e Sub-redes]], [[Ponto Flutuante]], [[Lógica Booleana e Conjuntos]]
