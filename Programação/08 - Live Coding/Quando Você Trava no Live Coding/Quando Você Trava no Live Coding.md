---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Roteiro de Live Coding]]"
proximo: "[[Clean Code]]"
relacionados:
  - "[[Entrevistas Técnicas]]"
  - "[[Ler Mensagens de Erro]]"
  - "[[Como Fazer Boas Perguntas]]"
  - "[[Comunicação]]"
projeto:
  - "[[Treino de Live Coding]]"
tags:
  - programacao/live-coding
nivel: escrito
revisado:
---

# Quando Você Trava no Live Coding

> [!abstract] Por que isso importa
> Travar acontece com todo mundo, inclusive com quem está entrevistando. O que reprova não é o branco, é o **silêncio** que vem depois dele, ou apagar tudo quando o código dá errado. O que você faz travado é avaliado como qualquer outra parte da entrevista, e dá pra ter um plano pronto pra isso.

**Ao final, você consegue:**
- sair de um branco com uma de quatro ações concretas, sem passar de um minuto em silêncio;
- pedir e usar uma dica do entrevistador sem que isso pese contra você;
- achar um bug rodando o código à mão numa tabela (um trace), em vez de apagar e recomeçar.

## Travou sem ideia: quatro saídas

A regra é **nunca mais de um minuto em silêncio**. No nervoso, as ideias não aparecem sozinhas, então tenha as frases decoradas. Cada uma abre um caminho diferente:

- **"Deixa eu resolver um exemplo pequeno à mão e ver o que eu fiz."** Resolver à mão quase sempre revela o algoritmo: os passos que você faz no papel viram o código.
- **"Vou voltar pra força bruta e ver o que ela repete."** É de onde sai a otimização, como no passo 4 do [[Roteiro de Live Coding]].
- **"Posso assumir que o array está ordenado / cabe em memória?"** Às vezes a restrição destrava tudo, e às vezes o entrevistador diz "pode" e o problema fica outro.
- **"Estou pensando em usar X, mas não sei como tratar Y."** Isso mostra onde você está e convida uma dica.

Veja a primeira saída funcionando no problema da maior sequência de dias seguidos com vendas acima da meta:

```ts
// vendas: [3, 8, 9, 2, 7, 8, 9, 10, 1], meta: 5. Resposta: 4 (os dias 7, 8, 9, 10)
// À mão, eu fiz: "conto enquanto passa da meta; quando cai, guardo o maior e zero a contagem".
// Isso já é o algoritmo:
function maiorSequencia(vendas: number[], meta: number): number {
  let atual = 0;
  let maior = 0;
  for (const v of vendas) {
    atual = v > meta ? atual + 1 : 0; // passou da meta: soma; não passou: zera
    maior = Math.max(maior, atual);
  }
  return maior;
}
```

O que o exemplo mostrou: a frase "à mão, eu fiz..." descreveu o algoritmo antes do código. Quando você não sabe como resolver, observe **como você resolve** um caso pequeno.

> [!warning] Erro comum
> Ficar olhando pro enunciado esperando a ideia aparecer. Do lado do entrevistador, isso parece que você desistiu. Mesmo que a frase seja "não estou vendo ainda, vou testar um exemplo", ela mostra que você tem um método.

## Pedir e usar uma dica

Entrevistador dá dica porque quer que você chegue lá: um candidato que avança com uma dica mostra que aprende rápido, e isso é o que o time quer. **Aceitar dica não reprova; ignorar dica, sim.**

Pedir bem é dizer onde você está, como em [[Como Fazer Boas Perguntas]]: "pensei em ordenar, mas aí perco a posição original; tem algum jeito de guardar isso?" é muito melhor que "me dá uma dica?". Quando a dica vier, repita com suas palavras e diga o que ela muda.

```text
Entrevistador: "E se você guardasse os que já viu?"
Você:          "Ah, num Set. Aí em vez de procurar de novo entre os anteriores,
                eu pergunto se já está no Set, que é O(1). Fica O(n) no total.
                Vou seguir por aí."
```

O que o exemplo mostrou: repetir a dica e tirar a consequência ("fica O(n)") transforma a ajuda em mérito seu. O entrevistador vê que você entendeu, não só obedeceu.

> [!warning] Erro comum
> Ouvir a dica e continuar no caminho antigo, por orgulho ou porque não entendeu. Se não entendeu, diga: "não peguei, você está pensando em guardar os valores ou as posições?". Perguntar de volta é normal; ignorar a dica é o que pesa.

## O código deu errado: faça um trace

Quando o resultado não bate, a vontade é apagar e reescrever. Não faça isso: você perde o que estava certo e não descobre o erro. Faça um **trace**, que é rodar o código à mão numa tabela, uma linha por volta do laço, com o valor de cada variável. É o que um debugger faz, só que em voz alta.

Esta busca binária devolve `-1` para `buscar([1, 3, 5, 7], 7)`, mas o 7 está na posição 3:

```ts
function buscar(a: number[], alvo: number): number {
  let esq = 0;
  let dir = a.length - 1;
  while (esq < dir) {
    const meio = Math.floor((esq + dir) / 2);
    if (a[meio] === alvo) return meio;
    if (a[meio] < alvo) esq = meio + 1;
    else dir = meio - 1;
  }
  return -1;
}
```

```text
volta  esq  dir  meio  a[meio]  ação
1      0    3    1     3        3 < 7: esq = 2
2      2    3    2     5        5 < 7: esq = 3
-      3    3    -     -        esq < dir é falso: sai do laço e devolve -1
```

O trace mostra o erro na última linha: com `esq` e `dir` iguais, ainda sobra **uma** posição pra testar, e o `while (esq < dir)` para antes. Fazer isso sem o entrevistador pedir é um dos sinais mais fortes que você pode dar.

> [!warning] Erro comum
> Encher o código de `console.log` sem saber o que procurar. Num editor de entrevista nem sempre dá pra rodar, e mesmo quando dá, o trace é mais rápido: você escolhe o menor caso que falha e acompanha só as variáveis que mudam.

## O tempo está acabando

Com cinco minutos sobrando e a versão otimizada quebrada, o pior é continuar mexendo em silêncio até o fim. Feche bem: diga o que funciona, o que falta e como você terminaria.

```text
"Faltam uns cinco minutos, então vou parar de mexer. A versão com Set está quase:
 falta tratar a lista vazia, que eu faria com um if no começo. Ela é O(n).
 Se não desse certo, a força bruta que eu falei no começo funciona, só que O(n²)."
```

Uma entrega incompleta bem explicada mostra que você sabe onde está, e isso conta mais que uma tentativa desesperada nos últimos minutos.

## Resumo

- **Nunca mais de um minuto em silêncio**: tenha as quatro frases de saída decoradas.
- Travou: exemplo pequeno à mão, volta pra força bruta, pergunte uma restrição, diga onde está.
- Dica é ajuda, não reprovação: repita com suas palavras e diga o que ela muda.
- Código errado: não apague; faça um trace com o menor caso que falha.
- Sem tempo: diga o que funciona, o que falta e como terminaria.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/live-coding/`.

**Desafio (25 min).** A busca binária do tópico "O código deu errado" foi pro code review, e o colega diz que ela falha. Copie a função `buscar` exatamente como está na nota para `praticas/live-coding/busca.ts`. Antes de mudar qualquer coisa, escreva, num comentário, o trace de `buscar([5], 5)`. Depois corrija o bug e teste.

> [!todo] Pronto quando
> - o comentário tem o trace de `buscar([5], 5)` mostrando onde a função erra;
> - depois da correção, `buscar([1, 3, 5, 7], 7)` dá `3`, `buscar([1, 3, 5, 7], 1)` dá `0`, `buscar([5], 5)` dá `0`;
> - `buscar([1, 3, 5, 7], 4)` e `buscar([], 1)` dão `-1`;
> - você mudou uma linha só.

> [!tip]- Dica
> Com `[5]`, `esq` e `dir` começam iguais. Olhe a condição do `while` antes da primeira volta.

> [!success]- Solução
> ```ts
> // busca.ts — rode com: npx tsx busca.ts
> // Trace de buscar([5], 5):
> // volta  esq  dir  ação
> // -      0    0    esq < dir é falso já de cara: nem entra no laço e devolve -1
> // Erro: um intervalo com um elemento só (esq === dir) ainda precisa ser testado.
> function buscar(a: number[], alvo: number): number {
>   let esq = 0;
>   let dir = a.length - 1;
>   while (esq <= dir) {                        // a correção: <= em vez de <
>     const meio = Math.floor((esq + dir) / 2);
>     if (a[meio] === alvo) return meio;
>     if (a[meio] < alvo) esq = meio + 1;
>     else dir = meio - 1;
>   }
>   return -1;
> }
>
> console.log(buscar([1, 3, 5, 7], 7)); // 3
> console.log(buscar([1, 3, 5, 7], 1)); // 0
> console.log(buscar([5], 5));          // 0
> console.log(buscar([1, 3, 5, 7], 4)); // -1
> console.log(buscar([], 1));           // -1
> ```
> Com `<=`, o laço continua enquanto sobrar pelo menos uma posição, e para quando `esq` passa de `dir` (não sobrou nada). O erro mais comum na correção é trocar `dir = meio - 1` por `dir = meio`: com `<=`, isso faz o laço rodar pra sempre quando o alvo não existe.

## Me teste

> [!question]- Quais são as quatro saídas pra quando você trava sem ideia?
> Resolver um exemplo pequeno à mão e observar o que você fez, voltar pra força bruta e ver o que ela repete, perguntar se pode assumir uma restrição (ordenado, cabe em memória), e dizer onde você está ("pensei em X, mas não sei tratar Y").

> [!question]- O que é um trace e por que ele é melhor do que apagar e reescrever?
> É rodar o código à mão numa tabela, uma linha por volta do laço, com o valor de cada variável. Ele mostra a linha exata em que o valor real se separa do esperado, sem perder o que já estava certo, e mostra ao entrevistador que você tem método.

> [!question]- Faltam cinco minutos e a solução otimizada não funciona. O que você diz?
> Que vai parar de mexer, o que já funciona, o que falta e como terminaria, e o custo da versão; se houver uma força bruta correta, lembre que ela resolve, só que mais devagar.

> [!question]+ O entrevistador diz: "e se você guardasse os que já viu?". Qual a melhor resposta?
> - a) Agradecer e continuar no plano que você já tinha, pra mostrar independência
> - b) Ficar em silêncio pensando no que ele quis dizer
> - c) Pedir desculpas por não ter pensado nisso antes
> - d) Repetir a ideia com suas palavras, dizer o que ela muda no custo e seguir por ela
>
> > [!check]- Resposta
> > **d)** Repetir e tirar a consequência ("num `Set`, aí fica O(n)") mostra que você entendeu e aprende rápido. A a) é o que pesa contra: ignorar a dica parece que você não ouviu ou não entendeu.

> [!question]+ Sua busca binária usa `while (esq < dir)`. Para qual entrada ela erra?
> - a) `buscar([5], 5)`, porque o laço nem roda com um elemento só
> - b) `buscar([1, 3, 5, 7], 3)`, porque o 3 está no meio
> - c) `buscar([], 1)`, porque quebra com array vazio
> - d) Nenhuma: `<` e `<=` dão o mesmo resultado
>
> > [!check]- Resposta
> > **a)** Com `[5]`, `esq` e `dir` são 0, `0 < 0` é falso e a função devolve `-1` sem testar o único elemento. A b) funciona porque o 3 é achado na primeira volta, e a c) devolve `-1`, que é o certo.

## Conexões

**Antes:** [[Roteiro de Live Coding]] · **Depois:** [[Clean Code]] · **Relacionados:** [[Entrevistas Técnicas]], [[Ler Mensagens de Erro]], [[Como Fazer Boas Perguntas]], [[Comunicação]] · **Projeto:** [[Treino de Live Coding]]
