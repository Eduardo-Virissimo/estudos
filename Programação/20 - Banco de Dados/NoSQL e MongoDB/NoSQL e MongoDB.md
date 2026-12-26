---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Redis]]"
  - "[[Normalização]]"
  - "[[JSON]]"
proximo: "[[Replicação, Sharding e CAP]]"
relacionados:
  - "[[XML, BSON e Protocol Buffers]]"
  - "[[Modelagem e Diagrama ER]]"
  - "[[Grafos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# NoSQL e MongoDB

> [!abstract] Por que isso importa
> "SQL ou NoSQL?" é uma das perguntas mais comuns em entrevista e em reunião de arquitetura, e a resposta "MongoDB porque é mais moderno" é o jeito mais rápido de perder pontos. Bancos NoSQL resolvem problemas reais, mas outros que os relacionais resolvem melhor. Entender os tipos, o MongoDB na prática e os critérios de escolha te deixa responder com argumentos.

**Ao final, você consegue:**
- distinguir os principais tipos de banco NoSQL e pra que serve cada um;
- modelar e consultar documentos no MongoDB, decidindo entre embutir e referenciar;
- argumentar quando escolher um banco de documentos em vez do Postgres.

## Fichas soltas em vez de planilhas

O gancho: se o banco relacional são **planilhas que se conhecem**, o banco de documentos é uma **gaveta de fichas**. Cada ficha (documento) traz tudo sobre um assunto, num formato livre parecido com [[JSON]], e fichas da mesma gaveta (coleção) podem ter campos diferentes.

"NoSQL" é um guarda-chuva pra vários tipos:

| Tipo | Como guarda | Exemplos | Bom pra |
|---|---|---|---|
| documento | objetos JSON | MongoDB, Firestore | dados com formato variável, que são lidos juntos |
| chave-valor | chave → valor | [[Redis]], DynamoDB | cache, sessões, acesso por chave |
| colunar largo | linhas com colunas variáveis, distribuídas | Cassandra | escrita massiva (eventos, sensores) |
| grafo | nós e arestas | Neo4j | relações complexas (redes sociais, recomendação) ([[Grafos]]) |

## MongoDB na prática

Um documento de jogador no Mongo, guardado em BSON ([[XML, BSON e Protocol Buffers]]):

```js
{
  _id: ObjectId("6750a1..."),
  nick: "Sova_do_Sul",
  regiao: "br",
  jogos: [                                   // lista embutida no próprio documento
    { jogo: "valorant", rank: "Ouro 2" },
    { jogo: "lol", rank: "Prata 1" }
  ],
  horarios: ["noite", "madrugada"],
  criadoEm: ISODate("2026-12-01T20:00:00Z")
}
```

Repare: os jogos e horários, que no Postgres eram tabelas separadas com JOIN, aqui ficam **dentro** do documento. Ler o perfil completo é uma leitura só.

```ts
import { MongoClient } from "mongodb";
const db = new MongoClient(env.MONGO_URL).db("duos");
const jogadores = db.collection<Jogador>("jogadores");

await jogadores.insertOne({ nick: "Ana_Suporte", regiao: "br", jogos: [{ jogo: "lol", rank: "Ouro 1" }], horarios: ["noite"] });

const lista = await jogadores
  .find({ regiao: "br", "jogos.jogo": "lol" })   // procura dentro da lista embutida
  .sort({ criadoEm: -1 })
  .limit(20)
  .toArray();

await jogadores.updateOne({ nick: "Ana_Suporte" }, { $push: { horarios: "tarde" } });
```

## Embutir ou referenciar

A grande decisão de modelagem no Mongo:

- **Embutir** quando os dados são lidos **sempre juntos** e a lista é **limitada**: os jogos de um jogador (no máximo alguns).
- **Referenciar** (guardar o `_id` do outro documento) quando a lista **cresce sem limite** ou o dado é **compartilhado**: as mensagens de um match (podem ser milhares) ou o jogo em si (compartilhado por todos os jogadores).

> [!warning] Erro comum
> Embutir uma lista que cresce sem limite: todas as mensagens dentro do documento do match. Cada documento do Mongo tem um limite de 16 MB, e um documento enorme fica lento de ler e atualizar inteiro. Mensagens vão numa coleção própria, apontando pro match.

> [!warning] Erro comum
> Usar Mongo pra dados muito relacionados, e depois reinventar o JOIN no código: buscar os matches, depois os jogadores de cada um, depois as curtidas... (é o [[Problema N+1]] em outra roupa). Se o seu modelo está cheio de referências entre coleções e consultas que cruzam tudo, o dado é relacional, e o Postgres resolve melhor.

## Como escolher

Pra maioria das aplicações web (usuários, pedidos, relações entre entidades, transações), **comece pelo Postgres**. Ele tem constraints, JOINs, transações robustas e até guarda JSON (`jsonb`) quando parte dos dados é flexível. O banco de documentos ganha quando:

- os dados têm formato muito variável (catálogo com produtos de atributos diferentes, eventos de tipos diferentes);
- o acesso é quase sempre "pegar o documento inteiro por um id";
- precisa escalar a escrita horizontalmente em volumes enormes.

E "sem schema" não significa sem regras: as regras só saem do banco e vão pro código. Valide os documentos na aplicação ([[Validação com Zod]]).

## Resumo

- NoSQL é um guarda-chuva: documento, chave-valor, colunar e grafo, cada um pra um tipo de problema.
- No MongoDB, documentos parecidos com JSON numa coleção, com listas e objetos embutidos.
- Embuta o que é lido junto e limitado; referencie o que cresce sem limite ou é compartilhado.
- Dados muito relacionados no Mongo viram JOIN reinventado no código.
- Na dúvida, Postgres (com `jsonb` pra parte flexível); documentos quando o formato varia muito e o acesso é por documento inteiro.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Embutir ou referenciar? (a) o endereço de entrega de um usuário (um ou dois); (b) os comentários de um post de rede social; (c) os dados de um jogo (nome, logo) usados por milhares de jogadores; (d) as tags de um artigo.
2. Escreva a busca do MongoDB: jogadores da região "na" que jogam "valorant", os 10 mais recentes.
3. Um time quer usar MongoDB num sistema de pedidos com clientes, produtos, estoque e pagamentos. Que argumentos você daria a favor do Postgres?
4. Que tipo de banco NoSQL combina com: (a) sessões de login; (b) "amigos de amigos que gostam do mesmo jogo"; (c) milhões de leituras de sensores por minuto?
5. O que significa "o MongoDB não tem schema", e o que isso exige da aplicação?

> [!success]- Gabarito
> 1. (a) embutir; (b) referenciar (crescem sem limite); (c) referenciar (compartilhado); (d) embutir (lista pequena, lida junto).
> 2. `jogadores.find({ regiao: "na", "jogos.jogo": "valorant" }).sort({ criadoEm: -1 }).limit(10)`
> 3. Os dados são muito relacionados (pedido → cliente, produtos, pagamento), precisam de transações confiáveis (baixar estoque e registrar pagamento juntos) e de constraints (estoque não negativo, produto existente).
> 4. (a) chave-valor (Redis); (b) grafo (Neo4j); (c) colunar largo (Cassandra) ou um banco de séries temporais.
> 5. Que o banco não obriga os documentos de uma coleção a terem os mesmos campos e tipos. As regras passam a ser responsabilidade da aplicação, que precisa validar o que grava e lidar com documentos antigos em formatos diferentes.

## Me teste

> [!question]- Quais são os principais tipos de banco NoSQL?
> Documento (MongoDB), chave-valor (Redis), colunar largo (Cassandra) e grafo (Neo4j).

> [!question]- Quando embutir dados num documento do MongoDB?
> Quando são lidos sempre junto com o documento principal e a lista tem tamanho limitado.

> [!question]- Qual o sinal de que o MongoDB foi uma má escolha pra um sistema?
> Um modelo cheio de referências entre coleções e consultas que cruzam várias delas, reinventando JOINs no código.

> [!question]- Que formato, visto em [[XML, BSON e Protocol Buffers]], o MongoDB usa pra guardar os documentos, e o que ele acrescenta ao JSON?
> O BSON, um JSON binário com tipos extras como datas de verdade, inteiros e decimais separados e o `ObjectId`.

> [!question]+ Pra uma aplicação web nova com usuários, matches e mensagens, qual a escolha mais segura como banco principal?
> - a) MongoDB, porque é mais flexível
> - b) PostgreSQL, com `jsonb` se alguma parte precisar de flexibilidade
> - c) Redis, porque é o mais rápido
> - d) Neo4j, porque matches são relações
>
> > [!check]- Resposta
> > **b)** Os dados são relacionados e precisam de transações e constraints, o forte do Postgres; o `jsonb` cobre a parte flexível. O Redis (c) não é fonte da verdade, e o grafo (d) é especializado demais pro sistema inteiro.

## Conexões

**Antes:** [[Redis]], [[Normalização]], [[JSON]] · **Depois:** [[Replicação, Sharding e CAP]] · **Relacionados:** [[XML, BSON e Protocol Buffers]], [[Modelagem e Diagrama ER]], [[Grafos]]
