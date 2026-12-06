---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Testes de Integração]]"
  - "[[YAML]]"
  - "[[REST]]"
proximo: "[[PostgreSQL]]"
relacionados:
  - "[[Documentação]]"
  - "[[Postman]]"
  - "[[Validação com Zod]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Documentação com OpenAPI

> [!abstract] Por que isso importa
> Quem vai usar a sua API (o front, outro time, você daqui a seis meses) precisa saber quais rotas existem, o que mandar e o que volta. Um README desatualizado não serve. A OpenAPI é o formato padrão pra descrever uma API, e dela sai uma página interativa (o Swagger UI) onde dá pra testar cada rota no navegador. Em entrevista e portfólio, uma API com `/docs` funcionando passa uma impressão bem mais profissional.

**Ao final, você consegue:**
- ler um documento OpenAPI e entender rotas, parâmetros, corpos e respostas;
- explicar o que o Swagger UI faz com esse documento;
- escolher entre escrever o documento à mão e gerá-lo a partir dos esquemas do código.

## A planta baixa da API

O gancho: o documento OpenAPI é a **planta baixa** da API. Assim como a planta mostra cada cômodo, porta e medida sem você precisar entrar na casa, a OpenAPI mostra cada rota, o que entra e o que sai, sem ler o código. E de uma planta dá pra gerar outras coisas: o Swagger UI desenha a página interativa, e ferramentas geram o cliente TypeScript pro front.

É um arquivo [[YAML]] (ou JSON):

```yaml
openapi: 3.1.0
info:
  title: API do Duos
  version: 1.0.0
paths:
  /jogadores/{id}:
    get:
      summary: Busca um jogador pelo id
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200":
          description: O jogador
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Jogador" }
        "404":
          description: Jogador não encontrado
components:
  schemas:
    Jogador:
      type: object
      required: [id, nick, jogo]
      properties:
        id: { type: integer }
        nick: { type: string, minLength: 3, maxLength: 20 }
        jogo: { type: string, enum: [valorant, lol] }
```

As partes: `paths` (as rotas e os verbos), `parameters` (o que vai no caminho, na query, nos headers), `requestBody` (o corpo), `responses` (cada status possível) e `components/schemas` (os formatos reaproveitados, como o `Jogador`).

## O Swagger UI

O Swagger UI lê esse arquivo e gera uma página com todas as rotas, os exemplos e um botão "Try it out" que faz a requisição de verdade. No Express:

```ts
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";

const documento = parse(await readFile("openapi.yaml", "utf-8"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(documento));
```

Abra `http://localhost:3000/docs` e a API se explica sozinha.

## À mão ou gerada do código

| Escrever o YAML à mão | Gerar dos esquemas do código |
|---|---|
| simples de começar, sem dependências | o documento sai dos esquemas do Zod que já validam as rotas |
| desatualiza fácil: mudou a rota, esqueceu o YAML | não desatualiza: mudou o esquema, mudou a documentação |
| bom pra APIs pequenas ou desenhadas antes do código | bom pra APIs que crescem |

Bibliotecas como `zod-openapi` geram o documento a partir dos esquemas de [[Validação com Zod]]: a mesma fonte valida a requisição, dá o tipo e documenta.

> [!warning] Erro comum
> Documentação que mente: o YAML diz que `POST /jogadores` devolve 200, e a API devolve 201; o campo `rank` foi renomeado e a documentação não. Documentação errada é pior que nenhuma, porque as pessoas confiam nela. Ou gere do código, ou trate o YAML como código: muda junto, no mesmo commit, revisado no PR.

## Resumo

- O documento OpenAPI é a planta baixa da API: rotas, parâmetros, corpos e respostas num arquivo YAML ou JSON.
- `paths` com os verbos, `responses` por status, `components/schemas` pros formatos reaproveitados.
- O Swagger UI transforma o documento numa página interativa em `/docs`.
- À mão é simples e desatualiza; gerado dos esquemas do Zod, acompanha o código.
- Documentação errada é pior que nenhuma: muda junto com a API.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. No trecho de exemplo da nota, onde está dito que o `id` é obrigatório e é um número inteiro?
2. Escreva, em YAML OpenAPI, a resposta `201` de `POST /jogadores` devolvendo um `Jogador`.
3. O `nick` passou a aceitar até 30 caracteres no esquema Zod da API, mas o YAML escrito à mão ainda diz 20. O que acontece com quem confia na documentação?
4. Que vantagem o front ganha se a API tiver um documento OpenAPI correto, além de ler a página?
5. Uma API de três rotas, que você vai entregar num desafio técnico amanhã: à mão ou gerada? E uma API de 60 rotas mantida por um time?

> [!success]- Gabarito
> 1. Em `parameters`, no item `id`: `required: true` e `schema: { type: integer }`.
> 2. Assim:
> ```yaml
> "201":
>   description: Jogador criado
>   content:
>     application/json:
>       schema: { $ref: "#/components/schemas/Jogador" }
> ```
> 3. O front valida ou corta o nick em 20 e recusa nicks válidos; quem integra acha que a API tem um limite que ela não tem. A documentação deixou de ser confiável.
> 4. Pode gerar automaticamente o cliente TypeScript com os tipos das respostas, sem escrever os tipos à mão.
> 5. Três rotas pra amanhã: à mão resolve. Sessenta rotas com um time: gerada dos esquemas, pra não desatualizar.

## Me teste

> [!question]- O que é o documento OpenAPI?
> Uma descrição padronizada da API, em YAML ou JSON, com as rotas, parâmetros, corpos de requisição e respostas de cada status.

> [!question]- O que o Swagger UI faz?
> Lê o documento OpenAPI e gera uma página interativa com todas as rotas, onde dá pra ver os formatos e fazer requisições de teste.

> [!question]- Qual a vantagem de gerar o documento a partir dos esquemas do Zod?
> A mesma fonte valida, dá o tipo e documenta, então a documentação muda junto com o código e não desatualiza.

> [!question]- Que formato visto em [[YAML]] é usado no documento, e qual a pegadinha mais comum ao escrevê-lo?
> O próprio YAML; a pegadinha é o recuo: um espaço a mais ou a menos muda a estrutura, por exemplo tirando uma resposta de dentro de `responses`.

> [!question]+ Por que os status nas `responses` aparecem entre aspas (`"200":`) no YAML da OpenAPI?
> - a) É só estilo, tanto faz
> - b) Pra serem lidos como texto, já que as chaves do mapa de respostas são textos e o YAML leria `200` como número
> - c) Porque o Swagger UI não aceita números
> - d) Pra indicar que são opcionais
>
> > [!check]- Resposta
> > **b)** As chaves de `responses` são textos (inclusive `default` e padrões como `4XX`). Sem aspas, o YAML lê `200` como número, e algumas ferramentas reclamam. É a regra do YAML: na dúvida, aspas.

## Conexões

**Antes:** [[Testes de Integração]], [[YAML]], [[REST]] · **Depois:** [[PostgreSQL]] · **Relacionados:** [[Documentação]], [[Postman]], [[Validação com Zod]]
