---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Subconsultas, CTEs e Views]]"
  - "[[Modelagem e Diagrama ER]]"
proximo: "[[Índices e EXPLAIN]]"
relacionados:
  - "[[DRY, KISS e YAGNI]]"
  - "[[Cache]]"
  - "[[NoSQL e MongoDB]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Normalização

> [!abstract] Por que isso importa
> Dado repetido é dado que um dia fica diferente: o nome do jogo escrito em três tabelas, e alguém corrige só em duas. A normalização é o conjunto de regras que evita isso, e as três primeiras formas normais aparecem em toda entrevista de banco de dados. Saber também **quando quebrar** essas regras de propósito é o que mostra maturidade.

**Ao final, você consegue:**
- reconhecer as anomalias que dado repetido causa (inserir, atualizar, apagar);
- aplicar a 1ª, 2ª e 3ª formas normais a uma tabela;
- decidir quando desnormalizar de propósito, e o custo disso.

## Cada informação mora num lugar só

O gancho: normalizar é aplicar o **DRY** ([[DRY, KISS e YAGNI]]) ao banco: **cada informação mora num lugar só**, e quem precisa dela aponta pra lá (por uma chave). Como um contato no celular: você não escreve o telefone do amigo em cada conversa; a conversa aponta pro contato.

Veja uma tabela que ignora isso:

| curtida_id | de_nick | de_regiao | para_nick | para_regiao | jogo | jogo_desenvolvedora |
|---|---|---|---|---|---|---|
| 1 | Ana | br | Sova | br | Valorant | Riot |
| 2 | Ana | br | Mid | na | LoL | Riot |

Três problemas, as **anomalias**:
- **Atualização**: a Ana muda de região, e você precisa alterar todas as linhas dela. Esqueceu uma? Agora ela está em duas regiões.
- **Inserção**: não dá pra cadastrar um jogo novo sem uma curtida.
- **Remoção**: apagar a última curtida do LoL apaga a informação de que a Riot faz o LoL.

## As três formas normais

Cada forma normal é uma regra a mais; a tabela está na 3FN quando cumpre as três.

**1FN: um valor por célula, sem listas.** Nada de `jogos = "valorant, lol"` nem colunas `jogo1, jogo2, jogo3`. Listas viram linhas de outra tabela.

**2FN: cada coluna depende da chave inteira.** Só importa quando a chave é composta. Na tabela `jogadores_jogos` com chave `(jogador_id, jogo_id)`, o `rank` depende dos dois (o rank daquele jogador naquele jogo): ok. Já um `jogo_desenvolvedora` depende só do `jogo_id`, de **parte** da chave: vai pra tabela `jogos`.

**3FN: nenhuma coluna depende de outra que não é chave.** Na tabela `jogadores`, se existe `cidade` e `estado`, o `estado` depende da `cidade`, não do jogador. Isso abre espaço pra "Campinas, RJ". A cidade vira uma tabela, e o jogador aponta pra ela.

O resumo famoso: cada coluna depende **da chave, da chave inteira, e de nada além da chave**.

Aplicando à tabela do exemplo: `jogadores (id, nick, regiao)`, `jogos (id, nome, desenvolvedora)` e `curtidas (de_id, para_id, jogo_id)`. Cada informação num lugar, e o resto aponta por chave.

## Quando desnormalizar de propósito

Normalizar tem um custo: pra mostrar uma curtida com os nicks, você faz JOINs. Na grande maioria dos casos, isso é rápido e você deve ficar no normalizado. Mas há casos em que vale **copiar** de propósito:

- **Contadores muito lidos**: `total_curtidas` no jogador, se o ranking é a tela mais acessada e contar a cada visita ficou lento de verdade.
- **Fotos do momento**: o pedido guarda o **preço pago**, não aponta pro preço atual do produto. Isso nem é desnormalizar: é um dado diferente (o preço daquele dia).
- **Leitura pesada**: relatórios e buscas que leem muito e mudam pouco.

> [!warning] Erro comum
> Desnormalizar "porque JOIN é lento" sem ter medido. Um JOIN com índices em tabelas de milhões de linhas costuma levar milissegundos. A cópia, por outro lado, é pra sempre: toda escrita precisa atualizar os dois lugares, de preferência na mesma [[Transações e ACID|transação]], e um dia alguém esquece. Normalize primeiro; desnormalize com um problema medido na mão ([[Índices e EXPLAIN]]).

## Resumo

- Normalizar é DRY no banco: cada informação num lugar só, os outros apontam por chave.
- Dado repetido causa anomalias de atualização, inserção e remoção.
- 1FN: um valor por célula. 2FN: depende da chave inteira. 3FN: depende só da chave.
- "A chave, a chave inteira, e nada além da chave."
- Desnormalize só com problema medido, e sabendo que agora há dois lugares pra manter em dia.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Qual forma normal a coluna `telefones = "1199999-0000, 1198888-1111"` quebra, e como corrigir?
2. Numa tabela `matriculas (aluno_id, curso_id, nota, nome_do_curso)` com chave `(aluno_id, curso_id)`, qual coluna quebra a 2FN?
3. Numa tabela `jogadores (id, nick, time_id, nome_do_time)`, o que quebra a 3FN e que anomalia isso causa?
4. Normalize: `pedidos (id, cliente_nome, cliente_email, produto_nome, produto_preco, quantidade)`, sabendo que um pedido tem um produto.
5. A tabela `pedidos` normalizada aponta pro produto. Por que, mesmo assim, faz sentido guardar o `preco_unitario` no pedido?

> [!success]- Gabarito
> 1. A 1FN (dois valores numa célula). Correção: uma tabela `telefones (jogador_id, numero)`.
> 2. `nome_do_curso`, que depende só do `curso_id` (parte da chave). Vai pra tabela `cursos`.
> 3. `nome_do_time` depende do `time_id`, não do jogador. Anomalia de atualização: renomear o time exige alterar todos os jogadores dele, e uma linha esquecida fica com o nome antigo.
> 4. `clientes (id, nome, email)`, `produtos (id, nome, preco)`, `pedidos (id, cliente_id, produto_id, quantidade)`.
> 5. Porque o preço do produto muda com o tempo, e o pedido precisa lembrar o preço pago naquele dia. Não é cópia do preço atual: é outro dado, o preço da venda.

## Me teste

> [!question]- O que é uma anomalia de atualização?
> Quando a mesma informação está repetida em várias linhas, e uma alteração precisa mudar todas; se alguma ficar de fora, o banco passa a ter duas versões da verdade.

> [!question]- Qual a regra resumida das três primeiras formas normais?
> Cada coluna depende da chave (1FN e valores atômicos), da chave inteira (2FN) e de nada além da chave (3FN).

> [!question]- Quando faz sentido desnormalizar?
> Quando há um problema de performance medido, normalmente em leituras muito frequentes, e você aceita o custo de manter as cópias em dia em toda escrita.

> [!question]- Que princípio de [[DRY, KISS e YAGNI]] a normalização aplica ao banco?
> O DRY: cada informação tem uma única fonte, e os outros lugares apontam pra ela, em vez de repetir.

> [!question]+ Uma tabela tem as colunas `cep`, `cidade` e `estado` junto com os dados do cliente. Que forma normal isso quebra?
> - a) 1FN
> - b) 2FN
> - c) 3FN
> - d) Nenhuma
>
> > [!check]- Resposta
> > **c)** A cidade e o estado dependem do CEP, que não é a chave da tabela de clientes: é uma dependência entre colunas que não são chave. Cada célula tem um valor só (cumpre a 1FN), e a chave não é composta (a 2FN não se aplica).

## Conexões

**Antes:** [[Subconsultas, CTEs e Views]], [[Modelagem e Diagrama ER]] · **Depois:** [[Índices e EXPLAIN]] · **Relacionados:** [[DRY, KISS e YAGNI]], [[Cache]], [[NoSQL e MongoDB]]
