---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Virtualização]]"
  - "[[HTTP]]"
proximo: "[[Endereços IP e Sub-redes]]"
relacionados:
  - "[[TCP e UDP]]"
  - "[[O que Acontece ao Digitar uma URL]]"
  - "[[Load Balancer e CDN]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# Camadas de Rede (TCP-IP e OSI)

> [!abstract] Por que isso importa
> Quando o site "não abre", o problema pode estar em lugares muito diferentes: o cabo, o Wi-Fi, o IP, o DNS, a porta fechada, o certificado, o código da API. O modelo de camadas é o mapa que organiza isso: cada protocolo mora numa camada e só conversa com as vizinhas. Com ele, você investiga de baixo pra cima em vez de chutar, e entende frases como "load balancer de camada 4" ou "isso é problema de camada 7".

**Ao final, você consegue:**
- descrever as quatro camadas do modelo TCP/IP e o que cada uma resolve;
- situar os protocolos que você usa (HTTP, TLS, TCP, UDP, IP, Wi-Fi) na camada certa;
- explicar o encapsulamento e relacioná-lo ao modelo OSI de 7 camadas.

## A carta dentro de envelopes

O gancho: você escreve uma **carta** (a mensagem HTTP). Coloca num **envelope com o nome da pessoa e o número do apartamento** (TCP, com a porta). Esse envelope vai dentro de um **envelope maior com o endereço do prédio** (IP). E o carteiro leva tudo num **caminhão** pela rua (Wi-Fi, cabo, fibra). Cada um só olha o próprio envelope: o caminhão não lê a carta, e quem lê a carta não sabe que caminhão a trouxe. No destino, cada camada abre o seu envelope e entrega o conteúdo pra de cima.

## As quatro camadas do TCP/IP

| Camada | Resolve | Protocolos | Endereço |
|---|---|---|---|
| **Aplicação** | o que o programa quer dizer | HTTP, DNS, SSH, SMTP, WebSocket (TLS fica entre esta e a de baixo) | URL, nome |
| **Transporte** | conversa entre **programas**: confiável ou rápida | TCP, UDP | porta (`:443`) |
| **Rede (Internet)** | levar de uma **máquina** a outra, através de várias redes | IP (v4 e v6), ICMP | endereço IP |
| **Enlace (acesso à rede)** | levar até o **próximo aparelho** no mesmo meio físico | Ethernet, Wi-Fi | endereço MAC |

Cada camada resolve um problema e confia na de baixo:
- O HTTP não sabe de perda de pacotes: o TCP garante a entrega.
- O TCP não sabe o caminho até o servidor: o IP cuida das rotas.
- O IP não sabe se é Wi-Fi ou fibra: o enlace cuida do meio.

## Encapsulamento

Na ida, cada camada coloca o seu cabeçalho na frente do que veio de cima; na volta, cada uma tira o seu:

```text
Aplicação:   [ GET /jogadores HTTP/1.1 ... ]
Transporte:  [TCP: porta 52344 → 443][ GET /jogadores ... ]
Rede:        [IP: 192.168.0.10 → 104.21.3.7][TCP ...][ GET ... ]
Enlace:      [Wi-Fi: MAC origem → MAC do roteador][IP ...][TCP ...][ GET ... ]
```

Repare no detalhe do enlace: o endereço MAC de destino é o do **roteador da sua casa**, não o do servidor. A camada de enlace só leva até o próximo aparelho; a cada salto pela internet, o envelope de fora é trocado, enquanto o IP de destino segue o mesmo.

## E o OSI de 7 camadas?

O **modelo OSI** é um modelo teórico mais antigo, com 7 camadas. Ele quase não é usado como protocolo, mas os **números** dele viraram vocabulário:

| OSI | Equivale no TCP/IP |
|---|---|
| 7 Aplicação, 6 Apresentação, 5 Sessão | Aplicação |
| 4 Transporte | Transporte |
| 3 Rede | Rede |
| 2 Enlace, 1 Física | Enlace |

Por isso você ouve:
- **"camada 7"**: coisas que entendem HTTP (um load balancer que roteia por URL, um WAF);
- **"camada 4"**: coisas que só veem IP e porta (um load balancer TCP) ([[Load Balancer e CDN]]);
- **"camada 3"**: roteadores e IPs.

> [!warning] Erro comum
> Debugar "de cima pra baixo" chutando: mexer no código da API quando o problema é o DNS, ou reinstalar o Node quando a porta está bloqueada no firewall. Use as camadas como checklist, **de baixo pra cima**: tem rede (`ping` no IP)? O nome resolve (`dig`)? A porta abre (`nc -zv host 443`)? O TLS fecha (`curl -v`)? Só então: o que o HTTP responde? ([[Ferramentas de Rede]])

## Resumo

- Camadas são envelopes dentro de envelopes: cada uma só lê o seu cabeçalho.
- Aplicação (HTTP, DNS), Transporte (TCP, UDP, portas), Rede (IP), Enlace (Wi-Fi, Ethernet, MAC).
- Cada camada confia na de baixo e resolve um problema só.
- O OSI tem 7 camadas; os números viraram vocabulário: L7 entende HTTP, L4 só IP e porta.
- Debugue de baixo pra cima: rede, nome, porta, TLS, HTTP.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Em que camada (TCP/IP) mora cada um: (a) HTTP; (b) a porta 5432; (c) o endereço `192.168.0.10`; (d) o Wi-Fi; (e) o DNS; (f) o UDP.
2. Por que o HTTP não precisa se preocupar com pacotes perdidos?
3. Um load balancer que manda `/api/*` pra um grupo de servidores e `/static/*` pra outro é de camada 4 ou 7? Por quê?
4. Na sua requisição até um servidor na Europa, o MAC de destino no seu Wi-Fi é o do servidor? Explique.
5. O site não abre. Em que ordem você investigaria, usando as camadas?

> [!success]- Gabarito
> 1. (a) aplicação; (b) transporte; (c) rede; (d) enlace; (e) aplicação; (f) transporte.
> 2. Porque roda sobre o TCP, que garante a entrega completa e em ordem, reenviando o que se perder.
> 3. Camada 7: ele precisa ler a URL, que é parte do HTTP.
> 4. Não: é o MAC do seu roteador. A camada de enlace só leva até o próximo aparelho; o IP de destino é que indica o servidor final.
> 5. Rede (tem conexão, `ping` num IP conhecido), DNS (o nome resolve), transporte (a porta abre), TLS (o certificado é aceito), aplicação (o que o servidor responde).

## Me teste

> [!question]- Quais são as quatro camadas do modelo TCP/IP?
> Aplicação, transporte, rede (internet) e enlace (acesso à rede).

> [!question]- O que é encapsulamento?
> Cada camada adiciona o próprio cabeçalho ao que recebeu da camada de cima, na ida; na volta, cada uma remove o seu e entrega o conteúdo pra cima.

> [!question]- O que significa dizer que um equipamento é "de camada 7"?
> Que ele entende o protocolo de aplicação (como o HTTP) e pode decidir com base em URL, headers ou cookies.

> [!question]- Em que camada o [[HTTP]] que você estudou se apoia pra ter entrega confiável?
> Na camada de transporte, no TCP, que garante entrega completa e em ordem.

> [!question]+ Em que camada ficam as portas, como a 443?
> - a) Aplicação
> - b) Transporte
> - c) Rede
> - d) Enlace
>
> > [!check]- Resposta
> > **b)** A porta identifica o programa na máquina, papel do TCP e do UDP. O IP (c) identifica a máquina.

## Conexões

**Antes:** [[Virtualização]], [[HTTP]] · **Depois:** [[Endereços IP e Sub-redes]] · **Relacionados:** [[TCP e UDP]], [[O que Acontece ao Digitar uma URL]], [[Load Balancer e CDN]]
