---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Ler Mensagens de Erro]]"
  - "[[Classes no TypeScript]]"
  - "[[Async e Await]]"
proximo: "[[Validação com Zod]]"
relacionados:
  - "[[Logs]]"
  - "[[Union Types e Narrowing]]"
  - "[[Entrada e Saída]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/erros
nivel: escrito
revisado:
---

# Exceções e try-catch

> [!abstract] Por que isso importa
> Um erro mal tratado aparece de dois jeitos ruins: o programa cai com um stack trace na cara do usuário, ou pior, o erro é "engolido" por um `catch` vazio e o sistema segue com dados errados, em silêncio. Num code review, `catch (e) {}` é das coisas que mais chamam atenção. Saber **onde** capturar, o que fazer com o erro e como criar erros que se explicam é o que deixa o seu código confiável.

**Ao final, você consegue:**
- lançar e capturar erros, usando `finally` pra liberar recursos;
- criar classes de erro próprias e decidir o que fazer pelo tipo do erro;
- tratar o erro no lugar certo (perto de quem sabe o que fazer com ele), em vez de capturar em todo lugar.

## O alarme de incêndio

Uma exceção é o **alarme de incêndio** do programa: quando algo dá errado, ela interrompe tudo e sobe, andar por andar (função por função), até encontrar alguém que saiba o que fazer. Esse é o gancho. E a pior coisa que dá pra fazer com um alarme é arrancar a bateria pra ele parar de tocar.

```ts
function concluir(tarefas: Tarefa[], id: number): Tarefa[] {
  const existe = tarefas.some((t) => t.id === id);
  if (!existe) throw new Error(`não existe tarefa com id ${id}`); // dispara o alarme
  return tarefas.map((t) => (t.id === id ? { ...t, concluida: true } : t));
}

try {
  const atualizadas = concluir(tarefas, 99);
  salvar(atualizadas);
} catch (erro) {
  console.error(erro instanceof Error ? erro.message : erro); // alguém atendeu
} finally {
  fecharArquivo(); // roda sempre, deu erro ou não
}
```

O `throw` interrompe `concluir` na hora: a linha do `map` nem roda. O controle pula direto pro `catch`. O `finally` roda nos dois casos, e é onde você libera o que abriu (arquivo, conexão, um indicador de "carregando").

Repare no `erro instanceof Error`: em TypeScript, o que chega no `catch` é `unknown`, porque em JavaScript dá pra lançar qualquer coisa (até `throw "texto"`). Confira antes de usar `.message` ([[Union Types e Narrowing]]).

> [!warning] Erro comum
> `catch (e) {}` vazio, ou só com `console.log(e)` e seguindo em frente. O alarme parou, mas o incêndio continua: o programa segue com uma tarefa que não foi salva e mostra "sucesso". Se você não sabe o que fazer com o erro ali, **não capture**: deixe subir até quem sabe.

## Erros com nome: suas próprias classes

`new Error("...")` serve, mas obriga quem captura a ler o texto pra decidir o que fazer. Uma classe própria permite decidir pelo **tipo**:

```ts
export class ErroDeTarefa extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name; // o nome da classe aparece no stack trace
  }
}
export class TarefaNaoEncontrada extends ErroDeTarefa {
  constructor(public readonly id: number) {
    super(`não existe tarefa com id ${id}. Use "tarefas list" pra ver os ids.`);
  }
}
export class ArquivoCorrompido extends ErroDeTarefa {}

// Quem captura decide pelo tipo
try {
  executar(comando);
} catch (erro) {
  if (erro instanceof TarefaNaoEncontrada) {
    console.error(erro.message);     // erro esperado: mensagem amigável
    process.exitCode = 1;
  } else {
    throw erro;                      // erro inesperado: não é comigo, deixa subir
  }
}
```

Duas coisas aqui fazem diferença. A mensagem diz **o que fazer** ("use tarefas list"), não só o que deu errado. E o `throw erro` no `else`: você captura só o que sabe tratar e **relança** o resto. Capturar tudo pra tratar só um caso é o mesmo erro do `catch` vazio.

## Não perca a causa: `cause`

Quando um erro de baixo nível vira um erro do seu domínio, guarde o original. Sem ele, você perde a pista de por que falhou:

```ts
async function carregarTarefas(): Promise<Tarefa[]> {
  try {
    return JSON.parse(await readFile(ARQUIVO, "utf-8"));
  } catch (erro) {
    throw new ArquivoCorrompido("tarefas.json não pôde ser lido", { cause: erro });
  }
}
```

O usuário vê "tarefas.json não pôde ser lido". O log, com o `cause`, mostra também o `SyntaxError: Unexpected token } in JSON at position 87` original ([[Logs]]).

## Onde tratar: na borda, não em todo lugar

A regra prática: as funções do meio **lançam**, e um lugar só, na borda do programa, **trata**. No CLI, é o `main.ts`; numa API, um middleware de erro.

```ts
// main.ts: o único lugar que decide o que o usuário vê
async function main() {
  await executar(process.argv.slice(2));
}

main().catch((erro) => {
  if (erro instanceof ErroDeTarefa) {
    console.error(`Erro: ${erro.message}`);
  } else {
    console.error("Erro inesperado. Detalhes no log.");
    logger.error({ err: erro }, "erro não tratado");
  }
  process.exitCode = 1;
});
```

Erro esperado (do seu domínio) vira mensagem clara. Erro inesperado (bug) vira mensagem genérica pro usuário e detalhe completo no log. Nenhum dos dois mostra stack trace pra quem só queria listar tarefas.

> [!warning] Erro comum
> Esquecer o `await` dentro do `try`. Em `try { salvar(tarefas) } catch {}`, se `salvar` é `async`, a Promise rejeitada escapa do `try` (que já terminou) e vira `UnhandledPromiseRejection`, que derruba o Node. É `try { await salvar(tarefas) }` ([[Async e Await]]).

> [!info]- Aprofundamento: erro como valor
> Outra escola não usa `throw` pra erros esperados: a função devolve `{ ok: true, valor }` ou `{ ok: false, erro }`, uma união discriminada que o TypeScript obriga a tratar. É comum em código funcional e em linguagens como Rust e Go. Em TypeScript, as duas abordagens convivem: exceção pro inesperado, resultado pro esperado quando a regra é complexa.

## Resumo

- A exceção é o alarme de incêndio: sobe até alguém que saiba o que fazer; nunca arranque a bateria com um `catch` vazio.
- No `catch`, o erro é `unknown`: confira com `instanceof Error` antes de usar.
- Classes de erro próprias deixam decidir pelo tipo; capture só o que sabe tratar e relance o resto.
- Ao converter um erro, guarde o original em `{ cause }`.
- Funções do meio lançam; a borda do programa (main, middleware) trata e decide o que o usuário vê.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (40 min).** Crie `src/dominio/erros.ts` com `ErroDeTarefa`, `TarefaNaoEncontrada`, `TituloInvalido` e `ArquivoCorrompido`. Troque todos os `throw new Error` do gerenciador por essas classes, e centralize o tratamento no `main.ts`: erro do domínio vira mensagem com o que fazer e código de saída 1; erro inesperado vira "Erro inesperado" e vai pro log. Escreva um teste pra cada tipo de erro.

> [!todo] Pronto quando
> - `tarefas done 99`, `tarefas add ""` e um `tarefas.json` quebrado mostram mensagens claras, cada uma dizendo o que fazer;
> - nenhum comando mostra stack trace;
> - `echo $?` depois de cada erro mostra `1`;
> - não existe nenhum `catch` vazio nem `catch` que captura tudo sem relançar.

> [!tip]- Dica
> Pra provocar um erro inesperado e conferir o caminho do "Erro inesperado", lance de propósito um `new TypeError("teste")` em algum comando, rode, confira a mensagem e o log, e tire o teste depois.

> [!success]- Solução
> ```ts
> // src/dominio/erros.ts
> export class ErroDeTarefa extends Error {
>   constructor(message: string, options?: ErrorOptions) {
>     super(message, options);
>     this.name = new.target.name;
>   }
> }
> export class TarefaNaoEncontrada extends ErroDeTarefa {
>   constructor(readonly id: number) {
>     super(`não existe tarefa com id ${id}. Use "tarefas list" pra ver os ids.`);
>   }
> }
> export class TituloInvalido extends ErroDeTarefa {
>   constructor(motivo: string) {
>     super(`título inválido: ${motivo}. Exemplo: tarefas add "Estudar Vitest"`);
>   }
> }
> export class ArquivoCorrompido extends ErroDeTarefa {}
>
> // test/erros.test.ts (Vitest)
> import { expect, it } from "vitest";
> it("concluir id inexistente lança TarefaNaoEncontrada", () => {
>   expect(() => concluir([], 99)).toThrow(TarefaNaoEncontrada);
> });
> ```
> O erro mais comum é criar a classe e esquecer o `this.name`: o stack trace mostra só "Error", e o log fica igual pra todos os tipos.

## Me teste

> [!question]- O que acontece com o código depois de um `throw`?
> Ele para na hora: as linhas seguintes da função não rodam, e o erro sobe pela pilha de chamadas até o primeiro `catch` que o envolve. Se nenhum capturar, o programa termina com o erro.

> [!question]- Pra que serve o `finally`?
> Pra código que tem que rodar sempre, com ou sem erro: fechar arquivo, conexão, desligar um indicador de carregamento.

> [!question]- Por que relançar (`throw erro`) os erros que você não sabe tratar?
> Porque capturar tudo esconde bugs: um erro inesperado seria tratado como se fosse o esperado. Relançando, ele sobe até a borda, que mostra uma mensagem genérica e registra o detalhe no log.

> [!question]- Por que um `try` sem `await` não captura o erro de uma função `async`?
> Porque a função devolve uma Promise na hora, e o `try` termina antes dela rejeitar. A rejeição acontece depois, fora do `try`. Com `await`, o `try` espera a Promise e a rejeição vira uma exceção capturável ([[Async e Await]]).

> [!question]+ Onde é o melhor lugar pra decidir qual mensagem de erro o usuário vê num CLI?
> - a) Em cada função, num `try-catch` próprio
> - b) Num lugar só, na borda do programa (o `main`)
> - c) Dentro da classe de erro, imprimindo no construtor
> - d) Em nenhum lugar: o stack trace já explica
>
> > [!check]- Resposta
> > **b)** As funções do meio lançam; a borda decide a apresentação e o código de saída. Capturar em toda função (a) espalha a lógica de apresentação e costuma esconder erros. Imprimir no construtor (c) mistura a criação do erro com a saída, e imprimiria até erros que alguém trataria.

## Conexões

**Antes:** [[Ler Mensagens de Erro]], [[Classes no TypeScript]], [[Async e Await]] · **Depois:** [[Validação com Zod]] · **Relacionados:** [[Logs]], [[Union Types e Narrowing]], [[Entrada e Saída]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
