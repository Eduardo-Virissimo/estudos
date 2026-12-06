---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Árvore Binária]]"
  - "[[Map e Set no JavaScript]]"
proximo: "[[Union-Find (Disjoint Set)]]"
relacionados:
  - "[[Grafos]]"
  - "[[Strings]]"
  - "[[Set]]"
  - "[[DFS (Busca em Profundidade)]]"
projeto:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/estruturas-de-dados
nivel: escrito
revisado:
---

# Trie

> [!abstract] Por que isso importa
> Você digita "pro" numa busca e, antes de terminar, aparecem "Promises" e "Programação Dinâmica". Percorrer 300 mil títulos com `startsWith` a cada tecla engasga. A trie é a estrutura feita pra isso: autocomplete, corretor ortográfico e roteamento de URLs em frameworks web. Você raramente vai escrever uma no trabalho, mas reconhecer o problema de prefixo, e saber que ela existe, ajuda em entrevista e na hora de escolher uma biblioteca.

**Ao final, você consegue:**
- desenhar uma trie a partir de uma lista de palavras;
- distinguir "esta palavra existe" de "algo começa com este prefixo" usando a marca de fim de palavra;
- listar as sugestões de autocomplete pra um prefixo.

## Prefixos iguais compartilham o caminho

Repare em "pro", "prova" e "pra": todas começam com "pr". Na **trie** (também chamada de árvore de prefixos), esse começo é guardado uma vez só. Cada nó é uma letra, e cada caminho da raiz até um nó é um prefixo:

```text
(raiz)
  └ p
    └ r
      ├ o *          <- "pro" termina aqui
      │ └ v
      │   └ a *      <- "prova"
      └ a *          <- "pra"
```

Diferente da [[Árvore Binária]], um nó pode ter muitos filhos, um pra cada letra que pode vir a seguir. O jeito mais simples de guardar isso é um `Map` de letra pra nó. E cada nó tem uma marca (o `*` no desenho) dizendo se ali **termina** uma palavra:

```ts
class NoTrie {
  filhos = new Map<string, NoTrie>();
  fimDePalavra = false;
}
```

## Inserir e buscar: andar letra por letra

Inserir é descer pela palavra criando os nós que faltam e, no fim, marcar. Buscar é descer sem criar nada:

```ts
class Trie {
  private raiz = new NoTrie();

  inserir(palavra: string): void {
    let no = this.raiz;
    for (const letra of palavra) {
      if (!no.filhos.has(letra)) no.filhos.set(letra, new NoTrie());
      no = no.filhos.get(letra)!;
    }
    no.fimDePalavra = true;
  }

  // desce pelo prefixo; null se o caminho acabar antes
  private descer(prefixo: string): NoTrie | null {
    let no = this.raiz;
    for (const letra of prefixo) {
      const proximo = no.filhos.get(letra);
      if (!proximo) return null; // ninguém começa assim
      no = proximo;
    }
    return no;
  }

  contem(palavra: string): boolean {
    return this.descer(palavra)?.fimDePalavra === true;
  }

  temPrefixo(prefixo: string): boolean {
    return this.descer(prefixo) !== null;
  }
}
```

`contem` e `temPrefixo` usam o mesmo `descer` e só diferem na marca. Os dois custam **O(m)**, em que m é o tamanho do texto buscado. Com 10 palavras ou 10 milhões, buscar "prova" são 5 passos, porque as outras palavras estão em outros galhos.

> [!warning] Erro comum
> Esquecer a marca de fim de palavra. Sem ela, `contem("prov")` responde `true` só porque o caminho existe (é o começo de "prova"), mesmo que ninguém tenha guardado "prov".

## Autocomplete: descer e colher

O que a trie faz melhor que qualquer outra estrutura é listar tudo que começa com um prefixo. Desça até o fim do prefixo e, dali, colete as palavras da subárvore com uma [[DFS (Busca em Profundidade)]] que vai juntando as letras pelo caminho. Este método entra dentro da classe `Trie`:

```ts
comPrefixo(prefixo: string, limite = 10): string[] {
  const inicio = this.descer(prefixo);
  if (!inicio) return [];
  const resultado: string[] = [];

  const coletar = (no: NoTrie, atual: string) => {
    if (resultado.length >= limite) return; // já temos o bastante
    if (no.fimDePalavra) resultado.push(atual);
    for (const [letra, filho] of no.filhos) coletar(filho, atual + letra);
  };

  coletar(inicio, prefixo);
  return resultado;
}

// com "pro", "prova", "pra" e "git" inseridas:
// t.comPrefixo("pr") -> ["pro", "prova", "pra"]
```

O `limite` não é enfeite: só "p" pode ter milhares de palavras embaixo, e nenhum autocomplete mostra todas. Parar cedo é o que mantém a busca rápida.

## Quando a trie vale a pena

A trie gasta **muita memória**: um nó, com um `Map` inteiro, por letra. Pra só responder "esta palavra existe?", um [[Set]] faz o mesmo em O(m) (o hash também lê a palavra toda) com bem menos memória. A trie só ganha quando a pergunta é sobre **prefixo**:

| Pergunta | Set | Trie |
|---|---|---|
| "prova" existe? | O(m) | O(m) |
| Alguém começa com "pro"? | O(n × m): testa todas | O(m) |
| Liste quem começa com "pro" | O(n × m) | O(m + tamanho do resultado) |
| Memória | pouca | muita |

Maiúsculas e acentos também contam: "Programação" e "programacao" são caminhos diferentes. Normalize antes de inserir e antes de buscar, como em [[Strings]].

## Resumo

- Trie é uma árvore de prefixos: cada nó é uma letra, e prefixos iguais compartilham o caminho.
- Buscar e inserir custam O(m), o tamanho da palavra, não importa quantas palavras existam.
- A marca de fim de palavra separa "é uma palavra guardada" de "é só um prefixo".
- Autocomplete: desce até o prefixo e coleta a subárvore com DFS, parando no limite.
- Gasta muita memória; só vale quando a pergunta é sobre prefixo.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/trie/`.

**Desafio (25 min).** Faça um autocomplete de títulos de notas. Em `praticas/trie/autocomplete.ts`, insira na trie os títulos `"Promises"`, `"Programação Dinâmica"`, `"Pilhas"`, `"Arrays"`, `"Async e Await"`, `"Árvore Binária"` e `"Árvore Binária de Busca (BST)"`. Normalize pra inserir e buscar (minúsculas, sem acento), mas mostre o título original. O script recebe o prefixo pelo terminal e imprime até 5 sugestões: `npx tsx autocomplete.ts arv`.

> [!todo] Pronto quando
> - `arv` mostra os dois títulos de árvore, com acento e maiúsculas originais;
> - `PRO` e `pro` dão o mesmo resultado (Promises e Programação Dinâmica);
> - um prefixo que ninguém tem, como `xyz`, imprime uma mensagem em vez de uma lista vazia.

> [!tip]- Dica
> Em vez de `fimDePalavra = true`, guarde no nó final o próprio título original. Um nó com título diferente de `null` é um fim de palavra, e a coleta já devolve o texto bonito.

> [!success]- Solução
> ```ts
> // autocomplete.ts — rode com: npx tsx autocomplete.ts <prefixo>
> function normalizar(texto: string): string {
>   return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
> }
>
> class NoTrie {
>   filhos = new Map<string, NoTrie>();
>   titulo: string | null = null; // não-nulo = aqui termina um título
> }
>
> class Trie {
>   private raiz = new NoTrie();
>
>   inserir(titulo: string): void {
>     let no = this.raiz;
>     for (const letra of normalizar(titulo)) {
>       if (!no.filhos.has(letra)) no.filhos.set(letra, new NoTrie());
>       no = no.filhos.get(letra)!;
>     }
>     no.titulo = titulo; // guarda o original, com acento
>   }
>
>   comPrefixo(prefixo: string, limite = 5): string[] {
>     let no = this.raiz;
>     for (const letra of normalizar(prefixo)) {
>       const proximo = no.filhos.get(letra);
>       if (!proximo) return [];
>       no = proximo;
>     }
>     const resultado: string[] = [];
>     const coletar = (atual: NoTrie) => {
>       if (resultado.length >= limite) return;
>       if (atual.titulo !== null) resultado.push(atual.titulo);
>       for (const filho of atual.filhos.values()) coletar(filho);
>     };
>     coletar(no);
>     return resultado;
>   }
> }
>
> const trie = new Trie();
> ["Promises", "Programação Dinâmica", "Pilhas", "Arrays", "Async e Await", "Árvore Binária", "Árvore Binária de Busca (BST)"]
>   .forEach((t) => trie.inserir(t));
>
> const prefixo = process.argv[2] ?? "";
> const sugestoes = trie.comPrefixo(prefixo);
> console.log(sugestoes.length ? sugestoes.join("\n") : `Nenhuma nota começa com "${prefixo}".`);
> ```
> Guardar o título no nó dispensa remontar a palavra letra por letra, e resolve o acento: o caminho é normalizado, o texto mostrado não. O erro mais comum é normalizar na inserção e esquecer na busca, e aí "PRO" não acha nada.

> [!info]- Extra, se sobrar tempo
> Escreva `remover(titulo)`. Desmarcar o nó final é fácil; o difícil é apagar, de baixo pra cima, os nós que ficaram sem uso, sem apagar os que outras palavras ainda usam. Terminou quando remover "Árvore Binária de Busca (BST)" não estraga a busca por "Árvore Binária". No [[Estruturas de Dados do Zero]], a `Trie` é uma das estruturas bônus.

## Me teste

> [!question]- Por que buscar numa trie não depende de quantas palavras existem?
> Porque a busca anda um nó por letra do texto procurado. As outras palavras ficam em outros galhos e nunca são visitadas.

> [!question]- Como a trie faz autocomplete?
> Desce até o nó da última letra do prefixo e coleta, com DFS, todas as palavras marcadas na subárvore dali, até um limite.

> [!question]- Quando um Set é melhor que uma trie?
> Quando só se pergunta "esta palavra existe?": o custo é parecido e o Set gasta muito menos memória. A trie só compensa pra perguntas de prefixo.

> [!question]+ Uma trie guarda só a palavra "casa". O que `contem("cas")` devolve?
> - a) `true`, porque o caminho c-a-s existe
> - b) `false`, porque o nó do "s" não tem a marca de fim de palavra
> - c) `undefined`
> - d) Dá erro, porque "cas" não foi inserido
>
> > [!check]- Resposta
> > **b)** O caminho existe, mas "cas" nunca foi guardado como palavra: só o último "a" de "casa" tem a marca. Quem responde a) esqueceu a marca. Já `temPrefixo("cas")` daria `true`.

## Conexões

**Antes:** [[Árvore Binária]], [[Map e Set no JavaScript]] · **Depois:** [[Union-Find (Disjoint Set)]] · **Relacionados:** [[Grafos]], [[Strings]], [[Set]], [[DFS (Busca em Profundidade)]] · **Projeto:** [[Estruturas de Dados do Zero]]
