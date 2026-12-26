---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Primeira API com Spring Boot]]"
  - "[[CRUD em SQL]]"
proximo: "[[Testes no Spring Boot]]"
relacionados:
  - "[[ORM e Prisma]]"
  - "[[Transações e ACID]]"
  - "[[Eloquent ORM]]"
projeto:
  - "[[Monitor de Sites]]"
tags:
  - linguagens/spring-boot
nivel: escrito
revisado:
---

# Spring Data JPA

> [!abstract] Por que isso importa
> Escrever o SQL de cada busca, copiar colunas pra objetos e lembrar do `commit` cansa e dá erro. O Spring Data JPA faz isso a partir de uma interface vazia. Ele também esconde consultas demais, e é por isso que entrevista de Java gosta tanto do assunto.

**Ao final, você consegue:**
- mapear uma tabela com `@Entity` e consultar por um repositório;
- dizer o que `@Transactional` faz, e quando ele não funciona;
- achar e corrigir o N+1.

## Três nomes, três papéis

É como mandar uma carta: há o **padrão do envelope**, o **carteiro** e o **balcão** que atende. O **JPA** é o padrão, um conjunto de anotações. O **Hibernate** é quem carrega, gerando o SQL. O **Spring Data** é o balcão: você descreve o que quer e ele aciona o resto.

Num projeto do [start.spring.io](https://start.spring.io), acrescente *Spring Data JPA* e o banco. O H2 roda dentro do programa e grava num arquivo, ótimo pra estudar.

```properties
spring.mvc.problemdetails.enabled=true
spring.datasource.url=jdbc:h2:file:./dados/tarefas
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
```

O `ddl-auto=update` cria e altera as tabelas a partir das classes. Serve pra estudar. Em produção, quem muda o banco é uma ferramenta de migração, como o Flyway, porque o `update` nunca remove nem renomeia coluna.

## Entidade e repositório

```java
package estudo.tarefas;

import jakarta.persistence.*;

@Entity
@Table(name = "tarefas")
public class Tarefa {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // o banco escolhe o id
    private Long id;

    @Column(nullable = false, length = 120)
    private String titulo;

    @Column(nullable = false)
    private boolean feita;

    protected Tarefa() {} // o JPA cria o objeto vazio e depois preenche os campos

    public Tarefa(String titulo) {
        this.titulo = titulo;
    }

    public void concluir() {
        this.feita = true;
    }

    public TarefaDto paraDto() {
        return new TarefaDto(id, titulo, feita);
    }
}
```

A entidade é uma classe comum, não um record: o Hibernate precisa criar o objeto vazio e alterar os campos depois. Ela também não sai no JSON; o `paraDto()` converte.

```java
package estudo.tarefas;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TarefaRepository extends JpaRepository<Tarefa, Long> {
    List<Tarefa> findByFeitaOrderById(boolean feita);

    List<Tarefa> findAllByOrderById();
}
```

Não existe implementação escrita. O Spring gera uma ao subir, lendo o **nome do método**: `findByFeitaOrderById` vira `where feita = ? order by id`. Nome com campo que não existe impede a aplicação de subir, o que é bom, porque o erro aparece cedo. Quando o nome fica comprido, `@Query` recebe a consulta escrita.

## A transação e o `save` que não aparece

```java
@Service
public class TarefaService {
    private final TarefaRepository repositorio;

    public TarefaService(TarefaRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Transactional(readOnly = true)
    public List<TarefaDto> listar(Boolean feita) {
        var achadas = feita == null ? repositorio.findAllByOrderById() : repositorio.findByFeitaOrderById(feita);
        return achadas.stream().map(Tarefa::paraDto).toList();
    }

    @Transactional
    public TarefaDto criar(String titulo) {
        return repositorio.save(new Tarefa(titulo.trim())).paraDto();
    }

    @Transactional
    public TarefaDto concluir(long id) {
        var tarefa = repositorio.findById(id).orElseThrow(() -> new TarefaNaoEncontrada(id));
        tarefa.concluir(); // sem save(): a mudança vai pro banco no fim da transação
        return tarefa.paraDto();
    }
}
```

Dentro de uma transação, o Hibernate acompanha cada entidade que carregou. No fim, compara com o que veio do banco e manda o `UPDATE` do que mudou. Por isso o `concluir` funciona sem `save()`. Se o método lançar uma exceção não verificada, tudo é desfeito.

> [!warning] Erro comum
> Chamar um método `@Transactional` de dentro da **mesma classe**. A transação é aberta por um objeto que o Spring põe em volta do seu, e `this.metodo()` não passa por ele. O método roda, sem transação e sem aviso. Mova pra outra classe.

## N+1: a consulta que se multiplica

Suponha que cada tarefa tenha uma `Categoria`, buscada só quando usada (`LAZY`). Este laço parece inocente:

```java
for (Tarefa t : repositorio.findAll()) {          // 1 consulta
    System.out.println(t.getCategoria().getNome()); // até mais 1 por tarefa
}
```

Com 200 tarefas em 200 categorias, são 201 idas ao banco. A correção é pedir tudo junto:

```java
@EntityGraph(attributePaths = "categoria")
List<Tarefa> findAllByOrderById();
```

Pra enxergar o problema, ligue `spring.jpa.show-sql=true` e conte as linhas de `select` de um pedido só.

> [!info]- Aprofundamento: por que desligar o `open-in-view`
> Ligado, que é o padrão, ele mantém a conexão com o banco aberta até o JSON terminar de sair, e o N+1 acontece escondido durante a resposta. Desligado, usar um campo `LAZY` fora da transação dá `LazyInitializationException` na hora, e o defeito aparece no desenvolvimento.

## Resumo

- JPA é o padrão, Hibernate gera o SQL e o Spring Data é o balcão que atende.
- O nome do método no repositório vira consulta, conferida ao subir.
- Dentro da transação, alterar a entidade basta: o `UPDATE` sai no fim.
- `@Transactional` não vale em chamada dentro da mesma classe.
- N+1 se vê com `show-sql` e se resolve com `@EntityGraph` ou `join fetch`.

## Pratique

**Onde fazer:** no mesmo laboratório da API, em `~/lab/spring-tarefas`.

**Desafio (45 min).** Troque o mapa em memória pelo banco. Depois acrescente a busca `GET /api/tarefas?busca=spring`, que acha pelo pedaço do título sem diferenciar maiúsculas.

> [!todo] Pronto quando
> - a tarefa criada continua lá depois de reiniciar o programa;
> - `busca=SPRING` acha "Estudar Spring Boot";
> - com `show-sql` ligado, a busca faz um `select` só.

> [!tip]- Dica
> Os nomes aceitos incluem `Containing` e `IgnoreCase`.

> [!success]- Solução
> ```java
> // no TarefaRepository
> List<Tarefa> findByTituloContainingIgnoreCaseOrderById(String pedaco);
>
> // no TarefaService
> @Transactional(readOnly = true)
> public List<TarefaDto> buscar(String pedaco) {
>     return repositorio.findByTituloContainingIgnoreCaseOrderById(pedaco).stream().map(Tarefa::paraDto).toList();
> }
> ```
> O valor vai como parâmetro da consulta, então uma aspa no texto não abre brecha pra [[SQL Injection]]. Um `like '%x%'` não aproveita índice comum: com milhões de linhas, o caminho é a busca textual do próprio banco.

## Me teste

> [!question]- Por que `concluir` grava a mudança sem chamar `save()`?
> A entidade foi carregada dentro da transação, e o Hibernate a acompanha. No fim ele percebe o campo alterado e envia o `UPDATE`.

> [!question]- O que é o N+1?
> Uma consulta traz N itens, e o acesso a um relacionamento de cada um dispara outra consulta. São N+1 idas ao banco onde uma ou duas bastariam.

> [!question]- Por que `ddl-auto=update` não serve pra produção?
> Ele muda o banco sem revisão e sem histórico, e não remove nem renomeia colunas. Migrações versionadas são revisadas e repetíveis.

> [!question]+ Um método `@Transactional` é chamado por outro método da mesma classe. O que acontece?
> - a) abre uma transação normalmente
> - b) não compila
> - c) lança exceção ao subir
> - d) roda sem abrir a transação
>
> > [!check]- Resposta
> > **d)** A chamada com `this` não passa pelo objeto que o Spring pôs em volta. A a) é o que parece acontecer, porque nada avisa.

## Consulta rápida

- [Palavras aceitas no nome dos métodos](https://docs.spring.io/spring-data/jpa/reference/repositories/query-keywords-reference.html): `Containing`, `Between`, `OrderBy` e as outras.

## Conexões

**Antes:** [[Primeira API com Spring Boot]], [[CRUD em SQL]] · **Depois:** [[Testes no Spring Boot]] · **Relacionados:** [[ORM e Prisma]], [[Transações e ACID]], [[Eloquent ORM]] · **Projeto:** [[Monitor de Sites]]
