---
tipo: nota
importancia: media
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Strings]]"
proximo: "[[SSH]]"
relacionados:
  - "[[Bash]]"
  - "[[VS Code]]"
  - "[[PowerShell]]"
projeto:
  - "[[Site de Roadmap para o Vault de Estudos]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Regex

> [!abstract] Por que isso importa
> Um dia o time decide trocar o formato das datas de `2026-10-27` pra `27/10/2026` em trezentos arquivos. Outro dia, um formulário aceita `abc88000-000xyz` como CEP válido e o bug chega em produção. Nos dois casos a ferramenta é a regex: uma linha resolve a troca em massa, e duas âncoras esquecidas explicam o bug. Ela aparece em validação, no "buscar e substituir" do editor, no `grep` do terminal e em pergunta de entrevista.

**Ao final, você consegue:**
- escrever uma regex que valida um campo inteiro, como CEP ou hora, sem deixar passar lixo em volta;
- reorganizar textos em massa com grupos de captura e `$1`, no código e no VS Code;
- usar regex em JavaScript com `test`, `replace` e `matchAll` sem cair nas pegadinhas das flags.

## Um padrão se monta como uma frase

**Regex** (expressão regular) é uma mini-linguagem pra descrever **padrões de texto**. Você não procura "88000-000", procura "qualquer coisa que pareça um CEP". Pra montar um padrão, diga em voz alta o que quer: "do começo, cinco dígitos, um hífen, três dígitos, e acabou".

```text
^\d{5}-\d{3}$
^        do começo
\d{5}    cinco dígitos
-        um hífen (letras e símbolos comuns casam com eles mesmos)
\d{3}    três dígitos
$        e acabou
```

Quase tudo do dia a dia cabe em **quatro peças**: que tipo de caractere, quantas vezes, começo e fim, e captura. Deixe o [regex101.com](https://regex101.com) aberto enquanto lê: ele explica cada pedaço do padrão e mostra o que casou.

## Que tipo e quantas vezes

As **classes** dizem "um caractere deste tipo", sem dizer qual:

```text
\d      um dígito (0 a 9)             \D   qualquer coisa que NÃO seja dígito
\w      letra, número ou _            \W   o oposto
\s      espaço, tab ou quebra         \S   o oposto
.       QUALQUER caractere (menos quebra de linha)
[abc]   a, b ou c            [a-z]   uma letra minúscula
[^0-9]  qualquer coisa que NÃO seja dígito (o ^ dentro dos colchetes inverte)
```

Logo depois de um caractere ou classe vem o **quantificador**, que diz quantas vezes ele aparece:

```text
+       um ou mais            *       zero ou mais
?       zero ou um (opcional) {3}     exatamente 3      {2,5}   de 2 a 5
```

Então `\d+` é "um ou mais dígitos" e `-?` é "um hífen, se tiver".

> [!warning] Erro comum
> O ponto. Você quer achar `site.com`, escreve `site.com`, e também casa `siteXcom`: o `.` é "qualquer caractere". Pra um ponto de verdade, **escape** com barra: `site\.com`. O mesmo vale pros outros símbolos especiais: `\(`, `\$`, `\?`, `\+`, `\[`.

E os quantificadores são **gulosos**: pegam o máximo possível. Em `<b>um</b> e <b>dois</b>`, o padrão `<b>.*</b>` casa o texto **inteiro**, do primeiro `<b>` ao último `</b>`. Com um `?` depois, a versão **preguiçosa** para na primeira chance: `<b>.*?</b>` casa `<b>um</b>` e `<b>dois</b>` separados.

> [!warning] Erro comum
> Achar que `\w` pega qualquer letra. Em JavaScript, `\w` é só `[A-Za-z0-9_]`: não casa `ç` nem `é`, então `/^\w+$/` recusa "João". Pra nomes em português, use `\p{L}` (qualquer letra, de qualquer idioma) com a flag `u`: `/^\p{L}+$/u`.

## Validar é diferente de buscar

As **âncoras** não casam caractere nenhum: marcam **posições**. `^` é o início, `$` é o fim, `\b` é a borda de uma palavra. E aqui está o erro de validação mais comum que existe:

```js
/\d{5}-\d{3}/.test("abc88000-000xyz");    // true: achou um CEP no meio do texto
/^\d{5}-\d{3}$/.test("abc88000-000xyz");  // false: o texto INTEIRO não é um CEP
/^\d{5}-\d{3}$/.test("88000-000");        // true
```

Sem âncoras, a regex procura o padrão **em qualquer lugar**. Pra buscar num log, é isso que você quer. Pra **validar** um campo, você quer que o texto todo seja o padrão: toda regex de validação começa com `^` e termina com `$`.

E o `\b` resolve outra busca clássica: `\bnome\b` acha a variável `nome`, mas não o `nome` dentro de `sobrenome`.

## Capturar e reorganizar

Os **parênteses** agrupam (pra aplicar um quantificador a vários caracteres) e **capturam** (guardam o pedaço que casou, pra usar depois). Cada par vira um grupo numerado, da esquerda pra direita.

```js
const texto = "Entrega em 2026-10-27, revisão em 2026-11-03";
const br = texto.replace(/(\d{4})-(\d{2})-(\d{2})/g, "$3/$2/$1");
// $1 = ano, $2 = mês, $3 = dia; o g troca todas, não só a primeira
console.log(br); // "Entrega em 27/10/2026, revisão em 03/11/2026"
```

Na substituição, você monta os pedaços na ordem que quiser. O mesmo funciona no VS Code: `Ctrl + Shift + H` abre o substituir em todos os arquivos; ligue o botão `.*` (ou `Alt + R`), coloque o padrão em cima e `$3/$2/$1` embaixo. É a migração dos trezentos arquivos, em segundos.

Duas variações: `a|b` é "a **ou** b", e `(?:...)` agrupa **sem** capturar, pra quando você só precisa do agrupamento. Em `^(?:\d{3}\.){2}\d{3}$`, o grupo repete "três dígitos e um ponto" duas vezes, sem virar `$1`.

## Regex no JavaScript

Escreva a regex entre barras, com as **flags** depois: `i` ignora maiúsculas e minúsculas, `g` pega todas as ocorrências, `m` faz `^` e `$` valerem pra cada linha, `u` liga o suporte completo a Unicode. Os três métodos que você mais vai usar:

```js
/^\d{5}-\d{3}$/.test(cep);                   // validar: devolve true ou false
texto.replace(/\s+/g, " ");                  // substituir: troca qualquer sequência de espaços por um
for (const m of log.matchAll(/pedido #(\d+)/g)) {
  console.log(m[1]);                         // extrair: m[0] é o trecho inteiro, m[1] o grupo 1
}
```

> [!warning] Erro comum
> Esquecer o `g` no `matchAll` dá `TypeError: String.prototype.matchAll called with a non-global RegExp argument`. E o contrário também morde: uma regex **com** `g` guardada numa constante e usada várias vezes no `.test()` lembra onde parou (a propriedade `lastIndex`) e alterna `true` e `false` pro mesmo texto. Pra validar, não use `g`.

Se precisar montar a regex a partir de uma string, com `new RegExp("\\d+")`, a barra vai **dobrada**, porque a string também usa `\`. Na forma entre barras (`/\d+/`), não.

E um conselho de método: **não escreva o padrão inteiro de uma vez**. Comece pelo pedaço mais simples, teste no regex101, e vá acrescentando. Regex que nasce pronta nasce errada.

> [!info]- Aprofundamento: por que não validar e-mail com regex complicada
> Um padrão simples como `^[^\s@]+@[^\s@]+\.[^\s@]+$` ("algo, arroba, algo, ponto, algo, sem espaços") pega os erros de digitação reais. As regras completas de e-mail são tão complexas que nenhuma regex razoável cobre todas. Na prática, valide o básico e mande um e-mail de confirmação: é o único jeito de saber se o endereço existe.

## Resumo

- Pra **validar**, sempre `^` no começo e `$` no fim; sem eles, a regex aceita o padrão no meio de qualquer lixo.
- Quatro peças: classes (`\d`, `[a-z]`, `.`), quantificadores (`+`, `*`, `?`, `{n}`), âncoras (`^`, `$`, `\b`) e grupos (`( )`).
- O `.` é qualquer caractere (ponto de verdade é `\.`), e `.*` é guloso (`.*?` para no primeiro).
- Grupos viram `$1`, `$2` na substituição, no código e no VS Code.
- `g` pra substituir e extrair tudo; sem `g` pra validar com `.test()`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/regex/`.

**Desafio (35 min).** Escreva um contador de perguntas pro seu vault, em `praticas/regex/contar.ts`. Ele recebe uma pasta, lê todos os `.md` dela (subpastas incluídas) e mostra uma tabela com cada nota, quantas perguntas do Me teste ela tem (linhas que começam com `> [!question]-` ou `> [!question]+`) e o valor da propriedade `tempo:`. Ordene da que tem mais perguntas pra que tem menos e, no fim, liste as notas com menos de 3 perguntas.

```bash
npx tsx contar.ts "/c/Users/voce/Documents/Obsidian Vault/estudos/Programação"
```

> [!todo] Pronto quando
> - a tabela mostra nota, número de perguntas e tempo, ordenada do maior pro menor;
> - as alternativas da múltipla escolha e o `> > [!check]` não entram na contagem;
> - uma nota sem `tempo:` aparece com `-` em vez de quebrar o script.

> [!tip]- Dica
> `readdir(pasta, { recursive: true })` devolve os caminhos de todas as subpastas. Uma regex com `^` e a flag `m` olha linha por linha; com `g`, o `matchAll` acha todas. Pra propriedade, uma regex **sem** `g` e o `match`, que devolve `null` quando não acha.

> [!success]- Solução
> ```ts
> // contar.ts — rode com: npx tsx contar.ts <pasta>
> import { readdir, readFile } from "node:fs/promises";
> import path from "node:path";
>
> const pasta = process.argv[2] ?? ".";
> const PERGUNTA = /^> \[!question\][+-] /gm; // começo de linha, "> [!question]", + ou -, espaço
> const TEMPO = /^tempo: (.+)$/m;             // sem g: só a primeira; o grupo pega o valor
>
> const arquivos = (await readdir(pasta, { recursive: true })).filter((f) => f.endsWith(".md"));
> const linhas: { nota: string; perguntas: number; tempo: string }[] = [];
>
> for (const arq of arquivos) {
>   const texto = await readFile(path.join(pasta, arq), "utf-8");
>   linhas.push({
>     nota: path.basename(arq, ".md"),
>     perguntas: [...texto.matchAll(PERGUNTA)].length,
>     tempo: texto.match(TEMPO)?.[1]?.trim() ?? "-", // null quando não acha: vira "-"
>   });
> }
>
> linhas.sort((a, b) => b.perguntas - a.perguntas);
> console.table(linhas);
> console.log("Com menos de 3 perguntas:", linhas.filter((l) => l.perguntas < 3).map((l) => l.nota));
> ```
> O `^` com a flag `m` garante que só conta linhas que **começam** com `> [!question]`, por isso o `> > [!check]` fica de fora. Quando a nota não tem `tempo:`, o `match` devolve `null` e o `?.` transforma isso em `-` sem quebrar. O erro mais comum é esquecer de escapar os colchetes: sem a barra, `[!question]` vira uma classe ("um caractere entre `!`, `q`, `u`...") e a contagem dá zero.

No [[Site de Roadmap para o Vault de Estudos]], o parser de Markdown da Fase 2 vai ler linhas como `- [x] [[Terminal]]` com uma regex deste tipo: `/^- \[( |x)\] \[\[([^\]|]+)/gm`, em que o grupo 1 diz se o tópico está feito e o grupo 2 traz o nome dele.

## Me teste

> [!question]- Por que `^\d{5}-\d{3}$` precisa do `^` e do `$`?
> Sem as âncoras, a regex aceita um CEP no meio de qualquer texto, como `abc88000-000xyz`. Com elas, o texto inteiro precisa ser o CEP, que é o que uma validação quer.

> [!question]- Como trocar todas as datas `2026-10-27` por `27/10/2026` num texto?
> `texto.replace(/(\d{4})-(\d{2})-(\d{2})/g, "$3/$2/$1")`. Cada parêntese captura um pedaço (ano, mês, dia), a substituição remonta na ordem nova, e o `g` troca todas as ocorrências.

> [!question]- Escreva um padrão pra hora `HH:MM`, de 00:00 a 23:59.
> `^([01]\d|2[0-3]):[0-5]\d$`. As horas são "0 ou 1 seguido de qualquer dígito" ou "2 seguido de 0 a 3"; os minutos são "0 a 5 seguido de qualquer dígito".

> [!question]- Por que `/^\w+$/` recusa o nome "João"?
> Porque em JavaScript `\w` é só `[A-Za-z0-9_]`, sem letras acentuadas. Use `/^\p{L}+$/u`, que aceita qualquer letra com a flag `u`.

> [!question]+ No texto `<b>um</b> e <b>dois</b>`, o que `<b>.*</b>` casa?
> - a) `<b>um</b>`
> - b) `um` e `dois`, separados
> - c) `<b>um</b> e <b>dois</b>`, inteiro
> - d) Nada, porque `.` não casa `<`
>
> > [!check]- Resposta
> > **c)** O `.*` é guloso: pega o máximo possível e vai até o último `</b>`. A a) é o que a versão preguiçosa `<b>.*?</b>` faria na primeira ocorrência.

> [!question]+ Qual padrão casa `site.com` mas **não** `siteXcom`?
> - a) `site\.com`
> - b) `site.com`
> - c) `site.*com`
> - d) `site?com`
>
> > [!check]- Resposta
> > **a)** Escapado, o `\.` é um ponto literal. A b) é a armadilha: o `.` sozinho casa qualquer caractere, inclusive o `X`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `.` | Qualquer caractere (menos quebra de linha) |
| `\d` / `\w` / `\s` | Dígito / letra-número-_ (sem acento) / espaço |
| `[a-z]` / `[^0-9]` | Um caractere da lista / fora da lista |
| `^` / `$` / `\b` | Início / fim / borda de palavra |
| `*` / `+` / `?` | Zero ou mais / um ou mais / opcional |
| `{n}` / `{n,m}` | Exatamente n / de n a m |
| `.*?` | Versão preguiçosa |
| `( )` / `(?: )` / `a\|b` | Grupo que captura / que não captura / ou |
| `$1`, `$2` | Grupos na substituição |
| flags `g` `i` `m` `u` | Todas / sem caixa / por linha / Unicode |

- [MDN: Expressões regulares](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Regular_expressions): o guia oficial pro JavaScript, em português, com todos os métodos e flags.

## Conexões

**Antes:** [[Strings]] · **Depois:** [[SSH]] · **Relacionados:** [[Bash]], [[VS Code]], [[PowerShell]] · **Projeto:** [[Site de Roadmap para o Vault de Estudos]]
