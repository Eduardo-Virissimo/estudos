---
tipo: projeto
importancia: alta
tempo: 2 semanas (1h por dia)
revisao: 20 min
pre-requisitos:
  - "[[CSV]]"
  - "[[Estado e Hooks]]"
  - "[[map, filter e reduce]]"
relacionados:
  - "[[Quadro Kanban]]"
  - "[[Divisor de Contas]]"
tags:
  - oficina/nivel-1
  - oficina/react
---

# Extrato Organizado

> [!abstract] Por que isso importa
> Todo mundo tem um extrato e ninguém gosta de ler um. O app resolve um problema real com dado real, e dado real vem sujo: vírgula no lugar do ponto, data brasileira, acento quebrado. Tratar isso separa um projeto de curso de um que alguém usaria.

## O que você vai construir

Uma página em React e TypeScript em que a pessoa solta o CSV do banco e vê para onde o dinheiro foi: total por categoria, por mês e os maiores gastos. As categorias saem de regras que ela mesma cria, como *descrição contém "posto" → Transporte*.

Nada sai do navegador. Extrato é dado sensível, e poder dizer "o arquivo nunca é enviado" é parte do produto.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] importar CSV com `;` ou `,`, data `dd/mm/aaaa` e valor `1.234,56`
- [ ] linha inválida aparece numa lista de erros, sem derrubar as outras
- [ ] regras de categoria salvas no navegador e aplicadas ao extrato inteiro
- [ ] total por categoria e por mês, com um gráfico feito em SVG
- [ ] somas em centavos inteiros, nunca em número quebrado
- [ ] importar o mesmo arquivo duas vezes não duplica lançamentos

**Extras**
- [ ] detectar assinaturas: mesmo nome e valor parecido todo mês
- [ ] comparar dois meses lado a lado
- [ ] exportar o extrato já categorizado

## A parte difícil

Reconhecer lançamento repetido. Dois cafés de R$ 8,00 no mesmo dia são dois lançamentos de verdade, então comparar data, descrição e valor não basta: conte quantas vezes a combinação aparece em cada arquivo.

## Etapas

### Etapa 1: ler o arquivo
Uma função pura recebe o texto e devolve lançamentos e erros. Comece pelos testes, com um CSV feio de propósito. Usa: [[CSV]], [[Vitest]], [[Unicode e UTF-8]].
**Pronta quando:** os testes cobrem separador, valor negativo, aspas e linha quebrada.

### Etapa 2: regras e totais
Aplicar regras, somar por categoria e por mês, ainda sem tela. Usa: [[Map e Set no JavaScript]], [[Funções Puras e Imutabilidade]].
**Pronta quando:** trocar uma regra muda os totais nos testes.

### Etapa 3: a tela
Soltar arquivo, tabela, gráfico e editor de regras. Usa: [[Estado e Hooks]], [[Web Storage]], [[Acessibilidade (a11y)]].
**Pronta quando:** dá pra ir do arquivo ao gráfico em menos de um minuto.

## Pronto quando

> [!todo] Pronto quando
> - um extrato de verdade, com os dados trocados, abre sem ajuste manual;
> - a soma das categorias bate com o total do extrato, centavo por centavo;
> - está publicado, com um CSV de exemplo pra quem quiser testar.

## Como mostrar no portfólio

Publique com um botão *Usar exemplo*: ninguém vai soltar o próprio extrato no site de um desconhecido. No README, mostre uma linha feia do CSV e como ela é lida. Na entrevista, conte por que o dinheiro fica em centavos.

## Conexões

**Tópicos usados:** [[CSV]] · [[Estado e Hooks]] · [[map, filter e reduce]] · [[Vitest]] · [[Unicode e UTF-8]] · [[Map e Set no JavaScript]] · [[Funções Puras e Imutabilidade]] · [[Web Storage]] · [[Acessibilidade (a11y)]] · **Relacionados:** [[Quadro Kanban]], [[Divisor de Contas]]
