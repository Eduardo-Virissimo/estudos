---
tipo: projeto
importancia: media
tempo: 1 semana (1h por dia)
revisao: 25 min
pre-requisitos:
  - "[[Programação Dinâmica]]"
  - "[[Matrizes]]"
  - "[[Componentes e Props]]"
relacionados:
  - "[[Estruturas de Dados do Zero]]"
  - "[[Campo Minado]]"
tags:
  - oficina/nivel-1
  - oficina/react
---

# Comparador de Textos

> [!abstract] Por que isso importa
> É o `git diff` feito por você. Mostra que algoritmo não é só assunto de entrevista: a mesma tabela de programação dinâmica do estudo vira uma ferramenta que se usa.

## O que você vai construir

Uma página com dois campos de texto que mostra o que entrou, o que saiu e o que ficou, linha por linha e, dentro da linha alterada, palavra por palavra. O algoritmo é seu, sem biblioteca de diff.

```text
  const total = itens.length;
- return total * 2;
+ return total * preco;
```

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] comparar por linha e destacar as palavras que mudaram dentro dela
- [ ] visão lado a lado e visão unificada
- [ ] diferença indicada por sinal e texto, não só por cor
- [ ] opção de ignorar espaços
- [ ] dois textos de mil linhas comparados sem travar a tela

**Extras**
- [ ] gerar o resultado no formato de patch do Git
- [ ] comparar dois arquivos JSON pela estrutura, ignorando a ordem das chaves
- [ ] rodar o algoritmo num Web Worker

## A parte difícil

A memória. A tabela da maior subsequência comum cresce com o produto dos tamanhos: dois textos de dez mil linhas pedem cem milhões de células. Cortar o começo e o fim iguais antes de comparar resolve a maioria dos casos reais.

## Etapas

### Etapa 1: o algoritmo
Maior subsequência comum entre duas listas e a volta pela tabela pra montar a lista de mudanças. Usa: [[Programação Dinâmica]], [[Big O]].
**Pronta quando:** aplicar as mudanças no texto A sempre devolve o texto B, nos testes.

### Etapa 2: a tela
As duas visões, com o destaque por palavra. Usa: [[Componentes e Props]], [[Flexbox e Grid]].
**Pronta quando:** dá pra entender a mudança com a tela em preto e branco.

### Etapa 3: textos grandes
Medir, cortar as pontas iguais e medir de novo. Usa: [[Profiling]], [[Memoization]].
**Pronta quando:** o README tem o tempo antes e depois.

## Pronto quando

> [!todo] Pronto quando
> - os testes incluem textos vazios, iguais e totalmente diferentes;
> - mil linhas respondem sem engasgar a digitação;
> - o algoritmo mora num arquivo que não conhece o React.

## Como mostrar no portfólio

Explique a tabela com um desenho pequeno no README. Na entrevista, este projeto deixa você levar a conversa pra Big O com um exemplo seu, em vez de esperar a pergunta.

## Conexões

**Tópicos usados:** [[Programação Dinâmica]] · [[Matrizes]] · [[Componentes e Props]] · [[Big O]] · [[Flexbox e Grid]] · [[Profiling]] · [[Memoization]] · **Relacionados:** [[Estruturas de Dados do Zero]], [[Campo Minado]]
