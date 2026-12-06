---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Orientação a Objetos]]"
  - "[[Classes no TypeScript]]"
proximo: "[[Herança e Polimorfismo]]"
relacionados:
  - "[[Exceções e try-catch]]"
  - "[[Modularização]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/orientacao-a-objetos
nivel: escrito
revisado:
---

# Encapsulamento

> [!abstract] Por que isso importa
> Um bug clássico de sistema real: em algum lugar do código, alguém faz `pedido.status = "entregue"` direto, pulando a regra que exigia o pagamento aprovado. Achar quem fez isso entre 300 arquivos é horrível. Encapsulamento é o que torna esse bug **impossível de escrever**: o objeto só muda pelos métodos, e os métodos garantem as regras.

**Ao final, você consegue:**
- esconder o estado de uma classe e expor só operações que o mantêm válido;
- usar `private`, `#campo`, `readonly` e getters do jeito certo;
- reconhecer o encapsulamento falso (getter e setter pra tudo).

## O caixa eletrônico

Você não abre o cofre do caixa eletrônico e pega dinheiro: você usa as **operações** que ele oferece (sacar, depositar, ver saldo), e cada uma confere as regras (tem saldo? o cartão é válido?). O cofre é o estado; a tela é a interface pública. Esse é o gancho: **o estado fica no cofre, e só as operações têm a chave**.

```ts
class Conta {
  #saldo = 0; // o cofre: privado de verdade, também em tempo de execução

  depositar(valor: number): void {
    if (valor <= 0) throw new Error("depósito precisa ser positivo");
    this.#saldo += valor;
  }

  sacar(valor: number): void {
    if (valor > this.#saldo) throw new Error("saldo insuficiente");
    this.#saldo -= valor;
  }

  get saldo(): number { return this.#saldo; } // dá pra ler, não dá pra escrever
}

const conta = new Conta();
conta.depositar(100);
conta.sacar(30);
conta.saldo;        // 70
// conta.saldo = 1e6;  erro: não existe setter
// conta.#saldo        erro: campo privado
```

Não existe nenhum caminho pra deixar o saldo negativo. Essa é a propriedade que o encapsulamento garante: o objeto está **sempre válido**, não importa quem o use.

## private, #, readonly e getters

TypeScript oferece formas diferentes de proteger, com garantias diferentes:

| Recurso | O que impede | Vale em tempo de execução? |
|---|---|---|
| `private saldo` | código de fora de acessar (no editor e na compilação) | não: o JavaScript gerado deixa acessar |
| `#saldo` | acesso de fora, de verdade | sim: é recurso do próprio JavaScript |
| `readonly id` | reatribuir depois de criado | não (só compilação), mas pega o erro no editor |
| `get saldo()` | escrever, deixando só ler | sim |

No dia a dia, `private` basta pra maioria dos casos, porque o compilador já pega. Use `#` quando a garantia precisa valer mesmo pra quem usa o seu código sem TypeScript (uma biblioteca publicada, por exemplo).

> [!warning] Erro comum
> Devolver a lista interna pelo getter. `get tarefas() { return this.#tarefas; }` parece seguro, mas quem recebe o array pode fazer `lista.tarefas.push(qualquerCoisa)` e mexer no estado interno sem passar pelas regras. Devolva uma cópia (`[...this.#tarefas]`) ou um `ReadonlyArray<Tarefa>`.

## Getter e setter pra tudo não é encapsulamento

Muita gente aprende "deixe o campo privado e crie getter e setter". Se o setter aceita qualquer valor, o campo continua público na prática, só que com mais código:

```ts
// Encapsulamento falso: o setter não protege nada
class Tarefa {
  private _status = "aberta";
  get status() { return this._status; }
  set status(valor: string) { this._status = valor; } // aceita "qualquer coisa"
}

// Encapsulamento de verdade: operações com nome de negócio
class Tarefa {
  #status: "aberta" | "concluida" | "cancelada" = "aberta";

  concluir(): void {
    if (this.#status === "cancelada") throw new Error("não dá pra concluir uma tarefa cancelada");
    this.#status = "concluida";
  }
  cancelar(): void {
    if (this.#status === "concluida") throw new Error("tarefa já concluída");
    this.#status = "cancelada";
  }
  get status() { return this.#status; }
}
```

A segunda versão troca o "mude o status pra X" por **ações do negócio** (`concluir`, `cancelar`), e cada ação sabe quais transições são permitidas. É mais código, mas cada linha protege uma regra.

## Resumo

- Como no caixa eletrônico: o estado fica no cofre e só as operações têm a chave.
- Um objeto bem encapsulado está sempre válido, não importa quem o use.
- `private` protege na compilação; `#campo` protege de verdade; getter deixa ler sem escrever.
- Nunca devolva a referência de uma lista interna: devolva cópia ou `ReadonlyArray`.
- Getter e setter que aceitam qualquer valor não protegem nada; troque por ações com nome de negócio.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/encapsulamento/`.

**Desafio (30 min).** Crie uma classe `Carrinho` em que ninguém de fora consegue deixar o estado inválido. Ele tem itens (produto, preço, quantidade) e um cupom. Regras: quantidade sempre maior que zero; o mesmo produto adicionado duas vezes soma a quantidade; o cupom dá no máximo 50% de desconto; `total` já aplica o desconto. A lista de itens só pode ser lida, nunca alterada por fora.

> [!todo] Pronto quando
> - `carrinho.itens.push(...)` não altera o carrinho (ou nem compila);
> - adicionar quantidade zero ou negativa lança erro com mensagem clara;
> - aplicar cupom de 80% lança erro;
> - testes com `node:assert` cobrem as três regras e o total com desconto.

> [!tip]- Dica
> Guarde os itens num `Map` de produto pra quantidade e preço; assim "somar a quantidade" fica simples. No getter, devolva `[...this.#itens.values()]`, que é um array novo.

> [!success]- Solução
> ```ts
> import assert from "node:assert/strict";
>
> type Item = { produto: string; preco: number; quantidade: number };
>
> class Carrinho {
>   #itens = new Map<string, Item>();
>   #desconto = 0; // fração: 0.1 = 10%
>
>   adicionar(produto: string, preco: number, quantidade = 1): void {
>     if (quantidade <= 0) throw new Error("a quantidade precisa ser maior que zero");
>     const atual = this.#itens.get(produto);
>     this.#itens.set(produto, { produto, preco, quantidade: (atual?.quantidade ?? 0) + quantidade });
>   }
>   aplicarCupom(percentual: number): void {
>     if (percentual < 0 || percentual > 50) throw new Error("o cupom vale de 0% a 50%");
>     this.#desconto = percentual / 100;
>   }
>   get itens(): ReadonlyArray<Item> { return [...this.#itens.values()]; }
>   get total(): number {
>     const bruto = this.itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
>     return Math.round(bruto * (1 - this.#desconto) * 100) / 100;
>   }
> }
>
> const c = new Carrinho();
> c.adicionar("caneta", 2.5, 2);
> c.adicionar("caneta", 2.5, 1);
> assert.equal(c.itens[0]!.quantidade, 3);
> assert.throws(() => c.adicionar("lápis", 1, 0));
> assert.throws(() => c.aplicarCupom(80));
> c.aplicarCupom(10);
> assert.equal(c.total, 6.75);
> console.log("ok");
> ```
> O erro mais comum é guardar `#itens` como array e devolvê-lo direto no getter: o `ReadonlyArray` do tipo ajuda no editor, mas o objeto devolvido ainda é o array interno, e um `as any` resolve o bloqueio. Devolver uma cópia é o que protege de verdade.

## Me teste

> [!question]- Qual é a garantia que o encapsulamento dá?
> Que o objeto está sempre num estado válido, porque toda mudança passa pelos métodos, e os métodos conferem as regras.

> [!question]- Qual a diferença entre `private` e `#campo` em TypeScript?
> `private` só vale na compilação: o JavaScript gerado deixa acessar. `#campo` é privado de verdade, também em tempo de execução, porque é um recurso do próprio JavaScript.

> [!question]- Por que um getter que devolve a lista interna quebra o encapsulamento?
> Porque devolve a mesma referência: quem recebe consegue alterar a lista (push, splice) sem passar pelas regras da classe. Devolva uma cópia.

> [!question]- Como as classes de erro de [[Exceções e try-catch]] combinam com o encapsulamento?
> Quando uma operação viola uma regra, o método lança um erro com nome e mensagem clara, em vez de aceitar e deixar o objeto inválido; quem chamou decide o que fazer com ele.

> [!question]+ Uma classe tem `private _status` com getter e um setter que aceita qualquer string. O status está encapsulado?
> - a) Sim, porque o campo é private
> - b) Não: o setter deixa qualquer valor entrar, então o campo é público na prática
> - c) Sim, desde que o getter exista
> - d) Só se o campo também for readonly
>
> > [!check]- Resposta
> > **b)** Encapsular é proteger as regras, não esconder o nome do campo. Um setter sem validação deixa qualquer código colocar qualquer valor. Trocar o setter por ações do negócio (`concluir`, `cancelar`) é o que protege.

## Conexões

**Antes:** [[Orientação a Objetos]], [[Classes no TypeScript]] · **Depois:** [[Herança e Polimorfismo]] · **Relacionados:** [[Exceções e try-catch]], [[Modularização]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
