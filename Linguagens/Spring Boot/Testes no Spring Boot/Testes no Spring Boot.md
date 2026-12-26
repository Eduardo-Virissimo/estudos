---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Spring Data JPA]]"
  - "[[Testes de Integração]]"
proximo:
relacionados:
  - "[[Mocks e Stubs]]"
  - "[[Testes no Laravel]]"
projeto:
  - "[[Monitor de Sites]]"
tags:
  - linguagens/spring-boot
nivel: escrito
revisado:
---

# Testes no Spring Boot

> [!abstract] Por que isso importa
> Subir a aplicação inteira pra testar uma validação leva segundos, e uma suíte assim ninguém roda. O Spring permite subir só a fatia que interessa. Saber qual fatia usar é a diferença entre testes que ajudam e testes que todo mundo pula.

**Ao final, você consegue:**
- escolher entre teste puro, `@WebMvcTest`, `@DataJpaTest` e `@SpringBootTest`;
- testar status, cabeçalho e JSON de uma rota;
- testar o banco sem o cache do Hibernate esconder um erro.

## Qual fatia do bolo

Pra saber se a cobertura está doce, ninguém come o bolo inteiro. Cada anotação corta uma **fatia** da aplicação.

| Teste | Sobe | Serve pra |
|---|---|---|
| JUnit puro | nada do Spring | regra e cálculo |
| `@WebMvcTest` | rotas, validação e erros, sem servidor | status e JSON |
| `@DataJpaTest` | entidades, repositórios e um banco | consultas e mapeamento |
| `@SpringBootTest` | tudo | um ou dois caminhos completos |

Comece sempre pela linha de cima que dá conta. Regra que não depende do Spring se testa com `new`.

## Testar a rota

O `@WebMvcTest` sobe só o controller citado. O serviço não existe nessa fatia, então o `@MockitoBean` põe um falso no lugar.

```java
package estudo.tarefas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(TarefaController.class)
class TarefaControllerTest {
    @Autowired
    MockMvcTester mvc;

    @MockitoBean
    TarefaService tarefas;

    @Test
    void criaEDizOndeFicou() {
        when(tarefas.criar("Estudar")).thenReturn(new TarefaDto(7, "Estudar", false));

        assertThat(mvc.post().uri("/api/tarefas").contentType(MediaType.APPLICATION_JSON).content("{\"titulo\":\"Estudar\"}"))
            .hasStatus(HttpStatus.CREATED)
            .hasHeader("Location", "/api/tarefas/7")
            .bodyJson().extractingPath("$.titulo").isEqualTo("Estudar");
    }

    @Test
    void tituloEmBrancoNemChegaNoServico() {
        assertThat(mvc.post().uri("/api/tarefas").contentType(MediaType.APPLICATION_JSON).content("{\"titulo\":\"  \"}"))
            .hasStatus(HttpStatus.BAD_REQUEST)
            .bodyJson().extractingPath("$.campos.titulo").isEqualTo("informe o título");
        verify(tarefas, never()).criar(any());
    }

    @Test
    void concluirOQueNaoExisteDa404() {
        when(tarefas.concluir(99)).thenThrow(new TarefaNaoEncontrada(99));
        assertThat(mvc.post().uri("/api/tarefas/99/concluir")).hasStatus(HttpStatus.NOT_FOUND);
    }
}
```

Repare no que está sendo testado: a rota, a conversão do JSON, a validação e o tratador de erros. A regra de negócio fica de fora, porque o serviço é falso.

> [!warning] Erro comum
> Pôr `@MockitoBean` em tudo dentro de um `@SpringBootTest`. O teste sobe a aplicação inteira pra depois não usar nada dela, e só confere que o falso devolve o que mandaram devolver.

## Testar o banco

```java
package estudo.tarefas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import(TarefaService.class)
class TarefaServiceTest {
    @Autowired
    TarefaService tarefas;

    @Autowired
    TestEntityManager banco;

    @Test
    void concluirFicaGravado() {
        long id = tarefas.criar("Estudar").id();
        tarefas.criar("Revisar");

        tarefas.concluir(id);
        banco.flush(); // manda pro banco agora
        banco.clear(); // esquece os objetos: a próxima leitura vem do banco

        assertThat(tarefas.listar(true)).extracting(TarefaDto::titulo).containsExactly("Estudar");
        assertThat(tarefas.listar(null)).hasSize(2);
    }

    @Test
    void concluirOQueNaoExiste() {
        assertThatThrownBy(() -> tarefas.concluir(99)).isInstanceOf(TarefaNaoEncontrada.class).hasMessageContaining("99");
    }
}
```

Cada teste roda numa transação que é **desfeita no fim**, então um não vê os dados do outro. O H2 em memória entra sozinho no lugar do banco configurado.

O `flush` seguido de `clear` é o detalhe importante. Sem eles, a leitura pode devolver o mesmo objeto que já estava na memória, e o teste passaria mesmo com o mapeamento errado.

> [!info]- Aprofundamento: testar no banco de verdade
> O H2 aceita coisas que o PostgreSQL recusa, e o contrário. Quando a consulta usa recurso próprio do banco, a biblioteca Testcontainers sobe um PostgreSQL no Docker só durante os testes.

## Resumo

- Corte a menor fatia que responde à pergunta; o bolo inteiro é o último recurso.
- `@WebMvcTest` com `@MockitoBean` testa rota, validação e erros.
- `@DataJpaTest` testa consultas e desfaz tudo no fim de cada teste.
- `flush` e `clear` obrigam a leitura a vir do banco.

## Pratique

**Onde fazer:** no mesmo laboratório da API, em `~/lab/spring-tarefas`.

**Desafio (40 min).** Escreva os dois testes que faltam: um na fatia web, provando que um título com 121 letras dá 400 com a mensagem certa; outro na do banco, provando que a listagem com `feita=false` não traz as concluídas.

> [!todo] Pronto quando
> - `./mvnw test` passa com 7 testes;
> - trocar `max = 120` por `max = 200` no controller faz só o primeiro falhar.

> [!tip]- Dica
> `"a".repeat(121)` monta o título. O texto do JSON pode ser montado com `"{\"titulo\":\"%s\"}".formatted(titulo)`.

> [!success]- Solução
> ```java
> // em TarefaControllerTest
> @Test
> void tituloCompridoDemais() {
>     var corpo = "{\"titulo\":\"%s\"}".formatted("a".repeat(121));
>     assertThat(mvc.post().uri("/api/tarefas").contentType(MediaType.APPLICATION_JSON).content(corpo))
>         .hasStatus(HttpStatus.BAD_REQUEST)
>         .bodyJson().extractingPath("$.campos.titulo").isEqualTo("no máximo 120 letras");
> }
>
> // em TarefaServiceTest
> @Test
> void listaSoAsPendentes() {
>     tarefas.concluir(tarefas.criar("Estudar").id());
>     tarefas.criar("Revisar");
>     assertThat(tarefas.listar(false)).extracting(TarefaDto::titulo).containsExactly("Revisar");
> }
> ```
> Quebrar o código de propósito e ver o teste falhar é a única prova de que ele testa alguma coisa.

## Me teste

> [!question]- O que o `@WebMvcTest` não sobe?
> Serviços, repositórios e banco. Só entram o controller, a validação, a conversão de JSON e os tratadores de erro. O resto é fornecido como falso.

> [!question]- Por que chamar `flush()` e `clear()` antes de conferir?
> Pra forçar a gravação e esvaziar a memória do Hibernate. A leitura seguinte vem mesmo do banco e revela mapeamento errado.

> [!question]- Por que os testes de `@DataJpaTest` não atrapalham uns aos outros?
> Cada um roda numa transação que é desfeita no fim.

> [!question]+ Como testar uma função que calcula desconto, sem banco nem HTTP?
> - a) JUnit puro, criando o objeto com `new`
> - b) `@SpringBootTest`
> - c) `@WebMvcTest` com serviço falso
> - d) `@DataJpaTest`
>
> > [!check]- Resposta
> > **a)** Ela não depende do Spring, então roda em milissegundos sem ele. A b) funciona, mas sobe a aplicação inteira à toa.

## Consulta rápida

- [Testes no Spring Boot](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html): todas as fatias disponíveis.

## Conexões

**Antes:** [[Spring Data JPA]], [[Testes de Integração]] · **Relacionados:** [[Mocks e Stubs]], [[Testes no Laravel]] · **Projeto:** [[Monitor de Sites]]
