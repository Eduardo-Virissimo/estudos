---
tipo: projeto
importancia: media
tempo: 1 semana (1h por dia)
revisao: 20 min
pre-requisitos:
  - "[[Java para Quem Sabe TypeScript]]"
  - "[[Records, Enums e Sealed no Java]]"
  - "[[Maven e JUnit]]"
relacionados:
  - "[[Controle de Estoque]]"
  - "[[Carteira Digital]]"
tags:
  - oficina/nivel-1
  - oficina/java
---

# Simulador de Financiamento em Java

> [!abstract] Por que isso importa
> Java é muito usado em banco e em sistema financeiro, e lá um centavo errado é defeito. O projeto é pequeno, mas mostra os dois hábitos que essas vagas procuram: dinheiro com `BigDecimal` e regra coberta por teste.

## O que você vai construir

Um programa de terminal que compara as duas formas comuns de pagar um financiamento no Brasil: **Price**, com parcela fixa, e **SAC**, com parcela que diminui.

```text
$ java -jar simulador.jar --valor 10000 --taxa 1 --meses 12

          1ª parcela   última   juros no total
Price         888,49   888,47           661,86
SAC           933,33   841,70           650,00
```

As últimas parcelas absorvem o arredondamento, pra soma fechar exatamente com o valor emprestado.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] tabela mês a mês de Price e SAC: parcela, juros, amortização e saldo
- [ ] todo valor em `BigDecimal`, com arredondamento explícito
- [ ] a soma das amortizações é igual ao valor emprestado
- [ ] simular uma amortização extra, reduzindo prazo ou parcela
- [ ] entrada inválida explica o que está errado e termina com código diferente de zero
- [ ] exportar a tabela em CSV

**Extras**
- [ ] comparar três propostas de uma vez
- [ ] incluir seguro e tarifa e calcular o custo efetivo
- [ ] expor como API com Spring Boot

## A parte difícil

O arredondamento. Cada parcela arredondada deixa uma sobra, e em 360 meses as sobras aparecem. Decida onde ela vai parar, escreva a regra e deixe um teste guardando.

## Etapas

### Etapa 1: o cálculo
Records pra parcela e simulação, uma interface pros dois sistemas de amortização. Usa: [[Records, Enums e Sealed no Java]], [[Padrões Comportamentais (Strategy, Observer e Command)]].
**Pronta quando:** os números do exemplo acima passam no JUnit.

### Etapa 2: o terminal
Ler os argumentos, validar e imprimir a tabela. Usa: [[Exceções e Optional no Java]], [[Entrada e Saída]].
**Pronta quando:** `--meses -1` mostra uma mensagem clara, sem rastro de exceção.

### Etapa 3: amortização extra e CSV
Recalcular o restante e exportar. Usa: [[Coleções e Streams no Java]], [[CSV]].
**Pronta quando:** o relatório mostra quanto de juros foi economizado.

## Pronto quando

> [!todo] Pronto quando
> - `mvn verify` passa num clone novo;
> - há teste pra taxa zero, um mês só e 360 meses;
> - nenhum `double` participa de conta de dinheiro.

## Como mostrar no portfólio

No README, mostre a mesma conta feita com `double` e com `BigDecimal`, com a diferença destacada. Numa vaga de Java, esse parágrafo já abre a conversa técnica.

## Conexões

**Tópicos usados:** [[Java para Quem Sabe TypeScript]] · [[Records, Enums e Sealed no Java]] · [[Maven e JUnit]] · [[Padrões Comportamentais (Strategy, Observer e Command)]] · [[Exceções e Optional no Java]] · [[Entrada e Saída]] · [[Coleções e Streams no Java]] · [[CSV]] · **Relacionados:** [[Controle de Estoque]], [[Carteira Digital]]
