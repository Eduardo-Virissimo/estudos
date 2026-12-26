---
tipo: projeto
importancia: alta
tempo: 6 semanas (1h por dia)
revisao: 45 min
pre-requisitos:
  - "[[Controle de Estoque]]"
  - "[[Transações e ACID]]"
  - "[[Testes no Spring Boot]]"
relacionados:
  - "[[Simulador de Financiamento em Java]]"
  - "[[Loja com Pagamento]]"
tags:
  - oficina/nivel-3
  - oficina/spring-boot
---

# Carteira Digital

> [!abstract] Por que isso importa
> Banco e fintech contratam Java, e a pergunta por trás de quase toda entrevista é a mesma: o dinheiro some ou se duplica em algum momento? Este projeto existe pra responder que não, com teste.

## O que você vai construir

Uma carteira simulada em Spring Boot e PostgreSQL: contas, depósito fictício, transferência entre pessoas e extrato. O coração é um **livro de lançamentos em partida dobrada**: toda operação grava uma saída e uma entrada de mesmo valor, e lançamento nunca é alterado nem apagado.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] transferência que acontece inteira ou não acontece
- [ ] chave de idempotência: repetir a requisição não transfere de novo
- [ ] estorno é um lançamento novo, ligado ao original
- [ ] transferências cruzadas ao mesmo tempo, sem travar uma à outra
- [ ] limite diário e limite noturno
- [ ] extrato com saldo após cada lançamento
- [ ] evento de transferência publicado sem perder nenhum

**Extras**
- [ ] agendar transferência
- [ ] detectar comportamento suspeito por regra
- [ ] tela em React com extrato e comprovante

## A parte difícil

A idempotência com concorrência. Duas requisições com a mesma chave podem chegar juntas, antes de qualquer uma gravar. A restrição única no banco decide quem ganha, e a outra devolve a resposta da primeira.

## Etapas

### Etapa 1: o livro
Contas, lançamentos e a regra da soma zero. Usa: [[Modelagem e Diagrama ER]], [[DDD]].
**Pronta quando:** a soma de todos os lançamentos do banco é sempre zero.

### Etapa 2: transferir
Transação, travas em ordem fixa e idempotência. Usa: [[Transações e ACID]], [[Mutex, Semáforos e Deadlock]].
**Pronta quando:** mil transferências cruzadas em paralelo terminam sem travar e com a soma certa.

### Etapa 3: avisar o resto
Gravar o evento junto com a transferência e publicar depois. Usa: [[Event Driven e CQRS]], [[Filas e Background Jobs]].
**Pronta quando:** derrubar o serviço entre gravar e publicar não perde o evento.

### Etapa 4: operar
Métricas, rastreio, limites e deploy. Usa: [[Observabilidade]], [[Autenticação]], [[CI e CD com GitHub Actions]].
**Pronta quando:** dá pra seguir uma transferência do pedido ao evento pelos registros.

## Pronto quando

> [!todo] Pronto quando
> - o teste de mil transferências roda na CI, contra um PostgreSQL de verdade;
> - nenhum caminho do código altera ou apaga lançamento;
> - o README deixa claro que é simulação, sem dinheiro nem dado real.

## Como mostrar no portfólio

Abra o README pelo teste de concorrência e pelo resultado. Tenha pronta a explicação de por que as contas são travadas sempre na mesma ordem: costuma ser a próxima pergunta.

## Conexões

**Tópicos usados:** [[Controle de Estoque]] · [[Transações e ACID]] · [[Testes no Spring Boot]] · [[Modelagem e Diagrama ER]] · [[DDD]] · [[Mutex, Semáforos e Deadlock]] · [[Event Driven e CQRS]] · [[Filas e Background Jobs]] · [[Observabilidade]] · [[Autenticação]] · [[CI e CD com GitHub Actions]] · **Relacionados:** [[Simulador de Financiamento em Java]], [[Loja com Pagamento]]
