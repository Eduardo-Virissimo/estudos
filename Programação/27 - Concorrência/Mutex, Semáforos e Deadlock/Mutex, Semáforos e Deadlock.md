---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Race Condition]]"
proximo: "[[MVC e Arquitetura em Camadas]]"
relacionados:
  - "[[Transações e ACID]]"
  - "[[Connection Pooling]]"
  - "[[Sistemas Operacionais]]"
tags:
  - programacao/concorrencia
nivel: escrito
revisado:
---

# Mutex, Semáforos e Deadlock

> [!abstract] Por que isso importa
> Quando nenhuma operação atômica resolve, o jeito de evitar uma race condition é uma **trava**: só um entra por vez. Travas resolvem um problema e criam outro, o deadlock, em que duas tarefas ficam esperando uma pela outra pra sempre. No dia a dia de um dev web, você raramente escreve um mutex, mas vai ver deadlocks no banco de dados e semáforos limitando concorrência, e o vocabulário aparece em entrevistas.

**Ao final, você consegue:**
- explicar mutex e semáforo e a diferença entre eles;
- explicar o deadlock e as condições pra ele acontecer;
- prevenir deadlocks no banco travando recursos sempre na mesma ordem.

## O banheiro e o estacionamento

O gancho:
- **Mutex** (*mutual exclusion*) é a **chave do banheiro do posto**: só existe uma, quem pega entra, os outros esperam na fila, e quem sai devolve a chave.
- **Semáforo** é o **estacionamento com N vagas**: entram até N carros; o N+1 espera alguém sair. Um mutex é um semáforo de 1 vaga.

```text
mutex:     [ trava ] → seção crítica (um de cada vez) → [ destrava ]
semáforo:  até N ao mesmo tempo; o próximo espera uma vaga
```

A parte do código protegida pela trava se chama **seção crítica**. E a regra de ouro: **sempre devolver a chave**, mesmo se der erro (num `finally`), senão ninguém mais entra.

## Na prática do dev web

**Semáforos você usa direto**, pra limitar concorrência:
- o pool de conexões é um semáforo: no máximo 10 conexões; a 11ª requisição espera ([[Connection Pooling]]);
- limitar quantas chamadas simultâneas a uma API externa: bibliotecas como `p-limit`.

```ts
import pLimit from "p-limit";
const limite = pLimit(5);                       // semáforo de 5 vagas
await Promise.all(jogadores.map((j) => limite(() => sincronizarComDiscord(j))));
```

**Mutex** aparece quando várias instâncias da API precisam garantir que **só uma** faz algo (rodar um job agendado, processar um pagamento): uma trava distribuída, por exemplo no Redis com `SET chave valor NX PX 30000` (só grava se não existir, e expira sozinha se o dono morrer). Dentro do banco, o `SELECT ... FOR UPDATE` é um mutex na linha ([[Transações e ACID]]).

## Deadlock: o impasse

O gancho: dois carros num **cruzamento estreito**, cada um parado esperando o outro dar ré. Ninguém se move, pra sempre.

```text
Transação 1: trava o jogador 7  → tenta travar o jogador 9  (espera a T2)
Transação 2: trava o jogador 9  → tenta travar o jogador 7  (espera a T1)
```

Cada uma tem o que a outra quer e espera a outra soltar. As quatro condições que juntas causam deadlock:
1. **Exclusão mútua**: o recurso só pode ter um dono por vez.
2. **Segurar e esperar**: quem já tem um recurso espera por outro sem soltar o primeiro.
3. **Sem preempção**: ninguém tira o recurso à força.
4. **Espera circular**: A espera B, que espera A.

Quebre qualquer uma e o deadlock não acontece. A mais prática de quebrar é a quarta: **travar sempre na mesma ordem**.

```ts
// Ao criar um match entre a e b, trave sempre o MENOR id primeiro
const [primeiro, segundo] = [a, b].toSorted((x, y) => x - y);
await tx.$queryRaw`SELECT 1 FROM jogadores WHERE id = ${primeiro} FOR UPDATE`;
await tx.$queryRaw`SELECT 1 FROM jogadores WHERE id = ${segundo} FOR UPDATE`;
```

Com a mesma ordem, a T2 espera na primeira trava em vez de pegar a segunda, e não há ciclo.

> [!warning] Erro comum
> Ver o erro `deadlock detected` do Postgres e achar que o banco quebrou. O Postgres detecta o impasse sozinho e **cancela uma das transações** pra destravar a outra. O certo é: travar na mesma ordem, manter transações curtas e, na transação cancelada, tentar de novo ([[Retry, Timeout e Fallback]]).

Parentes do deadlock: o **livelock** (os dois carros dão ré e avançam juntos, eternamente, se mexendo sem progredir) e a **starvation** (um carro que nunca consegue a vez porque sempre chega alguém com prioridade).

## Resumo

- Mutex é a chave do banheiro (um por vez); semáforo é o estacionamento de N vagas.
- Seção crítica é o código protegido; a trava sempre se devolve, no `finally`.
- No dev web: pool de conexões e `p-limit` são semáforos; `FOR UPDATE` e travas no Redis são mutex.
- Deadlock é o cruzamento: espera circular entre quem segura e espera.
- Previna travando sempre na mesma ordem, com transações curtas; no Postgres, tente de novo a cancelada.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Mutex ou semáforo? (a) no máximo 3 downloads simultâneos; (b) só uma instância pode rodar o job de limpeza da madrugada; (c) o pool de 10 conexões com o banco; (d) só uma transação pode alterar o saldo de uma carteira por vez.
2. Duas transações: a T1 atualiza a carteira A e depois a B; a T2 atualiza a B e depois a A. O que pode acontecer, e como evitar?
3. Por que a trava distribuída no Redis precisa de expiração (o `PX`)?
4. O que acontece se o código lança um erro dentro da seção crítica e a trava é liberada só no fim do `try`?
5. Qual a diferença entre deadlock e livelock?

> [!success]- Gabarito
> 1. (a) semáforo de 3; (b) mutex (trava distribuída); (c) semáforo de 10; (d) mutex (por exemplo `FOR UPDATE` na linha).
> 2. Deadlock: a T1 trava A e espera B, a T2 trava B e espera A. Evita travando sempre na mesma ordem (por exemplo, pelo id: primeiro a carteira de menor id).
> 3. Porque, se a instância que pegou a trava morrer antes de liberar, a trava ficaria presa pra sempre; a expiração a libera sozinha.
> 4. A trava nunca é liberada, e todos que esperam por ela ficam presos. A liberação tem que estar num `finally`.
> 5. No deadlock, as tarefas ficam paradas esperando; no livelock, continuam se mexendo (reagindo uma à outra), mas nenhuma progride.

## Me teste

> [!question]- Qual a diferença entre mutex e semáforo?
> O mutex deixa uma execução por vez na seção crítica; o semáforo deixa até N ao mesmo tempo.

> [!question]- O que é um deadlock?
> Uma situação em que duas ou mais tarefas ficam esperando pra sempre, cada uma segurando um recurso que a outra precisa.

> [!question]- Qual a forma mais prática de prevenir deadlocks no banco?
> Travar os recursos sempre na mesma ordem (por exemplo, por id) e manter as transações curtas.

> [!question]- Por que um semáforo resolve parte do problema do [[Connection Pooling]]?
> Porque o pool limita o número de conexões em uso a um máximo, fazendo as requisições excedentes esperarem em vez de abrir conexões além do que o banco aguenta.

> [!question]+ O Postgres lançou `deadlock detected` numa transação. O que aconteceu?
> - a) O banco travou e precisa ser reiniciado
> - b) O banco detectou uma espera circular e cancelou uma das transações pra liberar a outra
> - c) A tabela foi corrompida
> - d) O pool de conexões acabou
>
> > [!check]- Resposta
> > **b)** O Postgres detecta o ciclo e escolhe uma vítima. A aplicação deve tentar de novo e, pra evitar, travar na mesma ordem.

## Conexões

**Antes:** [[Race Condition]] · **Depois:** [[MVC e Arquitetura em Camadas]] · **Relacionados:** [[Transações e ACID]], [[Connection Pooling]], [[Sistemas Operacionais]]
