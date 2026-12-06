---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Domínio e DNS na Prática]]"
  - "[[Linux para Servidores]]"
proximo: "[[Cloud Computing]]"
relacionados:
  - "[[HTTPS e TLS]]"
  - "[[Load Balancer e CDN]]"
  - "[[Cabeçalhos de Segurança]]"
  - "[[Rate Limiting]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Nginx e Proxy Reverso

> [!abstract] Por que isso importa
> Numa PaaS, alguém já faz isso por você. Numa VPS, ou em quase toda empresa, existe um servidor na frente da sua API que recebe as requisições da internet, cuida do HTTPS, serve o front, comprime as respostas e repassa o resto pra aplicação. Esse é o proxy reverso, e o Nginx é o mais usado. Entender o que ele faz explica muita coisa estranha, como o IP do usuário que sempre aparece como `127.0.0.1` nos seus logs.

**Ao final, você consegue:**
- explicar o que um proxy reverso faz e por que ele fica na frente da API;
- escrever uma configuração do Nginx que serve o front e repassa `/api` pra aplicação;
- ativar HTTPS com o Certbot e repassar o IP real do usuário.

## A recepção do prédio

O gancho: o proxy reverso é a **recepção de um prédio comercial**. O visitante não sobe direto pra sala da empresa: fala com a recepção, que confere o documento (HTTPS), entrega folhetos (arquivos estáticos) sem incomodar ninguém, e encaminha quem tem reunião pra sala certa (a API, na porta 3000). As empresas lá dentro nem precisam ter porta pra rua.

O que o proxy reverso faz por você:
- **HTTPS**: o certificado mora nele; a API fala HTTP simples, só na máquina.
- **Arquivos estáticos**: serve o `dist/` do front muito mais rápido que o Node.
- **Roteamento**: `/api` pra API, o resto pro front; vários sites no mesmo servidor.
- **Compressão, limites e headers**: gzip, tamanho máximo do corpo, [[Rate Limiting]] e [[Cabeçalhos de Segurança]].
- **Balanceamento**: repassar pra várias instâncias da API ([[Load Balancer e CDN]]).

E a API fica protegida: escuta só em `127.0.0.1:3000`, invisível de fora.

## A configuração

```nginx
# /etc/nginx/sites-available/duos
server {
    listen 80;
    server_name duos.dev;

    root /var/www/duos;                      # o dist/ do front
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;   # a barra no fim tira o /api do caminho
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 5m;             # uploads de avatar
    }

    location / {
        try_files $uri $uri/ /index.html;    # SPA fallback: rotas do React Router
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/duos /etc/nginx/sites-enabled/
sudo nginx -t                    # confere a sintaxe ANTES de recarregar
sudo systemctl reload nginx      # recarrega sem derrubar conexões
```

> [!warning] Erro comum
> Editar a configuração e dar `restart` sem `nginx -t`. Um ponto e vírgula faltando e o Nginx não sobe, derrubando todos os sites do servidor. Sempre `nginx -t` primeiro, e `reload` em vez de `restart`.

## HTTPS com o Certbot

Com o domínio apontando pro servidor ([[Domínio e DNS na Prática]]):

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d duos.dev
```

O Certbot pede o certificado ao Let's Encrypt, edita a configuração pra escutar na porta 443 com o certificado, cria o redirecionamento de HTTP pra HTTPS e agenda a renovação automática ([[HTTPS e TLS]]).

Uma alternativa popular é o **Caddy**, que faz o HTTPS sozinho, sem Certbot, com uma configuração de três linhas.

## O IP real do usuário

Atrás do proxy, toda requisição chega na API vinda de `127.0.0.1`: quem conecta é o Nginx. O IP real vai no header `X-Forwarded-For`, mas a API só deve confiar nele quando sabe que há um proxy na frente (senão, qualquer um manda um header falso):

```ts
app.set("trust proxy", 1);   // confia em UM proxy: req.ip passa a ser o IP real
```

> [!warning] Erro comum
> Esquecer o `trust proxy` e ligar um rate limit por IP. Todo mundo chega com o IP do Nginx, e o limite de um vira o limite de todos: na décima tentativa de login de qualquer pessoa, ninguém mais entra. O contrário também é erro: `trust proxy` ligado sem proxy na frente deixa o atacante escolher o próprio IP pelo header.

## Resumo

- O proxy reverso é a recepção do prédio: HTTPS, estáticos, roteamento, limites, e a API fica escondida.
- Nginx: `root` pro front, `location /api/` com `proxy_pass`, `try_files` pro SPA fallback.
- Sempre `nginx -t` antes de `reload`.
- HTTPS com `certbot --nginx` (ou Caddy), renovação automática.
- Atrás do proxy, a API precisa de `trust proxy` pra ver o IP real, e só quando há proxy de fato.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/nginx` (com o Nginx num container Docker, sem precisar de servidor).

**Desafio (35 min).** Monte um `compose.yaml` com um Nginx na frente de uma API Node mínima e de uma pasta com um `index.html`. O Nginx serve o HTML em `/`, repassa `/api/` pra API e entrega o `index.html` em qualquer outra rota. A API tem uma rota `GET /quem-sou` que responde `req.ip`. Faça a rota mostrar o IP do container do Nginx sem `trust proxy`, e o seu IP de verdade com ele.

> [!todo] Pronto quando
> - `curl localhost:8080/` devolve o HTML, e `curl localhost:8080/qualquer/rota` também;
> - `curl localhost:8080/api/quem-sou` chega na API, sem o `/api` no caminho;
> - a API não tem `ports` publicadas: só o Nginx é alcançável de fora;
> - a resposta de `/quem-sou` muda depois de ligar o `trust proxy`.

> [!tip]- Dica
> No Compose, o `proxy_pass` aponta pro nome do serviço: `http://api:3000/`. Monte a configuração com um volume: `./nginx.conf:/etc/nginx/conf.d/default.conf:ro`.

> [!success]- Solução
> ```yaml
> services:
>   nginx:
>     image: nginx:alpine
>     ports: ["8080:80"]
>     volumes:
>       - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
>       - ./site:/usr/share/nginx/html:ro
>     depends_on: [api]
>   api:
>     image: node:22-alpine
>     working_dir: /app
>     volumes: [./api:/app]
>     command: node server.js
> ```
> ```nginx
> server {
>     listen 80;
>     root /usr/share/nginx/html;
>     location /api/ {
>         proxy_pass http://api:3000/;
>         proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
>     }
>     location / { try_files $uri /index.html; }
> }
> ```
> O erro mais comum é esquecer a barra no fim de `proxy_pass http://api:3000/`: sem ela, a API recebe `/api/quem-sou` em vez de `/quem-sou` e responde 404.

## Me teste

> [!question]- O que é um proxy reverso?
> Um servidor que fica na frente da aplicação, recebe as requisições dos clientes e as repassa pra ela, cuidando de HTTPS, arquivos estáticos, roteamento e limites.

> [!question]- Por que rodar `nginx -t` antes de recarregar a configuração?
> Pra conferir a sintaxe; uma configuração inválida faria o Nginx não subir, derrubando todos os sites do servidor.

> [!question]- Por que, atrás de um proxy, a API vê sempre o mesmo IP, e como resolver?
> Porque quem conecta na API é o proxy; o IP real vai no header `X-Forwarded-For`, e a API passa a usá-lo com `trust proxy` configurado, apenas quando há de fato um proxy confiável na frente.

> [!question]- Que problema da nota de [[Deploy]] o `try_files $uri /index.html` resolve?
> O 404 ao recarregar uma rota do React Router: o Nginx devolve o `index.html` quando o arquivo pedido não existe, e o React decide a página.

> [!question]+ Com um rate limit por IP atrás do Nginx e sem `trust proxy`, o que acontece?
> - a) O limite funciona normalmente
> - b) Todos os usuários dividem o mesmo limite, porque todos parecem vir do IP do Nginx
> - c) Ninguém é limitado
> - d) O Nginx bloqueia as requisições sozinho
>
> > [!check]- Resposta
> > **b)** Sem `trust proxy`, `req.ip` é o endereço do proxy pra todo mundo; o limite de um usuário vira o limite de todos.

## Conexões

**Antes:** [[Domínio e DNS na Prática]], [[Linux para Servidores]] · **Depois:** [[Cloud Computing]] · **Relacionados:** [[HTTPS e TLS]], [[Load Balancer e CDN]], [[Cabeçalhos de Segurança]], [[Rate Limiting]]
