---
tipo: etapa
importancia: alta
tempo: 1h30
revisao: 20 min
pre-requisitos:
  - "[[Monitor 1 - Checar um Site]]"
  - "[[Spring Data JPA]]"
proximo: "[[Monitor 3 - Página de Status e Deploy]]"
relacionados:
  - "[[Webhooks]]"
  - "[[Transações e ACID]]"
  - "[[Testes no Spring Boot]]"
projeto:
  - "[[Monitor de Sites]]"
tags:
  - oficina/monitor
nivel: escrito
revisado:
---

# Monitor 2 - Histórico e Alertas

> [!abstract] Por que isso importa
> Um alerta que repete a cada hora é silenciado no segundo dia, e aí ninguém vê o que importa. Pra avisar só quando algo muda, o serviço precisa lembrar do que viu antes. É aqui que ele ganha memória.

**Ao final, você consegue:**
- guardar cada checagem no banco e buscar as últimas;
- avisar apenas na mudança de situação;
- agendar uma tarefa sem prender a transação na rede.

## Guardar

**`Checagem.java`**

```java
package estudo.monitor;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "checagens", indexes = @Index(columnList = "url, id"))
public class Checagem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String url;
    private Instant quando;
    private Integer status;
    private long ms;
    private String erro;

    protected Checagem() {} // o JPA exige um construtor vazio

    public Checagem(Resposta r) {
        this.url = r.url();
        this.quando = r.quando();
        this.status = r.status();
        this.ms = r.ms();
        this.erro = r.erro();
    }

    public boolean isNoAr() { return status != null && status < 400; }
    public Instant getQuando() { return quando; }
    public long getMs() { return ms; }
    public String getErro() { return erro; }
}
```

A `Resposta` é um record e não pode ser entidade, porque o Hibernate precisa criar o objeto vazio. O índice em `url, id` atende a única pergunta que o serviço faz ao banco: as últimas checagens de um site.

**`Checagens.java`**

```java
package estudo.monitor;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Checagens extends JpaRepository<Checagem, Long> {
    Optional<Checagem> findFirstByUrlOrderByIdDesc(String url);

    List<Checagem> findByUrlOrderByIdDesc(String url, Limit limite);
}
```

## Perceber a mudança

**`Situacao.java`**, o resumo de um site que a página vai usar:

```java
package estudo.monitor;

import java.util.List;

/** O que a página mostra de cada site. As últimas checagens vêm da mais antiga pra mais nova. */
public record Situacao(String url, boolean noAr, String erro, String disponivel, List<Checagem> ultimas) {}
```

**`Historico.java`**

```java
package estudo.monitor;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Historico {
    private static final Limit QUANTAS = Limit.of(48);
    private final Checagens checagens;

    public Historico(Checagens checagens) {
        this.checagens = checagens;
    }

    /** Guarda as respostas e devolve um aviso só pra quem mudou de situação. */
    @Transactional
    public List<String> registrar(List<Resposta> respostas) {
        var avisos = new ArrayList<String>();
        for (var nova : respostas) {
            // Primeira checagem: supõe que estava no ar.
            boolean estavaNoAr = checagens.findFirstByUrlOrderByIdDesc(nova.url()).map(Checagem::isNoAr).orElse(true);
            if (estavaNoAr && !nova.noAr()) avisos.add("FORA DO AR: " + nova.url() + " (" + nova.erro() + ")");
            if (!estavaNoAr && nova.noAr()) avisos.add("VOLTOU: " + nova.url() + " (" + nova.ms() + " ms)");
            checagens.save(new Checagem(nova));
        }
        return avisos;
    }

    @Transactional(readOnly = true)
    public List<Situacao> resumir(List<String> urls) {
        return urls.stream()
            .map(url -> resumir(url, checagens.findByUrlOrderByIdDesc(url, QUANTAS)))
            .filter(s -> !s.ultimas().isEmpty())
            .toList();
    }

    private static Situacao resumir(String url, List<Checagem> ultimas) {
        if (ultimas.isEmpty()) return new Situacao(url, false, null, "", ultimas);
        var atual = ultimas.getFirst();
        double noAr = 100.0 * ultimas.stream().filter(Checagem::isNoAr).count() / ultimas.size();
        var disponivel = String.format(Locale.of("pt", "BR"), "%.1f%%", noAr);
        return new Situacao(url, atual.isNoAr(), atual.getErro(), disponivel, ultimas.reversed());
    }
}
```

São só quatro combinações, e duas geram aviso:

| Antes | Agora | Aviso |
|---|---|---|
| no ar | no ar | nenhum |
| no ar | fora | `FORA DO AR` |
| fora | fora | nenhum |
| fora | no ar | `VOLTOU` |

Um site que nunca foi checado conta como "estava no ar". Assim, se ele já começa quebrado, o aviso sai na primeira rodada.

## Avisar e agendar

**`Avisador.java`**

```java
package estudo.monitor;

import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Manda os avisos pra um webhook do Discord, se houver um configurado. */
@Component
public class Avisador {
    private static final Logger log = LoggerFactory.getLogger(Avisador.class);
    private final RestClient cliente = RestClient.create();
    private final String webhook;

    public Avisador(MonitorConfig config) {
        this.webhook = config.webhook();
    }

    public void avisar(List<String> avisos) {
        avisos.forEach(log::warn);
        if (avisos.isEmpty() || webhook == null || webhook.isBlank()) return;
        var texto = String.join("\n", avisos);
        try {
            cliente.post().uri(webhook).contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("content", texto.substring(0, Math.min(texto.length(), 2000))))
                .retrieve().toBodilessEntity();
        } catch (RestClientException e) { // aviso que falha não pode derrubar a checagem
            log.error("não foi possível avisar: {}", e.getMessage());
        }
    }
}
```

O endereço do webhook funciona como uma senha: quem o tiver escreve no canal. Ele vem da variável `WEBHOOK_URL` e nunca vai pro Git.

**`Rotina.java`**

```java
package estudo.monitor;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class Rotina {
    private final MonitorConfig config;
    private final Checador checador;
    private final Historico historico;
    private final Avisador avisador;

    public Rotina(MonitorConfig config, Checador checador, Historico historico, Avisador avisador) {
        this.config = config;
        this.checador = checador;
        this.historico = historico;
        this.avisador = avisador;
    }

    /** Roda ao subir e, depois, a cada intervalo contado do fim da execução anterior. */
    @Scheduled(fixedDelayString = "${monitor.intervalo}")
    public void executar() {
        var respostas = checador.checarTodos(config.sites()); // rede primeiro, fora da transação
        avisador.avisar(historico.registrar(respostas));
    }
}
```

A ordem do `executar` é proposital. A rede vem **antes** e fora da transação: dentro dela, dez sites lentos segurariam uma conexão com o banco parada por segundos. E `registrar` fica em outra classe porque `@Transactional` não funciona em chamada dentro da mesma.

O `fixedDelay` conta a partir do **fim** da execução anterior, então duas rodadas nunca se atropelam. Ligue o agendamento com `@EnableScheduling` na classe principal:

```java
package estudo.monitor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableConfigurationProperties(MonitorConfig.class)
@EnableScheduling
public class MonitorApplication {
    public static void main(String[] args) {
        SpringApplication.run(MonitorApplication.class, args);
    }
}
```

E o `application.properties` completo:

```properties
monitor.sites=https://example.com,https://www.java.com
monitor.limite=10s
monitor.intervalo=1h
monitor.webhook=${WEBHOOK_URL:}

# Sem configurar nada, o banco é um arquivo na pasta dados/. O Docker Compose troca pelo Postgres.
spring.datasource.url=${BANCO_URL:jdbc:h2:file:./dados/monitor}
spring.datasource.username=${BANCO_USUARIO:sa}
spring.datasource.password=${BANCO_SENHA:}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
```

`${BANCO_URL:...}` quer dizer "use a variável de ambiente, e se não houver, isto". Ponha `dados/` no `.gitignore`.

## Testar a mudança

**`src/test/java/estudo/monitor/HistoricoTest.java`**

```java
package estudo.monitor;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest // banco em memória, e cada teste desfaz o que gravou
@Import(Historico.class)
class HistoricoTest {
    static final String URL = "https://a.test/";
    static final Resposta OK = new Resposta(URL, Instant.parse("2026-01-01T10:00:00Z"), 200, 80, null);
    static final Resposta FORA = new Resposta(URL, Instant.parse("2026-01-01T11:00:00Z"), 503, 40, "HTTP 503");

    @Autowired
    Historico historico;

    @Test
    void avisaSoQuandoMuda() {
        var avisos = new ArrayList<List<String>>();
        for (var r : List.of(OK, FORA, FORA, OK, OK)) avisos.add(historico.registrar(List.of(r)));

        assertThat(avisos).extracting(List::size).containsExactly(0, 1, 0, 1, 0);
        assertThat(avisos.get(1).getFirst()).isEqualTo("FORA DO AR: https://a.test/ (HTTP 503)");
        assertThat(avisos.get(3).getFirst()).isEqualTo("VOLTOU: https://a.test/ (80 ms)");
    }

    @Test
    void resumeAsUltimasChecagens() {
        for (var r : List.of(OK, OK, OK, FORA)) historico.registrar(List.of(r));

        var resumo = historico.resumir(List.of(URL, "https://nunca-checado.test"));
        assertThat(resumo).hasSize(1);
        assertThat(resumo.getFirst().noAr()).isFalse();
        assertThat(resumo.getFirst().disponivel()).isEqualTo("75,0%");
        assertThat(resumo.getFirst().ultimas()).extracting(Checagem::isNoAr).containsExactly(true, true, true, false);
    }
}
```

O primeiro teste conta uma história inteira: bom, caiu, continuou fora, voltou, continuou bem. A sequência `0, 1, 0, 1, 0` é a regra do alerta numa linha.

## Confira

- `./mvnw test` mostra 7 testes passando: 5 do `Checador` e 2 do `Historico`.
- Com `monitor.intervalo=10s` e um site inventado na lista, `./mvnw spring-boot:run` mostra **um** `FORA DO AR` no log, e nenhum nas rodadas seguintes.
- Pare e suba de novo: o aviso não se repete, porque a situação anterior estava no banco.

## Me teste

> [!question]- Por que a checagem dos sites fica fora da transação?
> A rede pode demorar segundos, e a transação segura uma conexão do banco durante todo esse tempo. Com poucas conexões disponíveis, o resto do serviço ficaria esperando.

> [!question]- Qual a diferença entre `fixedDelay` e um horário fixo?
> O `fixedDelay` conta a partir do fim da última execução, então uma rodada demorada só empurra a próxima. Elas nunca se sobrepõem.

> [!question]- O que aconteceria se o aviso falhasse e a exceção não fosse tratada?
> Aquela execução terminaria com erro no log, sem prejudicar o que já foi gravado, mas uma falha do Discord apareceria como defeito do monitor. Tratar deixa claro de quem é o problema.

> [!question]+ Um site está fora há três horas, com checagem de hora em hora. Quantos avisos saíram?
> - a) três
> - b) nenhum
> - c) um
> - d) quatro
>
> > [!check]- Resposta
> > **c)** O aviso sai na mudança, e as checagens seguintes encontram a mesma situação. A a) é o que faria um alerta sem memória.

## Conexões

**Antes:** [[Monitor 1 - Checar um Site]], [[Spring Data JPA]] · **Depois:** [[Monitor 3 - Página de Status e Deploy]] · **Relacionados:** [[Webhooks]], [[Transações e ACID]], [[Testes no Spring Boot]] · **Projeto:** [[Monitor de Sites]]
