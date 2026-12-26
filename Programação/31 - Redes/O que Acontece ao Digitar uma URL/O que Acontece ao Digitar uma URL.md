---
tipo: nota
importancia: media
tempo: 40 min
revisao: 15 min
pre-requisitos:
  - "[[Ferramentas de Rede]]"
  - "[[HTTPS e TLS]]"
proximo: "[[Binário e Hexadecimal]]"
relacionados:
  - "[[DNS]]"
  - "[[Performance Web]]"
  - "[[Load Balancer e CDN]]"
  - "[[Entrevistas Técnicas]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# O que Acontece ao Digitar uma URL

> [!abstract] Por que isso importa
> "O que acontece quando você digita `google.com` e aperta Enter?" é uma das perguntas de entrevista mais clássicas da área, porque não tem fundo: dá pra responder em uma frase ou em uma hora. Ela costura tudo do bloco de redes com o que você sabe de back e de front. Esta nota é a revisão final: a viagem inteira, do teclado até a página na tela, com cada parada ligada à nota que a explica.

**Ao final, você consegue:**
- narrar a viagem completa de uma requisição, em ordem;
- dizer em que etapa cada nota do bloco de redes entra;
- ajustar a profundidade da resposta numa entrevista.

## A entrega de uma pizza

O gancho: pedir uma pizza pelo telefone tem as mesmas etapas. Você **procura o número** da pizzaria (DNS). **Liga** e espera alguém atender (TCP). Confirma que é **mesmo a pizzaria** e não um trote (TLS). **Faz o pedido** (HTTP). A cozinha **prepara**, talvez com ingredientes de outros lugares (servidor, banco, cache). O motoboy **entrega** (resposta). E você **monta o prato** (o navegador renderiza).

## A viagem, em 8 paradas

**1. O navegador entende o que você digitou.** É uma URL ou uma busca? Completa pra `https://duos.app/`. Se você já visitou e o site usa HSTS, ele vai direto pro HTTPS, sem passar pelo HTTP ([[Cabeçalhos de Segurança]]). Antes de tudo, confere o próprio cache: talvez nem precise da rede ([[Cache]]).

**2. DNS: qual o IP?** Cache do navegador, do sistema, do resolvedor; se ninguém sabe, a cadeia raiz → TLD → autoritativo. Resposta: `76.76.21.21` ([[DNS]]).

**3. TCP: abrir a conexão.** O aperto de mão de três vias com a porta 443: uma ida e volta ([[TCP e UDP]]). (No HTTP/3, isso e o TLS viram um passo só sobre UDP, [[Versões do HTTP]].)

**4. TLS: provar a identidade e combinar a chave.** O servidor manda o certificado, o navegador confere a cadeia até uma raiz confiável e o nome do domínio, e os dois combinam a chave da sessão ([[HTTPS e TLS]]).

**5. HTTP: o pedido.** `GET / HTTP/2`, com `Host`, cookies, `Accept-Encoding` e afins ([[HTTP]]).

**6. A infraestrutura do outro lado.** A requisição provavelmente cai num **CDN**: se o HTML ou o arquivo está em cache na borda, a resposta sai dali. Se não, vai à origem, passando por um **load balancer** que escolhe uma instância saudável ([[Load Balancer e CDN]]), muitas vezes por um **proxy reverso** ([[Nginx e Proxy Reverso]]).

**7. O servidor responde.** A aplicação roda os middlewares (sessão, rate limit), o controller chama o service, que consulta o cache e o banco, e devolve `200 OK` com o HTML (ou o JSON, numa chamada de API), comprimido, com headers de cache ([[MVC e Arquitetura em Camadas]]).

**8. O navegador monta a página.**
- Lê o HTML e monta a árvore do documento (o DOM); encontra o CSS e monta as regras de estilo;
- encontra `<script>`, `<link>`, `<img>` e dispara **mais requisições** (que reaproveitam a conexão, graças ao HTTP/2);
- calcula o layout (onde fica cada coisa), pinta os pixels e compõe as camadas na tela;
- roda o JavaScript: numa SPA, o React monta a interface e faz as chamadas à API, cada uma repetindo as paradas 5 a 7 ([[Performance Web]]).

```text
Enter → cache? → DNS → TCP → TLS → HTTP → CDN / LB / proxy → app → cache / banco → resposta
      → HTML → DOM + CSS → mais requisições → layout → pintura → JavaScript → tela
```

## Ajustando a profundidade

Numa entrevista, comece pelo **mapa** (as 8 paradas em uma ou duas frases cada), e pergunte ou observe onde o entrevistador quer aprofundar. Algumas escolhas que mostram maturidade:
- mencionar os **caches** em cada etapa (navegador, DNS, CDN, aplicação);
- mencionar o **custo das idas e voltas** (por que reaproveitar conexões e usar CDN);
- ligar a parte de front ao que atrasa a pintura (CSS e JS bloqueantes).

> [!warning] Erro comum
> Despejar tudo de uma vez, com detalhes de cada byte do TLS, e não chegar à renderização; ou o contrário, responder "o DNS acha o servidor e ele devolve a página". A pergunta testa se você tem o **mapa inteiro** e se sabe **aprofundar onde pedirem**. Mapa primeiro, profundidade depois ([[Entrevistas Técnicas]]).

## Resumo

- A viagem é o pedido da pizza: achar o número, ligar, confirmar quem é, pedir, preparar, entregar, montar o prato.
- Navegador e cache → DNS → TCP → TLS → HTTP → CDN, load balancer e proxy → aplicação, cache e banco → resposta.
- O navegador monta o DOM e o CSS, dispara as requisições dos recursos, faz layout, pinta e roda o JS.
- Caches em todas as etapas, e idas e voltas custam caro: daí CDN, keep-alive e HTTP/2.
- Na entrevista: o mapa inteiro primeiro, profundidade onde pedirem.

## Pratique

**Onde fazer:** no papel ou de cabeça, com um cronômetro; não sobra código.

### Exercícios

1. Escreva a resposta da pergunta em 8 linhas, uma por parada, sem consultar a nota.
2. Fale a resposta em voz alta em 2 minutos (cronometre). Depois, escolha uma parada e fale 3 minutos só dela.
3. Com `curl -w` (de [[Ferramentas de Rede]]), meça as etapas de um site que você usa e relacione cada tempo com uma parada.
4. Quais paradas são puladas na segunda visita a um site, dentro de poucos minutos? Por quê?
5. Em que paradas um CDN e o HTTP/2 economizam tempo?

> [!success]- Gabarito
> 1. Navegador (completa a URL, HSTS, cache) → DNS → TCP → TLS → requisição HTTP → CDN, balanceador e proxy → aplicação, cache e banco → resposta e renderização (DOM, CSS, recursos, layout, pintura, JS).
> 2. Uma boa resposta de 2 minutos passa por todas as paradas em uma ou duas frases; o aprofundamento cobre a etapa com detalhes (por exemplo, os três níveis do DNS e os caches).
> 3. `time_namelookup` é o DNS; `time_connect`, o TCP; `time_appconnect`, o TLS; `time_starttransfer`, a requisição e o processamento no servidor; o restante, a transferência.
> 4. O DNS (em cache), muitas vezes o TCP e o TLS (conexão reaproveitada) e o download de arquivos com cache HTTP válido.
> 5. O CDN encurta as idas e voltas das paradas 3 a 6 (servindo de perto); o HTTP/2 evita abrir várias conexões na parada 8, quando o navegador busca os recursos.

## Me teste

> [!question]- Quais as etapas de rede, em ordem, antes da primeira requisição HTTP ser enviada?
> Resolução DNS, conexão TCP (aperto de mão) e aperto de mão TLS.

> [!question]- Onde o cache aparece ao longo da viagem?
> No navegador (HTTP e DNS), no sistema, no resolvedor DNS, no CDN e na aplicação (Redis, banco).

> [!question]- O que o navegador faz depois de receber o HTML?
> Monta o DOM, lê o CSS, busca os recursos referenciados, calcula o layout, pinta a tela e executa o JavaScript.

> [!question]- Em que parada o certificado visto em [[HTTPS e TLS]] é conferido, e o que acontece se ele for inválido?
> No aperto de mão TLS, antes de qualquer HTTP; se for inválido, o navegador interrompe e mostra o aviso de segurança.

> [!question]+ Qual destas etapas acontece primeiro?
> - a) O aperto de mão TLS
> - b) A resolução DNS
> - c) A conexão TCP
> - d) O envio do `GET /`
>
> > [!check]- Resposta
> > **b)** Sem o IP, não há com quem abrir a conexão. A ordem é DNS, TCP, TLS, HTTP.

## Conexões

**Antes:** [[Ferramentas de Rede]], [[HTTPS e TLS]] · **Depois:** [[Binário e Hexadecimal]] · **Relacionados:** [[DNS]], [[Performance Web]], [[Load Balancer e CDN]], [[Entrevistas Técnicas]]
