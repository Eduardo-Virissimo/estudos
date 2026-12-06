---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Arrays]]"
proximo: "[[Listas Ligadas]]"
relacionados:
  - "[[Regex]]"
  - "[[Map e Set no JavaScript]]"
  - "[[Two Pointers]]"
  - "[[Sliding Window]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Strings

> [!abstract] Por que isso importa
> Você está fazendo o cadastro de um site e precisa de três regrinhas: o nome de usuário não pode ter espaço, a busca tem que achar "José" quando alguém digita "jose", e o contador de caracteres da bio tem que bater com o que a pessoa vê. As três parecem triviais e as três têm pegadinha. Texto está em todo formulário, URL e log, e exercício de string é o mais comum em entrevista técnica.

**Ao final, você consegue:**
- normalizar dois textos (espaços, maiúsculas e acentos) antes de comparar ou buscar;
- explicar por que `length` às vezes não bate com o que aparece na tela, e contar do jeito certo;
- reconhecer qual padrão resolve um exercício de string: contagem com `Map`, dois ponteiros ou janela deslizante.

## Strings não mudam

Uma string é uma **sequência de caracteres** e, em muita coisa, se comporta como um array: tem `length`, tem índice, dá pra percorrer com `for...of`. A primeira diferença é que ela é **imutável**: você nunca altera uma string, sempre cria outra.

```ts
let nome = "gato";
nome[0] = "p";       // não faz nada (e o TypeScript reclama que o índice é só leitura)
console.log(nome);   // "gato"

nome = "p" + nome.slice(1); // cria uma string NOVA: "pato"
```

Todo método de string (`toUpperCase`, `replace`, `trim`, `slice`) devolve uma string nova e deixa a original como estava. Isso é bom: você passa uma string pra qualquer função sem medo de ela ser alterada lá dentro.

> [!warning] Erro comum
> Chamar o método e não guardar o resultado: `email.trim();` sozinho numa linha não faz nada com `email`. O certo é `email = email.trim();` ou usar o valor devolvido direto.

A imutabilidade tem um custo escondido. Criar uma string nova significa copiar os caracteres. Em muitas linguagens, montar um texto grande com `texto += pedaco` dentro de um laço copia o texto inteiro a cada volta, e o laço vira O(n²). Os motores de JavaScript otimizam bastante esse caso, mas o hábito que funciona em qualquer linguagem é juntar os pedaços num array e unir no fim:

```ts
const linhas: string[] = [];
for (const t of tarefas) linhas.push(`- ${t.titulo}`);
const relatorio = linhas.join("\n"); // uma cópia só, no fim
```

## Tratar o texto antes de comparar

A busca de "jose" por "José" falha porque, pro computador, `"José" === "jose"` é falso por dois motivos: a maiúscula e o acento. O padrão é **normalizar os dois lados** antes de comparar:

```ts
function normalizar(texto: string): string {
  return texto
    .trim()                           // tira espaços nas pontas
    .toLowerCase()                    // tudo minúsculo
    .normalize("NFD")                 // separa a letra do acento: "é" vira "e" + acento
    .replace(/[̀-ͯ]/g, ""); // apaga os acentos soltos
}

normalizar("  José ") === normalizar("jose"); // true
```

O `normalize("NFD")` é a parte esperta: ele decompõe cada letra acentuada em duas, a letra pura e o acento. Os acentos soltos ficam todos na faixa de Unicode `̀` a `ͯ`, e uma [[Regex]] apaga essa faixa.

Pra **ordenar** nomes em português, a comparação com `<` também falha. Ela compara o código de cada caractere: maiúsculas vêm antes das minúsculas e letras acentuadas vão pro fim. O certo é `localeCompare`:

```ts
const nomes = ["Zé", "ana", "Ágata"];
[...nomes].sort();                                  // ["Zé", "ana", "Ágata"]
[...nomes].sort((a, b) => a.localeCompare(b, "pt-BR")); // ["Ágata", "ana", "Zé"]
```

## Quando um caractere não é um caractere

Agora a terceira regrinha, a do contador da bio. Os emojis abaixo estão escritos com escape (`\u{...}`), mas na tela aparecem como um único desenho cada:

```ts
"oi".length;                  // 2
"\u{1F44D}".length;           // 2: o emoji de joinha
"\u{1F44D}\u{1F3FD}".length;  // 4: joinha com tom de pele
```

O `length` não conta o que você vê. Ele conta **unidades de código UTF-16**, os pedacinhos de 16 bits em que o JavaScript guarda o texto. Letras comuns, inclusive as acentuadas do português, cabem em um pedaço. Emojis precisam de dois, e emojis com tom de pele ou bandeiras são vários emojis colados.

O sintoma, num produto de verdade, é cortar uma string no meio de um emoji (`bio.slice(0, 160)`) e aparecer um símbolo quebrado no fim. Pra contar o que o usuário vê, há duas ferramentas:

```ts
[..."\u{1F44D}"].length; // 1: o spread separa por "ponto de código", resolve a maioria dos emojis

const seg = new Intl.Segmenter("pt-BR", { granularity: "grapheme" });
[...seg.segment("\u{1F44D}\u{1F3FD}")].length; // 1: conta o que o olho vê
```

Guarde a ideia, não a API: **`length` conta pedaços de memória, não letras**. Quando o número tiver que bater com a tela, desconfie.

## Os três padrões que resolvem metade dos exercícios

Quase todo exercício de string em entrevista cai num destes três.

**Contar frequência.** "Estas duas palavras são anagramas?" vira "elas têm as mesmas letras, nas mesmas quantidades?". Um `Map` de letra pra contagem (ver [[Map e Set no JavaScript]]) resolve em O(n):

```ts
function contar(texto: string): Map<string, number> {
  const freq = new Map<string, number>();
  for (const ch of texto) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  return freq;
}

contar("banana"); // Map { "b" => 1, "a" => 3, "n" => 2 }
```

Ordenar as letras das duas palavras e comparar (`[...a].sort().join("")`) também funciona e é mais curto, mas custa O(n log n) por causa do `sort`.

**Dois ponteiros.** "É palíndromo?" compara a primeira letra com a última, a segunda com a penúltima, andando das pontas pro meio. Não precisa criar a string invertida. A técnica tem nota própria, [[Two Pointers]].

**Janela deslizante.** "Qual o maior trecho sem letra repetida?" mantém um trecho que cresce pela direita e encolhe pela esquerda, sem recomeçar do zero a cada posição. É a [[Sliding Window]].

Nenhum dos três é um método de string. São jeitos de pensar que funcionam em qualquer sequência, e é por isso que strings aparecem tanto em entrevista: elas testam se você enxerga o padrão.

## Resumo

- Strings são imutáveis: todo método devolve uma string nova, e você precisa guardar o resultado.
- Antes de comparar texto de gente, normalize: `trim`, `toLowerCase`, `normalize("NFD")` e tire os acentos.
- Pra ordenar em português, use `localeCompare(b, "pt-BR")`, não `<`.
- `length` conta unidades UTF-16, não o que se vê: um emoji pode valer 2 ou mais.
- Frequência com `Map`, palíndromo com dois ponteiros, maior trecho com janela deslizante.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/strings/`.

**Desafio (40 min).** O time precisa de três utilitários de texto pro cadastro. Em `praticas/strings/texto.ts`, escreva:

- `ehPalindromo(frase)`, que ignora espaços, pontuação, maiúsculas e acentos ("Socorram-me, subi no ônibus em Marrocos" é palíndromo), usando dois ponteiros em vez de inverter a string;
- `saoAnagramas(a, b)`, sem `sort`, com um `Map` de frequência, ignorando maiúsculas ("Roma" e "amor" são anagramas);
- `slug(titulo)`, que transforma "Estudar Promises & Async!" em `estudar-promises-async`: minúsculas, sem acento, só letras e números, separados por um hífen só.

No fim do arquivo, confira cada uma com `assert` (de `node:assert/strict`) e rode com `npx tsx texto.ts`.

> [!todo] Pronto quando
> - rodar o arquivo imprime "tudo certo" sem nenhum `AssertionError`;
> - os testes cobrem os casos estranhos: string vazia, só espaços e um emoji no meio do título;
> - cada função tem o Big-O anotado num comentário.

> [!tip]- Dica
> Escreva primeiro uma função `semAcento` e reaproveite nas três. No `slug`, uma regex que troca qualquer sequência de caracteres que não são letra nem número por um hífen resolve quase tudo; depois só falta tirar os hífens das pontas.

> [!success]- Solução
> ```ts
> // texto.ts — rode com: npx tsx texto.ts
> import assert from "node:assert/strict";
>
> function semAcento(texto: string): string {
>   return texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
> }
>
> // O(n) de tempo; a limpeza cria uma string nova, então O(n) de memória
> function ehPalindromo(frase: string): boolean {
>   const s = semAcento(frase.toLowerCase()).replace(/[^a-z0-9]/g, "");
>   let i = 0;
>   let j = s.length - 1;
>   while (i < j) {
>     if (s[i] !== s[j]) return false; // uma diferença já basta
>     i++;
>     j--;
>   }
>   return true;
> }
>
> // O(n): uma passada pra contar, outra pra descontar
> function saoAnagramas(a: string, b: string): boolean {
>   a = a.toLowerCase();
>   b = b.toLowerCase();
>   if (a.length !== b.length) return false;
>   const freq = new Map<string, number>();
>   for (const ch of a) freq.set(ch, (freq.get(ch) ?? 0) + 1);
>   for (const ch of b) {
>     const n = freq.get(ch);
>     if (!n) return false; // letra que a não tinha, ou que já acabou
>     freq.set(ch, n - 1);
>   }
>   return true;
> }
>
> // O(n)
> function slug(titulo: string): string {
>   return semAcento(titulo.toLowerCase())
>     .replace(/[^a-z0-9]+/g, "-") // qualquer trecho que não é letra/número vira um hífen só
>     .replace(/^-|-$/g, "");      // tira o hífen das pontas
> }
>
> assert.equal(ehPalindromo("Socorram-me, subi no ônibus em Marrocos"), true);
> assert.equal(ehPalindromo("Promises"), false);
> assert.equal(ehPalindromo(""), true);
> assert.equal(saoAnagramas("Roma", "amor"), true);
> assert.equal(saoAnagramas("aab", "abb"), false);
> assert.equal(slug("Estudar Promises & Async!"), "estudar-promises-async");
> assert.equal(slug("   "), "");
> assert.equal(slug("Olá \u{1F44D} mundo"), "ola-mundo");
> console.log("tudo certo");
> ```
> O `+` na regex do `slug` é o detalhe que importa: sem ele, " & " viraria três hífens. O erro mais comum no anagrama é só contar as letras de `a` e esquecer de conferir se `b` gasta exatamente as mesmas.

## Me teste

> [!question]- O que significa dizer que strings são imutáveis em JavaScript?
> Que não dá pra alterar uma string existente: `s[0] = "x"` não faz nada, e todo método (`replace`, `toUpperCase`, `trim`) devolve uma string nova. Por isso é preciso guardar o resultado.

> [!question]- Como fazer "José" e "jose" serem considerados iguais numa busca?
> Normalizando os dois lados: `toLowerCase()`, `normalize("NFD")` pra separar os acentos e `replace(/[̀-ͯ]/g, "")` pra removê-los. Depois, comparar.

> [!question]- Duas formas de checar se duas palavras são anagramas, e o custo de cada?
> Ordenar as letras das duas e comparar: O(n log n). Contar a frequência de cada letra com um `Map` e comparar as contagens: O(n).

> [!question]- Por que `bio.slice(0, 160)` pode estragar o texto?
> Porque `slice` corta por unidades UTF-16. Se o corte cair no meio de um emoji, que ocupa 2 ou mais, sobra meio caractere, que aparece como símbolo quebrado.

> [!question]+ Quanto vale `"\u{1F44D}".length` (o emoji de joinha) em JavaScript?
> - a) `2`
> - b) `1`
> - c) `4`
> - d) `0`, porque emoji não é texto
>
> > [!check]- Resposta
> > **a)** O `length` conta unidades de código UTF-16, e esse emoji precisa de duas. A b) é o que o olho vê, e pra contar assim você usa `[...s].length` ou `Intl.Segmenter`.

> [!question]+ Você precisa ordenar `["Zé", "ana", "Ágata"]` na ordem do dicionário. O que usar?
> - a) `lista.sort()`
> - b) `lista.sort((a, b) => (a < b ? -1 : 1))`
> - c) `lista.sort((a, b) => a.length - b.length)`
> - d) `lista.sort((a, b) => a.localeCompare(b, "pt-BR"))`
>
> > [!check]- Resposta
> > **d)** O `sort()` padrão e o `<` comparam códigos de caractere: maiúsculas vêm antes das minúsculas e letras acentuadas vão pro fim, então "Ágata" ficaria por último. O `localeCompare` com `"pt-BR"` segue a ordem do dicionário.

## Consulta rápida

| Tarefa | Código |
|---|---|
| Pedaço | `s.slice(inicio, fim)` |
| Tem / começa / termina | `s.includes(x)` / `s.startsWith(x)` / `s.endsWith(x)` |
| Separar e juntar | `s.split(",")` / `lista.join(",")` |
| Trocar todas | `s.replaceAll("a", "b")` |
| Completar à esquerda | `String(7).padStart(3, "0")` dá `"007"` |
| Inverter | `[...s].reverse().join("")` |
| Tirar acento | `s.normalize("NFD").replace(/[̀-ͯ]/g, "")` |
| Ordem do dicionário | `a.localeCompare(b, "pt-BR")` |
| Contar o que se vê | `[...s].length` |

- [MDN: String](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/String): a lista completa de métodos, com uma seção sobre UTF-16 e unidades de código.
- [MDN: Intl.Segmenter](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter): pra quando você precisar contar ou cortar texto exatamente como aparece na tela.

## Conexões

**Antes:** [[Arrays]] · **Depois:** [[Listas Ligadas]] · **Relacionados:** [[Regex]], [[Map e Set no JavaScript]], [[Two Pointers]], [[Sliding Window]]
