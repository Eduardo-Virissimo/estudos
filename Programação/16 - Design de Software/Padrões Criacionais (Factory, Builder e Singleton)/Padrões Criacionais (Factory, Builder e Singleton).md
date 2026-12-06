---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Dependency Injection]]"
  - "[[Interfaces e Classes Abstratas]]"
proximo: "[[Padrões Estruturais (Adapter, Facade e Decorator)]]"
relacionados:
  - "[[SOLID]]"
  - "[[Mocks e Stubs]]"
tags:
  - programacao/design
nivel: escrito
revisado:
---

# Padrões Criacionais (Factory, Builder e Singleton)

> [!abstract] Por que isso importa
> Padrões de projeto são nomes pra soluções que se repetem, e ajudam porque viram vocabulário de time: "isso aqui pede uma factory" diz em três palavras o que levaria um parágrafo. Os criacionais tratam de **como criar objetos** quando o `new` direto começa a dar trabalho. Você vai encontrar os três em bibliotecas e frameworks, e o Singleton aparece em entrevista justamente por ser o mais criticado.

**Ao final, você consegue:**
- usar uma factory pra decidir qual classe criar num lugar só;
- montar objetos com muitas opções com um builder legível;
- explicar por que o Singleton atrapalha os testes e o que usar no lugar.

## A fábrica, o montador e o único

O gancho são três personagens de uma fábrica de carros. A **fábrica** (*Factory*): você pede "um carro modelo X" e ela decide quais peças usar. O **montador** (*Builder*): você monta o carro escolhendo opcional por opcional, e ele entrega pronto no fim. E o **único** (*Singleton*): a fábrica só tem uma linha de montagem, e todo mundo usa a mesma.

## Factory: decidir o que criar num lugar só

Quando a classe a criar depende de uma condição, espalhar `if` com `new` pelo código é o mesmo problema do `if` por tipo do [[SOLID]]. A factory centraliza a decisão:

```ts
interface Exportador { exportar(t: Tarefa[]): string }

function criarExportador(formato: string): Exportador {
  const exportadores: Record<string, () => Exportador> = {
    csv: () => new ExportadorCsv(),
    md: () => new ExportadorMarkdown(),
    json: () => new ExportadorJson(),
  };
  const criar = exportadores[formato];
  if (!criar) throw new Error(`formato desconhecido: ${formato}. Use ${Object.keys(exportadores).join(", ")}`);
  return criar();
}

const saida = criarExportador(args.formato).exportar(tarefas);
```

O resto do código só conhece a interface `Exportador`. Formato novo é uma linha no mapa. Em TypeScript, a factory costuma ser só uma **função**, sem classe nenhuma.

## Builder: muitas opções, sem confusão

Um objeto com muitos campos opcionais vira um construtor ilegível: `new Relatorio(tarefas, true, false, "pdf", 30, undefined, "pt-BR")`. O builder monta passo a passo, com nomes:

```ts
const relatorio = new RelatorioBuilder(tarefas)
  .somentePendentes()
  .ordenadoPor("prazo")
  .formato("pdf")
  .construir();
```

Cada método configura uma coisa e devolve o próprio builder (`return this`), o que permite encadear. O `construir()` no fim confere se a combinação é válida e entrega o objeto pronto. Você já usa builders sem perceber: o Zod (`z.string().trim().min(3)`) e os query builders de banco são builders.

> [!info]- Aprofundamento: em TypeScript, objeto de opções resolve quase sempre
> Antes de escrever um builder, veja se um objeto de opções não basta: `criarRelatorio(tarefas, { somentePendentes: true, formato: "pdf" })` já é legível e tipado. O builder vale quando a construção tem passos com ordem, validações no meio, ou quando é uma API pública muito usada.

## Singleton: o mais criticado

O Singleton garante **uma única instância** de uma classe, acessível de qualquer lugar:

```ts
class Configuracao {
  private static instancia?: Configuracao;
  private constructor(readonly ambiente: string) {}
  static obter(): Configuracao {
    return (this.instancia ??= new Configuracao(process.env.NODE_ENV ?? "dev"));
  }
}

// em qualquer lugar do código
const config = Configuracao.obter();
```

Parece prático, e é por isso que é perigoso. Ele é uma **variável global disfarçada**: qualquer função pode acessar e mudar, a dependência fica escondida (não aparece no construtor), e os testes passam a dividir o mesmo estado, então um teste afeta o outro dependendo da ordem.

O que usar no lugar: crie **um** objeto na raiz de composição e **injete** onde precisar ([[Dependency Injection]]). Você continua tendo uma instância só, mas a dependência fica visível e cada teste pode passar a sua.

> [!warning] Erro comum
> Achar que todo objeto único precisa de Singleton. Em Node, um módulo já é carregado uma vez só: `export const config = carregarConfig()` num arquivo já dá uma instância única, sem a classe. O problema não é existir uma instância só, é **acessá-la de qualquer lugar** em vez de recebê-la.

## Resumo

- Factory é a fábrica: decide qual classe criar num lugar só, e o resto do código conhece só a interface.
- Builder é o montador: configura passo a passo com nomes e entrega pronto no `construir()`.
- Em TypeScript, factory costuma ser função, e objeto de opções muitas vezes substitui o builder.
- Singleton é uma variável global disfarçada: esconde a dependência e faz os testes dividirem estado.
- No lugar do Singleton, crie uma instância na raiz de composição e injete.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. O código tem `if (tipo === "admin") u = new Admin(); else if (tipo === "cliente") u = new Cliente();` repetido em quatro arquivos. Que padrão resolve, e como fica a chamada?
2. Uma requisição HTTP tem URL, método, headers, corpo, timeout e número de tentativas, quase tudo opcional. Builder ou objeto de opções? Justifique.
3. Um teste faz `Cache.obter().limpar()` e depois `Cache.obter().guardar("x", 1)`, onde `Cache` é um Singleton. Por que ele pode passar sozinho e falhar quando roda junto com outros testes?
4. Reescreva em uma linha, sem classe, um "singleton" de configuração em Node.
5. Que padrão criacional você reconhece em `z.object({...}).strict().optional()`?

> [!success]- Gabarito
> 1. Factory: `const usuario = criarUsuario(tipo);`, com o mapa de tipo pra construtor num lugar só.
> 2. Na maioria dos casos, objeto de opções (`requisitar({ url, metodo: "POST", timeout: 3000 })`): é tipado e legível. Builder se a construção tiver passos com validação no meio, como em bibliotecas de HTTP.
> 3. Porque o Singleton é estado global compartilhado: todos os testes usam o mesmo cache. Um teste que roda antes pode deixar valores lá dentro (ou limpar os de outro), e o resultado passa a depender da ordem em que os testes rodam.
> 4. `export const config = { ambiente: process.env.NODE_ENV ?? "dev" };` (o módulo é carregado uma vez só).
> 5. Builder: cada método configura uma coisa e devolve o esquema pra encadear.

## Me teste

> [!question]- Que problema a Factory resolve?
> Centraliza a decisão de qual classe concreta criar, em vez de espalhar `if` com `new` pelo código. Quem usa conhece só a interface.

> [!question]- Quando um Builder vale a pena?
> Quando o objeto tem muitas opções e a construção tem passos ou validações no meio. Se só há campos opcionais, um objeto de opções tipado costuma bastar.

> [!question]- Por que o Singleton é tão criticado?
> Porque é estado global: qualquer código acessa e muda, a dependência fica escondida, e os testes passam a compartilhar o mesmo estado, ficando dependentes da ordem.

> [!question]- Como a [[Dependency Injection]] substitui o Singleton?
> Você cria uma instância na raiz de composição e passa pra quem precisa: continua sendo uma só, mas a dependência aparece no construtor e cada teste pode injetar a sua.

> [!question]+ Qual a principal desvantagem do Singleton?
> - a) Gasta muita memória
> - b) Esconde a dependência e compartilha estado global entre partes do código e entre testes
> - c) Não funciona em TypeScript
> - d) Só pode ter um método
>
> > [!check]- Resposta
> > **b)** O problema não é ter uma instância só, é o acesso global: dependências invisíveis e testes que interferem uns nos outros. Memória (a) não é o problema; ele funciona em TypeScript (c).

## Conexões

**Antes:** [[Dependency Injection]], [[Interfaces e Classes Abstratas]] · **Depois:** [[Padrões Estruturais (Adapter, Facade e Decorator)]] · **Relacionados:** [[SOLID]], [[Mocks e Stubs]]
