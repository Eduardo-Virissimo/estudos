---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Big O]]"
proximo: "[[Roteiro de Live Coding]]"
relacionados:
  - "[[Entrevistas Técnicas]]"
  - "[[Comunicação]]"
projeto:
  - "[[Treino de Live Coding]]"
tags:
  - programacao/live-coding
nivel: escrito
revisado:
---

# Como Funciona um Live Coding

> [!abstract] Por que isso importa
> A recrutadora manda o link da chamada: "45 minutos, você compartilha a tela e resolve um problema com a gente". Quem sabe programar e reprova costuma reprovar aqui, não por falta de conteúdo, mas por ficar em silêncio, codar antes de entender e não testar. Saber **o que está sendo avaliado** muda o que você faz nesses 45 minutos.

**Ao final, você consegue:**
- dizer o que o entrevistador avalia além de "acertou ou não", e agir pra mostrar cada coisa;
- reconhecer os formatos de live coding (algoritmo, tarefa prática, código existente, revisão) e o que muda em cada um;
- narrar o que você está pensando enquanto resolve, falando da intenção e não da sintaxe.

## O que o entrevistador está avaliando

Acertar a resposta conta, mas é só uma parte. A pessoa do outro lado está imaginando você no time: **como você pensa**, se faz as perguntas certas, se o código é legível e se você percebe os próprios erros. Uma solução boa entregue em silêncio vale menos que uma solução quase completa bem explicada.

Compare dois candidatos, no mesmo problema, aos 5 minutos. O problema: um sistema de pagamentos cobrou alguns pedidos duas vezes; dada a lista de IDs na ordem das cobranças, devolva o primeiro repetido.

> **Candidato A:** (digita em silêncio há 4 minutos, apaga, digita de novo)
>
> **Candidato B:** "Deixa eu confirmar se entendi: recebo os IDs na ordem em que chegaram e devolvo o primeiro que se repete. Se não tiver repetido, devolvo `null`, pode ser? O jeito óbvio é comparar cada um com todos os anteriores, O(n²). Dá pra melhorar guardando os que já vi num `Set`. Vou começar por essa."

O B ainda não escreveu uma linha e já mostrou quatro coisas: entende o problema, conhece uma solução, sabe o custo ([[Big O]]) e tem um plano. Se ele travar depois, o entrevistador sabe **onde** ajudar.

Na prática, a avaliação costuma olhar quatro eixos:

| Eixo | O que mostra que você tem |
|---|---|
| Entendimento | repetir o problema com suas palavras e perguntar o que o enunciado não diz |
| Resolução | sair de uma solução simples e melhorar, sabendo o custo de cada uma |
| Código | nomes claros, funções pequenas, casos de borda tratados |
| Verificação | testar o próprio código antes de dizer que terminou |

> [!warning] Erro comum
> Achar que falar atrapalha e deixar pra explicar no fim. O entrevistador não lê pensamento: dez minutos de silêncio parecem dez minutos perdidos, mesmo que você estivesse raciocinando bem. Fale o que está pensando, inclusive a dúvida ("estou em dúvida se isso trata lista vazia").

## Os formatos que você vai encontrar

"Live coding" não é sempre um problema de LeetCode. O formato varia de empresa pra empresa, e saber qual vai ser muda a preparação. Se a recrutadora não disser, **pergunte**: "o técnico vai ser algoritmo, uma tarefa prática ou revisão de código?" É uma pergunta normal e mostra organização.

| Formato | Como é | O que muda |
|---|---|---|
| Algoritmo | um problema curto, tipo "ache o primeiro repetido" | o roteiro e os padrões pesam mais |
| Tarefa prática | criar um endpoint, um componente, uma função de negócio | organização do código, nomes e testes pesam mais |
| Código existente | corrigir um bug ou adicionar algo num projeto que você não conhece | ler antes de mexer, rodar, achar o lugar certo |
| Revisão de código | ler um PR e comentar | apontar bugs e riscos com educação, sugerir em vez de mandar |

O que o exemplo mostrou: nos quatro formatos, o que se avalia é o mesmo do tópico anterior. Você entende antes de agir, explica o que faz e confere o resultado. Por isso o [[Roteiro de Live Coding]] serve pra todos eles.

> [!info]- Aprofundamento: e quando a empresa deixa usar IA?
> Pergunte no começo se pode usar IA, buscar documentação ou rodar o código. Se pode, o teste muda de lugar: passa a ser se você **lê, entende e corrige** o que a ferramenta gerou. Explicar linha por linha um código que você não escreveu exige o mesmo roteiro, então treinar sem IA continua valendo.

## Falar enquanto pensa se treina

Ninguém nasce narrando o próprio raciocínio. No começo, falar e pensar ao mesmo tempo trava as duas coisas, e é por isso que dá pra treinar: depois de umas dez sessões, fica natural.

O segredo é narrar a **intenção**, não a sintaxe. Três tipos de frase cobrem quase tudo: o que você vai fazer, por que, e o que te preocupa.

```ts
function primeiroRepetido(ids: number[]): number | null {
  // "Vou guardar os IDs que já vi num Set, porque ele responde 'já tem?' em O(1)."
  const vistos = new Set<number>();
  // "Agora percorro a lista uma vez só."
  for (const id of ids) {
    // "Se já vi esse ID, ele é o primeiro a se repetir: retorno na hora."
    if (vistos.has(id)) return id;
    vistos.add(id);
  }
  // "Me preocupa a lista vazia: nesse caso o laço nem roda e cai aqui, no null. Ok."
  return null;
}
```

Os comentários são o que você **falaria**, não o que escreveria no código. Repare que nenhuma frase diz "agora abro um `for`": isso o entrevistador já está vendo na tela.

> [!warning] Erro comum
> Narrar a sintaxe: "agora eu escrevo `const`, abro chave, `for`...". Isso ocupa o silêncio mas não mostra raciocínio, e cansa quem ouve. Se você não sabe o que dizer, diga o **porquê** da próxima linha.

## Resumo

- Live coding avalia **como você pensa**: entendimento, resolução, código e verificação, não só a resposta.
- Fale o tempo todo; dez minutos de silêncio parecem dez minutos perdidos.
- Pergunte o formato antes (algoritmo, tarefa prática, código existente, revisão); o roteiro serve pros quatro.
- Narre a intenção (o que, por que, o que preocupa), nunca a sintaxe.
- Se a empresa deixar usar IA, o teste vira entender e corrigir o que ela gerou.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/live-coding/`.

**Desafio (25 min).** Treino de narração, sem pressão de resolver algo difícil. O time de busca quer mostrar as palavras de uma frase na ordem inversa. Em `praticas/live-coding/inverter.ts`, escreva `inverterPalavras(frase: string): string`, que transforma `"eu gosto de TypeScript"` em `"TypeScript de gosto eu"` e ignora espaços sobrando.

O problema é fácil de propósito: o treino é **falar**. Grave a tela com sua voz (no Windows, `Win + Alt + R` grava a janela atual) e narre do começo ao fim. Depois assista a gravação e conte os silêncios de mais de 30 segundos.

> [!todo] Pronto quando
> - `inverterPalavras("eu gosto de TypeScript")` dá `"TypeScript de gosto eu"`;
> - `inverterPalavras("  oi   mundo  ")` dá `"mundo oi"` e `inverterPalavras("")` dá `""`;
> - na gravação, você disse pelo menos uma vez o que ia fazer, por que, e uma preocupação com caso de borda;
> - você anotou quantos silêncios de mais de 30 segundos teve (a meta, nas próximas vezes, é zero).

> [!tip]- Dica
> Separe a frase em palavras, inverta a lista e junte de novo. O cuidado é com os espaços: `split(" ")` gera palavras vazias quando há dois espaços seguidos.

> [!success]- Solução
> ```ts
> // inverter.ts — rode com: npx tsx inverter.ts
> function inverterPalavras(frase: string): string {
>   // trim tira os espaços das pontas; /\s+/ separa por "um ou mais espaços"
>   return frase.trim().split(/\s+/).reverse().join(" ");
> }
>
> console.log(inverterPalavras("eu gosto de TypeScript")); // "TypeScript de gosto eu"
> console.log(inverterPalavras("  oi   mundo  "));         // "mundo oi"
> console.log(inverterPalavras(""));                       // ""
> ```
> Uma narração boa seria: "vou tirar os espaços das pontas e separar por qualquer quantidade de espaço, porque me preocupa ter espaço duplo; depois inverto e junto com um espaço só. É O(n)". O erro mais comum é `split(" ")`, que com `"  oi   mundo  "` gera strings vazias e devolve espaços sobrando.

## Me teste

> [!question]- Além de acertar a resposta, o que o entrevistador avalia?
> Se você entende o problema (repete e pergunta), como resolve (do simples ao melhor, sabendo o custo), a qualidade do código (nomes, casos de borda) e se você verifica o próprio código antes de dizer que terminou.

> [!question]- Numa tarefa prática ("crie um endpoint"), o que pesa mais do que num problema de algoritmo?
> A organização do código: nomes claros, responsabilidades separadas, tratamento de erro e testes. O padrão de algoritmo importa menos; parecer código que entraria num PR do time importa mais.

> [!question]- Qual a diferença entre narrar a intenção e narrar a sintaxe? Dê um exemplo de cada.
> Intenção diz o que e por quê: "vou guardar os vistos num `Set` pra checar em O(1)". Sintaxe só descreve o que já está na tela: "agora escrevo `const vistos = new Set`". A primeira mostra raciocínio; a segunda só ocupa o silêncio.

> [!question]+ Você entendeu o problema e já tem uma ideia de solução. Qual o melhor próximo passo?
> - a) Começar a codar rápido, pra sobrar tempo de testar no fim
> - b) Pensar em silêncio até ter certeza de que a ideia é a melhor possível
> - c) Explicar a ideia e o custo dela e combinar com o entrevistador antes de codar
> - d) Pedir pra ver a solução esperada, pra não perder tempo
>
> > [!check]- Resposta
> > **c)** Explicar antes de codar deixa o entrevistador corrigir o rumo cedo e mostra que você pensa no custo. A a) é o erro mais comum: se a ideia estiver errada, você descobre no meio do código, com metade do tempo gasto.

> [!question]+ A empresa avisa que você pode usar IA no live coding. O que passa a ser avaliado?
> - a) Se você entende, explica e corrige o que a IA gerou
> - b) Nada muda: a IA faz o trabalho e o resultado é o que conta
> - c) Se você sabe escrever o prompt mais curto possível
> - d) Se você resolve sem usar a IA, mesmo podendo
>
> > [!check]- Resposta
> > **a)** Com IA liberada, gerar código fica fácil; o que diferencia é ler o que veio, explicar linha por linha e achar o que está errado. A b) é a armadilha: aceitar o código sem entender aparece na primeira pergunta do entrevistador.

## Conexões

**Antes:** [[Big O]] · **Depois:** [[Roteiro de Live Coding]] · **Relacionados:** [[Entrevistas Técnicas]], [[Comunicação]] · **Projeto:** [[Treino de Live Coding]]
