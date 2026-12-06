---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Testes Automatizados]]"
  - "[[Configurando um Projeto TypeScript]]"
proximo: "[[Mocks e Stubs]]"
relacionados:
  - "[[Exceções e try-catch]]"
  - "[[Async e Await]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/testes
nivel: escrito
revisado:
---

# Vitest

> [!abstract] Por que isso importa
> Vitest é o framework de testes mais usado em projetos TypeScript novos, de bibliotecas a apps React, e a sintaxe é a mesma do Jest, que você vai encontrar em projetos mais antigos. Saber escrever um teste legível com ele é o que te deixa abrir um PR com "adiciona testes" sem ninguém precisar refazer, e é exatamente o que o desafio técnico de muita vaga júnior pede.

**Ao final, você consegue:**
- configurar o Vitest num projeto TypeScript e rodar os testes no modo watch;
- escrever testes com `describe`, `it` e `expect`, no padrão Arrange-Act-Assert;
- testar erros, código assíncrono e vários casos de uma vez com `it.each`.

## Arrumar, agir, conferir

Todo bom teste tem três partes, sempre na mesma ordem, como uma **receita de bolo**: separa os ingredientes, faz a massa, confere se cresceu. Esse é o gancho, e o padrão tem nome: **Arrange-Act-Assert** (arrumar, agir, conferir).

```bash
npm install -D vitest
```

```json
{ "scripts": { "test": "vitest" } }
```

```ts
// test/regras.test.ts
import { describe, expect, it } from "vitest";
import { incluirTarefa } from "../src/dominio/regras.ts";

describe("incluirTarefa", () => {
  it("dá um id maior que todos os existentes", () => {
    // Arrange: os ingredientes
    const tarefas = [{ id: 5, titulo: "A", concluida: false }];

    // Act: a ação que está sendo testada (uma só)
    const novas = incluirTarefa(tarefas, "B");

    // Assert: conferir o resultado
    expect(novas).toHaveLength(2);
    expect(novas[1]).toEqual({ id: 6, titulo: "B", concluida: false });
  });
});
```

O `describe` agrupa os testes de uma coisa; cada `it` é um comportamento, escrito como frase ("dá um id maior..."). Quando um teste falha, a frase aparece no relatório e já diz o que quebrou.

`npm test` roda no **modo watch**: o Vitest fica olhando os arquivos e roda de novo, em milissegundos, só os testes afetados a cada vez que você salva. Na CI, `npx vitest run` roda uma vez e sai.

## Os matchers que você mais usa

| Matcher | Confere | Exemplo |
|---|---|---|
| `toBe(x)` | igualdade exata (`Object.is`), pra primitivos | `expect(soma(2, 2)).toBe(4)` |
| `toEqual(x)` | mesmo conteúdo, pra objetos e arrays | `expect(tarefa).toEqual({ id: 1, ... })` |
| `toHaveLength(n)` | tamanho | `expect(lista).toHaveLength(3)` |
| `toContain(x)` | item no array ou trecho na string | `expect(saida).toContain("Estudar")` |
| `toBeUndefined()` | é `undefined` | `expect(buscar(99)).toBeUndefined()` |
| `toThrow(Classe)` | lança erro (com a classe ou mensagem) | ver abaixo |
| `not` | inverte qualquer um | `expect(lista).not.toContain(x)` |

> [!warning] Erro comum
> `toBe` com objeto: `expect({ id: 1 }).toBe({ id: 1 })` **falha**, porque são dois objetos diferentes na memória ([[Objetos e Arrays no JavaScript]]). Pra comparar conteúdo, é `toEqual`.

## Testar erros e código assíncrono

Pra conferir que algo **lança**, passe uma **função** pro `expect`, não o resultado:

```ts
it("recusa título vazio", () => {
  expect(() => incluirTarefa([], "")).toThrow(TituloInvalido);
  expect(() => incluirTarefa([], "")).toThrow("pelo menos 3 letras"); // trecho da mensagem
});
```

Sem o `() =>`, a função roda **antes** do `expect`, o erro estoura no próprio teste e ele falha pelo motivo errado.

Código assíncrono: o teste é `async`, e você usa `await`. Pra Promise que rejeita, `rejects`:

```ts
it("carrega as tarefas salvas", async () => {
  const repo = new RepositorioEmMemoria();
  await repo.salvar([tarefa(1)]);
  await expect(repo.listar()).resolves.toHaveLength(1);
});

it("rejeita arquivo corrompido", async () => {
  await expect(carregar("{quebrado")).rejects.toThrow(ArquivoCorrompido);
});
```

> [!warning] Erro comum
> Esquecer o `await` antes do `expect(...).rejects`. O teste termina antes da Promise rejeitar e passa **sempre**, mesmo com o código quebrado. É um teste que nunca falha, que é pior que não ter teste.

## Muitos casos, um teste: it.each

Quando a mesma regra vale pra vários exemplos, uma tabela evita copiar o teste:

```ts
it.each([
  { titulo: "",      valido: false },
  { titulo: "ab",    valido: false },
  { titulo: "  ab ", valido: false }, // espaços não contam
  { titulo: "abc",   valido: true },
])("título '$titulo' é válido? $valido", ({ titulo, valido }) => {
  expect(tituloValido(titulo)).toBe(valido);
});
```

Cada linha vira um teste separado no relatório, com o nome preenchido pelos `$campo`. Adicionar um caso é adicionar uma linha.

> [!info]- Aprofundamento: cobertura, setup e o Jest
> `npx vitest run --coverage` mostra quais linhas os testes executaram (precisa do pacote `@vitest/coverage-v8`). `beforeEach(() => {...})` roda antes de cada teste do `describe`, útil pra recriar o repositório em memória do zero. E a API (`describe`, `it`, `expect`) é quase igual à do Jest: quem sabe um lê o outro.

## Resumo

- Todo teste é uma receita em três passos: arrumar, agir (uma ação só) e conferir.
- `describe` agrupa, `it` descreve um comportamento como frase, `expect` confere.
- `toBe` pra primitivos, `toEqual` pra objetos e arrays.
- Erro: `expect(() => f()).toThrow(Classe)`; assíncrono: `await expect(p).rejects/resolves`, sempre com `await`.
- `it.each` testa uma tabela de casos; `npm test` roda em watch, `vitest run` na CI.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (35 min).** Migre os testes do `node:test` (da nota [[Testes Automatizados]]) pro Vitest. Organize por `describe` (um por função), escreva no padrão Arrange-Act-Assert, e use `it.each` pra validação de título (pelo menos 5 casos). Adicione testes do repositório em memória com `async`/`await` e `beforeEach`.

> [!todo] Pronto quando
> - `npm test` roda no modo watch e `npx vitest run` passa na linha de comando;
> - cada `it` tem uma frase que diz o comportamento, sem "teste 1" ou "funciona";
> - a validação de título usa `it.each` com pelo menos 5 casos;
> - quebrar de propósito uma regra faz exatamente um teste falhar, com uma mensagem que aponta o problema.

> [!tip]- Dica
> Faça o teste da última condição na prática: troque um `<` por `<=` numa regra, veja qual teste fica vermelho e leia a mensagem do Vitest (ele mostra o esperado e o recebido lado a lado). Depois desfaça.

> [!success]- Solução
> ```ts
> import { beforeEach, describe, expect, it } from "vitest";
>
> describe("tituloValido", () => {
>   it.each([
>     ["", false], ["ab", false], ["  ab  ", false], ["abc", true], ["Estudar Vitest", true],
>   ])("'%s' -> %s", (titulo, esperado) => {
>     expect(tituloValido(titulo)).toBe(esperado);
>   });
> });
>
> describe("RepositorioEmMemoria", () => {
>   let repo: RepositorioEmMemoria;
>   beforeEach(() => { repo = new RepositorioEmMemoria(); }); // cada teste começa limpo
>
>   it("começa vazio", async () => {
>     await expect(repo.listar()).resolves.toEqual([]);
>   });
>   it("devolve o que foi salvo", async () => {
>     await repo.salvar([{ id: 1, titulo: "A", concluida: false, prioridade: "media" }]);
>     expect(await repo.listar()).toHaveLength(1);
>   });
> });
> ```
> O erro mais comum é criar o repositório uma vez só, fora do `beforeEach`: os testes passam a depender da ordem em que rodam, porque um herda o que o outro salvou.

## Me teste

> [!question]- O que é o padrão Arrange-Act-Assert?
> A estrutura de um teste em três partes: arrumar os dados de entrada, executar a ação testada (uma só) e conferir o resultado.

> [!question]- Qual a diferença entre `toBe` e `toEqual`?
> `toBe` confere se é exatamente o mesmo valor (pra objetos, o mesmo na memória). `toEqual` confere se o conteúdo é igual, campo a campo. Pra objetos e arrays, quase sempre você quer `toEqual`.

> [!question]- Por que `expect(incluirTarefa([], "")).toThrow()` não funciona?
> Porque a função roda antes do `expect`: o erro estoura no próprio teste. O certo é passar uma função, `expect(() => incluirTarefa([], "")).toThrow()`, pra o Vitest chamar e capturar o erro.

> [!question]- Como as classes de erro de [[Exceções e try-catch]] deixam os testes mais precisos?
> Com `toThrow(TituloInvalido)` você confere o tipo exato do erro, e não só que "algum erro" aconteceu, o que pegaria até um erro de digitação no código.

> [!question]+ Este teste passa sempre, até com o código quebrado. Por quê? `it("rejeita", () => { expect(carregar("x")).rejects.toThrow(); });`
> - a) Porque `rejects` não existe no Vitest
> - b) Porque falta o `await`: o teste termina antes da Promise rejeitar
> - c) Porque `toThrow` precisa de argumento
> - d) Porque `carregar` não é assíncrona
>
> > [!check]- Resposta
> > **b)** Sem `await` (e sem o teste ser `async`), o Vitest não espera a Promise; a verificação acontece depois de o teste já ter sido marcado como aprovado. O certo é `it("rejeita", async () => { await expect(carregar("x")).rejects.toThrow(); })`.

## Consulta rápida

| Comando ou API | O que faz |
|---|---|
| `npx vitest` | roda em modo watch |
| `npx vitest run` | roda uma vez (CI) |
| `npx vitest run --coverage` | com relatório de cobertura |
| `describe` / `it` / `expect` | agrupar / caso / conferir |
| `it.each([...])` | um teste por linha da tabela |
| `beforeEach(fn)` | roda antes de cada teste |
| `it.only` / `it.skip` | roda só este / pula este (não deixe no commit) |

- [Documentação do Vitest](https://vitest.dev): a API completa de `expect` e a configuração.

## Conexões

**Antes:** [[Testes Automatizados]], [[Configurando um Projeto TypeScript]] · **Depois:** [[Mocks e Stubs]] · **Relacionados:** [[Exceções e try-catch]], [[Async e Await]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
