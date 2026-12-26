---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Chaves e Constraints]]"
proximo: "[[JOIN]]"
relacionados:
  - "[[Normalização]]"
  - "[[Requisitos e User Stories]]"
  - "[[DDD]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Modelagem e Diagrama ER

> [!abstract] Por que isso importa
> Mudar código é barato; mudar a estrutura de um banco com milhões de linhas em produção é caro e arriscado. Por isso vale gastar meia hora desenhando as tabelas antes de criar qualquer uma. Uma modelagem ruim aparece meses depois como consultas impossíveis, dados duplicados e migrations dolorosas. E "modele o banco de um sistema X" é exercício clássico de entrevista.

**Ao final, você consegue:**
- tirar entidades, atributos e relacionamentos de uma descrição do sistema;
- reconhecer relacionamentos 1:1, 1:N e N:N e implementar cada um com chaves;
- desenhar o diagrama ER e transformá-lo em `CREATE TABLE`.

## Substantivos e verbos

O gancho: modelar é **sublinhar os substantivos e os verbos** da descrição do sistema. Os substantivos importantes viram **entidades** (tabelas); os detalhes de cada um viram **atributos** (colunas); os verbos que ligam dois substantivos viram **relacionamentos**.

> "Um **jogador** tem um **perfil** com nick e bio. Ele **joga** vários **jogos**, cada um com o rank dele naquele jogo. Jogadores **curtem** outros jogadores, e duas curtidas mútuas formam um **match**, onde os dois podem **trocar mensagens**."

Substantivos: jogador, perfil, jogo, curtida, match, mensagem. Verbos: tem, joga, curtem, trocam. Agora, a pergunta que define tudo: **quantos de um se ligam a quantos do outro?**

## Os três tipos de relacionamento

**1:1 (um pra um).** Um jogador tem um perfil; um perfil é de um jogador. Muitas vezes vira colunas na mesma tabela. Separe só se uma parte for grande, opcional ou acessada raramente.

**1:N (um pra muitos).** Um match tem muitas mensagens; uma mensagem é de um match. A chave estrangeira fica **do lado do "muitos"**:

```sql
CREATE TABLE mensagens (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  match_id bigint NOT NULL REFERENCES matches(id) ON DELETE CASCADE,  -- o lado N aponta pro 1
  autor_id bigint NOT NULL REFERENCES jogadores(id),
  texto    text NOT NULL,
  enviada_em timestamptz NOT NULL DEFAULT now()
);
```

**N:N (muitos pra muitos).** Um jogador joga vários jogos; um jogo é jogado por vários jogadores. Não cabe numa coluna: precisa de uma **tabela intermediária**, com uma chave estrangeira pra cada lado. E ela pode guardar dados **da relação**:

```sql
CREATE TABLE jogadores_jogos (
  jogador_id bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
  jogo_id    bigint NOT NULL REFERENCES jogos(id),
  rank       text,                       -- o rank é da relação: "Ana é Ouro NO Valorant"
  PRIMARY KEY (jogador_id, jogo_id)
);
```

O `rank` não é do jogador (ele tem um rank por jogo) nem do jogo: é da **combinação**. Atributos assim são o sinal de que existe uma tabela intermediária.

> [!warning] Erro comum
> Guardar uma lista numa coluna: `jogos text` com `"valorant,lol"`. Parece prático até você precisar buscar "jogadores de LoL" (um `LIKE '%lol%'` que também acha "lolzinho"), contar jogadores por jogo, ou guardar o rank de cada um. N:N é tabela intermediária, sempre.

## O diagrama ER

O diagrama entidade-relacionamento desenha as tabelas como caixas e os relacionamentos como linhas. O formato mais usado hoje é o "pé de galinha" (*crow's foot*), e o Mermaid, que o Obsidian e o GitHub desenham, escreve isso em texto:

```mermaid
erDiagram
  JOGADORES ||--o{ JOGADORES_JOGOS : joga
  JOGOS ||--o{ JOGADORES_JOGOS : "é jogado em"
  JOGADORES ||--o{ CURTIDAS : "curte (de)"
  JOGADORES ||--o{ CURTIDAS : "é curtido (para)"
  MATCHES ||--o{ MENSAGENS : tem
  JOGADORES ||--o{ MENSAGENS : escreve
```

Lendo a notação: `||` é "exatamente um", `o{` é "zero ou muitos". `JOGADORES ||--o{ CURTIDAS` lê-se "um jogador tem zero ou muitas curtidas".

## O processo, do zero

1. Escreva em uma ou duas frases o que o sistema faz.
2. Sublinhe substantivos (entidades) e verbos (relacionamentos).
3. Pra cada relacionamento, pergunte "um X tem quantos Y? e um Y tem quantos X?". Isso dá 1:1, 1:N ou N:N.
4. Liste os atributos de cada entidade e pergunte, pra cada um: "é da entidade ou da relação?".
5. Desenhe o diagrama e **teste com as perguntas** que o sistema precisa responder: "quais os matches da Ana?", "quantos jogadores de LoL no BR?". Se alguma pergunta não tem caminho no diagrama, falta algo.

> [!warning] Erro comum
> Guardar o que pode ser calculado. Uma coluna `total_curtidas` no jogador precisa ser atualizada a cada curtida, e um dia fica errada. Comece calculando com `COUNT` ([[GROUP BY e HAVING]]); guarde o valor só se ficar comprovadamente lento, sabendo que agora há dois lugares pra manter em dia.

## Resumo

- Modelar é sublinhar: substantivos viram entidades, detalhes viram atributos, verbos viram relacionamentos.
- 1:1 pode ficar na mesma tabela; 1:N põe a chave estrangeira do lado do "muitos".
- N:N precisa de tabela intermediária, que guarda também os dados da relação (o rank por jogo).
- Lista numa coluna é sinal de N:N mal modelado.
- Diagrama ER (Mermaid `erDiagram`) e o teste final: toda pergunta do sistema tem caminho no diagrama?

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), num arquivo `docs/modelo-de-dados.md`.

**Desafio (40 min).** Modele o banco completo do Duos a partir da descrição desta nota, acrescentando: horários em que cada jogador costuma jogar (vários por jogador) e denúncias de um jogador contra outro, com motivo e data. Desenhe o diagrama em Mermaid e escreva os `CREATE TABLE`. Depois teste o modelo com estas perguntas, escrevendo como cada uma seria respondida: (1) os matches da Ana; (2) jogadores de LoL no BR que jogam à noite; (3) as mensagens de um match, em ordem; (4) quantas denúncias um jogador recebeu.

> [!todo] Pronto quando
> - o diagrama renderiza no Obsidian ou no GitHub;
> - todo N:N tem tabela intermediária, e nenhuma coluna guarda lista;
> - o rank está na relação jogador-jogo, não no jogador;
> - as quatro perguntas têm um caminho claro pelas tabelas.

> [!tip]- Dica
> O match pode ser uma tabela própria (`matches` com `jogador_a_id` e `jogador_b_id`), criada quando a segunda curtida chega. Ela dá um lugar pras mensagens apontarem e pra guardar a data do match. Horários: uma tabela `horarios` (jogador_id, dia_semana, periodo).

> [!success]- Solução
> ```mermaid
> erDiagram
>   JOGADORES ||--o{ JOGADORES_JOGOS : joga
>   JOGOS ||--o{ JOGADORES_JOGOS : "é jogado"
>   JOGADORES ||--o{ HORARIOS : "costuma jogar"
>   JOGADORES ||--o{ CURTIDAS : curte
>   JOGADORES ||--o{ MATCHES : participa
>   MATCHES ||--o{ MENSAGENS : tem
>   JOGADORES ||--o{ DENUNCIAS : "denuncia ou é denunciado"
> ```
> ```sql
> CREATE TABLE matches (
>   id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
>   jogador_a_id bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
>   jogador_b_id bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
>   criado_em    timestamptz NOT NULL DEFAULT now(),
>   CHECK (jogador_a_id < jogador_b_id),         -- guarda o par numa ordem só
>   UNIQUE (jogador_a_id, jogador_b_id)
> );
> CREATE TABLE horarios (
>   jogador_id bigint NOT NULL REFERENCES jogadores(id) ON DELETE CASCADE,
>   dia        smallint NOT NULL CHECK (dia BETWEEN 0 AND 6),
>   periodo    text NOT NULL CHECK (periodo IN ('manha', 'tarde', 'noite', 'madrugada')),
>   PRIMARY KEY (jogador_id, dia, periodo)
> );
> CREATE TABLE denuncias (
>   id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
>   denunciante_id bigint NOT NULL REFERENCES jogadores(id),
>   denunciado_id  bigint NOT NULL REFERENCES jogadores(id),
>   motivo        text NOT NULL,
>   criada_em     timestamptz NOT NULL DEFAULT now()
> );
> ```
> O `CHECK (jogador_a_id < jogador_b_id)` resolve um problema sutil: sem ele, o match entre 3 e 8 poderia ser gravado como (3, 8) e como (8, 3), e o `UNIQUE` não perceberia que é o mesmo par. As denúncias não usam `CASCADE`: apagar o jogador não deve apagar o histórico de denúncias.

## Me teste

> [!question]- Como transformar uma descrição de sistema em entidades e relacionamentos?
> Sublinhando os substantivos importantes (entidades) e os verbos que ligam dois deles (relacionamentos), e perguntando quantos de um se ligam a quantos do outro.

> [!question]- Onde fica a chave estrangeira num relacionamento 1:N?
> Do lado do "muitos": cada mensagem guarda o id do seu match.

> [!question]- Como identificar que um atributo pertence a uma tabela intermediária?
> Quando ele só faz sentido pra combinação dos dois lados, como o rank de um jogador num jogo específico.

> [!question]- Que restrição de [[Chaves e Constraints]] impede a mesma dupla de ter dois matches?
> Um `UNIQUE` (ou chave primária composta) no par de jogadores, junto com um `CHECK` que obriga a guardar o par sempre na mesma ordem.

> [!question]+ Um aluno pode se matricular em vários cursos, e cada curso tem vários alunos, com uma nota final por matrícula. Como modelar?
> - a) Uma coluna `cursos` na tabela de alunos, com os nomes separados por vírgula
> - b) Uma coluna `aluno_id` na tabela de cursos
> - c) Uma tabela `matriculas` com `aluno_id`, `curso_id` e `nota`
> - d) Uma coluna `nota` na tabela de alunos
>
> > [!check]- Resposta
> > **c)** É N:N, com um atributo da relação (a nota). A coluna `aluno_id` no curso (b) só permitiria um aluno por curso; a lista em texto (a) não guarda a nota e é difícil de consultar.

## Conexões

**Antes:** [[Chaves e Constraints]] · **Depois:** [[JOIN]] · **Relacionados:** [[Normalização]], [[Requisitos e User Stories]], [[DDD]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
