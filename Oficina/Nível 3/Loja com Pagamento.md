---
tipo: projeto
importancia: alta
tempo: 6 semanas (1h por dia)
revisao: 45 min
pre-requisitos:
  - "[[Next.js]]"
  - "[[Webhooks]]"
  - "[[Transações e ACID]]"
  - "[[Livro de Receitas]]"
relacionados:
  - "[[Agenda de Horários]]"
  - "[[Carteira Digital]]"
tags:
  - oficina/nivel-3
  - oficina/nextjs
---

# Loja com Pagamento

> [!abstract] Por que isso importa
> Loja virtual todo mundo faz até o carrinho e para. O que as empresas precisam vem depois: cobrar uma vez só, não vender o que acabou e saber o que fazer quando o aviso de pagamento chega atrasado, repetido ou fora de ordem.

## O que você vai construir

Uma loja em Next.js e PostgreSQL com catálogo, carrinho, pagamento pelo ambiente de testes do Stripe e painel de pedidos. Nenhum dinheiro real circula, mas o fluxo é o mesmo de produção.

O pedido é uma máquina de estados: *aguardando → pago → enviado → entregue*, com *cancelado* e *devolvido* como saídas. Toda mudança passa por ela.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] catálogo com variações (tamanho, cor) e estoque por variação
- [ ] preço calculado no servidor; o que vem do navegador não é confiável
- [ ] estoque reservado ao iniciar o pagamento e devolvido se expirar
- [ ] confirmação só pelo webhook, com assinatura conferida
- [ ] webhook repetido não muda o pedido duas vezes
- [ ] painel de pedidos com histórico de cada mudança
- [ ] e-mail de confirmação enviado por fila

**Extras**
- [ ] cupom com regra e limite de uso
- [ ] devolução parcial
- [ ] carrinho abandonado

## A parte difícil

A página de *obrigado* mente. A pessoa pode pagar e fechar a aba, ou chegar nela antes do webhook. Quem diz que o pedido foi pago é o webhook, e a página só consulta o estado.

## Etapas

### Etapa 1: catálogo e carrinho
Variações, preço no servidor e carrinho que sobrevive ao login. Usa: [[Modelagem e Diagrama ER]], [[Cookies e Sessions]].
**Pronta quando:** alterar o preço pelo DevTools não muda o que é cobrado.

### Etapa 2: pedido e estoque
Máquina de estados e reserva com prazo. Usa: [[Union Types e Narrowing]], [[Transações e ACID]], [[Filas e Background Jobs]].
**Pronta quando:** duas pessoas disputando a última unidade: uma compra, a outra é avisada.

### Etapa 3: pagamento
Sessão de pagamento, webhook assinado e idempotente. Usa: [[Webhooks]], [[Gestão de Secrets]].
**Pronta quando:** reenviar o mesmo evento dez vezes dá um pedido pago.

### Etapa 4: painel e operação
Pedidos, registros, alertas e teste do caminho inteiro. Usa: [[Autorização e RBAC]], [[Testes E2E com Playwright]], [[Rastreamento de Erros]].
**Pronta quando:** o teste compra do catálogo ao pago, na CI.

## Pronto quando

> [!todo] Pronto quando
> - o estoque nunca fica negativo, com teste que prova;
> - nenhum pedido pago fica sem confirmação quando o webhook atrasa;
> - quem visita consegue comprar com o cartão de teste indicado na página.

## Como mostrar no portfólio

Desenhe a máquina de estados no README. Conte o que acontece quando o webhook chega duas vezes, quando não chega e quando chega antes da página: responder às três mostra que você pensou em produção.

## Conexões

**Tópicos usados:** [[Next.js]] · [[Webhooks]] · [[Transações e ACID]] · [[Livro de Receitas]] · [[Modelagem e Diagrama ER]] · [[Cookies e Sessions]] · [[Union Types e Narrowing]] · [[Filas e Background Jobs]] · [[Gestão de Secrets]] · [[Autorização e RBAC]] · [[Testes E2E com Playwright]] · [[Rastreamento de Erros]] · **Relacionados:** [[Agenda de Horários]], [[Carteira Digital]]
