---
tipo: projeto
importancia: alta
tempo: 4 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Spring Data JPA]]"
  - "[[Testes no Spring Boot]]"
  - "[[GROUP BY e HAVING]]"
relacionados:
  - "[[Monitor de Sites]]"
  - "[[Simulador de Financiamento em Java]]"
  - "[[Carteira Digital]]"
tags:
  - oficina/nivel-2
  - oficina/spring-boot
---

# Controle de Estoque

> [!abstract] Por que isso importa
> Sistema interno de empresa é boa parte das vagas de Java, e estoque é o exemplo clássico. O que mostra maturidade é não guardar só o número: guardar cada entrada e saída, pra sempre dar pra responder quem mexeu, quando e por quê.

## O que você vai construir

Uma API em Spring Boot com PostgreSQL pra produtos, depósitos e movimentações. O saldo nunca é editado na mão: ele é resultado das entradas, saídas e transferências. Em cima disso, relatórios em SQL que o dono da loja pediria.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] cadastro de produtos e depósitos
- [ ] entrada, saída, transferência e ajuste com motivo obrigatório
- [ ] saída maior que o saldo é recusada, mesmo com pedidos ao mesmo tempo
- [ ] histórico de cada produto, paginado e com filtro de período
- [ ] relatórios: abaixo do mínimo, giro no mês e valor parado
- [ ] perfis de consulta e de operação
- [ ] documentação OpenAPI gerada

**Extras**
- [ ] tela em React pra consulta e movimentação
- [ ] importar produtos por CSV
- [ ] custo médio recalculado a cada entrada

## A parte difícil

Manter o saldo certo com concorrência. Somar o histórico a cada consulta fica lento, e guardar o saldo pronto pode divergir. Guarde os dois na mesma transação, com `@Version` no saldo, e tenha uma consulta que confere se batem.

## Etapas

### Etapa 1: modelo e movimentações
Entidades, migrations e a regra de que saldo só muda por movimentação. Usa: [[Modelagem e Diagrama ER]], [[Spring Data JPA]].
**Pronta quando:** transferir tira de um depósito e põe no outro, ou não faz nada.

### Etapa 2: concorrência
Versão no saldo, conflito tratado e nova tentativa. Usa: [[Transações e ACID]], [[Concorrência e Paralelismo]].
**Pronta quando:** vinte saídas simultâneas de um saldo de dez terminam em zero, com dez recusas.

### Etapa 3: relatórios
Consultas agregadas, com índice e plano conferidos. Usa: [[Subconsultas, CTEs e Views]], [[Índices e EXPLAIN]].
**Pronta quando:** cada relatório responde bem com cem mil movimentações geradas.

### Etapa 4: acesso e entrega
Perfis, documentação, Docker Compose e CI. Usa: [[Autorização e RBAC]], [[Documentação com OpenAPI]], [[CI e CD com GitHub Actions]].
**Pronta quando:** `docker compose up` sobe tudo com dados de exemplo.

## Pronto quando

> [!todo] Pronto quando
> - o saldo guardado bate com a soma do histórico depois do teste de carga;
> - os testes usam um PostgreSQL de verdade, não um banco em memória;
> - toda rota está na documentação, com exemplo de erro.

## Como mostrar no portfólio

Mostre no README o teste das vinte saídas e o `EXPLAIN` de um relatório antes e depois do índice. São duas evidências que cabem num print cada.

## Conexões

**Tópicos usados:** [[Spring Data JPA]] · [[Testes no Spring Boot]] · [[GROUP BY e HAVING]] · [[Modelagem e Diagrama ER]] · [[Transações e ACID]] · [[Concorrência e Paralelismo]] · [[Subconsultas, CTEs e Views]] · [[Índices e EXPLAIN]] · [[Autorização e RBAC]] · [[Documentação com OpenAPI]] · [[CI e CD com GitHub Actions]] · **Relacionados:** [[Monitor de Sites]], [[Simulador de Financiamento em Java]], [[Carteira Digital]]
