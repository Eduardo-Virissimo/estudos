---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
proximo: "[[Variáveis e Tipos de Dados]]"
relacionados:
  - "[[Estruturas Condicionais]]"
  - "[[Estruturas de Repetição]]"
  - "[[Planejar Antes de Codar]]"
  - "[[TDD (Test Driven Development)]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Lógica de Programação

> [!abstract] Por que isso importa
> Numa entrevista técnica, o problema vem em português ("dado um carrinho, calcule o troco") e quem avalia quer ver como você pensa antes de ver o código. Quem começa digitando costuma travar no meio; quem diz primeiro o que entra, o que sai e quais casos estranhos podem aparecer já ganhou metade dos pontos. No dia a dia é igual: quase nunca a gente trava por causa da sintaxe, e sim por não saber ainda, em português, **como** resolver.

**Ao final, você consegue:**
- descrever um problema em entrada, processamento e saída antes de escrever código;
- escrever a solução em pseudocódigo usando só sequência, decisão e repetição;
- escolher casos de borda que derrubam uma solução errada e conferir um algoritmo com teste de mesa.

## Uma receita sem "a gosto"

Peça pra alguém passar manteiga no pão, e a pessoa passa. Agora escreva isso pra um robô que faz **exatamente** o que está escrito: "passe a manteiga no pão". Ele pega o pote fechado e esfrega no pão. Você não disse pra abrir o pote, nem pra pegar a faca.

É o centro de tudo: **o computador não entende o que você quer**. Ele segue passos exatos, um de cada vez, sem preencher lacunas. Um **algoritmo** é uma sequência **finita** de passos **claros** que resolve um problema. Receita de bolo é um algoritmo, mas "sal a gosto" funciona com gente, não com computador: pra ele, é "5 g de sal".

Um bom teste: "organizar a lista" não é um passo, é um desejo. "Comparar cada par de vizinhos e trocar de lugar se estiverem fora de ordem" é um passo. **Se você não consegue escrever o passo em detalhe, ainda não sabe resolver o problema.** Tudo bem: é aí que o trabalho começa.

## Três perguntas antes de qualquer código

Quase todo programa tem três partes. Antes de escrever uma linha, responda as três. Pense no cálculo da média de três notas:

| Pergunta | Exemplo: média de 3 notas |
|---|---|
| **Entrada:** o que eu recebo? | 3 números |
| **Processamento:** o que eu faço com isso? | somar e dividir por 3 |
| **Saída:** o que eu devolvo? | a média, e se passou (7 ou mais) |

Com as respostas em mãos, escreva o **pseudocódigo**: a solução em português estruturado, sem a sintaxe de nenhuma linguagem.

```text
INÍCIO
  LER nota1, nota2, nota3
  media ← (nota1 + nota2 + nota3) / 3
  SE media >= 7 ENTÃO
    MOSTRAR "Aprovado com", media
  SENÃO
    MOSTRAR "Reprovado com", media
  FIM SE
FIM
```

Só depois disso você traduz pra TypeScript. E a tradução é a parte fácil: se o pseudocódigo está certo, o código sai quase sozinho.

> [!warning] Erro comum
> Abrir o editor e começar a digitar sem saber o que o programa recebe e devolve. Você escreve 40 linhas, descobre no meio que a entrada era outra e recomeça. Travou no código? Volte pro pseudocódigo: se não consegue explicar a solução em português, não vai conseguir em TypeScript.

## Só três peças

Uma ideia libertadora: **todo algoritmo**, do cálculo de média ao GPS, é feito de **três peças**:

- **sequência**: um passo depois do outro (ler, calcular, mostrar);
- **decisão**: fazer uma coisa ou outra conforme uma condição (`SE ... ENTÃO ... SENÃO`), que no código vira as [[Estruturas Condicionais]];
- **repetição**: fazer a mesma coisa várias vezes (`ENQUANTO ... FAÇA`), que no código vira as [[Estruturas de Repetição]].

Veja as três juntas, somando os pedidos de um dia e contando os acima de 100 reais:

```text
total ← 0                          (sequência)
grandes ← 0
PARA CADA valor EM pedidos FAÇA    (repetição)
  total ← total + valor
  SE valor > 100 ENTÃO             (decisão)
    grandes ← grandes + 1
  FIM SE
FIM PARA
MOSTRAR total, grandes
```

Quando um problema parecer grande demais, lembre: você só precisa descobrir qual combinação dessas três peças resolve.

> [!warning] Erro comum
> Confundir as duas listas de três. Entrada, processamento e saída são as **partes** de um programa: **o que** ele faz. Sequência, decisão e repetição são as **estruturas** que montam o algoritmo: **como** ele faz.

## Onde os bugs moram: as bordas

Testado só com o caso normal, todo programa parece certo. O bug mora nas **bordas**: o zero, o negativo, a lista vazia, o primeiro e o último item, dois valores iguais.

O ano bissexto é traiçoeiro justamente por isso. A regra: é bissexto se for divisível por 4, **exceto** os divisíveis por 100, **a menos que** também sejam divisíveis por 400.

```text
LER ano
SE ano divisível por 400 ENTÃO bissexto
SENÃO SE ano divisível por 100 ENTÃO não bissexto
SENÃO SE ano divisível por 4 ENTÃO bissexto
SENÃO não bissexto
```

Antes de codar, escolha anos que testam **cada regra**: 2024 (sim, por 4), 1900 (não, por 100), 2000 (sim, por 400) e 2023 (não). Testando só com 2024, uma solução errada que só checa "divisível por 4" passaria sem você perceber. Só agora, o código:

```ts
function ehBissexto(ano: number): boolean {
  return ano % 400 === 0 || (ano % 4 === 0 && ano % 100 !== 0); // % é o resto da divisão
}
console.log(ehBissexto(1900)); // false
```

Repare na ordem: **os casos de teste vieram antes do código**. Essa é a semente do [[TDD (Test Driven Development)|TDD]]. A regra pra levar daqui: sempre teste **um caso normal e pelo menos dois de borda**.

## Teste de mesa: o debugger mais barato

O **teste de mesa** é executar o algoritmo no papel, anotando o valor de cada variável a cada passo, como se você fosse o computador. Com os pedidos `[120, 80]` no algoritmo da soma:

| Passo | valor | total | grandes |
|---|---|---|---|
| início | – | 0 | 0 |
| volta 1 | 120 | 120 | 1 |
| volta 2 | 80 | 200 | 1 |
| fim | – | 200 | 1 |

Num exemplo desse tamanho parece exagero. Mas quando um laço não faz o que você espera, montar essa tabela volta por volta mostra exatamente onde o raciocínio desviou. Quando o código já existe e a tabela ficaria grande demais pro papel, o [[Debugger no VS Code]] faz o mesmo trabalho: pausa a execução e mostra o valor de cada variável, volta por volta. E é treino: os primeiros 20 problemas doem; lá pelo 50º você começa a reconhecer padrões ("isso é um acumulador", "isso é um SE dentro de um laço").

## Resumo

- O computador não adivinha: se você não consegue escrever o passo em detalhe, ainda não sabe resolver.
- Antes do código: entrada, processamento e saída. Depois, pseudocódigo.
- Todo algoritmo é sequência, decisão e repetição.
- Teste um caso normal e pelo menos dois de borda (zero, vazio, negativo, iguais).
- Travou? Volte pro pseudocódigo ou faça um teste de mesa.

## Pratique

**Onde fazer:** no papel, sem computador, como num quadro branco de entrevista.

**Desafio (35 min).** Sem computador, só com papel, como num quadro branco de entrevista. Pra cada problema abaixo, escreva entrada, processamento e saída, o pseudocódigo e um teste de mesa:

1. **Troco**: dado o valor da compra e o valor pago, diga o troco ou quanto falta.
2. **Maior de três**: receba 3 números e mostre o maior, sem usar nenhum "máximo" pronto.
3. **Tabuada**: receba um número e mostre a tabuada dele de 1 a 10.

> [!todo] Pronto quando
> - cada problema tem entrada, processamento, saída e pseudocódigo;
> - cada teste de mesa usa pelo menos um caso de borda (pagou o valor exato; dois números iguais; tabuada do 0);
> - você consegue explicar cada solução em voz alta, em menos de um minuto.

> [!tip]- Dica
> No maior de três, guarde o primeiro número como "maior até agora" e compare com os outros, trocando quando achar um maior. No troco, trate primeiro o caso em que o dinheiro não dá.

> [!success]- Solução
> ```text
> TROCO
> LER compra, pago
> SE pago < compra ENTÃO
>   MOSTRAR "Faltam", compra - pago
> SENÃO
>   MOSTRAR "Troco:", pago - compra      (pago = compra dá troco 0)
> FIM SE
>
> MAIOR DE TRÊS
> LER a, b, c
> maior ← a
> SE b > maior ENTÃO maior ← b FIM SE
> SE c > maior ENTÃO maior ← c FIM SE
> MOSTRAR maior                          (a = b = 5, c = 2 dá 5)
>
> TABUADA
> LER n
> PARA i DE 1 ATÉ 10 FAÇA
>   MOSTRAR n, "x", i, "=", n * i
> FIM PARA                               (n = 0 mostra dez zeros)
> ```
> Funciona porque cada um é só uma combinação das três peças: o troco é uma decisão, o maior é sequência com decisões, a tabuada é uma repetição. O erro mais comum no maior de três é usar `>` em cadeia (`SE a > b E a > c`) e esquecer o caso de números iguais, que não mostra nada.

No [[Gerenciador de Tarefas no Terminal]], comece cada comando assim: escreva em português o que `add` recebe, o que faz com a lista e o que mostra, antes de abrir o editor.

## Me teste

> [!question]- O que é um algoritmo, e por que "organizar a lista" não é um passo de algoritmo?
> É uma sequência finita de passos claros que resolve um problema. "Organizar a lista" é um desejo: não diz o que fazer. Um passo precisa ser executável sem interpretação, como "comparar cada par de vizinhos e trocar se estiverem fora de ordem".

> [!question]- Pra que serve o pseudocódigo?
> Pra pensar na solução sem brigar com a sintaxe. Se o pseudocódigo está certo, traduzir pro código é fácil; se você não consegue escrevê-lo, ainda não sabe resolver o problema.

> [!question]- Por que testar o ano bissexto com 2024, 1900, 2000 e 2023, e não só com 2024?
> Porque cada ano testa uma regra diferente (divisível por 4, por 100, por 400, nenhum). Só com 2024, uma solução errada que checa apenas "divisível por 4" passaria.

> [!question]- O que é teste de mesa e quando ele ajuda?
> É executar o algoritmo no papel, anotando o valor de cada variável a cada passo. Ajuda principalmente quando um laço não faz o que você espera: a tabela mostra a volta exata em que o raciocínio desviou.

> [!question]+ Quais são as três estruturas que formam qualquer algoritmo?
> - a) Entrada, processamento e saída
> - b) Variável, função e classe
> - c) Pseudocódigo, fluxograma e código
> - d) Sequência, decisão e repetição
>
> > [!check]- Resposta
> > **d)** Sequência (um passo depois do outro), decisão (`SE`) e repetição (`ENQUANTO`, `PARA`). A a) é a confusão mais comum: entrada, processamento e saída são as partes de um programa, não as estruturas do algoritmo.

## Consulta rápida

| Pseudocódigo | Vira em TypeScript |
|---|---|
| `LER x` | `process.argv` ou `readline` (ver [[Entrada e Saída]]) |
| `MOSTRAR x` | `console.log(x)` |
| `x ← 5` | `let x = 5` |
| `SE ... ENTÃO ... SENÃO` | `if (...) { } else { }` |
| `ENQUANTO cond FAÇA` | `while (cond) { }` |
| `PARA i DE 1 ATÉ 10` | `for (let i = 1; i <= 10; i++) { }` |
| `PARA CADA x EM lista` | `for (const x of lista) { }` |

## Conexões

**Antes:** nenhum (é a primeira nota da trilha) · **Depois:** [[Variáveis e Tipos de Dados]] · **Relacionados:** [[Estruturas Condicionais]], [[Estruturas de Repetição]], [[Planejar Antes de Codar]], [[TDD (Test Driven Development)]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
