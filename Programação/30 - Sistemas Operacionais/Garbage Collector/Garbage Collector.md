---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Memória Virtual e Paginação]]"
  - "[[Stack e Heap (Memória)]]"
proximo: "[[Sistema de Arquivos e Permissões]]"
relacionados:
  - "[[Closures]]"
  - "[[Profiling]]"
  - "[[malloc e free]]"
tags:
  - programacao/sistemas-operacionais
nivel: escrito
revisado:
---

# Garbage Collector

> [!abstract] Por que isso importa
> Em JavaScript você nunca devolve memória: cria objetos à vontade, e alguém limpa depois. Esse alguém é o garbage collector (GC). Ele é o motivo de você não precisar de `free`, mas não impede vazamentos: se o seu código continua **segurando** uma referência, o objeto nunca vira lixo. Um servidor Node que cresce de 200 MB pra 2 GB em dois dias e cai com "heap out of memory" quase sempre é isso. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar como o GC decide o que é lixo (alcançabilidade, marcar e varrer);
- explicar por que o GC é dividido em gerações;
- reconhecer as causas comuns de vazamento de memória em JavaScript e investigá-las.

## O faxineiro e os barbantes

O gancho: imagine que cada objeto na memória está preso por **barbantes** a quem o usa, e que existem algumas **raízes** presas no teto (as variáveis globais, a pilha de chamadas atual). O faxineiro sobe no teto, puxa cada barbante a partir das raízes e marca tudo que consegue alcançar. O que ficou no chão, sem nenhum barbante ligado ao teto, é lixo: ele varre. Não importa se um objeto está "esquecido" na sua cabeça: se ainda tem um barbante, ele fica.

## Marcar e varrer

Isso é o algoritmo **marcar e varrer** (*mark and sweep*), a base do GC do V8 (o motor do Node e do Chrome):

1. **Marcar**: a partir das raízes (globais, variáveis da pilha atual), percorre todas as referências e marca cada objeto alcançável.
2. **Varrer**: tudo que não foi marcado é inalcançável, e a memória dele é liberada.

```ts
let jogador = { nick: "Mid_or_Feed" };   // alcançável pela variável
jogador = null;                           // ninguém mais aponta: vira lixo na próxima coleta
```

Repare: o GC não procura "objetos que você não vai mais usar" (ele não lê o futuro). Procura objetos que **não dá mais pra alcançar**. Um objeto alcançável que você nunca mais vai usar fica na memória pra sempre: isso é um vazamento.

## Gerações

A maioria dos objetos morre jovem (o objeto temporário de uma requisição, o array intermediário de um `map`). O V8 aproveita isso dividindo o heap:
- **Geração jovem**: onde nascem os objetos. Coletada com muita frequência e muito rápido.
- **Geração velha**: objetos que sobreviveram a algumas coletas. Coletada menos vezes, com um processo mais caro.

Enquanto o GC trabalha, o JavaScript às vezes precisa **pausar**. As pausas costumam ser de poucos milissegundos, mas com um heap enorme e cheio de objetos vivos, podem chegar a dezenas ou centenas de milissegundos: a API "engasga" de vez em quando.

## Os vazamentos clássicos

| Causa | Exemplo | Correção |
|---|---|---|
| cache sem limite | `const cache = new Map()` que só cresce | limite de tamanho (LRU) ou TTL ([[Memoization]]) |
| listeners não removidos | `emitter.on("x", fn)` a cada requisição | `off` quando não precisar mais; `once` |
| timers esquecidos | `setInterval` que segura objetos grandes | `clearInterval` |
| closures segurando demais | uma função guardada que captura um objeto enorme ([[Closures]]) | capturar só o necessário |
| arrays globais de "log" | `historico.push(req)` | gravar fora (log, banco) e não acumular |

```ts
// Vazamento: um listener novo a cada conexão, nunca removido
io.on("connection", (socket) => {
  eventos.on("match.criado", (m) => socket.emit("match", m));   // segura o socket pra sempre
});

// Correção: remove quando a conexão fecha
io.on("connection", (socket) => {
  const avisar = (m: Match) => socket.emit("match", m);
  eventos.on("match.criado", avisar);
  socket.on("disconnect", () => eventos.off("match.criado", avisar));
});
```

> [!warning] Erro comum
> Ver o uso de memória subir logo depois de iniciar e concluir que é vazamento. O GC não devolve memória imediatamente, e o heap cresce até um patamar estável. Vazamento é a memória **subindo sem parar** ao longo de horas, mesmo com a carga estável. Pra investigar, tire dois *heap snapshots* (DevTools, aba Memory, com `node --inspect`) com um intervalo entre eles e compare o que cresceu ([[Profiling]]).

## Resumo

- O GC é o faxineiro dos barbantes: a partir das raízes, marca o que é alcançável e varre o resto.
- Ele não sabe o que você "não vai mais usar"; só o que não dá mais pra alcançar.
- Gerações: objetos jovens coletados rápido e sempre; os velhos, menos e com mais custo; coletas podem pausar o JS.
- Vazamentos clássicos: cache sem limite, listeners e timers esquecidos, closures e arrays globais.
- Vazamento é memória subindo sem parar; investigue comparando heap snapshots.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Depois de `let a = { x: 1 }; let b = a; a = null;`, o objeto `{ x: 1 }` é coletado? Por quê?
2. Por que a maioria das coletas é rápida, mesmo com milhões de objetos criados por minuto?
3. Encontre o vazamento: `const vistos: string[] = []; app.use((req, _res, next) => { vistos.push(req.ip); next(); });`.
4. Como diferenciar "a memória subiu depois do início" de um vazamento de verdade?
5. Que ferramenta e técnica você usaria pra descobrir o que está vazando?

> [!success]- Gabarito
> 1. Não: `b` ainda aponta pra ele, então continua alcançável.
> 2. Porque a maioria dos objetos morre jovem, e a coleta da geração jovem só percorre os poucos sobreviventes.
> 3. O array global `vistos` cresce a cada requisição e nunca é limpo; tudo continua alcançável. Use um contador, um conjunto limitado, ou grave fora (no log ou no Redis com TTL).
> 4. Observando por bastante tempo com carga estável: se a memória se estabiliza num patamar, é normal; se sobe continuamente, é vazamento.
> 5. As DevTools (aba Memory) conectadas com `node --inspect`: tirar heap snapshots em momentos diferentes e comparar quais objetos aumentaram e quem os segura.

## Me teste

> [!question]- Como o garbage collector decide que um objeto é lixo?
> Quando ele não é mais alcançável a partir das raízes (variáveis globais e a pilha de chamadas atual), seguindo as referências.

> [!question]- O que é um vazamento de memória numa linguagem com GC?
> Objetos que não serão mais usados, mas continuam alcançáveis por alguma referência esquecida, e por isso nunca são coletados.

> [!question]- Por que o GC divide o heap em gerações?
> Porque a maioria dos objetos morre cedo; coletar a geração jovem com frequência é barato e libera a maior parte do lixo.

> [!question]- Como as [[Closures]] podem causar vazamento?
> Uma função guardada (num listener, num cache, num timer) mantém vivas as variáveis que capturou; se ela captura um objeto grande e nunca é descartada, o objeto também não é.

> [!question]+ Qual destes é o vazamento de memória mais provável num servidor Node?
> - a) Criar objetos temporários dentro de cada requisição
> - b) Registrar um listener num emissor global a cada conexão, sem removê-lo
> - c) Usar `const` em vez de `let`
> - d) Retornar objetos grandes nas respostas
>
> > [!check]- Resposta
> > **b)** Cada listener esquecido segura o que capturou (a conexão, os dados), e o número só cresce. Os objetos temporários (a) morrem jovens e são coletados.

## Conexões

**Antes:** [[Memória Virtual e Paginação]], [[Stack e Heap (Memória)]] · **Depois:** [[Sistema de Arquivos e Permissões]] · **Relacionados:** [[Closures]], [[Profiling]], [[malloc e free]]
