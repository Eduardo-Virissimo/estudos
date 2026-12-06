---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Versões do HTTP]]"
  - "[[Escalabilidade e Disponibilidade]]"
proximo: "[[Ferramentas de Rede]]"
relacionados:
  - "[[Nginx e Proxy Reverso]]"
  - "[[Cache]]"
  - "[[WebSockets e SSE]]"
  - "[[Object Storage]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# Load Balancer e CDN

> [!abstract] Por que isso importa
> Pra ter várias instâncias da API ([[Escalabilidade e Disponibilidade]]), alguém precisa distribuir as requisições entre elas e tirar da roda as que caíram: é o load balancer. E pra um usuário no Japão não esperar os arquivos virem do Brasil, alguém precisa guardar cópias perto dele: é o CDN. Os dois ficam na frente da sua aplicação, e entender o que eles fazem evita bugs estranhos de sessão, de WebSocket e de IP do usuário.

**Ao final, você consegue:**
- explicar como um load balancer distribui requisições e usa health checks;
- distinguir balanceamento em camada 4 e camada 7, e lidar com sessões e WebSockets;
- explicar o que um CDN faz, o que deve passar por ele e como os caches de borda funcionam.

## O recepcionista e as filiais

O gancho:
- O **load balancer** é o **recepcionista de um restaurante** com vários garçons: ele manda cada cliente pra um garçom livre, e se um garçom passou mal, para de mandar gente pra ele.
- O **CDN** é uma **rede de filiais** da padaria pela cidade: o pão que todo mundo compra é feito na central, mas fica à venda na filial do seu bairro. O pedido especial (o dado pessoal) ainda vai até a central.

## Load balancer

```text
                    ┌──▶ API instância 1  ✔ saudável
usuários ─▶ LB ─────┼──▶ API instância 2  ✔ saudável
                    └──▶ API instância 3  ✘ fora (health check falhou)
```

**Estratégias de distribuição**:
- **round robin**: uma pra cada, em rodízio (a mais comum);
- **menos conexões**: pra quem está mais livre (bom quando as requisições têm durações muito diferentes);
- **hash do IP ou de uma chave**: o mesmo usuário sempre na mesma instância.

**Health check**: o load balancer chama uma rota (`GET /saude`) a cada poucos segundos; quem falha algumas vezes sai da roda, e volta quando se recupera ([[Observabilidade]]). É isso que permite deploys sem queda e sobreviver a uma instância que travou.

**Camada 4 × camada 7** ([[Camadas de Rede (TCP-IP e OSI)]]):
- **L4** só vê IP e porta e repassa a conexão TCP inteira. Rápido e simples, mas não sabe nada de HTTP.
- **L7** entende HTTP: pode rotear por caminho (`/api` pra um grupo, `/` pra outro), terminar o TLS, adicionar headers, aplicar rate limit. O Nginx como proxy reverso é um L7 ([[Nginx e Proxy Reverso]]).

**O IP do usuário**: atrás de um load balancer, a sua API vê o IP **do balanceador** em toda requisição. O IP real vem no header `X-Forwarded-For`. No Express, `app.set("trust proxy", 1)` faz o `req.ip` usar esse header, e isso importa pro [[Rate Limiting]] e pros logs.

> [!warning] Erro comum
> Subir mais instâncias e descobrir que os **WebSockets** caem ou que o usuário é "deslogado aleatoriamente". Sessão em memória e conexões de tempo real não sobrevivem a um balanceamento que manda cada requisição pra uma instância diferente. Resolva no lugar certo: sessão no Redis ([[Cookies e Sessions]]); pros WebSockets, um adaptador que distribui as mensagens entre instâncias (o adaptador Redis do Socket.IO) e o balanceador configurado pra manter a conexão longa ([[WebSockets e SSE]]). *Sticky sessions* (prender o usuário numa instância) remendam, mas atrapalham a distribuição e a troca de instâncias.

## CDN

Um CDN tem servidores (os **pontos de presença**, ou "borda") espalhados pelo mundo. O usuário é direcionado pro mais próximo; se o arquivo está em cache lá, a resposta sai dali, a poucos milissegundos. Se não está, a borda busca na **origem** (o seu servidor ou bucket), guarda, e entrega.

```text
usuário em Tóquio ─▶ borda em Tóquio ─(cache vazio)─▶ origem no Brasil
                     (guarda por max-age)
próximo usuário em Tóquio ─▶ borda em Tóquio ✔ (resposta local)
```

**O que passa pelo CDN**:
- arquivos do build do front (JS, CSS com hash no nome), imagens, fontes, avatares públicos ([[Object Storage]]);
- páginas públicas que mudam pouco.

**O que não deve ser cacheado** no CDN: qualquer resposta que dependa de quem está logado. O CDN respeita o `Cache-Control` ([[Cache]]): `private` e `no-store` passam direto pra origem.

**Bônus**: CDNs costumam incluir proteção contra ataques de negação de serviço, TLS automático, HTTP/3 e compressão. Plataformas como Vercel, Netlify e Cloudflare Pages já servem o front por um CDN.

## Resumo

- Load balancer é o recepcionista: distribui requisições (rodízio, menos conexões, hash) e tira quem falha no health check.
- L4 repassa conexões por IP e porta; L7 entende HTTP e roteia por caminho, termina TLS, adiciona headers.
- Atrás do balanceador, o IP real vem no `X-Forwarded-For` (`trust proxy` no Express).
- Sessão e WebSocket precisam funcionar com várias instâncias: Redis e adaptador, não memória local.
- CDN são as filiais: cópias na borda perto do usuário, pra conteúdo público; o resto vai à origem.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Que estratégia de balanceamento usar: (a) requisições curtas e parecidas; (b) algumas requisições de 30 s misturadas com outras de 50 ms?
2. Por que o health check deveria conferir o banco e o Redis, e não só responder "ok"? E qual o risco de ele conferir coisas demais?
3. A sua API atrás de um load balancer registra o mesmo IP em todas as requisições, e o rate limit bloqueia todo mundo junto. O que aconteceu e como resolver?
4. O que deve e o que não deve passar pelo cache do CDN no Duos?
5. Por que um CDN faz o site carregar mais rápido pra um usuário distante, mesmo que o servidor de origem seja rápido?

> [!success]- Gabarito
> 1. (a) round robin; (b) menos conexões.
> 2. Porque uma instância sem acesso ao banco não consegue atender e deveria sair da roda. O risco: se o health check depender de um serviço externo opcional e ele cair, todas as instâncias saem juntas e o site inteiro cai.
> 3. A API vê o IP do balanceador em todas as requisições. Configure `app.set("trust proxy", 1)` pra usar o `X-Forwarded-For`, e o rate limit passa a valer por usuário.
> 4. Deve: arquivos do build, imagens, fontes, avatares públicos, a lista pública de jogos. Não deve: `/me`, mensagens, matches, qualquer resposta que dependa do usuário logado.
> 5. Porque a distância física impõe latência em cada ida e volta (TCP, TLS, HTTP); servindo de uma borda próxima, cada ida e volta é muito mais curta.

## Me teste

> [!question]- O que um load balancer faz?
> Distribui as requisições entre várias instâncias e, com health checks, deixa de enviar pra instâncias com problema.

> [!question]- Qual a diferença entre load balancer de camada 4 e de camada 7?
> O de camada 4 só vê IP e porta e repassa a conexão; o de camada 7 entende HTTP e pode decidir por caminho, headers ou cookies.

> [!question]- O que é a "origem" de um CDN?
> O servidor (ou bucket) onde está o conteúdo original, consultado pela borda quando ela não tem o arquivo em cache.

> [!question]- Por que, como visto em [[Escalabilidade e Disponibilidade]], o load balancer só funciona bem com servidores sem estado?
> Porque cada requisição pode ir pra uma instância diferente; se uma instância guardar algo só pra ela (sessão, arquivo), as outras não o encontram.

> [!question]+ Atrás de um load balancer, onde a API encontra o IP real do usuário?
> - a) No `req.socket.remoteAddress`
> - b) No header `X-Forwarded-For`, com o `trust proxy` configurado
> - c) No cookie de sessão
> - d) Não há como saber
>
> > [!check]- Resposta
> > **b)** O balanceador adiciona o IP original nesse header; o endereço do socket (a) é o do próprio balanceador.

## Conexões

**Antes:** [[Versões do HTTP]], [[Escalabilidade e Disponibilidade]] · **Depois:** [[Ferramentas de Rede]] · **Relacionados:** [[Nginx e Proxy Reverso]], [[Cache]], [[WebSockets e SSE]], [[Object Storage]]
