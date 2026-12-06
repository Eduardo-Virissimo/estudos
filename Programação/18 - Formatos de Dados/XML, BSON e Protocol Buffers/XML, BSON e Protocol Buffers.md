---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[CSV]]"
  - "[[JSON]]"
proximo: "[[HTML Semântico]]"
relacionados:
  - "[[GraphQL e gRPC]]"
  - "[[NoSQL e MongoDB]]"
  - "[[Binário e Hexadecimal]]"
tags:
  - programacao/formatos
nivel: escrito
revisado:
---

# XML, BSON e Protocol Buffers

> [!abstract] Por que isso importa
> JSON é o padrão da web, mas não o único formato que você vai encontrar. A integração com a Receita (nota fiscal eletrônica) e com sistemas bancários antigos é em XML; o MongoDB guarda os dados em BSON; e serviços que trocam milhões de mensagens usam Protocol Buffers. Você não precisa dominar os três, mas precisa reconhecer cada um e saber por que ele existe.

**Ao final, você consegue:**
- ler um XML e dizer como ele se compara ao JSON;
- explicar o que o BSON acrescenta ao JSON e onde ele aparece;
- explicar por que o Protocol Buffers é menor e mais rápido, e o que ele exige em troca.

## O mesmo dado em quatro roupas

O gancho: é **o mesmo jogador vestido de quatro jeitos**. O conteúdo não muda; muda quem lê, quanto espaço ocupa e quanto custa ler.

```json
{"id": 7, "nick": "Sova_do_Sul", "rank": "Ouro 2"}
```

```xml
<jogador id="7">
  <nick>Sova_do_Sul</nick>
  <rank>Ouro 2</rank>
</jogador>
```

BSON e Protocol Buffers são **binários**: não dá pra abrir num editor de texto e ler. O mesmo jogador vira uma sequência de bytes, bem menor no caso do Protocol Buffers.

## XML: o veterano dos sistemas legados

XML usa **tags** de abre-e-fecha, como o HTML, e cada informação pode ser uma tag (`<nick>`) ou um **atributo** (`id="7"`). É mais verboso que JSON (cada nome aparece duas vezes) e mais difícil de ler no código, mas tem coisas que o JSON não tem de fábrica: **esquemas** que validam o documento (XSD), **namespaces** pra misturar vocabulários e assinatura digital padronizada.

Por isso ele ainda manda em lugares regulados: **nota fiscal eletrônica (NF-e)**, integrações bancárias e governamentais, e formatos como SVG, RSS e o `.docx` por dentro. No Node, você lê com uma biblioteca como a `fast-xml-parser`.

## BSON: o JSON do MongoDB

BSON (*Binary JSON*) é como o MongoDB guarda os documentos. Ele parece JSON pra quem usa, mas em binário, e com **tipos que o JSON não tem**: data de verdade (o JSON só tem texto), números inteiros e decimais separados, dados binários e o `ObjectId` (o id padrão do Mongo).

```ts
// Você escreve objetos normais; o driver converte pra BSON
await jogadores.insertOne({ nick: "Sova_do_Sul", criadoEm: new Date() }); // a data é guardada como data, não como texto
```

Você quase nunca mexe no BSON direto: é o formato interno do [[NoSQL e MongoDB|MongoDB]]. Saber que ele existe explica por que um documento do Mongo tem `ObjectId("...")` e datas que o JSON comum não teria.

## Protocol Buffers: pequeno e rápido, com contrato

Protocol Buffers (*protobuf*) é o formato do [[GraphQL e gRPC|gRPC]]. Você descreve a mensagem num arquivo `.proto`, e uma ferramenta gera o código que lê e escreve:

```protobuf
message Jogador {
  int32 id = 1;      // o número é a "etiqueta" do campo no binário
  string nick = 2;
  string rank = 3;
}
```

No binário, os **nomes dos campos não viajam**: vai só a etiqueta (o número) e o valor. Por isso a mensagem é muito menor e mais rápida de ler que JSON. O preço é que os dois lados precisam do mesmo `.proto` pra entender os bytes, e não dá pra ler a mensagem a olho.

## Como escolher

| Formato | Pra quê | Lê a olho? |
|---|---|---|
| JSON | APIs web, configuração simples | sim |
| XML | sistemas legados, documentos regulados (NF-e) | sim, com esforço |
| BSON | armazenamento interno do MongoDB | não |
| Protocol Buffers | comunicação rápida entre serviços (gRPC) | não |

> [!warning] Erro comum
> Mudar o número de um campo no `.proto` (ou reaproveitar o número de um campo apagado). Como só o número viaja no binário, o serviço que ainda usa o `.proto` antigo lê o valor no campo errado, sem nenhum erro: um `rank` vira `nick` em silêncio. Números de campo são para sempre: campo novo ganha número novo, e campo apagado tem o número marcado como `reserved`.

## Resumo

- Mesmo dado, quatro roupas: muda quem lê, o tamanho e o custo de ler, não o conteúdo.
- XML: tags, verboso, com esquemas e assinatura padronizados; vive em NF-e e sistemas legados.
- BSON: o JSON binário do MongoDB, com tipos extras como data e `ObjectId`.
- Protocol Buffers: binário com contrato `.proto`, sem nomes de campo na mensagem; pequeno e rápido.
- Pra API web nova, JSON; os outros quando o contexto pede.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Escreva em XML o objeto `{"id": 12, "jogo": "lol", "funcoes": ["mid", "suporte"]}`.
2. Você vai integrar o sistema de uma loja com a emissão de nota fiscal eletrônica. Que formato vai encontrar?
3. Por que uma data guardada no MongoDB não vira texto, como aconteceria num arquivo JSON?
4. Por que uma mensagem em Protocol Buffers é menor que a mesma em JSON?
5. Um colega quer trocar o JSON da API pública do Duos por Protocol Buffers "pra ficar mais rápido". Que problemas isso criaria?

> [!success]- Gabarito
> 1. Assim:
> ```xml
> <perfil id="12">
>   <jogo>lol</jogo>
>   <funcoes>
>     <funcao>mid</funcao>
>     <funcao>suporte</funcao>
>   </funcoes>
> </perfil>
> ```
> 2. XML, que é o formato da NF-e.
> 3. Porque o MongoDB guarda em BSON, que tem um tipo de data próprio; o JSON só tem texto, número, booleano, nulo, lista e objeto.
> 4. Porque os nomes dos campos não viajam: cada campo vai como uma etiqueta numérica e o valor, em binário.
> 5. O front e qualquer cliente precisariam do `.proto` e de código gerado pra ler as respostas, o navegador não lê direto, e ninguém consegue depurar abrindo a resposta. O ganho de velocidade quase não importa entre um usuário e a API.

## Me teste

> [!question]- Onde o XML ainda é usado, e por quê?
> Em sistemas legados e documentos regulados, como a nota fiscal eletrônica, porque tem esquemas de validação, namespaces e assinatura digital padronizados.

> [!question]- O que o BSON tem que o JSON não tem?
> É binário e tem tipos extras: data de verdade, inteiros e decimais separados, dados binários e o `ObjectId` do MongoDB.

> [!question]- O que o Protocol Buffers exige em troca de ser pequeno e rápido?
> Os dois lados precisam do mesmo arquivo `.proto` (o contrato) pra entender os bytes, e a mensagem não pode ser lida a olho.

> [!question]- Por que o [[GraphQL e gRPC|gRPC]] usa Protocol Buffers e não JSON?
> Porque ele é feito pra comunicação entre serviços em grande volume, onde mensagens menores e mais rápidas de ler fazem diferença, e o contrato rígido do `.proto` é uma vantagem.

> [!question]+ Qual formato você vai encontrar ao integrar com a emissão de nota fiscal eletrônica no Brasil?
> - a) JSON
> - b) XML
> - c) BSON
> - d) Protocol Buffers
>
> > [!check]- Resposta
> > **b)** A NF-e é um documento XML assinado digitalmente, seguindo um esquema definido pela Receita.

## Conexões

**Antes:** [[CSV]], [[JSON]] · **Depois:** [[HTML Semântico]] · **Relacionados:** [[GraphQL e gRPC]], [[NoSQL e MongoDB]], [[Binário e Hexadecimal]]
