---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Event Loop]]"
proximo: "[[Race Condition]]"
relacionados:
  - "[[CPU e Execução de Instruções]]"
  - "[[Sistemas Operacionais]]"
  - "[[Filas e Background Jobs]]"
tags:
  - programacao/concorrencia
nivel: escrito
revisado:
---

# Concorrência e Paralelismo

> [!abstract] Por que isso importa
> As duas palavras parecem sinônimos e não são. Concorrência é **lidar** com várias coisas ao mesmo tempo; paralelismo é **fazer** várias coisas ao mesmo tempo. O Node é ótimo no primeiro e precisa de ajuda pro segundo. Entender a diferença diz qual ferramenta usar: `Promise.all` pra esperar várias respostas, worker threads ou processos pra usar vários núcleos, e quando nenhuma delas ajuda.

**Ao final, você consegue:**
- distinguir concorrência de paralelismo, e trabalho de I/O de trabalho de CPU;
- explicar processo e thread, e as opções do Node (`Promise.all`, worker threads, cluster);
- escolher a ferramenta certa pra cada tipo de gargalo.

## O cozinheiro e a cozinha cheia

O gancho:
- **Concorrência** é **um cozinheiro com três panelas no fogo**: põe o arroz, enquanto ferve corta a cebola, volta a mexer o molho. Ele não faz duas coisas no mesmo instante, mas **alterna** e nenhuma panela fica abandonada. É o [[Event Loop]].
- **Paralelismo** é **três cozinheiros**, cada um na sua panela, **ao mesmo tempo**. Exige mais de um par de mãos: mais de um núcleo de CPU.

Concorrência é sobre **estrutura** (organizar várias tarefas); paralelismo é sobre **execução** (rodar ao mesmo tempo de verdade). Dá pra ter concorrência sem paralelismo (o Node com uma thread) e paralelismo com concorrência (vários núcleos, cada um alternando tarefas).

## I/O ou CPU: qual é o gargalo?

| Tipo de trabalho | Exemplo | O que ajuda |
|---|---|---|
| **I/O** (esperar) | banco, rede, disco, APIs externas | concorrência: não esperar parado (`async`, `Promise.all`) |
| **CPU** (calcular) | gerar imagem, comprimir, hash pesado, relatório enorme | paralelismo: mais núcleos (workers, processos) |

A maior parte de uma API web é I/O: a requisição passa 95% do tempo esperando o banco. Por isso o Node, com concorrência numa thread só, se sai tão bem.

```ts
// sequencial: espera um, depois o outro (300 ms + 200 ms)
const perfil = await buscarPerfil(id);
const matches = await buscarMatches(id);

// concorrente: as duas esperas acontecem juntas (~300 ms)
const [perfil2, matches2] = await Promise.all([buscarPerfil(id), buscarMatches(id)]);
```

> [!warning] Erro comum
> Colocar `await` em sequência em chamadas que não dependem uma da outra, somando as esperas sem necessidade. Se a segunda não usa o resultado da primeira, rode as duas juntas com `Promise.all` (ou `Promise.allSettled`, se uma falhar não deve derrubar a outra). E o contrário: disparar mil requisições de uma vez num `Promise.all` pode derrubar a API externa ou esgotar o pool do banco ([[Connection Pooling]]); limite a quantidade simultânea.

## Processos e threads

- **Processo**: um programa em execução, com **memória própria**, isolada dos outros. Criar é mais caro; um travar não derruba o outro.
- **Thread**: uma linha de execução **dentro** de um processo. As threads de um processo **compartilham a memória**: comunicar é barato, mas abre espaço pra [[Race Condition|condições de corrida]].

O sistema operacional distribui processos e threads pelos núcleos da CPU ([[Sistemas Operacionais]]).

## As ferramentas do Node

```text
Promise.all          → concorrência de I/O, numa thread
worker_threads       → paralelismo de CPU, threads no mesmo processo
cluster / várias     → paralelismo de tudo: vários processos da API,
instâncias             um por núcleo, dividindo as requisições
filas                → trabalho pesado fora da requisição, em outro processo
```

Na prática, em produção, o paralelismo da API quase sempre vem de **rodar várias instâncias** (vários processos ou containers atrás de um load balancer), e não de threads dentro do código. Trabalho de CPU pesado vai pra um **worker** ou pra uma **fila** processada em segundo plano ([[Filas e Background Jobs]]).

Outras linguagens fazem diferente: Go tem *goroutines* leves, Java e C# usam pools de threads. A ideia por trás é a mesma.

## Resumo

- Concorrência é um cozinheiro alternando panelas; paralelismo são vários cozinheiros ao mesmo tempo.
- I/O (esperar) se resolve com concorrência; CPU (calcular) precisa de paralelismo.
- `Promise.all` junta esperas independentes; limite a quantidade quando forem muitas.
- Processo tem memória própria; threads compartilham memória (rápido, mas com risco de corrida).
- No Node: `Promise.all` pra I/O, worker threads pra CPU, várias instâncias pra escalar, filas pro pesado.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. I/O ou CPU? (a) buscar o perfil no Postgres; (b) redimensionar o avatar enviado; (c) chamar a API do Discord; (d) gerar o hash Argon2 da senha; (e) ler um arquivo de configuração.
2. Reescreva pra ficar mais rápido: `const a = await buscarJogos(); const b = await buscarRegioes(); const c = await buscarRanks();`.
3. Uma rota redimensiona imagens e está deixando a API lenta pra todos. Que opções você tem?
4. Por que threads que compartilham memória exigem mais cuidado que processos separados?
5. Explique, com a analogia da cozinha, por que o Node consegue atender muitas requisições com uma thread, mas sofre com cálculos pesados.

> [!success]- Gabarito
> 1. (a) I/O; (b) CPU; (c) I/O; (d) CPU (lento de propósito, e a biblioteca já usa outra thread); (e) I/O.
> 2. `const [a, b, c] = await Promise.all([buscarJogos(), buscarRegioes(), buscarRanks()]);`
> 3. Mover o redimensionamento pra um worker thread, ou (melhor) pra uma fila em segundo plano: a rota salva o original e responde, e um worker processa depois. Também dá pra usar uma biblioteca nativa eficiente (como a `sharp`).
> 4. Porque duas threads podem ler e escrever o mesmo dado ao mesmo tempo, gerando resultados que dependem da ordem (race conditions); processos separados não compartilham memória e se comunicam por mensagens.
> 5. Um cozinheiro só alterna bem entre panelas que ficam esperando (ferver = esperar o banco); mas se ele precisar descascar mil batatas (CPU), nenhuma outra panela é mexida até terminar.

## Me teste

> [!question]- Qual a diferença entre concorrência e paralelismo?
> Concorrência é lidar com várias tarefas alternando entre elas; paralelismo é executar várias tarefas no mesmo instante, em núcleos diferentes.

> [!question]- Quando o `Promise.all` acelera o código?
> Quando há várias operações de I/O independentes: as esperas acontecem ao mesmo tempo em vez de somar.

> [!question]- Qual a diferença entre processo e thread?
> O processo tem memória própria e isolada; threads rodam dentro de um processo e compartilham a memória dele.

> [!question]- Por que, como visto em [[Event Loop]], o `async` não resolve um cálculo pesado, mas um worker thread resolve?
> Porque o `async` continua executando o cálculo na única thread do JavaScript; o worker o executa em outra thread, em paralelo, deixando a principal livre pro event loop.

> [!question]+ Uma rota faz três consultas independentes ao banco, de 100 ms cada, com `await` em sequência. Quanto leva, e como melhorar?
> - a) 100 ms; já está ótimo
> - b) ~300 ms; com `Promise.all`, cai pra ~100 ms
> - c) ~300 ms; com worker threads, cai pra ~100 ms
> - d) ~900 ms
>
> > [!check]- Resposta
> > **b)** As esperas somam em sequência. São I/O, então concorrência com `Promise.all` resolve; worker threads (c) servem pra CPU, não pra espera.

## Conexões

**Antes:** [[Event Loop]] · **Depois:** [[Race Condition]] · **Relacionados:** [[CPU e Execução de Instruções]], [[Sistemas Operacionais]], [[Filas e Background Jobs]]
