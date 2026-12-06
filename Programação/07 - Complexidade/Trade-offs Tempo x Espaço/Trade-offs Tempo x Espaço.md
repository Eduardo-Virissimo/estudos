---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Big O]]"
proximo: "[[Como Funciona um Live Coding]]"
relacionados:
  - "[[Clean Code]]"
  - "[[Map e Set no JavaScript]]"
  - "[[Programação Dinâmica]]"
  - "[[Cache]]"
  - "[[Índices e EXPLAIN]]"
projeto:
tags:
  - programacao/complexidade
nivel: escrito
revisado:
---

# Trade-offs Tempo x Espaço

> [!abstract] Por que isso importa
> Em revisão de código, sempre aparece alguém sugerindo "troca esse `find` por um `Map`" ou "põe um cache nessa consulta". Às vezes a sugestão salva a página; às vezes só deixa o código mais difícil sem ganho nenhum. Em entrevista, quando perguntam "dá pra fazer melhor?", a resposta quase sempre é gastar memória pra ganhar velocidade. Esta nota ensina a reconhecer essa troca e a decidir quando ela vale.

**Ao final, você consegue:**
- trocar uma busca repetida em lista por um `Map` ou `Set` e dizer o custo de tempo e de memória antes e depois;
- usar soma de prefixos pra responder muitas perguntas de "total entre i e j" em O(1) cada;
- decidir, com três perguntas, se uma otimização compensa ou se a versão simples ganha.

## O mesmo problema, três trocas diferentes

Na nota de [[Big O]], você viu o `temRepetido` com dois laços e com `Set`. Existe uma terceira versão no meio do caminho, e as três juntas mostram a ideia inteira desta nota:

```ts
// 1. Comparar todos com todos: O(n²) de tempo, O(1) de espaço extra
function repetidoForcaBruta(a: number[]): boolean {
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++)
      if (a[i] === a[j]) return true;
  return false;
}

// 2. Ordenar e olhar os vizinhos: O(n log n) de tempo
function repetidoOrdenando(a: number[]): boolean {
  const ordenado = a.toSorted((x, y) => x - y); // copia a lista: O(n) de espaço
  for (let i = 1; i < ordenado.length; i++)
    if (ordenado[i] === ordenado[i - 1]) return true;
  return false;
}

// 3. Lembrar o que já viu: O(n) de tempo, O(n) de espaço
function repetidoComSet(a: number[]): boolean {
  const vistos = new Set<number>();
  for (const x of a) {
    if (vistos.has(x)) return true;
    vistos.add(x);
  }
  return false;
}
```

Nenhuma é "a certa". Com 1 milhão de números, a primeira não termina a tempo e a terceira é a mais rápida, mas guarda até 1 milhão de números a mais na memória. Com 30 itens, qualquer uma serve, e a mais fácil de ler ganha.

> [!warning] Erro comum
> Trocar o `toSorted` por `sort()` pra economizar a cópia sem pensar em quem chamou. O `sort()` ordena **o próprio array**, então a lista de quem chamou a função sai embaralhada de outro jeito. Se ninguém mais usa a lista, tudo bem; se usa, é um bug difícil de achar.

## Quatro jeitos de trocar memória por tempo

Quase toda troca desse tipo cai num destes padrões. Reconhecer o padrão é metade do trabalho.

**Lembrar o que já viu.** Um `Set` ou `Map` guarda o que já foi processado pra responder "já vi isso?" em O(1). É o `repetidoComSet`, o Two Sum, o conjunto de visitados numa busca em grafo ([[Map e Set no JavaScript]]).

**Guardar respostas já calculadas.** Se a mesma pergunta volta, guarde a resposta. Dentro de um algoritmo, isso é [[Memoization]] e [[Programação Dinâmica]]. Num sistema inteiro, é um [[Cache]]: o servidor guarda o resultado de uma consulta pesada ao banco e devolve o guardado nas próximas.

**Pré-calcular.** Faça um trabalho uma vez, antes, pra que muitas perguntas depois fiquem baratas. O exemplo clássico é a **soma de prefixos**. Imagine um dashboard que pergunta o tempo todo "quanto vendemos do dia 3 ao dia 7?":

```ts
const vendas = [5, 3, 8, 2, 7, 4];           // vendas por dia
const prefixo = [0];                          // prefixo[i] = soma dos i primeiros dias
for (const v of vendas) prefixo.push(prefixo[prefixo.length - 1] + v);
// prefixo = [0, 5, 8, 16, 18, 25, 29]

// Soma do dia i ao dia j (índices a partir de 0): uma subtração, O(1)
const somaEntre = (i: number, j: number) => prefixo[j + 1] - prefixo[i];
somaEntre(1, 3); // 3 + 8 + 2 = 13
```

Você paga O(n) de memória e de preparo uma vez. Depois, cada pergunta custa O(1) em vez de percorrer o trecho, que é O(n). Com mil perguntas, a troca compensa de longe.

**Indexar.** Organize os dados por uma chave pra achar direto, em vez de procurar:

```ts
type Usuario = { id: number; nome: string };
const usuarios: Usuario[] = [{ id: 7, nome: "Ana" }, { id: 9, nome: "Bia" }];

// Sem índice: cada busca percorre a lista, O(n)
usuarios.find((u) => u.id === 9);

// Com índice: monta o Map uma vez (O(n)) e cada busca é O(1)
const porId = new Map(usuarios.map((u) => [u.id, u]));
porId.get(9); // { id: 9, nome: "Bia" }
```

Num banco de dados, é isso que um [[Índices e EXPLAIN|índice]] faz: ocupa espaço em disco e deixa as escritas um pouco mais lentas, e em troca a busca deixa de ler a tabela inteira.

## O caminho inverso: gastar tempo pra economizar memória

Às vezes a memória é o que falta: um arquivo de log de 50 GB não cabe na RAM de um servidor pequeno. Aí você troca no sentido contrário. Em vez de carregar tudo com `readFile`, processa uma linha de cada vez (**streaming**):

```ts
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

// Lê o arquivo aos poucos: a memória usada não depende do tamanho dele
const linhas = createInterface({ input: createReadStream("acessos.log"), crlfDelay: Infinity });

let erros = 0;
for await (const linha of linhas) {
  if (linha.includes(" 500 ")) erros++;   // conta respostas com status 500
}
console.log(`${erros} erros 500`);
```

O que o exemplo mostrou: o programa nunca guarda o arquivo inteiro, só a linha da vez. Outros exemplos do mesmo lado da troca são recalcular em vez de guardar e ordenar no lugar em vez de copiar, como o [[Heap Sort]] faz e o [[Merge Sort]] não.

## Como decidir se a troca vale

Três perguntas resolvem a maioria dos casos:

1. **Quantas vezes?** Pré-calcular, indexar e cachear só compensam se a pergunta se repete. Pra uma busca só, montar um `Map` custa O(n), o mesmo que procurar direto.
2. **De que tamanho?** Com n pequeno, a diferença entre O(n²) e O(n) é invisível, e o código mais simples ganha. A troca importa quando a entrada é grande ou vai crescer.
3. **Qual recurso está faltando?** Se o usuário espera a página carregar, falta tempo. Se o servidor cai por falta de memória, falta memória. Otimize o que dói.

E existe um custo que o Big O não mostra: **complexidade do código**. Um cache resolve lentidão e cria um problema novo, o de manter o dado guardado atualizado. Se o preço de um produto muda no banco e o cache não fica sabendo, o site mostra o preço velho. Toda estrutura a mais é algo a mais pra manter certo, e às vezes a troca certa é não trocar nada.

> [!warning] Erro comum
> Otimizar sem medir. Antes de pôr um cache ou um índice, confirme que aquele trecho é o lento de verdade, com `performance.now()` ou com o tempo da requisição no log. É comum otimizar uma função que leva 2 ms enquanto a consulta ao banco do lado leva 800 ms.

## Resumo

- Quase sempre dá pra ganhar velocidade gastando memória, ou o contrário; nenhum lado é sempre o certo.
- Os padrões: lembrar o que já viu (`Set`/`Map`), guardar respostas (memo, cache), pré-calcular (soma de prefixos) e indexar.
- A troca só compensa quando a pergunta se repete e a entrada é grande.
- Otimize o recurso que está faltando de verdade, e meça antes.
- Toda estrutura extra é código a mais pra manter certo; às vezes o simples ganha.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/prefixos/`.

**Desafio (35 min).** O dashboard de vendas do seu time está lento. Ele tem as vendas diárias dos últimos dez anos e, a cada tela aberta, responde milhares de perguntas "total do dia i ao dia j". Em `praticas/prefixos/vendas.ts`, gere 3.650 valores aleatórios de venda e 100 mil pares `[i, j]` aleatórios com `i <= j`. Responda todas as perguntas de dois jeitos: somando o trecho com um laço a cada pergunta e com soma de prefixos. Meça os dois com `performance.now()`, confira que as respostas são iguais e escreva num comentário qual você usaria se fosse uma pergunta só.

> [!todo] Pronto quando
> - os dois jeitos dão exatamente os mesmos totais pras 100 mil perguntas;
> - a versão com prefixos é várias vezes mais rápida, e você sabe dizer o Big O de cada uma;
> - o comentário justifica a escolha pra uma pergunta só.

> [!tip]- Dica
> Gere um par com `i` e `j` aleatórios entre 0 e 3649 e troque os dois se `i > j`. Use vendas inteiras, com `Math.floor`, pra comparar os totais com `===` sem problema de arredondamento.

> [!success]- Solução
> ```ts
> // vendas.ts — rode com: npx tsx vendas.ts
> const aleatorio = (max: number) => Math.floor(Math.random() * max);
>
> const vendas = Array.from({ length: 3650 }, () => aleatorio(1000));
> const perguntas = Array.from({ length: 100_000 }, () => {
>   const a = aleatorio(3650), b = aleatorio(3650);
>   return a <= b ? [a, b] : [b, a];
> });
>
> // 1. Laço a cada pergunta: O(n) por pergunta, O(n × q) no total
> let inicio = performance.now();
> const comLaco = perguntas.map(([i, j]) => {
>   let soma = 0;
>   for (let k = i; k <= j; k++) soma += vendas[k];
>   return soma;
> });
> const msLaco = performance.now() - inicio;
>
> // 2. Soma de prefixos: O(n) de preparo, O(1) por pergunta
> inicio = performance.now();
> const prefixo = [0];
> for (const v of vendas) prefixo.push(prefixo[prefixo.length - 1] + v);
> const comPrefixo = perguntas.map(([i, j]) => prefixo[j + 1] - prefixo[i]);
> const msPrefixo = performance.now() - inicio;
>
> const iguais = comLaco.every((v, k) => v === comPrefixo[k]);
> console.table({ laco: { ms: msLaco.toFixed(1) }, prefixo: { ms: msPrefixo.toFixed(1) } });
> console.log("respostas iguais:", iguais);
>
> // Uma pergunta só: o laço. Montar o prefixo já custa O(n), o mesmo que somar o trecho.
> ```
> O ganho vem de pagar o preparo uma vez e dividir por 100 mil perguntas. O erro mais comum é errar o índice: `prefixo` tem um item a mais que `vendas`, então a soma de `i` a `j` é `prefixo[j + 1] - prefixo[i]`, e não `prefixo[j] - prefixo[i]`.

No [[Estruturas de Dados do Zero]], escolha cinco exercícios já resolvidos e escreva no README uma segunda solução com a troca ao contrário (se usou `Map`, faça sem memória extra; se fez sem, faça com), com o Big O de tempo e de espaço das duas.

## Me teste

> [!question]- Dê dois exemplos de trocar memória por tempo.
> Usar um `Set` pra responder "já vi?" em O(1) em vez de procurar na lista; guardar respostas já calculadas (memoization ou cache); pré-calcular uma soma de prefixos; criar um índice.

> [!question]- O que é soma de prefixos e quando ela compensa?
> Um array em que cada posição guarda a soma de todos os elementos até ali. Com ele, a soma de qualquer trecho sai com uma subtração, em O(1). Compensa quando há muitas perguntas de soma sobre os mesmos dados.

> [!question]- Quando faz sentido gastar mais tempo pra economizar memória?
> Quando a memória é o recurso escasso: arquivo maior que a RAM (processar por streaming, linha a linha), servidor pequeno ou no limite.

> [!question]- Que problema novo um cache traz?
> O dado guardado pode ficar velho. Se a informação muda na fonte e o cache não é atualizado, o sistema responde rápido, mas errado.

> [!question]+ Você precisa responder **uma única vez** se o id 4217 está numa lista de 50 ids. Qual a melhor escolha?
> - a) Converter a lista num `Set` e usar `has`, porque é O(1)
> - b) Ordenar a lista e fazer busca binária, porque é O(log n)
> - c) Criar uma soma de prefixos
> - d) Usar `includes` direto: com uma pergunta só e 50 itens, montar outra estrutura não compensa
>
> > [!check]- Resposta
> > **d)** Montar o `Set` custa O(n), o mesmo que o `includes`, e ordenar custa O(n log n), mais que procurar. Estruturas extras só se pagam quando a pergunta se repete. Quem marcou a a) olhou o custo do `has` e esqueceu o custo de montar o `Set`.

> [!question]+ Um endpoint busca o nome do cliente de cada um dos 10 mil pedidos com `clientes.find(...)`, e há 5 mil clientes. Qual a melhor correção?
> - a) Montar um `Map` de id pra cliente uma vez antes do laço e usar `get` dentro dele
> - b) Trocar o `find` por `filter`
> - c) Rodar o laço com `Promise.all`
> - d) Ordenar os pedidos antes do laço
>
> > [!check]- Resposta
> > **a)** Com `find`, são até 10 mil × 5 mil comparações. Com o `Map`, são 5 mil passos pra montar e 10 mil buscas O(1). A b) continua percorrendo a lista inteira, e pior: o `filter` nem para quando acha. A c) não ajuda, porque o trabalho não é assíncrono.

## Conexões

**Antes:** [[Big O]] · **Depois:** [[Como Funciona um Live Coding]] · **Relacionados:** [[Clean Code]], [[Map e Set no JavaScript]], [[Programação Dinâmica]], [[Cache]], [[Índices e EXPLAIN|Índices]]
