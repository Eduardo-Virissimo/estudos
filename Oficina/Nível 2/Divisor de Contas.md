---
tipo: projeto
importancia: media
tempo: 3 semanas (1h por dia)
revisao: 25 min
pre-requisitos:
  - "[[Rotas e Controllers]]"
  - "[[Modelagem e Diagrama ER]]"
  - "[[Greedy]]"
relacionados:
  - "[[Extrato Organizado]]"
  - "[[Carteira Digital]]"
tags:
  - oficina/nivel-2
  - oficina/node
---

# Divisor de Contas

> [!abstract] Por que isso importa
> Viagem com amigos termina em planilha. O app parece simples até a primeira conta de R$ 100,00 dividida por três, e esse centavo que sobra é o tipo de detalhe que mostra cuidado com regra de negócio.

## O que você vai construir

Uma API em Node e PostgreSQL, com tela em React, pra grupos que dividem gastos. Cada um lança o que pagou, o app calcula quem deve pra quem e sugere poucas transferências pra zerar tudo.

```text
Ana pagou 100,00 por três pessoas → 33,34 · 33,33 · 33,33
Saldo: Ana +66,66 · Bia -33,33 · Caio -33,33
Acerto: Bia → Ana 33,33 · Caio → Ana 33,33
```

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] grupos com convite por link
- [ ] gasto dividido igualmente, por valor ou por porcentagem
- [ ] a soma das partes é sempre igual ao total
- [ ] saldo de cada pessoa e sugestão de acerto
- [ ] registrar um pagamento e ver o saldo mudar
- [ ] editar um gasto guarda o que havia antes

**Extras**
- [ ] gastos em mais de uma moeda, com a cotação do dia
- [ ] gasto que se repete todo mês
- [ ] funcionar sem internet e sincronizar depois

## A parte difícil

O acerto com o menor número possível de transferências é um problema difícil no caso geral. Casar sempre o maior devedor com o maior credor resolve com no máximo *pessoas menos um* e basta na prática: saber explicar essa escolha vale mais que buscar o ótimo.

## Etapas

### Etapa 1: as contas
Divisão em centavos, saldo e acerto, em funções puras. Usa: [[Greedy]], [[Testes Automatizados]], [[Ponto Flutuante]].
**Pronta quando:** testes com valores sorteados sempre fecham em zero.

### Etapa 2: a API
Grupos, gastos, convites e permissões. Usa: [[Modelagem e Diagrama ER]], [[Autorização e RBAC]], [[Validação com Zod]].
**Pronta quando:** quem não é do grupo recebe 404, sem saber que ele existe.

### Etapa 3: a tela
Lançar rápido, ver o saldo e acertar. Usa: [[Formulários no React]], [[TanStack Query]].
**Pronta quando:** lançar um gasto leva menos de quinze segundos no celular.

## Pronto quando

> [!todo] Pronto quando
> - em qualquer grupo, a soma dos saldos é zero;
> - remover alguém com saldo pendente é impedido, com explicação;
> - um grupo de exemplo abre sem cadastro.

## Como mostrar no portfólio

Explique o centavo que sobra e o limite do algoritmo de acerto. São duas decisões pequenas, fáceis de contar e que quase ninguém menciona.

## Conexões

**Tópicos usados:** [[Rotas e Controllers]] · [[Modelagem e Diagrama ER]] · [[Greedy]] · [[Testes Automatizados]] · [[Ponto Flutuante]] · [[Autorização e RBAC]] · [[Validação com Zod]] · [[Formulários no React]] · [[TanStack Query]] · **Relacionados:** [[Extrato Organizado]], [[Carteira Digital]]
