---
tipo: nota
importancia: media
tempo: 45 min
revisao: 15 min
pre-requisitos:
  - "[[DevTools]]"
proximo: "[[Insomnia]]"
relacionados:
  - "[[HTTP]]"
  - "[[Insomnia]]"
  - "[[Status Codes]]"
  - "[[Servidor HTTP com Node.js]]"
  - "[[Gestão de Secrets]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Postman

> [!abstract] Por que isso importa
> Você acabou de escrever a rota da API que cadastra usuários, mas a tela de cadastro ainda não existe. Como provar que funciona antes de abrir o PR? Com o Postman, você conversa direto com o servidor: monta o pedido, clica em Send e vê exatamente o que voltou. É também o primeiro lugar onde o time te pede pra "reproduzir o bug" de uma API.

**Ao final, você consegue:**
- montar uma requisição com método, URL, headers e body JSON e ler o status e a resposta;
- dizer, pelo status, se o erro é seu (4xx) ou do servidor (5xx), e o que conferir num 401;
- organizar requisições numa coleção com ambiente e testes, sem nenhuma URL ou token escrito à mão.

## Uma requisição é uma carta

Toda conversa com uma API é um **pedido** (a requisição) e uma **resposta**. Por baixo dos panos, o pedido é só um texto:

```http
POST /usuarios HTTP/1.1
Host: api.exemplo.com
Content-Type: application/json

{"nome": "Ana", "email": "ana@exemplo.com"}
```

Pense numa carta pra uma empresa. O **método** é o tipo do pedido: `GET` busca, `POST` cria, `PUT` e `PATCH` atualizam, `DELETE` apaga. A **URL** é o departamento: `/usuarios` pra lista, `/usuarios/42` pra um específico. Os **headers** são o envelope: quem manda (`Authorization`) e em que formato vem o conteúdo (`Content-Type`). O **body** é o texto da carta, os dados. Um `GET` normalmente não tem body: você só está pedindo pra ver.

No Postman, cada parte tem o seu lugar: o método no seletor ao lado da URL, e headers e body em abas logo abaixo. Faça a primeira numa API pública de treino: `GET https://jsonplaceholder.typicode.com/posts/1`, **Send**. Aparece **200** e um JSON com um post.

> [!warning] Erro comum
> Mandar um `POST` com JSON e o servidor responder como se o body estivesse vazio. Na aba Body, escolha **raw** e o formato **JSON**: o Postman só põe o `Content-Type: application/json` quando você escolhe JSON ali, e sem esse header muitos servidores nem tentam ler o corpo.

## O primeiro dígito conta a história

Toda resposta vem com um **status** de três dígitos. Você não precisa decorar dezenas deles: **o primeiro dígito já conta a história**.

| Faixa | Quer dizer | Exemplos |
|---|---|---|
| **2xx** | deu certo | `200 OK`, `201 Created` |
| **3xx** | vá pra outro lugar | `301`, `304` |
| **4xx** | **você** pediu errado | `400` dados inválidos, `401` não autenticado, `403` sem permissão, `404` não existe |
| **5xx** | o **servidor** falhou | `500` erro interno, `503` fora do ar |

A diferença que mais economiza tempo é entre 4 e 5. Com **4xx**, o problema está no seu pedido (rota, token, dados) e é você quem conserta. Com **5xx**, o servidor quebrou: vá olhar o log dele.

O 4xx do dia a dia é o **401**: o servidor não sabe quem você é. Confira se o token está na aba **Authorization**, se a variável dele foi preenchida e se não expirou. Não confunda com o **403**: aí o servidor sabe quem você é, mas você não tem permissão.

E se não vier resposta nenhuma, só um erro de conexão, o problema vem antes do HTTP: o servidor não está rodando, a porta está errada, ou você usou `https://` num servidor local que só fala `http://localhost:3000`.

## Coleções e ambientes

Depois de algumas requisições, vem a bagunça. As **coleções** são pastas que agrupam as requisições de uma API ("Usuários", "Pedidos"), e podem ser exportadas e compartilhadas: uma coleção bem feita vira uma documentação viva da API.

O segundo problema é mais perigoso. A mesma API roda no seu computador e em produção. Com o endereço escrito em cada requisição, cedo ou tarde você testa algo em produção achando que estava no local. Os **ambientes** guardam os valores que mudam, e você usa com chaves duplas:

```text
{{base_url}}/usuarios
Authorization: Bearer {{token}}
```

Um ambiente "Dev" com `base_url = http://localhost:3000`, outro "Prod" com o endereço real, e trocar é um clique no seletor do topo.

> [!warning] Erro comum
> Exportar e compartilhar uma coleção com um token real dentro. Quem receber o arquivo pode agir em seu nome, e se ele cair num repositório público, o token vazou. Deixe o valor da variável vazio na coleção e cada pessoa preenche no próprio ambiente.

## Testes e o token que se preenche sozinho

Cada requisição tem a aba **Scripts → Post-response** (em versões antigas, **Tests**), onde você escreve pequenos testes em JavaScript que rodam depois que a resposta chega:

```js
pm.test("Status é 201", () => {
  pm.response.to.have.status(201);           // falha se o status for outro
});

pm.test("Resposta tem id", () => {
  const json = pm.response.json();           // lê o corpo como JSON
  pm.expect(json).to.have.property("id");
});
```

Com testes assim e o **Collection Runner**, que roda a coleção inteira de uma vez, você tem uma bateria de testes da API: mudou o código, roda tudo e vê se continua verde.

O uso mais prático no dia a dia é outro. Toda API com login devolve um token que as outras requisições precisam. Em vez de copiar e colar, ponha isto no Post-response da requisição de login:

```js
const json = pm.response.json();
pm.environment.set("token", json.token);     // guarda no ambiente ativo
```

Agora você faz login uma vez e o `{{token}}` de todas as outras se preenche sozinho. Na aba **Authorization** da coleção, escolha **Bearer Token** com `{{token}}` e todas as requisições herdam.

> [!info]- Aprofundamento: rodar a coleção no terminal
> O **Newman** roda uma coleção exportada pela linha de comando (`npx newman run colecao.json -e ambiente.json`). É assim que times colocam os testes do Postman na CI.

## Resumo

- Status: 2xx deu certo, 4xx você pediu errado, 5xx o servidor falhou.
- Uma requisição tem método, URL, headers e body; JSON no body pede raw + JSON.
- 401 é "não sei quem você é" (confira o token); 403 é "sei, mas você não pode".
- Coleções organizam; ambientes guardam o que muda (`{{base_url}}`, `{{token}}`).
- Nada de token real em coleção compartilhada.

## Pratique

**Onde fazer:** no Postman; não sobra código pra guardar.

**Desafio (35 min).** Monte uma coleção "Estudo API" sobre o JSONPlaceholder, como se fosse a documentação de uma API do seu time. Crie um ambiente com `base_url = https://jsonplaceholder.typicode.com` e as requisições `GET /posts/1`, `GET /users/{{autor_id}}` e `POST /posts` (com body JSON de `title`, `body` e `userId`). A primeira deve guardar o `userId` da resposta em `autor_id`, pra segunda buscar o autor. Escreva um teste de status em cada uma e rode tudo no Collection Runner.

> [!todo] Pronto quando
> - nenhuma requisição tem a URL base escrita à mão;
> - o Runner passa nos três testes, com o `POST` esperando `201`;
> - a busca do autor devolve `Leanne Graham` sem você digitar o id;
> - mudando a primeira pra `/posts/11` e rodando de novo, a busca do autor traz outro usuário.

> [!tip]- Dica
> No Runner, a ordem importa: a requisição que guarda o `autor_id` precisa rodar antes da que usa. Arraste as requisições na coleção pra ordem certa.

> [!success]- Solução
> Post-response de `GET {{base_url}}/posts/1`:
> ```js
> pm.test("Status é 200", () => pm.response.to.have.status(200));
> pm.environment.set("autor_id", pm.response.json().userId); // guarda pra próxima
> ```
> Post-response de `POST {{base_url}}/posts` (body raw, JSON):
> ```js
> pm.test("Status é 201", () => pm.response.to.have.status(201));
> pm.test("Criou com id", () => pm.expect(pm.response.json()).to.have.property("id"));
> ```
> A busca do autor só precisa do teste de status `200`. O erro mais comum é rodar sem nenhum ambiente selecionado: `{{base_url}}` não é substituído e o Postman tenta abrir a URL literal, que dá erro de conexão. Detalhe do JSONPlaceholder: o `POST` responde `201`, mas não salva de verdade; um `GET` no id criado devolve `404`.

## Me teste

> [!question]- Quais são as quatro partes de uma requisição, e qual delas um `GET` normalmente não tem?
> Método, URL, headers e body. O `GET` normalmente não tem body, porque só pede pra ver algo.

> [!question]- Deu `401 Unauthorized`. O que significa e o que você confere?
> O servidor não sabe quem você é. Confira se o token está na aba Authorization (ou no header certo), se a variável dele está preenchida no ambiente ativo e se ele não expirou.

> [!question]- Qual a diferença entre coleção e ambiente?
> A coleção agrupa as requisições de uma API. O ambiente guarda as variáveis que mudam entre lugares, como `base_url` e `token`, e você troca todas com um clique.

> [!question]- A chamada pra sua API local não recebe resposta nenhuma, só erro de conexão. O que checar?
> Se o servidor está rodando, se a porta está certa e se você não usou `https://` num servidor local que só fala `http`.

> [!question]+ A requisição voltou `403 Forbidden`. O que isso quer dizer?
> - a) O token está ausente ou expirou
> - b) O servidor sabe quem você é, mas você não tem permissão pra isso
> - c) A rota não existe
> - d) O servidor caiu
>
> > [!check]- Resposta
> > **b)** 403 é falta de permissão com a identidade já conhecida. A a) é a confusão clássica: token ausente ou expirado dá 401. Rota inexistente é 404, e servidor com problema é 5xx.

> [!question]+ Qual faixa de status indica que o erro está no seu pedido?
> - a) 2xx
> - b) 3xx
> - c) 5xx
> - d) 4xx
>
> > [!check]- Resposta
> > **d)** 4xx quer dizer que você mandou algo errado: rota, token ou dados. A confusão comum é a c): 5xx é o servidor que falhou, e aí a investigação é no log dele.

## Consulta rápida

| Recurso | O que faz |
|---|---|
| `{{variavel}}` | Usa uma variável do ambiente ou da coleção |
| `pm.test()` / `pm.expect()` | Define um teste / faz uma verificação |
| `pm.response.to.have.status(200)` | Confere o status |
| `pm.response.json()` | Lê o corpo da resposta como JSON |
| `pm.environment.set("nome", valor)` | Salva uma variável no ambiente ativo |
| Collection Runner | Roda a coleção inteira, em ordem |

- [Postman Docs](https://learning.postman.com/docs/): a documentação oficial; a parte de escrever scripts e testes é a que mais vale.

## Conexões

**Antes:** [[DevTools]] · **Depois:** [[Insomnia]] · **Relacionados:** [[HTTP]], [[Status Codes]], [[Servidor HTTP com Node.js]], [[Gestão de Secrets]]
