---
tipo: projeto
importancia: media
tempo: 2 semanas (1h por dia)
revisao: 20 min
pre-requisitos:
  - "[[Servidor HTTP com Node.js]]"
  - "[[WebSockets e SSE]]"
  - "[[PostgreSQL]]"
relacionados:
  - "[[Encurtador de Links]]"
  - "[[Chat em Tempo Real]]"
tags:
  - oficina/nivel-2
  - oficina/node
---

# Votação ao Vivo

> [!abstract] Por que isso importa
> Poucos projetos dão pra demonstrar na própria entrevista: você abre o link no telão, as pessoas votam no celular e as barras se mexem. Por trás, treina tempo real e contagem que não pode errar.

## O que você vai construir

Quem apresenta cria uma pergunta com opções e recebe um código curto e um QR Code. O público vota pelo celular, sem conta, e o resultado aparece ao vivo na tela grande. Servidor em Node e TypeScript, tela em React.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] criar votação com duas a seis opções e prazo opcional
- [ ] um voto por navegador, com troca permitida até o fim
- [ ] resultado ao vivo pra todas as telas abertas
- [ ] quem perde a conexão volta e vê o número certo
- [ ] encerrar mostra o resultado final e recusa votos novos
- [ ] tela de apresentação legível de longe

**Extras**
- [ ] perguntas em sequência, como num quiz
- [ ] nuvem de palavras com resposta aberta
- [ ] aguentar duas instâncias do servidor, com Redis avisando as duas

## A parte difícil

Decidir o que é "um voto por pessoa" sem login. Cookie se apaga, IP junta a sala inteira. Não existe resposta perfeita: escolha uma, diga o limite dela no README e garanta no banco, com uma restrição única.

## Etapas

### Etapa 1: votar
API, código curto e voto único garantido pelo banco. Usa: [[Chaves e Constraints]], [[REST]].
**Pronta quando:** cinquenta votos ao mesmo tempo somam cinquenta.

### Etapa 2: ao vivo
Enviar o resultado por SSE, com reconexão. Usa: [[WebSockets e SSE]], [[Event Loop]].
**Pronta quando:** derrubar o servidor e subir de novo atualiza as telas sozinho.

### Etapa 3: as duas telas
Celular pra votar, telão pra mostrar. Usa: [[Design Responsivo]], [[Acessibilidade (a11y)]].
**Pronta quando:** uma votação inteira acontece sem ninguém explicar nada.

## Pronto quando

> [!todo] Pronto quando
> - um teste de carga com duzentas conexões está no README;
> - as barras têm número, não só cor e tamanho;
> - dá pra criar uma votação e votar em menos de trinta segundos.

## Como mostrar no portfólio

Leve pra entrevista e use. No README, justifique SSE em vez de WebSocket: o resultado só vai do servidor pra tela, e o navegador reconecta sozinho.

## Conexões

**Tópicos usados:** [[Servidor HTTP com Node.js]] · [[WebSockets e SSE]] · [[PostgreSQL]] · [[Chaves e Constraints]] · [[REST]] · [[Event Loop]] · [[Design Responsivo]] · [[Acessibilidade (a11y)]] · **Relacionados:** [[Encurtador de Links]], [[Chat em Tempo Real]]
