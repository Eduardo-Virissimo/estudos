---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Lógica Booleana e Conjuntos]]"
  - "[[Busca Binária]]"
proximo: "[[Aritmética Modular]]"
relacionados:
  - "[[Big O]]"
  - "[[Retry, Timeout e Fallback]]"
  - "[[Árvores Balanceadas (AVL e Rubro-Negra)]]"
tags:
  - programacao/matematica
nivel: escrito
revisado:
---

# Logaritmos e Exponenciais

> [!abstract] Por que isso importa
> Quando alguém diz que a busca binária é O(log n), que uma árvore balanceada tem altura log n, ou que um algoritmo O(2ⁿ) "explode", está falando de logaritmos e exponenciais. São as duas curvas mais importantes da computação: uma cresce **devagar demais** pra você se preocupar, a outra cresce **rápido demais** pra você sobreviver. Entendê-las de verdade é o que faz o [[Big O]] deixar de ser decoreba.

**Ao final, você consegue:**
- calcular potências de 2 e logaritmos na base 2 de cabeça, aproximadamente;
- explicar por que dividir ao meio repetidamente leva log n passos;
- reconhecer crescimento exponencial em código e em sistemas (como o *backoff*).

## Dobrar o papel

O gancho: pegue uma folha de papel e dobre ao meio. E de novo. Cada dobra **dobra** a espessura. Com 10 dobras, são 1.024 camadas; com 42 dobras (se fosse possível), a pilha chegaria à Lua. Isso é a **exponencial**: dobrar a cada passo. O **logaritmo** é a pergunta inversa: "quantas dobras eu preciso pra chegar a 1.024 camadas?". Resposta: 10. E se você tem uma pilha de 1.024 páginas e corta ao meio a cada passo, em 10 cortes sobra uma página: é a busca binária ([[Busca Binária]]).

## Exponenciais: dobrar a cada passo

2ⁿ é 2 multiplicado por ele mesmo n vezes. Vale ter na cabeça:

| n | 2ⁿ | referência |
|---|---|---|
| 8 | 256 | valores de um byte |
| 10 | 1.024 | ≈ mil (1 KiB) |
| 16 | 65.536 | portas TCP |
| 20 | ≈ 1 milhão | |
| 30 | ≈ 1 bilhão | |
| 32 | ≈ 4,3 bilhões | endereços IPv4, inteiros de 32 bits |
| 64 | ≈ 1,8 × 10¹⁹ | inteiros de 64 bits |

O atalho: **2¹⁰ ≈ 1.000**. Então 2²⁰ ≈ mil × mil = um milhão, 2³⁰ ≈ um bilhão.

Onde aparece:
- **Algoritmos O(2ⁿ)**: testar todos os subconjuntos de n itens. Com n = 20, um milhão; com n = 50, mais de um quatrilhão. Viável só pra n pequeno ([[Backtracking]]).
- **Senhas e chaves**: cada bit a mais dobra as tentativas de força bruta.
- **Backoff exponencial**: esperar 1s, 2s, 4s, 8s entre tentativas ([[Retry, Timeout e Fallback]]).

## Logaritmos: quantas vezes dá pra dividir

log₂ n é "a quantas vezes preciso elevar 2 pra dar n" ou, de outro jeito, **quantas vezes dá pra dividir n ao meio até chegar a 1**.

```text
log₂ 8 = 3          (8 → 4 → 2 → 1: três divisões)
log₂ 1.024 = 10
log₂ 1.000.000 ≈ 20
log₂ 1.000.000.000 ≈ 30
```

Isso é o que torna O(log n) tão bom: multiplicar os dados por mil acrescenta só **10 passos**. Uma busca binária em 1 bilhão de itens ordenados leva cerca de 30 comparações.

```ts
// quantas vezes o laço roda? log₂ n vezes
let passos = 0;
for (let tamanho = n; tamanho > 1; tamanho = Math.floor(tamanho / 2)) passos++;
```

Sempre que um algoritmo **descarta metade** (ou qualquer fração fixa) a cada passo, aparece um log: busca binária, árvores balanceadas ([[Árvores Balanceadas (AVL e Rubro-Negra)]]), heaps. E o famoso O(n log n) do [[Merge Sort]] vem de log n níveis de divisão, cada um fazendo n de trabalho.

Em Big O, a base do logaritmo não importa (log₂ e log₁₀ diferem só por uma constante), por isso se escreve só "log n".

## As regras que você usa

| Regra | Exemplo |
|---|---|
| aᵐ × aⁿ = aᵐ⁺ⁿ | 2¹⁰ × 2¹⁰ = 2²⁰ |
| (aᵐ)ⁿ = aᵐⁿ | (2¹⁰)³ = 2³⁰ |
| log(x × y) = log x + log y | log₂(1.024 × 8) = 10 + 3 = 13 |
| log(aⁿ) = n × log a | log₂(2³⁰) = 30 |

No JavaScript: `2 ** 10`, `Math.log2(1024)`, `Math.log10(1000)`, e `Math.log` é o logaritmo natural (base *e*).

> [!warning] Erro comum
> Achar que O(log n) e O(n) são "parecidos" porque os dois crescem. Com n = 1 bilhão, log n ≈ 30 e n = 1.000.000.000. É a diferença entre 30 operações e 1 bilhão de operações. E o contrário vale pras exponenciais: O(2ⁿ) com n = 40 já passa de um trilhão.

## Resumo

- Exponencial é dobrar o papel: 2ⁿ cresce absurdamente rápido; 2¹⁰ ≈ mil é o atalho.
- Logaritmo é a pergunta inversa: quantas vezes dá pra dividir ao meio até chegar a 1.
- log₂ de um milhão ≈ 20, de um bilhão ≈ 30: multiplicar os dados por mil soma só 10 passos.
- Descartar metade a cada passo gera log n; testar todos os subconjuntos gera 2ⁿ.
- Em Big O a base do log não importa.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Sem calculadora: quanto é 2¹⁶? E aproximadamente 2⁴⁰?
2. Quantas comparações, no máximo, uma busca binária faz numa lista ordenada de 1 milhão de jogadores?
3. Quantas vezes roda o laço `for (let i = 1; i < n; i *= 2)` com n = 1.024?
4. Um algoritmo testa todos os subconjuntos de n jogadores pra formar times. Com n = 10, quantos subconjuntos? E com n = 30?
5. Um retry com backoff exponencial começa em 1s e dobra a cada tentativa. Quanto espera antes da 6ª tentativa? E o total até ela?

> [!success]- Gabarito
> 1. 65.536; 2⁴⁰ = (2¹⁰)⁴ ≈ mil⁴ = 1 trilhão.
> 2. Cerca de 20 (log₂ de 1 milhão ≈ 20).
> 3. 10 vezes (i = 1, 2, 4, ..., 512).
> 4. 2¹⁰ = 1.024; 2³⁰ ≈ 1 bilhão.
> 5. As esperas são 1, 2, 4, 8 e 16s antes das tentativas 2 a 6; antes da 6ª espera 16s, e o total é 1 + 2 + 4 + 8 + 16 = 31s.

## Me teste

> [!question]- O que significa log₂ n, de forma intuitiva?
> Quantas vezes dá pra dividir n ao meio até chegar a 1 (ou a que potência elevar 2 pra obter n).

> [!question]- Por que algoritmos que descartam metade a cada passo são O(log n)?
> Porque o número de passos é o número de vezes que dá pra dividir a entrada ao meio, que é log n.

> [!question]- Qual o atalho pra estimar potências de 2 grandes?
> 2¹⁰ ≈ 1.000; então 2²⁰ ≈ um milhão e 2³⁰ ≈ um bilhão.

> [!question]- Por que a [[Busca Binária]] em um bilhão de itens precisa só de umas 30 comparações?
> Porque cada comparação descarta metade, e log₂ de um bilhão ≈ 30.

> [!question]+ Um algoritmo é O(2ⁿ). Quando n aumenta em 1, o tempo:
> - a) aumenta 1 unidade
> - b) dobra
> - c) fica igual
> - d) aumenta 10%
>
> > [!check]- Resposta
> > **b)** Cada unidade a mais em n multiplica 2ⁿ por 2. Por isso o crescimento exponencial fica inviável tão rápido.

## Conexões

**Antes:** [[Lógica Booleana e Conjuntos]], [[Busca Binária]] · **Depois:** [[Aritmética Modular]] · **Relacionados:** [[Big O]], [[Retry, Timeout e Fallback]], [[Árvores Balanceadas (AVL e Rubro-Negra)]]
