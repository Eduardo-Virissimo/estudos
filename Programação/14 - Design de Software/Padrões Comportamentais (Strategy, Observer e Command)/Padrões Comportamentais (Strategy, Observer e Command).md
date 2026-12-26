---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Padrões Estruturais (Adapter, Facade e Decorator)]]"
  - "[[Herança e Polimorfismo]]"
proximo: "[[Repository]]"
relacionados:
  - "[[SOLID]]"
  - "[[Pilhas]]"
  - "[[Funções]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/design
nivel: escrito
revisado:
---

# Padrões Comportamentais (Strategy, Observer e Command)

> [!abstract] Por que isso importa
> Estes três você usa o tempo todo, muitas vezes sem saber o nome: passar uma função de ordenação pro `sort` é Strategy, um `addEventListener` é Observer, o desfazer de um editor é Command. Reconhecer o padrão te dá o vocabulário pra explicar o seu design numa entrevista e a ferramenta certa quando um `switch` começa a crescer sem parar.

**Ao final, você consegue:**
- trocar um `switch` que escolhe algoritmos por uma Strategy;
- avisar várias partes do sistema quando algo acontece, com Observer, sem acoplar uma à outra;
- transformar ações em objetos pra conseguir desfazer, com Command.

## O GPS, a newsletter e o pedido no papel

O gancho são três cenas. O **GPS** (*Strategy*): o destino é o mesmo, e você troca a estratégia de rota (mais rápida, sem pedágio, a pé). A **newsletter** (*Observer*): quem se inscreveu recebe a novidade, e o autor não precisa saber quem são os leitores. O **pedido anotado no papel** (*Command*): o garçom transforma "quero um café" num papel, que pode entrar numa fila, ser cancelado ou refeito.

## Strategy: trocar o algoritmo

O gerenciador vai ordenar a lista de vários jeitos. O caminho do `switch` cresce a cada critério novo:

```ts
// Cada critério novo edita esta função
function ordenar(tarefas: Tarefa[], criterio: string) {
  switch (criterio) {
    case "prazo": return [...tarefas].sort((a, b) => (a.prazo ?? "").localeCompare(b.prazo ?? ""));
    case "titulo": return [...tarefas].sort((a, b) => a.titulo.localeCompare(b.titulo));
  }
}
```

Com Strategy, cada critério é uma peça intercambiável. Em TypeScript, a estratégia mais natural é uma **função**:

```ts
type Ordenacao = (a: Tarefa, b: Tarefa) => number;

const estrategias: Record<string, Ordenacao> = {
  prazo: (a, b) => (a.prazo ?? "9999").localeCompare(b.prazo ?? "9999"), // sem prazo vai pro fim
  titulo: (a, b) => a.titulo.localeCompare(b.titulo),
  prioridade: (a, b) => peso[b.prioridade] - peso[a.prioridade],
};

const ordenar = (tarefas: Tarefa[], estrategia: Ordenacao) => [...tarefas].sort(estrategia);
ordenar(tarefas, estrategias.prazo!);
```

O próprio `Array.sort` é uma Strategy: ele sabe ordenar e você passa a **regra de comparação**. É o Aberto/Fechado do [[SOLID]]: um critério novo é uma linha no mapa.

## Observer: avisar sem conhecer

Quando uma tarefa é concluída, o sistema precisa salvar, atualizar as estatísticas e talvez notificar alguém. Se a função `concluir` chamar cada um diretamente, ela passa a depender de todos. Com Observer, ela só **anuncia** o evento, e quem tiver interesse se inscreve:

```ts
type Ouvinte<T> = (dado: T) => void;

class Eventos<T> {
  private ouvintes: Ouvinte<T>[] = [];
  inscrever(ouvinte: Ouvinte<T>): () => void {
    this.ouvintes.push(ouvinte);
    return () => { this.ouvintes = this.ouvintes.filter((o) => o !== ouvinte); }; // cancelar inscrição
  }
  emitir(dado: T) { for (const o of this.ouvintes) o(dado); }
}

const tarefaConcluida = new Eventos<Tarefa>();
tarefaConcluida.inscrever((t) => logger.info({ tarefaId: t.id }, "concluída"));
tarefaConcluida.inscrever((t) => estatisticas.registrar(t));

tarefaConcluida.emitir(tarefa); // quem emite não sabe quem está ouvindo
```

Você já conhece isso: `botao.addEventListener("click", ...)` é Observer, e o `EventEmitter` do Node também.

> [!warning] Erro comum
> Esquecer de cancelar a inscrição. Um componente que se inscreve num evento e é destruído continua sendo chamado, segurando memória e às vezes mexendo numa tela que não existe mais. Por isso o `inscrever` devolve uma função de cancelar, e você chama ela quando o ouvinte deixa de existir.

## Command: a ação vira objeto

Pra desfazer uma ação, você precisa saber **o que** foi feito e **como reverter**. O Command guarda as duas coisas num objeto:

```ts
interface Comando { executar(): void; desfazer(): void }

class ConcluirTarefa implements Comando {
  constructor(private tarefa: { concluida: boolean }) {}
  executar() { this.tarefa.concluida = true; }
  desfazer() { this.tarefa.concluida = false; }
}

const historico: Comando[] = [];          // uma pilha
function fazer(c: Comando) { c.executar(); historico.push(c); }
function desfazerUltimo() { historico.pop()?.desfazer(); }
```

O histórico é uma [[Pilhas|pilha]]: o último comando feito é o primeiro desfeito. Comandos como objetos também podem ir pra uma fila, ser registrados num log e repetidos depois.

## Resumo

- Strategy é o GPS: o objetivo é o mesmo e você troca o algoritmo; em TypeScript, normalmente uma função.
- Observer é a newsletter: quem emite anuncia, e quem tem interesse se inscreve, sem acoplamento.
- Command é o pedido no papel: a ação vira um objeto que dá pra guardar, enfileirar e desfazer.
- `sort(comparador)` é Strategy; `addEventListener` é Observer; o Ctrl+Z é Command com uma pilha.
- Toda inscrição de Observer precisa de um jeito de cancelar.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (30 min).** Adicione ao gerenciador a opção `list --ordem prazo|titulo|prioridade` usando Strategy: um mapa de nome pra função de comparação. Tarefas sem prazo vão pro fim quando a ordem é por prazo. Um nome de ordem desconhecido mostra as opções válidas. Escreva um teste pra cada estratégia.

> [!todo] Pronto quando
> - os três critérios funcionam, e sem prazo fica no fim;
> - não existe `switch` nem `if` escolhendo o critério: só o mapa;
> - `--ordem xyz` mostra "use prazo, titulo ou prioridade";
> - a lista original nunca é alterada (ordenar devolve uma cópia).

> [!tip]- Dica
> O `sort` altera o array original: copie antes (`[...tarefas].sort(...)`). Existe também o `toSorted`, que já devolve uma cópia, mas ele exige `"lib": ["ES2023"]` no `tsconfig`. Pra mensagem de erro, `Object.keys(estrategias).join(", ")` lista os nomes válidos sem você repetir.

> [!success]- Solução
> ```ts
> const peso = { alta: 3, media: 2, baixa: 1 } as const;
> type Ordenacao = (a: Tarefa, b: Tarefa) => number;
>
> export const ordenacoes: Record<string, Ordenacao> = {
>   prazo: (a, b) => (a.prazo ?? "9999-12-31").localeCompare(b.prazo ?? "9999-12-31"),
>   titulo: (a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"),
>   prioridade: (a, b) => peso[b.prioridade] - peso[a.prioridade],
> };
>
> export function ordenar(tarefas: Tarefa[], nome: string): Tarefa[] {
>   const comparar = ordenacoes[nome];
>   if (!comparar) throw new Error(`ordem desconhecida: ${nome}. Use ${Object.keys(ordenacoes).join(", ")}`);
>   return [...tarefas].sort(comparar); // cópia: a lista original não muda
> }
> ```
> O erro mais comum é comparar textos com `<` e `>`: "Árvore" vai pro fim por causa do acento. O `localeCompare` com `"pt-BR"` ordena do jeito que uma pessoa espera.

## Me teste

> [!question]- Que problema o Strategy resolve?
> Trocar o algoritmo usado sem editar o código que o usa: cada variação é uma peça intercambiável, em vez de um `switch` que cresce a cada caso novo.

> [!question]- Por que o Observer reduz o acoplamento?
> Porque quem emite o evento não conhece quem está ouvindo: novas reações são adicionadas inscrevendo ouvintes, sem mexer no código que emite.

> [!question]- Como o Command permite desfazer?
> Cada ação vira um objeto com `executar` e `desfazer`, guardado num histórico; desfazer é tirar o último do histórico e chamar o `desfazer` dele.

> [!question]- Por que o histórico de comandos é uma [[Pilhas|pilha]]?
> Porque desfazer segue o LIFO: a última ação feita é a primeira a ser desfeita.

> [!question]+ `lista.sort((a, b) => a.preco - b.preco)` é um exemplo de qual padrão?
> - a) Observer
> - b) Command
> - c) Strategy
> - d) Singleton
>
> > [!check]- Resposta
> > **c)** O `sort` é o algoritmo fixo e você injeta a regra de comparação, que pode ser trocada por outra. Observer (a) seria reagir a um evento.

## Conexões

**Antes:** [[Padrões Estruturais (Adapter, Facade e Decorator)]], [[Herança e Polimorfismo]] · **Depois:** [[Repository]] · **Relacionados:** [[SOLID]], [[Pilhas]], [[Funções]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
