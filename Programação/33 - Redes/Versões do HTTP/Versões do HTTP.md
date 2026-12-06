---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[HTTPS e TLS]]"
  - "[[HTTP]]"
proximo: "[[Load Balancer e CDN]]"
relacionados:
  - "[[TCP e UDP]]"
  - "[[Performance Web]]"
  - "[[Nginx e Proxy Reverso]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# Versões do HTTP

> [!abstract] Por que isso importa
> O HTTP que você estudou (métodos, status, headers) é o mesmo nas três versões em uso. O que muda é **como** as mensagens viajam pela rede, e isso explica truques antigos de performance que hoje atrapalham, por que o HTTP/2 deixou sites com muitos arquivos mais rápidos, e por que o HTTP/3 trocou o TCP pelo UDP. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o problema de uma requisição por vez do HTTP/1.1;
- explicar como o HTTP/2 multiplexa várias requisições numa conexão;
- explicar por que o HTTP/3 usa QUIC sobre UDP.

## O caixa do supermercado

O gancho:
- **HTTP/1.1** é um caixa que atende **um cliente por vez**. Se o da frente está com o carrinho cheio, todos esperam. Pra andar mais rápido, o mercado abre **até 6 caixas** por cliente (6 conexões por domínio).
- **HTTP/2** é um caixa que passa os itens de **vários clientes intercalados** na mesma esteira: um item de cada, sem esperar ninguém terminar. Uma conexão só, muitos pedidos ao mesmo tempo. Mas se a **esteira** emperra (um pacote TCP se perde), param todos.
- **HTTP/3** dá a cada cliente **a sua própria esteirinha** dentro do mesmo caixa: se uma emperra, as outras continuam.

## HTTP/1.1: uma por vez

Numa conexão HTTP/1.1, uma resposta precisa terminar antes da próxima começar. Uma página com 80 arquivos (JS, CSS, imagens) fica na fila. Os navegadores abrem até 6 conexões por domínio, mas cada uma custa o aperto de mão do TCP e do TLS ([[TCP e UDP]]).

Daí surgiram os **truques da época**: juntar todo o JS num arquivo só, juntar ícones numa imagem gigante (*sprites*), espalhar arquivos por vários subdomínios pra ganhar mais conexões. Eram gambiarras pra contornar a fila.

## HTTP/2: várias numa conexão

O HTTP/2 mantém o mesmo significado (métodos, status, headers), mas muda o transporte:
- **Multiplexação**: as mensagens viram pedaços (*frames*) numerados por fluxo; muitas requisições e respostas viajam intercaladas numa **única conexão**.
- **Formato binário**: em vez de texto, mais eficiente de processar.
- **Compressão de headers** (HPACK): os mesmos headers repetidos (cookies, user-agent) não são reenviados por inteiro a cada requisição.

Com isso, os truques do HTTP/1.1 viraram **contraproducentes**: um arquivo JS gigante invalida todo o cache a cada mudança pequena, e vários domínios impedem o reaproveitamento da conexão. Hoje, dividir o código em pedaços menores é bom ([[Lazy Loading]]).

O limite: tudo continua sobre **um TCP**. Se um pacote se perde, o TCP segura **todos** os fluxos até o reenvio chegar (o bloqueio da cabeça da fila).

## HTTP/3: QUIC sobre UDP

O HTTP/3 roda sobre o **QUIC**, um protocolo de transporte construído sobre UDP, que faz o que o TCP fazia (confiabilidade, ordem, controle de congestionamento), mas **por fluxo**:
- um pacote perdido só atrasa o fluxo dele, não os outros;
- o aperto de mão do transporte e o do TLS 1.3 são **um só** (uma ida e volta), e conexões repetidas podem até mandar dados na primeira mensagem;
- a conexão sobrevive à **troca de rede** (sair do Wi-Fi pro 4G), porque é identificada por um id, e não pelo IP e porta.

O ganho é maior em redes ruins: celular, Wi-Fi instável, longas distâncias.

## Na prática

Você raramente configura isso no código: o navegador e o servidor negociam a melhor versão sozinhos. Quem fala HTTP/2 e HTTP/3 com o navegador costuma ser o **CDN ou o proxy reverso** (Cloudflare, Nginx, a plataforma de deploy); por trás, ele pode falar HTTP/1.1 com a sua API Express sem problema ([[Nginx e Proxy Reverso]]).

> [!warning] Erro comum
> Manter os truques do HTTP/1.1 num site moderno: um único `bundle.js` de 3 MB, sprites gigantes, assets em `static1.`, `static2.`, `static3.`. Com HTTP/2 e HTTP/3, arquivos menores e separados por rota cacheiam melhor e carregam em paralelo na mesma conexão. Confira a versão usada na coluna *Protocol* da aba Network das DevTools (`h2`, `h3`).

## Resumo

- O significado do HTTP é o mesmo nas três versões; muda o transporte.
- HTTP/1.1 é o caixa de um cliente por vez: fila, até 6 conexões, truques de juntar arquivos.
- HTTP/2 multiplexa várias requisições numa conexão, com formato binário e headers comprimidos.
- HTTP/3 usa QUIC sobre UDP: sem bloqueio entre fluxos, aperto de mão mais curto, sobrevive à troca de rede.
- Os truques do HTTP/1.1 hoje atrapalham; o CDN ou proxy costuma negociar as versões novas por você.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Abra as DevTools em três sites grandes, aba Network, e ative a coluna *Protocol*. Quais versões aparecem?
2. Por que juntar todo o JavaScript num arquivo só era bom no HTTP/1.1 e hoje é ruim?
3. Explique o bloqueio da cabeça da fila no HTTP/2, e por que o HTTP/3 não o tem.
4. Por que o HTTP/3 ajuda mais quem está no celular do que quem está num cabo de fibra?
5. A sua API Express só fala HTTP/1.1. O site dela pode ser servido em HTTP/2 pros usuários? Como?

> [!success]- Gabarito
> 1. Normalmente `h2` e `h3` nos arquivos e chamadas principais; às vezes `http/1.1` em serviços de terceiros mais antigos.
> 2. No HTTP/1.1, cada arquivo custava um lugar na fila; menos arquivos, menos espera. Hoje, com multiplexação, isso não importa, e um arquivo gigante perde o cache inteiro a cada mudança.
> 3. No HTTP/2, todos os fluxos estão sobre um TCP só; um pacote perdido faz o TCP segurar tudo até o reenvio. No HTTP/3, o QUIC controla a entrega por fluxo, e um pacote perdido só atrasa o fluxo dele.
> 4. Porque redes móveis perdem mais pacotes e trocam de rede; o HTTP/3 lida melhor com perda e mantém a conexão ao trocar de rede.
> 5. Sim: um proxy reverso ou CDN na frente fala HTTP/2 (ou 3) com o navegador e HTTP/1.1 com a API.

## Me teste

> [!question]- Qual o principal problema de performance do HTTP/1.1?
> Numa conexão, uma resposta precisa terminar antes da próxima; as requisições fazem fila, e abrir mais conexões custa apertos de mão.

> [!question]- O que é multiplexação no HTTP/2?
> Enviar várias requisições e respostas intercaladas, divididas em frames, numa única conexão.

> [!question]- Por que o HTTP/3 usa UDP?
> Pra que o QUIC implemente a confiabilidade por fluxo, sem o bloqueio da cabeça da fila do TCP, e com um aperto de mão mais curto.

> [!question]- Relacionando com [[TCP e UDP]]: por que o HTTP/3 não perde a confiabilidade mesmo usando UDP?
> Porque o QUIC, construído sobre o UDP, implementa ele mesmo a confirmação, o reenvio e a ordem dos dados.

> [!question]+ Num site servido em HTTP/2, qual prática deixou de fazer sentido?
> - a) Comprimir as imagens
> - b) Espalhar os arquivos estáticos em vários subdomínios pra ganhar mais conexões
> - c) Usar cache HTTP
> - d) Usar HTTPS
>
> > [!check]- Resposta
> > **b)** Com multiplexação, uma conexão basta; vários domínios só acrescentam DNS e apertos de mão extras.

## Conexões

**Antes:** [[HTTPS e TLS]], [[HTTP]] · **Depois:** [[Load Balancer e CDN]] · **Relacionados:** [[TCP e UDP]], [[Performance Web]], [[Nginx e Proxy Reverso]]
