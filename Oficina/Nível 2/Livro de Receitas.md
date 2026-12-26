---
tipo: projeto
importancia: media
tempo: 3 semanas (1h por dia)
revisao: 25 min
pre-requisitos:
  - "[[Next.js]]"
  - "[[ORM e Prisma]]"
  - "[[Formulários no React]]"
relacionados:
  - "[[Explorador do GitHub]]"
  - "[[Loja com Pagamento]]"
tags:
  - oficina/nivel-2
  - oficina/nextjs
---

# Livro de Receitas

> [!abstract] Por que isso importa
> Site de conteúdo é onde o Next.js faz mais sentido: a página precisa abrir rápido, aparecer no Google e ficar bonita quando alguém manda o link. É também um projeto que dá pra usar em casa de verdade.

## O que você vai construir

Um site em Next.js e PostgreSQL pra guardar receitas da família: ingredientes, passos, foto e porções ajustáveis. As receitas públicas abrem sem login e são geradas no servidor; escrever exige conta.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] criar, editar e apagar as próprias receitas, com foto
- [ ] mudar o número de porções recalcula os ingredientes
- [ ] busca por nome e por ingrediente que se tem em casa
- [ ] receita pública com título, descrição e imagem ao compartilhar
- [ ] rascunho visível só pra quem escreveu
- [ ] foto validada no servidor: tipo, tamanho e dimensões

**Extras**
- [ ] modo cozinha: passo a passo em letra grande, com a tela sempre acesa
- [ ] lista de compras a partir de várias receitas
- [ ] importar receita colando o texto

## A parte difícil

Quantidades de verdade. "1 e 1/2 xícara" e "sal a gosto" não são números simples. Guarde quantidade, unidade e observação separadas, e aceite que alguns ingredientes não escalam.

## Etapas

### Etapa 1: ler receitas
Modelo, dados de exemplo e páginas públicas geradas no servidor. Usa: [[ORM e Prisma]], [[Next.js]].
**Pronta quando:** a página mostra a receita com o JavaScript desligado.

### Etapa 2: escrever
Login, formulário com ingredientes dinâmicos e envio de foto. Usa: [[OAuth]], [[Formulários no React]], [[Upload de Arquivos]].
**Pronta quando:** uma pessoa não consegue editar a receita de outra nem chamando a rota direto.

### Etapa 3: achar e compartilhar
Busca por ingrediente, metadados e desempenho. Usa: [[Índices e EXPLAIN]], [[Performance Web]], [[HTML Semântico]].
**Pronta quando:** o link mostra foto e título no aplicativo de mensagens.

## Pronto quando

> [!todo] Pronto quando
> - a receita pública passa bem no Lighthouse, no celular;
> - apagar uma receita apaga também a foto;
> - há pelo menos dez receitas reais no ar.

## Como mostrar no portfólio

Encha de conteúdo de verdade: site vazio não convence ninguém. Explique no README quais páginas são geradas no servidor, quais no navegador e por quê.

## Conexões

**Tópicos usados:** [[Next.js]] · [[ORM e Prisma]] · [[Formulários no React]] · [[OAuth]] · [[Upload de Arquivos]] · [[Índices e EXPLAIN]] · [[Performance Web]] · [[HTML Semântico]] · **Relacionados:** [[Explorador do GitHub]], [[Loja com Pagamento]]
