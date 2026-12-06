---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Interfaces e Type Aliases]]"
  - "[[Funções]]"
proximo: "[[Promises]]"
relacionados:
  - "[[Orientação a Objetos]]"
  - "[[Encapsulamento]]"
  - "[[Herança e Polimorfismo]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Classes no TypeScript

> [!abstract] Por que isso importa
> Muito código moderno prefere funções, mas classes aparecem o tempo todo no trabalho: erros customizados num back-end, serviços no NestJS, clientes de SDK, estruturas de dados em entrevista. Você vai ler e escrever classes em PRs de verdade. Saber a sintaxe e as duas armadilhas clássicas (o `this` que se perde e o `private` que não protege) evita bugs que confundem até gente experiente.

**Ao final, você consegue:**
- escrever uma classe com `constructor`, métodos, `readonly` e campos privados com `#`;
- explicar por que um método passado como callback quebra com `Cannot read properties of undefined` e corrigir com uma arrow;
- criar um erro customizado com `extends Error` e tratá-lo com `instanceof`.

## A classe é o molde, cada new é um objeto

Uma **classe** é um molde pra criar objetos que têm **dados e comportamento juntos**. Pense na planta de uma casa: com uma planta só você constrói várias casas, cada uma com os seus móveis. O exemplo que vai voltar nesta nota é uma lista de tarefas:

```ts
type Tarefa = { id: number; titulo: string; concluida: boolean };

class ListaDeTarefas {
  nome: string;             // propriedade com tipo
  tarefas: Tarefa[] = [];   // já nasce com um valor

  constructor(nome: string) {   // roda no momento do "new"
    this.nome = nome;
  }

  adicionar(titulo: string): Tarefa {   // método
    const tarefa = { id: this.tarefas.length + 1, titulo, concluida: false };
    this.tarefas.push(tarefa);
    return tarefa;
  }
}

const trabalho = new ListaDeTarefas("Trabalho");
const estudos = new ListaDeTarefas("Estudos");
trabalho.adicionar("Revisar PR");
trabalho.tarefas.length; // 1
estudos.tarefas.length;  // 0: cada objeto tem os próprios dados
```

`trabalho` e `estudos` são **instâncias** da mesma classe, e cada `new` cria um objeto independente. O `constructor` prepara o objeto recém-criado. E o **`this`**, dentro de um método, quer dizer "este objeto aqui": em `trabalho.adicionar(...)`, o `this` é o `trabalho`.

> [!warning] Erro comum
> Com `strict` ligado, declarar uma propriedade sem dar valor gera `Property 'nome' has no initializer and is not definitely assigned in the constructor.` Toda propriedade precisa de valor, na declaração (`tarefas = []`) ou no `constructor`. Outro tropeço: escrever `tarefas.push(...)` sem o `this.` dentro do método. Isso procura uma variável solta, que não existe.

## O this que se perde no callback

O `this` **não é fixo**: ele é o que vem antes do ponto **na hora da chamada**. Quando você passa só o método, sem o objeto, não tem nada antes do ponto:

```ts
const lista = new ListaDeTarefas("Estudos");

["Ler a doc", "Fazer o desafio"].forEach(lista.adicionar);
// TypeError: Cannot read properties of undefined (reading 'tarefas')

["Ler a doc", "Fazer o desafio"].forEach((t) => lista.adicionar(t)); // funciona
```

O `forEach` recebeu a função solta e chamou sem objeto, então o `this` virou `undefined`. A arrow resolve porque ela chama `lista.adicionar(t)` do jeito normal, com o objeto antes do ponto. O TypeScript **não avisa** esse erro: ele só aparece quando o código roda.

> [!info]- Aprofundamento: método escrito como arrow
> Dá pra declarar o método como propriedade: `adicionar = (titulo: string) => { ... }`. Assim o `this` fica preso ao objeto e o método pode ser passado solto. O custo é que cada instância ganha uma cópia própria da função. Em código de time, a arrow na hora de passar o callback é o mais comum.

## Dados que se protegem sozinhos

Aqui está o motivo de usar uma classe: ela pode **proteger** os próprios dados. Na versão acima, qualquer código pode fazer `lista.tarefas.push({ id: 1, titulo: "", concluida: false })` e furar as regras. Veja a versão que se defende:

```ts
class ListaDeTarefas {
  readonly nome: string;      // definido no constructor, nunca mais muda
  #tarefas: Tarefa[] = [];    // privado de verdade: só a classe enxerga
  #proximoId = 1;

  constructor(nome: string) {
    this.nome = nome;
  }

  adicionar(titulo: string): Tarefa {
    const limpo = titulo.trim();
    if (!limpo) throw new Error("Título vazio");
    if (this.#tarefas.some((t) => t.titulo === limpo)) throw new Error(`Tarefa repetida: ${limpo}`);
    const tarefa = { id: this.#proximoId++, titulo: limpo, concluida: false };
    this.#tarefas.push(tarefa);
    return tarefa;
  }

  get pendentes(): Tarefa[] {   // getter: lido como propriedade, sem parênteses
    return this.#tarefas.filter((t) => !t.concluida);
  }
}

const lista = new ListaDeTarefas("Estudos");
lista.adicionar("Estudar classes");
lista.pendentes.length; // 1
lista.nome = "Outra";   // erro: Cannot assign to 'nome' because it is a read-only property.
lista.#tarefas;         // erro: o campo # não existe fora da classe
```

A regra "sem título vazio nem repetido" mora no `adicionar`, e agora ele é a **única porta de entrada**. O getter `pendentes` deixa todo mundo ler, sem deixar ninguém escrever na lista.

Existem dois jeitos de deixar algo privado, e a diferença cai em entrevista:

| Modificador | Quem acessa | Protege quando o código roda? |
|---|---|---|
| nenhum (`public`) | todo mundo | não se aplica |
| `private` | só a classe | não: só o TypeScript confere |
| `protected` | a classe e as filhas | não: só o TypeScript confere |
| `#campo` | só a classe | sim: é privacidade do próprio JavaScript |

> [!warning] Erro comum
> Achar que `private` esconde o dado. Ele é checado **só na compilação**: no JavaScript que roda, o campo é comum, e um `(lista as any).tarefas` acessa sem problema. Quando o dado precisa mesmo ficar escondido, use `#`. Você vai ver muito `private` em código existente (NestJS, Angular), e tudo bem: lá ele é uma convenção do time.

## Contratos, erros customizados e static

Uma `interface` pode descrever o que uma classe precisa ter. O **`implements`** obriga a classe a cumprir o contrato, e o TypeScript acusa se faltar um método:

```ts
interface Repositorio {
  listar(): Tarefa[];
  adicionar(tarefa: Tarefa): void;
}

class RepositorioEmMemoria implements Repositorio {
  #itens: Tarefa[] = [];
  listar() { return [...this.#itens]; } // devolve cópia: ninguém altera por fora
  adicionar(tarefa: Tarefa) { this.#itens.push(tarefa); }
}
```

O ganho real: amanhã você cria um `RepositorioEmArquivo` com a mesma interface e troca um pelo outro sem mexer no resto do programa.

A **herança** (`extends`) faz uma classe receber tudo de outra. O uso que você mais vai ver no trabalho é o **erro customizado**, que deixa o `catch` distinguir um erro esperado de um bug:

```ts
class TarefaNaoEncontrada extends Error {
  readonly id: number;
  constructor(id: number) {
    super(`Tarefa ${id} não encontrada`); // chama o constructor do pai (Error)
    this.name = "TarefaNaoEncontrada";    // aparece no stack trace
    this.id = id;
  }
}

try {
  throw new TarefaNaoEncontrada(42);
} catch (erro) {
  if (erro instanceof TarefaNaoEncontrada) console.error(erro.message); // esperado
  else throw erro;                                                      // bug: deixa subir
}
```

Numa classe filha, o `super(...)` vem **antes** de qualquer `this`. Se inverter, o TypeScript avisa: `'super' must be called before accessing 'this' in the constructor of a derived class.`

Por último, **`static`** marca algo que pertence à classe, e não a cada objeto. É comum em jeitos alternativos de criar instâncias:

```ts
class ListaDeTarefas {
  // ...o resto da classe
  static comTitulos(nome: string, titulos: string[]): ListaDeTarefas {
    const lista = new ListaDeTarefas(nome);
    for (const t of titulos) lista.adicionar(t);
    return lista;
  }
}

ListaDeTarefas.comTitulos("Semana", ["Estudar", "Treinar"]); // chamado na classe
```

> [!info]- Aprofundamento: o atalho `constructor(public nome: string)`
> O TypeScript aceita declarar e atribuir a propriedade no próprio parâmetro: `constructor(readonly nome: string) {}`. É curto, mas é sintaxe **só do TypeScript**: o Node rodando arquivos `.ts` direto (sem `tsx` nem `tsc`) recusa esse atalho. A opção `erasableSyntaxOnly` do `tsconfig` (TypeScript 5.8+) acusa esse uso. Se o projeto roda `.ts` direto no Node, use a forma longa.

Um conselho final: **não use classe pra tudo**. Um cálculo é uma função pura. A classe vale a pena quando há **estado e regras** que precisam andar juntos, como a lista que não aceita título repetido. Quando usar herança e quando preferir [[Composição e Agregação|Composição]] é assunto de [[Orientação a Objetos]], no Estágio 3.

## Resumo

- Classe vale quando há estado e regras juntos; a regra mora no método, e os dados ficam em `#campos`.
- Cada `new` cria uma instância independente; dentro do método, o objeto é `this`.
- `private` só existe na compilação; `#campo` é privado de verdade.
- Método passado solto como callback perde o `this`: use `(x) => obj.metodo(x)`.
- `extends Error` com `super(mensagem)` cria erros que o `catch` reconhece com `instanceof`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/cronometro/`.

**Desafio (40 min).** Você quer cronometrar as suas sessões de estudo. Em `praticas/cronometro/cronometro.ts`, crie a classe `Cronometro` com `iniciar()`, `pausar()`, `retomar()` e `parar()`, que devolve os minutos totais. Guarde o estado em campos `#`: o momento de início, o tempo acumulado e o status `"parado" | "rodando" | "pausado"`. Chamadas fora de ordem (pausar um cronômetro parado, iniciar um que já roda) lançam `Error` com mensagem clara. Exponha o status com um getter. Pra testar sem esperar minutos de verdade, receba no constructor uma função `relogio = () => Date.now()` e, no teste, passe um relógio falso.

> [!todo] Pronto quando
> - com um relógio falso, iniciar → avançar 10 min → pausar → avançar 5 min → retomar → avançar 20 min → parar devolve `30`;
> - `pausar()` num cronômetro parado lança um erro com mensagem clara;
> - `crono.status = "rodando"` dá erro de compilação.

> [!tip]- Dica
> O relógio falso pode ser uma variável `agora` e uma arrow `() => agora`. Pra "avançar o tempo", some milissegundos em `agora`. No `pausar`, acumule `relogio() - inicio`; no `retomar`, marque um novo início.

> [!success]- Solução
> ```ts
> type Status = "parado" | "rodando" | "pausado";
>
> class Cronometro {
>   #status: Status = "parado";
>   #inicio = 0;      // quando o trecho atual começou (ms)
>   #acumulado = 0;   // soma dos trechos já fechados (ms)
>   #relogio: () => number;
>
>   constructor(relogio: () => number = () => Date.now()) {
>     this.#relogio = relogio;
>   }
>
>   get status(): Status {   // só getter: de fora, só leitura
>     return this.#status;
>   }
>
>   iniciar() {
>     if (this.#status !== "parado") throw new Error("O cronômetro já foi iniciado");
>     this.#acumulado = 0;
>     this.#inicio = this.#relogio();
>     this.#status = "rodando";
>   }
>
>   pausar() {
>     if (this.#status !== "rodando") throw new Error("Só dá pra pausar um cronômetro rodando");
>     this.#acumulado += this.#relogio() - this.#inicio;
>     this.#status = "pausado";
>   }
>
>   retomar() {
>     if (this.#status !== "pausado") throw new Error("Só dá pra retomar um cronômetro pausado");
>     this.#inicio = this.#relogio();
>     this.#status = "rodando";
>   }
>
>   parar(): number {
>     if (this.#status === "parado") throw new Error("O cronômetro não está rodando");
>     if (this.#status === "rodando") this.#acumulado += this.#relogio() - this.#inicio;
>     this.#status = "parado";
>     return Math.round(this.#acumulado / 60_000); // ms -> minutos
>   }
> }
>
> // Teste com relógio falso
> let agora = 0;
> const min = 60_000;
> const crono = new Cronometro(() => agora);
> crono.iniciar();  agora += 10 * min;
> crono.pausar();   agora += 5 * min;   // pausado: não conta
> crono.retomar();  agora += 20 * min;
> console.log(crono.parar()); // 30
> ```
> Funciona porque cada método confere o status antes de mexer no tempo, e ninguém de fora consegue trocar o status. O erro mais comum é esquecer de somar o último trecho no `parar()` quando ele é chamado com o cronômetro rodando.

No [[Estruturas de Dados do Zero]], pilha, fila e hash table são exatamente isto: uma classe com os dados em `#campos` e métodos que garantem as regras.

## Me teste

> [!question]- Qual a diferença entre classe e instância?
> A classe é o molde. A instância é cada objeto criado com `new` a partir dela, com os próprios dados: mexer em um não altera o outro.

> [!question]- Por que `["a", "b"].forEach(lista.adicionar)` quebra com `Cannot read properties of undefined`?
> Porque o `forEach` recebe a função solta e chama sem objeto antes do ponto, então o `this` vira `undefined`. A correção é `forEach((t) => lista.adicionar(t))`.

> [!question]- Pra que serve o `implements` numa classe?
> Pra obrigar a classe a cumprir o formato de uma interface: se faltar um método, o TypeScript acusa. Assim dá pra trocar uma implementação por outra (memória, arquivo) sem mexer no resto do código.

> [!question]- Por que criar `class TarefaNaoEncontrada extends Error` em vez de lançar `new Error(...)`?
> Pra que o `catch` consiga reconhecer o erro esperado com `instanceof` e tratá-lo, deixando os outros erros subirem. Com um `Error` genérico, você teria que comparar o texto da mensagem.

> [!question]+ Você marcou o campo `saldo` como `private`. O que acontece com `(conta as any).saldo` quando o código roda?
> - a) Lança um erro de acesso negado
> - b) Devolve `undefined`, porque o campo fica escondido
> - c) Devolve o valor normalmente
> - d) Não compila de jeito nenhum
>
> > [!check]- Resposta
> > **c)** `private` é checado só pelo TypeScript na compilação; o `as any` desliga essa checagem, e no JavaScript o campo é comum. A confusão mais comum é a a): quem bloqueia o acesso de verdade é o `#campo`.

> [!question]+ Numa classe filha, o que precisa vir antes de qualquer `this` no constructor?
> - a) `super(...)`
> - b) `this.name = ...`
> - c) `return this`
> - d) Nada, a ordem não importa
>
> > [!check]- Resposta
> > **a)** O objeto só existe depois que o constructor do pai roda, então `super(...)` vem primeiro. A d) é o erro comum: o TypeScript recusa com `'super' must be called before accessing 'this'`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `new X(...)` | Cria uma instância |
| `readonly a` | Não muda depois do constructor |
| `#a` / `private a` | Privado de verdade / só na compilação |
| `get a() { }` | Getter: lido como propriedade |
| `static f()` | Pertence à classe: `X.f()` |
| `class Y extends X` + `super()` | Herança |
| `class X implements I` | Cumpre uma interface |

- [TypeScript Handbook: Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html): a referência completa, com cada modificador e exemplos.
- [MDN: Private properties](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties): como o `#` funciona no JavaScript e por que ele é diferente do `private`.

## Conexões

**Antes:** [[Interfaces e Type Aliases]], [[Funções]] · **Depois:** [[Promises]] · **Relacionados:** [[Orientação a Objetos]], [[Encapsulamento]], [[Herança e Polimorfismo|Herança]] · **Projeto:** [[Estruturas de Dados do Zero]]
