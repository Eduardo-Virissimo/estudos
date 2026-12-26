---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Interfaces e Classes Abstratas]]"
  - "[[Herança e Polimorfismo]]"
proximo: "[[Testes Automatizados]]"
relacionados:
  - "[[Dependency Injection]]"
  - "[[Padrões Estruturais (Adapter, Facade e Decorator)]]"
tags:
  - programacao/orientacao-a-objetos
nivel: escrito
revisado:
---

# Composição e Agregação

> [!abstract] Por que isso importa
> "Prefira composição à herança" é uma das frases que você mais vai ouvir em code review e entrevista. Ela existe porque hierarquias de herança profundas ficam rígidas: mudar a classe-mãe quebra dez filhas, e um tipo novo que não encaixa na árvore não tem onde ficar. Montar objetos a partir de peças menores resolve isso, e é como a maior parte do código moderno em TypeScript é organizada.

**Ao final, você consegue:**
- trocar uma herança forçada por composição ("tem um" em vez de "é um");
- diferenciar composição de agregação pelo ciclo de vida das partes;
- explicar por que o mercado prefere composição.

## Lego, não árvore genealógica

Herança é uma **árvore genealógica**: cada um nasce com o que os pais tinham, e não dá pra escolher. Composição é **Lego**: você monta o objeto encaixando as peças de que precisa, e troca uma peça sem mexer nas outras. Esse é o gancho.

Veja o problema da árvore. Um jogo tem personagens:

```ts
class Personagem { mover() {} }
class Voador extends Personagem { voar() {} }
class Nadador extends Personagem { nadar() {} }
// E o pato, que voa E nada? TypeScript não deixa estender duas classes.
// class Pato extends Voador, Nadador {}  -> erro
```

Com composição, cada habilidade é uma peça, e o personagem **tem** as peças que precisa:

```ts
interface Habilidade { usar(): string }
const voar: Habilidade = { usar: () => "voou" };
const nadar: Habilidade = { usar: () => "nadou" };

class Personagem {
  constructor(readonly nome: string, private habilidades: Habilidade[]) {}
  agir() { return this.habilidades.map((h) => `${this.nome} ${h.usar()}`); }
}

const pato = new Personagem("Pato", [voar, nadar]);
const peixe = new Personagem("Peixe", [nadar]);
pato.agir(); // ["Pato voou", "Pato nadou"]
```

O pato é só uma combinação diferente das mesmas peças. Um personagem novo com uma combinação nova não exige nenhuma classe nova.

## "Tem um" contra "é um"

O teste que decide: se a frase natural é **"tem um"**, é composição; se é **"é um"** (e vale sempre), pode ser herança.

- Um carro **tem um** motor. Composição.
- Um relatório **tem um** formatador e **tem um** lugar pra salvar. Composição.
- Um Pix **é um** pagamento. Herança ou interface.

```ts
// Herança forçada: relatório não "é um" arquivo
class Relatorio extends ArquivoEmDisco { ... }

// Composição: o relatório tem quem formata e quem salva, e dá pra trocar os dois
class Relatorio {
  constructor(private formatador: Formatador, private destino: Destino) {}
  async gerar(tarefas: Tarefa[]) {
    await this.destino.gravar(this.formatador.formatar(tarefas));
  }
}
new Relatorio(new FormatadorCsv(), new DestinoDisco("relatorio.csv"));
new Relatorio(new FormatadorMarkdown(), new DestinoMemoria()); // no teste
```

O segundo `Relatorio` foi montado com outras peças sem mudar uma linha da classe. É o mesmo princípio que deixa trocar o repositório do gerenciador ([[Interfaces e Classes Abstratas]]), e é a base de [[Dependency Injection]].

> [!warning] Erro comum
> Achar que composição proíbe herança. Herança curta e honesta (uma classe abstrata com duas ou três filhas que realmente "são um") continua boa. O problema é a herança usada só pra reaproveitar código, e as árvores com quatro ou cinco níveis.

## Composição ou agregação: quem morre junto

As duas são "tem um". A diferença é o **ciclo de vida** das partes:

- **Composição**: a parte não existe sem o todo, e morre com ele. Um pedido e os **itens do pedido**: apagou o pedido, os itens somem junto.
- **Agregação**: a parte existe por conta própria e pode estar em vários todos. Um time e os **jogadores**: o time acaba, os jogadores continuam existindo (e podem estar em outro time).

```ts
class Pedido {
  private itens: ItemDoPedido[] = [];          // composição: criados e mantidos pelo pedido
  adicionar(produto: string, qtd: number) { this.itens.push({ produto, qtd }); }
}

class Time {
  constructor(private jogadores: Jogador[]) {} // agregação: vêm de fora, existem sem o time
}
```

No dia a dia de código, essa diferença aparece mais no **banco de dados** (apagar em cascata ou não) do que nas classes. Pra entrevista, basta saber explicar com um exemplo.

## Resumo

- Herança é árvore genealógica, composição é Lego: monte o objeto com as peças que precisa e troque uma sem mexer nas outras.
- "Tem um" é composição; "é um" (que vale sempre) pode ser herança.
- Composição evita a herança múltipla impossível e as árvores rígidas.
- Composição: a parte morre com o todo (itens do pedido); agregação: a parte vive sozinha (jogadores do time).
- Prefira composição, mas herança curta e honesta continua válida.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Composição, agregação ou herança? (a) uma casa e seus cômodos; (b) uma playlist e as músicas; (c) um gato e um animal; (d) um computador e o teclado USB.
2. Um sistema tem `class Funcionario`, `class Gerente extends Funcionario` e `class GerenteRemoto extends Gerente`. Agora aparece um funcionário comum que trabalha remoto. Que problema a herança cria, e como a composição resolveria?
3. Reescreva a frase de review "prefira composição" explicando o porquê em uma linha, como você diria a um colega.
4. Uma `class Notificador extends ServicoDeEmail` foi criada pra reaproveitar o método de enviar. Qual o problema e qual a alternativa?
5. Por que composição facilita escrever testes?

> [!success]- Gabarito
> 1. (a) composição: o cômodo não existe sem a casa; (b) agregação: a música existe sem a playlist e pode estar em várias; (c) herança: um gato é um animal; (d) agregação: o teclado existe e funciona em outro computador.
> 2. Teria que criar `FuncionarioRemoto extends Funcionario`, duplicando o "remoto" em dois ramos. Com composição, `Funcionario` tem um `RegimeDeTrabalho` (remoto ou presencial), e o cargo vira outra peça.
> 3. "Montando com peças, dá pra trocar uma parte sem mexer nas outras; herança prende a classe a tudo que a mãe tem."
> 4. Notificador não "é um" serviço de e-mail; ele usa um. Alternativa: receber o serviço no construtor (`constructor(private email: ServicoDeEmail)`), o que ainda permite trocar por SMS depois.
> 5. Porque as peças vêm de fora: no teste você monta o objeto com peças falsas (um destino em memória, um serviço de e-mail que só registra) sem disco nem rede.

## Me teste

> [!question]- Qual a diferença entre "tem um" e "é um"?
> "É um" descreve um tipo de algo (Pix é um pagamento) e pode virar herança. "Tem um" descreve uma parte que o objeto usa (carro tem um motor) e vira composição.

> [!question]- Qual a diferença entre composição e agregação?
> O ciclo de vida: na composição, a parte não existe sem o todo e some com ele (itens de um pedido). Na agregação, a parte existe sozinha e pode pertencer a outros (jogadores de um time).

> [!question]- Por que o mercado diz "prefira composição à herança"?
> Porque herança acopla a classe a tudo que a mãe tem e gera árvores rígidas, que quebram quando surge um caso que não encaixa. Composição deixa trocar e combinar peças livremente.

> [!question]- Como a interface de [[Interfaces e Classes Abstratas]] torna a composição flexível?
> As peças são recebidas pelo contrato (a interface), não por uma classe concreta, então qualquer implementação que cumpra o contrato pode ser encaixada, inclusive uma falsa nos testes.

> [!question]+ Um time de futebol e seus jogadores, num sistema onde o jogador pode trocar de time. Que relação é essa?
> - a) Herança: o jogador é um time
> - b) Composição: o jogador some quando o time some
> - c) Agregação: o jogador existe sem o time e pode ir pra outro
> - d) Nenhuma relação
>
> > [!check]- Resposta
> > **c)** O jogador tem vida própria: continua existindo se o time acabar e pode estar em outro. Se apagar o time apagasse os jogadores (b), seria composição, o que não faz sentido aqui.

## Conexões

**Antes:** [[Interfaces e Classes Abstratas]], [[Herança e Polimorfismo]] · **Depois:** [[Testes Automatizados]] · **Relacionados:** [[Dependency Injection]], [[Padrões Estruturais (Adapter, Facade e Decorator)]]
