---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Java para Quem Sabe TypeScript]]"
  - "[[Union Types e Narrowing]]"
proximo: "[[Exceções e Optional no Java]]"
relacionados:
  - "[[Funções Puras e Imutabilidade]]"
projeto:
tags:
  - linguagens/java
nivel: escrito
revisado:
---

# Records, Enums e Sealed no Java

> [!abstract] Por que isso importa
> Java tem fama de exigir 60 linhas pra guardar três campos. Era verdade até pouco tempo. Records, enums e tipos selados deixam modelar dados quase como no TypeScript, e fazem o compilador acusar o caso que alguém esqueceu de tratar.

**Ao final, você consegue:**
- criar um `record` com validação;
- usar um `enum` que carrega dados;
- representar "um destes tipos" com `sealed` e tratar todos no `switch`.

## Record: a ficha preenchida à caneta

Um record é uma **ficha preenchida à caneta**: tem os campos, dá pra ler e comparar, e não dá pra apagar. Numa linha, o compilador escreve o construtor, os métodos de leitura, `equals`, `hashCode` e `toString`.

```java
// Fichas.java
public class Fichas {
    record Produto(String nome, int centavos) {
        Produto {  // construtor compacto: valida antes de guardar
            if (nome.isBlank()) throw new IllegalArgumentException("nome vazio");
            if (centavos < 0) throw new IllegalArgumentException("preço negativo");
        }

        Produto comDesconto(int percentual) {
            return new Produto(nome, centavos * (100 - percentual) / 100);
        }
    }

    public static void main(String[] args) {
        var cafe = new Produto("café", 2000);
        System.out.println(cafe);
        System.out.println(cafe.equals(new Produto("café", 2000)));
        System.out.println(cafe.comDesconto(10).centavos() + " " + cafe.centavos());
        try {
            new Produto(" ", 1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```text
Produto[nome=café, centavos=2000]
true
1800 2000
nome vazio
```

O campo se lê com `cafe.centavos()`, com parênteses e sem `get`. Pra "mudar", cria-se outro.

> [!warning] Erro comum
> Achar que o record congela tudo. Se um campo for uma `ArrayList`, quem tiver a referência ainda pode alterá-la. Guarde `List.copyOf(lista)` no construtor compacto.

## Enum que sabe das coisas

No TypeScript, `"alta" | "baixa"` é só texto. Em Java, cada opção de um `enum` é um objeto e pode ter campos e métodos.

```java
// Prioridades.java
public class Prioridades {
    enum Prioridade {
        ALTA(1), MEDIA(7), BAIXA(30);

        final int dias;

        Prioridade(int dias) {
            this.dias = dias;
        }
    }

    public static void main(String[] args) {
        for (var p : Prioridade.values()) System.out.println(p + " " + p.dias);
        System.out.println(Prioridade.valueOf("ALTA") == Prioridade.ALTA);
        try {
            Prioridade.valueOf("URGENTE");
        } catch (IllegalArgumentException e) {
            System.out.println("não existe");
        }
    }
}
```

```text
ALTA 1
MEDIA 7
BAIXA 30
true
não existe
```

Aqui o `==` é seguro: existe um único objeto por opção.

## Sealed: a união discriminada do Java

Em TypeScript, um resultado que é sucesso **ou** erro vira uma união. Em Java, uma interface `sealed` lista quem pode implementá-la, e mais ninguém entra.

```java
// Pagamentos.java
import java.util.List;

public class Pagamentos {
    sealed interface Pagamento permits Pix, Cartao, Boleto {}
    record Pix(String chave) implements Pagamento {}
    record Cartao(String finalDoNumero, int parcelas) implements Pagamento {}
    record Boleto(int diasParaVencer) implements Pagamento {}

    static String descrever(Pagamento p) {
        return switch (p) {
            case Pix pix -> "Pix para " + pix.chave();
            case Cartao(var numero, var parcelas) when parcelas > 1 -> parcelas + "x no final " + numero;
            case Cartao(var numero, var parcelas) -> "à vista no final " + numero;
            case Boleto(var dias) -> "boleto, vence em " + dias + " dias";
        };
    }

    public static void main(String[] args) {
        for (var p : List.of(new Pix("ana@exemplo.com"), new Cartao("4321", 3), new Cartao("4321", 1), new Boleto(5))) {
            System.out.println(descrever(p));
        }
    }
}
```

```text
Pix para ana@exemplo.com
3x no final 4321
à vista no final 4321
boleto, vence em 5 dias
```

Não há `default`, e isso é o ponto principal. Quando alguém acrescentar `Dinheiro` à lista do `permits`, este `switch` **para de compilar** até tratar o caso novo. É o papel do `never` no TypeScript. Os parênteses em `Cartao(var numero, var parcelas)` abrem o record, como a desestruturação, e o `when` acrescenta uma condição.

> [!warning] Erro comum
> Pôr um `default` "por garantia" num `switch` de tipo selado. Ele cala o compilador, e o caso novo cai ali sem ninguém notar.

## Resumo

- Record é a ficha à caneta: campos fixos, comparação por valor, construtor compacto pra validar.
- Enum é uma lista fechada de objetos, que podem ter dados; `==` é seguro entre eles.
- `sealed` com `permits` fecha quem pode ser aquele tipo.
- `switch` sem `default` num tipo selado obriga a tratar todos os casos.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/java-tipos/`.

**Desafio (30 min).** Em `Formas.java`, modele `Circulo(raio)`, `Retangulo(largura, altura)` e `Triangulo(base, altura)` como uma interface selada `Forma`. Nenhuma medida pode ser zero ou negativa. O método `area` usa um `switch` sem `default`.

> [!todo] Pronto quando
> - a área do retângulo 3 por 4 é 12.0;
> - `new Circulo(-1)` lança `IllegalArgumentException`;
> - acrescentar `Quadrado` ao `permits` faz o programa parar de compilar no `switch`.

> [!tip]- Dica
> A conferência de medida é a mesma nos três: um método `static` na interface evita repetir.

> [!success]- Solução
> ```java
> // Formas.java
> public class Formas {
>     sealed interface Forma permits Circulo, Retangulo, Triangulo {
>         static void exigirPositiva(double... medidas) {
>             for (double m : medidas) if (m <= 0) throw new IllegalArgumentException("medida inválida: " + m);
>         }
>     }
>     record Circulo(double raio) implements Forma {
>         Circulo { Forma.exigirPositiva(raio); }
>     }
>     record Retangulo(double largura, double altura) implements Forma {
>         Retangulo { Forma.exigirPositiva(largura, altura); }
>     }
>     record Triangulo(double base, double altura) implements Forma {
>         Triangulo { Forma.exigirPositiva(base, altura); }
>     }
>
>     static double area(Forma forma) {
>         return switch (forma) {
>             case Circulo(var raio) -> Math.PI * raio * raio;
>             case Retangulo(var largura, var altura) -> largura * altura;
>             case Triangulo(var base, var altura) -> base * altura / 2;
>         };
>     }
>
>     public static void main(String[] args) {
>         System.out.println(area(new Retangulo(3, 4)) + " " + area(new Triangulo(3, 4)));
>         try {
>             new Circulo(-1);
>         } catch (IllegalArgumentException e) {
>             System.out.println(e.getMessage());
>         }
>     }
> }
> ```
> ```text
> 12.0 6.0
> medida inválida: -1.0
> ```
> Como a validação está no construtor, `area` nunca recebe uma forma impossível e não precisa conferir nada.

## Me teste

> [!question]- O que o compilador gera pra um `record`?
> O construtor com todos os campos, um método de leitura por campo, `equals` e `hashCode` por valor e `toString`. Os campos são `final`.

> [!question]- Por que não usar `default` num `switch` sobre um tipo selado?
> Porque sem ele o compilador exige todos os casos. Um tipo novo vira erro de compilação, não um comportamento errado em produção.

> [!question]- Por que `==` é seguro entre enums e perigoso entre textos?
> Cada opção do enum existe uma vez só na memória, então comparar a referência basta. Podem existir vários objetos `String` com o mesmo conteúdo.

> [!question]+ Como se lê o campo `nome` de um `record Pessoa(String nome)`?
> - a) `p.nome` de qualquer classe
> - b) `p.getNome()`
> - c) `p["nome"]`
> - d) `p.nome()`
>
> > [!check]- Resposta
> > **d)** O record gera um método com o nome do campo. O `get` da b) é a convenção das classes antigas, que o record não segue.

## Consulta rápida

- [Records, em dev.java](https://dev.java/learn/records/): as regras do construtor compacto e o que um record não pode ter.

## Conexões

**Antes:** [[Java para Quem Sabe TypeScript]], [[Union Types e Narrowing]] · **Depois:** [[Exceções e Optional no Java]] · **Relacionados:** [[Funções Puras e Imutabilidade]]
