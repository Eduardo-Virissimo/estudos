---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Binário e Hexadecimal]]"
  - "[[Strings]]"
proximo: "[[Ponto Flutuante]]"
relacionados:
  - "[[Regex]]"
  - "[[Validação com Zod]]"
  - "[[Upload de Arquivos]]"
tags:
  - programacao/computacao
nivel: escrito
revisado:
---

# Unicode e UTF-8

> [!abstract] Por que isso importa
> "Ação" vira "AÃ§Ã£o" num CSV exportado. Um nick com emoji passa do limite de 16 caracteres mesmo tendo 10 na tela. `"é".length` às vezes dá 2. Ordenar nomes coloca "Ágata" depois de "Zeca". Todos esses bugs reais vêm da mesma confusão: achar que um caractere é um byte. Esta nota separa as três coisas (o caractere, o número dele e os bytes) e resolve os bugs de texto mais comuns.

**Ao final, você consegue:**
- distinguir ASCII, Unicode e UTF-8, e explicar o que é um ponto de código;
- explicar por que o texto vira "Ã§" e como corrigir;
- contar, cortar, comparar e ordenar textos com acentos e emojis corretamente em JavaScript.

## O catálogo e a embalagem

O gancho: o **Unicode** é um **catálogo** gigante em que cada caractere do mundo recebe um número: `A` é o 65, `ç` é o 231, `😀` é o 128.512. O **UTF-8** é a **embalagem**: a regra pra transformar esses números em bytes pra guardar e enviar. Números pequenos vão em caixa pequena (1 byte); os grandes, em caixas maiores (até 4). Se quem abre o pacote acha que a embalagem era outra, sai coisa estranha.

## ASCII, Unicode e UTF-8

- **ASCII** (anos 60): 128 caracteres (letras sem acento, dígitos, pontuação), 7 bits. Sem `ç`, sem `ã`.
- Depois vieram dezenas de tabelas regionais de 1 byte (como a **Latin-1**, ou ISO-8859-1, e a Windows-1252), cada uma usando os valores 128 a 255 pra coisas diferentes. Um mesmo byte era `é` num país e outra letra em outro.
- **Unicode**: um único catálogo pra tudo, com mais de 150 mil caracteres. Cada um tem um **ponto de código**, escrito `U+` em hexa ([[Binário e Hexadecimal]]): `U+00E7` é o `ç`.
- **UTF-8**: a codificação dominante (mais de 98% da web). Compatível com ASCII e de tamanho variável:

| Ponto de código | Bytes | Exemplos |
|---|---|---|
| até `U+007F` | 1 | `A`, `7`, `{` (igual ao ASCII) |
| até `U+07FF` | 2 | `ç`, `ã`, `é`, letras gregas e árabes |
| até `U+FFFF` | 3 | `€`, a maior parte do chinês e do japonês |
| acima | 4 | emojis, `😀` |

## Por que vira "Ã§"

O `ç` em UTF-8 são **dois bytes**: `C3 A7`. Um programa que lê o arquivo achando que é Latin-1 interpreta **cada byte** como um caractere: `C3` é `Ã` e `A7` é `§`. Resultado: `Ã§`. Esse defeito tem até nome: *mojibake*.

A regra que evita quase tudo: **UTF-8 em todo lugar, e declarado**.
- HTML: `<meta charset="utf-8">`;
- respostas da API: `Content-Type: application/json; charset=utf-8` (o Express já faz);
- banco: codificação UTF-8 (no MySQL, `utf8mb4`, porque o `utf8` antigo não guarda emojis);
- CSV pro Excel: escrever um BOM (`﻿`) no início, ou o Excel no Windows abre como Windows-1252 e mostra "AÃ§Ã£o".

## Contando caracteres em JavaScript

As strings do JavaScript são guardadas em **UTF-16**, em unidades de 16 bits. Caracteres acima de `U+FFFF` (emojis) ocupam **duas** unidades, e o `.length` conta unidades, não caracteres:

```ts
"ação".length;                 // 4
"😀".length;                   // 2  ← duas unidades
[..."😀"].length;              // 1  ← o spread percorre pontos de código
"👍🏽".length;                  // 4  ← emoji + modificador de tom de pele: 2 pontos de código
```

E um mesmo texto pode ter **duas formas**: `é` como um ponto de código (`U+00E9`) ou como `e` + acento combinante (`U+0065 U+0301`). Na tela são idênticos; pro `===`, diferentes.

```ts
const a = "é";                 // U+00E9
const b = "é";           // e + acento combinante
a === b;                                     // false
a.normalize("NFC") === b.normalize("NFC");   // true
```

Pra o que o usuário enxerga como "um caractere" (o *grafema*, como `👍🏽` ou `👨‍👩‍👧`), use o `Intl.Segmenter`:

```ts
const contar = (s: string) => [...new Intl.Segmenter("pt-BR", { segment: "grapheme" }).segment(s)].length;
contar("👍🏽");   // 1
```

**Ordenar** com acentos: o `sort()` padrão compara pontos de código, e `Á` (`U+00C1`) vem depois de `Z` (`U+005A`). Use `localeCompare`:

```ts
["Zeca", "Ágata", "ana"].sort((a, b) => a.localeCompare(b, "pt-BR"));   // ["Ágata", "ana", "Zeca"]
```

> [!warning] Erro comum
> Limitar o nick a 16 caracteres com `nick.length <= 16` no front e `VARCHAR(16)` em bytes num banco antigo, ou cortar com `nick.slice(0, 16)`. O `slice` pode partir um emoji ao meio, deixando um caractere quebrado (`�`), e o limite muda conforme o tipo de caractere. Normalize (`NFC`) antes de guardar e comparar, conte grafemas pra regra de negócio, e corte por grafemas, não por unidades ([[Validação com Zod]]).

## Resumo

- Unicode é o catálogo (cada caractere tem um ponto de código `U+...`); UTF-8 é a embalagem em bytes (1 a 4).
- UTF-8 é compatível com ASCII; `ç` são 2 bytes, emojis são 4.
- "Ã§" é UTF-8 lido como Latin-1; declare UTF-8 em tudo (HTML, API, banco `utf8mb4`, BOM no CSV).
- No JS, `.length` conta unidades UTF-16: emojis contam 2; use `[...s]` ou `Intl.Segmenter`.
- Normalize com `normalize("NFC")` antes de comparar; ordene com `localeCompare`.

## Pratique

**Onde fazer:** no console do navegador ou do Node; não sobra código.

### Exercícios

1. Quantos bytes tem, em UTF-8: (a) `"abc"`; (b) `"ação"`; (c) `"😀"`? Confira com `new TextEncoder().encode(texto).length`.
2. Explique, byte a byte, por que `"é"` em UTF-8 lido como Latin-1 vira `"Ã©"`.
3. Qual o resultado de `"🎮".length`, `[..."🎮"].length` e da função `contar` da nota pro mesmo texto?
4. Dois jogadores se cadastram com o nick "José", e o sistema deixou os dois passarem pela regra de nick único. Qual a causa provável, e como corrigir?
5. Ordene `["Óscar", "beto", "Ana", "álvaro"]` como um brasileiro esperaria. Que chamada faz isso?

> [!success]- Gabarito
> 1. (a) 3; (b) 6 (`ç` e `ã` têm 2 bytes cada); (c) 4.
> 2. O `é` (`U+00E9`) em UTF-8 são os bytes `C3 A9`. Lidos como Latin-1, `C3` é `Ã` e `A9` é `©`.
> 3. 2, 1 e 1.
> 4. Um deles foi digitado com o `é` decomposto (`e` + acento combinante). Normalize com `normalize("NFC")` antes de salvar e de comparar (e, de preferência, compare sem diferenciar maiúsculas).
> 5. `["Ana", "álvaro", "beto", "Óscar"]`, com `lista.sort((a, b) => a.localeCompare(b, "pt-BR"))`.

## Me teste

> [!question]- Qual a diferença entre Unicode e UTF-8?
> Unicode é o catálogo que dá um número (ponto de código) a cada caractere; UTF-8 é uma forma de codificar esses números em bytes.

> [!question]- Por que um texto em UTF-8 aparece com "Ã§" e "Ã£"?
> Porque foi lido como Latin-1 ou Windows-1252: cada byte dos caracteres de 2 bytes vira um caractere separado.

> [!question]- Por que `"😀".length` é 2 em JavaScript?
> Porque as strings do JS usam UTF-16, e caracteres acima de `U+FFFF` ocupam duas unidades de 16 bits.

> [!question]- Como os métodos vistos em [[Strings]] podem quebrar textos com emojis?
> Métodos que trabalham com índices e `.length` (como `slice` e `substring`) contam unidades UTF-16 e podem cortar um emoji ao meio.

> [!question]+ Qual a forma correta de ordenar nomes com acentos em português?
> - a) `nomes.sort()`
> - b) `nomes.sort((a, b) => a.localeCompare(b, "pt-BR"))`
> - c) `nomes.sort((a, b) => a.length - b.length)`
> - d) `nomes.reverse()`
>
> > [!check]- Resposta
> > **b)** O `localeCompare` segue as regras do idioma. O `sort()` padrão (a) compara pontos de código e coloca as letras acentuadas depois do `Z`.

## Conexões

**Antes:** [[Binário e Hexadecimal]], [[Strings]] · **Depois:** [[Ponto Flutuante]] · **Relacionados:** [[Regex]], [[Validação com Zod]], [[Upload de Arquivos]]
