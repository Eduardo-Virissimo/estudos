---
tipo: etapa
importancia: alta
tempo: 1h30
revisao: 15 min
pre-requisitos:
  - "[[Monitor 2 - Histórico e Alertas]]"
  - "[[Docker Compose]]"
proximo:
relacionados:
  - "[[XSS e Sanitização]]"
  - "[[PostgreSQL]]"
  - "[[Deploy]]"
projeto:
  - "[[Monitor de Sites]]"
tags:
  - oficina/monitor
nivel: escrito
revisado:
---

# Monitor 3 - Página de Status e Deploy

> [!abstract] Por que isso importa
> O dado já existe; falta mostrar. A página é simples de propósito, porque o valor aqui é outro: subir o serviço e o banco com um comando, em qualquer máquina, e continuar com o histórico depois de atualizar.

**Ao final, você consegue:**
- gerar uma página no servidor com Thymeleaf, sem abrir brecha de XSS;
- subir aplicação e PostgreSQL juntos com o Compose;
- construir a imagem em dois estágios.

## A página e o JSON

**`StatusController.java`**

```java
package estudo.monitor;

import java.util.List;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class StatusController {
    private final MonitorConfig config;
    private final Historico historico;

    public StatusController(MonitorConfig config, Historico historico) {
        this.config = config;
        this.historico = historico;
    }

    @GetMapping("/")
    public String pagina(Model model) {
        model.addAttribute("sites", historico.resumir(config.sites()));
        return "status"; // templates/status.html
    }

    @GetMapping("/api/status")
    @ResponseBody
    public List<Situacao> api() {
        return historico.resumir(config.sites());
    }
}
```

Com `@Controller`, o texto devolvido é o **nome de um template**. O `@ResponseBody` muda isso num método só, e o retorno vira JSON.

**`src/main/resources/templates/status.html`**

```html
<!doctype html>
<html lang="pt-BR" xmlns:th="http://www.thymeleaf.org">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Status dos sites</title>
  <style>
    body { max-width: 44rem; margin: 3rem auto; padding: 0 1rem; font: 1rem/1.5 system-ui; }
    ul { padding: 0; list-style: none; }
    li { margin: 1.5rem 0; }
    .barras { display: flex; gap: 2px; height: 2rem; margin-top: .4rem; }
    .barras span { flex: 0 1 12px; border-radius: 2px; background: #2f8f57; }
    .barras .fora { background: #c0392b; }
  </style>
</head>
<body>
  <h1>Status dos sites</h1>
  <p th:if="${sites.isEmpty()}">Nenhuma checagem ainda. Atualize daqui a pouco.</p>
  <ul>
    <li th:each="site : ${sites}">
      <strong th:text="${site.url}">https://exemplo.com</strong><br>
      <span th:text="${site.noAr} ? 'No ar' : 'Fora do ar: ' + ${site.erro}">No ar</span>,
      <span th:text="${site.disponivel}">100,0%</span> das últimas <span th:text="${site.ultimas.size()}">48</span> checagens
      <div class="barras">
        <span th:each="c : ${site.ultimas}" th:classappend="${c.noAr} ? '' : 'fora'" th:title="|${c.quando}: ${c.ms} ms|"></span>
      </div>
    </li>
  </ul>
</body>
</html>
```

O `th:text` **escapa** o conteúdo: um `<b>` dentro de uma URL aparece como texto. A versão que não escapa se chama `th:utext`, e uma mensagem de erro vinda de fora é o tipo de coisa que nunca deveria passar por ela.

**`src/test/java/estudo/monitor/StatusControllerTest.java`**

```java
package estudo.monitor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(StatusController.class)
class StatusControllerTest {
    @Autowired
    MockMvcTester mvc;

    @MockitoBean
    Historico historico;

    @Test
    void paginaMostraOErroSemInterpretarHtml() {
        var checagem = new Checagem(new Resposta("https://a.test/?q=<b>", Instant.now(), 503, 40, "HTTP 503"));
        when(historico.resumir(any())).thenReturn(List.of(new Situacao("https://a.test/?q=<b>", false, "HTTP 503", "0,0%", List.of(checagem))));

        var pagina = assertThat(mvc.get().uri("/")).hasStatusOk().bodyText();
        pagina.contains("Fora do ar: HTTP 503", "&lt;b&gt;", "class=\"fora\"").doesNotContain("<b>");
    }

    @Test
    void semChecagemMostraAviso() {
        when(historico.resumir(any())).thenReturn(List.of());
        assertThat(mvc.get().uri("/")).hasStatusOk().bodyText().contains("Nenhuma checagem ainda");
    }

    @Test
    void apiDevolveJson() {
        when(historico.resumir(any())).thenReturn(List.of(new Situacao("https://a.test/", true, null, "100,0%", List.of())));
        assertThat(mvc.get().uri("/api/status")).hasStatusOk().bodyJson().extractingPath("$[0].disponivel").isEqualTo("100,0%");
    }
}
```

## A imagem

**`Dockerfile`**

```dockerfile
FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /app
# As dependências ficam numa camada própria: só baixam de novo quando o pom muda.
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/monitor-*.jar app.jar
USER 1000
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
```

São **dois estágios**. O primeiro tem Maven e JDK, que só servem pra compilar. O segundo começa limpo, com a JRE, e recebe apenas o `.jar`. O que vai pro servidor não leva o código nem as ferramentas de build.

## Os dois juntos

**`compose.yaml`**

```yaml
services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      BANCO_URL: jdbc:postgresql://banco:5432/monitor
      BANCO_USUARIO: monitor
      BANCO_SENHA: ${BANCO_SENHA:?defina BANCO_SENHA no arquivo .env}
      WEBHOOK_URL: ${WEBHOOK_URL:-}
    depends_on:
      banco:
        condition: service_healthy
    restart: unless-stopped

  banco:
    image: postgres:17
    environment:
      POSTGRES_USER: monitor
      POSTGRES_DB: monitor
      POSTGRES_PASSWORD: ${BANCO_SENHA:?defina BANCO_SENHA no arquivo .env}
    volumes: ["dados:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "monitor"]
      interval: 3s
      retries: 20

volumes:
  dados:
```

- **O endereço do banco é `banco`**, o nome do serviço. Entre contêineres do mesmo Compose, o nome funciona como domínio.
- **`service_healthy`** espera o PostgreSQL aceitar conexões. Só `depends_on` esperaria o contêiner ligar, e a aplicação tentaria cedo demais.
- **`:?`** impede subir sem a senha. Ela fica num arquivo `.env`, fora do Git:

```text
BANCO_SENHA=escolha-uma-senha
WEBHOOK_URL=
```

O código não mudou pra trocar o H2 pelo PostgreSQL: só a configuração. No `.dockerignore`, ponha `target`, `dados`, `.env` e `.git`.

## Confira

- `./mvnw test` mostra 10 testes passando.
- `docker compose up --build` sobe os dois, e [localhost:8080](http://localhost:8080) mostra a página depois da primeira rodada.
- `docker compose down` e `docker compose up` de novo: o histórico continua. Com `down -v`, o volume é apagado junto.
- `localhost:8080/actuator/health` responde `UP`. É o endereço que uma hospedagem usa pra saber se o serviço está vivo.

Num servidor próprio com Docker, bastam o repositório, o `.env` e o mesmo comando. Marque `v1.0.0`, e daqui pra frente começam os *Extras* do [[Monitor de Sites]].

## Me teste

> [!question]- O que `condition: service_healthy` resolve?
> Um contêiner ligado não significa um banco pronto. A condição faz a aplicação esperar o `pg_isready` responder.

> [!question]- Por que construir a imagem em dois estágios?
> O Maven e o JDK só servem pra compilar. Deixá-los de fora diminui a imagem e o que um invasor encontraria nela.

> [!question]- Qual a diferença entre `th:text` e `th:utext`?
> O `th:text` escapa o HTML, e o conteúdo aparece como texto. O `th:utext` insere como está, e abre brecha pra XSS se o conteúdo vier de fora.

> [!question]+ Dentro do Compose, por que a aplicação não usa `localhost` pra achar o banco?
> - a) o PostgreSQL proíbe
> - b) o `localhost` é o próprio contêiner da aplicação
> - c) a porta está fechada
> - d) falta a senha
>
> > [!check]- Resposta
> > **b)** Cada contêiner tem a própria rede, e o banco está em outro. A c) confunde: publicar portas só importa pra acessos de fora do Compose.

## Conexões

**Antes:** [[Monitor 2 - Histórico e Alertas]], [[Docker Compose]] · **Relacionados:** [[XSS e Sanitização]], [[PostgreSQL]], [[Deploy]] · **Projeto:** [[Monitor de Sites]]
