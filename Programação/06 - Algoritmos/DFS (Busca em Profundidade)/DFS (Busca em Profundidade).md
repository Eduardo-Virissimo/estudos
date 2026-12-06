---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Grafos]]"
  - "[[Recursão]]"
  - "[[Pilhas]]"
proximo: "[[BFS (Busca em Largura)]]"
relacionados:
  - "[[Set]]"
  - "[[Árvore Binária]]"
  - "[[Matrizes]]"
  - "[[Backtracking]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/algoritmos
nivel: escrito
revisado:
---

# DFS (Busca em Profundidade)

> [!abstract] Por que isso importa
> Quando você roda `npm install`, alguém precisa descobrir todos os pacotes que o seu projeto puxa, direta e indiretamente, e em que ordem prepará-los. Ferramentas de build, migrations e pipelines de CI fazem a mesma conta. Por baixo, é uma busca em profundidade. E o "Number of Islands", que usa a mesma ideia numa grade, é um dos exercícios mais cobrados em entrevista técnica.

**Ao final, você consegue:**
- percorrer um grafo com DFS sem cair em laço infinito, nas versões recursiva e com pilha;
- contar grupos separados (ilhas, redes isoladas) numa grade ou num grafo;
- detectar dependência circular e gerar uma ordem válida de execução (ordenação topológica).

## Vá fundo e marque com giz

Existe um truque antigo pra sair de labirinto: vá o mais fundo que conseguir por um corredor; quando der num beco, volte até a última bifurcação e tente o próximo. Com um giz pra marcar por onde já passou, você nunca anda em círculos.

Isso é a **DFS** (*depth-first search*, busca em profundidade), uma das duas formas fundamentais de andar por um [[Grafos|grafo]]. Você já usou a DFS sem esse nome: as travessias da [[Árvore Binária]] e as funções que descem por pastas na [[Recursão]] são DFS em árvores.

A diferença é que grafos podem ter **ciclos** e caminhos que se cruzam. O giz é um [[Set]] de visitados, conferido antes de entrar em cada vértice. No exemplo desta nota, cada vértice é um módulo do projeto e cada aresta diz "depende de":

```ts
type Grafo = Map<string, string[]>;

const deps: Grafo = new Map([
  ["app", ["api", "ui"]],
  ["api", ["db", "log"]],
  ["ui", ["log"]],
  ["db", ["log"]],
  ["log", []],
]);

function dfs(g: Grafo, v: string, visitados = new Set<string>()): Set<string> {
  if (visitados.has(v)) return visitados;  // já marcado com giz: não entra de novo
  visitados.add(v);
  for (const viz of g.get(v) ?? []) {
    dfs(g, viz, visitados);                // vai até o fim deste caminho antes do próximo
  }
  return visitados;                        // a "volta" é a recursão retornando
}

dfs(deps, "app"); // Set { app, api, db, log, ui }
```

O `for` dentro da recursão é o que a faz ser "em profundidade": antes de olhar o `ui`, ela termina tudo que vem do `api`. Sem o Set, o `log` seria visitado três vezes; e se `log` dependesse de `app`, a busca rodaria pra sempre até estourar a pilha.

O custo é **O(V + E)**: cada vértice (V) é visitado uma vez e cada aresta (E) é olhada uma vez. É o melhor possível pra qualquer coisa que precise olhar o grafo inteiro.

## A mesma busca com uma pilha

Toda recursão pode ser escrita com uma [[Pilhas|pilha]] explícita. Isso importa num grafo muito fundo: uma corrente de 100 mil vértices estoura a pilha de chamadas com `RangeError: Maximum call stack size exceeded`.

```ts
function dfsIterativa(g: Grafo, inicio: string): string[] {
  const ordem: string[] = [];
  const visitados = new Set<string>();
  const pilha = [inicio];
  while (pilha.length > 0) {
    const v = pilha.pop()!;                 // o último que entrou sai primeiro
    if (visitados.has(v)) continue;
    visitados.add(v);
    ordem.push(v);
    for (const viz of g.get(v) ?? []) {
      if (!visitados.has(viz)) pilha.push(viz);
    }
  }
  return ordem;
}

dfsIterativa(deps, "app"); // ["app", "ui", "log", "api", "db"]
```

A ordem sai diferente da recursiva (a pilha tira o **último** vizinho primeiro), mas continua sendo profundidade primeiro. E repare: troque a pilha por uma [[Filas|fila]] e esse mesmo código vira a [[BFS (Busca em Largura)|BFS]]. Essa é a diferença inteira entre as duas.

## Contar ilhas: a DFS na grade

Uma grade de `"1"` (terra) e `"0"` (água): quantas ilhas existem? Cada ilha é um grupo de terras ligadas na horizontal ou na vertical.

A ideia: percorra a grade. Ao achar uma terra ainda não visitada, você achou uma ilha nova. Conte e rode uma DFS que "afunda" a ilha inteira, pra não contá-la de novo.

```ts
function contarIlhas(grade: string[][]): number {
  const L = grade.length, C = grade[0]?.length ?? 0;
  let ilhas = 0;

  function afundar(l: number, c: number): void {
    if (l < 0 || l >= L || c < 0 || c >= C) return; // fora do mapa: confere ANTES de ler
    if (grade[l][c] !== "1") return;                // água ou já afundada
    grade[l][c] = "0";                              // o giz é a própria grade
    afundar(l + 1, c); afundar(l - 1, c);
    afundar(l, c + 1); afundar(l, c - 1);
  }

  for (let l = 0; l < L; l++)
    for (let c = 0; c < C; c++)
      if (grade[l][c] === "1") { ilhas++; afundar(l, c); }
  return ilhas;
}

contarIlhas([
  ["1", "1", "0", "0"],
  ["0", "1", "0", "1"],
  ["0", "0", "0", "1"],
]); // 2
```

Esse padrão (ao achar algo não visitado, conte e marque o grupo todo) conta **componentes** em qualquer grafo: redes de servidores isoladas, grupos de amigos, regiões de uma imagem. O "balde de tinta" do Paint é exatamente o `afundar`.

> [!warning] Erro comum
> Trocar `"1"` por `"0"` **altera a entrada**. Se quem chamou a função ainda precisa do mapa, ele volta destruído, e o bug aparece longe dali. Copie antes (`grade.map((linha) => [...linha])`) ou use um Set de visitados à parte. Em entrevista, diga em voz alta qual dos dois você escolheu.

## Dependência circular e ordem de execução

Nos grafos dirigidos, a DFS responde duas perguntas que todo sistema de build faz.

**Tem ciclo?** Se `db` depende de `log` e `log` depende de `db`, ninguém consegue começar. Pra detectar isso, a DFS usa **três estados**: não visitado, **em andamento** (está na pilha de chamadas agora) e feito. Se, descendo, você encontra alguém em andamento, voltou pra quem ainda está esperando por você: é um ciclo.

**Em que ordem fazer?** Sem ciclo, existe uma ordem em que tudo vem depois das suas dependências: a **ordenação topológica**. Ela sai de graça da DFS: quando um vértice **termina** (todas as dependências dele já foram feitas), ele entra na lista.

```ts
function ordemTopologica(g: Grafo): string[] {
  const estado = new Map<string, "andamento" | "feito">();
  const ordem: string[] = [];

  function visitar(v: string): void {
    if (estado.get(v) === "feito") return;
    if (estado.get(v) === "andamento") throw new Error(`dependência circular em ${v}`);
    estado.set(v, "andamento");
    for (const dep of g.get(v) ?? []) visitar(dep);
    estado.set(v, "feito");
    ordem.push(v);                 // só entra depois de todas as dependências
  }

  for (const v of g.keys()) visitar(v);
  return ordem;
}

ordemTopologica(deps); // ["log", "db", "api", "ui", "app"]
```

Com as arestas no sentido "depende de", a lista já sai na ordem de execução: o `log` primeiro, o `app` por último. Se as arestas fossem no sentido contrário ("é usado por"), seria preciso inverter a lista no fim.

> [!warning] Erro comum
> Usar só dois estados (visitado ou não) pra achar ciclo num grafo dirigido. No exemplo, `log` é alcançado por `api` e depois por `ui`: com dois estados, a segunda chegada parece ciclo, mas é só uma dependência compartilhada. Só "em andamento" indica ciclo de verdade.

## Resumo

- DFS vai o mais fundo possível por um caminho e volta quando não dá mais; em grafos, **sempre** com um Set de visitados.
- Custo O(V + E). Recursiva é mais curta; com pilha, não estoura em grafos muito fundos.
- Contar componentes: ao achar algo não visitado, conte e rode uma DFS que marca o grupo todo.
- Três estados detectam ciclo; a ordem em que os vértices terminam é a ordenação topológica.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/dfs/`.

**Desafio (40 min).** O pipeline de CI do seu time tem etapas com dependências, num `pipeline.json`. Em `praticas/dfs/pipeline.ts`, leia o arquivo, imprima uma ordem válida de execução e, se houver dependência circular, mostre **o ciclo inteiro** e termine com código de saída `1`.

```json
{
  "deploy": ["build", "testes"],
  "testes": ["build"],
  "build": ["instalar"],
  "lint": ["instalar"],
  "instalar": []
}
```

> [!todo] Pronto quando
> - com o arquivo acima, imprime uma ordem em que cada etapa vem depois das suas dependências (por exemplo `instalar, build, testes, deploy, lint`);
> - trocando a linha do `instalar` por `"instalar": ["deploy"]`, imprime `ciclo: deploy -> build -> instalar -> deploy` (ou a mesma volta começando em outra etapa) e `echo $?` mostra `1`;
> - uma etapa que depende de algo que não existe no arquivo não derruba o programa.

> [!tip]- Dica
> Além do `Map` de estados, guarde um array `caminho` com quem está "em andamento", na ordem: `push` ao entrar, `pop` ao terminar. Quando achar alguém em andamento, o ciclo é o pedaço do `caminho` a partir dele.

> [!success]- Solução
> ```ts
> // pipeline.ts — rode com: npx tsx pipeline.ts
> import { readFile } from "node:fs/promises";
>
> const etapas: Record<string, string[]> = JSON.parse(await readFile("pipeline.json", "utf-8"));
> const estado = new Map<string, "andamento" | "feito">();
> const caminho: string[] = [];   // quem está em andamento, na ordem em que entrou
> const ordem: string[] = [];
>
> function visitar(v: string): void {
>   if (estado.get(v) === "feito") return;
>   if (estado.get(v) === "andamento") {
>     const ciclo = [...caminho.slice(caminho.indexOf(v)), v];
>     throw new Error(`ciclo: ${ciclo.join(" -> ")}`);
>   }
>   estado.set(v, "andamento");
>   caminho.push(v);
>   for (const dep of etapas[v] ?? []) visitar(dep); // dependência desconhecida: lista vazia
>   caminho.pop();
>   estado.set(v, "feito");
>   ordem.push(v);
> }
>
> try {
>   for (const v of Object.keys(etapas)) visitar(v);
>   console.log(ordem.join(", "));
> } catch (erro) {
>   console.error(erro instanceof Error ? erro.message : erro);
>   process.exitCode = 1;
> }
> ```
> O `caminho` é a pilha de chamadas da recursão, só que visível: por isso dá pra recortar o ciclo exato. O erro mais comum é esquecer o `caminho.pop()`, e aí o ciclo impresso inclui etapas que nem fazem parte dele.

No [[Estruturas de Dados do Zero]], o `grafo.ts` ganha `dfs` e `ordemTopologica` com o código desta nota.

## Me teste

> [!question]- Por que a DFS num grafo precisa de um Set de visitados, e numa árvore não?
> Porque grafos podem ter ciclos e caminhos que se cruzam. Sem marcar os visitados, a busca volta a vértices já vistos e pode rodar pra sempre. Numa árvore, descer pelos filhos nunca volta pra cima.

> [!question]- Qual o custo da DFS e por quê?
> O(V + E): cada vértice é visitado uma vez, graças ao Set, e cada aresta é olhada uma vez.

> [!question]- Como contar ilhas (ou qualquer grupo separado) com DFS?
> Percorra todos os vértices; ao encontrar um ainda não visitado, some 1 e rode uma DFS a partir dele que marca o grupo inteiro como visitado.

> [!question]- Quando trocar a DFS recursiva pela versão com pilha?
> Quando o grafo pode ser muito fundo, como uma corrente de milhares de vértices. A recursão estoura a pilha de chamadas com `Maximum call stack size exceeded`; a pilha explícita mora no heap e aguenta.

> [!question]+ Você trocou a pilha da DFS iterativa por uma fila. O que o algoritmo passa a ser?
> - a) Continua sendo DFS
> - b) Para de funcionar, porque DFS exige pilha
> - c) Passa a ser Dijkstra
> - d) Passa a ser BFS, explorando em camadas
>
> > [!check]- Resposta
> > **d)** A estrutura que guarda "o que falta visitar" define a ordem: pilha (o último descoberto primeiro) dá profundidade, fila (o primeiro descoberto primeiro) dá largura. O Dijkstra usaria uma fila de prioridade.

> [!question]+ Na ordenação topológica, a DFS chega ao `log` pela segunda vez e ele já está "feito". Isso é ciclo?
> - a) Sim, qualquer vértice visitado duas vezes indica ciclo
> - b) Não: é uma dependência compartilhada; só "em andamento" indica ciclo
> - c) Sim, mas só em grafos não dirigidos
> - d) Depende da ordem das chaves do Map
>
> > [!check]- Resposta
> > **b)** "Feito" quer dizer que o `log` já foi resolvido por outro caminho, o que é normal quando vários módulos usam o mesmo. Ciclo é voltar pra alguém que ainda está esperando você terminar. A a) é o erro de quem usa só dois estados.

## Consulta rápida

| Problema | Ideia |
|---|---|
| Alcança B saindo de A? | DFS a partir de A; B está nos visitados? |
| Contar grupos / ilhas | pra cada não visitado: conta++ e DFS que marca o grupo |
| Ciclo em grafo dirigido | três estados; achou "em andamento" = ciclo |
| Ordem de execução | ordenação topológica: entra na lista quando termina |
| Grafo muito fundo | versão iterativa com pilha |

## Conexões

**Antes:** [[Grafos]], [[Recursão]], [[Pilhas]] · **Depois:** [[BFS (Busca em Largura)]] · **Relacionados:** [[Set]], [[Árvore Binária]], [[Matrizes]], [[Backtracking]] · **Projeto:** [[Estruturas de Dados do Zero]]
