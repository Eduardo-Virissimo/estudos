---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Objetos e Arrays no JavaScript]]"
  - "[[HTTP]]"
proximo: "[[YAML]]"
relacionados:
  - "[[Ler e Escrever Arquivos]]"
  - "[[Validação com Zod]]"
  - "[[Datas e Fusos Horários]]"
  - "[[Fetch API]]"
  - "[[Servidor HTTP com Node.js]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Site de Roadmap para o Vault de Estudos]]"
tags:
  - programacao/formatos
nivel: escrito
revisado:
---

# JSON

> [!abstract] Por que isso importa
> Toda API que você vai consumir ou escrever conversa em JSON. O bug clássico do júnior não é esquecer a sintaxe: é o perfil que chega no front com `criadoEm` como texto e quebra o `getFullYear()`, o `fetch` que explode com `Unexpected token '<'` porque a API devolveu uma página HTML de erro, o `BigInt` que derruba a rota inteira. Saber o que o JSON aguenta e o que ele joga fora evita uma tarde inteira de depuração.

**Ao final, você consegue:**
- escrever e corrigir um JSON à mão, achando a vírgula sobrando ou a aspa simples pela mensagem de erro;
- ler JSON de fora com `JSON.parse` dentro de `try/catch`, tratando o resultado como `unknown` até validar;
- prever o que sai de um `JSON.stringify` com `Date`, `undefined`, `Map`, `Set` e `BigInt`, e converter antes de mandar.

## A sintaxe que não perdoa

JSON é texto que descreve dados com a cara de um objeto JavaScript, mas com regras bem mais duras. Ele tem só **seis tipos**: string, número, booleano, `null`, objeto e array. Não existe `undefined`, data, função, `NaN` nem comentário.

O exemplo que volta nesta nota é um perfil da [[Plataforma de Matchmaking para Duos em Jogos|Plataforma de Matchmaking]], como a API devolve:

```json
{
  "id": 7,
  "nick": "Sova_do_Sul",
  "rank": "Ouro 2",
  "disponivel": true,
  "discord": null,
  "jogos": ["valorant", "lol"],
  "criadoEm": "2026-03-10T14:30:00.000Z"
}
```

Repare no que é obrigatório: **chaves sempre entre aspas duplas**, strings só com aspas duplas, nenhuma vírgula depois do último item, e a data guardada como texto no formato ISO ([[Datas e Fusos Horários]]). Os erros de quem escreve JSON à mão, com a mensagem que o Node 22 mostra:

| Você escreveu | Mensagem do `JSON.parse` |
|---|---|
| `{'nick': 'Sova'}` (aspas simples) | `Expected property name or '}' in JSON at position 1` |
| `{"rank": "Ouro",}` (vírgula sobrando) | `Expected double-quoted property name in JSON at position 16` |
| `{"rank": "Ouro"} // comentário` | `Unexpected non-whitespace character after JSON` |
| `{"codigo": 007}` (zero à esquerda) | `Unexpected number in JSON` |
| texto vazio | `Unexpected end of JSON input` |

A **posição** na mensagem é o número do caractere (contando do zero) onde o parser desistiu. Vá direto nele: o problema está ali ou logo antes.

> [!warning] Erro comum
> Achar que o `package.json` ou o `tsconfig.json` provam que JSON aceita comentário. O `tsconfig.json` é lido por um parser tolerante do TypeScript (o formato se chama JSONC, "JSON com comentários"); o `package.json` não aceita. O `JSON.parse` nunca aceita.

## Ler: `JSON.parse` sem confiar no que chegou

`JSON.parse` transforma texto em valor. Duas coisas podem dar errado, e você trata as duas.

A primeira é o texto não ser JSON válido: um arquivo cortado, uma resposta HTML. Aí o `JSON.parse` **lança** um `SyntaxError` ([[Exceções e try-catch]]). A segunda é o texto ser válido, mas não ter o formato que você esperava. O TypeScript tipa o retorno como `any`, e `any` deixa você escrever `perfil.nick.toUpperCase()` sem reclamar, mesmo que `nick` nem exista.

```ts
import { z } from "zod";

const Perfil = z.object({
  id: z.number().int(),
  nick: z.string().min(1),
  jogos: z.array(z.string()),
  criadoEm: z.coerce.date(), // aceita o texto ISO e devolve um Date de verdade
});

function lerPerfil(texto: string) {
  let dados: unknown;               // unknown: o TypeScript obriga a conferir antes de usar
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new Error("Resposta não é um JSON válido");
  }
  const resultado = Perfil.safeParse(dados);
  if (!resultado.success) throw new Error("Perfil em formato inesperado");
  return resultado.data;            // tipo { id: number; nick: string; jogos: string[]; criadoEm: Date }
}
```

O exemplo mostrou o caminho completo: `try/catch` pro texto quebrado, **`unknown`** pra não usar nada às cegas e o [[Validação com Zod|Zod]] pra conferir o formato. De quebra, o `z.coerce.date()` devolveu a data como `Date`, que o JSON sozinho não sabe fazer. A versão "na mão", com type guard, está em [[Ler e Escrever Arquivos]].

> [!warning] Erro comum
> Escrever `const perfil: Perfil = JSON.parse(texto)` e achar que está tipado. Isso é só uma promessa sua pro compilador: nada foi conferido. Se a API mudar o nome de um campo, o erro aparece longe dali, como `Cannot read properties of undefined`.

## Escrever e mandar pela rede

`JSON.stringify` faz o caminho inverso: valor vira texto. O terceiro argumento é a **indentação**: sem ele, sai tudo numa linha (bom pra rede); com `2`, sai legível (bom pra arquivo e pra log que alguém vai ler).

```ts
JSON.stringify({ nick: "Sova", jogos: ["lol"] });          // '{"nick":"Sova","jogos":["lol"]}'
JSON.stringify({ nick: "Sova", jogos: ["lol"] }, null, 2); // quebrado em linhas, 2 espaços
```

Numa API, você quase não chama essas funções direto: quem chama é o framework. Nos dois lados do Matchmaking:

```ts
// API (Express): res.json faz o stringify e põe o header Content-Type: application/json
app.use(express.json()); // sem isso, req.body fica undefined nas rotas com corpo JSON
app.get("/perfis/:id", async (req, res) => {
  res.json(await buscarPerfil(Number(req.params.id)));
});

// Front: mandar JSON é stringify + header; receber é response.json()
await fetch("/api/perfis", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nick: "Sova_do_Sul", jogos: ["valorant"] }),
});

const resposta = await fetch("/api/perfis/7");
if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);
const dados: unknown = await resposta.json(); // lê o corpo e faz o JSON.parse
```

O **`response.json()`** é um `JSON.parse` do corpo inteiro: ele também lança `SyntaxError` e também devolve algo que você deve validar. O `express.json()` faz o contrário no servidor: lê o corpo que chegou e preenche o `req.body` ([[Servidor HTTP com Node.js]]).

> [!warning] Erro comum
> `SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON`. O `<` é o começo de uma página HTML: a URL está errada (o servidor do front devolveu o `index.html`) ou a API caiu numa página de erro. Confira `resposta.ok` antes do `.json()` e olhe a aba Network do [[DevTools]] pra ver o que voltou de verdade.

> [!warning] Erro comum
> Mandar `body: { nick: "Sova" }` sem `JSON.stringify`. O navegador converte o objeto em texto do jeito dele, e o servidor recebe a string `"[object Object]"`. Sem o header `Content-Type: application/json`, o `express.json()` nem tenta ler, e o `req.body` chega vazio.

Pra log e pra arquivos muito grandes existe o **JSON Lines** (`.jsonl`): um JSON completo por linha, o que deixa acrescentar no fim e ler linha por linha sem carregar tudo; é o formato dos logs estruturados do Pino ([[Logs]]).

## O que se perde no caminho

JSON só tem seis tipos, então o `stringify` precisa decidir o que fazer com o resto. Ele não avisa: converte ou some com o valor em silêncio.

```ts
const perfil = {
  nick: "Sova",
  criadoEm: new Date("2026-03-10T14:30:00Z"),
  bio: undefined,
  falar() {},
  nota: NaN,
  jogos: new Set(["valorant"]),
  ranks: new Map([["valorant", "Ouro 2"]]),
};
JSON.stringify(perfil);
// {"nick":"Sova","criadoEm":"2026-03-10T14:30:00.000Z","nota":null,"jogos":{},"ranks":{}}
```

| Valor | Vira | Na volta (`parse`) |
|---|---|---|
| `Date` | string ISO | continua string: `criadoEm.getFullYear()` quebra |
| `undefined`, função | some do objeto (num array, vira `null`) | a chave não existe |
| `NaN`, `Infinity` | `null` | `null` |
| `Map`, `Set` | `{}` (vazio!) | objeto vazio, dados perdidos |
| `BigInt` | lança `TypeError: Do not know how to serialize a BigInt` | |
| instância de classe | objeto simples, sem métodos | `instanceof` dá `false` |
| objeto que aponta pra si mesmo | lança `TypeError: Converting circular structure to JSON` | |

O que essa tabela ensina: **converta antes de mandar e reconstrua depois de receber**. `Set` vira array (`[...perfil.jogos]`), `Map` vira objeto (`Object.fromEntries(ranks)`), `BigInt` vira string, e a data volta a ser `Date` na validação, como o `z.coerce.date()` fez acima.

> [!warning] Erro comum
> `BigInt` aparece sem você pedir: o Prisma devolve colunas `BigInt` do Postgres como `bigint`, e o `res.json` derruba a rota com o `TypeError` acima. Converta pra string (ou número, se couber) antes de responder. Pelo mesmo motivo, IDs enormes de outras APIs costumam vir como string: o número `9007199254740993` passa do limite que o `number` guarda exato e o `JSON.parse` devolve `9007199254740992`.

> [!info]- Aprofundamento: `replacer`, `reviver` e `toJSON`
> O segundo argumento do `stringify` é o **replacer**: uma função `(chave, valor)` chamada pra cada valor, que pode trocar o que sai. `JSON.stringify(dados, (k, v) => typeof v === "bigint" ? v.toString() : v)` resolve o `BigInt` de uma vez. Ele também pode ser um array de chaves permitidas: `JSON.stringify(usuario, ["id", "nick"])` deixa a `senha` de fora.
> O segundo argumento do `parse` é o **reviver**, o caminho inverso: `JSON.parse(texto, (k, v) => k === "criadoEm" ? new Date(v) : v)` devolve a data como `Date`.
> E é o método **`toJSON`** que explica a data: o `Date` tem um `toJSON()` que devolve a string ISO, e o `stringify` usa esse método quando ele existe. Uma classe sua pode ter um `toJSON()` pra decidir como vira JSON.
> Uma última armadilha: `JSON.parse(JSON.stringify(x))` como "cópia profunda" perde tudo o que está na tabela. Pra copiar, use `structuredClone(x)`, que preserva `Date`, `Map` e `Set`.

## Resumo

- O que volta de `JSON.parse` e de `response.json()` é `unknown` na prática: `try/catch` pro texto quebrado e validação (Zod) pro formato.
- JSON tem seis tipos; chaves e strings com aspas duplas, sem vírgula sobrando, sem comentário.
- `Date` vira string, `undefined` e função somem, `NaN` vira `null`, `Map`/`Set` viram `{}`, `BigInt` lança erro: converta antes de mandar.
- `JSON.stringify(x, null, 2)` pra ler; sem indentação pra rede.
- `Unexpected token '<'` é HTML onde se esperava JSON: confira `resposta.ok` e a aba Network.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/json-perfil`, fora do repositório de estudos (o desafio instala o zod num projeto npm próprio).

**Desafio (30 min).** Em `~/lab/json-perfil` (com `npm i zod` e rodando com `npx tsx`), crie `perfil.ts` com o tipo abaixo e duas funções: `paraJson(perfil)`, que devolve o texto pra mandar pra API, e `deJson(texto)`, que reconstrói o perfil.

```ts
interface Perfil { nick: string; criadoEm: Date; jogos: Set<string>; ranks: Map<string, string> }
```

> [!todo] Pronto quando
> - `deJson(paraJson(p))` devolve um perfil com `criadoEm instanceof Date`, `jogos instanceof Set` e `ranks.get("valorant")` igual ao original;
> - o texto gerado não tem nenhum `{}` vazio no lugar dos jogos ou dos ranks;
> - `deJson("{nick: 'x'}")` e `deJson('{"nick": 1}')` lançam erros com mensagens diferentes e claras.

> [!tip]- Dica
> Monte um objeto intermediário só com tipos que o JSON aguenta (array, objeto simples, string) e descreva esse mesmo formato no Zod. O `Object.fromEntries` e o `Object.entries` fazem a ponte entre `Map` e objeto.

> [!success]- Solução
> ```ts
> // perfil.ts — rode com: npx tsx perfil.ts
> import { z } from "zod";
>
> interface Perfil { nick: string; criadoEm: Date; jogos: Set<string>; ranks: Map<string, string> }
>
> // o formato "de fio": só tipos que o JSON guarda sem perder nada
> const PerfilJson = z.object({
>   nick: z.string().min(1),
>   criadoEm: z.coerce.date(),                  // string ISO -> Date
>   jogos: z.array(z.string()),
>   ranks: z.record(z.string(), z.string()),     // objeto simples { jogo: rank }
> });
>
> export function paraJson(p: Perfil): string {
>   return JSON.stringify({
>     nick: p.nick,
>     criadoEm: p.criadoEm.toISOString(),
>     jogos: [...p.jogos],                       // Set -> array
>     ranks: Object.fromEntries(p.ranks),        // Map -> objeto
>   });
> }
>
> export function deJson(texto: string): Perfil {
>   let dados: unknown;
>   try {
>     dados = JSON.parse(texto);
>   } catch {
>     throw new Error("Texto não é um JSON válido");
>   }
>   const r = PerfilJson.safeParse(dados);
>   if (!r.success) throw new Error("JSON válido, mas não é um perfil");
>   return {
>     nick: r.data.nick,
>     criadoEm: r.data.criadoEm,
>     jogos: new Set(r.data.jogos),                     // array -> Set
>     ranks: new Map(Object.entries(r.data.ranks)),     // objeto -> Map
>   };
> }
>
> const original: Perfil = {
>   nick: "Sova_do_Sul",
>   criadoEm: new Date("2026-03-10T14:30:00Z"),
>   jogos: new Set(["valorant", "lol"]),
>   ranks: new Map([["valorant", "Ouro 2"]]),
> };
> const texto = paraJson(original);
> console.log(texto);
> const volta = deJson(texto);
> console.log(volta.criadoEm instanceof Date, volta.jogos instanceof Set, volta.ranks.get("valorant"));
> for (const ruim of ["{nick: 'x'}", '{"nick": 1}']) {
>   try { deJson(ruim); } catch (e) { console.log((e as Error).message); }
> }
> ```
> Funciona porque a conversão é explícita nos dois sentidos, e o Zod descreve o formato que viaja, não o formato da memória. O erro mais comum é mandar o `Set` direto e só perceber o `{}` quando o front mostra um perfil sem jogos.

No [[Plataforma de Matchmaking para Duos em Jogos|Matchmaking]], a Etapa 6 usa isto em toda tela: cada `response.json()` passa por um esquema Zod antes de chegar no componente.

## Me teste

> [!question]- Por que tratar o resultado de `JSON.parse` como `unknown`, se o TypeScript já devolve `any`?
> Porque `any` desliga a checagem: você usa campos que talvez não existam e o erro aparece longe da causa. Com `unknown`, o compilador obriga a validar (com type guard ou Zod) antes de usar.

> [!question]- O front chamou `await resposta.json()` e deu `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`. O que aconteceu e o que conferir?
> A resposta era HTML, não JSON: URL errada (o servidor do front devolveu o `index.html`) ou uma página de erro da API. Confira `resposta.ok` antes do `.json()` e veja na aba Network o status e o corpo que voltaram.

> [!question]- Por que um `Set` de jogos chega vazio no front, e como resolver?
> `JSON.stringify` transforma `Map` e `Set` em `{}`, sem avisar. Converta antes de mandar (`[...jogos]` pro `Set`, `Object.fromEntries` pro `Map`) e reconstrua depois de validar.

> [!question]+ Qual destes textos é um JSON válido?
> - a) `{'nick': 'Sova'}`
> - b) `{"nick": "Sova", "jogos": ["lol",]}`
> - c) `{"nick": "Sova"} // perfil de teste`
> - d) `{"nick": "Sova", "discord": null}`
>
> > [!check]- Resposta
> > **d)** `null` é um dos seis tipos do JSON. A a) usa aspas simples, a b) tem vírgula sobrando no array (a confusão mais comum, porque o JavaScript aceita) e a c) tem comentário, que o JSON não tem.

> [!question]+ O que `JSON.stringify({ nick: "Sova", bio: undefined, nota: NaN })` devolve?
> - a) `{"nick":"Sova","bio":undefined,"nota":NaN}`
> - b) `{"nick":"Sova","bio":null,"nota":null}`
> - c) `{"nick":"Sova","nota":null}`
> - d) lança um erro por causa do `NaN`
>
> > [!check]- Resposta
> > **c)** Propriedade `undefined` some do objeto, e `NaN` vira `null`. A b) é a confusão comum: `undefined` só vira `null` dentro de array. A a) não é JSON, e quem lança erro é o `BigInt`, não o `NaN`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `JSON.parse(texto)` | Texto para valor; lança `SyntaxError` se inválido |
| `JSON.stringify(x)` | Valor para texto, numa linha |
| `JSON.stringify(x, null, 2)` | Indentado com 2 espaços |
| `await resposta.json()` | Lê o corpo da resposta e faz o parse |
| `res.json(x)` (Express) | Responde com JSON e `Content-Type: application/json` |
| `structuredClone(x)` | Cópia profunda que preserva `Date`, `Map`, `Set` |

- [MDN: JSON.stringify](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify): a regra exata de cada tipo, com `replacer` e `toJSON`.
- [json.org](https://www.json.org/json-pt.html): a gramática inteira do formato numa página, com os diagramas.

## Conexões

**Antes:** [[Objetos e Arrays no JavaScript]], [[HTTP]] · **Depois:** [[YAML]] · **Relacionados:** [[Ler e Escrever Arquivos]], [[Validação com Zod]], [[Datas e Fusos Horários]], [[Fetch API]], [[Servidor HTTP com Node.js]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]], [[Gerenciador de Tarefas no Terminal]], [[Site de Roadmap para o Vault de Estudos]]
