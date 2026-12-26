---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Encapsulamento]]"
proximo: "[[Interfaces e Classes Abstratas]]"
relacionados:
  - "[[Composição e Agregação]]"
  - "[[Union Types e Narrowing]]"
  - "[[SOLID]]"
tags:
  - programacao/orientacao-a-objetos
nivel: escrito
revisado:
---

# Herança e Polimorfismo

> [!abstract] Por que isso importa
> Um sistema de pagamentos aceita Pix, cartão e boleto. A versão ingênua tem um `if (tipo === "pix")` em cada função que lida com pagamento, e adicionar "carteira digital" exige caçar todos os `if`. Polimorfismo é o que deixa adicionar um tipo novo sem mexer no código que já funciona. E herança é a ferramenta mais conhecida (e mais abusada) pra chegar nisso, então você precisa saber usar e saber quando não usar.

**Ao final, você consegue:**
- criar uma subclasse com `extends`, chamar `super` e sobrescrever métodos;
- trocar uma cadeia de `if` por tipo por chamadas polimórficas;
- reconhecer a herança errada (o teste do "é um").

## O mesmo botão, controles diferentes

O botão "liga" funciona igual no controle da TV, do ar-condicionado e do som. Você aperta o mesmo botão, e cada aparelho faz o que **ele** sabe fazer. Esse é o gancho do **polimorfismo** (muitas formas): o mesmo comando, e cada objeto responde do seu jeito.

```ts
abstract class Pagamento {
  constructor(readonly valor: number) {}
  abstract processar(): string;                  // cada forma decide como
  descricao(): string { return `R$ ${this.valor.toFixed(2)}`; } // comum a todas
}

class Pix extends Pagamento {
  processar() { return `Pix de ${this.descricao()} enviado com QR Code`; }
}

class Cartao extends Pagamento {
  constructor(valor: number, readonly parcelas: number) {
    super(valor); // primeiro, o construtor da classe-mãe
  }
  processar() { return `Cartão em ${this.parcelas}x de ${this.descricao()}`; }
}

const pagamentos: Pagamento[] = [new Pix(50), new Cartao(300, 3)];
for (const p of pagamentos) console.log(p.processar()); // nenhum if por tipo
```

O laço chama `processar()` sem perguntar o tipo. Adicionar `Boleto` é criar uma classe nova: o laço e todo código que usa `Pagamento` continuam iguais.

## Herança: o que se herda e o que se sobrescreve

Com `extends`, a subclasse ganha os campos e métodos da classe-mãe, e pode **sobrescrever** (redefinir) um método. O `super` chama a versão da mãe:

```ts
class CartaoInternacional extends Cartao {
  override processar(): string {
    return `${super.processar()} (com IOF)`; // reaproveita o da mãe e acrescenta
  }
}
```

O `override` faz o TypeScript conferir que o método realmente existe na mãe. Se você errar o nome (`processa`), ele avisa, em vez de criar um método novo em silêncio. Ligue `"noImplicitOverride": true` no `tsconfig` pra ele exigir a palavra.

> [!warning] Erro comum
> Esquecer o `super(...)` no construtor da subclasse. O TypeScript dá erro: *Constructors for derived classes must contain a 'super' call*. E ele tem que vir **antes** de qualquer uso de `this`, porque é o construtor da mãe que monta a parte herdada do objeto.

## O teste do "é um"

Herança só faz sentido quando a subclasse **é um** tipo da mãe, em todos os casos, sem exceção. Pix **é um** pagamento. Um quadrado **é um** retângulo? Na geometria sim, no código não:

```ts
class Retangulo {
  constructor(protected largura = 0, protected altura = 0) {}
  setLargura(l: number) { this.largura = l; }
  setAltura(a: number) { this.altura = a; }
  area() { return this.largura * this.altura; }
}
class Quadrado extends Retangulo {
  override setLargura(l: number) { this.largura = l; this.altura = l; } // lados iguais
  override setAltura(a: number) { this.largura = a; this.altura = a; }
}

function montar(r: Retangulo): number {
  r.setLargura(5);
  r.setAltura(4);
  return r.area(); // quem escreveu espera 20
}
montar(new Retangulo()); // 20
montar(new Quadrado());  // 16: o setAltura também mudou a largura
```

Quem usa um `Retangulo` espera que mudar a largura não mude a altura. O `Quadrado` quebra essa expectativa. Quando a subclasse não pode ser usada em todo lugar onde a mãe é usada, a herança está errada. Esse é o "L" do [[SOLID]].

> [!warning] Erro comum
> Herdar só pra reaproveitar código: `class Relatorio extends Arquivo` porque o relatório precisa salvar em disco. Relatório não **é um** arquivo, ele **usa** um arquivo. Isso é composição ([[Composição e Agregação]]), e herdar acopla o relatório a todos os detalhes do arquivo.

## Polimorfismo sem herança

Em TypeScript, você nem sempre precisa de classes pra ter polimorfismo. Uma união discriminada com `switch` dá o mesmo resultado em código funcional, e o compilador avisa se você esquecer um tipo ([[Union Types e Narrowing]]):

```ts
type Pagamento =
  | { tipo: "pix"; valor: number }
  | { tipo: "cartao"; valor: number; parcelas: number };

function processar(p: Pagamento): string {
  switch (p.tipo) {
    case "pix": return `Pix de R$ ${p.valor}`;
    case "cartao": return `Cartão em ${p.parcelas}x`;
  }
}
```

A diferença: com classes, adicionar um **tipo** novo é fácil (uma classe nova); com união, adicionar uma **operação** nova é fácil (uma função nova). Escolha pelo que muda mais no seu sistema.

## Resumo

- Polimorfismo é o mesmo botão em controles diferentes: um comando, e cada objeto responde do seu jeito.
- `extends` herda campos e métodos; `override` redefine com segurança; `super` chama a versão da mãe.
- Herança só quando a subclasse "é um" tipo da mãe e pode ser usada em todo lugar onde ela é usada.
- Herdar só pra reaproveitar código é composição disfarçada.
- União discriminada também dá polimorfismo: boa quando surgem mais operações do que tipos.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/polimorfismo/`.

**Desafio (30 min).** Um sistema de notificações tem esta função, que cresce a cada canal novo:

```ts
function enviar(canal: string, destino: string, msg: string) {
  if (canal === "email") return `E-mail para ${destino}: ${msg}`;
  if (canal === "sms") return `SMS para ${destino}: ${msg.slice(0, 160)}`;
  if (canal === "push") return `Push para ${destino}: ${msg.slice(0, 80)}`;
  throw new Error("canal desconhecido");
}
```

Reescreva com uma classe abstrata `Notificacao` e uma subclasse por canal, de modo que adicionar `WhatsApp` não exija mudar nenhuma linha existente. Depois adicione o `WhatsApp` pra provar.

> [!todo] Pronto quando
> - não existe nenhum `if` ou `switch` por canal;
> - um array com uma notificação de cada canal é enviado num laço só;
> - o `WhatsApp` foi adicionado criando só uma classe nova;
> - os limites de tamanho de SMS (160) e push (80) continuam valendo.

> [!tip]- Dica
> O que é igual em todos os canais (o destino, a mensagem, o formato "X para Y") vai na classe-mãe. O que muda (o nome do canal e o limite de tamanho) vira um campo ou método abstrato.

> [!success]- Solução
> ```ts
> abstract class Notificacao {
>   constructor(readonly destino: string, readonly mensagem: string) {}
>   protected abstract canal: string;
>   protected limite = Infinity;
>   enviar(): string {
>     return `${this.canal} para ${this.destino}: ${this.mensagem.slice(0, this.limite)}`;
>   }
> }
> class Email extends Notificacao { protected canal = "E-mail"; }
> class Sms extends Notificacao { protected canal = "SMS"; protected override limite = 160; }
> class Push extends Notificacao { protected canal = "Push"; protected override limite = 80; }
> class WhatsApp extends Notificacao { protected canal = "WhatsApp"; protected override limite = 4096; }
>
> const fila: Notificacao[] = [new Email("ana@x.com", "Oi"), new Sms("+55...", "Oi"), new WhatsApp("+55...", "Oi")];
> for (const n of fila) console.log(n.enviar());
> ```
> O erro mais comum é colocar o `enviar` inteiro como abstrato e repetir o formato em cada subclasse: aí a duplicação só mudou de lugar. O que é comum fica na mãe.

## Me teste

> [!question]- O que é polimorfismo, em uma frase?
> Chamar a mesma operação em objetos de tipos diferentes, e cada um executar a sua própria versão, sem quem chama precisar saber o tipo.

> [!question]- Pra que serve a palavra `override`?
> Faz o TypeScript conferir que o método realmente existe na classe-mãe; se o nome estiver errado, ele avisa, em vez de criar um método novo sem querer.

> [!question]- Qual o teste pra saber se uma herança faz sentido?
> O "é um": a subclasse é um tipo da mãe e pode ser usada em todo lugar onde a mãe é usada, sem quebrar o que quem usa espera.

> [!question]- Por que a regra "estado sempre válido" de [[Encapsulamento]] fica em risco com herança mal feita?
> Porque a subclasse pode sobrescrever métodos e mexer em campos `protected` de um jeito que quebra as regras que a classe-mãe garantia, como o `Quadrado` que muda a altura ao mudar a largura.

> [!question]+ Uma classe `Relatorio` precisa salvar em disco. Qual a melhor opção?
> - a) `class Relatorio extends Arquivo`
> - b) `Relatorio` recebe um objeto que sabe salvar e usa ele (composição)
> - c) Copiar o código de salvar pra dentro de `Relatorio`
> - d) Criar `class ArquivoRelatorio extends Relatorio, Arquivo`
>
> > [!check]- Resposta
> > **b)** Relatório não "é um" arquivo, ele "usa" algo que salva. Herdar (a) acopla o relatório aos detalhes do arquivo; copiar (c) duplica; e TypeScript não tem herança múltipla (d).

## Conexões

**Antes:** [[Encapsulamento]] · **Depois:** [[Interfaces e Classes Abstratas]] · **Relacionados:** [[Composição e Agregação]], [[Union Types e Narrowing]], [[SOLID]]
