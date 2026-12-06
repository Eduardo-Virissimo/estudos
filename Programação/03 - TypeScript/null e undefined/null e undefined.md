---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Tipos Básicos do TypeScript]]"
  - "[[Objetos e Arrays no JavaScript]]"
proximo: "[[Interfaces e Type Aliases]]"
relacionados:
  - "[[Union Types e Narrowing]]"
  - "[[Operadores e Expressões]]"
  - "[[Ler Mensagens de Erro]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# null e undefined

> [!abstract] Por que isso importa
> `TypeError: Cannot read properties of undefined (reading 'titulo')` é provavelmente o erro mais comum em produção num sistema JavaScript: alguém usou como objeto uma coisa que não existia. Com TypeScript bem configurado, esse erro aparece no editor, enquanto você escreve, e não no log do servidor às 3 da manhã. E a diferença entre `??` e `||` é pergunta frequente em entrevista e motivo clássico de comentário em PR.

**Ao final, você consegue:**
- ler um `'x' is possibly 'undefined'` do compilador e escolher entre `if`, `?.` e `??` pra resolver;
- trocar `||` por `??` nos valores padrão sem apagar um `0` ou um `""` válidos;
- explicar por que o `!` e o `?.` espalhados escondem bugs em vez de resolver.

## Dois jeitos de dizer "não tem nada"

O JavaScript tem **dois** valores pra ausência. O `undefined` quer dizer "ainda não tem valor": ninguém colocou nada ali. O `null` quer dizer "vazio de propósito": alguém decidiu que aquilo está vazio.

O `undefined` aparece sozinho, sem ninguém pedir:

```ts
let x;                          // declarada sem valor: undefined
[1, 2][5];                      // índice que não existe: undefined
function f() {}                 // função sem return...
f();                            // ...devolve undefined
[1, 2].find((n) => n > 9);      // find que não achou nada: undefined
```

Já o `null` só aparece quando **alguém coloca** ele lá, seja você ou uma API:

```ts
const usuario = { apelido: null };   // decidido: sem apelido
document.querySelector("#nao-existe"); // o navegador usa null pra "não achei"
```

Pense numa gaveta. O `undefined` é a gaveta que **nunca foi aberta**. O `null` é a gaveta que alguém **abriu, esvaziou e deixou vazia de propósito**. A regra prática: use `undefined` pra "não informado" (os campos opcionais) e `null` quando o "vazio de propósito" importa, como um usuário que **apagou** o apelido, diferente de um que nunca preencheu.

## O strictNullChecks transforma o crash em aviso

Com `"strict": true` no `tsconfig.json` (como em [[Configurando um Projeto TypeScript]]), o TypeScript liga o **`strictNullChecks`**. A partir daí, `null` e `undefined` não cabem em nenhum outro tipo, a menos que você diga que cabem:

```ts
let nome: string = undefined;     // erro: Type 'undefined' is not assignable to type 'string'
let apelido: string | undefined;  // ok: declarado como "pode faltar"

const tarefa = tarefas.find((t) => t.id === 3); // tipo: Tarefa | undefined
console.log(tarefa.titulo);       // erro: 'tarefa' is possibly 'undefined'
```

A última linha é o motivo de tudo isso existir. O `find` pode não achar nada. Sem a checagem, `tarefa.titulo` compilaria e explodiria rodando, no dia em que a tarefa 3 não existisse. Com ela, o compilador pergunta: "e se não achar, o que você quer fazer?". Você **tem** que responder antes de seguir.

Nos tipos, há duas formas de dizer que algo pode faltar, e elas não são iguais:

```ts
type Tarefa = {
  titulo: string;
  prazo?: string;             // pode nem existir no objeto
  responsavel: string | null; // sempre existe, mas pode estar vazio
};

const t: Tarefa = { titulo: "Revisar PR" }; // erro: falta 'responsavel'
```

O `prazo?` pode ser omitido. O `responsavel` precisa estar lá, nem que seja como `null`.

> [!warning] Erro comum
> Desligar o `strict` (ou o `strictNullChecks`) pra "o projeto compilar". Os erros somem do editor e voltam como `Cannot read properties of undefined` rodando. Se um projeto antigo tem centenas desses avisos, trate-os aos poucos, mas não desligue a checagem.

## Três respostas: if, ?. e ??

Cada ferramenta serve a uma situação. O **`if`** é pra quando o caminho do programa muda. Depois dele, o TypeScript sabe que o valor existe (isso se chama *narrowing*, assunto de [[Union Types e Narrowing]]):

```ts
const tarefa = tarefas.find((t) => t.id === id);
if (!tarefa) {
  console.error(`Tarefa ${id} não encontrada`);
  process.exitCode = 1;
  return;
}
console.log(tarefa.titulo); // ok: daqui pra baixo, tarefa é Tarefa
```

O **`?.`** (*optional chaining*) acessa só se existir. Se algo no caminho for `null` ou `undefined`, ele para e devolve `undefined`, sem erro:

```ts
const cidade = usuario?.endereco?.cidade; // undefined se faltar qualquer parte
const primeiraTag = tarefa?.tags?.[0];    // também funciona com índice
callback?.();                             // e com chamada de função
```

O **`??`** (*nullish coalescing*) dá um valor padrão, trocando **só** `null` e `undefined`:

```ts
const titulo = tarefa?.titulo ?? "(sem título)";
const volume = config.volume ?? 50; // se o usuário escolheu 0, fica 0
```

Juntos, os dois leem dados cheios de buracos sem nenhum `if`:

```ts
function resumo(config: Config | undefined): string {
  const tema = config?.tema ?? "claro";
  const minutos = config?.meta?.minutosPorDia ?? 30;
  return `Tema ${tema}, meta de ${minutos} min/dia`;
}
```

> [!warning] Erro comum
> Usar `||` como valor padrão. O `||` troca qualquer valor *falsy* (ver [[Operadores e Expressões]]): `0 || 50` dá `50` e `"" || "x"` dá `"x"`. Se o usuário pôs o volume no zero, o `||` desfaz a escolha dele. Pra valor padrão, use `??`, que só troca o que realmente não existe.

## Quando o ?. e o ! escondem o bug

O `?.` é ótimo quando "não existir" é um caso **normal**. Num valor que **deveria** sempre existir, ele esconde o problema: em vez de quebrar perto da causa, o `undefined` segue pelo programa e o erro aparece bem longe, onde ninguém entende de onde veio. Se a tarefa precisa existir, use um `if` que pare com uma mensagem clara.

O `!` no fim de uma expressão (*non-null assertion*) é ainda mais perigoso:

```ts
const app = document.querySelector("#app")!; // tira o null do tipo
```

Ele diz ao TypeScript "confia, isso existe". Mas não confere nada quando o programa roda. Se você estiver errado, o crash é o mesmo de sem TypeScript. Use só quando você **acabou** de garantir que existe por outro caminho; na dúvida, um `if`.

> [!warning] Erro comum
> Espalhar `!` pra calar o compilador. É o mesmo bug de antes, agora sem aviso nenhum. Num PR, cada `!` deveria ter um motivo que você consegue explicar em uma frase.

## Pegadinhas que caem em entrevista

Alguns detalhes completam o quadro e aparecem em perguntas técnicas:

```ts
config.tema ??= "claro";       // atribui só se tema for null ou undefined

valor == null;                 // true pra null E pra undefined (o único uso aceito de ==)

typeof null;                   // "object": erro histórico da linguagem
typeof x === "object" && x !== null; // o jeito certo de checar "é objeto"

JSON.stringify({ a: undefined, b: null }); // '{"b":null}': o undefined some
```

O último importa quando você salva dados num arquivo ou manda numa API: **JSON não tem `undefined`**. Se o vazio precisa chegar do outro lado, use `null`.

## Resumo

- Com `strict` ligado, o TypeScript obriga a tratar o vazio: `find` devolve `T | undefined` e você responde antes de usar.
- `undefined` é "ainda não tem valor"; `null` é "vazio de propósito".
- `if` quando o caminho muda, `?.` pra acessar se existir, `??` pra valor padrão.
- `??` e não `||`: o `||` apaga `0` e `""`.
- `!` e `?.` espalhados escondem bugs; prefira um `if` com mensagem clara.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/responsavel/`.

**Desafio (30 min).** Num sistema de projetos, a tela de detalhe mostra quem é o responsável. Em `praticas/responsavel/index.ts`, com `strict` ligado, escreva `nomeDoResponsavel(projetos, idProjeto)`. Cada projeto tem `id: number` e `responsavel?: { nome: string; apelido?: string | null }`. A função devolve o apelido; se não houver apelido (ausente, `null` ou `""`), o nome; se não houver responsável, `"ninguém"`; se o projeto não existir, `"projeto não encontrado"`. Sem nenhum `!` e sem `any`.

> [!todo] Pronto quando
> - `npx tsc --noEmit` passa sem erros;
> - os quatro casos (com apelido, sem apelido, sem responsável, id inexistente) imprimem a resposta certa;
> - um projeto com `apelido: ""` mostra o nome, e não uma linha vazia.

> [!tip]- Dica
> Comece pelo `find` e um `if` pro projeto inexistente: esse caminho muda o resultado. O resto cabe numa linha com `?.`. Repare no caso do `""`: aqui o `||` é que faz o que você quer.

> [!success]- Solução
> ```ts
> type Responsavel = { nome: string; apelido?: string | null };
> type Projeto = { id: number; responsavel?: Responsavel };
>
> function nomeDoResponsavel(projetos: Projeto[], idProjeto: number): string {
>   const projeto = projetos.find((p) => p.id === idProjeto);
>   if (!projeto) return "projeto não encontrado"; // o caminho muda: if
>
>   const r = projeto.responsavel;
>   if (!r) return "ninguém";
>
>   // || de propósito: apelido vazio ("") também deve cair no nome
>   return r.apelido || r.nome;
> }
>
> const projetos: Projeto[] = [
>   { id: 1, responsavel: { nome: "Ana", apelido: "Aninha" } },
>   { id: 2, responsavel: { nome: "Bruno", apelido: null } },
>   { id: 3 },
>   { id: 4, responsavel: { nome: "Carla", apelido: "" } },
> ];
> for (const id of [1, 2, 3, 4, 99]) console.log(id, nomeDoResponsavel(projetos, id));
> // 1 Aninha · 2 Bruno · 3 ninguém · 4 Carla · 99 projeto não encontrado
> ```
> O `??` não trataria o caso 4: ele só troca `null` e `undefined`, e o `""` passaria. A regra não é "nunca use `||`", e sim "escolha de propósito": `??` quando `0` e `""` são valores válidos, `||` quando eles também significam "vazio".

No [[Gerenciador de Tarefas no Terminal]], os comandos `done <id>` e `remove <id>` usam exatamente o padrão `find` + `if` pra mostrar um erro claro quando o id não existe.

## Me teste

> [!question]- Qual a diferença entre `null` e `undefined`?
> `undefined` é "ainda não tem valor": aparece sozinho em variável sem valor, índice inexistente, função sem `return` e `find` que não achou. `null` é "vazio de propósito": só aparece quando alguém coloca.

> [!question]- O compilador acusou `'tarefa' is possibly 'undefined'` logo depois de um `find`. O que fazer?
> Responder o caso "não achou". Se o programa deve seguir outro caminho, use `if (!tarefa) { ...; return; }`; se é só leitura com padrão, `tarefa?.titulo ?? "(sem título)"`. Evite `tarefa!`, que só cala o aviso.

> [!question]- Qual a diferença entre `prazo?: string` e `prazo: string | null`?
> `prazo?` pode nem existir no objeto. `string | null` precisa estar presente, mas pode valer `null`.

> [!question]- Por que colocar `?.` em tudo é perigoso?
> Porque esconde o bug: num valor que deveria existir, o `undefined` segue adiante e o erro aparece longe da causa, difícil de rastrear.

> [!question]+ `const volume = 0;` Quanto vale `volume || 50` e `volume ?? 50`?
> - a) `50` e `50`
> - b) `0` e `0`
> - c) `50` e `0`
> - d) `0` e `50`
>
> > [!check]- Resposta
> > **c)** O `||` troca qualquer valor falsy, e `0` é falsy, então dá `50`. O `??` só troca `null` e `undefined`, então mantém o `0`. Confundir os dois é o erro clássico de valor padrão.

> [!question]+ `const t: { prazo: string | null } = { prazo: null }`. Quanto vale `t.prazo?.length ?? 0`?
> - a) `0`
> - b) Erro: não dá pra ler `length` de `null`
> - c) `null`
> - d) `undefined`
>
> > [!check]- Resposta
> > **a)** O `?.` vê o `null`, para e devolve `undefined` em vez de dar erro; depois o `??` troca o `undefined` por `0`. A b) aconteceria com `t.prazo.length`, sem o `?.`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `a?.b` / `a?.[0]` / `f?.()` | Acessa, indexa ou chama só se existir |
| `a ?? padrao` | Padrão só pra `null`/`undefined` |
| `a ??= padrao` | Preenche se estiver vazio |
| `campo?: T` | Propriedade que pode não existir |
| `T \| null` | Existe, mas pode estar vazio |
| `x == null` | Pega `null` e `undefined` |
| `x!` | "Confia em mim" (evite) |

- [TypeScript Handbook: null e undefined](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#null-and-undefined): mostra o `strictNullChecks` em ação e o operador `!`.
- [MDN: Optional chaining](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Optional_chaining): todos os casos do `?.`, com exemplos.

## Conexões

**Antes:** [[Tipos Básicos do TypeScript]], [[Objetos e Arrays no JavaScript]] · **Depois:** [[Interfaces e Type Aliases]] · **Relacionados:** [[Union Types e Narrowing]], [[Operadores e Expressões]], [[Ler Mensagens de Erro]]
