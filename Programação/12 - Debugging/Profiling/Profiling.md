---
tipo: nota
importancia: baixa
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Logs]]"
  - "[[Big O]]"
proximo: "[[Exceções e try-catch]]"
relacionados:
  - "[[DevTools]]"
  - "[[Trade-offs Tempo x Espaço]]"
tags:
  - programacao/debugging
nivel: escrito
revisado:
---

# Profiling

> [!abstract] Por que isso importa
> "O sistema está lento" é um ticket comum, e o instinto é otimizar o trecho que **parece** pesado. Quase sempre o tempo está em outro lugar: uma consulta repetida, um laço dentro de laço escondido numa função de nome inocente. Profiling é medir antes de mexer, e evita que você passe um dia otimizando o que não importava.

**Ao final, você consegue:**
- medir quanto tempo um trecho leva, do jeito simples e do jeito certo;
- gerar e ler um perfil de CPU de um programa Node;
- explicar por que "otimizar sem medir" quase sempre desperdiça tempo.

## O cronômetro antes da reforma

Você não reforma a cozinha porque o café demora: primeiro cronometra cada etapa e descobre que o problema é a chaleira, não a pia. Esse é o gancho. Profiling é **cronometrar o programa por partes** e mexer só onde o tempo realmente vai.

O jeito mais simples de medir um trecho é com `performance.now()`:

```ts
const inicio = performance.now();
const resultado = relatorioDeAtrasos(tarefas, hoje);
console.log(`relatório: ${(performance.now() - inicio).toFixed(1)} ms`);
```

Isso responde "quanto demora este trecho", mas não "**onde**, lá dentro, o tempo foi". Pra isso existe o perfil de CPU.

## O perfil de CPU do Node

O Node grava, a cada instante, qual função está executando. No fim, você vê quanto tempo cada função ocupou:

```bash
node --cpu-prof --import tsx src/relatorio.ts
# gera um arquivo CPU.2026xxxx.cpuprofile na pasta atual
```

Abra esse arquivo nas [[DevTools]] do Chrome (aba **Performance**, botão de carregar perfil) ou direto no VS Code. A visualização mais útil é o **flame graph** (gráfico de chamas): cada barra é uma função, e a **largura** é o tempo que ela ocupou. Procure a barra larga mais embaixo que é código seu: ali está o gargalo.

```text
main ████████████████████████████████████████ 100%
 └ relatorioDeAtrasos ██████████████████████  58%
    └ buscarResponsavel ████████████████████  55%   <- o problema está aqui
 └ formatar ███  7%
```

Nesse exemplo, `relatorioDeAtrasos` parecia o culpado, mas o tempo todo vai pra `buscarResponsavel`, que procura numa lista com `find` dentro do laço (O(n²), ver [[Big O]]). Trocar a lista por um `Map` resolve.

> [!warning] Erro comum
> Medir uma vez só, ou medir em modo de desenvolvimento. A primeira execução de uma função é mais lenta (o motor ainda está compilando), e o `tsx` adiciona trabalho. Rode o trecho várias vezes e compare a média; pra números finais, meça o JavaScript compilado.

## Memória também se mede

Programa que fica mais lento com o tempo, ou cai com `JavaScript heap out of memory`, costuma ter um **vazamento**: algo vai sendo guardado e nunca é liberado (um array global que só cresce, um cache sem limite). Nas DevTools, a aba **Memory** tira um "retrato" da memória (*heap snapshot*). Tire dois, um antes e outro depois de repetir a operação suspeita, e compare: o que cresceu e não devia crescer é o vazamento.

## A regra de ouro

Primeiro faça funcionar, depois faça certo, e **só então, se medir e precisar**, faça rápido. Otimização tem custo: código mais esperto é código mais difícil de ler ([[DRY, KISS e YAGNI]]). Ela só se paga no trecho onde o tempo realmente vai, que o perfil mostra.

## Resumo

- Profiling é o cronômetro antes da reforma: meça por partes e mexa só onde o tempo vai.
- `performance.now()` mede um trecho; `node --cpu-prof` mostra onde, lá dentro, o tempo foi.
- No flame graph, a largura da barra é o tempo; procure a barra larga mais baixa que é código seu.
- Meça várias vezes e longe do modo de desenvolvimento; uma medição só engana.
- Vazamento de memória se acha comparando dois heap snapshots.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Um relatório demora 4 segundos. O código tem um laço de 10 mil tarefas e, dentro dele, um `usuarios.find(...)` numa lista de 5 mil usuários. Sem rodar nada, qual o principal suspeito e qual a correção?
2. No flame graph, `main` ocupa 100%, `processar` 80% e, dentro dela, `JSON.parse` 75%. Onde você otimizaria primeiro?
3. Você mediu uma função uma vez: 120 ms. Mediu de novo: 15 ms. Por que a diferença, e qual número usar?
4. Um servidor aguenta bem por um dia e depois começa a ficar lento até cair com `heap out of memory`. Que tipo de problema é, e qual ferramenta usar?
5. Verdadeiro ou falso: "antes de abrir um PR, é bom otimizar todos os laços pra garantir desempenho".

> [!success]- Gabarito
> 1. O `find` dentro do laço: 10 mil × 5 mil comparações, O(n×m). Criar um `Map` de usuários por id antes do laço deixa cada busca O(1).
> 2. No `JSON.parse` (75% do tempo): talvez o mesmo JSON esteja sendo lido várias vezes, ou é grande demais. Mexer em qualquer outra coisa ganharia no máximo 25%.
> 3. A primeira execução inclui a compilação do motor (aquecimento). Use a média de várias execuções depois da primeira.
> 4. Vazamento de memória. Tirar dois heap snapshots (antes e depois de repetir a operação) na aba Memory das DevTools e comparar o que cresceu.
> 5. Falso. Otimizar sem medir deixa o código mais difícil de ler sem ganho garantido; otimize só o trecho que o perfil mostrar.

## Me teste

> [!question]- Qual a diferença entre medir com `performance.now()` e gerar um perfil de CPU?
> `performance.now()` diz quanto um trecho inteiro demorou. O perfil de CPU mostra como esse tempo se divide entre as funções lá dentro, apontando onde está o gargalo.

> [!question]- Como ler um flame graph?
> Cada barra é uma função, e a largura é o tempo que ela ocupou. As barras de baixo são chamadas pelas de cima. O gargalo é a barra larga mais funda que é código seu.

> [!question]- Por que a primeira medição de uma função costuma ser mais lenta?
> Porque o motor do JavaScript ainda está compilando e otimizando o código. As execuções seguintes, já aquecidas, mostram o tempo real.

> [!question]- Como o [[Big O]] ajuda a achar suspeitos antes mesmo de medir?
> Laço dentro de laço sobre listas grandes (O(n²)) é o suspeito clássico: ao ver um `find` ou `includes` dentro de um `for`, já dá pra desconfiar e confirmar com o perfil.

> [!question]+ Qual é a ordem certa?
> - a) Fazer rápido, depois fazer funcionar
> - b) Fazer funcionar, fazer certo e, se medir e precisar, fazer rápido
> - c) Otimizar tudo desde o começo pra não ter que voltar
> - d) Nunca otimizar
>
> > [!check]- Resposta
> > **b)** Código correto e legível primeiro; otimização só onde uma medição mostrar que vale. Otimizar desde o começo (c) gasta tempo em trechos que não importam e deixa o código mais difícil.

## Conexões

**Antes:** [[Logs]], [[Big O]] · **Depois:** [[Exceções e try-catch]] · **Relacionados:** [[DevTools]], [[Trade-offs Tempo x Espaço]]
