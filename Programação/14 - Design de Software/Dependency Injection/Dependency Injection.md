---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[SOLID]]"
  - "[[Mocks e Stubs]]"
proximo: "[[Padrões Criacionais (Factory, Builder e Singleton)]]"
relacionados:
  - "[[Interfaces e Classes Abstratas]]"
  - "[[Repository]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/design
nivel: escrito
revisado:
---

# Dependency Injection

> [!abstract] Por que isso importa
> Abra quase qualquer backend profissional (NestJS, Spring, .NET, Laravel) e você vai ver classes recebendo coisas no construtor em vez de criá-las. Isso é injeção de dependência, e é o motivo de essas bases de código serem testáveis. O conceito é simples, o nome assusta, e entendê-lo destrava a leitura de frameworks inteiros.

**Ao final, você consegue:**
- trocar um `new` escondido dentro de uma classe por uma dependência recebida no construtor;
- montar o programa num lugar só (a raiz de composição) e trocar peças pros testes;
- explicar a diferença entre o conceito e os frameworks de injeção.

## A tomada em vez da fiação embutida

Um abajur com o fio soldado direto na parede funciona, mas pra trocar a lâmpada por outra marca, ou testar o abajur em outro lugar, você tem que quebrar a parede. Um abajur com **plugue** recebe a energia de fora: liga em qualquer tomada. Esse é o gancho. **Injeção de dependência** é a classe ter plugue: ela recebe o que precisa, em vez de soldar a dependência dentro dela.

```ts
// Fiação soldada: a classe cria o que usa
class ServicoDeTarefas {
  private repo = new RepositorioJson("tarefas.json");   // preso ao disco
  private notificador = new EmailSmtp("smtp.empresa");  // preso a um servidor real

  async concluir(id: number) { /* ... */ }
}

// Com plugue: recebe pelo construtor
class ServicoDeTarefas {
  constructor(
    private repo: RepositorioDeTarefas,   // a interface, não a classe concreta
    private notificador: Notificador,
  ) {}

  async concluir(id: number) { /* ... */ }
}
```

O código de `concluir` é igual nos dois. Muda **quem decide** qual repositório e qual notificador usar: antes era a própria classe, agora é quem a cria. É o D do [[SOLID]] na prática.

## Montar tudo num lugar só

Se as classes não criam as dependências, alguém cria. Esse lugar é a **raiz de composição**: o ponto de entrada do programa (o `main.ts` de um CLI, o arquivo que sobe o servidor numa API). É o único lugar que conhece as classes concretas:

```ts
// main.ts: a raiz de composição
const repo = new RepositorioJson("tarefas.json");
const notificador = new EmailSmtp(process.env.SMTP_HOST!);
const servico = new ServicoDeTarefas(repo, notificador);

await executarCli(process.argv.slice(2), servico);
```

E nos testes, a mesma classe é montada com peças falsas ([[Mocks e Stubs]]):

```ts
it("conclui e avisa", async () => {
  const repo = new RepositorioEmMemoria();
  const notificador = { enviar: vi.fn().mockResolvedValue(undefined) };
  const servico = new ServicoDeTarefas(repo, notificador);
  // ...
});
```

Nenhum disco, nenhum e-mail, nenhum truque. É por isso que DI e testabilidade andam juntas.

> [!warning] Erro comum
> Injetar a classe concreta: `constructor(private repo: RepositorioJson)`. Você ganhou o plugue, mas ele só encaixa numa tomada. Pra trocar no teste, o tipo do parâmetro precisa ser a **interface** (`RepositorioDeTarefas`).

## Função também recebe dependência

DI não é coisa só de classe. Uma função pode receber as dependências por parâmetro, e é a forma mais simples:

```ts
export async function concluirTarefa(
  id: number,
  deps: { repo: RepositorioDeTarefas; agora?: () => Date },
) {
  const tarefas = await deps.repo.listar();
  // ...
}
```

O `agora` injetado resolve o problema da data que muda (o teste passa uma data fixa), sem precisar de fake timers.

## O conceito e os frameworks

Frameworks como NestJS, Spring e Angular têm **containers de injeção**: você anota as classes e o framework cria e entrega as dependências sozinho. Isso é conveniente em sistemas grandes, mas **não é o conceito**. O conceito é só "receba em vez de criar", e funciona perfeitamente à mão, como nos exemplos acima. Em projetos pequenos e médios, a raiz de composição feita à mão é mais clara.

> [!info]- Aprofundamento: Service Locator
> Um anti-padrão parecido é o *service locator*: a classe chama `Container.get("repositorio")` lá dentro. Parece injeção, mas a dependência continua escondida dentro da classe (não aparece no construtor), e o teste precisa configurar um container global. Prefira receber pelo construtor: a lista de dependências fica visível na assinatura.

## Resumo

- Injeção de dependência é dar plugue à classe: ela recebe o que precisa em vez de soldar a dependência dentro.
- O tipo da dependência é a interface; a classe concreta só aparece na raiz de composição.
- A raiz de composição (o `main`) monta o programa; os testes montam a mesma classe com peças falsas.
- Funções também recebem dependências por parâmetro, inclusive o relógio.
- Frameworks automatizam a injeção, mas o conceito é só "receber em vez de criar".

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (30 min).** É a etapa 5 do projeto. Procure no gerenciador todo `new` de algo que fala com o mundo de fora (repositório, logger, relógio) que esteja dentro de uma função ou classe de regra. Troque por dependências recebidas, tipadas pela interface, e concentre toda a montagem no `main.ts`. Escreva um teste que monta o comando com o repositório em memória e um relógio fixo.

> [!todo] Pronto quando
> - só o `main.ts` cria `RepositorioJson` e lê variáveis de ambiente;
> - as funções de comando recebem o repositório tipado pela interface;
> - existe um teste que usa repositório em memória e data fixa;
> - trocar o repositório do programa inteiro é mudar uma linha do `main.ts`.

> [!tip]- Dica
> Use o `git grep -n "new Repositorio"` e `git grep -n "new Date()"` pra achar os pontos soldados. Datas fora do `main` geralmente viram um parâmetro `agora: () => Date` com padrão `() => new Date()`.

> [!success]- Solução
> ```ts
> // src/cli/executar.ts
> export interface Dependencias {
>   repo: RepositorioDeTarefas;
>   agora: () => Date;
> }
> export async function executar(comando: Comando, deps: Dependencias): Promise<string> {
>   const tarefas = await deps.repo.listar();
>   // ... usa deps.agora() pra prazos
> }
>
> // src/main.ts: a raiz de composição
> const deps: Dependencias = {
>   repo: new RepositorioJson(process.env.TAREFAS_ARQUIVO ?? "tarefas.json"),
>   agora: () => new Date(),
> };
> console.log(await executar(interpretar(process.argv.slice(2)), deps));
>
> // test/executar.test.ts
> const deps = { repo: new RepositorioEmMemoria(), agora: () => new Date("2026-03-10T12:00:00Z") };
> ```
> O erro mais comum é deixar um `new Date()` escondido numa função de formatação: o teste de "atrasada" passa hoje e falha amanhã.

## Me teste

> [!question]- O que é injeção de dependência, em uma frase?
> A classe ou função recebe de fora as dependências de que precisa (pelo construtor ou por parâmetro), em vez de criá-las lá dentro.

> [!question]- O que é a raiz de composição?
> O único lugar do programa, normalmente o ponto de entrada, que cria as classes concretas e monta tudo, passando as dependências pra quem precisa.

> [!question]- Por que o tipo da dependência deve ser a interface e não a classe concreta?
> Porque só assim qualquer implementação que cumpra o contrato pode ser passada, inclusive uma falsa nos testes. Tipando pela classe concreta, você volta a ficar preso a ela.

> [!question]- Qual princípio do [[SOLID]] a injeção de dependência realiza?
> O D, Inversão de Dependência: a regra depende de abstrações, e quem escolhe a implementação concreta é quem monta o programa.

> [!question]+ Qual destes trechos usa injeção de dependência?
> - a) `class A { private b = new B(); }`
> - b) `class A { constructor(private b: InterfaceB) {} }`
> - c) `class A { metodo() { const b = Container.get("b"); } }`
> - d) `class A extends B {}`
>
> > [!check]- Resposta
> > **b)** A dependência vem de fora, tipada pela interface, e aparece na assinatura. Em (a) ela é criada dentro; em (c) é buscada num container global lá dentro (service locator), o que esconde a dependência; (d) é herança, outra coisa.

## Conexões

**Antes:** [[SOLID]], [[Mocks e Stubs]] · **Depois:** [[Padrões Criacionais (Factory, Builder e Singleton)]] · **Relacionados:** [[Interfaces e Classes Abstratas]], [[Repository]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
