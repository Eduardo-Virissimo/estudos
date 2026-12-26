---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Exceções e Optional no Java]]"
  - "[[Testes Automatizados]]"
proximo: "[[Primeira API com Spring Boot]]"
relacionados:
  - "[[Gerenciador de Pacotes]]"
  - "[[CI e CD com GitHub Actions]]"
projeto:
tags:
  - linguagens/java
nivel: escrito
revisado:
---

# Maven e JUnit

> [!abstract] Por que isso importa
> Ninguém entrega um `.java` solto. Projeto de trabalho tem dependências, testes e um pacote pra publicar, e o Maven cuida dos três. Abrir um repositório Java e reconhecer o `pom.xml`, a árvore de pastas e o `mvn test` é o que permite contribuir no primeiro dia.

**Ao final, você consegue:**
- montar a estrutura de um projeto Maven e ler um `pom.xml`;
- escrever testes com JUnit, inclusive com vários casos;
- explicar o que cada fase do Maven executa.

## Uma planta padrão

O Maven é a **planta padrão de um condomínio**: toda casa tem a cozinha no mesmo lugar, então qualquer eletricista se orienta. Como as pastas são sempre as mesmas, quase nada precisa ser configurado.

```text
calculadora/
├── pom.xml                          o package.json daqui
└── src/
    ├── main/java/estudo/Preco.java       código
    └── test/java/estudo/PrecoTest.java   testes
```

A pasta `estudo` é o **pacote**, e o nome dela aparece na primeira linha de cada arquivo. O resultado do build vai pra `target/`, que fica fora do Git.

```xml
<!-- pom.xml -->
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <groupId>estudo</groupId>
  <artifactId>calculadora</artifactId>
  <version>1.0.0</version>

  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.11.4</version>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.5.2</version>
      </plugin>
    </plugins>
  </build>
</project>
```

`groupId`, `artifactId` e `version` identificam um pacote no mundo todo, inclusive o seu. O `scope` `test` faz o papel do `devDependencies`. E o Surefire é o plugin que roda os testes.

> [!warning] Erro comum
> Deixar o Surefire sem versão num Maven antigo. As versões velhas do plugin não conhecem o JUnit 5, e o build passa dizendo que rodou **zero** testes. Confira sempre a linha `Tests run`.

## As fases são uma escada

Pedir uma fase executa todas as anteriores. `mvn package` compila, testa e só então empacota.

| Comando | Faz | Parecido com |
|---|---|---|
| `mvn compile` | compila o código | `tsc` |
| `mvn test` | compila e roda os testes | `npm test` |
| `mvn package` | tudo isso e gera o `.jar` em `target/` | `npm run build` |
| `mvn clean` | apaga o `target/` | `rm -rf dist` |

Na primeira vez, o Maven baixa as dependências pra `~/.m2`, uma pasta compartilhada entre projetos. Muitos repositórios trazem um script `mvnw`, que baixa a versão certa do próprio Maven: havendo um, prefira `./mvnw test`.

## Testes com JUnit

```java
// src/main/java/estudo/Preco.java
package estudo;

public final class Preco {
    private Preco() {}

    public static long comDesconto(long centavos, int percentual) {
        if (percentual < 0 || percentual > 100) {
            throw new IllegalArgumentException("percentual fora de 0 a 100: " + percentual);
        }
        return centavos * (100 - percentual) / 100;
    }
}
```

```java
// src/test/java/estudo/PrecoTest.java
package estudo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class PrecoTest {
    @Test
    @DisplayName("tira o percentual do preço")
    void aplicaDesconto() {
        assertEquals(850, Preco.comDesconto(1000, 15));
    }

    @ParameterizedTest
    @CsvSource({"1000, 0, 1000", "1000, 100, 0", "999, 50, 499", "0, 30, 0"})
    void casosDeBorda(long centavos, int percentual, long esperado) {
        assertEquals(esperado, Preco.comDesconto(centavos, percentual));
    }

    @ParameterizedTest
    @ValueSource(ints = {-1, 101})
    void recusaPercentualInvalido(int percentual) {
        var erro = assertThrows(IllegalArgumentException.class, () -> Preco.comDesconto(1000, percentual));
        assertEquals("percentual fora de 0 a 100: " + percentual, erro.getMessage());
    }
}
```

O `mvn test` termina com `Tests run: 7, Failures: 0, Errors: 0, Skipped: 0`. Cada linha do `@CsvSource` conta como um teste, como o `it.each` do Vitest.

Pra preparar algo antes de cada teste existe o `@BeforeEach`, e o JUnit cria um **objeto novo da classe por teste**, então um campo alterado num teste não vaza pro outro.

> [!warning] Erro comum
> Inverter a ordem do `assertEquals`. O primeiro argumento é o esperado. Trocado, o teste continua passando, mas a mensagem de falha mente sobre qual era o valor certo.

## Resumo

- O Maven é a planta padrão: `src/main/java`, `src/test/java` e `pom.xml` em todo projeto.
- `groupId`, `artifactId` e `version` identificam um pacote; `scope` `test` é só pros testes.
- As fases são uma escada: `package` compila e testa antes.
- `@Test` marca um teste, `@ParameterizedTest` roda uma tabela de casos.
- Confira a linha `Tests run`: zero testes também passa.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/java-maven`, fora do repositório de estudos (baixa dependências).

**Desafio (40 min).** Monte um projeto Maven com uma classe `Senha` e o método `problemas(String senha)`, que devolve a lista do que falta: pelo menos 8 caracteres, um número e uma letra maiúscula. Escreva os testes antes. Sem Maven instalado, o [guia oficial](https://maven.apache.org/install.html) mostra como instalar.

> [!todo] Pronto quando
> - senha boa devolve lista vazia;
> - `"abc"` devolve os três problemas;
> - `mvn test` mostra pelo menos 5 testes e nenhuma falha.

> [!tip]- Dica
> `senha.chars().anyMatch(Character::isDigit)` responde se há algum número.

> [!success]- Solução
> ```java
> package estudo;
>
> import java.util.ArrayList;
> import java.util.List;
>
> public final class Senha {
>     private Senha() {}
>
>     public static List<String> problemas(String senha) {
>         var faltas = new ArrayList<String>();
>         if (senha.length() < 8) faltas.add("menos de 8 caracteres");
>         if (senha.chars().noneMatch(Character::isDigit)) faltas.add("sem número");
>         if (senha.chars().noneMatch(Character::isUpperCase)) faltas.add("sem maiúscula");
>         return List.copyOf(faltas);
>     }
> }
> ```
> Devolver a lista de problemas é melhor que um `boolean`: a tela mostra tudo de uma vez e o teste confere o motivo, não só a recusa.

## Me teste

> [!question]- O que roda quando se pede `mvn package`?
> Todas as fases até ela: compila o código, compila e roda os testes e, se passarem, gera o `.jar` em `target/`.

> [!question]- Qual o papel do `scope` `test` numa dependência?
> Ela só fica disponível pra compilar e rodar os testes, e não vai com o programa. Equivale ao `devDependencies`.

> [!question]- O build passou, mas a saída diz `Tests run: 0`. O que pode ser?
> O Surefire é antigo e não reconhece o JUnit 5, ou os arquivos não seguem o nome e a pasta esperados, como `PrecoTest` em `src/test/java`.

> [!question]+ Em `assertEquals(a, b)`, o que é o `a`?
> - a) o valor esperado
> - b) o valor obtido
> - c) a mensagem de erro
> - d) a tolerância
>
> > [!check]- Resposta
> > **a)** O esperado vem primeiro. O `expect(obtido).toBe(esperado)` do Vitest segue a ordem contrária, e por isso a b) é o engano mais comum.

## Consulta rápida

- [Guia do usuário do JUnit](https://docs.junit.org/current/user-guide/): todas as anotações, com exemplos.
- [Ciclo de vida do Maven](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html): a lista completa das fases.

## Conexões

**Antes:** [[Exceções e Optional no Java]], [[Testes Automatizados]] · **Depois:** [[Primeira API com Spring Boot]] · **Relacionados:** [[Gerenciador de Pacotes]], [[CI e CD com GitHub Actions]]
