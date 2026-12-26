---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Probabilidade e Estatística]]"
  - "[[Matrizes]]"
proximo: "[[Comunicação]]"
relacionados:
  - "[[Embeddings e Banco Vetorial]]"
  - "[[LLMs]]"
  - "[[CSS Básico]]"
tags:
  - programacao/matematica
nivel: escrito
revisado:
---

# Álgebra Linear

> [!abstract] Por que isso importa
> Embeddings são vetores; uma rede neural é, no fundo, uma pilha de multiplicações de matrizes; mover, girar e escalar elementos na tela (no CSS, em jogos, em gráficos) é aplicar matrizes a vetores. Você não precisa resolver sistemas de equações à mão, mas entender **vetor**, **produto escalar** e **multiplicação de matriz** tira a mágica da IA e da computação gráfica. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- representar coisas como vetores e calcular tamanho e distância;
- usar o produto escalar e a similaridade de cosseno pra medir o quanto dois vetores "concordam";
- multiplicar uma matriz por um vetor e entender o que isso faz.

## Setas e listas de números

O gancho: um **vetor** é ao mesmo tempo uma **seta** (com direção e tamanho) e uma **lista de números**. "Ande 3 quadras pro leste e 4 pro norte" é o vetor `[3, 4]`: uma seta que aponta pra nordeste, com tamanho 5 (o atalho em linha reta). Um jogador pode virar uma seta também: `[horas de Valorant, horas de LoL, nível de comunicação]`. Jogadores com setas apontando pro mesmo lado têm perfis parecidos. Com 3 números você ainda imagina a seta; com 1.024 (um embedding), não imagina, mas a matemática é a mesma.

## Vetores

```ts
const a = [3, 4];
const b = [1, 2];

const soma = a.map((x, i) => x + b[i]);           // [4, 6]: uma seta depois da outra
const escalado = a.map((x) => x * 2);             // [6, 8]: mesma direção, o dobro do tamanho
const tamanho = Math.hypot(...a);                  // 5: √(3² + 4²), o teorema de Pitágoras
```

**Distância** entre dois pontos: o tamanho da diferença, `Math.hypot(...a.map((x, i) => x - b[i]))`. Vale em qualquer número de dimensões.

**Normalizar**: dividir pelo tamanho, deixando a seta com tamanho 1. Fica só a **direção**.

## Produto escalar e cosseno

O **produto escalar** multiplica posição por posição e soma:

```ts
const produtoEscalar = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
produtoEscalar([3, 4], [1, 2]);   // 3×1 + 4×2 = 11
```

Ele mede o quanto as setas "concordam": positivo se apontam pra lados parecidos, zero se são perpendiculares (nada a ver), negativo se opostas. Dividido pelos tamanhos, vira a **similaridade de cosseno**, de -1 a 1, que ignora o tamanho e compara só a direção. É exatamente a conta usada pra comparar embeddings ([[Embeddings e Banco Vetorial]]): dois textos "parecidos" são duas setas apontando pra perto.

Se os vetores já estão normalizados (tamanho 1), o produto escalar **é** o cosseno, por isso muitos sistemas normalizam os embeddings antes de guardar.

## Matrizes

Uma **matriz** é uma tabela de números ([[Matrizes]]). Multiplicar uma matriz por um vetor **transforma** o vetor: cada linha da matriz faz um produto escalar com ele.

```text
| 2  0 |   | 3 |   | 2×3 + 0×4 |   | 6 |
| 0  2 | × | 4 | = | 0×3 + 2×4 | = | 8 |      ← escala por 2

| 0 -1 |   | 3 |   | -4 |
| 1  0 | × | 4 | = |  3 |                     ← gira 90° no sentido anti-horário
```

Onde isso aparece:
- **Computação gráfica**: `transform: rotate(...) scale(...)` no CSS vira uma matriz (`matrix(a, b, c, d, e, f)`) aplicada a cada ponto do elemento ([[CSS Básico]]). Jogos e 3D fazem o mesmo com milhões de pontos, por isso usam placas de vídeo.
- **Redes neurais**: cada camada multiplica o vetor de entrada por uma matriz de **pesos** e aplica uma função simples; o modelo aprende os números dessas matrizes. Os "bilhões de parâmetros" de um modelo são, na maior parte, entradas dessas matrizes ([[LLMs]]).

Multiplicar matrizes é feito de muitas multiplicações e somas independentes, o tipo de trabalho que uma placa de vídeo faz em paralelo, e é por isso que IA roda em GPU.

> [!warning] Erro comum
> Comparar embeddings pela **distância** ou pelo produto escalar sem normalizar, quando o sistema espera cosseno. Dois textos com o mesmo assunto podem ter vetores de tamanhos diferentes; o produto escalar "bruto" favorece os vetores maiores, não os mais parecidos. Use a métrica que o modelo de embeddings recomenda (normalmente cosseno).

## Resumo

- Vetor é seta e lista de números: soma, escala, tamanho (Pitágoras), distância.
- Normalizar deixa tamanho 1 e preserva só a direção.
- Produto escalar mede concordância; dividido pelos tamanhos é o cosseno, usado em embeddings.
- Matriz × vetor transforma o vetor: escala, rotação; cada linha faz um produto escalar.
- Gráficos e redes neurais são multiplicações de matrizes, por isso rodam em GPU.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Calcule o tamanho de `[6, 8]` e a distância entre `[1, 1]` e `[4, 5]`.
2. Calcule o produto escalar de `[1, 2, 3]` e `[4, 0, -1]`.
3. Os vetores `[2, 0]` e `[0, 5]` são perpendiculares? Como saber pelo produto escalar?
4. Normalize `[3, 4]`.
5. Aplique a matriz `| 1 0 | / | 0 -1 |` (primeira linha 1 0, segunda 0 -1) ao vetor `[2, 3]`. Que transformação ela faz?

> [!success]- Gabarito
> 1. √(36 + 64) = 10; diferença [3, 4], distância 5.
> 2. 1×4 + 2×0 + 3×(−1) = 4 − 3 = 1.
> 3. Sim: o produto escalar é 2×0 + 0×5 = 0.
> 4. Tamanho 5, então `[0.6, 0.8]`.
> 5. `[1×2 + 0×3, 0×2 + (−1)×3] = [2, −3]`: espelha em relação ao eixo horizontal (inverte o y).

## Me teste

> [!question]- O que o produto escalar diz sobre dois vetores?
> O quanto eles apontam pra direções parecidas: positivo se concordam, zero se perpendiculares, negativo se opostos.

> [!question]- Qual a diferença entre produto escalar e similaridade de cosseno?
> O cosseno é o produto escalar dividido pelos tamanhos dos vetores, comparando só a direção e ignorando o tamanho.

> [!question]- O que acontece quando multiplicamos uma matriz por um vetor?
> O vetor é transformado (escalado, girado, espelhado...): cada linha da matriz faz um produto escalar com ele.

> [!question]- Como a álgebra linear explica os [[Embeddings e Banco Vetorial]]?
> Cada texto vira um vetor, e textos parecidos são vetores com direção parecida, medida pela similaridade de cosseno.

> [!question]+ Por que modelos de IA rodam em placas de vídeo?
> - a) Porque precisam mostrar imagens
> - b) Porque fazem enormes quantidades de multiplicações de matrizes, que a GPU executa em paralelo
> - c) Porque a CPU não sabe fazer contas
> - d) Por causa da memória de vídeo para jogos
>
> > [!check]- Resposta
> > **b)** Multiplicar matrizes é feito de muitas operações independentes, exatamente o que a GPU paraleliza.

## Conexões

**Antes:** [[Probabilidade e Estatística]], [[Matrizes]] · **Depois:** [[Comunicação]] · **Relacionados:** [[Embeddings e Banco Vetorial]], [[LLMs]], [[CSS Básico]]
