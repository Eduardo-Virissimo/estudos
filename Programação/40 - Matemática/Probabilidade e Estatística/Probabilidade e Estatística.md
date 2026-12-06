---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Combinatória]]"
  - "[[Observabilidade]]"
proximo: "[[Álgebra Linear]]"
relacionados:
  - "[[Evals]]"
  - "[[Profiling]]"
  - "[[GROUP BY e HAVING]]"
tags:
  - programacao/matematica
nivel: escrito
revisado:
---

# Probabilidade e Estatística

> [!abstract] Por que isso importa
> "O tempo médio de resposta é 120 ms" parece ótimo, até você descobrir que 5% das requisições levam 4 segundos e que esses 5% são justamente os usuários com mais dados. Ler métricas, comparar duas versões de um sistema, decidir se uma melhora foi real ou sorte: tudo isso é estatística básica. E probabilidade explica coisas como colisões de ids e testes que falham "às vezes". *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- escolher entre média, mediana e percentis pra descrever dados;
- explicar o que significa um p95 ou p99 de latência;
- calcular probabilidades simples e desconfiar de diferenças pequenas com poucos dados.

## A média do salário

O gancho: numa sala com nove pessoas ganhando R$ 3 mil e uma ganhando R$ 1 milhão, a **média** salarial é R$ 102.700. Ninguém na sala ganha nada parecido. A **mediana** (o valor do meio, com metade acima e metade abaixo) é R$ 3 mil, e descreve muito melhor a sala. Tempos de resposta são iguais: alguns poucos valores enormes puxam a média pra cima e escondem o que a maioria vive, e o que os azarados vivem.

## Média, mediana e percentis

```ts
const tempos = [80, 90, 95, 100, 110, 120, 130, 150, 900, 4000];   // ms, ordenados

const media = tempos.reduce((s, t) => s + t, 0) / tempos.length;   // 577,5: não descreve ninguém
const mediana = (tempos[4] + tempos[5]) / 2;                       // 115: o típico
```

**Percentil** p: o valor abaixo do qual ficam p% das medições.
- **p50** = mediana: a experiência típica.
- **p95**: 95% das requisições são mais rápidas que isso; 1 em 20 é mais lenta.
- **p99**: 1 em 100 é mais lenta.

Por que os percentis altos importam: um usuário que abre uma tela faz dezenas de requisições, então ele **encontra** o p99 com frequência. E os mais lentos costumam ser os clientes mais ativos (com mais dados). Por isso métricas de latência e metas de serviço são definidas em percentis ("p95 abaixo de 300 ms"), não em média ([[Observabilidade]]).

Outras medidas úteis:
- **mínimo e máximo**: o máximo isolado costuma ser ruído; olhe com cuidado.
- **desvio padrão**: o quanto os valores se espalham em torno da média; alto significa resultados imprevisíveis.

No SQL do Postgres: `percentile_cont(0.95) WITHIN GROUP (ORDER BY duracao_ms)` ([[GROUP BY e HAVING]]).

## Probabilidade básica

Probabilidade = casos favoráveis / casos possíveis, de 0 (impossível) a 1 (certo).

- **Eventos independentes acontecerem juntos**: multiplica. Um serviço com 99% de disponibilidade que depende de outros 3 com 99% cada: 0,99⁴ ≈ 96%. Cada dependência a mais **reduz** a disponibilidade do todo.
- **Pelo menos uma vez**: 1 − (probabilidade de nunca). Um teste que falha aleatoriamente em 2% das execuções, rodado 50 vezes por dia no CI: 1 − 0,98⁵⁰ ≈ 64% de chance de falhar pelo menos uma vez por dia.
- **Paradoxo do aniversário**: com só 23 pessoas, a chance de duas fazerem aniversário no mesmo dia passa de 50%. Colisões acontecem muito antes do que a intuição diz; por isso ids aleatórios precisam de muitos bits (um UUID tem 122 aleatórios).

## Sorte ou melhora de verdade?

Com poucos dados, diferenças pequenas são frequentemente **ruído**. A versão nova do prompt acertou 17 de 20 e a antiga 16 de 20? Isso pode ser variação aleatória ([[Evals]]). Antes de concluir:
- aumente a amostra (mais casos, mais execuções);
- repita a medição e veja se a diferença se mantém;
- compare a diferença com a variação normal entre execuções iguais.

O mesmo vale pra testes A/B e pra medir performance: rode várias vezes, descarte o aquecimento, compare distribuições ([[Profiling]]).

> [!warning] Erro comum
> Comemorar que "a média de resposta caiu de 200 pra 150 ms" sem olhar o p95 e o p99. Uma mudança pode melhorar o caso comum e piorar os lentos (por exemplo, um cache que acelera as consultas frequentes e deixa as raras mais lentas). Olhe sempre a mediana e os percentis altos juntos.

## Resumo

- A média do salário engana: valores extremos puxam a média; a mediana mostra o típico.
- Percentis: p50 é o típico, p95 e p99 mostram os lentos que muitos usuários encontram.
- Metas de latência em percentis; o desvio padrão mede o espalhamento.
- Independentes juntos: multiplica; "pelo menos uma vez" é 1 − (nunca); colisões vêm cedo.
- Com poucos dados, diferenças pequenas podem ser ruído: aumente a amostra e repita.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Tempos (ms): 50, 60, 60, 70, 80, 90, 100, 1200. Calcule a média e a mediana. Qual descreve melhor a experiência típica?
2. O p99 de uma rota é 2 s. Uma tela faz 30 chamadas a essa rota. A chance de pelo menos uma levar mais de 2 s é alta ou baixa? Calcule aproximadamente.
3. O Duos depende do banco (99,9%), do Redis (99,9%) e do provedor de e-mail (99%). Qual a disponibilidade combinada, se todos forem necessários?
4. Um teste instável falha em 1% das execuções. Rodando 200 vezes por semana, qual a chance de falhar pelo menos uma vez?
5. Por que olhar só o máximo de tempo de resposta pode enganar?

> [!success]- Gabarito
> 1. Média = 1.710 / 8 ≈ 214 ms; mediana = (70 + 80) / 2 = 75 ms. A mediana descreve melhor; um único valor de 1.200 ms puxa a média.
> 2. 1 − 0,99³⁰ ≈ 1 − 0,74 = 26%: alta. Uma em cada quatro telas encontra o p99.
> 3. 0,999 × 0,999 × 0,99 ≈ 0,988: cerca de 98,8%.
> 4. 1 − 0,99²⁰⁰ ≈ 1 − 0,134 ≈ 87%.
> 5. Porque um único valor extremo (uma pausa do garbage collector, um pico de rede) pode não representar nada recorrente; percentis mostram o comportamento de uma fração dos casos.

## Me teste

> [!question]- Quando a mediana é melhor que a média?
> Quando há valores extremos, que puxam a média e a fazem não representar o caso típico.

> [!question]- O que significa um p95 de 300 ms?
> Que 95% das medições foram mais rápidas que 300 ms e 5% foram mais lentas.

> [!question]- Como calcular a chance de algo acontecer pelo menos uma vez em várias tentativas?
> 1 menos a probabilidade de nunca acontecer: 1 − (1 − p)ⁿ.

> [!question]- Como essas ideias se aplicam aos [[Evals]]?
> Com poucos casos, uma diferença pequena de acerto entre versões pode ser ruído; é preciso amostra maior e repetição antes de concluir.

> [!question]+ Uma mudança baixou a média de latência de 200 pra 150 ms, mas o p99 subiu de 800 ms pra 2 s. O que concluir?
> - a) Melhorou, a média caiu
> - b) O caso típico melhorou, mas os mais lentos pioraram muito; é preciso investigar antes de comemorar
> - c) Nada mudou
> - d) O p99 não importa
>
> > [!check]- Resposta
> > **b)** Média e percentis contam histórias diferentes; uma parte dos usuários ficou bem pior.

## Conexões

**Antes:** [[Combinatória]], [[Observabilidade]] · **Depois:** [[Álgebra Linear]] · **Relacionados:** [[Evals]], [[Profiling]], [[GROUP BY e HAVING]]
