---
tipo: projeto
importancia: alta
tempo: 5 semanas (1h por dia)
revisao: 40 min
pre-requisitos:
  - "[[WebSockets e SSE]]"
  - "[[Autenticação]]"
  - "[[Redis]]"
  - "[[Votação ao Vivo]]"
relacionados:
  - "[[Quadro Kanban Colaborativo]]"
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - oficina/nivel-3
  - oficina/node
---

# Chat em Tempo Real

> [!abstract] Por que isso importa
> Chat que funciona em duas abas do mesmo computador é exercício. Chat que aguenta celular entrando no elevador, servidor reiniciando e mensagem fora de ordem é engenharia, e é fácil de mostrar.

## O que você vai construir

Um chat com salas e conversas diretas: servidor em Node e TypeScript com WebSocket, PostgreSQL pras mensagens, Redis pra ligar mais de um servidor e tela em React. A mensagem aparece na hora, com o estado dela: *enviando, enviada, lida*.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] salas e conversas diretas, com permissão conferida no servidor
- [ ] mensagem aparece na hora e é confirmada depois; se falhar, dá pra reenviar
- [ ] reconectar busca só o que faltou, sem buraco e sem repetição
- [ ] histórico carregado aos poucos, sem a tela pular
- [ ] quem está online e quem está digitando
- [ ] funciona com dois servidores ao mesmo tempo
- [ ] limite de mensagens por pessoa

**Extras**
- [ ] anexos com pré-visualização
- [ ] busca no histórico
- [ ] notificação do navegador

## A parte difícil

Entrega sem repetir. A conexão cai depois do envio e antes da confirmação, e o navegador não sabe se chegou. A saída é o navegador criar o identificador da mensagem: reenviar o mesmo identificador não cria outra.

## Etapas

### Etapa 1: uma sala
Conexão autenticada, protocolo tipado e mensagens salvas. Usa: [[WebSockets e SSE]], [[Union Types e Narrowing]].
**Pronta quando:** mensagem fora do formato é recusada sem derrubar a conexão.

### Etapa 2: rede ruim
Identificador do navegador, fila local e retomada. Usa: [[Retry, Timeout e Fallback]], [[Filas]].
**Pronta quando:** cortar a rede por trinta segundos não perde nem repete nada.

### Etapa 3: dois servidores
Redis avisando todos, presença com prazo. Usa: [[Redis]], [[Escalabilidade e Disponibilidade]].
**Pronta quando:** duas pessoas em servidores diferentes conversam.

### Etapa 4: medir e publicar
Teste de carga, métricas e deploy sem derrubar conversa. Usa: [[Observabilidade]], [[Rollback e Estratégias de Deploy]].
**Pronta quando:** o README diz quantas conexões aguentou e onde começou a falhar.

## Pronto quando

> [!todo] Pronto quando
> - um teste automatizado corta a conexão no meio e confere a conversa;
> - reiniciar um servidor não exige recarregar a página;
> - há uma sala pública de demonstração, com limite de uso.

## Como mostrar no portfólio

Grave um vídeo curto: duas janelas, a rede de uma desligada e religada, e a conversa se completando. Traga o número do teste de carga, inclusive o ponto em que quebrou.

## Conexões

**Tópicos usados:** [[WebSockets e SSE]] · [[Autenticação]] · [[Redis]] · [[Votação ao Vivo]] · [[Union Types e Narrowing]] · [[Retry, Timeout e Fallback]] · [[Filas]] · [[Escalabilidade e Disponibilidade]] · [[Observabilidade]] · [[Rollback e Estratégias de Deploy]] · **Relacionados:** [[Quadro Kanban Colaborativo]], [[Plataforma de Matchmaking para Duos em Jogos]]
