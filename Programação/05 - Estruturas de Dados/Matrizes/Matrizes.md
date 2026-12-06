---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Arrays]]"
proximo: "[[Strings]]"
relacionados:
  - "[[Objetos e Arrays no JavaScript]]"
  - "[[Big O]]"
  - "[[BFS (Busca em Largura)]]"
  - "[[Grafos]]"
projeto:
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Matrizes

> [!abstract] Por que isso importa
> Tabuleiro de jogo, planilha, mapa de um joguinho, a tela (que é uma grade de pixels): tudo que tem linha e coluna vira uma matriz. No trabalho elas são raras, mas em entrevista técnica aparecem toda hora ("conte as ilhas", "gire a imagem", "ache a saída do labirinto"). Quem domina três cuidados simples resolve esses exercícios sem tropeçar.

**Ao final, você consegue:**
- criar uma grade n×m sem que as linhas fiquem presas umas às outras;
- listar os vizinhos de uma casa sem estourar a borda do mapa;
- transpor e girar uma matriz 90 graus.

## Linha primeiro, coluna depois

Uma matriz, no JavaScript, é só um **array de arrays**: cada item do array de fora é uma linha. O exemplo que vai voltar até o fim é um mapa pequeno, em que `#` é parede e `.` é chão:

```ts
const mapa: string[][] = [
  [".", ".", "#", "."],   // linha 0
  [".", "#", ".", "."],   // linha 1
  [".", ".", ".", "#"],   // linha 2
];

mapa[1][1];       // "#": linha 1, coluna 1
mapa.length;      // 3 linhas
mapa[0].length;   // 4 colunas
```

A regra é sempre `matriz[linha][coluna]`. A confusão clássica vem do gráfico da escola, `(x, y)`, em que o x (horizontal) vem primeiro. Na matriz, o primeiro índice escolhe a **linha** (anda na vertical). Chame as variáveis de `l` e `c` em vez de `x` e `y`, e a confusão some.

Percorrer é um laço dentro de outro:

```ts
for (let l = 0; l < mapa.length; l++) {
  for (let c = 0; c < mapa[l].length; c++) {
    if (mapa[l][c] === "#") console.log(`parede em (${l}, ${c})`);
  }
}
```

Uma matriz de L linhas e C colunas tem L × C casas, então percorrer tudo custa O(L × C). Numa matriz quadrada de lado n, isso é O(n²), e é por isso que laços aninhados aparecem tanto quando se fala de [[Big O]].

## A armadilha do fill

Você quer um tabuleiro 3×3 vazio e escreve o que parece óbvio:

```ts
const tab = Array(3).fill(Array(3).fill(" "));
tab[0][0] = "X";
console.log(tab);
// [["X"," "," "], ["X"," "," "], ["X"," "," "]]  <- o X apareceu nas três linhas
```

O `fill` coloca **o mesmo valor** em todas as posições. Como o valor é um array, e arrays são guardados por referência (o assunto de [[Objetos e Arrays no JavaScript]]), as três linhas são a mesma linha. Mexer numa é mexer em todas.

O jeito certo é criar uma linha nova pra cada posição. O `Array.from` chama a função de novo a cada item:

```ts
const tab = Array.from({ length: 3 }, () => Array(3).fill(" "));
tab[0][0] = "X"; // só a primeira linha muda
```

Dentro da linha, o `fill(" ")` não tem problema: textos e números são copiados por valor.

> [!warning] Erro comum
> O mesmo bug aparece ao copiar. `const copia = [...mapa]` copia só o array de fora; as linhas continuam compartilhadas, e mudar `copia[0][0]` muda o `mapa` também. Pra copiar de verdade, copie cada linha: `mapa.map((linha) => [...linha])`.

## Os vizinhos, e a borda do mapa

Quase todo problema de grade pergunta algo sobre os vizinhos de uma casa: onde o personagem pode andar, quantas minas há em volta, se a célula vive na próxima rodada. O truque que deixa o código limpo é guardar as **direções** num array, em vez de escrever quatro `if`s:

```ts
const DIRECOES = [
  [-1, 0], // cima
  [1, 0],  // baixo
  [0, -1], // esquerda
  [0, 1],  // direita
];

function vizinhosLivres(mapa: string[][], l: number, c: number): [number, number][] {
  const livres: [number, number][] = [];
  for (const [dl, dc] of DIRECOES) {
    const nl = l + dl;
    const nc = c + dc;
    // Primeiro confere se está dentro do mapa, SÓ DEPOIS lê a casa
    const dentro = nl >= 0 && nl < mapa.length && nc >= 0 && nc < mapa[0].length;
    if (dentro && mapa[nl][nc] === ".") livres.push([nl, nc]);
  }
  return livres;
}

vizinhosLivres(mapa, 0, 0); // [[1, 0], [0, 1]]
```

A linha do `dentro` é a mais importante. A ordem também importa: o `&&` para no primeiro falso, então a leitura de `mapa[nl][nc]` só acontece quando a posição existe.

Quer as diagonais, como no campo minado? Acrescente `[-1,-1]`, `[-1,1]`, `[1,-1]` e `[1,1]` ao array. O resto do código não muda.

> [!warning] Erro comum
> Esquecer a borda. Olhar o vizinho de cima da linha 0 lê `mapa[-1]`, que é `undefined`, e `undefined[0]` derruba o programa com `TypeError: Cannot read properties of undefined (reading '0')`. Se aparecer esse erro num exercício de grade, confira o `dentro` primeiro.

Essa função é a peça que falta pra resolver labirintos. Uma grade é um [[Grafos|grafo]] disfarçado: cada casa é um nó e os vizinhos são as ligações. Com ela, a [[BFS (Busca em Largura)]] acha o caminho mais curto e a [[DFS (Busca em Profundidade)]] conta "ilhas".

## Transpor e girar

Dois movimentos caem em exercício o tempo todo. **Transpor** é trocar linhas por colunas: a linha 0 vira a coluna 0.

```ts
function transpor<T>(m: T[][]): T[][] {
  // pra cada coluna c, monta uma linha nova com o item c de cada linha
  return m[0].map((_, c) => m.map((linha) => linha[c]));
}

function girarHorario<T>(m: T[][]): T[][] {
  return transpor(m).map((linha) => [...linha].reverse());
}

girarHorario([[1, 2], [3, 4]]); // [[3, 1], [4, 2]]
```

**Girar 90 graus no sentido horário** é transpor e depois inverter cada linha. Confira no papel: `[[1,2],[3,4]]` transposta é `[[1,3],[2,4]]`; invertendo as linhas, `[[3,1],[4,2]]`, que é o original girado. O `[...linha]` antes do `reverse` existe porque `reverse` altera o array original.

## Resumo

- Matriz é array de arrays: `m[linha][coluna]`, sempre nessa ordem.
- Nunca crie com `Array(n).fill([])`: todas as linhas viram a mesma. Use `Array.from({ length: n }, () => ...)`.
- Guarde as direções num array e confira a borda **antes** de ler o vizinho.
- Percorrer uma matriz n×n é O(n²); uma grade é um grafo em que os vizinhos são as ligações.
- Girar 90 graus no horário = transpor e inverter cada linha.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/vida/`.

**Desafio (40 min).** Escreva o Jogo da Vida de Conway no terminal, em `praticas/vida/vida.ts`. Cada casa de uma grade 10×10 está viva ou morta. A cada geração, uma célula viva com 2 ou 3 vizinhas vivas (contando as diagonais) continua viva; uma morta com exatamente 3 vizinhas vivas nasce; todas as outras morrem ou continuam mortas. Comece com um "planador" no canto (linhas `.#.`, `..#` e `###`) e imprima 10 gerações, usando `#` pra viva e `.` pra morta. Rode com `npx tsx vida.ts`.

> [!todo] Pronto quando
> - o planador anda na diagonal: depois de 4 gerações, o mesmo desenho aparece uma casa abaixo e uma à direita;
> - a borda não dá `TypeError`, mesmo com células vivas na linha 0 ou na coluna 0;
> - a geração nova é calculada numa matriz nova, sem mexer na atual.

> [!tip]- Dica
> Reaproveite o padrão de vizinhos da nota com as 8 direções e, em vez de devolver a lista, conte quantas estão vivas. Se mudar a matriz atual enquanto conta, as próximas células vão contar vizinhas já atualizadas.

> [!success]- Solução
> ```ts
> // vida.ts — rode com: npx tsx vida.ts
> type Grade = boolean[][];
>
> const DIRECOES = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
>
> function criar(linhas: number, colunas: number): Grade {
>   return Array.from({ length: linhas }, () => Array(colunas).fill(false));
> }
>
> function vizinhasVivas(g: Grade, l: number, c: number): number {
>   let total = 0;
>   for (const [dl, dc] of DIRECOES) {
>     const nl = l + dl;
>     const nc = c + dc;
>     const dentro = nl >= 0 && nl < g.length && nc >= 0 && nc < g[0].length;
>     if (dentro && g[nl][nc]) total++;
>   }
>   return total;
> }
>
> function proxima(g: Grade): Grade {
>   const nova = criar(g.length, g[0].length); // matriz NOVA: a atual fica intacta
>   for (let l = 0; l < g.length; l++) {
>     for (let c = 0; c < g[0].length; c++) {
>       const v = vizinhasVivas(g, l, c);
>       nova[l][c] = g[l][c] ? v === 2 || v === 3 : v === 3;
>     }
>   }
>   return nova;
> }
>
> function imprimir(g: Grade): void {
>   console.log(g.map((linha) => linha.map((viva) => (viva ? "#" : ".")).join(" ")).join("\n") + "\n");
> }
>
> let grade = criar(10, 10);
> // o planador
> grade[0][1] = true;
> grade[1][2] = true;
> grade[2][0] = grade[2][1] = grade[2][2] = true;
>
> for (let i = 0; i < 10; i++) {
>   imprimir(grade);
>   grade = proxima(grade);
> }
> ```
> A matriz nova em `proxima` é o que faz funcionar: cada célula é decidida olhando só a geração anterior. O erro mais comum é atualizar a grade no lugar; o planador se desmancha em poucas gerações.

## Me teste

> [!question]- Em `m[2][5]`, o que é o 2 e o que é o 5?
> O 2 é a linha (a terceira) e o 5 é a coluna (a sexta). Linha sempre primeiro.

> [!question]- Por que o teste `dentro` precisa vir antes de ler `mapa[nl][nc]`?
> Porque, se `nl` estiver fora (por exemplo -1), `mapa[nl]` é `undefined` e ler `[nc]` dele lança `TypeError`. O `&&` para no primeiro falso e evita a leitura.

> [!question]- Como girar uma matriz 90 graus no sentido horário?
> Transpondo (linhas viram colunas) e depois invertendo a ordem dos itens de cada linha.

> [!question]- No Jogo da Vida, por que calcular a geração nova numa matriz separada?
> Se você alterar a matriz atual enquanto percorre, as células seguintes contam vizinhas que já mudaram, e o resultado sai errado.

> [!question]+ `const t = Array(3).fill(Array(3).fill(0)); t[1][1] = 5;` Como fica `t`?
> - a) Só `t[1][1]` vale 5
> - b) A coluna 1 inteira vale 5: `t[0][1]`, `t[1][1]` e `t[2][1]`
> - c) A linha 1 inteira vale 5
> - d) Dá erro, porque `fill` não aceita arrays
>
> > [!check]- Resposta
> > **b)** As três linhas são o mesmo array, então mudar a posição 1 de uma muda a posição 1 de todas, o que aparece como a coluna inteira. Quem responde a) esqueceu que arrays são passados por referência. A correção é `Array.from({ length: 3 }, () => Array(3).fill(0))`.

## Consulta rápida

| Tarefa | Código |
|---|---|
| Criar n×m | `Array.from({ length: n }, () => Array(m).fill(0))` |
| Linhas / colunas | `m.length` / `m[0].length` |
| Está dentro? | `l >= 0 && l < m.length && c >= 0 && c < m[0].length` |
| 4 direções | `[[-1,0],[1,0],[0,-1],[0,1]]` |
| Transpor | `m[0].map((_, c) => m.map((linha) => linha[c]))` |
| Copiar sem compartilhar | `m.map((linha) => [...linha])` |

- [MDN: Array.from](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/from): mostra o segundo argumento (a função que cria cada item), que é o que salva você da armadilha do `fill`.

## Conexões

**Antes:** [[Arrays]] · **Depois:** [[Strings]] · **Relacionados:** [[Objetos e Arrays no JavaScript]], [[Big O]], [[BFS (Busca em Largura)]], [[Grafos]]
