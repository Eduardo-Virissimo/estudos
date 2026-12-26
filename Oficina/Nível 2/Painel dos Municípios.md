---
tipo: projeto
importancia: media
tempo: 3 semanas (1h por dia)
revisao: 25 min
pre-requisitos:
  - "[[Subconsultas, CTEs e Views]]"
  - "[[Índices e EXPLAIN]]"
  - "[[Next.js]]"
relacionados:
  - "[[Extrato Organizado]]"
  - "[[Controle de Estoque]]"
tags:
  - oficina/nivel-2
  - oficina/sql
---

# Painel dos Municípios

> [!abstract] Por que isso importa
> SQL aparece em quase toda vaga e quase nenhum portfólio mostra SQL de verdade. Aqui o banco é o protagonista: dados públicos do IBGE, consultas que respondem perguntas e uma tela que só apresenta.

## O que você vai construir

Um importador em TypeScript busca os municípios brasileiros e alguns indicadores nas APIs públicas do IBGE e grava no PostgreSQL. Um site em Next.js responde perguntas como *quais cidades mais cresceram em cada estado* e compara municípios lado a lado.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] importação que pode rodar de novo sem duplicar
- [ ] carga com relatório: lidos, gravados e recusados, com o motivo
- [ ] ranking por estado com função de janela
- [ ] evolução ao longo dos anos e comparação entre municípios
- [ ] busca por nome que ignora acento e maiúscula
- [ ] fonte e data do dado visíveis em cada tela

**Extras**
- [ ] mapa por estado em SVG
- [ ] baixar o resultado de qualquer tela em CSV
- [ ] atualização mensal agendada

## A parte difícil

Dado público muda. Município é criado, nome é corrigido, valor vem como traço ou reticências. Guarde a resposta original antes de transformar: quando algo parecer errado, dá pra saber se o erro veio da fonte ou do seu código.

## Etapas

### Etapa 1: importar
Baixar, validar e gravar em lote, com repetição segura. Usa: [[Fetch API]], [[Validação com Zod]], [[Migrations e Seeds]].
**Pronta quando:** rodar duas vezes deixa o banco igual.

### Etapa 2: perguntar
Dez perguntas respondidas em SQL, com índice onde precisa. Usa: [[GROUP BY e HAVING]], [[Subconsultas, CTEs e Views]], [[Índices e EXPLAIN]].
**Pronta quando:** cada consulta está num arquivo, com a pergunta escrita em cima.

### Etapa 3: mostrar
Páginas de ranking, município e comparação. Usa: [[Next.js]], [[Cache]].
**Pronta quando:** uma página de município abre direto do Google, sem carregar o resto.

## Pronto quando

> [!todo] Pronto quando
> - um clone novo chega ao banco cheio com um comando;
> - os totais por estado batem com os publicados na fonte;
> - as dez consultas estão listadas no README, com o resultado.

## Como mostrar no portfólio

Coloque as perguntas e o SQL no README, não só os prints. Se a vaga pedir banco de dados, mande o link direto pra pasta de consultas.

## Conexões

**Tópicos usados:** [[Subconsultas, CTEs e Views]] · [[Índices e EXPLAIN]] · [[Next.js]] · [[Fetch API]] · [[Validação com Zod]] · [[Migrations e Seeds]] · [[GROUP BY e HAVING]] · [[Cache]] · **Relacionados:** [[Extrato Organizado]], [[Controle de Estoque]]
