---
tipo: projeto
importancia: media
tempo: 5 semanas (1h por dia)
revisao: 40 min
pre-requisitos:
  - "[[Quadro Kanban]]"
  - "[[WebSockets e SSE]]"
  - "[[Transações e ACID]]"
relacionados:
  - "[[Chat em Tempo Real]]"
  - "[[Votação ao Vivo]]"
tags:
  - oficina/nivel-3
  - oficina/react
---

# Quadro Kanban Colaborativo

> [!abstract] Por que isso importa
> É a continuação do [[Quadro Kanban]] do Nível 1, agora com várias pessoas mexendo ao mesmo tempo. Evoluir um projeto antigo sem jogar fora conta uma história que projeto novo não conta: você manteve código seu.

## O que você vai construir

O mesmo quadro, com contas, quadros compartilhados e edição simultânea. Cada mudança aparece nas outras telas em instantes, com o cursor e o nome de quem está mexendo. Como as mudanças do Nível 1 já são ações passadas a um reducer, elas viram as mensagens da rede.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] contas, quadros e convite com papel de leitura ou edição
- [ ] mover e editar aparecem nas outras telas na hora
- [ ] dois movimentos ao mesmo tempo terminam iguais pra todo mundo
- [ ] a tela responde antes do servidor e corrige se for recusada
- [ ] desfazer desfaz só o que a própria pessoa fez
- [ ] ordem dos cartões sem renumerar a coluna inteira

**Extras**
- [ ] comentários e menções
- [ ] trabalhar sem internet e juntar depois
- [ ] linha do tempo que reproduz o quadro

## A parte difícil

Concordar sobre a ordem. Sem uma decisão central, duas telas podem mostrar ordens diferentes pra sempre. O caminho mais simples é o servidor numerar as ações e todas as telas aplicarem na mesma sequência, refazendo por cima o que ainda não foi confirmado.

## Etapas

### Etapa 1: quadro no servidor
Levar o reducer pra um pacote compartilhado e salvar as ações. Usa: [[Módulos ES (import e export)]], [[PostgreSQL]].
**Pronta quando:** a tela e o servidor chegam ao mesmo estado a partir das mesmas ações.

### Etapa 2: ao vivo
Numerar, transmitir e retomar depois de cair. Usa: [[WebSockets e SSE]], [[Event Driven e CQRS]].
**Pronta quando:** um teste com ações sorteadas em três telas termina com as três iguais.

### Etapa 3: resposta imediata
Aplicar antes da confirmação e refazer quando recusar. Usa: [[Estado Global no React]], [[Race Condition]].
**Pronta quando:** com meio segundo de atraso na rede, arrastar continua fluido.

### Etapa 4: pessoas e acesso
Convites, papéis, presença e deploy. Usa: [[Autorização e RBAC]], [[Deploy]].
**Pronta quando:** quem só lê não altera, nem mandando a mensagem na mão.

## Pronto quando

> [!todo] Pronto quando
> - o teste de convergência roda na CI;
> - as regras do Nível 1 continuam com os mesmos testes passando;
> - duas pessoas usam a demonstração ao mesmo tempo sem combinar nada.

## Como mostrar no portfólio

Mostre os dois repositórios, ou as duas versões, e o que mudou entre eles. Um GIF com duas janelas lado a lado explica o resto.

## Conexões

**Tópicos usados:** [[Quadro Kanban]] · [[WebSockets e SSE]] · [[Transações e ACID]] · [[Módulos ES (import e export)]] · [[PostgreSQL]] · [[Event Driven e CQRS]] · [[Estado Global no React]] · [[Race Condition]] · [[Autorização e RBAC]] · [[Deploy]] · **Relacionados:** [[Chat em Tempo Real]], [[Votação ao Vivo]]
