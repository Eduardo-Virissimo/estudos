---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Stored Procedures e Triggers]]"
  - "[[Hash Table]]"
proximo: "[[NoSQL e MongoDB]]"
relacionados:
  - "[[Cache]]"
  - "[[Rate Limiting]]"
  - "[[Filas e Background Jobs]]"
  - "[[Cookies e Sessions]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/banco-de-dados
nivel: escrito
revisado:
---

# Redis

> [!abstract] Por que isso importa
> O Postgres é a fonte da verdade, mas nem tudo precisa ir até ele: o resultado de uma consulta pesada que todo mundo pede, a contagem de requisições por minuto de cada usuário, a sessão de quem está logado, a fila de e-mails pra enviar. O Redis é um banco em memória que faz essas coisas em menos de um milissegundo, e aparece em quase toda arquitetura de back-end com algum movimento.

**Ao final, você consegue:**
- explicar o que é o Redis e por que ele é tão rápido;
- usar strings com expiração, contadores, hashes e conjuntos ordenados;
- montar um cache na frente do banco (cache-aside) e saber invalidá-lo.

## O quadro branco da equipe

O gancho: o Postgres é o **arquivo da empresa**: tudo guardado com cuidado, organizado, mas buscar algo leva um tempo. O Redis é o **quadro branco** na parede: rápido de ler e de escrever, todo mundo olha, mas o que está nele pode ser apagado e reescrito, e o espaço é limitado. Você anota no quadro o que é consultado o tempo todo; a fonte da verdade continua no arquivo.

Por dentro, o Redis é uma enorme [[Hash Table|tabela hash]] guardada **na memória**: buscar uma chave é O(1), sem ler disco. Cada valor tem uma chave (por convenção, com dois-pontos: `jogador:7:perfil`) e pode ter um **tempo de vida** (TTL), depois do qual some sozinho.

```bash
docker run -d --name redis -p 6379:6379 redis:7
docker exec -it redis redis-cli
```

## Os tipos que resolvem quase tudo

```text
SET jogador:7:perfil '{"nick":"Sova_do_Sul"}' EX 300   # texto, some em 300 s
GET jogador:7:perfil

INCR limite:ip:200.1.2.3        # contador atômico: 1, 2, 3...
EXPIRE limite:ip:200.1.2.3 60   # zera em 60 s

HSET sessao:abc123 usuario 7 papel jogador   # um objeto com campos
HGETALL sessao:abc123

ZADD ranking:valorant 1520 "Sova_do_Sul"     # conjunto ordenado por nota
ZREVRANGE ranking:valorant 0 9 WITHSCORES    # os 10 primeiros
```

| Tipo | Bom pra |
|---|---|
| string com `EX` | cache de respostas, códigos temporários (recuperação de senha) |
| `INCR` + `EXPIRE` | contadores, [[Rate Limiting]] |
| hash | sessões, objetos pequenos |
| sorted set (`ZADD`) | rankings, placares |
| lista ou stream | filas de tarefas ([[Filas e Background Jobs]]) |

O `INCR` é **atômico**: mil requisições incrementando ao mesmo tempo dão exatamente mil, sem a corrida do "lê, soma, grava".

## O padrão cache-aside

O uso mais comum: antes de ir ao banco, olhe no Redis; se não tiver, busque no banco e guarde no Redis pra próxima vez ([[Cache]]).

```ts
import { createClient } from "redis";
const redis = await createClient({ url: env.REDIS_URL }).connect();

async function rankingDoJogo(jogo: string) {
  const chave = `ranking:${jogo}`;
  const guardado = await redis.get(chave);
  if (guardado) return JSON.parse(guardado);        // acerto: nem toca no banco

  const ranking = await repo.rankingDoJogo(jogo);   // erro: busca no banco (consulta pesada)
  await redis.set(chave, JSON.stringify(ranking), { EX: 60 });   // guarda por 60 s
  return ranking;
}
```

E quando o dado muda, **invalide** (apague a chave), pra próxima leitura buscar o novo:

```ts
await redis.del(`jogador:${id}:perfil`);
```

> [!warning] Erro comum
> Cache sem TTL e sem invalidação. O perfil foi atualizado no banco, mas o Redis continua servindo o antigo, pra sempre. Todo dado em cache tem um TTL (o máximo de tempo que você aceita mostrar algo velho) e, quando dá, é apagado na hora em que muda.

> [!warning] Erro comum
> Tratar o Redis como fonte da verdade. Ele guarda na memória e, conforme a configuração, pode perder os últimos dados numa queda, ou descartar chaves quando a memória enche. Guarde nele o que pode ser reconstruído a partir do banco (cache) ou o que pode se perder sem desastre (um contador de rate limit).

## Resumo

- Postgres é o arquivo; Redis é o quadro branco: rápido, em memória, com espaço limitado.
- É uma tabela hash gigante: chave → valor, em O(1), com TTL opcional.
- Strings com `EX` pra cache, `INCR` atômico pra contadores, hash pra sessões, sorted set pra ranking.
- Cache-aside: olha no Redis, senão busca no banco e guarda; ao mudar, apaga a chave.
- Todo cache tem TTL; o Redis não é a fonte da verdade.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), com o Redis como mais um serviço no `compose.yaml`.

**Desafio (35 min).** Adicione o Redis ao Duos e use em dois lugares: (1) cache-aside na rota `GET /jogadores/:id`, com TTL de 5 minutos e invalidação quando o perfil é atualizado; (2) um ranking `GET /ranking/:jogo` com os 10 jogadores mais curtidos, mantido num sorted set que ganha `ZINCRBY` a cada curtida.

> [!todo] Pronto quando
> - a segunda chamada a `GET /jogadores/7` não aparece no log de consultas do Prisma;
> - depois de um `PATCH` no jogador 7, o `GET` devolve o dado novo na hora;
> - curtir um jogador aumenta a nota dele no ranking;
> - derrubar o Redis não derruba a rota do perfil: ela passa a ir direto ao banco.

> [!tip]- Dica
> Pro último item, envolva as chamadas ao Redis num `try/catch` que, se falhar, só segue pro banco (registrando um aviso no log). O cache é uma otimização; a falha dele não pode virar falha da API ([[Retry, Timeout e Fallback]]).

> [!success]- Solução
> ```ts
> async function buscarPerfil(id: number) {
>   const chave = `jogador:${id}:perfil`;
>   try {
>     const guardado = await redis.get(chave);
>     if (guardado) return JSON.parse(guardado) as Jogador;
>   } catch (erro) {
>     logger.warn({ err: erro }, "redis indisponível, indo ao banco");
>   }
>   const jogador = await repo.buscarPorId(id);
>   if (jogador) redis.set(chave, JSON.stringify(jogador), { EX: 300 }).catch(() => {});
>   return jogador;
> }
>
> async function atualizarPerfil(id: number, dados: AtualizarJogador) {
>   const jogador = await repo.atualizar(id, dados);
>   await redis.del(`jogador:${id}:perfil`).catch(() => {});
>   return jogador;
> }
>
> // ao curtir
> await redis.zIncrBy(`ranking:${jogo}`, 1, String(paraId));
> // GET /ranking/:jogo
> const top = await redis.zRangeWithScores(`ranking:${jogo}`, 0, 9, { REV: true });
> ```
> O erro mais comum é o dado do cache e o do banco divergirem porque a invalidação está num caminho e não no outro (o `PATCH` apaga, mas o upload de avatar não). Concentre leitura e invalidação do cache num lugar só, perto do repository.

## Me teste

> [!question]- Por que o Redis é tão rápido?
> Porque guarda tudo em memória e funciona como uma tabela hash: buscar uma chave é O(1), sem ler disco.

> [!question]- O que é o padrão cache-aside?
> Antes de ir ao banco, procurar no cache; se não estiver lá, buscar no banco, guardar no cache com um TTL e devolver.

> [!question]- Por que o Redis não deve ser a fonte da verdade?
> Porque, guardando em memória, pode perder dados numa queda ou descartar chaves quando a memória enche; ele deve guardar o que pode ser reconstruído ou perdido.

> [!question]- Que estrutura de [[Hash Table]] explica o acesso em O(1) do Redis?
> A tabela hash: a chave passa por uma função de hash que aponta direto pra posição do valor, sem percorrer os outros.

> [!question]+ Qual estrutura do Redis é a mais adequada pra um ranking dos jogadores mais curtidos?
> - a) Uma string com o ranking em JSON, recalculado a cada curtida
> - b) Um sorted set, com `ZINCRBY` a cada curtida
> - c) Uma lista, com `LPUSH` a cada curtida
> - d) Um hash com um campo por jogador
>
> > [!check]- Resposta
> > **b)** O sorted set mantém os membros ordenados pela nota, e `ZINCRBY` atualiza a nota de forma atômica. O JSON (a) precisaria ser recalculado inteiro; a lista (c) e o hash (d) não ordenam sozinhos.

## Conexões

**Antes:** [[Stored Procedures e Triggers]], [[Hash Table]] · **Depois:** [[NoSQL e MongoDB]] · **Relacionados:** [[Cache]], [[Rate Limiting]], [[Filas e Background Jobs]], [[Cookies e Sessions]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
