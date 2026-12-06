---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[YAML]]"
  - "[[Ler e Escrever Arquivos]]"
proximo: "[[XML, BSON e Protocol Buffers]]"
relacionados:
  - "[[Strings]]"
  - "[[Unicode e UTF-8]]"
  - "[[Validação com Zod]]"
tags:
  - programacao/formatos
nivel: escrito
revisado:
---

# CSV

> [!abstract] Por que isso importa
> "Dá pra exportar pra Excel?" é um dos pedidos mais comuns de qualquer usuário de sistema, e "importar a planilha do cliente" é tarefa clássica de júnior. Parece trivial: separar por vírgula. Aí aparece um nome com vírgula, um endereço com aspas, um "São Paulo" que vira "SÃ£o Paulo" no Excel, e o arquivo quebra. CSV é simples só até o primeiro dado real.

**Ao final, você consegue:**
- explicar as regras do CSV, inclusive como ele trata vírgula, aspas e quebra de linha dentro do valor;
- exportar e importar CSV com uma biblioteca, em vez de `split(",")`;
- gerar um CSV que abre certo no Excel brasileiro, com acento e separador corretos.

## Planilha em texto puro

O gancho: CSV (*comma-separated values*) é uma **planilha escrita em texto**: cada linha é uma linha da planilha, e as vírgulas são as divisórias entre as colunas. A primeira linha costuma ser o cabeçalho.

```csv
id,nick,jogo,rank
7,Sova_do_Sul,valorant,Ouro 2
12,Mid_or_Feed,lol,Platina 4
```

Simples. O problema aparece quando o **valor** contém o separador:

```csv
id,nick,bio
7,Sova_do_Sul,"Jogo à noite, prefiro ranqueada"
8,Joao,"Ele disse ""bora"" e sumiu"
9,Ana,"Primeira linha
segunda linha"
```

As três regras que resolvem tudo:
1. Valor com vírgula, aspas ou quebra de linha vai **entre aspas**.
2. Aspas dentro do valor viram **aspas duplas** (`""`).
3. Uma quebra de linha **dentro das aspas** faz parte do valor, não termina a linha.

## Não use split(",")

```ts
// Quebra na primeira bio com vírgula
const colunas = linha.split(","); // "Jogo à noite" e " prefiro ranqueada" viram duas colunas
```

O `split` ignora as três regras. Use uma biblioteca que as conhece, como a `csv-parse` / `csv-stringify` (pacote `csv`):

```ts
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";

// Ler: cada linha vira um objeto, com as chaves do cabeçalho
const linhas = parse(textoDoArquivo, { columns: true, skip_empty_lines: true, trim: true });
// [{ id: "7", nick: "Sova_do_Sul", bio: "Jogo à noite, prefiro ranqueada" }, ...]

// Escrever: a biblioteca coloca as aspas onde precisa
const csv = stringify(jogadores, { header: true, columns: ["id", "nick", "rank"] });
```

Repare que o `id` voltou como `"7"`: no CSV **tudo é texto**, não existe tipo. Converta e valide depois de ler, porque uma planilha editada à mão traz de tudo ([[Validação com Zod]] com `z.coerce.number()`).

> [!warning] Erro comum
> Confiar que a planilha do cliente veio certa. CSV de usuário traz linha em branco no fim, espaço antes do valor, coluna a mais, data em três formatos diferentes. Valide linha por linha e devolva um relatório ("linha 14: rank vazio") em vez de quebrar na primeira linha ruim ou, pior, importar lixo em silêncio.

## O CSV que abre certo no Excel brasileiro

Dois problemas fazem o arquivo abrir "quebrado" no Excel em português:

**Acentos viram lixo** ("SÃ£o Paulo"). O Excel não sabe que o arquivo é UTF-8 se não houver uma marca no começo. A solução é começar o arquivo com o **BOM**, um caractere invisível que avisa a codificação ([[Unicode e UTF-8]]):

```ts
await writeFile("jogadores.csv", "﻿" + csv, "utf-8");
```

**Tudo numa coluna só.** No Brasil, a vírgula é o separador decimal, então o Excel em português espera **ponto e vírgula** como separador de colunas:

```ts
const csv = stringify(jogadores, { header: true, delimiter: ";" });
```

Pra arquivos que vão pra outro sistema (não pra pessoa abrir no Excel), fique no padrão: vírgula, UTF-8, sem BOM. Pra exportar pra usuário brasileiro abrir no Excel: ponto e vírgula e BOM.

> [!info]- Aprofundamento: arquivos grandes
> As versões `/sync` leem o arquivo inteiro na memória. Pra um CSV de 2 GB, use a versão com streams (`csv-parse` sem o `/sync`), que lê linha por linha sem carregar tudo, combinada com `createReadStream`.

## Resumo

- CSV é uma planilha em texto: linhas são linhas, vírgulas separam as colunas, e a primeira linha é o cabeçalho.
- Valor com vírgula, aspas ou quebra de linha vai entre aspas; aspas internas viram `""`.
- Nunca `split(",")`: use uma biblioteca que conhece as regras.
- Tudo no CSV é texto: converta e valide cada linha depois de ler.
- Pro Excel brasileiro: ponto e vírgula como separador e BOM no começo do arquivo.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/csv`, fora do repositório de estudos (você vai instalar o pacote `csv`).

**Desafio (35 min).** Escreva um script que lê um `jogadores.csv` (crie um com 6 linhas, incluindo uma bio com vírgula, uma com aspas, uma com acento e uma linha com rank vazio), valida cada linha com Zod e gera dois arquivos: `validos.csv` (pronto pra abrir no Excel brasileiro) e `erros.txt` (uma linha por problema, com o número da linha original).

> [!todo] Pronto quando
> - a bio com vírgula e a bio com aspas chegam inteiras no `validos.csv`;
> - o `validos.csv` abre no Excel com os acentos certos e cada coluna no lugar;
> - a linha com rank vazio aparece no `erros.txt` com o número dela;
> - nenhum `split(",")` no código.

> [!tip]- Dica
> O número da linha no arquivo é o índice no array **mais 2**: mais 1 porque o índice começa em 0, e mais 1 por causa do cabeçalho. Se o Excel não estiver instalado, abra no LibreOffice Calc, que tem a mesma pegadinha de separador.

> [!success]- Solução
> ```ts
> import { readFile, writeFile } from "node:fs/promises";
> import { parse } from "csv-parse/sync";
> import { stringify } from "csv-stringify/sync";
> import { z } from "zod";
>
> const Jogador = z.object({
>   id: z.coerce.number().int().positive(),
>   nick: z.string().trim().min(1, "nick vazio"),
>   rank: z.string().trim().min(1, "rank vazio"),
>   bio: z.string().trim().default(""),
> });
>
> const linhas: unknown[] = parse(await readFile("jogadores.csv", "utf-8"), { columns: true, skip_empty_lines: true });
> const validos: z.infer<typeof Jogador>[] = [];
> const erros: string[] = [];
>
> linhas.forEach((linha, i) => {
>   const r = Jogador.safeParse(linha);
>   if (r.success) validos.push(r.data);
>   else erros.push(`linha ${i + 2}: ${r.error.issues.map((p) => p.message).join(", ")}`);
> });
>
> await writeFile("validos.csv", "﻿" + stringify(validos, { header: true, delimiter: ";" }), "utf-8");
> await writeFile("erros.txt", erros.join("\n"), "utf-8");
> console.log(`${validos.length} válidos, ${erros.length} com erro`);
> ```
> O erro mais comum é esquecer o BOM e achar que o problema dos acentos é do código: o arquivo está certo em UTF-8, é o Excel que não sabe.

## Me teste

> [!question]- Como o CSV representa um valor que contém vírgula?
> Colocando o valor entre aspas duplas. Se o valor também tiver aspas, cada aspa interna vira duas (`""`).

> [!question]- Por que não ler CSV com `split(",")`?
> Porque ele quebra valores que contêm vírgula dentro de aspas, não entende aspas duplicadas nem quebras de linha dentro de um valor.

> [!question]- Por que um CSV correto abre com os acentos quebrados no Excel?
> Porque o Excel não detecta UTF-8 sozinho; sem o BOM no começo do arquivo, ele lê com outra codificação. E no Excel em português, o separador esperado é ponto e vírgula.

> [!question]- Que ideia de [[Validação com Zod]] resolve o fato de tudo no CSV ser texto?
> O `z.coerce.number()` converte o texto em número e valida ao mesmo tempo, e o `safeParse` permite juntar os erros de cada linha num relatório em vez de quebrar na primeira.

> [!question]+ Como fica no CSV o valor `Ele disse "oi", e saiu`?
> - a) `Ele disse "oi", e saiu`
> - b) `"Ele disse "oi", e saiu"`
> - c) `"Ele disse ""oi"", e saiu"`
> - d) `Ele disse \"oi\"\, e saiu`
>
> > [!check]- Resposta
> > **c)** Tem vírgula, então vai entre aspas; e cada aspa interna é duplicada. Sem aspas (a), a vírgula quebraria a coluna; em (b), as aspas internas fechariam o valor antes da hora; CSV não usa barra invertida (d).

## Conexões

**Antes:** [[YAML]], [[Ler e Escrever Arquivos]] · **Depois:** [[XML, BSON e Protocol Buffers]] · **Relacionados:** [[Strings]], [[Unicode e UTF-8]], [[Validação com Zod]]
