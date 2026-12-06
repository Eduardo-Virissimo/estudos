---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Arrays]]"
  - "[[Strings]]"
proximo: "[[Two Pointers]]"
relacionados:
  - "[[Set]]"
  - "[[Hash Table]]"
  - "[[Programação Dinâmica]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# Sliding Window

> [!abstract] Por que isso importa
> "Qual o maior trecho de uma string sem letra repetida?" é uma das perguntas mais comuns de entrevista técnica, e a solução ingênua é O(n²). A janela deslizante resolve em O(n) com um molde que serve pra uma família inteira de problemas. E ela não é só de entrevista: média móvel num dashboard e "no máximo 100 requisições por minuto" numa API são janelas deslizantes.

**Ao final, você consegue:**
- calcular a soma ou a média de cada trecho de k elementos em O(n), sem recalcular do zero;
- resolver problemas de "maior/menor subarray ou substring que..." com o molde de janela variável;
- explicar por que um `while` dentro de um `for` ali continua sendo O(n).

## Janela de tamanho fixo

Você tem as vendas diárias de uma loja no ano, 365 números, e quer a melhor **semana**: os 7 dias seguidos com a maior soma. O jeito óbvio soma 7 dias pra cada dia de início. Funciona, mas troque "semana" por "90 dias" e "ano" por "10 anos" e vira uma montanha de somas repetidas: O(n × k).

Repare no que muda de uma semana pra seguinte. Segunda a domingo e terça a segunda têm **seis dias em comum**. Só entra um dia novo e sai um velho. Então basta pegar a soma anterior, **somar o que entrou e subtrair o que saiu**.

```ts
function maiorSomaDeK(vendas: number[], k: number): number {
  if (vendas.length < k) throw new Error("dados insuficientes");
  let soma = 0;
  for (let i = 0; i < k; i++) soma += vendas[i];  // a primeira janela, montada uma vez
  let melhor = soma;

  for (let fim = k; fim < vendas.length; fim++) {
    soma += vendas[fim];       // entra o dia novo
    soma -= vendas[fim - k];   // sai o dia que ficou pra trás
    melhor = Math.max(melhor, soma);
  }
  return melhor;
}
```

Isso é a **janela deslizante** (*sliding window*): um trecho contíguo que anda pra frente, atualizado só com o que entra e o que sai. Cada dia entra uma vez e sai uma vez: **O(n)**, não importa o tamanho de k. A **média móvel** de um gráfico é a mesma coisa, com a soma dividida por k.

> [!warning] Erro comum
> Errar o índice de quem sai. É `fim - k`, e vale conferir no papel antes de confiar: com k = 3 e `fim` no índice 3, a janela é 1, 2, 3, e quem sai é o 0. Com `fim - k + 1`, você tira o elemento errado e a soma vai se desviando em silêncio.

## Janela de tamanho variável

O uso mais poderoso é quando a janela **cresce e encolhe** conforme uma condição. O clássico: o **maior trecho de uma string sem letra repetida**. Em `"abcabcbb"`, é `"abc"`, tamanho 3.

Dois índices: `ini` e `fim`. O `fim` anda sempre pra frente, **crescendo** a janela. Quando ela fica **inválida** (entrou uma letra repetida), o `ini` anda, **encolhendo**, até ela voltar a ser válida. Cada janela válida é candidata à resposta. Um [[Set]] guarda as letras que estão dentro:

```ts
function maiorSemRepetir(s: string): number {
  const naJanela = new Set<string>();
  let ini = 0;
  let melhor = 0;

  for (let fim = 0; fim < s.length; fim++) {
    while (naJanela.has(s[fim])) {   // a letra nova repetiria: encolhe pela esquerda
      naJanela.delete(s[ini]);
      ini++;
    }
    naJanela.add(s[fim]);            // agora cabe: cresce pela direita
    melhor = Math.max(melhor, fim - ini + 1);
  }
  return melhor;
}

maiorSemRepetir("abcabcbb"); // 3
```

Tem um `while` dentro do `for`, e o instinto diz O(n²). Mas olhe pelo total: o `ini` só anda pra frente e nunca passa do `fim`. Ao longo do laço **inteiro**, ele anda no máximo n vezes, não n vezes por volta. O total é O(n) do `fim` mais O(n) do `ini`: **O(n)**. Esse raciocínio de "quantas vezes cada índice anda no total" é a chave pra analisar janelas, e entrevistador gosta de ouvir.

> [!warning] Erro comum
> O tamanho da janela é `fim - ini + 1`, com o `+ 1` porque os dois índices estão incluídos. Sem ele, toda resposta sai uma unidade menor: `maiorSemRepetir("abc")` daria 2.

## O molde de todo problema de janela

Quase toda janela variável segue o mesmo esqueleto:

```ts
let ini = 0;
for (let fim = 0; fim < n; fim++) {
  // 1. coloque a[fim] na janela (atualize soma, Set, Map de contagem...)
  while (/* a janela está inválida */) {
    // 2. tire a[ini] da janela e avance ini
  }
  // 3. a janela [ini, fim] é válida: compare com a melhor resposta
}
```

De um problema pro outro só muda **o que a janela guarda** (uma soma, um `Set`, um `Map` de contagem, da nota de [[Hash Table]]) e **o que a torna inválida** (soma passou do limite, letra repetida, mais de k letras diferentes). Pra "a **menor** janela que satisfaz...", a lógica inverte: **enquanto** a janela é válida, registre a resposta e encolha.

Os sinais no enunciado: **subarray** ou **substring** (trecho **contíguo**) e um pedido de maior, menor ou contagem de trechos com uma condição. Se a palavra for **subsequência** (pode pular elementos), não é janela; provavelmente é [[Programação Dinâmica]].

> [!warning] Erro comum
> Usar janela de soma com números **negativos**. A técnica depende de "crescer aumenta a soma, encolher diminui". Com negativos, crescer pode diminuir a soma, e a regra de quando encolher deixa de valer: a janela dá resposta errada sem erro nenhum. Pra esses casos existe outra técnica (somas de prefixo).

## Resumo

- Janela deslizante: um trecho contíguo que anda, atualizado só com o que entra e o que sai.
- Tamanho fixo: some o que entra, subtraia o que sai (`a[fim - k]`); O(n).
- Tamanho variável: `fim` cresce sempre; `ini` encolhe enquanto a janela estiver inválida.
- O `while` dentro do `for` é O(n) no total, porque `ini` só anda pra frente.
- Sinal: "subarray/substring" + maior/menor/contagem. Com números negativos, a janela de soma não funciona.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/janela/`.

**Desafio (30 min).** O time de plataforma quer um alerta: "se houver muitos erros em qualquer intervalo de 60 segundos, avise". Você recebe os horários dos erros do último deploy, em segundos e **já em ordem crescente**. Em `praticas/janela/alerta.ts`, escreva `piorMinuto(tempos: number[]): { erros: number; inicio: number }`, que devolve o maior número de erros dentro de um intervalo de menos de 60 segundos e o horário em que esse intervalo começa.

```ts
const tempos = [3, 10, 15, 70, 72, 75, 80, 90, 125, 200];
```

> [!todo] Pronto quando
> - com os tempos acima, o resultado é `{ erros: 6, inicio: 70 }` (de 70 a 125);
> - uma lista vazia devolve `{ erros: 0, inicio: 0 }` sem quebrar;
> - você explica, no comentário do topo, o que a janela guarda, quando ela fica inválida e por que é O(n).

> [!tip]- Dica
> É o molde da janela variável. A janela é válida enquanto `tempos[fim] - tempos[ini] < 60`. Não precisa de `Set` nem de soma: o tamanho `fim - ini + 1` já é o número de erros.

> [!success]- Solução
> ```ts
> // alerta.ts — rode com: npx tsx alerta.ts
> // A janela guarda os erros entre tempos[ini] e tempos[fim].
> // Fica inválida quando o intervalo chega a 60 s. O(n): ini e fim só andam pra frente.
> function piorMinuto(tempos: number[]): { erros: number; inicio: number } {
>   let ini = 0;
>   let melhor = { erros: 0, inicio: 0 };
>
>   for (let fim = 0; fim < tempos.length; fim++) {
>     while (tempos[fim] - tempos[ini] >= 60) ini++; // passou de 60 s: encolhe
>     const erros = fim - ini + 1;                    // erros dentro da janela
>     if (erros > melhor.erros) melhor = { erros, inicio: tempos[ini] };
>   }
>   return melhor;
> }
>
> console.log(piorMinuto([3, 10, 15, 70, 72, 75, 80, 90, 125, 200])); // { erros: 6, inicio: 70 }
> console.log(piorMinuto([]));                                        // { erros: 0, inicio: 0 }
> ```
> Funciona porque os tempos estão ordenados: quando o intervalo passa de 60 s, os erros mais antigos nunca mais voltam a caber, e dá pra descartá-los de vez. O erro mais comum é, pra cada erro, contar os próximos 60 s com outro laço, que é O(n²) e trava com um log grande.

No [[Estruturas de Dados do Zero]], traga pro caderno *Maximum Average Subarray I* (janela fixa), *Longest Substring Without Repeating Characters* (a da nota, sem olhar) e *Minimum Size Subarray Sum* (a menor janela), do LeetCode, cada um com o que a janela guarda no comentário do topo.

## Me teste

> [!question]- Como a janela deslizante transforma O(n × k) em O(n) na soma de k elementos seguidos?
> Em vez de recalcular a soma inteira em cada posição, ela soma o elemento que entra e subtrai o que sai. Cada elemento é tocado duas vezes no total.

> [!question]- Por que a maior substring sem repetição é O(n), mesmo com um `while` dentro do `for`?
> Porque o `ini` só anda pra frente e nunca passa do `fim`. Somando todas as voltas, ele avança no máximo n vezes no total, não n vezes por volta.

> [!question]- Que palavras no enunciado indicam janela deslizante?
> Subarray ou substring (trechos contíguos), pedindo o maior, o menor ou quantos trechos satisfazem uma condição. "Subsequência", que pode pular elementos, não é janela.

> [!question]+ Na janela entre os índices `ini = 2` e `fim = 5`, incluindo os dois, quantos elementos há?
> - a) 4
> - b) 3
> - c) 5
> - d) 7
>
> > [!check]- Resposta
> > **a)** O tamanho é `fim - ini + 1` = 5 − 2 + 1 = 4 (índices 2, 3, 4 e 5). A b) é o erro clássico de esquecer o `+ 1`.

> [!question]+ Você quer o menor subarray com soma maior ou igual a 10, mas o array tem números negativos. A janela variável funciona?
> - a) Sim, a janela funciona com qualquer número
> - b) Sim, desde que o array esteja ordenado
> - c) Não: com negativos, crescer a janela pode diminuir a soma, e a regra de encolher deixa de valer
> - d) Não, porque janelas só funcionam com strings
>
> > [!check]- Resposta
> > **c)** A janela de soma depende de "crescer aumenta, encolher diminui". Um negativo quebra isso: a janela pode ficar inválida e voltar a ser válida crescendo. A a) é a confusão mais comum, e o resultado sai errado sem erro nenhum na tela.

## Consulta rápida

| Tipo | Molde |
|---|---|
| Fixa | `soma += a[fim]; soma -= a[fim - k];` |
| Variável, maior | cresce `fim`; `while (inválida)` encolhe `ini`; registra |
| Variável, menor | cresce `fim`; `while (válida)` registra e encolhe `ini` |
| Tamanho | `fim - ini + 1` |

## Conexões

**Antes:** [[Arrays]], [[Strings]] · **Depois:** [[Two Pointers]] · **Relacionados:** [[Set]], [[Hash Table]], [[Programação Dinâmica]] · **Projeto:** [[Estruturas de Dados do Zero]]
