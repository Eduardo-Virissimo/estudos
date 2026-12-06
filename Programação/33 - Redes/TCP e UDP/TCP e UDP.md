---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[DNS]]"
  - "[[Camadas de Rede (TCP-IP e OSI)]]"
proximo: "[[HTTPS e TLS]]"
relacionados:
  - "[[WebSockets e SSE]]"
  - "[[Versões do HTTP]]"
  - "[[Connection Pooling]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# TCP e UDP

> [!abstract] Por que isso importa
> Quase tudo que você faz como dev web roda sobre TCP: HTTP, conexões com o Postgres e o Redis, SSH, WebSockets. Um pouco roda sobre UDP: DNS, jogos online, chamadas de vídeo, HTTP/3. Entender a diferença explica por que abrir uma conexão nova custa caro (e por isso existem pools e keep-alive), o que é uma porta, e por que um jogo prefere perder um pacote a esperar por ele.

**Ao final, você consegue:**
- explicar o que o TCP garante e o que o UDP não garante;
- explicar portas e o aperto de mão de três vias;
- escolher entre TCP e UDP conforme o tipo de aplicação.

## A carta registrada e o panfleto

O gancho:
- O **TCP** é a **carta registrada com aviso de recebimento**: antes de mandar, você confirma que a pessoa está em casa; cada carta é numerada; se uma se perde, ela é reenviada; e o destinatário as lê na ordem certa. Confiável, mas mais lento.
- O **UDP** é **jogar panfletos**: você só manda. Não confirma, não numera, não reenvia. Alguns se perdem, alguns chegam fora de ordem, e tudo bem: é muito mais rápido.

## Portas

O IP leva até a **máquina**; a **porta** leva até o **programa** dentro dela. Uma conexão é identificada por quatro coisas: IP e porta de origem, IP e porta de destino.

| Porta | Serviço |
|---|---|
| 22 | SSH |
| 53 | DNS (UDP, e TCP pra respostas grandes) |
| 80 / 443 | HTTP / HTTPS |
| 5432 | PostgreSQL |
| 6379 | Redis |
| 3000, 5173, 8080 | servidores de desenvolvimento |

A porta de origem do cliente é aleatória (`52344`), escolhida pelo sistema. Só um programa pode escutar numa porta por vez: daí o erro `EADDRINUSE` quando você sobe a API duas vezes.

## TCP: o que ele garante

**1. Conexão, com o aperto de mão de três vias** (*three-way handshake*):

```text
cliente ── SYN ──────────▶ servidor     "quero conversar"
cliente ◀── SYN-ACK ────── servidor     "ok, eu também"
cliente ── ACK ──────────▶ servidor     "combinado"
           (só agora os dados começam a ir)
```

**2. Entrega confiável e em ordem**: cada pedaço tem um número de sequência; o receptor confirma o que recebeu, e o que não for confirmado é reenviado. A aplicação recebe um fluxo de bytes contínuo, na ordem certa.

**3. Controle de fluxo e de congestionamento**: o TCP desacelera quando o receptor ou a rede não dão conta, e acelera aos poucos quando estão livres.

O preço: o aperto de mão custa **uma ida e volta** inteira antes de qualquer dado (e com TLS, mais idas e voltas, [[HTTPS e TLS]]). Com o servidor do outro lado do mundo, são 150 ms ou mais só pra começar. Por isso:
- o HTTP reaproveita conexões (*keep-alive*) e o HTTP/2 manda várias requisições numa conexão só ([[Versões do HTTP]]);
- os bancos usam **pool de conexões**: abrir uma por consulta seria lento demais ([[Connection Pooling]]).

E tem um efeito colateral: se um pacote se perde, os que vieram depois **esperam** ele ser reenviado, mesmo que já tenham chegado (*head-of-line blocking*).

## UDP: só manda

O UDP não tem conexão, nem confirmação, nem ordem. Cada mensagem vai sozinha. Em troca: **zero espera** pra começar e nenhum atraso por reenvio.

Faz sentido quando **o dado velho não serve mais**:
- **jogo online**: a posição do jogador de 100 ms atrás já não importa; melhor a próxima atualização do que o reenvio da antiga;
- **chamada de voz e vídeo**: um pedacinho perdido é um chiado; esperar o reenvio seria um travamento;
- **DNS**: uma pergunta e uma resposta pequenas; se se perder, pergunta de novo.

O HTTP/3 roda sobre o **QUIC**, um protocolo que usa UDP por baixo e implementa a confiabilidade por conta própria, sem o bloqueio da fila do TCP.

> [!warning] Erro comum
> Achar que "UDP é mais rápido, então é melhor". Pra quase toda aplicação web (uma API, um chat, um upload), você **precisa** de tudo que chegue inteiro e em ordem; com UDP, você teria que reimplementar isso tudo, e provavelmente pior. TCP é o padrão; UDP é escolha consciente pra tempo real tolerante a perda.

## Resumo

- TCP é a carta registrada: conexão, entrega confiável e em ordem, controle de congestionamento.
- UDP é o panfleto: sem conexão, sem garantia, sem espera.
- A porta identifica o programa; só um programa escuta numa porta (`EADDRINUSE`).
- O aperto de mão do TCP custa uma ida e volta; por isso keep-alive, HTTP/2 e pools de conexão.
- UDP pra tempo real em que dado velho não serve (jogos, voz, DNS); TCP pra todo o resto.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. TCP ou UDP? (a) a API do Duos; (b) a posição dos jogadores num jogo de tiro; (c) uma consulta DNS; (d) o upload de um avatar; (e) uma chamada de vídeo; (f) o chat de mensagens do Duos.
2. Desenhe o aperto de mão de três vias e explique por que ele custa uma ida e volta antes dos dados.
3. A API está num servidor com 100 ms de ida e volta. Abrir uma conexão TCP + TLS 1.3 nova por requisição custa quanto, só de espera, antes do primeiro byte da resposta? Como evitar?
4. Você roda `npm run dev` e aparece `EADDRINUSE: address already in use :::3000`. O que significa e como resolver?
5. Por que um jogo prefere perder um pacote a esperar pelo reenvio?

> [!success]- Gabarito
> 1. (a) TCP; (b) UDP; (c) UDP; (d) TCP; (e) UDP; (f) TCP.
> 2. SYN do cliente, SYN-ACK do servidor, ACK do cliente; o cliente só pode mandar dados depois de receber o SYN-ACK, ou seja, depois de uma viagem de ida e volta completa.
> 3. Cerca de 200 ms (uma ida e volta do TCP e uma do TLS 1.3) antes de mandar a requisição, mais 100 ms da própria requisição. Evita-se reaproveitando a conexão (keep-alive, HTTP/2).
> 4. Já existe um programa escutando na porta 3000 (provavelmente outra instância da API). Encerre o processo antigo ou use outra porta.
> 5. Porque a informação atrasada já está velha: a posição de 100 ms atrás não serve; o próximo pacote, com a posição atual, é mais útil que o reenvio.

## Me teste

> [!question]- O que o TCP garante que o UDP não garante?
> Conexão estabelecida, entrega confiável (com reenvio do que se perde), ordem dos dados e controle de congestionamento.

> [!question]- Pra que serve uma porta?
> Pra identificar o programa dentro da máquina; o IP leva até a máquina, e a porta, até o processo certo.

> [!question]- Por que reaproveitar conexões TCP melhora a performance?
> Porque cada conexão nova custa o aperto de mão (e o TLS) antes de qualquer dado, com idas e voltas extras.

> [!question]- Por que o [[Connection Pooling]] do banco existe, segundo o custo do TCP?
> Porque abrir uma conexão TCP (e autenticar no banco) a cada consulta seria lento; o pool mantém conexões abertas e as reaproveita.

> [!question]+ Qual destes é o melhor uso de UDP?
> - a) Transferir um arquivo de backup
> - b) Enviar a posição dos jogadores em tempo real num jogo online
> - c) Consultar a API REST do Duos
> - d) Conectar ao PostgreSQL
>
> > [!check]- Resposta
> > **b)** Os dados ficam velhos rápido, e perder um é melhor do que esperar o reenvio. Os outros precisam chegar inteiros e em ordem.

## Conexões

**Antes:** [[DNS]], [[Camadas de Rede (TCP-IP e OSI)]] · **Depois:** [[HTTPS e TLS]] · **Relacionados:** [[WebSockets e SSE]], [[Versões do HTTP]], [[Connection Pooling]]
