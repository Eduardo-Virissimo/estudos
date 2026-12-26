---
tipo: nota
importancia: alta
tempo: 1h30
revisao: 20 min
pre-requisitos:
  - "[[Maven e JUnit]]"
  - "[[REST]]"
proximo: "[[Spring Data JPA]]"
relacionados:
  - "[[Dependency Injection]]"
  - "[[Status Codes]]"
  - "[[Servidor HTTP com Node.js]]"
projeto:
  - "[[Monitor de Sites]]"
tags:
  - linguagens/spring-boot
nivel: escrito
revisado:
---

# Primeira API com Spring Boot

> [!abstract] Por que isso importa
> Quando uma vaga diz "Java", quase sempre quer dizer Spring Boot. O framework faz muita coisa escondida, e isso assusta quem vem do Express, onde tudo está escrito no arquivo. Esta nota monta uma API pequena e mostra o que o Spring faz por conta própria e como mandar nele.

**Ao final, você consegue:**
- criar um projeto Spring Boot e explicar o que cada anotação liga;
- receber, validar e devolver JSON com o status certo;
- responder erros num formato único, sem `try` espalhado.

## Quem cria os objetos

No Express, o seu código cria tudo e liga as peças. O Spring funciona como uma **cozinha de restaurante**: você descreve cada posto (chapa, bebidas, caixa), e a gerência contrata, posiciona e entrega a cada um o que ele precisa. Essa gerência é o *contêiner* do Spring, e cada objeto que ele cuida é um *bean*.

| Anotação | O que diz ao Spring |
|---|---|
| `@SpringBootApplication` | comece aqui e procure anotações neste pacote e nos de dentro |
| `@RestController` | esta classe responde HTTP, e o retorno vira JSON |
| `@Service`, `@Component` | crie um objeto desta classe e entregue a quem pedir |
| `@RestControllerAdvice` | trate aqui os erros de todos os controllers |

Quem precisa de algo pede no **construtor**. É a [[Dependency Injection]], feita pelo framework.

## Criar o projeto

Em [start.spring.io](https://start.spring.io), escolha Maven, Java 21, grupo `estudo`, artefato `tarefas`, e as dependências *Spring Web* e *Validation*. O arquivo baixado já traz o `mvnw`, então não precisa instalar o Maven.

```java
package estudo.tarefas;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TarefasApplication {
    public static void main(String[] args) {
        SpringApplication.run(TarefasApplication.class, args);
    }
}
```

`./mvnw spring-boot:run` sobe o servidor na porta 8080. O Tomcat vem dentro do programa: não há servidor pra instalar à parte.

> [!warning] Erro comum
> Criar uma classe fora do pacote da classe principal. O Spring só procura dali pra dentro, então a rota responde 404 sem nenhum aviso.

## O controller e o serviço

O controller cuida de HTTP; o serviço, da regra. O JSON de saída é um record próprio:

```java
package estudo.tarefas;

/** O formato que sai no JSON. */
public record TarefaDto(long id, String titulo, boolean feita) {}
```

```java
package estudo.tarefas;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tarefas")
public class TarefaController {
    /** O que o cliente manda. O id e o "feita" não são escolha dele. */
    public record NovaTarefa(
        @NotBlank(message = "informe o título")
        @Size(max = 120, message = "no máximo 120 letras")
        String titulo) {}

    private final TarefaService tarefas;

    public TarefaController(TarefaService tarefas) { // o Spring entrega o objeto pronto
        this.tarefas = tarefas;
    }

    @GetMapping
    public List<TarefaDto> listar(@RequestParam(required = false) Boolean feita) {
        return tarefas.listar(feita);
    }

    @PostMapping
    public ResponseEntity<TarefaDto> criar(@Valid @RequestBody NovaTarefa nova) {
        var criada = tarefas.criar(nova.titulo());
        return ResponseEntity.created(URI.create("/api/tarefas/" + criada.id())).body(criada);
    }

    @PostMapping("/{id}/concluir")
    public TarefaDto concluir(@PathVariable long id) {
        return tarefas.concluir(id);
    }
}
```

- **O corpo do pedido vira um record.** Ele só tem o que o cliente pode mandar. Se alguém enviar `"feita": true` na criação, o campo é ignorado.
- **O `@Valid` confere as anotações** do record antes de o método rodar.
- **O `201` leva o cabeçalho `Location`**, com o endereço do que foi criado.

```java
package estudo.tarefas;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

@Service
public class TarefaService {
    // Vários pedidos chegam ao mesmo tempo: HashMap e long++ comuns perderiam dados.
    private final Map<Long, TarefaDto> tarefas = new ConcurrentSkipListMap<>();
    private final AtomicLong proximoId = new AtomicLong(1);

    public List<TarefaDto> listar(Boolean feita) {
        return tarefas.values().stream().filter(t -> feita == null || t.feita() == feita).toList();
    }

    public TarefaDto criar(String titulo) {
        var tarefa = new TarefaDto(proximoId.getAndIncrement(), titulo.trim(), false);
        tarefas.put(tarefa.id(), tarefa);
        return tarefa;
    }

    public TarefaDto concluir(long id) {
        var feita = tarefas.computeIfPresent(id, (chave, t) -> new TarefaDto(chave, t.titulo(), true));
        if (feita == null) throw new TarefaNaoEncontrada(id);
        return feita;
    }
}
```

> [!warning] Erro comum
> Guardar dado num `HashMap` comum dentro de um `@Service`. Existe **um** objeto do serviço pra todos os pedidos, atendidos em paralelo por várias threads. Duas criações ao mesmo tempo podem se perder. No Node isso não aparece porque há uma thread só.

## Erros num lugar só

```java
package estudo.tarefas;

public class TarefaNaoEncontrada extends RuntimeException {
    public TarefaNaoEncontrada(long id) {
        super("tarefa " + id + " não existe");
    }
}
```

```java
package estudo.tarefas;

import java.util.TreeMap;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE) // antes do tratador padrão do Spring
public class ErrosDaApi {
    @ExceptionHandler
    ProblemDetail naoEncontrada(TarefaNaoEncontrada e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail invalida(MethodArgumentNotValidException e) {
        var campos = new TreeMap<String, String>();
        e.getFieldErrors().forEach(erro -> campos.putIfAbsent(erro.getField(), erro.getDefaultMessage()));
        var problema = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Confira os campos enviados.");
        problema.setProperty("campos", campos);
        return problema;
    }
}
```

O `ProblemDetail` é um formato padronizado (RFC 9457), com `status`, `title` e `detail`. No `application.properties`, a linha `spring.mvc.problemdetails.enabled=true` faz os erros do próprio Spring, como JSON malformado, saírem no mesmo formato.

```bash
curl -X POST localhost:8080/api/tarefas -H "Content-Type: application/json" -d '{"titulo":""}'
```

```json
{"detail":"Confira os campos enviados.","status":400,"title":"Bad Request","campos":{"titulo":"informe o título"}}
```

## Resumo

- A gerência da cozinha: o Spring cria os objetos e entrega pelo construtor o que cada um pede.
- Ele só acha classes no pacote da classe principal e abaixo.
- Entrada e saída são records próprios; `@Valid` barra o que está errado.
- O serviço é um objeto só, compartilhado entre threads.
- `@RestControllerAdvice` concentra os erros, e `ProblemDetail` dá o formato.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/spring-tarefas`, fora do repositório de estudos (tem dependências próprias).

**Desafio (45 min).** Monte a API acima e acrescente `DELETE /api/tarefas/{id}`: 204 sem corpo quando apaga, 404 quando não existe.

> [!todo] Pronto quando
> - criar, listar, concluir e apagar funcionam pelo `curl`;
> - apagar duas vezes dá 204 e depois 404;
> - o 404 traz `detail` com o número da tarefa.

> [!tip]- Dica
> Um método `void` com `@ResponseStatus(HttpStatus.NO_CONTENT)` responde 204.

> [!success]- Solução
> ```java
> // no TarefaService
> public void apagar(long id) {
>     if (tarefas.remove(id) == null) throw new TarefaNaoEncontrada(id);
> }
>
> // no TarefaController
> @DeleteMapping("/{id}")
> @ResponseStatus(HttpStatus.NO_CONTENT)
> public void apagar(@PathVariable long id) {
>     tarefas.apagar(id);
> }
> ```
> O `remove` devolve o que tirou, então conferir e apagar são uma operação só. Com `containsKey` antes, outro pedido poderia apagar no meio do caminho.

## Me teste

> [!question]- Quem cria o `TarefaService` que o controller usa?
> O contêiner do Spring. Ele acha a classe pelo `@Service`, cria um objeto e o passa pro construtor do controller.

> [!question]- Por que usar um record só pra entrada, em vez de reaproveitar o `TarefaDto`?
> Pra que o cliente só consiga mandar o que é escolha dele. Com o DTO de saída, ele poderia tentar definir `id` e `feita`.

> [!question]- Por que um campo comum num `@Service` é um risco?
> O mesmo objeto atende todos os pedidos, em threads diferentes. Estado que muda precisa ser seguro pra concorrência ou ficar no banco.

> [!question]+ Uma rota nova responde 404, e a classe tem `@RestController`. Qual a causa mais provável?
> - a) falta `static` no método
> - b) a porta está errada
> - c) a classe está fora do pacote da aplicação
> - d) falta um `try`
>
> > [!check]- Resposta
> > **c)** O Spring só procura anotações a partir do pacote da classe principal. Na b), nem haveria resposta: a conexão seria recusada.

## Consulta rápida

- [Guia oficial: um serviço REST](https://spring.io/guides/gs/rest-service): o menor exemplo possível.

## Conexões

**Antes:** [[Maven e JUnit]], [[REST]] · **Depois:** [[Spring Data JPA]] · **Relacionados:** [[Dependency Injection]], [[Status Codes]], [[Servidor HTTP com Node.js]] · **Projeto:** [[Monitor de Sites]]
