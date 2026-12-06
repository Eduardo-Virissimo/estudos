---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Unicode e UTF-8]]"
  - "[[Binário e Hexadecimal]]"
proximo: "[[CPU e Execução de Instruções]]"
relacionados:
  - "[[Variáveis e Tipos de Dados]]"
  - "[[Modelagem e Diagrama ER]]"
  - "[[Testes Automatizados]]"
tags:
  - programacao/computacao
nivel: escrito
revisado:
---

# Ponto Flutuante

> [!abstract] Por que isso importa
> `0.1 + 0.2` dá `0.30000000000000004` em JavaScript, em Python, em Java, em C. Não é bug da linguagem: é como o computador guarda números com vírgula. Isso não é curiosidade de prova: é a origem de centavos sumindo em carrinhos de compra, testes que falham "aleatoriamente" e comparações `===` que deveriam dar `true`. A regra prática que sai daqui vale ouro: **dinheiro se guarda em centavos**.

**Ao final, você consegue:**
- explicar por que `0.1 + 0.2 !== 0.3`;
- comparar números com vírgula do jeito certo;
- guardar e calcular valores monetários sem erro de arredondamento.

## Um terço em decimal

O gancho: tente escrever **1/3** em decimal, com no máximo 8 casas: `0,33333333`. Some três vezes: `0,99999999`. Não dá 1, e não é culpa sua: 1/3 simplesmente **não cabe** num número finito de casas decimais. O computador tem o mesmo problema, só que em **binário**: lá, quem não cabe é o **0,1**. Em base 2, o 0,1 é uma dízima infinita (`0,000110011001100...`), e ele precisa cortar em algum lugar.

## O que é ponto flutuante

O `number` do JavaScript é um **ponto flutuante de 64 bits** (o padrão IEEE 754, usado por praticamente todas as linguagens). É notação científica em binário:

```text
valor = sinal × mantissa × 2^expoente
         1 bit   52 bits     11 bits
```

O nome vem daí: a vírgula "flutua" conforme o expoente. Isso permite guardar números enormes (`1e308`) e minúsculos (`5e-324`) no mesmo tipo, mas com **cerca de 15 a 17 dígitos significativos** de precisão. Tudo que precisar de mais que isso, ou que não tiver representação exata em binário, é **arredondado** pro mais próximo possível.

```ts
0.1 + 0.2;                  // 0.30000000000000004
0.1 + 0.2 === 0.3;          // false
1.1 * 3;                    // 3.3000000000000003
0.1 * 3;                    // 0.30000000000000004
9007199254740993;           // 9007199254740992  (inteiro grande demais pra 52 bits)
```

Inteiros até `2^53` (`Number.MAX_SAFE_INTEGER`) são exatos; números como 0,5, 0,25 e 0,125 também (são potências de 2). O problema é com frações como 0,1, 0,2 e 0,3.

## Comparando do jeito certo

Nunca compare resultados de conta com vírgula usando `===`. Compare com uma **tolerância**:

```ts
const quaseIgual = (a: number, b: number, tolerancia = 1e-9) => Math.abs(a - b) < tolerancia;
quaseIgual(0.1 + 0.2, 0.3);   // true
```

Nos testes, o Vitest já tem isso: `expect(0.1 + 0.2).toBeCloseTo(0.3)` ([[Testes Automatizados]]).

E pra **exibir**, formate, não arredonde na mão:

```ts
(0.1 + 0.2).toFixed(2);                                              // "0.30"
new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(19.9);   // "R$ 19,90"
```

## Dinheiro: em centavos

Somar R$ 0,10 muitas vezes acumula erro: em mil operações, centavos aparecem ou somem. A solução padrão: **guardar e calcular em centavos, como inteiros**, e só converter pra reais na hora de mostrar.

```ts
// Errado: reais com vírgula
const total = itens.reduce((s, i) => s + i.preco * i.qtd, 0);   // 59.699999999999996

// Certo: centavos inteiros
const totalCentavos = itens.reduce((s, i) => s + i.precoCentavos * i.qtd, 0);   // 5970
const exibir = (c: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(c / 100);
```

No banco, use `INTEGER`/`BIGINT` em centavos, ou `NUMERIC(12, 2)` (decimal exato) no Postgres, nunca `FLOAT` ou `REAL` ([[Modelagem e Diagrama ER]]). No Prisma, o tipo `Decimal` é exato. Pra divisões (dividir R$ 100 em 3 parcelas), decida explicitamente onde vai o centavo que sobra: `3333 + 3333 + 3334`.

> [!warning] Erro comum
> Arredondar no meio do caminho com `Math.round(valor * 100) / 100` a cada operação e achar que resolveu. Cada arredondamento intermediário acumula um erro diferente, e o total da nota não bate com a soma dos itens. Trabalhe em centavos inteiros do começo ao fim, e arredonde **uma vez**, nas regras de negócio que pedem (juros, descontos percentuais), de forma explícita.

## Resumo

- 0,1 em binário é uma dízima infinita, como 1/3 em decimal: precisa ser arredondado.
- `number` é IEEE 754 de 64 bits: ~15 a 17 dígitos de precisão; inteiros exatos até 2^53.
- Nunca compare com vírgula usando `===`; use tolerância (ou `toBeCloseTo` nos testes).
- Formate pra exibir com `toFixed` ou `Intl.NumberFormat`.
- Dinheiro em centavos inteiros (ou `NUMERIC`/`Decimal` exato), nunca `FLOAT`; arredonde uma vez, explicitamente.

## Pratique

**Onde fazer:** no console do navegador ou do Node; não sobra código.

### Exercícios

1. Rode `0.1 + 0.2`, `0.5 + 0.25` e `0.3 - 0.1`. Por que a segunda conta dá exata?
2. Escreva uma função `somarPrecos(precos: number[])` em reais que dê errado, e a versão em centavos que dê certo, com os preços `[19.9, 19.9, 19.9]`.
3. Uma fatura de R$ 100,00 é dividida em 3 parcelas. Como distribuir os centavos pra soma bater?
4. Por que `FLOAT` é um tipo ruim pra uma coluna de preço no banco? Qual usar?
5. Um teste faz `expect(calcularMedia([0.1, 0.2])).toBe(0.15)` e falha. Como corrigir o teste?

> [!success]- Gabarito
> 1. `0.30000000000000004`, `0.75` e `0.19999999999999998`. A segunda é exata porque 0,5 e 0,25 são potências de 2 (1/2 e 1/4) e têm representação exata em binário.
> 2. Em reais: `[19.9, 19.9, 19.9].reduce((s, p) => s + p, 0)` dá `59.699999999999996`. Em centavos: `[1990, 1990, 1990].reduce((s, p) => s + p, 0)` dá `5970`, exibido como R$ 59,70.
> 3. Em centavos: 10.000 / 3 = 3.333 com resto 1; duas parcelas de 3.333 e uma de 3.334 (soma 10.000).
> 4. Porque é ponto flutuante: guarda aproximações e acumula erros nas somas. Use `NUMERIC(12, 2)` ou um inteiro em centavos.
> 5. Com `expect(calcularMedia([0.1, 0.2])).toBeCloseTo(0.15)`.

## Me teste

> [!question]- Por que `0.1 + 0.2` não dá exatamente `0.3`?
> Porque 0,1 e 0,2 não têm representação exata em binário (são dízimas infinitas) e são arredondados; a soma dos arredondamentos não é o 0,3 arredondado.

> [!question]- Como comparar dois números com vírgula com segurança?
> Verificando se a diferença absoluta entre eles é menor que uma tolerância pequena, em vez de usar `===`.

> [!question]- Como guardar valores monetários sem erros de arredondamento?
> Em centavos, como inteiros (ou com um tipo decimal exato, como `NUMERIC`), convertendo pra reais só na exibição.

> [!question]- Relacionando com [[Binário e Hexadecimal]]: por que 0,5 é exato em ponto flutuante e 0,1 não é?
> Porque 0,5 é 2^−1, que cabe exatamente em binário; 0,1 não é soma finita de potências de 2.

> [!question]+ Qual tipo usar pra coluna `preco` no Postgres?
> - a) `REAL`
> - b) `DOUBLE PRECISION`
> - c) `NUMERIC(12, 2)` ou um inteiro em centavos
> - d) `TEXT`
>
> > [!check]- Resposta
> > **c)** São exatos. `REAL` (a) e `DOUBLE PRECISION` (b) são ponto flutuante e acumulam erro; `TEXT` (d) impede contas e validações no banco.

## Conexões

**Antes:** [[Unicode e UTF-8]], [[Binário e Hexadecimal]] · **Depois:** [[CPU e Execução de Instruções]] · **Relacionados:** [[Variáveis e Tipos de Dados]], [[Modelagem e Diagrama ER]], [[Testes Automatizados]]
