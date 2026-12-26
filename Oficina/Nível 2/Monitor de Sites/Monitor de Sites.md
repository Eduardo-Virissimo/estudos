---
tipo: projeto
importancia: alta
tempo: 1 semana (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Primeira API com Spring Boot]]"
  - "[[Spring Data JPA]]"
  - "[[Docker Compose]]"
relacionados:
  - "[[Encurtador de Links]]"
  - "[[Observabilidade]]"
tags:
  - oficina/nivel-2
  - oficina/monitor
---

# Monitor de Sites

> [!abstract] Por que isso importa
> A maioria dos projetos de portfólio espera alguém clicar. Este trabalha sozinho: confere sites, percebe quando um cai e avisa. É um problema que toda empresa tem, resolvido com o que as vagas de Java pedem: Spring Boot, JPA, testes e Docker.

## O que você vai construir

Um serviço em Java 21 com Spring Boot. De tempos em tempos ele pede a página de cada site da lista, em paralelo, e guarda a resposta e o tempo. Quando a situação **muda**, manda um aviso num canal do Discord. Uma página mostra o estado atual e o histórico em barras.

```text
Status dos sites

https://example.com
No ar, 100,0% das últimas 48 checagens

http://loja.exemplo.com
Fora do ar: sem resposta em 10000 ms, 91,7% das últimas 48 checagens
```

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] lista de sites, limite de tempo e intervalo vêm da configuração, não do código
- [ ] site fora do ar é um resultado registrado, e não derruba o serviço
- [ ] as checagens rodam em paralelo
- [ ] um aviso quando cai e um quando volta, sem repetir a cada checagem
- [ ] página de status e a mesma informação em JSON
- [ ] testes que não dependem da internet
- [ ] sobe com `docker compose up`, com PostgreSQL

**Extras**
- [ ] só avisar depois de duas falhas seguidas, pra ignorar oscilação
- [ ] apagar checagens com mais de 30 dias
- [ ] tempo médio de resposta num gráfico
- [ ] conferir também quantos dias faltam pro certificado vencer
- [ ] cadastrar sites por uma tela com login

## Etapas

1. [[Monitor 1 - Checar um Site]]: a checagem e o tratamento de cada falha.
2. [[Monitor 2 - Histórico e Alertas]]: banco, agendamento e aviso de mudança.
3. [[Monitor 3 - Página de Status e Deploy]]: a tela, o JSON e o Compose.

## Pronto quando

> [!todo] Pronto quando
> - os requisitos obrigatórios estão marcados;
> - `./mvnw test` passa num clone novo, sem internet depois de baixar as dependências;
> - `docker compose up` sobe tudo num computador que só tem Docker;
> - pelo menos **dois extras** estão feitos.

## Como mostrar no portfólio

Use o serviço pra vigiar os seus outros projetos e ponha a página de status no README deles. É uma demonstração que se atualiza sozinha. Na entrevista, a história boa é a do aviso repetido: a primeira ideia manda uma mensagem por checagem, e em uma noite ninguém mais lê o canal.

## Conexões

**Antes:** [[Primeira API com Spring Boot]], [[Spring Data JPA]], [[Docker Compose]] · **Relacionados:** [[Encurtador de Links]], [[Observabilidade]]
