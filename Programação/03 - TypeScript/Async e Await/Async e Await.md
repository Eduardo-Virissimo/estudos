---
tipo: nota
importancia: alta
tempo: 1h30
revisao: 15 min
pre-requisitos:
  - "[[Promises]]"
proximo: "[[Ler e Escrever Arquivos]]"
relacionados:
  - "[[Event Loop]]"
  - "[[Fetch API]]"
  - "[[Linter]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Async e Await

> [!abstract] Por que isso importa
> Quase todo código de back-end espera alguma coisa: o banco responder, uma API externa devolver, um arquivo ser lido. Em qualquer PR que você abrir num time de Node ou React, essa espera vai estar escrita com `async`/`await`. Saber usar bem é o que separa um código que funciona de um que trava, fica lento ou perde dados sem avisar.

**Ao final, você consegue:**
- reescrever uma cadeia de `.then` como código `async`/`await` que se lê de cima pra baixo;
- tratar erros de operações assíncronas sem esconder bugs;
- decidir quando esperar uma coisa de cada vez e quando disparar tudo junto com `Promise.all`.

## O await deixa o código assíncrono com cara de normal

Na nota de [[Promises]], você encadeou `.then` pra lidar com coisas que demoram. Funciona, mas depois de três ou quatro passos o código vira uma escada de funções dentro de funções. O `async`/`await` resolve isso: são **as mesmas Promises**, escritas de um jeito que se lê de cima pra baixo.

Veja a mesma função dos dois jeitos. Ela lê um arquivo de tarefas e, se der erro, devolve uma lista vazia:

```ts
import { readFile } from "node:fs/promises";

// Com .then: cada passo fica dentro do anterior
function carregar() {
  return readFile("tarefas.json", "utf-8")
    .then((texto) => JSON.parse(texto))
    .catch(() => []);
}

// Com async/await: uma receita, linha a linha
async function carregar2() {
  try {
    const texto = await readFile("tarefas.json", "utf-8"); // espera o arquivo
    return JSON.parse(texto);                               // depois converte
  } catch {
    return [];                                              // se falhar, lista vazia
  }
}
```

A segunda versão diz exatamente o que faz: leia o arquivo, depois transforme em JSON, se der erro devolva uma lista vazia. O `await` significa "espere esta Promise terminar e me dê o valor dela".

E o "espere" é só **desta função**. Pense numa lanchonete: você pede, recebe uma senha e espera ser chamado. Você está parado, mas a lanchonete continua atendendo todo mundo. Com o `await` é igual: a função pausa, e o resto do programa segue respondendo a outros pedidos. Quem organiza essa fila é o [[Event Loop]].

## Uma função async sempre devolve uma Promise

Se for guardar uma regra desta nota, guarde esta: **toda função `async` devolve uma Promise**, mesmo quando o `return` parece um valor comum.

```ts
async function dobro(n: number): Promise<number> {
  return n * 2;            // parece devolver um número...
}

const x = dobro(5);        // ...mas x é uma Promise<number>
const y = await dobro(5);  // y é 10: o await "abre o embrulho"
```

Daí sai uma consequência: o `async` contagia pra cima. Se uma função usa `await`, ela precisa ser `async`. Quem chama essa função precisa de `await` pra pegar o valor, então também vira `async`, e assim por diante até o topo do programa.

> [!warning] Erro comum
> Esquecer o `await` quase nunca dá erro: dá um **valor errado**. O caso clássico é `if (existe(arquivo))` sem `await`. A função devolve uma Promise, que é um objeto, e todo objeto é verdadeiro num `if`. Resultado: o código acha que o arquivo existe mesmo quando não existe. A regra `no-floating-promises` do typescript-eslint, configurada no seu [[Linter]], acusa esse esquecimento. Ligue-a em todo projeto.

## Tratando erros sem esconder bugs

Quando uma Promise falha (é **rejeitada**), o `await` transforma a falha num erro comum, lançado naquela linha. Você trata com `try/catch`, como qualquer outro erro:

```ts
import { writeFile } from "node:fs/promises";

async function salvar(dados: unknown) {
  try {
    await writeFile("tarefas.json", JSON.stringify(dados, null, 2));
  } catch (erro) {
    // Em JavaScript dá pra lançar qualquer coisa (até um texto),
    // por isso o erro chega como unknown: confira antes de usar.
    const msg = erro instanceof Error ? erro.message : String(erro);
    console.error(`Não consegui salvar: ${msg}`);
  }
}
```

O conselho mais importante sobre erros é este: **trate só o erro que você espera e deixe os outros subirem**.

```ts
async function carregar(): Promise<Tarefa[]> {
  try {
    const texto = await readFile("tarefas.json", "utf-8");
    return JSON.parse(texto) as Tarefa[];
  } catch (erro) {
    // Arquivo que ainda não existe (primeiro uso) é esperado: lista vazia.
    if (erro instanceof Error && "code" in erro && erro.code === "ENOENT") return [];
    throw erro; // JSON corrompido, falta de permissão...: isso é problema de verdade
  }
}
```

Por que não engolir tudo? Imagine que o JSON corrompeu. Se o `catch` devolvesse `[]` pra qualquer erro, o programa acharia que não há tarefas, salvaria uma lista vazia por cima e você perderia tudo sem nenhum aviso. Deixando o erro subir, o programa para e mostra o que aconteceu.

> [!warning] Erro comum
> Um `catch {}` vazio é um bug esperando pra acontecer. O programa segue como se nada tivesse dado errado, e o problema aparece bem depois, sem nenhuma pista de onde veio.

> [!info]- Aprofundamento: `return await` dentro do `try`
> Dentro de um `try`, escreva `return await algo()`, e não só `return algo()`. Sem o `await`, a Promise sai da função antes de terminar. Se ela falhar depois, o seu `catch` já não está mais lá pra pegar o erro.

## Um de cada vez ou todos juntos

Como o `await` deixa o código parecido com código normal, é fácil esquecer que algumas coisas podiam rodar ao mesmo tempo. Compare:

```ts
// Em sequência: se cada busca leva 1 s, o total é 3 s
const a = await buscar("a");
const b = await buscar("b");
const c = await buscar("c");

// Todas juntas: começam ao mesmo tempo, o total é ~1 s
const [a2, b2, c2] = await Promise.all([buscar("a"), buscar("b"), buscar("c")]);
```

`Promise.all` dispara todas as operações e espera todas terminarem. Use quando elas são **independentes**. Quando a próxima depende do resultado da anterior, a sequência é o certo:

```ts
const usuario = await buscarUsuario(id);
const pedidos = await buscarPedidos(usuario.id); // precisa do usuário primeiro
```

> [!warning] Erro comum
> `forEach` não espera funções `async`. Ele chama o callback pra cada item, recebe uma Promise de volta e joga fora.
> ```ts
> arquivos.forEach(async (f) => { await processar(f); });
> console.log("fim"); // aparece ANTES de processar terminar
> ```
> Use `for (const f of arquivos) await processar(f);` pra um de cada vez (quando a ordem importa ou o trabalho é pesado), ou `await Promise.all(arquivos.map(processar))` pra todos juntos.

> [!info]- Aprofundamento: e se uma das promessas falhar?
> `Promise.all` falha inteiro na primeira rejeição. Quando você quer o resultado de todas, mesmo que algumas falhem (como testar vários sites), use `Promise.allSettled`: ele devolve, pra cada uma, `{ status: "fulfilled", value }` ou `{ status: "rejected", reason }`.

## await no topo do arquivo

Em módulos ES (com `"type": "module"` no `package.json`, o padrão em projetos novos), você pode usar `await` direto no arquivo, fora de qualquer função. Isso se chama **top-level await**:

```ts
const config = JSON.parse(await readFile("config.json", "utf-8"));
```

Em projetos que não permitem isso, o padrão é uma função `main` com um `.catch` no fim, pra nenhum erro passar em silêncio:

```ts
async function main() {
  // ... seu código com await
}

main().catch((erro) => {
  console.error(erro);
  process.exitCode = 1; // o terminal fica sabendo que o programa falhou
});
```

Uma última dica: pra não esperar pra sempre uma resposta que não vem, dê um prazo. `await fetch(url, { signal: AbortSignal.timeout(5000) })` desiste depois de 5 segundos.

## Resumo

- Função `async` **sempre** devolve uma Promise; quem chama precisa de `await` pra pegar o valor.
- `await` pausa só aquela função, nunca o programa inteiro.
- Esquecer o `await` costuma dar valor errado, não erro: ligue o `no-floating-promises`.
- No `catch`, trate só o erro esperado e deixe o resto subir.
- Operações independentes vão juntas com `Promise.all`; e `forEach` não espera `async`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/verificador/`.

**Desafio (40 min).** Seu time quer um verificador de sites pra rodar antes de cada deploy. Crie `praticas/verificador/verificar.ts`, que recebe URLs por argumento e testa todas:

```bash
npx tsx verificar.ts https://github.com https://developer.mozilla.org https://naoexiste.tld
```

Pra cada URL, faça um `fetch` com timeout de 5 segundos e meça o tempo com `performance.now()`. Rode **todas em paralelo** com `Promise.allSettled`, mostre uma tabela com `console.table` (URL, status ou erro, tempo em ms) e termine com código de saída `1` se alguma falhou.

> [!todo] Pronto quando
> - com 3 URLs, o tempo total fica perto do da mais lenta, e não da soma das três;
> - a URL inválida aparece na tabela como erro, sem derrubar as outras;
> - `echo $?` depois de rodar mostra `1` quando alguma falha e `0` quando todas passam.

> [!tip]- Dica
> Monte um array de funções `async` que devolvem `{ url, status, ms }`, passe pro `Promise.allSettled` e depois transforme cada resultado `rejected` numa linha com o erro.

> [!success]- Solução
> ```ts
> // verificar.ts — rode com: npx tsx verificar.ts <url> <url> ...
> const urls = process.argv.slice(2);
>
> async function verificar(url: string) {
>   const inicio = performance.now();
>   const resposta = await fetch(url, { signal: AbortSignal.timeout(5000) });
>   return { url, status: resposta.status, ms: Math.round(performance.now() - inicio) };
> }
>
> // Todas ao mesmo tempo; allSettled espera todas, mesmo as que falham
> const resultados = await Promise.allSettled(urls.map(verificar));
>
> const linhas = resultados.map((r, i) =>
>   r.status === "fulfilled"
>     ? r.value
>     : { url: urls[i], status: `erro: ${r.reason instanceof Error ? r.reason.message : r.reason}`, ms: "-" },
> );
> console.table(linhas);
>
> // Falhou se alguma rejeitou ou respondeu com status de erro (4xx/5xx)
> const falhou = resultados.some((r) => r.status === "rejected" || r.value.status >= 400);
> process.exitCode = falhou ? 1 : 0;
> ```
> O erro mais comum é usar `Promise.all`: a primeira URL que falha derruba todas, e a tabela nem aparece. O segundo é fazer `for...of` com `await`, que funciona mas leva a soma dos tempos.

No [[Gerenciador de Tarefas no Terminal]], toda leitura e escrita do arquivo de tarefas usa este padrão de `carregar` com `ENOENT`.

## Me teste

> [!question]- O que uma função `async` sempre devolve, mesmo com `return 2`?
> Uma Promise. Com `return 2`, ela devolve uma `Promise<number>` que resolve com 2; quem chama usa `await` pra pegar o número.

> [!question]- O `await` trava o programa inteiro enquanto espera?
> Não. Ele pausa só a função `async` onde está. O resto do programa continua atendendo outros eventos, organizado pelo Event Loop.

> [!question]- Por que `if (existe(arquivo))` sem `await` é sempre verdadeiro?
> Porque `existe()` é `async` e devolve uma Promise. Uma Promise é um objeto, e todo objeto é verdadeiro num `if`, então a condição passa mesmo quando o arquivo não existe.

> [!question]- Por que um `catch` que devolve `[]` pra qualquer erro é perigoso num carregador de arquivo?
> Porque esconde erros reais, como um JSON corrompido. O programa acha que não há dados, pode salvar uma lista vazia por cima e apagar tudo sem avisar. O certo é tratar só o `ENOENT` (arquivo ainda não existe) e relançar o resto.

> [!question]+ `async function idade() { return 30 }`. O que `idade()` devolve?
> - a) `30`
> - b) `undefined`
> - c) Uma `Promise<number>` que resolve com 30
> - d) Um erro, porque falta `await`
>
> > [!check]- Resposta
> > **c)** Função `async` sempre devolve uma Promise, mesmo retornando um valor simples. A confusão mais comum é a a): o 30 só aparece com `await idade()`.

> [!question]+ Por que `lista.forEach(async (x) => await salvar(x))` termina antes de salvar tudo?
> - a) Porque `forEach` ignora as Promises que o callback devolve
> - b) Porque `await` não funciona dentro de arrow function
> - c) Porque `salvar` precisa de `.then`
> - d) Porque `forEach` roda em outra thread
>
> > [!check]- Resposta
> > **a)** `forEach` chama o callback e descarta o que ele devolve, inclusive a Promise. Use `for...of` com `await` (em sequência) ou `await Promise.all(lista.map(salvar))` (em paralelo). A b) é falsa: `await` funciona em qualquer função `async`, arrow ou não.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `async function f(): Promise<T>` | Declara uma função assíncrona |
| `const v = await p` | Espera a Promise e pega o valor |
| `try { await p } catch (e) { }` | Trata a rejeição como erro |
| `await Promise.all([a(), b()])` | Roda junto; falha na primeira rejeição |
| `await Promise.allSettled([a(), b()])` | Roda junto; devolve o resultado de todas |
| `for (const x of xs) await f(x)` | Um de cada vez |
| `AbortSignal.timeout(5000)` | Desiste depois de 5 s |

- [MDN: async function](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/async_function): a referência oficial, em português, com todos os detalhes de comportamento.
- [typescript-eslint: no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/): mostra todos os jeitos de esquecer um `await` e como a regra pega cada um.

## Conexões

**Antes:** [[Promises]] · **Depois:** [[Ler e Escrever Arquivos]] · **Relacionados:** [[Event Loop]], [[Fetch API]], [[Linter]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
