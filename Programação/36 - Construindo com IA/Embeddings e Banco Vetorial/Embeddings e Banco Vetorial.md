---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Tool Use (Function Calling)]]"
  - "[[Índices e EXPLAIN]]"
proximo: "[[RAG]]"
relacionados:
  - "[[Álgebra Linear]]"
  - "[[PostgreSQL]]"
  - "[[Subconsultas, CTEs e Views]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Embeddings e Banco Vetorial

> [!abstract] Por que isso importa
> Busca por palavra-chave acha "regras de denúncia" quando o texto tem exatamente essas palavras. Mas o jogador pergunta "posso ser banido por xingar no chat?", e a regra certa fala em "linguagem ofensiva" e "suspensão". Embeddings transformam texto em números de um jeito que **textos com significado parecido ficam perto**, mesmo sem palavras em comum. Com eles você faz busca semântica, recomendação e agrupamento, e a base do [[RAG]].

**Ao final, você consegue:**
- explicar o que é um embedding e o que significa "dois textos estarem perto";
- guardar e buscar embeddings no Postgres com pgvector;
- reconhecer quando busca semântica ajuda e quando busca comum é melhor.

## O mapa dos significados

O gancho: imagine um **mapa** onde cada frase vira um ponto. Frases sobre "banimento" ficam num bairro, frases sobre "horário de jogo" em outro, e "fui suspenso por xingar" mora pertinho de "linguagem ofensiva leva a suspensão", mesmo sem nenhuma palavra igual. Um embedding é o **endereço** da frase nesse mapa; buscar é perguntar "quem mora perto deste endereço?".

Na prática, o mapa não tem 2 dimensões, tem centenas ou milhares: um embedding é um **vetor** (uma lista de números) como `[0.012, -0.338, 0.091, ...]`, com, por exemplo, 1024 posições. Quem gera é um **modelo de embeddings**, diferente do modelo de chat, oferecido por vários provedores (como Voyage AI e OpenAI) ou em versões abertas que rodam localmente.

## Distância entre significados

"Perto" se mede com **similaridade de cosseno**: o quanto dois vetores apontam pra mesma direção ([[Álgebra Linear]]). Vai de -1 a 1; quanto mais perto de 1, mais parecidos.

```ts
function cosseno(a: number[], b: number[]): number {
  let produto = 0, normaA = 0, normaB = 0;
  for (let i = 0; i < a.length; i++) {
    produto += a[i] * b[i];
    normaA += a[i] ** 2;
    normaB += b[i] ** 2;
  }
  return produto / (Math.sqrt(normaA) * Math.sqrt(normaB));
}
```

Você quase nunca escreve isso: o banco faz. Mas saber que é "comparar a direção de duas setas" tira a mágica.

Regras de ouro:
- **Mesmo modelo pra tudo**: embeddings de modelos diferentes vivem em mapas diferentes; não dá pra comparar. Trocou de modelo, gere tudo de novo.
- **Pergunta e documento** passam pelo mesmo modelo (alguns modelos pedem pra indicar se o texto é uma pergunta ou um documento).

## Guardando no Postgres com pgvector

Não precisa de um banco novo: a extensão **pgvector** adiciona o tipo `vector` e a busca por proximidade ao Postgres que você já usa ([[PostgreSQL]]).

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE trechos_regras (
  id        serial PRIMARY KEY,
  documento text NOT NULL,          -- de onde veio (ex.: "regras-da-comunidade.md")
  conteudo  text NOT NULL,          -- o trecho em si
  embedding vector(1024) NOT NULL   -- o tamanho do vetor do modelo escolhido
);

-- índice aproximado: busca rápida mesmo com milhões de linhas
CREATE INDEX ON trechos_regras USING hnsw (embedding vector_cosine_ops);
```

```sql
-- os 5 trechos mais próximos da pergunta ($1 é o embedding da pergunta)
SELECT documento, conteudo, 1 - (embedding <=> $1) AS similaridade
FROM trechos_regras
ORDER BY embedding <=> $1
LIMIT 5;
```

O operador `<=>` é a **distância** de cosseno (0 é idêntico); por isso a similaridade é `1 - distância`. O índice HNSW é **aproximado**: troca um pouquinho de precisão por muita velocidade, como os índices que você já conhece trocam espaço por tempo ([[Índices e EXPLAIN]]).

Bancos vetoriais dedicados (Pinecone, Qdrant, Weaviate) existem pra escalas muito grandes ou recursos específicos; pra quase todo projeto, pgvector basta e mantém tudo num lugar só.

## Quando usar (e quando não)

| Busca semântica brilha | Busca comum é melhor |
|---|---|
| perguntas em linguagem natural | nomes, códigos, ids exatos (`Mid_or_Feed`, `ERR_403`) |
| sinônimos e paráfrases | filtros estruturados (rank, data, jogo) |
| "coisas parecidas com esta" (recomendação) | quando o usuário sabe a palavra exata |

Muitas vezes o melhor é **combinar**: busca full-text e semântica juntas (busca **híbrida**), mais os filtros normais de SQL (`WHERE jogo = 'valorant'`).

> [!warning] Erro comum
> Gerar o embedding de um documento inteiro de 30 páginas como um único vetor. O vetor vira a "média" de todos os assuntos, e não fica perto de nenhuma pergunta específica. Quebre em **trechos** (parágrafos ou seções de poucas centenas de palavras), cada um com seu embedding. Como quebrar bem é parte do [[RAG]].

## Resumo

- Embedding é o endereço do texto no mapa dos significados: um vetor com centenas ou milhares de números.
- Textos parecidos ficam perto; "perto" é similaridade de cosseno.
- O mesmo modelo de embeddings pra perguntas e documentos; trocou, gera tudo de novo.
- pgvector: tipo `vector`, operador `<=>`, índice HNSW aproximado, no Postgres que você já tem.
- Semântica pra linguagem natural e paráfrases; comum pra termos exatos e filtros; híbrida costuma ser o melhor.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Calcule a similaridade de cosseno entre `[1, 0]` e `[0, 1]`, e entre `[1, 1]` e `[2, 2]`. O que cada resultado significa?
2. Busca semântica, comum ou híbrida? (a) achar o jogador `Ana_Suporte`; (b) "como faço pra parar de receber convites?" na central de ajuda; (c) regras sobre "trapaça" só da categoria Valorant.
3. Por que não dá pra comparar um embedding gerado pelo modelo A com um gerado pelo modelo B?
4. Uma consulta retornou distância `<=>` igual a 0.15. Qual a similaridade?
5. Por que quebrar documentos longos em trechos antes de gerar embeddings?

> [!success]- Gabarito
> 1. `[1,0]` e `[0,1]`: 0 (perpendiculares, sem relação). `[1,1]` e `[2,2]`: 1 (mesma direção; o tamanho não importa).
> 2. (a) comum (termo exato); (b) semântica; (c) híbrida: semântica pra "trapaça" e filtro SQL pro jogo.
> 3. Porque cada modelo constrói o seu próprio "mapa"; as posições não têm o mesmo significado entre modelos.
> 4. 1 − 0.15 = 0.85.
> 5. Porque um vetor de um documento inteiro mistura todos os assuntos e não fica perto de nenhuma pergunta específica; trechos menores representam ideias específicas.

## Me teste

> [!question]- O que é um embedding?
> Um vetor de números que representa o significado de um texto, de forma que textos com significados parecidos fiquem próximos.

> [!question]- O que mede a similaridade de cosseno?
> O quanto dois vetores apontam pra mesma direção, de -1 a 1; perto de 1 significa textos parecidos.

> [!question]- Pra que serve a extensão pgvector?
> Pra guardar vetores no Postgres e buscar os mais próximos com índices próprios, sem precisar de outro banco.

> [!question]- Que troca o índice HNSW faz, comparado aos [[Índices e EXPLAIN]] comuns?
> É aproximado: aceita perder um pouco de precisão em troca de muita velocidade na busca por vizinhos.

> [!question]+ O usuário busca pelo nick exato "Sova_do_Sul". Qual busca é a mais adequada?
> - a) Semântica com embeddings
> - b) Comum, por igualdade ou prefixo no texto
> - c) Nenhuma; não dá pra buscar nicks
> - d) Gerar um embedding pra cada letra
>
> > [!check]- Resposta
> > **b)** Termos exatos são o caso da busca comum. Embeddings ajudam com significado e paráfrases, não com identificadores.

## Conexões

**Antes:** [[Tool Use (Function Calling)]], [[Índices e EXPLAIN]] · **Depois:** [[RAG]] · **Relacionados:** [[Álgebra Linear]], [[PostgreSQL]], [[Subconsultas, CTEs e Views]]
