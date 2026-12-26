---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Records, Enums e Sealed no Java]]"
  - "[[Exceções e try-catch]]"
proximo: "[[Maven e JUnit]]"
relacionados:
  - "[[Tratamento de Erros na API]]"
  - "[[Ler Mensagens de Erro]]"
projeto:
tags:
  - linguagens/java
nivel: escrito
revisado:
---

# Exceções e Optional no Java

> [!abstract] Por que isso importa
> Todo sistema Java antigo tem um `catch (Exception e) {}` escondendo um defeito, e o erro mais famoso da linguagem é o `NullPointerException`. A linguagem oferece ferramentas pra evitar os dois; falta usar cada uma no lugar certo.

**Ao final, você consegue:**
- dizer a diferença entre exceção verificada e não verificada;
- fechar arquivos e conexões com `try-with-resources`;
- usar `Optional` quando a ausência é uma resposta normal.

## Duas famílias de exceção

Pense no **aviso obrigatório da bula** e no **acidente**. O aviso está escrito: quem toma o remédio tem que lidar com ele. O acidente ninguém anuncia, porque a saída é não deixar acontecer.

- **Verificada** (`IOException`, `SQLException`): faz parte da assinatura do método, com `throws`. Quem chama trata ou repassa, senão **não compila**. Serve pro que falha mesmo com o código certo: disco, rede.
- **Não verificada** (`RuntimeException` e filhas, como `IllegalArgumentException` e `NullPointerException`): ninguém é obrigado a declarar. Indica erro de programação ou uso indevido.

```java
// Leitura.java
import java.io.IOException;
import java.nio.file.*;

public class Leitura {
    static int contarLinhas(Path caminho) throws IOException {
        return Files.readAllLines(caminho).size();
    }

    public static void main(String[] args) {
        try {
            System.out.println(contarLinhas(Path.of("nao-existe.txt")));
        } catch (NoSuchFileException e) {  // o mais específico vem primeiro
            System.out.println("arquivo não encontrado: " + e.getFile());
        } catch (IOException e) {
            System.out.println("falha ao ler: " + e.getMessage());
        } finally {
            System.out.println("fim");
        }
    }
}
```

```text
arquivo não encontrado: nao-existe.txt
fim
```

O TypeScript não tem exceção verificada: nada na assinatura de uma função avisa o que ela pode lançar.

> [!warning] Erro comum
> Escrever `catch (Exception e) {}` pra calar o compilador. O programa segue com o dado pela metade e ninguém fica sabendo. Sem saber o que fazer com o erro, repasse: `throw new IllegalStateException("ao ler a config", e)`, sempre com o `e` no final pra não perder a causa.

## `try-with-resources`: quem abre fecha

Arquivo, conexão e soquete precisam ser fechados até quando algo dá errado no meio. Declarados dentro dos parênteses do `try`, eles se fecham sozinhos, na ordem inversa.

```java
// Recursos.java
public class Recursos {
    record Conexao(String nome) implements AutoCloseable {
        Conexao {
            System.out.println("abre " + nome);
        }

        @Override
        public void close() {
            System.out.println("fecha " + nome);
        }
    }

    public static void main(String[] args) {
        try (var banco = new Conexao("banco"); var fila = new Conexao("fila")) {
            System.out.println("usa " + banco.nome() + " e " + fila.nome());
            throw new IllegalStateException("quebrou no meio");
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```text
abre banco
abre fila
usa banco e fila
fecha fila
fecha banco
quebrou no meio
```

Funciona com qualquer classe que implemente `AutoCloseable`. Repare que tudo fecha **antes** de o `catch` rodar.

## Optional: a caixa que pode estar vazia

Um método que devolve `null` esconde a possibilidade: a assinatura diz `Usuario`, e o susto vem depois. `Optional<Usuario>` põe isso no tipo, como o `Usuario | undefined` do TypeScript em modo estrito.

```java
// Busca.java
import java.util.*;

public class Busca {
    record Usuario(String nome, String email) {}

    static final List<Usuario> USUARIOS = List.of(new Usuario("Ana", "ana@exemplo.com"));

    static Optional<Usuario> buscar(String nome) {
        return USUARIOS.stream().filter(u -> u.nome().equals(nome)).findFirst();
    }

    public static void main(String[] args) {
        System.out.println(buscar("Ana").map(Usuario::email).orElse("sem e-mail"));
        System.out.println(buscar("Bia").map(Usuario::email).orElse("sem e-mail"));
        buscar("Ana").ifPresent(u -> System.out.println("achei " + u.nome()));
        try {
            buscar("Bia").orElseThrow(() -> new NoSuchElementException("usuário Bia não existe"));
        } catch (NoSuchElementException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```text
ana@exemplo.com
sem e-mail
achei Ana
usuário Bia não existe
```

> [!warning] Erro comum
> Chamar `.get()` direto. Numa caixa vazia ele lança exceção, e o problema voltou com outro nome. Prefira `orElse`, `orElseThrow` ou `map`.

`Optional` foi feito pra **retorno de método**. Em campo e parâmetro ele só acrescenta uma camada, e uma lista vazia já diz "nada" sem ajuda.

## Resumo

- Verificada é o aviso da bula: tratar ou repassar, senão não compila.
- Não verificada é o acidente: indica código errado, e a saída é corrigir.
- Nunca engula a exceção; ao embrulhar, passe a causa.
- `try-with-resources` fecha na ordem inversa, com ou sem erro.
- `Optional` no retorno avisa que pode não haver resposta; evite `.get()`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/java-erros/`.

**Desafio (30 min).** Em `Config.java`, leia um arquivo com linhas `chave=valor` e ofereça `texto(chave)`, que devolve `Optional<String>`, e `inteiro(chave)`, que devolve `OptionalInt`. Linhas vazias e com `#` são ignoradas. Um valor que deveria ser inteiro e não é lança `IllegalArgumentException` citando a chave.

> [!todo] Pronto quando
> - chave ausente devolve um `Optional` vazio, nunca `null`;
> - `porta=abc` gera a mensagem `porta: "abc" não é um inteiro`;
> - a causa original aparece no rastro do erro.

> [!tip]- Dica
> `linha.split("=", 2)` corta só no primeiro `=`, e o valor pode conter outros.

> [!success]- Solução
> ```java
> // Config.java
> import java.io.IOException;
> import java.nio.file.*;
> import java.util.*;
>
> public class Config {
>     private final Map<String, String> valores = new HashMap<>();
>
>     Config(Path caminho) throws IOException {
>         for (String linha : Files.readAllLines(caminho)) {
>             if (linha.isBlank() || linha.startsWith("#")) continue;
>             String[] partes = linha.split("=", 2);
>             if (partes.length == 2) valores.put(partes[0].trim(), partes[1].trim());
>         }
>     }
>
>     Optional<String> texto(String chave) {
>         return Optional.ofNullable(valores.get(chave));
>     }
>
>     OptionalInt inteiro(String chave) {
>         String valor = valores.get(chave);
>         if (valor == null) return OptionalInt.empty();
>         try {
>             return OptionalInt.of(Integer.parseInt(valor));
>         } catch (NumberFormatException e) {
>             throw new IllegalArgumentException(chave + ": \"" + valor + "\" não é um inteiro", e);
>         }
>     }
>
>     public static void main(String[] args) throws IOException {
>         Path arquivo = Files.createTempFile("config", ".txt");
>         Files.writeString(arquivo, "# servidor\nhost=localhost\nporta=abc\nlimite=10\n");
>         var config = new Config(arquivo);
>         System.out.println(config.texto("host").orElse("?") + " " + config.texto("nada").isPresent());
>         System.out.println(config.inteiro("limite").orElse(0));
>         try {
>             config.inteiro("porta");
>         } catch (IllegalArgumentException e) {
>             System.out.println(e.getMessage() + " (" + e.getCause().getClass().getSimpleName() + ")");
>         }
>         Files.delete(arquivo);
>     }
> }
> ```
> ```text
> localhost false
> 10
> porta: "abc" não é um inteiro (NumberFormatException)
> ```
> O `IOException` aparece na assinatura do construtor porque um arquivo ilegível é problema de quem escolheu o caminho. Já o valor inválido é não verificado: a config está errada e o programa não deve seguir.

## Me teste

> [!question]- O compilador obriga a tratar quais exceções?
> As verificadas, que herdam de `Exception` sem passar por `RuntimeException`, como `IOException`. Ou se trata com `catch`, ou se declara com `throws`.

> [!question]- O que o `try-with-resources` garante que um `close()` no fim do bloco não garante?
> Que o recurso é fechado mesmo se uma exceção interromper o bloco antes de chegar no fim.

> [!question]- Quando devolver `Optional` e quando lançar exceção?
> `Optional` quando não achar é uma resposta normal, como uma busca. Exceção quando a falta significa que algo está errado.

> [!question]+ Qual uso de `Optional` é o recomendado?
> - a) campo de uma classe
> - b) retorno de um método de busca
> - c) parâmetro opcional
> - d) embrulhar toda lista
>
> > [!check]- Resposta
> > **b)** Ele foi criado pra avisar, no retorno, que pode não haver valor. Na d), a lista vazia já representa a ausência.

## Consulta rápida

- [Exceções, em dev.java](https://dev.java/learn/exceptions/): o guia oficial, com a hierarquia completa.

## Conexões

**Antes:** [[Records, Enums e Sealed no Java]], [[Exceções e try-catch]] · **Depois:** [[Maven e JUnit]] · **Relacionados:** [[Tratamento de Erros na API]], [[Ler Mensagens de Erro]]
