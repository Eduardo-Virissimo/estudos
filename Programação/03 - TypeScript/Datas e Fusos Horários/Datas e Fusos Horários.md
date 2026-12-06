---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[null e undefined]]"
relacionados:
  - "[[JSON]]"
  - "[[Ler e Escrever Arquivos]]"
  - "[[PostgreSQL]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Datas e Fusos Horários

> [!abstract] Por que isso importa
> Quase todo sistema tem data: prazo de tarefa, data do pedido, validade de um token. E bug de fuso é um clássico de produção: o relatório que some com as vendas das últimas três horas do dia, a tarefa que aparece como "atrasada" um dia antes. Com uma regra e três armadilhas na cabeça, você evita quase todos eles e sabe explicar o porquê numa revisão de código.

**Ao final, você consegue:**
- guardar datas em UTC no formato ISO 8601 e mostrá-las no fuso e no idioma de quem lê, com `Intl.DateTimeFormat`;
- calcular diferenças e prazos com milissegundos, sem montar data na mão;
- reconhecer as três armadilhas do `Date`: mês começando em 0, `toISOString()` mudando o dia à noite e texto sem fuso.

## Um instante é um só, o relógio é que muda

O seu gerenciador de tarefas grava a data de conclusão com `new Date().toISOString().slice(0, 10)`. Funciona o dia todo, mas uma tarefa concluída às 22h aparece como sendo do dia **seguinte**. Não tem erro no código. Pra entender o bug, você precisa saber o que um `Date` é por dentro.

Um `Date` guarda **um número só**: quantos milissegundos se passaram desde 1º de janeiro de 1970, meia-noite, em **UTC**. UTC é o relógio de referência do mundo, sem fuso e sem horário de verão.

```ts
const agora = new Date();
agora.getTime();     // 1794763800000 (o número)
Date.now();          // o mesmo número, sem criar um objeto
agora.toISOString(); // "2026-11-15T17:30:00.000Z" (o Z quer dizer "em UTC")
```

O `Date` **não sabe** em que fuso está: ele é só um número. Pense num gol transmitido ao vivo: acontece num instante só, mas o relógio marca 14h30 em Brasília e 17h30 em Lisboa. O fuso só entra quando você pede pra **mostrar**.

Como é tudo número, comparar e calcular é fazer conta:

```ts
const inicio = new Date("2026-11-15T10:00:00Z");
const fim = new Date("2026-11-15T12:30:00Z");

fim > inicio;                                                // true
const minutos = (fim.getTime() - inicio.getTime()) / 60_000; // 150

const UM_DIA_MS = 24 * 60 * 60 * 1000;
const prazo = new Date(inicio.getTime() + 3 * UM_DIA_MS);    // daqui a 3 dias
```

> [!warning] Erro comum
> Comparar datas com `===`. `inicio === new Date(inicio)` dá `false`, mesmo sendo o mesmo instante, porque são **dois objetos diferentes** (as referências de [[Objetos e Arrays no JavaScript]]). Pra saber se é o mesmo instante, compare os números: `a.getTime() === b.getTime()`.

## Guarde em ISO, mostre no fuso de quem lê

Esta é a regra de ouro: **guarde e calcule em UTC, no formato ISO 8601; converta pro fuso de quem lê só na hora de mostrar.**

```text
2026-11-15                    só a data
2026-11-15T14:30:00Z          um instante em UTC
2026-11-15T14:30:00-03:00     um instante dito no horário de Brasília (= 17:30Z)
```

O ISO ordena certo como texto (ordem alfabética é ordem cronológica), todo banco e toda linguagem entendem, e não é ambíguo. É ele que vai pro [[JSON]] e pro banco. Na hora de mostrar, use o `Intl.DateTimeFormat`, que já vem no JavaScript:

```ts
const data = new Date("2026-11-15T17:30:00Z");

new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
}).format(data);
// "15 de novembro de 2026 às 14:30"

data.toLocaleDateString("pt-BR"); // "15/11/2026" (atalho: usa o fuso do computador)
```

Pra frases como "ontem" ou "em 3 dias", existe o `Intl.RelativeTimeFormat`. Junto com a conta em milissegundos, ele resolve o prazo de uma tarefa:

```ts
function descreverPrazo(prazoISO: string, agora = new Date()): string {
  const dias = Math.round((new Date(prazoISO).getTime() - agora.getTime()) / 86_400_000);
  return new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" }).format(dias, "day");
}

descreverPrazo("2026-11-18T12:00:00-03:00", new Date("2026-11-15T12:00:00-03:00")); // "em 3 dias"
// com numeric: "auto": -1 vira "ontem", 0 vira "hoje", -2 vira "anteontem"
```

O fluxo inteiro: a data **entra** em ISO com fuso, a **conta** é em milissegundos e só a **saída** é humana.

> [!warning] Erro comum
> Guardar a data já formatada, como `"15/11/2026"`. Como texto não ordena ("05/12" vem antes de "15/11"), não dá pra calcular e é ambíguo: `05/11/2026` é 5 de novembro no Brasil e 11 de maio nos Estados Unidos. Formatado é só pra tela.

## As três armadilhas do Date

O `Date` foi criado às pressas em 1995, copiando uma biblioteca do Java, e carrega decisões ruins até hoje. Três pegam todo mundo.

**Primeira: o mês começa em zero.** Janeiro é 0, dezembro é 11. Só o mês: o dia começa em 1.

```ts
new Date(2026, 10, 15); // 15 de NOVEMBRO
new Date().getMonth();  // em novembro, devolve 10
```

**Segunda: o `toISOString()` muda de dia à noite.** É o bug da tarefa das 22h. O `toISOString` sempre mostra o instante em UTC, que está 3 horas à frente de Brasília. Entre 21h e meia-noite, em UTC já é o dia seguinte:

```ts
// Às 22h do dia 15 em Brasília, em UTC já é 1h do dia 16:
new Date().toISOString().slice(0, 10); // "2026-11-16"

// O "hoje" no horário local, montado com as peças locais:
function hojeLocal(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; // +1: primeira armadilha
}
```

**Terceira: texto sem fuso é ambíguo.**

```ts
new Date("2026-11-15T14:30:00Z");      // exato, em UTC
new Date("2026-11-15T14:30:00-03:00"); // exato, com fuso
new Date("2026-11-15");                // meia-noite UTC = 21h do dia 14 em Brasília
new Date("2026-11-15T10:00");          // sem Z: horário LOCAL do computador
```

Uma data sozinha vira UTC; data e hora sem `Z` vira horário local. Ninguém lembra disso de cabeça, então não dependa: **sempre escreva o fuso**, com `Z` ou `-03:00`.

> [!warning] Erro comum
> Achar que texto inválido dá erro. `new Date("31/12/2026")` não lança nada: devolve um `Date` inválido, cujo `getTime()` é `NaN`. Toda data que vem de fora (argumento, formulário, API) precisa ser conferida com `Number.isNaN(d.getTime())`.

> [!info]- Aprofundamento: quando usar uma biblioteca
> Pra somar meses, criar recorrências ou trabalhar com fusos de vários países, use **date-fns** ou **Luxon**. Em lugares com horário de verão, somar 24 horas não é o mesmo que somar um dia: no dia da mudança, o dia tem 23 ou 25 horas. O substituto nativo do `Date` é a API **`Temporal`**, criada pra corrigir esses problemas; confira se a sua versão do Node já tem antes de usar.

## Resumo

- Guarde e calcule em UTC, no formato ISO; mostre com `Intl.DateTimeFormat`, no fuso de quem lê.
- Um `Date` é só um número (milissegundos desde 1970 em UTC); o fuso só existe na hora de mostrar.
- O mês começa em 0.
- `toISOString()` dá o dia em UTC: depois das 21h em Brasília, já é amanhã.
- Sempre escreva o fuso nas datas em texto (`Z` ou `-03:00`) e confira data inválida com `Number.isNaN(d.getTime())`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/prazo/`.

**Desafio (45 min).** Crie em `praticas/prazo/prazo.ts` uma calculadora de prazos pro terminal. Ela recebe uma data ISO por argumento (`npx tsx prazo.ts 2026-12-25T00:00:00-03:00`) e mostra: a data por extenso em português, no fuso de São Paulo; o prazo relativo ("em 40 dias", "ontem"); e o mesmo instante no horário de Tóquio (`timeZone: "Asia/Tokyo"`). Data inválida ou ausente mostra uma mensagem de erro e termina com código de saída `1`.

> [!todo] Pronto quando
> - uma data futura e uma passada mostram o relativo certo;
> - `npx tsx prazo.ts 31/12/2026` mostra um erro claro e `echo $?` dá `1`;
> - o horário de Tóquio sai 12 horas à frente do de Brasília.

> [!tip]- Dica
> Pegue o argumento com `process.argv[2]`. Crie o `Date`, confira o `NaN` primeiro e só depois formate. Pra Tóquio, é o mesmo `Intl.DateTimeFormat` com outro `timeZone`.

> [!success]- Solução
> ```ts
> // prazo.ts — rode com: npx tsx prazo.ts 2026-12-25T00:00:00-03:00
> const entrada = process.argv[2];
> const data = new Date(entrada ?? "");
>
> if (Number.isNaN(data.getTime())) {
>   console.error(`Data inválida: "${entrada ?? ""}". Use ISO, ex.: 2026-12-25T00:00:00-03:00`);
>   process.exit(1);
> }
>
> const formatar = (timeZone: string) =>
>   new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short", timeZone }).format(data);
>
> const dias = Math.round((data.getTime() - Date.now()) / 86_400_000);
> const relativo = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" }).format(dias, "day");
>
> console.log(`Data:    ${formatar("America/Sao_Paulo")}`);
> console.log(`Prazo:   ${relativo}`);
> console.log(`Tóquio:  ${formatar("Asia/Tokyo")}`);
> ```
> Funciona porque a entrada já vem com fuso, a conta é em milissegundos e o fuso só aparece na formatação. O erro mais comum é aceitar `2026-12-25` sem hora: vira meia-noite UTC e, em Brasília, a data mostrada é o dia 24.

No [[Gerenciador de Tarefas no Terminal]], o extra de prazo (`--prazo 2026-12-01`) e o aviso de tarefas atrasadas usam exatamente esta regra: guardar ISO, calcular em milissegundos, mostrar com `Intl`.

## Me teste

> [!question]- Qual a regra de ouro pra datas?
> Guardar e calcular em UTC, no formato ISO 8601, e converter pro fuso de quem lê só na hora de mostrar.

> [!question]- O que um `Date` guarda por dentro?
> Um número: os milissegundos desde 1º de janeiro de 1970, meia-noite, em UTC. O fuso só é aplicado na exibição.

> [!question]- Por que não guardar a data como `"15/11/2026"`?
> Porque como texto não ordena, não dá pra calcular e é ambígua: no formato americano, seria outro dia. Formatado é só pra tela.

> [!question]- Como saber se `new Date(textoDoUsuario)` deu certo?
> Conferindo `Number.isNaN(d.getTime())`. Texto inválido não lança erro: gera um `Date` inválido, cujo número é `NaN`.

> [!question]+ Que data é `new Date(2026, 10, 15)`?
> - a) 15 de outubro de 2026
> - b) 10 de novembro de 2026
> - c) 15 de dezembro de 2026
> - d) 15 de novembro de 2026
>
> > [!check]- Resposta
> > **d)** No `Date`, o mês começa em 0 (janeiro = 0), então 10 é novembro. A a) é a confusão mais comum: contar o mês a partir de 1. O dia começa em 1 normalmente.

> [!question]+ Às 22h de 15/11 em São Paulo, o que `new Date().toISOString().slice(0, 10)` devolve?
> - a) `"2026-11-15"`
> - b) `"2026-11-16"`
> - c) `"15/11/2026"`
> - d) Depende do idioma do sistema
>
> > [!check]- Resposta
> > **b)** O `toISOString` usa UTC, que está 3 horas à frente de São Paulo: lá já é 1h do dia 16. A a) é o que todo mundo espera, e é por isso que o bug passa despercebido. Pro "hoje" local, monte com `getFullYear`, `getMonth() + 1` e `getDate`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `Date.now()` | O instante atual, em ms |
| `new Date("...Z")` | Cria a partir de um ISO com fuso |
| `d.toISOString()` | ISO em UTC (pra guardar) |
| `d.getTime()` | O número, pra comparar e calcular |
| `Number.isNaN(d.getTime())` | A data é inválida? |
| `new Intl.DateTimeFormat("pt-BR", {...}).format(d)` | Mostrar no fuso e idioma |
| `new Intl.RelativeTimeFormat("pt-BR").format(-3, "day")` | "há 3 dias" |

- [MDN: Date](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date): a referência completa, com a regra de como cada formato de texto é interpretado.
- [MDN: Intl.DateTimeFormat](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat): todas as opções de formatação, com exemplos.

## Conexões

**Antes:** [[Objetos e Arrays no JavaScript]] · **Depois:** [[null e undefined]] · **Relacionados:** [[JSON]], [[Ler e Escrever Arquivos]], [[PostgreSQL]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
