---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Postman]]"
  - "[[JSON]]"
proximo: "[[Status Codes]]"
relacionados:
  - "[[DevTools]]"
  - "[[Insomnia]]"
  - "[[Terminal]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# HTTP

> [!abstract] Por que isso importa
> Toda tela que carrega dados, todo login, todo app de celular conversa com um servidor por HTTP. Quando o front diz "a API não funciona" e o back diz "aqui funciona", quem resolve é quem sabe abrir a requisição e ler o que foi pedido e o que voltou. É o protocolo que você mais vai usar como dev web, e entender ele por dentro corta pela metade o tempo de qualquer bug de integração.

**Ao final, você consegue:**
- ler uma requisição e uma resposta HTTP inteiras: método, URL, headers, corpo e status;
- montar uma chamada com `curl` e conferir o que acontece na aba Network das DevTools;
- explicar o que significa o HTTP não guardar estado e como os sistemas lidam com isso.

## A carta com envelope

Uma requisição HTTP é uma **carta**: no envelope vão o endereço e as instruções de entrega (método, URL, headers); dentro, o conteúdo (o corpo). O servidor responde com outra carta, que também tem envelope (status e headers) e conteúdo. Esse é o gancho, e ele é quase literal: HTTP é texto, e dá pra ler cada linha.

```http
POST /jogadores HTTP/1.1
Host: api.duos.dev
Content-Type: application/json
Authorization: Bearer eyJhbGciOi...

{"nick": "Sova_do_Sul", "jogo": "valorant", "rank": "Ouro 2"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json
Location: /jogadores/7

{"id": 7, "nick": "Sova_do_Sul", "jogo": "valorant", "rank": "Ouro 2"}
```

As partes da requisição:
- **Método** (`POST`): o que você quer fazer.
- **Caminho** (`/jogadores`): em qual recurso.
- **Headers**: informações sobre a mensagem (que formato vai no corpo, quem é você).
- **Corpo**: os dados, quando há.

E da resposta: o **status** (`201 Created`), os headers e o corpo.

## Os métodos

| Método | Pra quê | Tem corpo? | Exemplo |
|---|---|---|---|
| `GET` | buscar | não | `GET /jogadores?jogo=valorant` |
| `POST` | criar | sim | `POST /jogadores` |
| `PUT` | substituir inteiro | sim | `PUT /jogadores/7` |
| `PATCH` | alterar parte | sim | `PATCH /jogadores/7` com `{"rank": "Ouro 3"}` |
| `DELETE` | apagar | normalmente não | `DELETE /jogadores/7` |

Dados de busca vão na **query string**, depois do `?`: `/jogadores?jogo=valorant&regiao=br`. Dados pra criar ou alterar vão no **corpo**.

> [!warning] Erro comum
> Mandar senha ou token na query string (`/login?senha=123`). A URL aparece no histórico do navegador, nos logs do servidor e de qualquer proxy no caminho. Dado sensível vai no corpo ou num header, nunca na URL.

## Os headers que você mais vai ver

| Header | Onde | Pra quê |
|---|---|---|
| `Content-Type` | os dois | formato do corpo (`application/json`) |
| `Accept` | requisição | formato que o cliente aceita receber |
| `Authorization` | requisição | quem é você (`Bearer <token>`) |
| `Cookie` / `Set-Cookie` | requisição / resposta | sessão no navegador |
| `Location` | resposta | onde está o recurso criado ou pra onde redirecionar |
| `Cache-Control` | resposta | se e por quanto tempo guardar em cache |

> [!warning] Erro comum
> Esquecer o `Content-Type: application/json` ao mandar JSON. Muitos servidores (o Express inclusive) só leem o corpo como JSON se esse header vier; sem ele, o `req.body` chega vazio e a API responde "nick é obrigatório" mesmo você tendo mandado.

## Ver e montar requisições: curl e DevTools

No terminal, o `curl` manda qualquer requisição, e o `-i` mostra os headers da resposta:

```bash
# GET simples
curl -i "https://api.github.com/users/octocat"

# POST com JSON
curl -i -X POST "http://localhost:3000/jogadores" \
  -H "Content-Type: application/json" \
  -d '{"nick": "Sova_do_Sul", "jogo": "valorant"}'
```

No navegador, a aba **Network** das [[DevTools]] mostra cada requisição que a página fez: clique numa e veja **Headers** (o envelope), **Payload** (o corpo enviado) e **Response** (o que voltou). Quando o front e o back discordam, é ali que você descobre quem tem razão. O botão direito numa requisição → **Copy as cURL** transforma ela num comando pra repetir no terminal.

## HTTP não tem memória

Cada requisição é **independente**: o servidor não lembra da anterior. Isso se chama ser **sem estado** (*stateless*). Mas então como o site sabe que você está logado? Você manda a prova junto, **em toda requisição**: um cookie de sessão ou um token no header `Authorization`. É o tema de [[Autenticação]].

Ser sem estado é o que permite ter dez servidores atendendo a mesma API: qualquer um responde qualquer requisição, porque tudo que ele precisa saber veio junto nela.

> [!info]- Aprofundamento: HTTPS e versões
> HTTPS é o HTTP dentro de uma conexão criptografada (TLS): o conteúdo é o mesmo, mas ninguém no caminho consegue ler. O HTTP/2 e o HTTP/3 mudaram como as mensagens viajam (várias ao mesmo tempo numa conexão, menos espera), mas métodos, headers e status continuam iguais. Pra quem programa a API, tudo nesta nota vale nas três versões.

## Resumo

- Requisição e resposta são cartas: o envelope tem método, URL, headers e status; o conteúdo é o corpo.
- GET busca, POST cria, PUT substitui, PATCH altera parte, DELETE apaga; busca vai na query string.
- `Content-Type` diz o formato do corpo; `Authorization` diz quem é você; dado sensível nunca vai na URL.
- `curl -i` e a aba Network mostram o que foi pedido e o que voltou de verdade.
- HTTP não tem memória: a prova de quem você é vai junto em toda requisição.

## Pratique

**Onde fazer:** na ferramenta: terminal (`curl`) e navegador (DevTools); não sobra código pra guardar.

**Desafio (30 min).** Use a API pública do GitHub. Com `curl -i`, faça um `GET` do seu usuário (`https://api.github.com/users/<seu-usuario>`) e anote: o status, o `Content-Type`, e os headers `x-ratelimit-limit` e `x-ratelimit-remaining`. Rode de novo e veja o "remaining" cair. Depois abra `https://api.github.com/users/<seu-usuario>` no navegador com a aba Network aberta e ache os mesmos headers lá. Por fim, faça um `GET` num usuário que não existe e anote o status e o corpo.

> [!todo] Pronto quando
> - você anotou status, `Content-Type` e os dois headers de limite da primeira chamada;
> - viu o `x-ratelimit-remaining` diminuir entre duas chamadas;
> - achou os mesmos headers na aba Network;
> - sabe qual status a API devolve pra usuário inexistente e o que vem no corpo.

> [!tip]- Dica
> No Git Bash, `curl -i` mostra os headers antes do corpo. Se o corpo for grande, use `curl -s -D - -o /dev/null <url>` pra ver só os headers.

> [!success]- Solução
> ```bash
> curl -i https://api.github.com/users/octocat
> # HTTP/2 200
> # content-type: application/json; charset=utf-8
> # x-ratelimit-limit: 60
> # x-ratelimit-remaining: 59
>
> curl -i https://api.github.com/users/este-usuario-nao-existe-123456
> # HTTP/2 404
> # {"message":"Not Found", ...}
> ```
> Sem token, a API do GitHub permite 60 requisições por hora por IP: é o rate limit, e os headers contam quantas sobram ([[Rate Limiting]]). O erro mais comum é estranhar o `404` como "a API caiu": ele quer dizer que o recurso pedido não existe, e a API respondeu corretamente.

## Me teste

> [!question]- Quais são as partes de uma requisição HTTP?
> Método, URL (caminho e query string), headers e, quando há, o corpo.

> [!question]- Qual a diferença entre PUT e PATCH?
> PUT substitui o recurso inteiro pelo que foi enviado; PATCH altera só os campos enviados.

> [!question]- O que quer dizer o HTTP ser sem estado, e como o servidor sabe que você está logado?
> Que cada requisição é independente e o servidor não lembra das anteriores. Você manda a prova de identidade em toda requisição, num cookie ou no header `Authorization`.

> [!question]- Por que, ao comparar o que o Postman manda com o que o seu front manda, a aba Network das [[DevTools]] é a fonte da verdade?
> Porque ela mostra a requisição exata que o navegador enviou e a resposta exata que voltou, com headers e corpo, sem a interpretação de nenhum código seu.

> [!question]+ O front manda um JSON num POST e a API responde que o campo obrigatório está faltando, mas ele está no corpo. Qual a causa mais provável?
> - a) O método devia ser GET
> - b) Falta o header `Content-Type: application/json`, então o servidor não leu o corpo como JSON
> - c) JSON não pode ser enviado por HTTP
> - d) O corpo devia ir na URL
>
> > [!check]- Resposta
> > **b)** Sem o `Content-Type`, o servidor não sabe que o corpo é JSON e não o interpreta, então os campos parecem ausentes. GET (a) nem leva corpo, e mandar os dados na URL (d) não resolve e pode expor informação.

## Consulta rápida

| curl | O que faz |
|---|---|
| `curl -i <url>` | GET mostrando os headers da resposta |
| `curl -X POST <url>` | escolhe o método |
| `-H "Nome: valor"` | adiciona um header |
| `-d '{"a":1}'` | corpo da requisição |
| `-v` | mostra tudo, inclusive os headers enviados |

- [MDN: Visão geral do HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Overview): a explicação de referência de requisição, resposta, métodos e headers.

## Conexões

**Antes:** [[Postman]], [[JSON]] · **Depois:** [[Status Codes]] · **Relacionados:** [[DevTools]], [[Insomnia]], [[Terminal]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
