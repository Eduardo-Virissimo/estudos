---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Java para Quem Sabe TypeScript]]"
  - "[[map, filter e reduce]]"
proximo: "[[Records, Enums e Sealed no Java]]"
relacionados:
  - "[[Hash Table]]"
  - "[[Generics]]"
projeto:
tags:
  - linguagens/java
nivel: escrito
revisado:
---

# Coleções e Streams no Java

> [!abstract] Por que isso importa
> Quase todo método de um sistema Java recebe uma lista, transforma e devolve outra. Saber `List`, `Map` e `Stream` é o que separa ler esse código de decifrá-lo. Pra quem usa `filter` e `map` no TypeScript, a ideia já está pronta; mudam os nomes e algumas regras.

**Ao final, você consegue:**
- escolher entre `List`, `Set` e `Map` e criar versões que não mudam;
- encadear `filter`, `map` e `toList` num stream;
- agrupar e somar com `Collectors`.

## O contrato e a implementação

Ao pedir "um carro", interessa que ele ande e freie, não a marca do motor. Em Java, `List`, `Set` e `Map` são o **contrato** (interfaces), e `ArrayList`, `HashSet` e `HashMap` são o **motor**. A variável é declarada pelo contrato, e só o `new` menciona o motor.

| Preciso de | Contrato | Motor comum |
|---|---|---|
| sequência com posição | `List<T>` | `ArrayList` |
| sem repetição | `Set<T>` | `HashSet` |
| achar pela chave | `Map<K, V>` | `HashMap` |
| chaves em ordem | `Map<K, V>` | `TreeMap` |

```java
// Colecoes.java
import java.util.*;

public class Colecoes {
    public static void main(String[] args) {
        List<String> linguagens = new ArrayList<>(List.of("ts", "java"));
        linguagens.add("go");
        System.out.println(linguagens + " " + linguagens.size() + " " + linguagens.get(0));

        Map<String, Integer> estoque = new TreeMap<>();
        estoque.put("café", 3);
        estoque.merge("café", 2, Integer::sum);  // soma ao que já existe
        estoque.merge("chá", 1, Integer::sum);   // ou cria
        System.out.println(estoque + " " + estoque.getOrDefault("suco", 0));

        for (var item : estoque.entrySet()) {
            System.out.println(item.getKey() + " = " + item.getValue());
        }

        try {
            List.of("fixo").add("outro");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of não muda");
        }
    }
}
```

```text
[ts, java, go] 3 ts
{café=5, chá=1} 0
café = 5
chá = 1
List.of não muda
```

Coleção só guarda objeto, por isso `Map<String, Integer>` e não `int`. A conversão entre os dois é automática.

> [!warning] Erro comum
> Confiar na ordem de um `HashMap`. Ele não promete ordem nenhuma, e ela pode mudar quando entram mais chaves. Pra ordem de inserção existe o `LinkedHashMap`; pra ordem das chaves, o `TreeMap`.

## Stream: a esteira

Um stream é uma **esteira de fábrica**: os itens passam, cada estação filtra ou transforma, e no fim alguém recolhe. Três partes: abrir com `.stream()`, passar pelas estações e fechar com uma operação final. **Sem a final, nada roda.**

```java
// Pedidos.java
import java.util.*;
import java.util.stream.Collectors;

public class Pedidos {
    record Pedido(String cliente, String cidade, int centavos) {}

    public static void main(String[] args) {
        var pedidos = List.of(
            new Pedido("Ana", "Recife", 5000),
            new Pedido("Bia", "Natal", 1200),
            new Pedido("Caio", "Recife", 800),
            new Pedido("Duda", "Natal", 9900));

        List<String> grandes = pedidos.stream()
            .filter(p -> p.centavos() > 1000)
            .sorted(Comparator.comparingInt(Pedido::centavos).reversed())
            .map(Pedido::cliente)
            .toList();
        System.out.println(grandes);

        int total = pedidos.stream().mapToInt(Pedido::centavos).sum();
        System.out.println(total);

        Map<String, Integer> porCidade = pedidos.stream().collect(
            Collectors.groupingBy(Pedido::cidade, TreeMap::new, Collectors.summingInt(Pedido::centavos)));
        System.out.println(porCidade);

        System.out.println(pedidos.stream().anyMatch(p -> p.cidade().equals("Olinda")));
    }
}
```

```text
[Duda, Ana, Bia]
16900
{Natal=11100, Recife=5800}
false
```

`Pedido::cliente` é uma **referência de método**, atalho pra `p -> p.cliente()`. O `record` é uma classe de dados curta, assunto de [[Records, Enums e Sealed no Java]].

Duas diferenças pro array do JavaScript: a esteira é **preguiçosa**, então cada item percorre todas as estações antes do próximo entrar, e ela **só roda uma vez**. Usar o mesmo stream de novo lança `IllegalStateException`.

> [!warning] Erro comum
> Alterar uma lista de fora dentro do `forEach` do stream. Funciona no teste simples e quebra com `parallelStream`. Deixe o `toList()` ou o `collect` montar o resultado.

## Remover enquanto percorre

```java
// Remover.java
import java.util.*;

public class Remover {
    public static void main(String[] args) {
        var numeros = new ArrayList<>(List.of(1, 2, 3, 4));
        try {
            for (Integer n : numeros) if (n % 2 == 0) numeros.remove(n);
        } catch (ConcurrentModificationException e) {
            System.out.println("não dá pra mexer na lista durante o for");
        }

        var outros = new ArrayList<>(List.of(1, 2, 3, 4));
        outros.removeIf(n -> n % 2 == 0);
        System.out.println(outros);
    }
}
```

```text
não dá pra mexer na lista durante o for
[1, 3]
```

## Resumo

- Declare pelo contrato (`List`, `Set`, `Map`) e escolha o motor só no `new`.
- `List.of` e `toList()` devolvem listas que não aceitam mudança.
- Stream é a esteira: abre, passa pelas estações e só anda com uma operação final.
- `merge` acumula num `Map`; `groupingBy` agrupa num stream.
- Pra remover durante o percurso, `removeIf`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/java-colecoes/`.

**Desafio (30 min).** Em `Notas.java`, dada uma lista de `Prova(aluno, materia, nota)`, imprima a média de cada aluno em ordem alfabética e, numa linha separada, quem tem média de 7 pra cima, da maior pra menor.

> [!todo] Pronto quando
> - a primeira linha é um mapa ordenado, como `{Ana=8.5, Bia=6.0, Caio=9.0}`;
> - a segunda é `[Caio, Ana]`;
> - não há nenhum `for` no código.

> [!tip]- Dica
> `Collectors.averagingDouble` calcula a média de cada grupo. Pra ordenar pelo valor, comece outro stream em `medias.entrySet()`.

> [!success]- Solução
> ```java
> // Notas.java
> import java.util.*;
> import java.util.stream.Collectors;
>
> public class Notas {
>     record Prova(String aluno, String materia, double nota) {}
>
>     public static void main(String[] args) {
>         var provas = List.of(
>             new Prova("Bia", "história", 5), new Prova("Ana", "história", 8), new Prova("Caio", "história", 9),
>             new Prova("Ana", "física", 9), new Prova("Bia", "física", 7));
>
>         Map<String, Double> medias = provas.stream().collect(
>             Collectors.groupingBy(Prova::aluno, TreeMap::new, Collectors.averagingDouble(Prova::nota)));
>         System.out.println(medias);
>
>         System.out.println(medias.entrySet().stream()
>             .filter(e -> e.getValue() >= 7)
>             .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
>             .map(Map.Entry::getKey)
>             .toList());
>     }
> }
> ```
> ```text
> {Ana=8.5, Bia=6.0, Caio=9.0}
> [Caio, Ana]
> ```
> O `<String, Double>` antes de `comparingByValue` é necessário porque o compilador não consegue deduzir os tipos quando há um `.reversed()` na sequência.

## Me teste

> [!question]- Por que escrever `List<String> x = new ArrayList<>()` e não `ArrayList<String> x`?
> Porque o resto do código passa a depender só do contrato. Trocar a implementação muda uma palavra, e métodos que recebem `List` aceitam qualquer uma.

> [!question]- O que acontece se um stream tiver `filter` e `map`, mas nenhuma operação final?
> Nada. As operações intermediárias são preguiçosas e só rodam quando uma final, como `toList`, `sum` ou `forEach`, puxa os itens.

> [!question]- `List.of("a").add("b")` compila? E roda?
> Compila, porque `add` faz parte de `List`. Ao rodar, lança `UnsupportedOperationException`, pois a lista não aceita mudança.

> [!question]+ Qual `Map` percorre as chaves em ordem alfabética?
> - a) `HashMap`
> - b) `LinkedHashMap`
> - c) `TreeMap`
> - d) `Map.of`
>
> > [!check]- Resposta
> > **c)** O `TreeMap` mantém as chaves ordenadas. O b) guarda a ordem de inserção, que só coincide com a alfabética por acaso.

## Consulta rápida

- [API de Stream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html): cada operação, dizendo se é intermediária ou final.

## Conexões

**Antes:** [[Java para Quem Sabe TypeScript]], [[map, filter e reduce]] · **Depois:** [[Records, Enums e Sealed no Java]] · **Relacionados:** [[Hash Table]], [[Generics]]
