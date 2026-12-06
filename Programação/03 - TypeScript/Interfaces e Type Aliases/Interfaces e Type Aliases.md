---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Tipos Básicos do TypeScript]]"
  - "[[null e undefined]]"
proximo: "[[Union Types e Narrowing]]"
relacionados:
  - "[[Utility Types]]"
  - "[[Generics]]"
  - "[[Interfaces e Classes Abstratas]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Interfaces e Type Aliases

> [!abstract] Por que isso importa
> Em qualquer projeto TypeScript, a primeira coisa que você lê é a pasta de tipos: o formato de um usuário, de um pedido, da resposta da API. Num PR, é ali que o revisor olha primeiro, porque um tipo bem desenhado impede uma classe inteira de bugs. E "qual a diferença entre `interface` e `type`?" é pergunta clássica de entrevista pra vaga júnior.

**Ao final, você consegue:**
- descrever o formato dos dados do seu programa com `interface` e `type`, usando `?` e `readonly` onde fazem sentido;
- explicar a tipagem estrutural e por que um objeto com campo a mais às vezes passa e às vezes não;
- escolher entre `interface` e `type` e justificar a escolha numa entrevista.

## Dando nome ao formato de um objeto

O seu gerenciador de tarefas tem uma dúzia de funções: adicionar, concluir, listar, salvar. Em cada uma, o parâmetro é `{ id: number; titulo: string; concluida: boolean }`, escrito de novo. Um dia a tarefa ganha um prazo, e você precisa achar as doze. Esquece uma, e é ali que o bug mora.

A `interface` e o `type` resolvem isso: eles dão **um nome ao formato de um objeto**. Você descreve uma vez e reusa em todo o programa.

```ts
interface Tarefa {
  id: number;
  titulo: string;
  concluida: boolean;
}

type Usuario = {
  nome: string;
  email: string;
};

const t: Tarefa = { id: 1, titulo: "Estudar", concluida: false };
const u: Usuario = { nome: "Ana" };
// erro: Property 'email' is missing in type '{ nome: string; }' but required in type 'Usuario'.
```

Pra descrever objetos, as duas formas fazem a mesma coisa. A partir daqui, toda função que recebe uma `Tarefa` sabe o que tem dentro, o editor autocompleta os campos e o TypeScript avisa, pelo nome, o campo que falta.

Tipos usam outros tipos, e é assim que você monta o **modelo** do programa, a descrição de tudo o que ele manipula:

```ts
type Prioridade = "baixa" | "media" | "alta"; // só esses três textos

interface Tarefa {
  id: number;
  titulo: string;
  concluida: boolean;
  prioridade: Prioridade;
  criadaEm: string;   // data ISO, como em Datas e Fusos Horários
}

interface ArquivoDeTarefas {
  versao: 1;          // tipo literal: só aceita o número 1
  tarefas: Tarefa[];
}
```

O `versao: 1` parece inútil hoje. Mas no dia em que o formato do arquivo mudar, o programa vai saber se está lendo a versão 1 ou a 2.

Você vai encontrar código antigo com nomes como `ITarefa`, com um "I" na frente. É uma convenção que veio do C#. Em TypeScript moderno, o nome é só `Tarefa`.

## O que pode faltar e o que não pode mudar

Dois modificadores mudam o comportamento de um campo:

```ts
interface Tarefa {
  readonly id: number;   // não pode ser alterado depois de criado
  titulo: string;
  prazo?: string;        // pode não existir
}

const t: Tarefa = { id: 1, titulo: "Estudar" }; // sem prazo: tudo bem
t.id = 2;               // erro: Cannot assign to 'id' because it is a read-only property.
t.prazo.slice(0, 10);   // erro: 't.prazo' is possibly 'undefined'.
t.prazo?.slice(0, 10);  // ok: se não houver prazo, dá undefined
```

O **`?`** diz "esse campo pode faltar". Quando falta, o valor é `undefined`, e o TypeScript obriga você a tratar esse caso antes de usar, com `?.`, `??` ou um `if` (as ferramentas de [[null e undefined]]). O **`readonly`** protege campos que não deveriam mudar nunca, como o `id`.

> [!warning] Erro comum
> Colocar `?` em quase todo campo "pra não dar erro". Um tipo em que tudo é opcional não protege nada: qualquer objeto passa, até `{}`. Quando os campos dependem da situação (uma tarefa nova ainda não tem `id`), crie **um tipo pra cada situação**, derivando um do outro com os [[Utility Types]]: `Omit<Tarefa, "id">` é "uma tarefa sem o id".

O `readonly` tem um limite: é só uma conferência do compilador. Quando o programa roda, nada impede a mudança. Pra congelar um objeto de verdade, existe o `Object.freeze`.

## O formato é o que vale

Esta é a ideia que mais surpreende quem vem de Java ou C#. Lá, um objeto só é de um tipo se foi **declarado** desse tipo. No TypeScript, o que importa é o **formato**: se o objeto tem as propriedades certas, ele serve.

```ts
interface Ponto { x: number; y: number }

const p = { x: 1, y: 2, z: 3 };
const q: Ponto = p; // ok: tem x e y numéricos, isso basta
```

O `p` nunca foi declarado como `Ponto` e tem até um campo a mais, mas pro TypeScript isso basta. Isso se chama **tipagem estrutural**: a comparação é pela estrutura, não pelo nome. É como uma tomada: qualquer plugue com o formato certo encaixa, não importa a marca.

Tem uma exceção, que existe pra pegar erro de digitação:

```ts
const r: Ponto = { x: 1, y: 2, z: 3 };
// erro: Object literal may only specify known properties, and 'z' does not exist in type 'Ponto'.
```

Quando você escreve o objeto **direto** na atribuição, um campo a mais provavelmente é engano (talvez você quisesse escrever outro campo), então o TypeScript reclama. Passando por uma variável, como o `p`, ele aceita.

> [!warning] Erro comum
> Achar que o tipo confere os dados quando o programa roda. Tipos **somem** depois de compilados. Em `const tarefas = JSON.parse(texto) as Tarefa[]`, o `as` só diz ao TypeScript "confie em mim"; se o arquivo tiver `{ "titulo": 42 }`, nada reclama, e o erro aparece lá na frente. Dado que vem de fora (arquivo, API, formulário) precisa de [[Validação com Zod|Validação]] de verdade, assunto do Estágio 3.

## Dicionários, extensões e métodos

Quando um objeto funciona como **dicionário** (uma chave leva a um valor), o tipo certo é o **`Record<Chave, Valor>`**:

```ts
type XpPorDia = Record<string, number>;
const historico: XpPorDia = { "2026-11-14": 120, "2026-11-15": 80 };

const rotulo: Record<Prioridade, string> = {
  baixa: "(baixa)",
  media: "(média)",
  alta: "(ALTA)",
}; // se faltar uma prioridade, o TypeScript reclama
```

O segundo exemplo rende com o tempo. Quando você adicionar uma prioridade nova à união `Prioridade`, o TypeScript aponta **todos** os `Record` que esqueceram dela. Vira uma lista automática do que precisa ser atualizado.

Também dá pra montar um tipo a partir de outro, e descrever métodos, não só dados:

```ts
interface Pessoa { nome: string }
interface Aluno extends Pessoa { matricula: string }   // interface: extends
type Admin = Usuario & { permissoes: string[] };       // type: & junta os dois

interface Repositorio {
  listar(): Tarefa[];
  buscar(id: number): Tarefa | undefined;
  salvar(tarefa: Tarefa): void;
}
```

O `Aluno` tem `nome` e `matricula`; o `Admin` tem tudo do `Usuario` mais as `permissoes`. O `Repositorio` descreve o que um objeto precisa saber **fazer**, e uma classe pode cumprir esse contrato com `implements` ([[Classes no TypeScript]]).

## interface ou type?

A pergunta que todo mundo faz, e que cai em entrevista. Lado a lado:

| | `interface` | `type` |
|---|---|---|
| Formato de objeto | sim | sim |
| União (`"a" \| "b"`) | não | sim |
| Tupla, função, primitivo | não | sim |
| Estender | `extends` | `&` |
| Duas declarações com o mesmo nome | se somam em silêncio | dá erro |

A diferença que mais pesa é a união: `Prioridade` **só** dá pra escrever com `type`. A última linha tem uma armadilha: duas interfaces com o mesmo nome no mesmo escopo se **somam** sem aviso (isso se chama *declaration merging*). Com `type`, o nome repetido dá erro.

Na prática, os times seguem uma de duas regras: **`type` pra tudo**, ou **`interface` pra objetos e `type` pro resto**. As duas funcionam. O que importa é ser consistente no projeto, e numa entrevista a resposta boa é exatamente essa: explicar a diferença e dizer que segue o padrão do time.

## Resumo

- `interface` e `type` dão nome ao formato de um objeto: escreva uma vez, reuse em todo o programa.
- `?` é campo que pode faltar (vira `undefined`); `readonly` é campo que não muda (só na compilação).
- O TypeScript compara pelo formato, não pelo nome; campo a mais só dá erro em objeto escrito direto.
- Tipos somem quando o código roda: dado de fora precisa de validação, não de `as`.
- União só com `type`; `Record<K, V>` pra dicionários.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/biblioteca/`.

**Desafio (40 min).** Você está montando o back-end de um app de leitura. Em `praticas/biblioteca/modelo.ts`, crie os tipos `Autor`, `Livro` (com `autor: Autor`, `lidoEm?: string` e `nota?: 1 | 2 | 3 | 4 | 5`) e `Estante`, um `Record<string, Livro[]>` em que a chave é o nome da estante. Escreva `livrosLidos(estante: Estante): Livro[]` e `mediaDasNotas(livros: Livro[]): number | null`, que devolve `null` se nenhum livro tem nota. Crie dados de exemplo com 2 estantes e 5 livros.

> [!todo] Pronto quando
> - `livrosLidos` devolve só os livros com `lidoEm` e `mediaDasNotas` dá o número certo (e `null` pra uma lista sem notas);
> - dar `nota: 6` a um livro gera erro de compilação;
> - `npx -p typescript tsc --noEmit --strict --target es2022 modelo.ts` termina sem erro, e não há nenhum `any`.

> [!tip]- Dica
> `Object.values(estante)` devolve um array de arrays de livros; o `.flat()` junta tudo numa lista só. Na média, filtre primeiro os livros que têm nota.

> [!success]- Solução
> ```ts
> type Nota = 1 | 2 | 3 | 4 | 5;
>
> interface Autor {
>   nome: string;
>   pais?: string;
> }
>
> interface Livro {
>   readonly isbn: string;
>   titulo: string;
>   autor: Autor;
>   lidoEm?: string; // data ISO
>   nota?: Nota;
> }
>
> type Estante = Record<string, Livro[]>;
>
> function livrosLidos(estante: Estante): Livro[] {
>   return Object.values(estante)
>     .flat()
>     .filter((l) => l.lidoEm !== undefined);
> }
>
> function mediaDasNotas(livros: Livro[]): number | null {
>   const notas = livros.flatMap((l) => (l.nota === undefined ? [] : [l.nota]));
>   if (notas.length === 0) return null; // nenhum livro com nota
>   return notas.reduce((soma, n) => soma + n, 0) / notas.length;
> }
>
> const tolkien: Autor = { nome: "J. R. R. Tolkien", pais: "Reino Unido" };
> const machado: Autor = { nome: "Machado de Assis", pais: "Brasil" };
>
> const estante: Estante = {
>   ficcao: [
>     { isbn: "1", titulo: "O Hobbit", autor: tolkien, lidoEm: "2026-10-01", nota: 5 },
>     { isbn: "2", titulo: "O Senhor dos Anéis", autor: tolkien },
>   ],
>   classicos: [
>     { isbn: "3", titulo: "Dom Casmurro", autor: machado, lidoEm: "2026-08-15", nota: 4 },
>     { isbn: "4", titulo: "Memórias Póstumas", autor: machado, lidoEm: "2026-09-20" },
>     { isbn: "5", titulo: "Quincas Borba", autor: machado },
>   ],
> };
>
> const lidos = livrosLidos(estante);
> console.log(lidos.map((l) => l.titulo)); // [ 'O Hobbit', 'Dom Casmurro', 'Memórias Póstumas' ]
> console.log(mediaDasNotas(lidos));       // 4.5
> ```
> Funciona porque `Nota` é uma união de literais: qualquer número fora dela não compila. O erro mais comum é tipar a nota como `number`, que aceita 6, -1 e 3.7 sem reclamar.

No [[Gerenciador de Tarefas no Terminal]], a Etapa 2 começa pelo `tipos.ts`: o `type Tarefa` e o `type Comando` são o modelo do programa inteiro.

## Me teste

> [!question]- Qual a principal diferença prática entre `interface` e `type`?
> O `type` também representa uniões, tuplas, funções e primitivos; a `interface` só formatos de objeto (e duas com o mesmo nome se somam). Pra objetos, os dois servem; o importante é seguir o padrão do projeto.

> [!question]- O que significa o TypeScript ter tipagem estrutural?
> Que a compatibilidade é decidida pelo formato (as propriedades e os tipos delas), não pelo nome do tipo. Um objeto que nunca foi declarado como `Ponto`, mas tem `x` e `y` numéricos, serve como `Ponto`.

> [!question]- Por que colocar `?` em quase todos os campos é um problema?
> Porque o tipo deixa de proteger: qualquer objeto, até um vazio, passa. O melhor é criar um tipo pra cada situação, derivando com `Omit`, `Pick` e companhia.

> [!question]- `JSON.parse(texto) as Tarefa[]` garante que o arquivo tem tarefas válidas?
> Não. O `as` só diz ao TypeScript pra confiar, e os tipos somem quando o código roda. Se o arquivo tiver dados errados, nada reclama ali; dado de fora precisa ser validado.

> [!question]+ O que **só** o `type` consegue fazer, e a `interface` não?
> - a) Descrever o formato de um objeto
> - b) Ser estendido por outro tipo
> - c) Declarar uma união como `"baixa" | "media" | "alta"`
> - d) Ter propriedades opcionais
>
> > [!check]- Resposta
> > **c)** União, tupla e alias de primitivo só com `type`. A b) é a confusão comum: os dois podem ser estendidos, a `interface` com `extends` e o `type` com `&`.

> [!question]+ `interface Ponto { x: number; y: number }`. Qual linha dá erro?
> - a) `const p = { x: 1, y: 2, z: 3 }; const q: Ponto = p;`
> - b) `const r: Ponto = { x: 1, y: 2, z: 3 };`
> - c) `const s: Ponto = { x: 1, y: 2 };`
> - d) Nenhuma, campo a mais nunca dá erro
>
> > [!check]- Resposta
> > **b)** Objeto escrito direto na atribuição com campo a mais dá erro, porque provavelmente é engano de digitação. A a) passa: por uma variável, vale a tipagem estrutural, e ter `x` e `y` basta.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `interface X { a: string }` | Formato de objeto |
| `type X = { a: string }` | O mesmo, com `type` |
| `a?: T` | Campo opcional |
| `readonly a: T` | Não pode ser reatribuído |
| `Record<K, V>` | Dicionário |
| `interface B extends A` / `type B = A & {...}` | Estender / combinar |
| `metodo(x: T): R` | Método dentro do tipo |

- [TypeScript Handbook: Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html): cobre tudo desta nota, com mais exemplos.
- [Differences Between Type Aliases and Interfaces](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces): a resposta oficial pra "qual usar?".

## Conexões

**Antes:** [[Tipos Básicos do TypeScript]], [[null e undefined]] · **Depois:** [[Union Types e Narrowing]] · **Relacionados:** [[Utility Types]], [[Generics]], [[Interfaces e Classes Abstratas|Interfaces]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
