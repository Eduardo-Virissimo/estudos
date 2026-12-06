---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[HTTP]]"
proximo: "[[REST]]"
relacionados:
  - "[[Tratamento de Erros na API]]"
  - "[[Autorização e RBAC]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# Status Codes

> [!abstract] Por que isso importa
> O status é a primeira coisa que o front, o app mobile e o monitoramento olham numa resposta. Uma API que devolve `200` com `{"erro": "não encontrado"}` no corpo quebra o tratamento de erro de todo mundo que a usa, e é um clássico de code review. Escolher o status certo é dizer, num número, o que aconteceu e de quem é a culpa.

**Ao final, você consegue:**
- dizer o que cada faixa de status significa e de quem é o problema em cada uma;
- escolher o status certo pras situações mais comuns de uma API;
- diferenciar os pares que todo mundo confunde: 401 e 403, 400 e 422, 200 e 201 e 204.

## O primeiro dígito diz de quem é a culpa

O status é como o **semáforo da resposta**, e o primeiro dígito já conta a história. Esse é o gancho: antes de ler o número inteiro, leia o primeiro dígito.

| Faixa | Significado | De quem é |
|---|---|---|
| **2xx** | deu certo | ninguém: sucesso |
| **3xx** | vá pra outro lugar | ninguém: redirecionamento |
| **4xx** | você pediu errado | do **cliente**: corrigir o pedido |
| **5xx** | eu quebrei | do **servidor**: o cliente não pode fazer nada além de tentar depois |

Essa divisão tem consequências práticas: um `4xx` não adianta repetir, porque o pedido continua errado; um `5xx` às vezes adianta, depois de um tempo ([[Retry, Timeout e Fallback]]). E no monitoramento, um pico de `5xx` acorda alguém; um pico de `4xx` pode ser só um cliente mal configurado.

## Os que você mais vai usar

| Status | Quando | Exemplo |
|---|---|---|
| `200 OK` | deu certo e tem algo pra devolver | `GET /jogadores/7` |
| `201 Created` | criou um recurso | `POST /jogadores`, com header `Location` |
| `204 No Content` | deu certo, sem corpo | `DELETE /jogadores/7` |
| `301` / `302` | o recurso mudou de lugar (permanente / temporário) | URL antiga redirecionando |
| `304 Not Modified` | o que você tem em cache ainda vale | o navegador economiza o download |
| `400 Bad Request` | o pedido está malformado ou inválido | JSON quebrado, campo obrigatório faltando |
| `401 Unauthorized` | não sei quem você é | sem token, token expirado |
| `403 Forbidden` | sei quem você é, e você não pode | editar o perfil de outra pessoa |
| `404 Not Found` | o recurso não existe | `GET /jogadores/9999` |
| `409 Conflict` | conflita com o estado atual | cadastrar e-mail que já existe |
| `422 Unprocessable Content` | entendi o formato, mas o conteúdo não vale | rank que não existe naquele jogo |
| `429 Too Many Requests` | você passou do limite | rate limit ([[Rate Limiting]]) |
| `500 Internal Server Error` | bug no servidor | exceção não tratada |
| `503 Service Unavailable` | fora do ar temporariamente | manutenção, banco caiu |

## Os pares que confundem

**401 ou 403?** O nome engana: o 401 se chama "Unauthorized", mas significa **não autenticado**. Pergunte: o servidor sabe quem é você?

- Não sabe (sem token, token inválido) → `401`. A solução é fazer login.
- Sabe, e você não tem permissão → `403`. Fazer login de novo não muda nada.

**400 ou 422?** Muitas APIs usam só `400` pra qualquer dado inválido, e está tudo bem. As que separam usam `400` pra pedido **malformado** (JSON quebrado, tipo errado) e `422` pra pedido **bem formado com regra violada** (data de fim antes da de início). O importante é ser consistente na API inteira.

**200, 201 ou 204?** `201` quando cria, de preferência com o header `Location` apontando pro recurso novo. `204` quando dá certo e não há nada a devolver (o `DELETE` típico). `200` no resto.

> [!warning] Erro comum
> Devolver `200` com o erro no corpo: `{"sucesso": false, "erro": "não encontrado"}`. O `fetch`, o TanStack Query, o Postman e o monitoramento tratam como sucesso, e o erro passa em silêncio. O status certo é o que permite a todo mundo reagir sem ler o corpo.

> [!warning] Erro comum
> Devolver `500` pra dado inválido do usuário. Se o cliente mandou um e-mail sem `@`, a culpa é do pedido (`400`), não do servidor. Um `500` aqui manda o time de plantão investigar um "bug" que não existe.

## Resumo

- O primeiro dígito diz de quem é a culpa: 2xx sucesso, 3xx redirecionamento, 4xx erro do cliente, 5xx erro do servidor.
- 4xx não adianta repetir; 5xx às vezes adianta, depois de um tempo.
- 401 é "não sei quem você é"; 403 é "sei, e você não pode".
- 201 ao criar (com `Location`), 204 quando não há corpo, 200 no resto.
- Nunca devolva 200 com erro no corpo, nem 500 pra dado inválido.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

Qual status a API do Duos deve devolver em cada caso?

1. `POST /jogadores` com o corpo `{"nick": }` (JSON quebrado).
2. `GET /jogadores/9999`, e esse id não existe.
3. `PATCH /perfis/12` feito pelo usuário 5, mas o perfil 12 é do usuário 8.
4. `GET /matches` sem o header `Authorization`.
5. `POST /usuarios` com um e-mail que já está cadastrado.
6. `DELETE /curtidas/3` deu certo.
7. O banco de dados caiu e a API não consegue responder nada.
8. O mesmo IP fez 500 requisições de login em um minuto.

> [!success]- Gabarito
> 1. `400 Bad Request`: o pedido está malformado.
> 2. `404 Not Found`.
> 3. `403 Forbidden`: o usuário está identificado, mas não é o dono.
> 4. `401 Unauthorized`: o servidor não sabe quem é.
> 5. `409 Conflict`: conflita com o que já existe.
> 6. `204 No Content`.
> 7. `503 Service Unavailable` (ou `500`, se for um erro inesperado no código).
> 8. `429 Too Many Requests`.

## Me teste

> [!question]- O que o primeiro dígito do status diz?
> De quem é o problema: 2xx sucesso, 3xx redirecionamento, 4xx o cliente pediu errado, 5xx o servidor falhou.

> [!question]- Qual a diferença entre 401 e 403?
> 401: o servidor não sabe quem você é (falta autenticação ou o token é inválido). 403: ele sabe quem você é, e você não tem permissão pra aquilo.

> [!question]- Por que devolver 200 com um erro no corpo é um problema?
> Porque clientes, bibliotecas e monitoramento confiam no status pra saber se deu certo; com 200, tratam o erro como sucesso e ele passa sem ninguém perceber.

> [!question]- Por que não vale fazer retry de um 4xx, segundo [[Retry, Timeout e Fallback]]?
> Porque o problema está no pedido: mandar o mesmo pedido de novo dá o mesmo erro. Só falhas temporárias (como 503 e 429) podem dar certo numa nova tentativa.

> [!question]+ Um usuário logado tenta apagar um comentário de outra pessoa. Qual status?
> - a) 401
> - b) 403
> - c) 404
> - d) 500
>
> > [!check]- Resposta
> > **b)** Ele está autenticado (o servidor sabe quem é), mas não tem permissão sobre aquele recurso. 401 (a) seria se o servidor não soubesse quem é. (Algumas APIs devolvem 404 de propósito pra não revelar que o recurso existe, mas o padrão é 403.)

## Consulta rápida

| Faixa | Mais usados |
|---|---|
| 2xx | 200 OK · 201 Created · 204 No Content |
| 3xx | 301 Moved Permanently · 302 Found · 304 Not Modified |
| 4xx | 400 · 401 · 403 · 404 · 409 · 422 · 429 |
| 5xx | 500 Internal Server Error · 502 Bad Gateway · 503 Service Unavailable |

- [MDN: Códigos de status HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Status): a lista completa, com o significado de cada um.

## Conexões

**Antes:** [[HTTP]] · **Depois:** [[REST]] · **Relacionados:** [[Tratamento de Erros na API]], [[Autorização e RBAC]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
