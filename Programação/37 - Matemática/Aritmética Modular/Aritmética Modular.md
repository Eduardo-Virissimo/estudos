---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Logaritmos e Exponenciais]]"
  - "[[Operadores e Expressões]]"
proximo: "[[Combinatória]]"
relacionados:
  - "[[Hash Table]]"
  - "[[Criptografia]]"
  - "[[Replicação, Sharding e CAP]]"
tags:
  - programacao/matematica
nivel: escrito
revisado:
---

# Aritmética Modular

> [!abstract] Por que isso importa
> O operador `%` (resto da divisão) parece um detalhe, mas está em todo lugar: saber se um número é par, voltar ao início de uma lista circular, distribuir itens em baldes de uma tabela hash, escolher em qual servidor fica um dado, validar o dígito de um CPF, e na base da criptografia. Aritmética modular é fazer contas "dando a volta", como num relógio. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- usar `%` pra ciclos, índices circulares e distribuição em baldes;
- aplicar as propriedades que permitem fazer contas grandes sem estourar;
- lidar com o resto de números negativos no JavaScript.

## O relógio

O gancho: são 10 horas. Daqui a 5 horas, que horas serão? Não são 15 horas no relógio de ponteiro: são **3**. O relógio "dá a volta" depois do 12. Isso é aritmética **módulo 12**: `(10 + 5) % 12 = 3`. Os dias da semana são módulo 7, os minutos módulo 60. Sempre que algo dá a volta, tem um `%` escondido.

## O resto e os ciclos

`a % n` é o resto da divisão de a por n, um número entre 0 e n − 1 (para a positivo).

```ts
17 % 5      // 2   (17 = 3 × 5 + 2)
n % 2 === 0 // par
```

**Índice circular**: passar de um item pro próximo e voltar ao primeiro no fim:

```ts
const fila = ["Ana_Suporte", "Sova_do_Sul", "Mid_or_Feed"];
let atual = 2;
atual = (atual + 1) % fila.length;   // 0: volta pra Ana
```

**Distribuir em baldes**: transformar um número qualquer num índice de 0 a n − 1. É assim que uma tabela hash escolhe a posição: `hash(chave) % tamanho` ([[Hash Table]]); e é a forma mais simples de **sharding**: `jogadorId % 4` escolhe um de 4 bancos ([[Replicação, Sharding e CAP]]). (O problema: mudar de 4 pra 5 bancos remapeia quase tudo; por isso existe o hash consistente.)

**Fazer algo a cada N vezes**: `if (contador % 100 === 0) salvarProgresso()`.

## Propriedades úteis

O resto de uma soma ou produto é o resto da soma ou produto dos restos:

```text
(a + b) % n = ((a % n) + (b % n)) % n
(a × b) % n = ((a % n) × (b % n)) % n
```

Isso permite fazer contas com números enormes **sem estourar**: tira o resto a cada passo. É assim que se calculam hashes de strings e potências gigantes na criptografia ([[Criptografia]]):

```ts
function hashTexto(s: string, n: number): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % n;   // o resto a cada passo mantém h pequeno
  return h;
}
```

**Dígitos verificadores** (CPF, cartão, ISBN) usam módulo: fazem uma conta com os dígitos e guardam o resto como o último dígito. Se alguém digitar um dígito errado, a conta não bate.

## O resto negativo

No JavaScript, o sinal do resultado segue o do **dividendo**:

```ts
-1 % 5    // -1 (e não 4!)
```

Isso quebra o índice circular "pra trás":

```ts
atual = (atual - 1) % fila.length;                  // com atual = 0, dá -1: índice inválido
atual = (atual - 1 + fila.length) % fila.length;    // correto: dá 2
```

Pra um módulo sempre positivo: `((a % n) + n) % n`.

> [!warning] Erro comum
> Usar `(i - 1) % tamanho` pra voltar ao item anterior numa lista circular. Quando `i` é 0, o resultado é -1, e `lista[-1]` é `undefined`. Some o tamanho antes de tirar o resto.

## Resumo

- O relógio dá a volta: `%` é a conta de quem dá a volta.
- Usos: par/ímpar, índice circular, baldes de hash, sharding simples, "a cada N vezes", dígitos verificadores.
- O resto de soma e produto pode ser tirado a cada passo, evitando números gigantes.
- No JavaScript, o resto de negativo é negativo: use `((a % n) + n) % n`.
- Sharding por `id % n` remapeia quase tudo quando n muda.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Calcule: `23 % 7`, `100 % 10`, `7 % 10`, `-7 % 3` (no JavaScript).
2. Hoje é quarta-feira (dia 3, com domingo = 0). Que dia da semana será daqui a 100 dias?
3. Escreva a expressão que volta ao item anterior de uma lista circular de tamanho `t`, a partir do índice `i`.
4. Com sharding por `id % 4`, em qual banco ficam os jogadores 10, 17 e 4?
5. Por que o cálculo de hash tira o resto a cada passo, em vez de só no final?

> [!success]- Gabarito
> 1. 2, 0, 7, -1.
> 2. 100 % 7 = 2; (3 + 2) % 7 = 5: sexta-feira.
> 3. `(i - 1 + t) % t`.
> 4. 10 % 4 = 2; 17 % 4 = 1; 4 % 4 = 0.
> 5. Pra o número não crescer além do que cabe com precisão (no JavaScript, acima de 2⁵³ perde precisão); pelas propriedades do módulo, o resultado final é o mesmo.

## Me teste

> [!question]- O que `a % n` devolve?
> O resto da divisão de a por n; para a positivo, um valor entre 0 e n − 1.

> [!question]- Como fazer um índice avançar e voltar ao início numa lista circular?
> `(i + 1) % tamanho`.

> [!question]- Por que `-1 % 5` dá -1 no JavaScript, e como obter 4?
> Porque o sinal do resto segue o do dividendo; `((-1 % 5) + 5) % 5` dá 4.

> [!question]- Como a [[Hash Table]] usa o módulo?
> Transforma o hash da chave, que pode ser qualquer número, numa posição válida do array: `hash % tamanho`.

> [!question]+ São 22h. Que horas serão daqui a 5 horas, num relógio de 24 horas?
> - a) 27h
> - b) 3h
> - c) 5h
> - d) 17h
>
> > [!check]- Resposta
> > **b)** (22 + 5) % 24 = 3.

## Conexões

**Antes:** [[Logaritmos e Exponenciais]], [[Operadores e Expressões]] · **Depois:** [[Combinatória]] · **Relacionados:** [[Hash Table]], [[Criptografia]], [[Replicação, Sharding e CAP]]
