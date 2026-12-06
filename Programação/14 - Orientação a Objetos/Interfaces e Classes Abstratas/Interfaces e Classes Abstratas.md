---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Herança e Polimorfismo]]"
  - "[[Interfaces e Type Aliases]]"
proximo: "[[Composição e Agregação]]"
relacionados:
  - "[[Dependency Injection]]"
  - "[[Repository]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/orientacao-a-objetos
nivel: escrito
revisado:
---

# Interfaces e Classes Abstratas

> [!abstract] Por que isso importa
> No projeto do Estágio 3, o gerenciador precisa salvar em JSON de verdade e, nos testes, em memória. O código que usa o armazenamento não pode saber qual dos dois está recebendo. Isso só funciona se existir um **contrato** que os dois cumprem. Interface e classe abstrata são as duas formas de escrever esse contrato, e escolher entre elas é pergunta comum em entrevista.

**Ao final, você consegue:**
- escrever uma interface e fazer duas classes a implementarem com `implements`;
- criar uma classe abstrata que já traz parte do comportamento pronto;
- escolher entre interface e classe abstrata num caso real.

## A tomada de três pinos

A tomada da parede é um **contrato**: qualquer aparelho com o plugue certo funciona nela, seja geladeira, notebook ou ventilador. A tomada não sabe nem quer saber o que tem do outro lado. Esse é o gancho da **interface**: ela diz **o que** precisa existir, nunca **como** é feito.

```ts
interface RepositorioDeTarefas {
  listar(): Promise<Tarefa[]>;
  salvar(tarefas: Tarefa[]): Promise<void>;
}

class RepositorioJson implements RepositorioDeTarefas {
  constructor(private caminho: string) {}
  async listar() { return EsquemaArquivo.parse(JSON.parse(await readFile(this.caminho, "utf-8"))); }
  async salvar(tarefas: Tarefa[]) { await writeFile(this.caminho, JSON.stringify(tarefas, null, 2)); }
}

class RepositorioEmMemoria implements RepositorioDeTarefas {
  private tarefas: Tarefa[] = [];
  async listar() { return [...this.tarefas]; }
  async salvar(tarefas: Tarefa[]) { this.tarefas = [...tarefas]; }
}

// Quem usa depende só do contrato
async function concluirTarefa(repo: RepositorioDeTarefas, id: number) {
  const tarefas = await repo.listar();
  await repo.salvar(concluir(tarefas, id));
}
```

O `implements` faz o compilador conferir que a classe cumpre o contrato inteiro: faltou o `salvar`, ele reclama. E `concluirTarefa` funciona com qualquer um dos dois, que é o que permite testar sem disco.

## Classe abstrata: o contrato com parte pronta

Às vezes as implementações têm muito em comum. A **classe abstrata** é um contrato que já vem com uma parte do trabalho feito: os métodos comuns são escritos uma vez, e os abstratos ficam pra cada subclasse.

```ts
abstract class Exportador {
  // comum a todos: já pronto
  exportar(tarefas: Tarefa[]): string {
    const visiveis = tarefas.filter((t) => !t.concluida);
    return this.cabecalho() + visiveis.map((t) => this.linha(t)).join("\n");
  }
  // cada formato decide
  protected abstract cabecalho(): string;
  protected abstract linha(t: Tarefa): string;
}

class ExportadorCsv extends Exportador {
  protected cabecalho() { return "id,titulo\n"; }
  protected linha(t: Tarefa) { return `${t.id},"${t.titulo}"`; }
}

class ExportadorMarkdown extends Exportador {
  protected cabecalho() { return "# Tarefas\n"; }
  protected linha(t: Tarefa) { return `- [ ] ${t.titulo}`; }
}
```

Uma classe abstrata **não pode ser instanciada** (`new Exportador()` dá erro): ela só existe pra ser estendida. O fluxo de `exportar` fica num lugar, e cada formato preenche os buracos. Esse padrão tem até nome: *template method*.

> [!warning] Erro comum
> Usar classe abstrata quando só existe o contrato, sem nenhum código comum. Uma `abstract class` com todos os métodos abstratos é uma interface mais pesada: ela gera código JavaScript, e prende cada implementação a uma herança só (uma classe só pode estender uma outra, mas pode implementar várias interfaces).

## Como escolher

| Pergunta | Interface | Classe abstrata |
|---|---|---|
| Existe código comum pra compartilhar? | não | sim |
| Uma classe precisa cumprir vários contratos? | sim, `implements A, B` | não, só um `extends` |
| Existe em tempo de execução? | não, some na compilação | sim |
| Bom pra | trocar implementações (repositório, serviço de e-mail) | famílias que repetem o mesmo fluxo |

A regra prática: **comece por interface**. Só troque por classe abstrata quando aparecer código de verdade repetido entre as implementações.

> [!info]- Aprofundamento: interface ou type?
> Pra descrever o contrato de uma classe, `interface` e `type` com objeto funcionam igual com `implements`. A convenção mais comum é `interface` pra contratos de classe e `type` pra uniões e composições ([[Interfaces e Type Aliases]]).

## Resumo

- A interface é a tomada: diz o que precisa existir e deixa cada aparelho decidir como funciona.
- `implements` faz o compilador garantir que a classe cumpre o contrato inteiro.
- Classe abstrata é um contrato com parte do código pronta; não pode ser instanciada.
- Comece por interface; use classe abstrata só quando houver código real a compartilhar.
- Uma classe implementa várias interfaces, mas estende só uma classe.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (30 min).** Crie a interface `RepositorioDeTarefas` e mova o código que lê e grava o `tarefas.json` pra uma classe `RepositorioJson`. Crie `RepositorioEmMemoria`. Faça os comandos receberem o repositório como parâmetro e escreva um teste de `concluirTarefa` que usa o de memória.

> [!todo] Pronto quando
> - os comandos não importam `fs` em lugar nenhum;
> - o teste de `concluirTarefa` roda sem criar nenhum arquivo;
> - trocar o repositório no `main.ts` é mudar uma linha;
> - apagar o `salvar` de uma das classes faz o TypeScript reclamar.

> [!tip]- Dica
> No `main.ts`, crie o repositório uma vez (`const repo = new RepositorioJson("tarefas.json")`) e passe pra função que executa o comando. Isso é injeção de dependência, que você vê com calma em [[Dependency Injection]].

> [!success]- Solução
> ```ts
> // src/dados/repositorio.ts
> export interface RepositorioDeTarefas {
>   listar(): Promise<Tarefa[]>;
>   salvar(tarefas: Tarefa[]): Promise<void>;
> }
>
> // test/concluir.test.ts
> import { expect, it } from "vitest";
> it("conclui a tarefa e salva", async () => {
>   const repo = new RepositorioEmMemoria();
>   await repo.salvar([{ id: 1, titulo: "Estudar", concluida: false, prioridade: "media" }]);
>   await concluirTarefa(repo, 1);
>   expect((await repo.listar())[0]!.concluida).toBe(true);
> });
> ```
> O erro mais comum é o `RepositorioEmMemoria.listar` devolver o próprio array interno: aí a função que deveria só ler consegue mudar o "banco" sem chamar `salvar`, e o teste passa por motivo errado. Devolva uma cópia.

## Me teste

> [!question]- O que uma interface garante, e o que ela não diz?
> Garante quais métodos e propriedades uma classe precisa ter, com quais tipos. Não diz nada sobre como eles são implementados.

> [!question]- Por que não dá pra fazer `new` de uma classe abstrata?
> Porque ela tem métodos abstratos sem implementação: um objeto dela estaria incompleto. Ela só existe pra ser estendida por classes que preenchem esses métodos.

> [!question]- Quando trocar uma interface por uma classe abstrata?
> Quando as implementações começarem a repetir código de verdade (o mesmo fluxo, os mesmos passos). Aí a classe abstrata guarda o comum uma vez.

> [!question]- Que pilar de [[Herança e Polimorfismo]] a interface permite, mesmo sem herança?
> O polimorfismo: qualquer classe que implementa a interface pode ser usada no lugar dela, e cada uma responde do seu jeito.

> [!question]+ Uma classe precisa ser salva em banco e também ser exportável pra CSV, que são dois contratos diferentes. O que usar?
> - a) Herdar de duas classes abstratas
> - b) Implementar duas interfaces: `implements Salvavel, Exportavel`
> - c) Juntar tudo numa classe abstrata gigante
> - d) Não dá pra cumprir dois contratos em TypeScript
>
> > [!check]- Resposta
> > **b)** Uma classe pode implementar quantas interfaces quiser, mas só estender uma classe. Herdar de duas (a) não existe em TypeScript; a classe gigante (c) obriga todo mundo a cumprir os dois contratos mesmo quando só precisa de um.

## Conexões

**Antes:** [[Herança e Polimorfismo]], [[Interfaces e Type Aliases]] · **Depois:** [[Composição e Agregação]] · **Relacionados:** [[Dependency Injection]], [[Repository]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
