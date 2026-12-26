---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Orientação a Objetos]]"
proximo: "[[Coleções e Streams no Java]]"
relacionados:
  - "[[Classes no TypeScript]]"
  - "[[Compilação e Interpretação]]"
projeto:
tags:
  - linguagens/java
nivel: escrito
revisado:
---

# Java para Quem Sabe TypeScript

> [!abstract] Por que isso importa
> Banco, seguradora, governo e muita empresa grande rodam em Java, e as vagas pedem a linguagem pelo nome. Pra quem já escreve TypeScript, a sintaxe parece familiar demais, e é aí que mora o perigo: `==`, divisão e `null` se comportam de outro jeito.

**Ao final, você consegue:**
- rodar um arquivo Java e explicar o que acontece entre o código e a execução;
- distinguir tipo primitivo de objeto;
- comparar textos e números sem cair no `==`.

## Do arquivo à execução

O TypeScript apaga os tipos e entrega JavaScript. O Java faz como uma **editora que traduz o livro antes de imprimir**: o compilador (`javac`) lê tudo, recusa o que não fecha e gera um arquivo intermediário, o *bytecode* (`.class`). Quem executa é a JVM, a máquina virtual, igual em qualquer sistema.

```java
// Saudacao.java
public class Saudacao {
    static String saudar(String nome, int hora) {
        if (hora < 12) return "Bom dia, " + nome;
        return hora < 18 ? "Boa tarde, " + nome : "Boa noite, " + nome;
    }

    public static void main(String[] args) {
        for (int hora : new int[] {8, 15, 22}) {
            System.out.println(saudar("Ana", hora));
        }
    }
}
```

```text
Bom dia, Ana
Boa tarde, Ana
Boa noite, Ana
```

Com o JDK 21 instalado (o [Temurin](https://adoptium.net/) é gratuito), `java Saudacao.java` compila e roda um arquivo só, sem passo extra. Projeto de verdade usa uma ferramenta de build, vista em [[Maven e JUnit]].

Três coisas saltam aos olhos: **todo código mora numa classe**, o tipo vem antes do nome, e o programa começa no `main`. O `static` diz que o método pertence à classe, então dá pra chamar sem criar objeto.

## Primitivos e objetos

Java tem dois mundos. Os **primitivos** guardam o valor direto: `int`, `long`, `double`, `boolean`, `char`. Todo o resto é objeto, guardado por referência, e pode ser `null`.

| TypeScript | Java | Observação |
|---|---|---|
| `number` | `int`, `long`, `double` | inteiro e decimal são tipos diferentes |
| `string` | `String` | aspas duplas; `'a'` é um `char` |
| `const x = 1` | `final var x = 1;` | `var` infere o tipo, só dentro de método |
| `boolean` | `boolean` | só aceita condição de verdade: `if (texto)` não compila |
| `T[]` | `T[]` ou `List<T>` | o array tem tamanho fixo |
| `null` e `undefined` | `null` | só objeto pode ser `null` |

```java
// Numeros.java
public class Numeros {
    public static void main(String[] args) {
        System.out.println(7 / 2);        // int com int dá int
        System.out.println(7 / 2.0);
        int maximo = Integer.MAX_VALUE;
        System.out.println(maximo + 1);   // estoura e dá a volta
        System.out.println(maximo + 1L);  // com long cabe
        try {
            Math.addExact(maximo, 1);
        } catch (ArithmeticException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```text
3
3.5
-2147483648
2147483648
integer overflow
```

O estouro é silencioso. Pra valor que pode crescer, como id e centavos, use `long`; quando estourar seria grave, `Math.addExact` lança erro.

## O `==` que engana

Entre objetos, `==` pergunta "é o mesmo objeto na memória?", como o `===` entre dois objetos em JavaScript. A surpresa é que **`String` é objeto**.

```java
// Comparar.java
import java.util.Objects;

public class Comparar {
    public static void main(String[] args) {
        String a = "java";
        String b = "ja".concat("va");  // mesmo texto, montado em execução
        System.out.println(a == b);
        System.out.println(a.equals(b));

        Integer x = 1000, y = 1000;
        System.out.println(x == y);
        System.out.println(x.equals(y));

        String vazio = null;
        System.out.println(Objects.equals(vazio, "java"));
    }
}
```

```text
false
true
false
true
false
```

> [!warning] Erro comum
> Testar texto com `==` e achar que funciona porque passou uma vez. Textos escritos direto no código são reaproveitados pela JVM, então `"a" == "a"` dá verdadeiro. O mesmo texto vindo de um formulário dá falso. Use `equals`, ou `Objects.equals` se algum lado puder ser `null`.

## `switch` que devolve valor

Desde o Java 14, o `switch` pode ser uma expressão, sem `break` e sem cair no caso seguinte:

```java
// Dias.java
public class Dias {
    static int diasNoMes(int mes) {
        return switch (mes) {
            case 2 -> 28;
            case 4, 6, 9, 11 -> 30;
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            default -> throw new IllegalArgumentException("mês inválido: " + mes);
        };
    }

    public static void main(String[] args) {
        System.out.println(diasNoMes(2) + " " + diasNoMes(6) + " " + diasNoMes(12));
    }
}
```

```text
28 30 31
```

## Resumo

- A editora traduz antes de imprimir: `javac` gera bytecode e a JVM executa.
- Primitivo guarda valor; objeto é referência e pode ser `null`.
- `int` com `int` dá `int`, e o estouro é silencioso.
- Texto e objeto se comparam com `equals`, nunca com `==`.
- O `switch` com setas devolve valor e não precisa de `break`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/java-base/`.

**Desafio (25 min).** Escreva `Troco.java`, que recebe dois valores em centavos (preço e pago) e imprime as notas e moedas do troco, da maior pra menor, usando 5000, 2000, 1000, 500, 200, 100, 50, 25, 10 e 5. Pagamento menor que o preço imprime uma mensagem e sai com código 1.

> [!todo] Pronto quando
> - `java Troco.java 1235 5000` imprime `1x2000 1x1000 1x500 1x200 1x50 1x10 1x5`;
> - `java Troco.java 500 100` avisa que falta dinheiro e sai com código 1.

> [!tip]- Dica
> `Integer.parseInt(args[0])` converte o argumento. Divisão inteira dá quantas cabem e `%` dá o que sobra.

> [!success]- Solução
> ```java
> // Troco.java
> public class Troco {
>     static final int[] VALORES = {5000, 2000, 1000, 500, 200, 100, 50, 25, 10, 5};
>
>     static String calcular(int troco) {
>         var saida = new StringBuilder();
>         for (int valor : VALORES) {
>             int quantas = troco / valor;
>             if (quantas > 0) saida.append(quantas).append('x').append(valor).append(' ');
>             troco %= valor;
>         }
>         return saida.toString().trim();
>     }
>
>     public static void main(String[] args) {
>         int preco = Integer.parseInt(args[0]);
>         int pago = Integer.parseInt(args[1]);
>         if (pago < preco) {
>             System.err.println("Faltam " + (preco - pago) + " centavos");
>             System.exit(1);
>         }
>         System.out.println(calcular(pago - preco));
>     }
> }
> ```
> O `StringBuilder` evita criar um texto novo a cada volta do laço. Alterar `troco` dentro do método não afeta quem chamou, porque `int` é passado por cópia.

## Me teste

> [!question]- Por que `a == b` pode dar falso com dois textos iguais?
> Porque `==` entre objetos compara a referência, não o conteúdo. `String` é objeto. O conteúdo se compara com `a.equals(b)`.

> [!question]- O que é o bytecode e quem executa?
> É o resultado da compilação, um código intermediário em arquivos `.class`. A JVM executa, e por isso o mesmo arquivo roda em Windows e Linux.

> [!question]- O que acontece ao somar 1 ao maior `int`?
> Ele dá a volta e vira o menor `int`, negativo, sem erro nenhum. `Math.addExact` lança exceção, e `long` tem mais espaço.

> [!question]+ Quanto vale `5 / 2` em Java?
> - a) `2`
> - b) `2.5`
> - c) `3`
> - d) erro de compilação
>
> > [!check]- Resposta
> > **a)** Divisão entre dois `int` descarta a parte decimal. A b) é o resultado do JavaScript, e em Java exige que um dos lados seja `double`.

## Consulta rápida

- [Learn Java, da Oracle](https://dev.java/learn/): tutoriais oficiais, já com as versões recentes.

## Conexões

**Antes:** [[Funções]], [[Orientação a Objetos]] · **Depois:** [[Coleções e Streams no Java]] · **Relacionados:** [[Classes no TypeScript]], [[Compilação e Interpretação]]
