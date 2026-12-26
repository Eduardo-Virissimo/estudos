---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Classes no TypeScript]]"
  - "[[Paradigmas de Programação]]"
proximo: "[[Encapsulamento]]"
relacionados:
  - "[[Interfaces e Type Aliases]]"
  - "[[Funções]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/orientacao-a-objetos
nivel: escrito
revisado:
---

# Orientação a Objetos

> [!abstract] Por que isso importa
> Quase todo código de mercado mistura funções e classes, e a pergunta de entrevista "quais são os pilares da orientação a objetos?" é das mais comuns. Mais útil que decorar os pilares é saber **quando** uma classe ajuda e quando ela só adiciona cerimônia. Em TypeScript você pode escolher, e escolher bem é o que esta nota ensina.

**Ao final, você consegue:**
- explicar objeto, classe e abstração com um exemplo do seu código;
- citar os quatro pilares e o problema que cada um resolve;
- decidir entre modelar com uma classe ou com funções e tipos simples.

## O objeto é um funcionário, não uma ficha

Uma **ficha** guarda dados: nome, cargo, salário. Qualquer um pega a ficha e escreve nela. Um **funcionário** tem dados **e** sabe fazer coisas, e protege o que é dele: você não muda o salário dele riscando a ficha; pede ao RH, que segue as regras. Esse é o gancho: um objeto junta **estado** (dados) com **comportamento** (métodos) e cuida pra que o estado continue válido.

```ts
// Ficha: dados soltos, qualquer código muda qualquer campo
const tarefa = { titulo: "Estudar", concluida: false };
tarefa.concluida = "sim" as any; // nada impede

// Funcionário: dados e comportamento juntos, com regra
class Tarefa {
  constructor(readonly titulo: string, private _concluida = false) {}

  concluir(): void {
    if (this._concluida) throw new Error("tarefa já concluída");
    this._concluida = true;
  }
  get concluida(): boolean { return this._concluida; }
}
```

A **classe** é o molde (a descrição do cargo); o **objeto** é cada funcionário criado a partir dela (`new Tarefa("Estudar")`). E **abstração** é escolher o que mostrar: quem usa `Tarefa` vê `concluir()`, e não precisa saber como o estado é guardado.

## Os quatro pilares, cada um com o seu problema

Os pilares não são regras: são **soluções pra problemas específicos**. Lembrar do problema é o que faz eles grudarem:

| Pilar | Problema que resolve | Nota |
|---|---|---|
| Abstração | Detalhe demais pra quem só quer usar | esta nota |
| Encapsulamento | Qualquer código deixar o objeto num estado inválido | [[Encapsulamento]] |
| Herança | Repetir o que é comum entre tipos parecidos | [[Herança e Polimorfismo]] |
| Polimorfismo | Um `if` por tipo espalhado pelo código | [[Herança e Polimorfismo]] |

Na entrevista, responder "encapsulamento resolve o problema de qualquer código conseguir deixar o objeto inválido" vale muito mais que "encapsulamento é esconder os atributos".

## Quando uma classe ajuda (e quando não)

TypeScript não te obriga a usar classe pra tudo, diferente de Java. A regra prática:

**Use classe** quando há **estado com regras** que precisam valer sempre (uma conta que não pode ficar negativa, uma tarefa que não pode ser concluída duas vezes) ou quando você quer **trocar implementações** pela mesma interface (um repositório em JSON e outro em memória, no [[Gerenciador de Tarefas Profissional]]).

**Use funções e tipos** quando o dado é só dado e as operações são transformações: calcular um total, filtrar uma lista, formatar um texto. Funções puras são mais simples de testar e de compor ([[Funções]]).

```ts
// Só transformação: função resolve, classe seria cerimônia
type Item = { preco: number; quantidade: number };
const total = (itens: Item[]) => itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
```

> [!warning] Erro comum
> A classe que é só um saco de funções estáticas: `class Utils { static formatar() {} static somar() {} }`. Não tem estado, não tem regra, não tem instância: são funções disfarçadas. Em TypeScript, exporte as funções de um módulo e pronto.

## Resumo

- O objeto é o funcionário, não a ficha: junta estado e comportamento e protege as próprias regras.
- Classe é o molde; objeto é cada instância; abstração é mostrar só o que quem usa precisa.
- Cada pilar resolve um problema: lembre do problema, não da definição.
- Use classe pra estado com regras ou pra trocar implementações; use funções pra transformar dados.
- Classe só com métodos estáticos é um módulo de funções disfarçado.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Explique com as suas palavras a diferença entre classe e objeto, usando o gerenciador de tarefas como exemplo.
2. Pra cada caso, classe ou funções? (a) converter uma data pra texto em português; (b) um carrinho que não pode ter quantidade negativa nem desconto acima de 50%; (c) calcular a média de notas; (d) uma conexão com o banco que precisa ser aberta antes de usar e fechada no fim.
3. Um colega escreveu `class Matematica { static somar(a, b) { return a + b } }`. O que você sugeriria no review?
4. Qual pilar resolve este problema: "em cinco lugares do código tem um `if (tipo === 'pix') ... else if (tipo === 'cartao') ...`"?
5. Complete: encapsulamento existe pra impedir que ________.

> [!success]- Gabarito
> 1. A classe `Tarefa` é o molde: diz que toda tarefa tem título, estado e o método `concluir`. Cada `new Tarefa("Estudar")` é um objeto, uma tarefa específica com seus próprios dados.
> 2. (a) função; (b) classe (estado com regras); (c) função; (d) classe (estado com ciclo de vida).
> 3. Trocar por uma função exportada de um módulo: `export const somar = (a: number, b: number) => a + b;`. Não há estado nem instância, então a classe não ajuda.
> 4. Polimorfismo: cada forma de pagamento implementa o mesmo método, e o código chama sem perguntar o tipo.
> 5. ...qualquer código de fora deixe o objeto num estado inválido.

## Me teste

> [!question]- O que um objeto tem que um simples objeto literal de dados não tem?
> Comportamento junto com os dados, e a capacidade de proteger o próprio estado: as mudanças passam pelos métodos, que garantem as regras.

> [!question]- Quais são os quatro pilares da orientação a objetos?
> Abstração, encapsulamento, herança e polimorfismo.

> [!question]- Quando vale usar uma classe em TypeScript?
> Quando há estado com regras que precisam valer sempre, ou quando você quer trocar implementações pela mesma interface. Pra transformar dados, funções bastam.

> [!question]- Como o `private` e o `readonly` de [[Classes no TypeScript]] ajudam a proteger o estado?
> `private` impede que código de fora mexa no campo direto, obrigando a passar pelos métodos; `readonly` impede mudar o campo depois de criado. Os dois reduzem as formas de deixar o objeto inválido.

> [!question]+ Qual destes é o melhor candidato pra virar classe?
> - a) Uma função que formata um preço em reais
> - b) Uma conta bancária que não pode ficar com saldo negativo
> - c) Uma lista de constantes de configuração
> - d) Uma função que soma os itens de um array
>
> > [!check]- Resposta
> > **b)** Tem estado (o saldo) e uma regra que precisa valer sempre. As outras são transformações sem estado (a, d) ou dados fixos (c), que ficam mais simples como funções e constantes.

## Conexões

**Antes:** [[Classes no TypeScript]], [[Paradigmas de Programação]] · **Depois:** [[Encapsulamento]] · **Relacionados:** [[Interfaces e Type Aliases]], [[Funções]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
