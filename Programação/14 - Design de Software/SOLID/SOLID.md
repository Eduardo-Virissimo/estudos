---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Orientação a Objetos]]"
  - "[[Interfaces e Classes Abstratas]]"
proximo: "[[Dependency Injection]]"
relacionados:
  - "[[Herança e Polimorfismo]]"
  - "[[Composição e Agregação]]"
  - "[[Clean Code]]"
tags:
  - programacao/design
nivel: escrito
revisado:
---

# SOLID

> [!abstract] Por que isso importa
> "Fale sobre SOLID" é uma das perguntas mais comuns em entrevista pra vaga com orientação a objetos, e muita gente responde recitando os cinco nomes sem um exemplo. Os princípios valem a pena por outro motivo: cada um descreve um jeito comum de o código ficar difícil de mudar, e como evitar. Saber explicar cada um com um caso do seu projeto é o que convence.

**Ao final, você consegue:**
- explicar cada um dos cinco princípios com um exemplo em TypeScript;
- reconhecer a violação de cada princípio num trecho de código;
- responder "o que é SOLID?" em entrevista em um minuto, com exemplos.

## Cinco perguntas sobre mudança

SOLID são cinco princípios, e cada um responde uma pergunta: **o que torna este código difícil de mudar?** Esse é o gancho: não decore as definições, lembre da **dor** que cada letra evita.

| Letra | Princípio | A dor que evita |
|---|---|---|
| **S** | Responsabilidade Única | mudar uma coisa e quebrar outra, sem relação, no mesmo arquivo |
| **O** | Aberto/Fechado | ter que mexer em código que funciona pra adicionar algo novo |
| **L** | Substituição de Liskov | uma subclasse que quebra quem usa a classe-mãe |
| **I** | Segregação de Interfaces | implementar métodos que você não usa |
| **D** | Inversão de Dependência | não conseguir testar ou trocar uma peça porque o código depende do concreto |

## S: uma razão pra mudar

**Uma classe (ou módulo) deve ter um motivo só pra mudar.** "Uma coisa só" confunde; "um motivo pra mudar" é o critério útil.

```ts
// Três motivos pra mudar: regra de desconto, formato do recibo, envio de e-mail
class Pedido {
  calcularTotal() { /* regra de negócio */ }
  gerarRecibo() { /* formatação */ }
  enviarPorEmail() { /* infraestrutura */ }
}
```

Se o marketing pede outro layout de recibo, você mexe na classe que calcula dinheiro. Separando (`Pedido`, `GeradorDeRecibo`, `ServicoDeEmail`), cada pedido de mudança vai pra um lugar só. É o "uma coisa só" do [[Clean Code]] em escala de classe.

## O: aberto pra estender, fechado pra modificar

**Dá pra adicionar comportamento novo sem editar o código que já funciona.** A violação típica é o `if` por tipo:

```ts
// Cada forma de frete nova obriga a editar esta função
function calcularFrete(tipo: string, peso: number) {
  if (tipo === "sedex") return peso * 2.5;
  if (tipo === "pac") return peso * 1.2;
}

// Aberto/fechado: uma forma nova é uma classe nova, e esta parte não muda
interface Frete { calcular(peso: number): number }
class Sedex implements Frete { calcular(p: number) { return p * 2.5; } }
class Pac implements Frete { calcular(p: number) { return p * 1.2; } }
```

É o polimorfismo de [[Herança e Polimorfismo]] aplicado com um propósito: proteger o que já foi testado.

## L: a subclasse cabe no lugar da mãe

**Onde se usa a classe-mãe, qualquer subclasse tem que funcionar, sem surpresa.** O exemplo clássico é o `Quadrado extends Retangulo`: mudar a altura do quadrado muda a largura, e um código que esperava um retângulo calcula a área errada. A regra prática: se a subclasse precisa lançar erro em um método da mãe ("pinguim não voa") ou mudar o que ele promete, a herança está errada.

## I: interfaces pequenas

**Ninguém deve ser obrigado a implementar métodos que não usa.**

```ts
// Interface gorda: o repositório só-leitura de relatórios tem que fingir que salva
interface Repositorio { listar(): Tarefa[]; salvar(t: Tarefa[]): void; apagarTudo(): void }

// Interfaces pequenas, combinadas por quem precisa
interface Leitor { listar(): Tarefa[] }
interface Gravador { salvar(t: Tarefa[]): void }
class RepositorioJson implements Leitor, Gravador { /* ... */ }
class RelatorioSomenteLeitura implements Leitor { /* ... */ }
```

## D: dependa de abstrações

**O código de regra depende de interfaces, não de implementações concretas.** Quem decide qual implementação usar é quem monta o programa, lá no `main`:

```ts
// Depende do concreto: impossível testar sem disco
class ServicoDeTarefas {
  private repo = new RepositorioJson("tarefas.json");
}

// Depende da abstração: recebe qualquer coisa que cumpra o contrato
class ServicoDeTarefas {
  constructor(private repo: Leitor & Gravador) {}
}
```

Esse último princípio é tão usado que tem uma nota só pra ele: [[Dependency Injection]].

> [!warning] Erro comum
> Aplicar SOLID em tudo, desde o primeiro dia. Uma função de 20 linhas não precisa de três interfaces e uma fábrica. Os princípios são remédio pra dor de mudança: aplique onde a mudança acontece de verdade ([[DRY, KISS e YAGNI]]).

## Resumo

- Cada letra do SOLID evita uma dor de mudança: lembre da dor, não da definição.
- S: um motivo pra mudar por classe. O: adicionar sem editar o que funciona.
- L: a subclasse funciona em todo lugar onde a mãe funciona, sem surpresa.
- I: interfaces pequenas, ninguém implementa o que não usa. D: dependa de interfaces, não do concreto.
- Princípio é remédio, não dieta: aplique onde o código realmente muda.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

Diga qual princípio cada trecho viola e como corrigir em uma frase.

1. `class Usuario { salvarNoBanco() {} validarSenha() {} gerarRelatorioPdf() {} }`
2. `function imposto(pais: string) { if (pais === "BR") ...; else if (pais === "US") ...; else if (pais === "PT") ... }` (e chega um país novo por mês)
3. `class Pinguim extends Ave { voar() { throw new Error("não voa"); } }`
4. `interface Impressora { imprimir(): void; escanear(): void; enviarFax(): void }`, implementada por uma impressora simples que só imprime.
5. `class CheckoutService { private gateway = new PagSeguroGateway(); }`
6. Em entrevista, responda em três frases: o que é SOLID e por que ele importa?

> [!success]- Gabarito
> 1. S: três motivos pra mudar (persistência, regra, relatório). Separar em `RepositorioDeUsuarios`, `Usuario` e `RelatorioDeUsuarios`.
> 2. O: cada país novo edita a função. Uma interface `Imposto` com uma classe por país, escolhida por um mapa.
> 3. L: o pinguim não pode ser usado onde uma `Ave` voa. Separar `Ave` de `AveQueVoa`, ou tratar voar como uma habilidade (composição).
> 4. I: a impressora simples finge escanear e mandar fax. Separar em `Imprime`, `Escaneia`, `EnviaFax`.
> 5. D: depende do gateway concreto, não dá pra testar nem trocar. Receber uma interface `GatewayDePagamento` no construtor.
> 6. Exemplo: "SOLID são cinco princípios de design orientado a objetos pra deixar o código fácil de mudar. Cada um evita uma dor: classe com muitos motivos pra mudar, ter que editar código pronto pra adicionar algo, subclasse que quebra quem usa a mãe, interface gorda e dependência de classe concreta. No meu projeto, aplicar o D me deixou testar a regra de tarefas com um repositório em memória."

## Me teste

> [!question]- O que diz o princípio da Responsabilidade Única, do jeito mais útil?
> Que uma classe deve ter um único motivo pra mudar. Se pedidos de mudança de áreas diferentes (regra, formato, infraestrutura) caem na mesma classe, ela tem responsabilidades demais.

> [!question]- Como o princípio Aberto/Fechado aparece no código?
> Adicionar um comportamento novo vira criar uma classe nova (que implementa uma interface), em vez de editar um `if` por tipo no código que já funciona.

> [!question]- O que caracteriza uma violação de Liskov?
> Uma subclasse que não pode ser usada no lugar da mãe sem surpresa: lança erro num método herdado, ou muda o que ele promete (o quadrado que muda a largura ao mudar a altura).

> [!question]- Que princípio do SOLID a preferência por composição de [[Composição e Agregação]] ajuda a cumprir?
> Principalmente o D (depender de abstrações, recebendo as peças pela interface) e o L (evitar heranças que não são "é um" de verdade).

> [!question]+ Uma classe `Relatorio` cria dentro dela `new BancoPostgres()`. Qual princípio está sendo violado?
> - a) Responsabilidade Única
> - b) Segregação de Interfaces
> - c) Inversão de Dependência
> - d) Substituição de Liskov
>
> > [!check]- Resposta
> > **c)** A classe depende de uma implementação concreta que ela mesma cria, então não dá pra trocar nem testar sem o banco real. A correção é receber uma interface pelo construtor.

## Conexões

**Antes:** [[Orientação a Objetos]], [[Interfaces e Classes Abstratas]] · **Depois:** [[Dependency Injection]] · **Relacionados:** [[Herança e Polimorfismo]], [[Composição e Agregação]], [[Clean Code]]
