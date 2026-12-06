---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[NoSQL e MongoDB]]"
  - "[[Transações e ACID]]"
proximo: "[[OWASP Top 10]]"
relacionados:
  - "[[Escalabilidade e Disponibilidade]]"
  - "[[Backup e Restore]]"
  - "[[Aritmética Modular]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Replicação, Sharding e CAP

> [!abstract] Por que isso importa
> Um banco num servidor só tem dois limites: se o servidor cai, tudo para; e se o movimento cresce além do que ele aguenta, não há pra onde ir. Replicação e sharding são as respostas, e o teorema CAP explica o preço que se paga ao espalhar dados por várias máquinas. Pra júnior, é assunto de entrevista de design de sistemas e de entender por que "o dado que eu acabei de salvar não apareceu".

**Ao final, você consegue:**
- explicar replicação (primário e réplicas) e o atraso de replicação;
- explicar sharding e o que ele complica;
- enunciar o teorema CAP e o que é consistência eventual.

## Cópias e fatias

O gancho: pense numa **biblioteca famosa**. Pra mais gente conseguir ler, você faz **cópias** dos livros em várias salas: isso é **replicação**. Quando nem cabem mais livros num prédio, você divide o acervo entre prédios (A a M num, N a Z noutro): isso é **sharding**.

## Replicação: um que escreve, vários que leem

Um servidor **primário** recebe todas as escritas e as repassa pras **réplicas**, que ficam com cópias e atendem leituras.

```text
          escritas
API ───────────────▶ Primário ──repassa──▶ Réplica 1 ◀── leituras
                                └──────▶ Réplica 2 ◀── leituras
```

Ganhos:
- **Disponibilidade**: se o primário cai, uma réplica é promovida a primário (*failover*).
- **Leitura escalável**: muitas leituras divididas entre as réplicas.

O custo é o **atraso de replicação** (*replication lag*): a réplica recebe a mudança alguns milissegundos (às vezes segundos) depois.

> [!warning] Erro comum
> Salvar no primário e, logo em seguida, ler de uma réplica. O usuário atualiza o perfil, a tela recarrega lendo da réplica, e mostra o perfil **antigo**, porque a mudança ainda não chegou lá. A regra comum: logo depois de escrever, leia do primário (*read your own writes*), e mande pras réplicas as leituras que toleram um pequeno atraso.

Réplica **não é backup**: um `DELETE` sem `WHERE` no primário é replicado fielmente pra todas as réplicas em milissegundos ([[Backup e Restore]]).

## Sharding: cada servidor com uma fatia

Quando um primário não aguenta mais as **escritas** ou o tamanho dos dados, os dados são divididos entre vários bancos, cada um com uma fatia. Uma **chave de sharding** decide onde cada registro mora, por exemplo pelo id do usuário:

```text
shard = id_do_usuario % 4      → usuário 10 vai pro shard 2   (resto da divisão)
```

O resto da divisão é a [[Aritmética Modular]] trabalhando.

O que fica difícil:
- **Consultas que cruzam fatias**: "os 10 jogadores mais curtidos" precisa perguntar a todos os shards e juntar.
- **JOINs e transações entre shards**: caros ou impossíveis.
- **Mudar o número de shards**: com `% 4`, passar pra 5 muda o lugar de quase todo mundo.

Por isso sharding é o **último recurso**: antes vêm índices, cache, réplicas de leitura e um servidor maior. Pouquíssimas aplicações chegam a precisar.

## O teorema CAP

Num sistema com dados em várias máquinas, a rede entre elas pode falhar (uma **partição**). Quando isso acontece, o teorema CAP diz que você precisa escolher entre:

- **C**onsistência: toda leitura vê a escrita mais recente (ou recebe um erro);
- **A** (disponibilidade): toda requisição recebe uma resposta (mesmo que com dado velho).

A **P** (tolerância a partição) não é opcional em sistemas distribuídos: a rede vai falhar em algum momento. Então a escolha real, na hora da falha, é **C ou A**:

| Escolhe | Durante a falha | Exemplo de uso |
|---|---|---|
| consistência | recusa responder até ter certeza | saldo bancário, estoque |
| disponibilidade | responde com o que tem, mesmo velho | curtidas, feed, contador de visualizações |

**Consistência eventual** é o acordo dos sistemas que escolhem disponibilidade: as cópias podem divergir por um tempo, mas, sem novas escritas, **acabam** ficando iguais. Um contador de curtidas que mostra 41 num lugar e 42 noutro por dois segundos não faz mal; um saldo que mostra dinheiro que não existe faz.

## Resumo

- Replicação são cópias: o primário escreve, as réplicas leem e assumem se ele cair.
- Atraso de replicação: depois de escrever, leia do primário. Réplica não é backup.
- Sharding divide os dados em fatias por uma chave; complica consultas, JOINs e transações. Último recurso.
- CAP: com a rede falhando, escolha entre consistência e disponibilidade.
- Consistência eventual: as cópias divergem por um tempo e convergem; serve pra curtidas, não pra saldo.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Um usuário troca a foto de perfil, a página recarrega e mostra a foto antiga; dois segundos depois, mostra a nova. Qual a causa provável, e como evitar?
2. Por que uma réplica não protege contra um `UPDATE` sem `WHERE`?
3. Com sharding por `id % 3`, em qual shard fica o usuário 17? E o que acontece com ele se o número de shards passar pra 4?
4. Consistência ou disponibilidade, durante uma falha de rede? (a) o contador de visualizações de um vídeo; (b) o saldo de uma carteira digital; (c) a lista de "quem está online"; (d) a reserva do último assento de um voo.
5. Uma API está lenta nas leituras, e alguém propõe sharding. Que medidas devem vir antes?

> [!success]- Gabarito
> 1. A leitura veio de uma réplica que ainda não tinha recebido a mudança (atraso de replicação). Evita lendo do primário logo depois de uma escrita do próprio usuário.
> 2. Porque a réplica copia fielmente tudo que o primário faz, inclusive o erro; em milissegundos, o estrago está em todas as cópias. Pra isso existe o backup.
> 3. 17 % 3 = 2, shard 2. Com 4 shards, 17 % 4 = 1: ele muda de lugar, e o dado precisa ser movido (o que acontece com a maioria dos usuários).
> 4. (a) disponibilidade; (b) consistência; (c) disponibilidade; (d) consistência.
> 5. Índices e otimização das consultas, cache (Redis), réplicas de leitura e um servidor maior. O sharding resolve principalmente escrita e tamanho, e complica muito.

## Me teste

> [!question]- O que é replicação de banco de dados?
> Manter cópias dos dados em outros servidores: o primário recebe as escritas e as repassa pras réplicas, que atendem leituras e podem assumir se o primário cair.

> [!question]- O que é sharding, e por que é o último recurso?
> Dividir os dados entre vários bancos por uma chave; é o último recurso porque complica consultas que cruzam fatias, JOINs, transações e mudanças no número de shards.

> [!question]- O que diz o teorema CAP?
> Que, num sistema distribuído com a rede falhando (partição), não dá pra ter ao mesmo tempo consistência (sempre o dado mais recente) e disponibilidade (sempre responder); é preciso escolher um.

> [!question]- Por que a escolha entre consistência e disponibilidade lembra o que você viu em [[Transações e ACID]] sobre o último ingresso?
> Porque, pra vender o último ingresso sem duplicar, o sistema precisa de consistência: é melhor recusar ou esperar do que responder com um estoque velho e vender duas vezes.

> [!question]+ Pra qual destes dados a consistência eventual é aceitável?
> - a) O saldo de uma conta bancária
> - b) O número de curtidas de um post
> - c) O estoque do último produto
> - d) A senha de um usuário depois de trocada
>
> > [!check]- Resposta
> > **b)** Mostrar 41 em vez de 42 por alguns segundos não causa prejuízo. Saldo (a) e estoque (c) com dado velho geram gasto ou venda que não existem; a senha antiga (d) continuar valendo é um problema de segurança.

## Conexões

**Antes:** [[NoSQL e MongoDB]], [[Transações e ACID]] · **Depois:** [[OWASP Top 10]] · **Relacionados:** [[Escalabilidade e Disponibilidade]], [[Backup e Restore]], [[Aritmética Modular]]
