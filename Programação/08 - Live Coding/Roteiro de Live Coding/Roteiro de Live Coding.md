---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Como Funciona um Live Coding]]"
  - "[[Big O]]"
  - "[[Hash Table]]"
proximo: "[[Reconhecer o Padrão do Problema]]"
relacionados:
  - "[[Resolução de Problemas]]"
  - "[[Lógica de Programação]]"
projeto:
  - "[[Treino de Live Coding]]"
tags:
  - programacao/live-coding
nivel: escrito
revisado:
---

# Roteiro de Live Coding

> [!abstract] Por que isso importa
> Com o nervoso da entrevista, o raciocínio que funciona em casa some. Um roteiro fixo resolve isso: quando der branco, você não precisa pensar no que fazer, só no **próximo passo**. São seis passos, sempre na mesma ordem, e os quatro primeiros quase não têm código, por isso o código do quinto sai certo de primeira.

**Ao final, você consegue:**
- transformar um enunciado vago em um problema fechado, com perguntas e exemplos de borda, antes de escrever código;
- apresentar uma força bruta com o custo e chegar numa versão melhor perguntando "o que eu repito à toa?";
- codar narrando e testar à mão os seus próprios exemplos, fechando com o Big-O.

## Antes do código: entender e exemplos

O exemplo que volta na nota inteira: um sistema de pagamentos cobrou alguns pedidos duas vezes, e você recebe os IDs na ordem em que as cobranças chegaram. **Devolva o primeiro ID repetido.**

**Passo 1, entender (2 a 5 min).** Repita o problema com suas palavras e pergunte o que o enunciado não diz. Aqui a pergunta que importa: "primeiro repetido" é o que **apareceu** primeiro ou o que **se repetiu** primeiro? Em `[7, 3, 9, 3, 7]`, o 7 apareceu primeiro, mas o 3 se repete antes (posição 3, contra a posição 4 do 7). O entrevistador responde: "o que se repete primeiro, então 3".

Perguntas que quase sempre valem: pode vir vazio? qual o tamanho máximo da entrada? os valores podem ser negativos ou repetidos? a entrada está ordenada? Cada resposta corta caminhos errados.

**Passo 2, exemplos (2 min).** Escreva 3 ou 4 casos com a resposta esperada, incluindo os de borda. Eles viram seus testes no passo 6.

```ts
// [7, 3, 9, 3, 7]  -> 3     o caso do enunciado
// [1, 2, 3]        -> null  sem repetido
// []               -> null  vazio
// [5, 5]           -> 5     repetido logo de cara
```

O que o exemplo mostrou: os casos de borda (vazio, sem resposta, resposta logo no começo) são escritos **antes** do código. Depois de codar, você tende a escolher exemplos que confirmam o que escreveu.

> [!warning] Erro comum
> Pular direto pro código porque "o problema parece fácil". Quem começa a codar a versão "o que apareceu primeiro" só percebe o erro no meio, com 10 minutos gastos. Uma pergunta no passo 1 custa 20 segundos.

## Força bruta e otimização

**Passo 3, força bruta (2 min).** Diga a solução mais simples que funciona e o custo dela, **antes** de otimizar. Isso prova que você entendeu, te dá algo pra entregar se o tempo acabar e é de onde sai a versão melhor.

```ts
// Força bruta: pra cada pedido, procura um igual entre os anteriores.
// O(n²) de tempo, O(1) de memória.
function primeiroRepetido(ids: number[]): number | null {
  for (let i = 0; i < ids.length; i++) {
    for (let j = 0; j < i; j++) {
      if (ids[i] === ids[j]) return ids[i]; // o primeiro i que já tinha aparecido
    }
  }
  return null;
}
```

Em geral você só **diz** a força bruta, sem escrever. Escreva se o problema for difícil e você quiser garantir uma entrega.

**Passo 4, otimizar (3 a 5 min).** Pergunte em voz alta: "**o que eu estou repetindo à toa?**" Aqui, o laço de dentro procura de novo tudo o que já foi visto. Guardar os vistos numa [[Hash Table]] (um `Set`, que responde "já tem?" em O(1)) elimina esse laço. Combine antes de codar: "vou de `Set`, O(n) de tempo e O(n) de memória, ok?"

Quando a pergunta não basta, olhe o enunciado procurando o sinal de um padrão (ordenado, subarray contínuo, parênteses...). É o assunto de [[Reconhecer o Padrão do Problema]].

> [!info]- Aprofundamento: e se não tiver otimização?
> Às vezes a força bruta já é o melhor possível, ou a melhoria é difícil demais pra 45 minutos. Diga isso: "não estou vendo como sair do O(n²); vou implementar essa e, se sobrar tempo, penso de novo". Entregar uma solução correta e bem testada é melhor do que nenhuma.

## Codar narrando e testar

**Passo 5, codar (10 a 15 min).** Escreva narrando a intenção de cada parte, como em [[Como Funciona um Live Coding]]. Nomes claros valem mais que código curto: `vistos` diz o que é, `s` não diz nada.

```ts
function primeiroRepetido(ids: number[]): number | null {
  const vistos = new Set<number>();
  for (const id of ids) {
    if (vistos.has(id)) return id; // já tinha passado por aqui: é o primeiro a repetir
    vistos.add(id);
  }
  return null;                     // percorreu tudo sem repetir (cobre o array vazio)
}
```

**Passo 6, testar e dar a complexidade (5 min).** Rode os exemplos do passo 2 **à mão**, dizendo o valor das variáveis a cada volta. Com `[5, 5]`: primeira volta, `vistos` vazio, adiciona 5; segunda volta, `vistos` tem 5, retorna 5. Depois feche com o custo: "O(n) de tempo, porque passo uma vez por cada ID, e O(n) de memória, pro `Set`".

O que o exemplo mostrou: os passos 1 a 4 levaram uns 12 minutos e nenhuma linha de código de verdade, e o passo 5 saiu em 6 linhas. O tempo do roteiro está na frente, não no código.

> [!warning] Erro comum
> Dizer "acho que está certo" e parar. Sem testar, a última impressão é a de alguém que entrega sem conferir. Mesmo sem tempo, rode pelo menos o caso de borda mais perigoso (vazio, um elemento só) e diga o resultado.

## Resumo

- Seis passos, sempre nesta ordem: **entender, exemplos, força bruta, otimizar, codar, testar**.
- Pergunte o que o enunciado não diz e escreva os casos de borda antes do código.
- Diga a força bruta com o custo; otimize perguntando "o que eu repito à toa?".
- Combine a ideia com o entrevistador antes de codar, e narre a intenção enquanto coda.
- Teste à mão os seus exemplos e feche com o Big-O de tempo e de memória.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/live-coding/`.

**Desafio (30 min).** O jogo de palavras do app sorteia uma palavra e o usuário tem que digitar outra com **exatamente as mesmas letras**, em qualquer ordem (um anagrama). Em `praticas/live-coding/anagrama.ts`, escreva `saoAnagramas(a: string, b: string): boolean`.

Siga o roteiro **por escrito**: antes da função, escreva os passos 1 a 4 como comentários (suas perguntas e as respostas que você assumiu, os exemplos, a força bruta com o custo, a ideia otimizada com o custo). Só então escreva a função e, embaixo, os testes.

> [!todo] Pronto quando
> - o arquivo tem os comentários dos passos 1 a 4 antes da função;
> - `saoAnagramas("roma", "amor")` dá `true`, `saoAnagramas("roma", "ramos")` dá `false` e `saoAnagramas("aab", "abb")` dá `false`;
> - `saoAnagramas("", "")` dá `true`;
> - a solução final é O(n), e o comentário diz por quê.

> [!tip]- Dica
> A força bruta mais limpa é ordenar as letras das duas e comparar, O(n log n). Pra O(n), conte as letras da primeira num `Map` e vá descontando com as da segunda.

> [!success]- Solução
> ```ts
> // anagrama.ts — rode com: npx tsx anagrama.ts
> // 1. Entender: maiúsculas contam como letras diferentes? Assumi que sim. Espaço conta como letra.
> // 2. Exemplos: "roma"/"amor" -> true; "roma"/"ramos" -> false; "aab"/"abb" -> false; ""/"" -> true
> // 3. Força bruta: ordenar as letras das duas e comparar. O(n log n).
> // 4. Otimizar: contar as letras de a num Map e descontar as de b. O(n) tempo, O(k) memória (k letras distintas).
> function saoAnagramas(a: string, b: string): boolean {
>   if (a.length !== b.length) return false;        // tamanhos diferentes nunca são anagramas
>   const contagem = new Map<string, number>();
>   for (const letra of a) contagem.set(letra, (contagem.get(letra) ?? 0) + 1);
>   for (const letra of b) {
>     const resta = contagem.get(letra) ?? 0;
>     if (resta === 0) return false;                // b tem uma letra a mais do que a
>     contagem.set(letra, resta - 1);
>   }
>   return true;                                    // mesmo tamanho e nada faltou: sobrou zero de tudo
> }
>
> console.log(saoAnagramas("roma", "amor"));  // true
> console.log(saoAnagramas("roma", "ramos")); // false
> console.log(saoAnagramas("aab", "abb"));    // false
> console.log(saoAnagramas("", ""));          // true
> ```
> Funciona porque, com o mesmo tamanho, se nenhuma letra de `b` faltou na contagem de `a`, as duas têm exatamente as mesmas letras. O erro mais comum é só checar se cada letra de `b` **existe** em `a` (com `includes`): aí `"aab"` e `"abb"` passam como anagramas.

## Me teste

> [!question]- Quais são os seis passos do roteiro, na ordem?
> Entender (repetir e perguntar o que falta), escrever exemplos com casos de borda, dizer a força bruta e o custo, otimizar procurando o que se repete à toa, codar narrando, e testar à mão os exemplos fechando com o Big-O.

> [!question]- Por que dizer a força bruta antes de otimizar, se você já sabe que ela é lenta?
> Porque prova que você entendeu o problema, dá uma solução pra entregar se o tempo acabar e é o ponto de partida da otimização: o que a força bruta repete à toa é o que a versão melhor elimina.

> [!question]- No problema do primeiro repetido, `[7, 3, 9, 3, 7]` deve dar 7 ou 3? Como você descobriria numa entrevista?
> Depende do que "primeiro" quer dizer: o 7 aparece primeiro, mas o 3 se repete primeiro. Você descobre perguntando no passo 1, antes de codar; na versão da nota, a resposta é 3.

> [!question]+ Você acabou de escrever a função e ela parece certa. O que fazer agora?
> - a) Dizer que terminou, pra mostrar que foi rápido
> - b) Perguntar ao entrevistador se está certo
> - c) Reescrever com nomes mais curtos, pra ficar mais elegante
> - d) Rodar à mão os exemplos do passo 2, incluindo os de borda, e dar o Big-O
>
> > [!check]- Resposta
> > **d)** Testar o próprio código é um dos eixos avaliados, e os exemplos de borda já estão escritos desde o passo 2. A b) passa pro entrevistador um trabalho que é seu: ele quer ver você conferindo.

> [!question]+ Qual é a pergunta que mais ajuda a sair da força bruta pra uma solução melhor?
> - a) "O que eu estou repetindo à toa?"
> - b) "Qual é a solução mais curta?"
> - c) "Que biblioteca resolve isso?"
> - d) "Dá pra usar recursão?"
>
> > [!check]- Resposta
> > **a)** A força bruta quase sempre refaz um trabalho, como procurar de novo os itens já vistos, e guardar esse trabalho (num `Set`, num `Map`, num ponteiro) é de onde sai a otimização. A b) confunde código curto com código eficiente.

## Consulta rápida

| Passo | Tempo | O que dizer |
|---|---|---|
| 1. Entender | 2-5 min | "Deixa eu confirmar: recebo... e devolvo... Pode vir vazio? Qual o tamanho máximo?" |
| 2. Exemplos | 2 min | "Vou anotar uns casos, incluindo vazio e um elemento só." |
| 3. Força bruta | 2 min | "O jeito óbvio é..., que custa O(...)." |
| 4. Otimizar | 3-5 min | "Ela repete... Se eu guardar... num mapa, cai pra O(...). Posso seguir por aí?" |
| 5. Codar | 10-15 min | "Aqui eu... Esse `if` trata o caso de..." |
| 6. Testar | 5 min | "Vou rodar o exemplo à mão... Fica O(...) de tempo e O(...) de memória." |

## Conexões

**Antes:** [[Como Funciona um Live Coding]], [[Big O]], [[Hash Table]] · **Depois:** [[Reconhecer o Padrão do Problema]] · **Relacionados:** [[Resolução de Problemas]], [[Lógica de Programação]] · **Projeto:** [[Treino de Live Coding]]
