---
tipo: etapa
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Primeira API com Spring Boot]]"
  - "[[Exceções e Optional no Java]]"
proximo: "[[Monitor 2 - Histórico e Alertas]]"
relacionados:
  - "[[HTTP]]"
  - "[[Concorrência e Paralelismo]]"
projeto:
  - "[[Monitor de Sites]]"
tags:
  - oficina/monitor
nivel: escrito
revisado:
---

# Monitor 1 - Checar um Site

> [!abstract] Por que isso importa
> Fazer um pedido HTTP é uma linha. O trabalho está nas quatro maneiras de dar errado: o site responde com erro, demora demais, recusa a conexão ou a corta no meio. Um monitor que lança exceção nesses casos falha justo quando é necessário.

**Ao final, você consegue:**
- fazer pedidos com o `HttpClient` do Java, com limite de tempo;
- transformar cada falha num resultado;
- rodar várias checagens ao mesmo tempo com threads virtuais.

## O projeto

Em [start.spring.io](https://start.spring.io): Maven, Java 21, grupo `estudo`, artefato `monitor`, e as dependências *Spring Web*, *Thymeleaf*, *Spring Data JPA*, *H2*, *PostgreSQL* e *Actuator*. As de banco e tela só entram em ação nas próximas etapas. Apague o `MonitorApplicationTests` que vem pronto: ele sobe o serviço inteiro, e com o agendamento da etapa 2 passaria a depender da internet.

**`src/main/resources/application.properties`**

```properties
monitor.sites=https://example.com,https://www.java.com
monitor.limite=10s
monitor.webhook=
```

**`MonitorConfig.java`**, em `src/main/java/estudo/monitor/`, como todas as classes daqui em diante:

```java
package estudo.monitor;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** O que começa com "monitor." no application.properties, já convertido pros tipos certos. */
@ConfigurationProperties("monitor")
public record MonitorConfig(List<String> sites, Duration limite, String webhook) {}
```

O Spring converte o texto pros tipos do record: a lista é separada nas vírgulas, e `10s` vira um `Duration`. Pra ligar, ponha `@EnableConfigurationProperties(MonitorConfig.class)` na classe `MonitorApplication`, junto do `@SpringBootApplication`.

## Falha é resposta

**`Resposta.java`**

```java
package estudo.monitor;

import java.time.Instant;

/** status nulo: o site nem chegou a responder. */
public record Resposta(String url, Instant quando, Integer status, long ms, String erro) {
    public boolean noAr() {
        return status != null && status < 400;
    }
}
```

**`Checador.java`**

```java
package estudo.monitor;

import java.io.IOException;
import java.net.ConnectException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse.BodyHandlers;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.springframework.stereotype.Component;

@Component
public class Checador {
    private final HttpClient cliente = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    private final Duration limite;

    public Checador(MonitorConfig config) {
        this.limite = config.limite();
    }

    /** Pede a página uma vez. Site fora do ar é um resultado, não uma exceção. */
    public Resposta checar(String url) {
        var pedido = HttpRequest.newBuilder(URI.create(url)).timeout(limite).header("User-Agent", "monitor-de-sites/1.0").build();
        var quando = Instant.now();
        long inicio = System.nanoTime();
        Integer status = null;
        String erro = null;
        try {
            status = cliente.send(pedido, BodyHandlers.discarding()).statusCode();
            if (status >= 400) erro = "HTTP " + status;
        } catch (HttpTimeoutException e) {
            erro = "sem resposta em " + limite.toMillis() + " ms";
        } catch (ConnectException e) {
            erro = "não foi possível conectar";
        } catch (IOException e) { // certificado inválido, conexão cortada no meio
            erro = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // devolve o aviso pra quem mandou parar
            erro = "checagem interrompida";
        }
        long ms = Duration.ofNanos(System.nanoTime() - inicio).toMillis();
        return new Resposta(url, quando, status, ms, erro);
    }

    /** Em paralelo: dez sites lentos levam o tempo do mais lento, não a soma. */
    public List<Resposta> checarTodos(List<String> urls) {
        List<Future<Resposta>> futuros;
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            futuros = urls.stream().map(url -> executor.submit(() -> checar(url))).toList();
        } // o fechamento do executor espera todas terminarem
        return futuros.stream().map(Future::resultNow).toList();
    }
}
```

| O que houve | `status` | `erro` |
|---|---|---|
| respondeu 200 | 200 | vazio |
| respondeu 500 | 500 | `HTTP 500` |
| passou do limite | vazio | `sem resposta em 10000 ms` |
| porta fechada ou domínio inexistente | vazio | `não foi possível conectar` |

- **A ordem dos `catch` importa.** `HttpTimeoutException` e `ConnectException` são tipos de `IOException`, então vêm antes.
- **O tempo usa `nanoTime`**, que só anda pra frente. O relógio comum pode ser ajustado no meio e dar uma duração negativa.
- **O `InterruptedException` devolve o aviso** com `interrupt()`. Engolir a interrupção impede o programa de desligar direito.

## Todos ao mesmo tempo

Checar um site é quase só esperar. Com **threads virtuais**, novidade do Java 21, cada checagem ganha a sua, e esperar não ocupa uma thread do sistema. O `try` fecha o executor, e fechar significa esperar todas. Depois disso, `resultNow` pega cada resultado, na ordem da lista.

## Testar sem internet

O Java já traz um servidor HTTP simples, suficiente pra fingir um site bom, um quebrado e um travado.

**`src/test/java/estudo/monitor/ChecadorTest.java`**

```java
package estudo.monitor;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class ChecadorTest {
    static HttpServer servidor;
    static String site;
    final Checador checador = new Checador(new MonitorConfig(List.of(), Duration.ofMillis(800), ""));

    @BeforeAll
    static void subir() throws IOException {
        servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0); // 0: qualquer porta livre
        servidor.setExecutor(Executors.newCachedThreadPool());
        servidor.createContext("/", troca -> {
            String caminho = troca.getRequestURI().getPath();
            try {
                Thread.sleep(switch (caminho) { case "/lento" -> 400; case "/travado" -> 3000; default -> 0; });
            } catch (InterruptedException e) {
                return;
            }
            troca.sendResponseHeaders(caminho.equals("/quebrado") ? 500 : 200, -1);
            troca.close();
        });
        servidor.start();
        site = "http://127.0.0.1:" + servidor.getAddress().getPort();
    }

    @AfterAll
    static void derrubar() {
        servidor.stop(0);
    }

    @Test
    void siteNoAr() {
        var r = checador.checar(site);
        assertThat(r.noAr()).isTrue();
        assertThat(r.status()).isEqualTo(200);
        assertThat(r.erro()).isNull();
    }

    @Test
    void erro500ContaComoFora() {
        var r = checador.checar(site + "/quebrado");
        assertThat(r.noAr()).isFalse();
        assertThat(r.erro()).isEqualTo("HTTP 500");
    }

    @Test
    void quemNaoRespondeNoLimiteEstaFora() {
        var r = checador.checar(site + "/travado");
        assertThat(r.status()).isNull();
        assertThat(r.erro()).isEqualTo("sem resposta em 800 ms");
    }

    @Test
    void ninguemOuvindo() {
        assertThat(checador.checar("http://127.0.0.1:9").erro()).isEqualTo("não foi possível conectar");
    }

    @Test
    void checaEmParaleloENaOrdem() {
        var urls = List.of(site + "/lento", site + "/lento", site + "/lento", site + "/lento", site);
        long inicio = System.nanoTime();
        assertThat(checador.checarTodos(urls)).extracting(Resposta::url).isEqualTo(urls);
        assertThat(Duration.ofNanos(System.nanoTime() - inicio)).isLessThan(Duration.ofMillis(1200)); // em fila: 1600
    }
}
```

Nada de Spring aqui: o `Checador` recebe a configuração pelo construtor, então `new` resolve. O último teste prova o paralelismo pelo relógio.

## Confira

- `./mvnw test -Dtest=ChecadorTest` mostra 5 testes passando.
- Troque o `executor.submit` por uma chamada em sequência: só o último teste falha.
- Ponha o `catch (IOException e)` antes dos outros dois: o programa nem compila. Desfaça e faça o commit.

## Me teste

> [!question]- Por que `checar` não lança exceção quando o site está fora?
> Porque site fora do ar é um dos resultados que o monitor existe pra registrar. Exceção interromperia a checagem dos outros e perderia o dado.

> [!question]- O que o `try` em volta do executor garante?
> Que todas as checagens terminaram antes de seguir. O fechamento do executor espera as tarefas em andamento.

> [!question]- Por que medir com `System.nanoTime()`?
> Ele só avança. O relógio do sistema pode ser corrigido durante a medição e produzir um tempo errado ou negativo.

> [!question]+ Por que threads virtuais combinam com este caso?
> - a) calculam mais rápido
> - b) quase todo o tempo é de espera
> - c) dispensam o limite de tempo
> - d) evitam erro de rede
>
> > [!check]- Resposta
> > **b)** Uma thread virtual parada esperando a rede não segura uma thread do sistema. A a) é engano comum: pra cálculo pesado, elas não ajudam.

## Conexões

**Antes:** [[Primeira API com Spring Boot]], [[Exceções e Optional no Java]] · **Depois:** [[Monitor 2 - Histórico e Alertas]] · **Relacionados:** [[HTTP]], [[Concorrência e Paralelismo]] · **Projeto:** [[Monitor de Sites]]
