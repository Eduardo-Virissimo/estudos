---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Concorrência e Paralelismo]]"
  - "[[Transações e ACID]]"
proximo: "[[Mutex, Semáforos e Deadlock]]"
relacionados:
  - "[[Redis]]"
  - "[[Chaves e Constraints]]"
  - "[[Fetch API]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/concorrencia
nivel: escrito
revisado:
---

# Race Condition

> [!abstract] Por que isso importa
> O código está certo, os testes passam, e mesmo assim, em produção, o estoque fica negativo, o contador de curtidas perde votos e dois matches iguais aparecem. Race condition é o bug em que o resultado depende de **quem chega primeiro**, e ele não aparece nos testes porque eles rodam uma coisa de cada vez. Mesmo com uma thread só, o Node tem race conditions, porque várias requisições intercalam nos `await`.

**Ao final, você consegue:**
- reconhecer o padrão "ler, decidir, escrever" que causa race conditions;
- corrigir com operações atômicas no banco, constraints e o `INCR` do Redis;
- evitar a race condition do front-end, com respostas que chegam fora de ordem.

## Os dois atendentes e o último ingresso

O gancho: um show tem **1 ingresso sobrando**. Dois atendentes, em guichês diferentes, recebem um cliente cada, ao mesmo tempo. Os dois olham o sistema: "1 disponível". Os dois vendem. Agora há 2 ingressos vendidos e -1 no estoque. Nenhum atendente errou sozinho; o erro está no **intervalo entre olhar e vender**.

Esse é o padrão de toda race condition: **ler → decidir → escrever**, com outra execução passando no meio.

```ts
// Vulnerável
async function curtir(deId: number, paraId: number) {
  const jogador = await repo.buscar(paraId);                // LER: curtidas = 41
  await repo.atualizar(paraId, { curtidas: jogador.curtidas + 1 });   // ESCREVER: 42
}
```

Duas requisições ao mesmo tempo: as duas leem 41, as duas gravam 42. Uma curtida sumiu. No Node, com uma thread só, isso acontece porque cada `await` devolve o controle, e a outra requisição executa a leitura no meio ([[Event Loop]]).

## A correção: deixar o banco fazer de uma vez

A solução quase sempre é transformar "ler, decidir, escrever" numa **operação atômica**: uma única operação que o banco garante fazer inteira, sem ninguém no meio.

```sql
-- o banco soma na própria linha, com trava: nenhuma curtida se perde
UPDATE jogadores SET curtidas = curtidas + 1 WHERE id = $1;
```

```ts
await prisma.jogador.update({ where: { id: paraId }, data: { curtidas: { increment: 1 } } });
```

Pro último ingresso, a condição vai **junto** da escrita:

```sql
UPDATE eventos SET estoque = estoque - 1 WHERE id = $1 AND estoque > 0;
-- se afetou 0 linhas, esgotou: ninguém vende o que não tem
```

Outras ferramentas atômicas:
- **Constraints** ([[Chaves e Constraints]]): um `UNIQUE (de_id, para_id)` em curtidas garante que duas requisições simultâneas não criem a mesma curtida duas vezes; a segunda falha, e você trata o erro como "já curtiu".
- **`INCR` do [[Redis]]**: contadores atômicos.
- **Transação com `SELECT ... FOR UPDATE`**: trava a linha lida até o fim da transação, quando a decisão é complexa demais pra uma condição só ([[Transações e ACID]]).

> [!warning] Erro comum
> "Conferir antes" no código: `if (await repo.jaCurtiu(de, para)) throw ...; await repo.criarCurtida(de, para);`. A conferência e a criação são duas operações; duas requisições passam pela conferência antes de qualquer uma criar. A garantia tem que estar no banco (a constraint `UNIQUE`); a conferência no código serve só pra dar uma mensagem melhor no caso comum.

## Testar o que não aparece em teste

Race conditions somem em testes que fazem uma coisa de cada vez. Force a concorrência:

```ts
it("não perde curtidas com requisições simultâneas", async () => {
  await Promise.all(Array.from({ length: 50 }, (_, i) => curtir(i + 100, 7)));
  expect((await repo.buscar(7)).curtidas).toBe(50);
});
```

Com a versão vulnerável, esse teste falha (dá menos de 50); com a atômica, passa sempre.

## No front-end também

A busca do Duos dispara uma requisição a cada letra digitada. Se a resposta de "va" chegar **depois** da de "valorant" (a rede não garante ordem), a tela mostra o resultado errado.

```ts
useEffect(() => {
  const controle = new AbortController();
  fetch(`/api/jogadores?busca=${termo}`, { signal: controle.signal })
    .then((r) => r.json())
    .then(setResultados)
    .catch(() => {});                  // a requisição cancelada cai aqui
  return () => controle.abort();       // termo mudou: cancela a anterior
}, [termo]);
```

Cancelando a requisição anterior ([[Fetch API]]), só a última pode atualizar a tela. O TanStack Query já faz isso por você.

## Resumo

- Race condition são os dois atendentes e o último ingresso: o resultado depende de quem chega primeiro.
- O padrão é "ler → decidir → escrever" com outra execução no meio; no Node, no meio de um `await`.
- Correção: operações atômicas (`UPDATE ... SET x = x + 1`, condição no `WHERE`), constraints, `INCR`, `FOR UPDATE`.
- Conferir antes no código não garante nada; a garantia fica no banco.
- Teste com `Promise.all` de muitas chamadas; no front, cancele a requisição anterior.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), em `api/`.

**Desafio (35 min).** Procure no Duos as race conditions na curtida e no match: (1) o contador de curtidas; (2) duas curtidas iguais simultâneas; (3) duas curtidas mútuas chegando ao mesmo tempo criando **dois** matches. Escreva um teste com `Promise.all` que prova cada problema, e corrija com operações atômicas e constraints.

> [!todo] Pronto quando
> - 50 curtidas simultâneas em jogadores diferentes resultam exatamente em 50;
> - a mesma curtida enviada 10 vezes ao mesmo tempo cria uma única linha, e as outras 9 respondem "já curtiu" (não 500);
> - curtidas mútuas simultâneas criam exatamente um match;
> - os testes de concorrência rodam no CI e passam sempre.

> [!tip]- Dica
> Pro match duplicado: guarde o par sempre em ordem (`jogador_a = menor id`, `jogador_b = maior id`) e crie um `UNIQUE (jogador_a, jogador_b)`. Assim, as duas requisições tentam inserir **a mesma** linha, e uma delas falha na constraint. No Prisma, o erro de constraint única tem o código `P2002`.

> [!success]- Solução
> ```ts
> export async function curtir(deId: number, paraId: number) {
>   try {
>     await prisma.curtida.create({ data: { deId, paraId } });       // UNIQUE (de_id, para_id)
>   } catch (e) {
>     if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { jaCurtiu: true };
>     throw e;
>   }
>   const mutua = await prisma.curtida.findUnique({ where: { deId_paraId: { deId: paraId, paraId: deId } } });
>   if (mutua) {
>     const [a, b] = deId < paraId ? [deId, paraId] : [paraId, deId];
>     await prisma.match.upsert({                                    // UNIQUE (jogador_a, jogador_b)
>       where: { jogadorAId_jogadorBId: { jogadorAId: a, jogadorBId: b } },
>       create: { jogadorAId: a, jogadorBId: b },
>       update: {},
>     });
>   }
>   return { jaCurtiu: false, match: !!mutua };
> }
> ```
> Mesmo o `upsert` pode, em alguns casos, disputar a inserção; com a constraint `UNIQUE`, o pior caso é um erro `P2002`, que você também trata como "match já existe". O erro mais comum é corrigir o contador e esquecer o match duplicado, que só aparece quando os dois jogadores curtem quase no mesmo segundo.

## Me teste

> [!question]- O que é uma race condition?
> Um bug em que o resultado depende da ordem em que execuções concorrentes acontecem, normalmente quando uma lê, decide e escreve, e outra passa no meio.

> [!question]- Como o Node, com uma thread só, pode ter race conditions?
> Porque, a cada `await`, a função pausa e outras requisições executam; duas requisições podem ler o mesmo valor antes de qualquer uma gravar.

> [!question]- Como corrigir o contador que perde curtidas?
> Com uma operação atômica no banco (`SET curtidas = curtidas + 1`, ou `increment` no Prisma) em vez de ler, somar no código e gravar.

> [!question]- Que exemplo de [[Transações e ACID]] é uma race condition clássica?
> A venda do último ingresso (ou o saque com saldo): dois processos leem o mesmo estoque disponível e os dois vendem. A transação com trava, ou a condição atômica no `UPDATE`, impede.

> [!question]+ Qual destas é a forma mais segura de impedir curtidas duplicadas?
> - a) Conferir no código se já existe antes de inserir
> - b) Uma constraint `UNIQUE (de_id, para_id)` no banco, tratando o erro de duplicidade
> - c) Desabilitar o botão no front depois do clique
> - d) Um `setTimeout` antes de inserir
>
> > [!check]- Resposta
> > **b)** Só o banco garante a unicidade sob concorrência. A conferência (a) tem a janela entre ler e inserir; o botão (c) ajuda a experiência, mas não impede requisições diretas.

## Conexões

**Antes:** [[Concorrência e Paralelismo]], [[Transações e ACID]] · **Depois:** [[Mutex, Semáforos e Deadlock]] · **Relacionados:** [[Redis]], [[Chaves e Constraints]], [[Fetch API]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
