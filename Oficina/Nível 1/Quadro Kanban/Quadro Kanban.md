---
tipo: projeto
importancia: alta
tempo: 1 semana (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Estado e Hooks]]"
  - "[[Componentes e Props]]"
  - "[[Vite]]"
relacionados:
  - "[[Encurtador de Links]]"
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - oficina/nivel-1
  - oficina/kanban
---

# Quadro Kanban

> [!abstract] Por que isso importa
> Lista de tarefas todo iniciante tem. Um quadro em que dá pra arrastar, usar só o teclado, desfazer e recarregar sem perder nada mostra outra coisa: controle de estado, que é onde a maioria dos front-ends se complica.

## O que você vai construir

Um quadro com três colunas, *A fazer*, *Fazendo* e *Feito*, em React e TypeScript. Os cartões são criados, movidos e removidos, tudo fica salvo no navegador, e qualquer mudança pode ser desfeita. Não há servidor, então a hospedagem é gratuita e o recrutador abre com um clique.

A regra que organiza o projeto: **toda mudança passa por uma função pura**. A tela só desenha o estado e avisa o que a pessoa fez.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] criar, mover e remover cartões
- [ ] mover com o mouse **e** com o teclado, sem perder o foco
- [ ] desfazer e refazer
- [ ] recarregar a página mantém o quadro; dado corrompido não quebra a tela
- [ ] regras testadas sem abrir o navegador
- [ ] funciona numa tela estreita

**Extras**
- [ ] editar o título com duplo clique, com Esc pra cancelar
- [ ] arrastar no celular (o arrastar nativo do navegador não cobre toque)
- [ ] atalhos Ctrl+Z e Ctrl+Shift+Z
- [ ] limite de cartões em *Fazendo*
- [ ] exportar e importar o quadro em JSON
- [ ] várias pessoas no mesmo quadro, com as mudanças chegando na hora por [[WebSockets e SSE|WebSocket]]

## Etapas

1. [[Kanban 1 - O Estado do Quadro]]: os dados e as mudanças, sem tela.
2. [[Kanban 2 - A Tela]]: componentes, formulário e o quadro salvo.
3. [[Kanban 3 - Arrastar, Teclado e Desfazer]]: mover de dois jeitos e voltar atrás.

## Pronto quando

> [!todo] Pronto quando
> - os requisitos obrigatórios estão marcados;
> - `npm test` e `npm run build` passam num clone novo;
> - dá pra criar, mover, desfazer e remover sem tocar no mouse;
> - está publicado, com pelo menos **dois extras** feitos.

## Como mostrar no portfólio

Um GIF de cinco segundos no alto do README, arrastando e desfazendo, vale mais que três parágrafos. Conte uma decisão com o motivo: por que o arrastar foi feito sem biblioteca, ou por que o histórico guarda o quadro inteiro. Na entrevista, comece mostrando o uso pelo teclado: quase ninguém faz.

## Conexões

**Antes:** [[Estado e Hooks]], [[Componentes e Props]], [[Vite]] · **Relacionados:** [[Encurtador de Links]], [[Gerenciador de Tarefas Profissional]]
