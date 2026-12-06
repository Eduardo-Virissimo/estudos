---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[REST]]"
proximo: "[[JSON]]"
relacionados:
  - "[[XML, BSON e Protocol Buffers]]"
  - "[[Monólito e Microsserviços]]"
  - "[[Problema N+1]]"
tags:
  - programacao/http
nivel: escrito
revisado:
---

# GraphQL e gRPC

> [!abstract] Por que isso importa
> REST resolve a maioria dos casos, e é o que você vai construir. Mas vagas citam GraphQL (comum em apps com muitas telas, como o GitHub e a Shopify) e gRPC (comum na comunicação entre microsserviços), e em entrevista aparece "qual a diferença entre REST e GraphQL?". O objetivo aqui é saber o problema que cada um resolve e reconhecer quando faria sentido.

**Ao final, você consegue:**
- explicar o problema do over-fetching e do under-fetching e como o GraphQL resolve;
- explicar por que o gRPC é usado entre serviços e não entre navegador e servidor;
- escolher entre REST, GraphQL e gRPC num cenário descrito.

## Cardápio fixo, self-service e o telefone interno

O gancho são três jeitos de pedir comida. **REST** é o **cardápio fixo**: cada prato (rota) vem como está, e se você quer só o arroz, recebe o prato inteiro. **GraphQL** é o **self-service**: uma porta só, e você monta exatamente o prato que quer. **gRPC** é o **telefone interno da cozinha**: rápido e combinado, feito pra os funcionários conversarem entre si, não pra o cliente usar.

## GraphQL: o cliente escolhe os campos

Uma tela de perfil precisa do nick, dos 3 últimos matches e do rank de cada um. Em REST, isso costuma virar várias requisições, cada uma trazendo campos que a tela nem usa:

```text
GET /jogadores/7              → 30 campos, a tela usa 2   (over-fetching)
GET /jogadores/7/matches      → os ids dos matches
GET /jogadores/12, /15, /20   → mais 3 requisições          (under-fetching)
```

Em GraphQL, existe **uma** rota (`POST /graphql`), e o cliente descreve exatamente o que quer:

```graphql
query {
  jogador(id: 7) {
    nick
    matches(ultimos: 3) {
      parceiro { nick rank }
    }
  }
}
```

A resposta tem exatamente esse formato, nem mais, nem menos. O servidor define um **schema** com os tipos disponíveis, e o cliente navega por ele.

O preço: cache HTTP fica mais difícil (é tudo `POST` numa URL só), uma consulta mal feita pode pedir dados demais e derrubar o banco, e o servidor precisa de cuidado com o [[Problema N+1]] (cada `parceiro` pode virar uma consulta ao banco). Vale a pena quando há **muitos clientes diferentes** (web, mobile, parceiros) pedindo recortes diferentes dos mesmos dados.

## gRPC: chamadas rápidas entre serviços

gRPC faz um serviço **chamar uma função de outro** como se fosse local. O contrato é escrito num arquivo `.proto`, e a ferramenta gera o código dos dois lados:

```protobuf
service Matchmaking {
  rpc BuscarCompativeis (Pedido) returns (ListaDeJogadores);
}
message Pedido { int32 jogador_id = 1; string regiao = 2; }
```

As mensagens viajam em binário ([[XML, BSON e Protocol Buffers|Protocol Buffers]]), bem menores e mais rápidas de ler que JSON, sobre HTTP/2. Por isso o gRPC aparece entre **microsserviços** ([[Monólito e Microsserviços]]), onde milhões de chamadas internas por minuto fazem a eficiência valer. No navegador, ele não funciona direto (precisaria de uma camada extra), então pra front-end o normal é REST ou GraphQL.

## Como escolher

| Cenário | Escolha |
|---|---|
| API de um projeto, um front e um back | REST |
| Muitas telas e clientes pedindo recortes diferentes | GraphQL |
| Serviços internos conversando muito, com contrato rígido | gRPC |
| Não sabe | REST: é o padrão, todo mundo sabe usar, e dá pra mudar depois |

> [!warning] Erro comum
> Trocar REST por GraphQL num projeto pequeno "porque é moderno". Com um front e um back, você ganha pouco (o front já pede só o que precisa) e paga caro: schema, resolvers, cuidado com N+1 e consultas abusivas, e o cache HTTP que vinha de graça. GraphQL resolve o problema de **muitos clientes diferentes**; se você não tem esse problema, fique no REST.

## Resumo

- REST é o cardápio fixo, GraphQL é o self-service, gRPC é o telefone interno da cozinha.
- GraphQL: uma rota, o cliente pede exatamente os campos; resolve over-fetching e under-fetching.
- GraphQL custa cache mais difícil, risco de consultas pesadas e cuidado com N+1 no servidor.
- gRPC: chamada de função entre serviços, contrato em `.proto`, binário e rápido; não é pra navegador.
- Na dúvida, REST.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Explique com as suas palavras o que é over-fetching e dê um exemplo da API do Duos.
2. Um app tem versão web, app de celular e um painel de parceiros, cada um mostrando recortes diferentes dos mesmos dados. REST ou GraphQL? Por quê?
3. Por que o gRPC não é a escolha natural pra a API que o React do Duos vai chamar?
4. Dez microsserviços internos trocam milhões de mensagens por minuto e querem um contrato rígido entre eles. O que usar?
5. Por que o cache HTTP do navegador funciona mal com GraphQL?
6. Escreva a consulta GraphQL que pede só o `nick` e o `rank` do jogador 7.

> [!success]- Gabarito
> 1. Receber mais dados do que a tela precisa: `GET /jogadores/7` devolve 30 campos e a tela só mostra o nick e o rank.
> 2. GraphQL: cada cliente pede exatamente o recorte que usa, sem uma rota REST pra cada combinação.
> 3. Porque o navegador não fala gRPC direto (precisaria de uma camada extra), e o ganho de eficiência importa pouco entre um usuário e a API.
> 4. gRPC: binário, rápido e com o contrato gerado a partir do `.proto`.
> 5. Porque quase tudo é `POST` na mesma URL (`/graphql`), e o cache HTTP se baseia em URL e GET.
> 6. `query { jogador(id: 7) { nick rank } }`

## Me teste

> [!question]- Que problema o GraphQL resolve?
> O over-fetching (receber campos que não usa) e o under-fetching (precisar de várias requisições pra montar uma tela): o cliente pede exatamente os campos, numa consulta só.

> [!question]- Onde o gRPC costuma ser usado, e por quê?
> Na comunicação entre serviços internos (microsserviços), porque é binário, rápido e tem um contrato rígido gerado a partir do `.proto`.

> [!question]- Cite uma desvantagem do GraphQL em relação ao REST.
> O cache HTTP fica mais difícil (tudo é POST numa URL só), e consultas muito profundas podem sobrecarregar o servidor; também exige cuidado com o problema N+1.

> [!question]- Qual princípio de [[REST]] o GraphQL abandona, e o que ganha com isso?
> O de recursos com URLs e métodos próprios: tudo passa por uma rota só. Em troca, o cliente ganha a liberdade de pedir exatamente o formato de dados que precisa.

> [!question]+ Um projeto pessoal com um front em React e uma API em Node. Qual a melhor escolha inicial?
> - a) gRPC, por ser mais rápido
> - b) GraphQL, por ser mais moderno
> - c) REST, por ser o padrão simples e suficiente
> - d) Os três ao mesmo tempo
>
> > [!check]- Resposta
> > **c)** Com um cliente só, REST resolve tudo, é o que todo mundo conhece e tem cache e ferramentas prontas. GraphQL (b) compensa com muitos clientes diferentes; gRPC (a) nem roda direto no navegador.

## Conexões

**Antes:** [[REST]] · **Depois:** [[JSON]] · **Relacionados:** [[XML, BSON e Protocol Buffers]], [[Monólito e Microsserviços]], [[Problema N+1]]
