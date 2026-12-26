---
tipo: projeto
importancia: baixa
tempo: 1 semana (1h por dia)
revisao: 15 min
pre-requisitos:
  - "[[Matrizes]]"
  - "[[BFS (Busca em Largura)]]"
  - "[[Estado e Hooks]]"
relacionados:
  - "[[Quadro Kanban]]"
  - "[[Comparador de Textos]]"
tags:
  - oficina/nivel-1
  - oficina/react
---

# Campo Minado

> [!abstract] Por que isso importa
> Todo mundo conhece as regras, então o recrutador entende o projeto em dois segundos e sobra atenção pro código. Abrir uma área vazia é uma busca em largura de verdade, com efeito que se vê na tela.

## O que você vai construir

O jogo clássico em React e TypeScript: três dificuldades, bandeiras, cronômetro e recorde. O primeiro clique nunca é mina, e o mesmo código de partida gera sempre o mesmo tabuleiro, pra duas pessoas disputarem no mesmo mapa.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] primeiro clique sempre seguro
- [ ] abrir uma casa vazia abre a região inteira
- [ ] bandeira com o botão direito, com toque longo e pelo teclado
- [ ] partida reproduzível por um código na URL
- [ ] regras num módulo puro, testado sem tela

**Extras**
- [ ] abrir os vizinhos ao clicar num número já resolvido
- [ ] gerar só tabuleiros que se resolvem sem chute
- [ ] ranking da partida do dia

## A parte difícil

Sortear com repetição controlada. `Math.random` não aceita semente, então o sorteio precisa de um gerador pequeno, escrito por você, que parta do código da partida.

## Etapas

### Etapa 1: o tabuleiro
Gerar as minas a partir da semente e contar vizinhos. Usa: [[Matrizes]], [[Estruturas de Repetição]].
**Pronta quando:** a mesma semente dá o mesmo tabuleiro nos testes.

### Etapa 2: as jogadas
Abrir, marcar, ganhar e perder, com a abertura em região. Usa: [[BFS (Busca em Largura)]], [[Union Types e Narrowing]].
**Pronta quando:** uma área vazia de 30 por 16 abre de uma vez, sem estourar a pilha.

### Etapa 3: a tela
Grade, teclado, cronômetro e recorde. Usa: [[Acessibilidade (a11y)]], [[Web Storage]].
**Pronta quando:** dá pra ganhar uma partida sem o mouse.

## Pronto quando

> [!todo] Pronto quando
> - as regras passam nos testes sem abrir o navegador;
> - funciona no celular, com toque longo pra bandeira;
> - mandar o link abre o mesmo tabuleiro pra outra pessoa.

## Como mostrar no portfólio

Coloque o jogo aberto na página do projeto, sem tela inicial. No README, explique por que a abertura usa fila em vez de recursão.

## Conexões

**Tópicos usados:** [[Matrizes]] · [[BFS (Busca em Largura)]] · [[Estado e Hooks]] · [[Estruturas de Repetição]] · [[Union Types e Narrowing]] · [[Acessibilidade (a11y)]] · [[Web Storage]] · **Relacionados:** [[Quadro Kanban]], [[Comparador de Textos]]
