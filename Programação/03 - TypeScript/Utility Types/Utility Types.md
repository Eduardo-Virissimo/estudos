---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Generics]]"
  - "[[Interfaces e Type Aliases]]"
proximo: "[[Git Básico]]"
relacionados:
  - "[[Validação com Zod]]"
  - "[[Union Types e Narrowing]]"
  - "[[Objetos e Arrays no JavaScript]]"
  - "[[ORM e Prisma]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Utility Types

> [!abstract] Por que isso importa
> Numa API de tarefas, o mesmo objeto aparece em quatro formatos: o que o banco guarda, o que o cliente manda pra criar, o que manda pra editar e o que a listagem devolve. Se cada formato for um tipo copiado à mão, um dia alguém adiciona um campo em um deles e esquece dos outros, e o bug passa semanas sem ninguém notar. Com utility types você escreve o tipo principal uma vez e deriva o resto, que é exatamente o que um revisor espera ver num PR.

**Ao final, você consegue:**
- derivar os tipos de entrada de uma API (`criar`, `atualizar`, `listar`) a partir de um tipo só, com `Omit`, `Pick` e `Partial`;
- tirar o tipo de um valor ou do retorno de uma função com `typeof`, `ReturnType` e `Awaited`;
- montar um dicionário que obriga a cobrir todas as opções de uma união com `Record`.

## O problema dos tipos copiados

Imagine o tipo principal do gerenciador de tarefas:

```ts
interface Tarefa {
  id: number;
  titulo: string;
  concluida: boolean;
  prioridade: "baixa" | "média" | "alta";
  prazo?: string;
  criadaEm: string;
}
```

Na hora de criar uma tarefa, o usuário não informa `id` nem `criadaEm`: o programa gera os dois. Então nasce um `NovaTarefa`, copiando quatro campos. Na edição, tudo é opcional: nasce um terceiro tipo. Na listagem, só dois campos: um quarto. Quatro tipos parecidos, todos mantidos à mão.

Um dia a `Tarefa` ganha um campo `tags`. Você atualiza a `Tarefa` e esquece a `NovaTarefa`. O formulário de criação para de mandar as tags e o compilador não reclama, porque pra ele os tipos são independentes.

Os **utility types** resolvem isso. São tipos genéricos que já vêm no TypeScript (você não instala nada) e que **criam um tipo novo a partir de outro**. Eles funcionam como os [[Generics]]: você passa um tipo entre `< >` e recebe outro de volta.

## Omit e Pick: tirar ou escolher campos

O `Omit` **tira** campos. É o caso da criação: "uma `Tarefa`, menos `id` e `criadaEm`".

```ts
type NovaTarefa = Omit<Tarefa, "id" | "criadaEm">;

function criar(dados: NovaTarefa): Tarefa {
  // o programa completa o que faltou
  return { ...dados, id: Date.now(), criadaEm: new Date().toISOString() };
}
```

O `Pick` faz o oposto: **escolhe** só alguns campos. Serve pra listagem resumida:

```ts
type ResumoTarefa = Pick<Tarefa, "id" | "titulo">; // { id: number; titulo: string }
```

O segundo parâmetro dos dois é uma união de nomes de campo, escrita com `|`. Pra não confundir, pense no inglês: *omit* é omitir, *pick* é pegar.

> [!warning] Erro comum
> O `Pick` acusa nome errado (`Pick<Tarefa, "idd">` dá erro, porque `"idd"` não é chave de `Tarefa`). O `Omit`, não: `Omit<Tarefa, "idd">` compila, não remove nada e o seu tipo continua com o `id`. Sempre confira o resultado passando o mouse sobre o nome do tipo no VS Code: ele mostra o tipo final, campo por campo.

## Partial e Required: opcional ou obrigatório

Numa edição, você quer mandar **só o que mudou**: marcar como concluída sem mandar o título de novo. O `Partial` deixa todos os campos opcionais:

```ts
// Primeiro tira o que nunca pode mudar, depois deixa o resto opcional
type AtualizacaoTarefa = Partial<Omit<Tarefa, "id" | "criadaEm">>;

function atualizar(t: Tarefa, mudancas: AtualizacaoTarefa): Tarefa {
  return { ...t, ...mudancas }; // o que veio sobrescreve, o resto fica
}

atualizar(tarefa, { concluida: true });  // ok: só um campo
atualizar(tarefa, { id: 99 });           // erro: id não está no tipo
```

Repare que os utility types **se combinam**. O `Omit` protege o `id` (ninguém deveria trocar o id de uma tarefa) e o `Partial` cuida do "muda só o que vier". O spread (`...`), visto em [[Objetos e Arrays no JavaScript]], aplica as mudanças por cima da tarefa original.

O contrário é o `Required`, que deixa tudo obrigatório: `Required<Tarefa>` faz o `prazo` deixar de ser opcional.

> [!warning] Erro comum
> O `Partial` só age no **primeiro nível**. Se a tarefa tivesse `responsavel: { nome: string; email: string }`, o `Partial` deixaria `responsavel` opcional, mas se você mandar um `responsavel`, ele precisa vir completo, com `nome` e `email`.

## Derive, não copie

Esta é a ideia da nota inteira. Lado a lado:

```ts
// Copiado à mão: três lugares pra manter
type CriarTarefaInput = { titulo: string; prioridade: "baixa" | "média" | "alta"; prazo?: string };
type TarefaNaLista    = { id: number; titulo: string; concluida: boolean };

// Derivado: um lugar só
type CriarTarefaInput2     = Omit<Tarefa, "id" | "criadaEm" | "concluida">;
type AtualizarTarefaInput  = Partial<CriarTarefaInput2> & { concluida?: boolean };
type TarefaNaLista2        = Pick<Tarefa, "id" | "titulo" | "concluida">;
```

Agora adicione `tags: string[]` na `Tarefa`. Na versão copiada, você precisa lembrar de cada tipo. Na derivada, `CriarTarefaInput2` e `AtualizarTarefaInput` já ganham o campo novo, e o compilador passa a apontar todo lugar que cria uma tarefa sem `tags`. **Uma fonte da verdade, o resto deriva dela.**

Só não exagere. Um `Partial<Pick<Omit<Required<T>, "a">, "b">>` vira um enigma. Quando ficar comprido, dê nome aos passos: `type Editavel = Omit<Tarefa, "id">;` e depois `type Edicao = Partial<Editavel>;`.

## Tipos a partir de valores e funções

Às vezes a ordem é inversa: o **valor** vem primeiro e você quer o tipo dele. No lugar de um tipo, `typeof` pega o tipo de um valor; `ReturnType` pega o que uma função devolve; `Parameters`, o que ela recebe.

```ts
const CONFIG_PADRAO = { tema: "claro", meta: 30 };
type Config = typeof CONFIG_PADRAO;          // { tema: string; meta: number }

function criarUsuario(nome: string, admin: boolean) {
  return { nome, admin, criadoEm: new Date() };
}
type Usuario = ReturnType<typeof criarUsuario>; // { nome: string; admin: boolean; criadoEm: Date }
type Args    = Parameters<typeof criarUsuario>; // [nome: string, admin: boolean]
```

Se a função mudar, `Usuario` muda junto. Pra funções `async`, que devolvem uma Promise, o `Awaited` "abre o embrulho":

```ts
async function carregar(): Promise<Tarefa[]> { return []; }
type Carregado = Awaited<ReturnType<typeof carregar>>; // Tarefa[], sem a Promise
```

E pra pegar o tipo de **um campo só**, use colchetes: `type Prioridade = Tarefa["prioridade"];` dá `"baixa" | "média" | "alta"`.

## Record, Readonly e os que mexem em uniões

O `Record<Chave, Valor>` descreve um dicionário. Quando a chave é uma união, ele **exige todas**: esqueceu uma, o compilador acusa.

```ts
const cores: Record<Prioridade, string> = {
  baixa: "verde",
  média: "amarelo",
  alta: "vermelho", // tire esta linha e aparece: Property 'alta' is missing
};
```

O `Readonly<T>` impede alterar os campos. Fica ótimo na assinatura, pra deixar claro que a função só **lê**:

```ts
function mostrar(t: Readonly<Tarefa>) {
  t.titulo = "x"; // erro: Cannot assign to 'titulo' because it is a read-only property
}
```

Ele vale só na compilação e só no primeiro nível, como o `Partial`. Por fim, três que trabalham com [[Union Types e Narrowing|uniões]]:

```ts
type Status = "a fazer" | "fazendo" | "feito" | "cancelado";
type Ativo = Exclude<Status, "feito" | "cancelado">; // "a fazer" | "fazendo"
type Final = Extract<Status, "feito" | "cancelado">; // "feito" | "cancelado"
type Nome  = NonNullable<string | null | undefined>; // string
```

`Exclude` tira opções da união, `Extract` fica só com algumas e `NonNullable` tira `null` e `undefined`.

## Resumo

- Escreva o tipo principal uma vez e derive o resto: mudou o principal, os derivados acompanham.
- `Omit` tira campos e não acusa nome errado; `Pick` escolhe campos e acusa. Confira passando o mouse.
- `Partial` deixa tudo opcional (edições), `Required` deixa tudo obrigatório; os dois só no primeiro nível.
- `typeof valor`, `ReturnType<typeof f>`, `Awaited<...>` e `T["campo"]` tiram tipos do que já existe.
- `Record<União, V>` obriga a cobrir todas as opções da união.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/livros/`.

**Desafio (35 min).** Você vai montar a parte de tipos de um cadastro de livros, do jeito que uma API faria. Em `praticas/livros/tipos.ts`, crie a `interface Livro` com `id: number`, `titulo`, `autor`, `paginas: number`, `lido: boolean`, `nota?: 1 | 2 | 3 | 4 | 5` e `adicionadoEm: string`. Derive, sem repetir nenhum campo: `NovoLivro` (sem `id` e `adicionadoEm`), `AtualizarLivro` (tudo opcional, sem `id` e `adicionadoEm`) e `CartaoLivro` (só `titulo`, `autor` e `nota`). Escreva `adicionar(lista, dados: NovoLivro)` e `atualizar(livro, mudancas: AtualizarLivro)`, ambas devolvendo dados novos sem alterar os originais. Por fim, adicione `genero: string` ao `Livro`.

> [!todo] Pronto quando
> - passar o mouse em `NovoLivro`, `AtualizarLivro` e `CartaoLivro` mostra exatamente os campos pedidos;
> - `atualizar(livro, { id: 5 })` dá erro de compilação;
> - depois de adicionar `genero`, `npx tsc --noEmit` só acusa os lugares que **criam** livros (os dados de exemplo), e nenhum tipo derivado precisou ser editado.

> [!tip]- Dica
> Comece pelo `NovoLivro` com `Omit` e reaproveite ele: o `AtualizarLivro` é o `Partial` do `NovoLivro`.

> [!success]- Solução
> ```ts
> interface Livro {
>   id: number;
>   titulo: string;
>   autor: string;
>   paginas: number;
>   lido: boolean;
>   nota?: 1 | 2 | 3 | 4 | 5;
>   adicionadoEm: string;
> }
>
> type NovoLivro = Omit<Livro, "id" | "adicionadoEm">;
> type AtualizarLivro = Partial<NovoLivro>;          // reaproveita o passo anterior
> type CartaoLivro = Pick<Livro, "titulo" | "autor" | "nota">;
>
> function adicionar(lista: readonly Livro[], dados: NovoLivro): Livro[] {
>   const novo: Livro = { ...dados, id: Date.now(), adicionadoEm: new Date().toISOString() };
>   return [...lista, novo]; // lista nova; a original fica intacta
> }
>
> function atualizar(livro: Livro, mudancas: AtualizarLivro): Livro {
>   return { ...livro, ...mudancas };
> }
>
> const cartao: CartaoLivro = { titulo: "Clean Code", autor: "Robert C. Martin" }; // nota é opcional
> ```
> Funciona porque todo tipo derivado aponta pro `Livro`: um campo novo lá aparece em todos. O erro mais comum é escrever `AtualizarLivro = Partial<Livro>`, que deixa o `id` editável.

## Me teste

> [!question]- Qual a diferença entre `Pick` e `Omit`?
> `Pick<T, K>` fica só com as chaves K; `Omit<T, K>` fica com todas, menos as K. E só o `Pick` reclama de um nome de campo que não existe.

> [!question]- Por que derivar tipos em vez de escrever cada um à mão?
> Pra ter uma fonte da verdade. Ao mudar o tipo principal, os derivados acompanham sozinhos e não saem de sincronia sem ninguém perceber.

> [!question]- Como pegar o tipo de retorno de uma função `async`, sem a Promise?
> `Awaited<ReturnType<typeof funcao>>`. O `ReturnType` dá a `Promise<T>` e o `Awaited` tira o embrulho, sobrando o `T`.

> [!question]- O que o `Record<Prioridade, string>` garante que um objeto comum não garante?
> Que todas as opções da união `Prioridade` estão presentes como chave. Se faltar uma, o compilador acusa `Property '...' is missing`.

> [!question]+ `type Dados = Omit<Tarefa, "idd">` (com o nome do campo errado). O que acontece?
> - a) Erro de compilação: `"idd"` não existe em `Tarefa`
> - b) `Dados` fica sem nenhum campo
> - c) `Dados` fica com todos os campos opcionais
> - d) Compila sem erro e `Dados` continua igual a `Tarefa`, com o `id`
>
> > [!check]- Resposta
> > **d)** O `Omit` aceita qualquer nome, existente ou não, e simplesmente não remove nada. A a) é o que muita gente espera, mas quem acusa nome errado é o `Pick`. Por isso vale conferir o tipo final passando o mouse.

> [!question]+ Qual tipo representa "editar uma tarefa mudando só o que vier, sem poder trocar o `id`"?
> - a) `Partial<Omit<Tarefa, "id">>`
> - b) `Partial<Tarefa>`
> - c) `Pick<Tarefa, "id">`
> - d) `Required<Omit<Tarefa, "id">>`
>
> > [!check]- Resposta
> > **a)** O `Omit` tira o `id` e o `Partial` deixa o resto opcional. A b) é o erro comum: tudo fica opcional, inclusive o `id`, então dá pra mandar um id novo numa edição.

## Consulta rápida

| Utility | Resultado |
|---|---|
| `Partial<T>` / `Required<T>` | Tudo opcional / tudo obrigatório |
| `Readonly<T>` | Tudo somente leitura (primeiro nível) |
| `Pick<T, K>` / `Omit<T, K>` | Só as chaves K / tudo menos K |
| `Record<K, V>` | Dicionário com chaves K e valores V |
| `Exclude<U, X>` / `Extract<U, X>` | Tira / fica com membros da união |
| `NonNullable<T>` | Sem `null` e `undefined` |
| `ReturnType<typeof f>` / `Parameters<typeof f>` | Retorno / parâmetros de uma função |
| `Awaited<T>` | O valor de dentro da Promise |
| `T["campo"]` | O tipo de uma propriedade |

- [TypeScript Handbook: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html): a lista oficial completa, cada um com um exemplo curto.

## Conexões

**Antes:** [[Generics]], [[Interfaces e Type Aliases]] · **Depois:** [[Git Básico]] · **Relacionados:** [[Validação com Zod]], [[Union Types e Narrowing]], [[Objetos e Arrays no JavaScript]], [[ORM e Prisma|ORM]]
