---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Aritmética Modular]]"
  - "[[Logaritmos e Exponenciais]]"
proximo: "[[Probabilidade e Estatística]]"
relacionados:
  - "[[Backtracking]]"
  - "[[Big O]]"
  - "[[Hash de Senha (bcrypt e Argon2)]]"
tags:
  - programacao/matematica
nivel: escrito
revisado:
---

# Combinatória

> [!abstract] Por que isso importa
> "Quantas duplas diferentes dá pra formar com 1.000 jogadores?", "quantas senhas de 8 caracteres existem?", "testar todas as ordens possíveis é viável?". Combinatória é a matemática de **contar sem listar**. Pra quem programa, a utilidade principal é estimar, antes de escrever o código, se uma força bruta termina em milissegundos ou depois do fim do universo. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- usar o princípio multiplicativo pra contar possibilidades;
- distinguir quando a ordem importa (arranjo, permutação) e quando não importa (combinação);
- estimar o tamanho de uma busca por força bruta.

## O cardápio do lanche

O gancho: uma lanchonete tem 3 pães, 4 recheios e 2 molhos. Quantos lanches diferentes? Pra cada pão, 4 recheios; pra cada um desses, 2 molhos: **3 × 4 × 2 = 24**. Você não precisou listar os 24. Isso é o **princípio multiplicativo**, a base de toda contagem: escolhas independentes em sequência **se multiplicam**.

## Princípio multiplicativo

```text
senha de 4 dígitos (0–9):         10 × 10 × 10 × 10 = 10⁴ = 10.000
senha de 8 caracteres (62 opções: a-z, A-Z, 0-9):  62⁸ ≈ 2,2 × 10¹⁴
```

Cada posição a mais **multiplica** o total: é por isso que o tamanho da senha pesa mais que a variedade de símbolos. E é por isso que hashes de senha são lentos de propósito: deixam cada tentativa da força bruta cara ([[Hash de Senha (bcrypt e Argon2)]]).

## Quando a ordem importa

**Permutação**: de quantas formas dá pra ordenar n itens? O primeiro lugar tem n opções, o segundo n − 1, e assim por diante:

```text
n! = n × (n − 1) × ... × 2 × 1
3! = 6   (ABC, ACB, BAC, BCA, CAB, CBA)
10! = 3.628.800
20! ≈ 2,4 × 10¹⁸
```

O fatorial cresce **ainda mais rápido** que o exponencial ([[Logaritmos e Exponenciais]]). Testar todas as ordens de 20 itens (o problema do caixeiro-viajante por força bruta) é inviável.

**Arranjo**: escolher k de n **em ordem** (pódio, cargos):

```text
A(n, k) = n! / (n − k)!
pódio (1º, 2º, 3º) entre 10 jogadores: 10 × 9 × 8 = 720
```

## Quando a ordem não importa

**Combinação**: escolher k de n, onde só importa **quem** foi escolhido (a dupla Ana + Sova é a mesma que Sova + Ana):

```text
C(n, k) = n! / (k! × (n − k)!)
duplas entre 1.000 jogadores: C(1000, 2) = 1000 × 999 / 2 = 499.500
times de 5 entre 10 jogadores: C(10, 5) = 252
```

A divisão por k! remove as ordens repetidas: das 720 formas de escolher 3 em ordem entre 10, cada trio aparece 3! = 6 vezes, então C(10, 3) = 720 / 6 = 120.

**Subconjuntos**: quantos grupos de qualquer tamanho dá pra formar com n itens? Cada item entra ou não entra: **2ⁿ** ([[Backtracking]]).

## Pra que serve no código

Antes de escrever uma força bruta, conte:

| Abordagem | Quantidade | n = 20 |
|---|---|---|
| todos os pares | C(n, 2) ≈ n²/2 | 190 |
| todos os subconjuntos | 2ⁿ | ≈ 1 milhão |
| todas as ordens | n! | ≈ 2,4 × 10¹⁸ |

Com um computador fazendo ~10⁸ operações simples por segundo, um milhão é instantâneo e 10¹⁸ leva décadas. Isso orienta a escolha do algoritmo ([[Big O]]).

> [!warning] Erro comum
> Contar pares como n × n quando a ordem não importa e um item não faz par com ele mesmo. Comparar cada jogador com todos os outros pra calcular afinidade dá n × (n − 1) / 2 comparações, não n². Com 1.000 jogadores: 499.500, não 1.000.000. A ordem de grandeza é a mesma, mas a conta certa importa pra estimar tempo e custo.

## Resumo

- Cardápio do lanche: escolhas independentes se multiplicam (princípio multiplicativo).
- Permutação (todas as ordens): n!; cresce mais rápido que o exponencial.
- Arranjo (k de n, ordem importa): n! / (n − k)!.
- Combinação (k de n, ordem não importa): n! / (k! (n − k)!); pares: n(n − 1)/2.
- Subconjuntos: 2ⁿ. Conte antes de escrever uma força bruta.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Um nick tem 3 letras maiúsculas seguidas de 2 dígitos. Quantos nicks possíveis?
2. De quantas formas 4 jogadores podem ficar em fila?
3. Quantas duplas diferentes dá pra formar com 50 jogadores?
4. Um torneio premia 1º, 2º e 3º lugar entre 8 times. Quantos pódios possíveis?
5. Um algoritmo testa todas as ordens de 12 tarefas. Com 10⁸ ordens por segundo, termina em segundos, minutos ou anos?

> [!success]- Gabarito
> 1. 26 × 26 × 26 × 10 × 10 = 1.757.600.
> 2. 4! = 24.
> 3. C(50, 2) = 50 × 49 / 2 = 1.225.
> 4. 8 × 7 × 6 = 336.
> 5. 12! = 479.001.600 ≈ 4,8 × 10⁸; cerca de 5 segundos. (Com 15 tarefas, 15! ≈ 1,3 × 10¹², já seriam umas 3,6 horas.)

## Me teste

> [!question]- O que diz o princípio multiplicativo?
> Que escolhas independentes feitas em sequência se multiplicam: a opções e depois b opções dão a × b possibilidades.

> [!question]- Qual a diferença entre arranjo e combinação?
> No arranjo a ordem importa; na combinação, só quem foi escolhido.

> [!question]- Quantos subconjuntos tem um conjunto de n itens, e por quê?
> 2ⁿ, porque cada item tem duas opções: entrar ou não entrar.

> [!question]- Por que contar as possibilidades ajuda a escolher o algoritmo, como no [[Big O]]?
> Porque mostra o tamanho da força bruta: se a contagem é enorme, é preciso um algoritmo mais esperto.

> [!question]+ Quantos pares de jogadores diferentes existem num grupo de 6?
> - a) 36
> - b) 30
> - c) 15
> - d) 12
>
> > [!check]- Resposta
> > **c)** C(6, 2) = 6 × 5 / 2 = 15. A b) conta cada par duas vezes (A-B e B-A), e a a) ainda inclui pares de alguém com ele mesmo.

## Conexões

**Antes:** [[Aritmética Modular]], [[Logaritmos e Exponenciais]] · **Depois:** [[Probabilidade e Estatística]] · **Relacionados:** [[Backtracking]], [[Big O]], [[Hash de Senha (bcrypt e Argon2)]]
