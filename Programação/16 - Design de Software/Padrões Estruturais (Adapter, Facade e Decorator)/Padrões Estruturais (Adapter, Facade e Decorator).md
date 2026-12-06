---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Padrões Criacionais (Factory, Builder e Singleton)]]"
  - "[[Composição e Agregação]]"
proximo: "[[Padrões Comportamentais (Strategy, Observer e Command)]]"
relacionados:
  - "[[Interfaces e Classes Abstratas]]"
  - "[[Logs]]"
tags:
  - programacao/design
nivel: escrito
revisado:
---

# Padrões Estruturais (Adapter, Facade e Decorator)

> [!abstract] Por que isso importa
> Os padrões estruturais tratam de **encaixar** peças: uma biblioteca com interface diferente da que você espera, um subsistema complicado que todo mundo usa errado, um comportamento extra (log, cache) que você quer adicionar sem mexer na classe. Você vai vê-los em código de terceiros e ouvir os nomes em code review; aqui o objetivo é reconhecer cada um e saber o problema que resolve.

**Ao final, você consegue:**
- reconhecer um Adapter, um Facade e um Decorator num código real;
- dizer qual dos três resolve um problema descrito;
- explicar por que os três são formas de composição.

## Adaptador de tomada, recepcionista e capinha de celular

O gancho são três objetos do dia a dia. O **adaptador de tomada** (*Adapter*) faz o plugue europeu encaixar na tomada brasileira, sem mudar nenhum dos dois. A **recepcionista do hotel** (*Facade*) resolve tudo num balcão só, escondendo a cozinha, a lavanderia e o estacionamento. A **capinha do celular** (*Decorator*) acrescenta proteção sem mudar o celular, e você pode empilhar película, capinha e anel.

## Adapter: encaixar uma interface na outra

O seu código espera um `Notificador` com `enviar(destino, msg)`. A biblioteca de SMS que a empresa contratou tem `sms.send({ to, body, from })`. O adapter traduz:

```ts
interface Notificador { enviar(destino: string, msg: string): Promise<void> }

class NotificadorSms implements Notificador {
  constructor(private cliente: ClienteSmsDeTerceiro, private remetente: string) {}
  async enviar(destino: string, msg: string) {
    await this.cliente.send({ to: destino, body: msg, from: this.remetente }); // traduz
  }
}
```

O resto do sistema nunca fica sabendo da biblioteca. Trocar de fornecedor de SMS é escrever outro adapter.

## Facade: uma porta simples pra algo complexo

Gerar um relatório exige buscar tarefas, filtrar, formatar, gerar PDF e enviar. Se cada tela fizer os cinco passos, cada uma vai fazer de um jeito. O facade oferece um método que faz tudo na ordem certa:

```ts
class CentralDeRelatorios {
  constructor(private repo: RepositorioDeTarefas, private pdf: GeradorPdf, private email: Notificador) {}

  async enviarResumoSemanal(destino: string) {
    const tarefas = await this.repo.listar();
    const pendentes = tarefas.filter((t) => !t.concluida);
    const arquivo = await this.pdf.gerar(formatarResumo(pendentes));
    await this.email.enviar(destino, `Seu resumo da semana: ${arquivo}`);
  }
}
```

Quem usa chama `enviarResumoSemanal(email)` e não precisa conhecer as quatro peças.

## Decorator: acrescentar sem mexer

Você quer registrar no log toda vez que o repositório salva, sem editar a classe do repositório. O decorator embrulha o objeto original, cumpre a **mesma interface** e acrescenta o comportamento:

```ts
class RepositorioComLog implements RepositorioDeTarefas {
  constructor(private interno: RepositorioDeTarefas) {}
  listar() { return this.interno.listar(); }
  async salvar(tarefas: Tarefa[]) {
    logger.info({ quantidade: tarefas.length }, "salvando tarefas");
    await this.interno.salvar(tarefas);
  }
}

const repo = new RepositorioComLog(new RepositorioJson("tarefas.json")); // empilha como capinhas
```

Como ele cumpre a mesma interface, dá pra empilhar: `new ComCache(new ComLog(new RepositorioJson(...)))`.

> [!warning] Erro comum
> Confundir com os decorators do TypeScript (`@Get()`, `@Injectable()`), que aparecem em frameworks como NestJS e Angular. Eles são um **recurso da linguagem** pra anotar classes e métodos; o padrão Decorator é uma **forma de compor objetos**. Mesmo nome, coisas diferentes.

Os três padrões são composição ([[Composição e Agregação]]): em vez de herdar, um objeto **tem** o outro e conversa com ele.

## Resumo

- Adapter é o adaptador de tomada: traduz uma interface pra outra, sem mudar nenhuma das duas.
- Facade é a recepcionista: uma porta simples pra um subsistema complexo.
- Decorator é a capinha: embrulha o objeto, cumpre a mesma interface e acrescenta comportamento, e dá pra empilhar.
- Os três são composição: um objeto tem o outro e conversa com ele.
- O padrão Decorator não é o `@decorator` do TypeScript.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

Qual padrão (Adapter, Facade ou Decorator) resolve cada caso?

1. Você quer medir quanto tempo cada chamada ao repositório demora, sem editar a classe do repositório.
2. A empresa trocou o gateway de pagamento, e o novo tem métodos com nomes e parâmetros diferentes do antigo.
3. Pra fazer um cadastro, a tela precisa criar o usuário, a carteira, mandar o e-mail de boas-vindas e registrar no CRM, e três telas fazem isso cada uma do seu jeito.
4. Você quer guardar em cache as respostas de uma API, e às vezes também registrar log, às vezes os dois.
5. Explique, em uma frase, por que o Decorator precisa implementar a mesma interface do objeto que embrulha.

> [!success]- Gabarito
> 1. Decorator: um `RepositorioCronometrado` que embrulha o original e mede o tempo de cada método.
> 2. Adapter: uma classe que cumpre a interface que o seu código já usa e traduz pras chamadas do gateway novo.
> 3. Facade: um `ServicoDeCadastro.cadastrar(dados)` que faz os quatro passos na ordem certa, usado pelas três telas.
> 4. Decorator, empilhado: `new ComLog(new ComCache(api))`, combinando conforme a necessidade.
> 5. Pra poder ser usado no lugar do original sem quem usa perceber, e pra poder ser empilhado com outros decorators.

## Me teste

> [!question]- O que o Adapter faz?
> Traduz a interface de uma classe (normalmente de terceiros) pra interface que o seu código espera, sem mudar nenhum dos dois lados.

> [!question]- Qual a diferença entre Facade e Adapter?
> O Adapter faz uma interface encaixar em outra (mesma funcionalidade, formato diferente). O Facade cria uma interface nova e mais simples por cima de várias peças, escondendo a complexidade.

> [!question]- Por que dá pra empilhar decorators?
> Porque cada um implementa a mesma interface do objeto que embrulha; pra quem usa, um decorator é indistinguível do original, então pode embrulhar outro decorator.

> [!question]- Por que os três padrões são exemplos de [[Composição e Agregação]]?
> Porque em todos um objeto tem outro e delega o trabalho a ele, em vez de herdar dele.

> [!question]+ Você quer adicionar log em todas as chamadas de um repositório sem editar a classe dele. Qual padrão?
> - a) Adapter
> - b) Facade
> - c) Decorator
> - d) Singleton
>
> > [!check]- Resposta
> > **c)** O Decorator embrulha o repositório, cumpre a mesma interface e acrescenta o log antes de delegar. O Adapter (a) serviria pra mudar a interface, que aqui não muda.

## Conexões

**Antes:** [[Padrões Criacionais (Factory, Builder e Singleton)]], [[Composição e Agregação]] · **Depois:** [[Padrões Comportamentais (Strategy, Observer e Command)]] · **Relacionados:** [[Interfaces e Classes Abstratas]], [[Logs]]
