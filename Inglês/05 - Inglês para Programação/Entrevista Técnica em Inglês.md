---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Inglês em Reuniões e Daily]]"
  - "[[Entrevistas Técnicas]]"
relacionados:
  - "[[Roteiro de Live Coding]]"
  - "[[Condicionais]]"
  - "[[Se Apresentar]]"
tags:
  - ingles/programacao
nivel: escrito
revisado:
---

# Entrevista Técnica em Inglês

> [!abstract] Por que isso importa
> Vagas internacionais (e muitas nacionais) fazem pelo menos uma etapa em inglês, e o live coding é a mais difícil: você precisa resolver um problema **e** explicar o raciocínio em voz alta, ao mesmo tempo, numa língua que não é a sua. O que avaliam não é o sotaque, é se dá pra acompanhar o seu raciocínio. Com um roteiro de frases pra cada etapa e muito treino em voz alta, isso fica muito mais leve.

**Ao final, você consegue:**
- narrar cada etapa de um live coding em inglês (entender, planejar, codar, testar);
- falar de complexidade, trade-offs e alternativas com as estruturas certas;
- lidar com travamentos e perguntas que você não entendeu, sem perder a calma.

## O narrador de jogo

O gancho: um **narrador de futebol** não para de falar: conta quem está com a bola, o que pode acontecer, o que acabou de acontecer. Quem está ouvindo no rádio, sem ver o jogo, acompanha tudo. No live coding, o entrevistador vê o seu código, mas **não vê a sua cabeça**: você é o narrador do próprio raciocínio. Silêncio longo é rádio mudo; o ouvinte não sabe se o jogo parou.

## As frases de cada etapa

Siga o [[Roteiro de Live Coding]], narrando cada passo:

**1. Entender o problema**
- *Let me make sure I understand the problem. We need to...*
- *Can I assume the input is always sorted? / Can the array be empty?*
- *What should I return if there's no match?*
- *Let me walk through an example: if the input is [3, 1, 2], the output should be...*

**2. Planejar**
- *My first idea is a brute-force approach: ... That would be O(n²).*
- *I think we can do better with a hash map, because lookups are O(1).*
- *Let me outline the steps before I start coding.*

**3. Codar (narrando)**
- *I'm going to create a map to store the values I've already seen.*
- *Here I'm iterating over the array...*
- *This check handles the case where...*
- *I'll write a helper function for this part.*

**4. Testar**
- *Let me test it with the example. i equals 0, the value is 3...*
- *Let me check an edge case: an empty array.*
- *I think there's a bug here: this should be less than or equal.*

**5. Analisar**
- *The time complexity is O(n), because we go through the array once.*
- *The space complexity is O(n) for the map.*
- *If memory were a concern, we could sort the array first, but that would be O(n log n).*

Repare no último exemplo: o second conditional é perfeito pra falar de alternativas e trade-offs ([[Condicionais]]).

## Falando de complexidade

- *O(n)*: lê-se "O of n" (ou "big O of n").
- *O(n²)*: "O of n squared". *O(log n)*: "O of log n". *O(n log n)*: "O of n log n". *O(1)*: "constant time".
- *It runs in linear time.* · *This is quadratic.* · *It's a trade-off between time and memory.*

## Quando travar ou não entender

- **Não entendeu a pergunta**: *Sorry, could you rephrase the question?* · *Do you mean...?*
- **Precisa pensar**: *Let me think about this for a moment.* (e pense em voz alta, se possível)
- **Travou**: *I'm stuck on this part. Let me try a smaller example.* · *Could I get a hint?* (pedir dica é aceito, e melhor que ficar parado) ([[Quando Você Trava no Live Coding]])
- **Não sabe a palavra**: descreva. *The data structure where the first element in is the first out* (fila).
- **Errou**: *Oh, I see the problem, let me fix it.* Corrigir com calma conta pontos.

## As perguntas fora do código

Também em inglês: *Tell me about yourself* ([[Se Apresentar]]), perguntas sobre projetos e comportamentais (método STAR, em [[Entrevistas Técnicas]]). Prepare e **ensaie em voz alta** as respostas, em inglês, até saírem sem ler. Frases úteis:
- *In my last project, I was responsible for...*
- *The biggest challenge was... I solved it by...*
- *If I did it again, I would...*
- *That's a good question. I haven't worked with that yet, but I've used something similar...*

> [!warning] Erro comum
> Ficar em silêncio por dois, três minutos pensando, e depois escrever o código todo de uma vez. Em inglês isso é ainda mais tentador, porque falar e pensar ao mesmo tempo cansa. Mas o entrevistador precisa ouvir o raciocínio. Se precisa de silêncio, avise (*Let me think for a minute*) e depois resuma o que pensou.

## Resumo

- Você é o narrador do jogo: o entrevistador não vê a sua cabeça.
- Frases prontas pra entender, planejar, codar, testar e analisar.
- Complexidade: *O of n*, *linear time*, *quadratic*, *it's a trade-off*; alternativas com *If..., we could...*.
- Travou ou não entendeu: *Could you rephrase?*, *Let me try a smaller example*, *Could I get a hint?*.
- Ensaiar em voz alta, em inglês, até sair sem ler.

## Pratique

### Exercícios

**1. Escreva como se lê:** O(n) · O(n²) · O(log n) · O(1)

> [!success]- Gabarito
> "O of n" (linear time) · "O of n squared" (quadratic) · "O of log n" (logarithmic) · "O of one" (constant time)

**2. Que frase usar?** (a) você quer saber se o array pode ter números negativos; (b) você quer propor uma solução melhor que a força bruta; (c) você não entendeu a pergunta do entrevistador; (d) você está há 2 minutos sem ideia.

> [!success]- Gabarito
> (a) *Can I assume all the numbers are positive, or can there be negatives?* · (b) *I think we can do better with a hash map, because...* · (c) *Sorry, could you rephrase the question?* · (d) *I'm stuck on this part. Could I get a hint?* (ou *Let me try a smaller example.*)

**3. Explique a complexidade em inglês:** uma função que percorre um array uma vez e guarda os itens num Set.

> [!success]- Gabarito
> *The time complexity is O(n), because we go through the array once, and each Set operation is O(1). The space complexity is also O(n), because in the worst case we store every element in the Set.*

### Desafio

**Desafio (40 min).** Resolva em voz alta, em inglês, gravando, um problema clássico (por exemplo, *two sum*: dado um array e um alvo, achar dois números que somam o alvo). Narre as cinco etapas: entender (com pelo menos uma pergunta), planejar (força bruta e a melhor), codar narrando, testar com um exemplo e um caso de borda, e analisar a complexidade. Assista depois.

> [!todo] Pronto quando
> - a gravação tem as cinco etapas, todas narradas em inglês;
> - você fez pelo menos uma pergunta de esclarecimento e testou um caso de borda;
> - a complexidade de tempo e espaço foi dita corretamente;
> - na revisão, você anotou os momentos de silêncio longo e as frases que faltaram.

> [!tip]- Dica
> Antes de gravar, leia as frases de cada etapa em voz alta duas vezes. Durante, mantenha a lista ao lado. O objetivo nas primeiras vezes é fluência no roteiro, não velocidade.

> [!success]- Solução
> Um trecho da narração:
> *Let me make sure I understand: I get an array of numbers and a target, and I need to return the indexes of two numbers that add up to the target. Can I assume there's exactly one solution? ... My first idea is to check every pair, which is O(n squared). But I can do better: as I go through the array, I'll store each number in a map, and for each new number I'll check if target minus that number is already in the map. That's O(n) time and O(n) space. Let me test it: with [2, 7, 11] and target 9, at index 1 the value is 7, 9 minus 7 is 2, and 2 is in the map, so I return [0, 1].*
>
> O erro mais comum é narrar só o que digita (*now I write for...*) em vez do **porquê** (*I'm using a map because I need fast lookups*).

## Me teste

> [!question]- Por que narrar o raciocínio no live coding?
> Porque o entrevistador avalia como você pensa, e não consegue ver isso só pelo código.

> [!question]- Como se lê O(n log n) em inglês?
> "O of n log n".

> [!question]- O que dizer quando você trava?
> Avisar e agir: *I'm stuck on this part, let me try a smaller example*, ou pedir uma dica: *Could I get a hint?*

> [!question]- Como as [[Condicionais]] ajudam a falar de trade-offs?
> O second conditional apresenta alternativas hipotéticas: *If memory were a concern, we could sort the array first.*

> [!question]+ Qual a melhor forma de começar um problema de live coding em inglês?
> - a) Começar a digitar imediatamente
> - b) *Let me make sure I understand the problem...* e fazer perguntas sobre a entrada e os casos de borda
> - c) Ficar em silêncio pensando por cinco minutos
> - d) Dizer que já conhece o problema
>
> > [!check]- Resposta
> > **b)** Confirmar o entendimento e esclarecer as bordas é o primeiro passo do roteiro e mostra método.

> [!question]+ Você não entendeu a pergunta do entrevistador. Qual a melhor resposta?
> - a) Responder qualquer coisa
> - b) *Sorry, could you rephrase the question?*
> - c) *What?*
> - d) Ficar em silêncio até ele repetir
>
> > [!check]- Resposta
> > **b)** Educado, natural e resolve o problema. *What?* (c) soa brusco.

## Consulta rápida

| Etapa | Frase |
|---|---|
| entender | *Let me make sure I understand... · Can I assume...?* |
| planejar | *My first idea is... · I think we can do better with...* |
| codar | *I'm going to... · This handles the case where...* |
| testar | *Let me test it with... · Let me check an edge case.* |
| analisar | *The time complexity is O(n) because...* |
| travar | *I'm stuck on this part. · Could I get a hint?* |

## Conexões

**Antes:** [[Inglês em Reuniões e Daily]], [[Entrevistas Técnicas]] · **Relacionados:** [[Roteiro de Live Coding]], [[Condicionais]], [[Se Apresentar]]
