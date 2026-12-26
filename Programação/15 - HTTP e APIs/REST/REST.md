---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Status Codes]]"
proximo: "[[CORS]]"
relacionados:
  - "[[Rotas e Controllers]]"
  - "[[Paginação e Filtros]]"
  - "[[Documentação com OpenAPI]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# REST

> [!abstract] Por que isso importa
> "Desenhe as rotas de uma API pra este sistema" é exercício comum em entrevista e é a primeira coisa que você faz num projeto novo. Uma API REST bem desenhada é previsível: quem conhece `/jogadores` adivinha `/jogadores/7` e `DELETE /jogadores/7` sem ler a documentação. Mal desenhada, cada rota é uma surpresa, e o front passa o dia perguntando "qual é a URL pra fazer X?".

**Ao final, você consegue:**
- desenhar as rotas de uma API a partir dos recursos, com os métodos certos;
- explicar idempotência e por que ela importa;
- versionar uma API sem quebrar quem já usa.

## Substantivos na URL, verbos no método

O gancho é a **gramática**: na URL vão os **substantivos** (os recursos: jogadores, perfis, curtidas), e o **verbo** é o método HTTP. Você nunca escreve a ação na URL.

```text
Ruim (verbo na URL)            REST (substantivo + método)
POST /criarJogador              POST   /jogadores
GET  /buscarJogador?id=7        GET    /jogadores/7
POST /atualizarJogador          PATCH  /jogadores/7
POST /deletarJogador            DELETE /jogadores/7
GET  /listarJogadores           GET    /jogadores
```

O padrão se repete pra qualquer recurso: **coleção** no plural (`/jogadores`) e **item** com o id (`/jogadores/7`). Com cinco combinações de método e caminho, você cobre o CRUD inteiro.

## Recursos aninhados e ações

Quando um recurso pertence a outro, a URL mostra a relação, sem passar de dois níveis:

```text
GET  /jogadores/7/perfis      os perfis de jogo do jogador 7
POST /jogadores/7/curtidas    o usuário logado curte o jogador 7
GET  /matches                 os matches do usuário logado (quem é vem do token)
```

E quando a ação não é um CRUD? Transforme a ação num recurso. "Curtir" vira criar uma **curtida**; "aprovar um pedido" pode virar `POST /pedidos/42/aprovacao`. Em último caso, um verbo no fim é aceitável (`POST /pedidos/42/cancelar`), desde que seja exceção.

Pra filtrar, ordenar e paginar, use a query string: `GET /jogadores?jogo=valorant&regiao=br&pagina=2` ([[Paginação e Filtros]]).

> [!warning] Erro comum
> Usar `GET` pra algo que muda dados (`GET /jogadores/7/apagar`). O navegador, os buscadores e os caches assumem que GET é seguro e podem chamar sozinhos (pré-carregando links, por exemplo). Um robô visitando a página apagaria jogadores.

## Idempotência: dá pra repetir?

Uma operação é **idempotente** se fazer uma vez ou dez vezes deixa o sistema no mesmo estado. Isso importa porque a rede falha, e clientes repetem requisições ([[Retry, Timeout e Fallback]]).

| Método | Idempotente? | Por quê |
|---|---|---|
| `GET` | sim | só lê |
| `PUT` | sim | substituir pelo mesmo conteúdo dez vezes dá o mesmo resultado |
| `DELETE` | sim | apagar de novo o que já foi apagado não muda nada (pode devolver 404) |
| `PATCH` | depende | "mudar o rank pra Ouro 3" é; "somar 10 pontos" não é |
| `POST` | não | dez POSTs criam dez jogadores |

Por isso o POST é o método mais perigoso de repetir. APIs de pagamento resolvem com uma **chave de idempotência**: o cliente manda um header `Idempotency-Key` único, e o servidor ignora repetições com a mesma chave.

## Respostas consistentes

Uma API REST boa responde sempre do mesmo jeito:

```http
POST /jogadores  →  201 Created
Location: /jogadores/7
{"id": 7, "nick": "Sova_do_Sul", ...}

GET /jogadores?pagina=1  →  200 OK
{"pagina": 1, "total": 42, "itens": [...]}

POST /jogadores (sem nick)  →  400 Bad Request
{"erro": "VALIDACAO", "mensagem": "nick é obrigatório", "campos": {"nick": "obrigatório"}}
```

Mesma forma de lista (com `itens` e `total`), mesma forma de erro em todas as rotas ([[Tratamento de Erros na API]]). Quem consome escreve o código de tratamento uma vez.

## Versionar sem quebrar

Quem usa a sua API (o app mobile, um parceiro) não atualiza ao mesmo tempo que você. Mudança que **quebra** (renomear um campo, mudar o formato) exige uma versão nova; mudança que **acrescenta** (um campo novo opcional) não.

```text
/v1/jogadores   continua funcionando pra quem já usa
/v2/jogadores   o formato novo
```

A versão na URL é o jeito mais comum e mais fácil de ver. A regra de ouro: **acrescentar é seguro, remover ou renomear quebra**.

## Resumo

- Gramática REST: substantivos (recursos) na URL, verbos no método HTTP; nunca a ação na URL.
- Coleção no plural (`/jogadores`), item com id (`/jogadores/7`); filtros e paginação na query string.
- GET nunca muda dados; idempotente é poder repetir sem efeito extra: GET, PUT e DELETE são, POST não.
- Respostas consistentes: mesmo formato de lista e de erro em todas as rotas.
- Acrescentar campo é seguro; remover ou renomear exige uma versão nova (`/v2`).

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), num arquivo `docs/api.md`.

**Desafio (30 min).** Antes de escrever qualquer código da API do Duos, desenhe todas as rotas num documento: método, caminho, o que recebe, o que devolve e os status possíveis. Cubra cadastro, login, perfis de jogo (CRUD), busca com filtros, curtir e ver os matches. Depois revise cada rota com três perguntas: tem verbo na URL? GET muda algum dado? Quais rotas não são idempotentes, e o que acontece se forem chamadas duas vezes?

> [!todo] Pronto quando
> - todas as funcionalidades do MVP têm pelo menos uma rota;
> - nenhuma URL tem verbo, e nenhum GET muda dados;
> - cada rota lista os status de sucesso e de erro;
> - "curtir duas vezes" tem um comportamento definido (não duplica).

> [!tip]- Dica
> Curtir é criar uma curtida: `POST /jogadores/:id/curtidas`. Pra não duplicar, a segunda chamada pode devolver `200` com a curtida que já existe (tornando a operação idempotente na prática) ou `409`. Escolha um e escreva.

> [!success]- Solução
> ```markdown
> | Método | Rota | Recebe | Devolve | Status |
> |---|---|---|---|---|
> | POST | /usuarios | e-mail, senha | usuário (sem senha) | 201, 400, 409 |
> | POST | /sessoes | e-mail, senha | token | 200, 400, 401 |
> | GET | /jogadores | ?jogo&regiao&idioma&estilo&pagina | lista paginada | 200, 400, 401 |
> | GET | /jogadores/:id | — | jogador e perfis | 200, 401, 404 |
> | POST | /perfis | jogo, rank, função, horários | perfil | 201, 400, 401 |
> | PATCH | /perfis/:id | campos a mudar | perfil | 200, 400, 401, 403, 404 |
> | DELETE | /perfis/:id | — | — | 204, 401, 403, 404 |
> | POST | /jogadores/:id/curtidas | — | curtida e se virou match | 201 (nova), 200 (já existia), 401, 404 |
> | GET | /matches | — | lista de matches com o Discord | 200, 401 |
> ```
> Repare no login: `POST /sessoes` cria uma sessão, que é um recurso, em vez de `POST /login`. O erro mais comum neste desafio é esquecer os status de erro de cada rota: são eles que o front vai precisar tratar.

## Me teste

> [!question]- Qual a regra da "gramática" REST?
> Recursos (substantivos) na URL e a ação no método HTTP. Nada de verbos como "criar" ou "deletar" no caminho.

> [!question]- O que é uma operação idempotente? Dê um exemplo de método que é e um que não é.
> É aquela que, feita uma ou várias vezes, deixa o sistema no mesmo estado. DELETE é (apagar de novo não muda nada); POST não é (cada chamada cria um recurso novo).

> [!question]- Por que GET nunca deve alterar dados?
> Porque navegadores, buscadores e caches assumem que GET é seguro e podem chamá-lo sozinhos; uma rota GET que apaga ou altera seria acionada sem ninguém querer.

> [!question]- Qual status uma rota `POST /jogadores` bem-sucedida deve devolver, segundo [[Status Codes]], e com qual header?
> `201 Created`, com o header `Location` apontando pro recurso criado (`/jogadores/7`).

> [!question]+ Qual destas rotas segue REST?
> - a) `POST /criarCurtida?jogador=7`
> - b) `GET /jogadores/7/curtir`
> - c) `POST /jogadores/7/curtidas`
> - d) `PUT /curtir/7`
>
> > [!check]- Resposta
> > **c)** Curtir vira criar um recurso "curtida" dentro do jogador, com POST. As outras põem a ação na URL, e a (b) ainda usa GET pra mudar dados.

## Conexões

**Antes:** [[Status Codes]] · **Depois:** [[CORS]] · **Relacionados:** [[Rotas e Controllers]], [[Paginação e Filtros]], [[Documentação com OpenAPI]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
