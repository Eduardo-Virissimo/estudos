---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Dependency Injection]]"
  - "[[Interfaces e Classes Abstratas]]"
proximo: "[[HTTP]]"
relacionados:
  - "[[Validação com Zod]]"
  - "[[Mocks e Stubs]]"
  - "[[Eloquent ORM]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/design
nivel: escrito
revisado:
---

# Repository

> [!abstract] Por que isso importa
> Em quase toda API que você vai ler, existe uma camada chamada `repository` (ou `repositorio`) entre a regra de negócio e o banco. Ela é o motivo de dar pra testar o sistema sem banco, e de trocar a forma de guardar dados sem reescrever as regras. No Estágio 4 você vai construir uma API com banco de dados; esse padrão é a ponte entre o gerenciador de agora e ela.

**Ao final, você consegue:**
- escrever um repositório com uma interface orientada ao domínio (`buscarPorId`, `listarPendentes`), não ao banco;
- manter SQL, arquivos e detalhes de armazenamento fora das regras de negócio;
- testar as regras com um repositório em memória.

## O bibliotecário

Você chega na biblioteca e pede "o livro tal". O **bibliotecário** sabe se ele está na estante, no depósito ou emprestado, e te entrega. Você não precisa conhecer o sistema de catalogação. Esse é o gancho: o **repositório** é o bibliotecário dos seus dados. A regra de negócio pede "as tarefas pendentes", e ele sabe se elas vêm de um JSON, de um banco Postgres ou da memória.

```ts
// A interface fala a língua do domínio, não do armazenamento
interface RepositorioDeTarefas {
  buscarPorId(id: number): Promise<Tarefa | undefined>;
  listarPendentes(): Promise<Tarefa[]>;
  adicionar(dados: NovaTarefa): Promise<Tarefa>;
  atualizar(tarefa: Tarefa): Promise<void>;
  remover(id: number): Promise<void>;
}
```

Repare nos nomes: `listarPendentes`, não `executarQuery("SELECT ... WHERE concluida = false")`. A regra de negócio diz **o que** quer, e o repositório decide **como** buscar.

## Uma interface, várias implementações

```ts
class RepositorioJson implements RepositorioDeTarefas {
  constructor(private caminho: string) {}

  private async ler(): Promise<Tarefa[]> {
    return EsquemaArquivo.parse(JSON.parse(await readFile(this.caminho, "utf-8")));
  }
  async listarPendentes() { return (await this.ler()).filter((t) => !t.concluida); }
  async buscarPorId(id: number) { return (await this.ler()).find((t) => t.id === id); }
  // ...
}

class RepositorioEmMemoria implements RepositorioDeTarefas {
  private tarefas = new Map<number, Tarefa>();
  async listarPendentes() { return [...this.tarefas.values()].filter((t) => !t.concluida); }
  async buscarPorId(id: number) { return this.tarefas.get(id); }
  // ...
}
```

No Estágio 4, vai aparecer uma terceira, `RepositorioPostgres`, com SQL dentro. As regras de negócio não mudam uma linha, porque dependem só da interface ([[Dependency Injection]]). E a validação com [[Validação com Zod]] mora no repositório, na borda, onde o dado chega do armazenamento.

## A regra de negócio fica limpa

Com o repositório, o serviço que aplica as regras não sabe nada de arquivos ou SQL:

```ts
class ServicoDeTarefas {
  constructor(private repo: RepositorioDeTarefas) {}

  async concluir(id: number): Promise<Tarefa> {
    const tarefa = await this.repo.buscarPorId(id);
    if (!tarefa) throw new TarefaNaoEncontrada(id);
    if (tarefa.concluida) throw new ErroDeTarefa(`a tarefa ${id} já está concluída`);
    const concluida = { ...tarefa, concluida: true };
    await this.repo.atualizar(concluida);
    return concluida;
  }
}
```

E o teste usa o repositório em memória, sem disco nem banco:

```ts
it("não conclui duas vezes", async () => {
  const repo = new RepositorioEmMemoria();
  const criada = await repo.adicionar({ titulo: "Deploy", concluida: true, prioridade: "alta" });
  await expect(new ServicoDeTarefas(repo).concluir(criada.id)).rejects.toThrow("já está concluída");
});
```

> [!warning] Erro comum
> Vazar o banco pela interface: `buscar(sql: string)` ou devolver o objeto de linha do driver do banco. Aí as regras de negócio passam a montar SQL, e o repositório deixou de esconder qualquer coisa. Se a assinatura de um método menciona tabela, coluna ou SQL, ela está no lugar errado.

> [!warning] Erro comum
> O repositório genérico demais: `Repositorio<T>` com `findWhere(filtro: any)`, que serve pra tudo e não diz nada. Comece com os métodos que o seu domínio realmente usa; o nome deles é documentação.

> [!info]- Aprofundamento: ORM e repositório
> ORMs como o Prisma e o [[Eloquent ORM]] já escondem boa parte do SQL, e alguns times usam o ORM direto nas regras. Outros mantêm o repositório por cima do ORM, pra as regras não dependerem dele. A segunda opção custa um pouco mais de código e compensa quando você quer testar sem banco ou trocar de ORM.

## Resumo

- O repositório é o bibliotecário: a regra pede o que quer, e ele sabe de onde buscar.
- A interface fala a língua do domínio (`listarPendentes`), nunca a do banco (SQL, tabelas).
- Várias implementações (JSON, memória, Postgres) cumprem a mesma interface, e as regras não mudam.
- A validação do dado que vem do armazenamento mora no repositório, na borda.
- Os testes das regras usam o repositório em memória: rápidos e sem banco.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (40 min).** Troque a interface simples (`listar` e `salvar` a lista inteira) por uma orientada ao domínio: `buscarPorId`, `listarPendentes`, `adicionar`, `atualizar` e `remover`. Implemente nas duas classes (JSON e memória) e crie um `ServicoDeTarefas` que usa o repositório. Escreva testes do serviço com o repositório em memória, e um teste de integração do `RepositorioJson` que grava num arquivo temporário e lê de volta.

> [!todo] Pronto quando
> - nenhuma regra de negócio conhece o formato de armazenamento;
> - os testes do serviço rodam sem tocar no disco;
> - o teste de integração grava, lê e apaga um arquivo temporário (em `os.tmpdir()`);
> - as duas implementações passam no mesmo conjunto de testes de contrato.

> [!tip]- Dica
> Pra garantir que as duas implementações se comportam igual, escreva os testes uma vez, numa função que recebe "como criar o repositório", e chame com as duas: `testarContrato(() => new RepositorioEmMemoria())` e `testarContrato(() => new RepositorioJson(caminhoTemporario))`.

> [!success]- Solução
> ```ts
> import { mkdtemp, rm } from "node:fs/promises";
> import { tmpdir } from "node:os";
> import path from "node:path";
> import { afterEach, describe, expect, it } from "vitest";
>
> function testarContrato(nome: string, criar: () => Promise<RepositorioDeTarefas>) {
>   describe(`contrato: ${nome}`, () => {
>     it("adiciona e busca por id", async () => {
>       const repo = await criar();
>       const t = await repo.adicionar({ titulo: "A", concluida: false, prioridade: "media" });
>       expect(await repo.buscarPorId(t.id)).toEqual(t);
>     });
>     it("lista só as pendentes", async () => {
>       const repo = await criar();
>       await repo.adicionar({ titulo: "A", concluida: false, prioridade: "media" });
>       await repo.adicionar({ titulo: "B", concluida: true, prioridade: "media" });
>       expect((await repo.listarPendentes()).map((t) => t.titulo)).toEqual(["A"]);
>     });
>   });
> }
>
> testarContrato("memória", async () => new RepositorioEmMemoria());
>
> const pastas: string[] = [];
> afterEach(async () => { for (const p of pastas.splice(0)) await rm(p, { recursive: true, force: true }); });
> testarContrato("json", async () => {
>   const pasta = await mkdtemp(path.join(tmpdir(), "tarefas-"));
>   pastas.push(pasta);
>   return new RepositorioJson(path.join(pasta, "tarefas.json"));
> });
> ```
> O erro mais comum é o `RepositorioJson` não lidar com o arquivo que ainda não existe: o primeiro `adicionar` quebra com `ENOENT`. No `ler`, trate o `ENOENT` devolvendo uma lista vazia ([[Ler e Escrever Arquivos]]).

## Me teste

> [!question]- Que problema o Repository resolve?
> Separa a regra de negócio dos detalhes de armazenamento: as regras pedem dados na língua do domínio, e o repositório decide de onde e como buscar (arquivo, banco, memória).

> [!question]- Por que a interface do repositório não deve mencionar SQL ou tabelas?
> Porque aí a regra de negócio teria que conhecer o banco, e o repositório deixaria de esconder qualquer coisa; trocar o armazenamento exigiria mudar as regras.

> [!question]- O que é um teste de contrato, no contexto de repositórios?
> O mesmo conjunto de testes rodando contra todas as implementações de uma interface, pra garantir que elas se comportam igual.

> [!question]- Por que a [[Dependency Injection]] é necessária pro Repository funcionar?
> Porque o serviço precisa receber o repositório pela interface; se ele criasse um `RepositorioJson` lá dentro, não daria pra usar o de memória nos testes nem trocar pelo de banco.

> [!question]+ Qual destes métodos está no lugar certo numa interface de repositório?
> - a) `executarSql(query: string)`
> - b) `listarAtrasadas(hoje: Date): Promise<Tarefa[]>`
> - c) `abrirConexaoPostgres()`
> - d) `getRowsFromTable(tabela: string)`
>
> > [!check]- Resposta
> > **b)** Fala a língua do domínio (tarefas atrasadas) e não revela como os dados são guardados. Os outros vazam detalhes do banco pra quem usa o repositório.

## Conexões

**Antes:** [[Dependency Injection]], [[Interfaces e Classes Abstratas]] · **Depois:** [[HTTP]] · **Relacionados:** [[Validação com Zod]], [[Mocks e Stubs]], [[Eloquent ORM]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
