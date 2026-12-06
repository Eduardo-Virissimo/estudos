---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Compilação e Interpretação]]"
  - "[[Árvore Binária]]"
  - "[[Recursão]]"
proximo: "[[C para Quem Sabe TypeScript]]"
relacionados:
  - "[[Linter]]"
  - "[[Formatter]]"
  - "[[Regex]]"
tags:
  - programacao/compiladores
nivel: escrito
revisado:
---

# Lexer, Parser e AST

> [!abstract] Por que isso importa
> Antes de qualquer compilador, interpretador, linter ou formatter fazer algo com o seu código, ele precisa entender a **estrutura** do texto: o que é nome, o que é número, o que está dentro do quê. Esse caminho (texto → tokens → árvore) é o mesmo no V8, no `tsc`, no ESLint, no Prettier e no realce de sintaxe do VS Code. Conhecê-lo explica mensagens como `Unexpected token`, por que regex não serve pra "entender" código, e abre a porta pra escrever as suas próprias regras de lint. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar as etapas: lexer (tokens), parser (árvore) e o que vem depois;
- ler uma AST simples e relacioná-la ao código;
- explicar como ferramentas como ESLint e Prettier usam a AST.

## Lendo uma frase na escola

O gancho: na aula de português, você faz a **análise** de uma frase em duas etapas. Primeiro, separa as **palavras** e diz a classe de cada uma: "O" (artigo), "jogador" (substantivo), "curtiu" (verbo). Depois, monta a **estrutura**: quem é o sujeito, qual o predicado, o que é objeto. Só então dá pra entender o sentido. Um compilador faz exatamente isso com código: o **lexer** separa as palavras, o **parser** monta a estrutura em árvore.

## Etapa 1: o lexer (análise léxica)

O lexer lê o texto caractere a caractere e agrupa em **tokens**: as "palavras" da linguagem, cada uma com o seu tipo. Espaços e comentários normalmente são descartados.

```text
código:   const total = preco * 2;

tokens:   [palavra-chave const] [identificador total] [operador =]
          [identificador preco] [operador *] [número 2] [pontuação ;]
```

Erros do lexer são de "palavra que não existe": um caractere inválido ou uma string sem fechar.

## Etapa 2: o parser (análise sintática)

O parser recebe os tokens e confere se eles seguem a **gramática** da linguagem, montando uma **árvore de sintaxe abstrata** (AST): cada nó é uma construção (declaração, expressão, chamada), e os filhos são as partes dela ([[Árvore Binária]]).

```text
VariableDeclaration (const)
└── VariableDeclarator
    ├── id: Identifier "total"
    └── init: BinaryExpression "*"
        ├── left: Identifier "preco"
        └── right: NumericLiteral 2
```

"Abstrata" porque some o que é só pontuação: o `;`, os parênteses (a precedência já está na forma da árvore). Em `2 + 3 * 4`, a multiplicação fica **mais funda** que a soma, então é calculada antes.

Um `Unexpected token` é o parser dizendo: "esse token não cabe na gramática aqui". O parser costuma ser **recursivo**: uma expressão pode conter expressões, que podem conter expressões ([[Recursão]]).

Por isso **regex não serve** pra entender código: expressões regulares não lidam com estruturas aninhadas arbitrárias (parênteses dentro de parênteses, funções dentro de funções) ([[Regex]]). Pra mexer em código com segurança, use a AST.

## Etapa 3: o que vem depois

Com a AST pronta, cada ferramenta faz o seu trabalho:

| Ferramenta | O que faz com a AST |
|---|---|
| compilador / V8 | analisa (escopos, tipos) e gera bytecode ou código de máquina ([[Compilação e Interpretação]]) |
| `tsc` | confere os tipos e gera JavaScript sem eles |
| ESLint | percorre os nós procurando padrões proibidos ([[Linter]]) |
| Prettier | joga fora a formatação original e **reimprime** a AST no estilo padrão ([[Formatter]]) |
| Babel, codemods | transformam a árvore (sintaxe nova → antiga, renomeações em massa) |
| VS Code | realce de sintaxe, "ir pra definição", renomear símbolo |

Uma regra de ESLint é só uma função que **visita** nós de um tipo:

```js
// regra: proibir console.log
export default {
  create(context) {
    return {
      CallExpression(no) {
        if (no.callee.object?.name === "console" && no.callee.property?.name === "log") {
          context.report({ node: no, message: "Use o logger, não console.log" });
        }
      },
    };
  },
};
```

Pra ver a AST de qualquer código, cole-o no site **astexplorer.net**: clicar num nó destaca o trecho do código, e vice-versa.

> [!warning] Erro comum
> Fazer "refatoração em massa" com localizar e substituir, ou com regex, num projeto grande: trocar `getUser` por `buscarUsuario` e acabar alterando também `getUserAvatar`, um texto de log e um comentário. Ferramentas que entendem a AST (o "Renomear símbolo" do VS Code, o F2, ou um codemod) mudam só o que é aquele identificador, de verdade.

## Resumo

- É a análise da frase na escola: separar as palavras (lexer) e montar a estrutura (parser).
- O lexer gera tokens com tipo; o parser confere a gramática e monta a AST.
- A AST guarda a estrutura (precedência pela profundidade) e descarta a pontuação.
- Compiladores, `tsc`, ESLint, Prettier, Babel e o editor trabalham todos sobre a AST.
- Regex não entende estruturas aninhadas; pra mexer em código, use ferramentas de AST.

## Pratique

**Onde fazer:** no papel e no site astexplorer.net; não sobra código.

### Exercícios

1. Liste os tokens (com tipo) de `if (nivel >= 10) subir();`.
2. Desenhe a AST de `a + b * c` e de `(a + b) * c`. O que muda?
3. No astexplorer.net (parser `@typescript-eslint/parser`), cole `const nick = jogador.nick ?? "anônimo";` e encontre o tipo do nó da expressão `??`.
4. Por que o Prettier consegue formatar qualquer código igual, não importa como ele foi escrito?
5. Que tipo de nó uma regra de lint "proibir `==`" precisaria visitar?

> [!success]- Gabarito
> 1. `if` (palavra-chave), `(` (pontuação), `nivel` (identificador), `>=` (operador), `10` (número), `)` (pontuação), `subir` (identificador), `(` e `)` (pontuação), `;` (pontuação).
> 2. Em `a + b * c`, a raiz é o `+`, com `a` à esquerda e o nó `*` (com `b` e `c`) à direita. Em `(a + b) * c`, a raiz é o `*`, com o nó `+` (com `a` e `b`) à esquerda e `c` à direita. A precedência muda a forma da árvore; os parênteses somem.
> 3. `LogicalExpression`, com `operator: "??"`.
> 4. Porque ele descarta a formatação original e imprime a AST de novo seguindo as próprias regras; só a estrutura importa.
> 5. `BinaryExpression`, conferindo se o `operator` é `==` (ou `!=`).

## Me teste

> [!question]- O que o lexer faz?
> Lê o texto e o divide em tokens, as unidades da linguagem (palavras-chave, identificadores, números, operadores), cada uma com o seu tipo.

> [!question]- O que é uma AST?
> Uma árvore que representa a estrutura do código: cada nó é uma construção da linguagem, e os filhos são as suas partes, sem a pontuação.

> [!question]- Por que regex não é uma boa ferramenta pra analisar código?
> Porque não lida bem com estruturas aninhadas arbitrárias; código é uma árvore, e precisa de um parser.

> [!question]- Como a AST se relaciona com a [[Árvore Binária]] que você estudou em estruturas de dados?
> É uma árvore de verdade: as ferramentas a percorrem com os mesmos algoritmos (normalmente em profundidade, de forma recursiva), visitando cada nó.

> [!question]+ Em que etapa nasce o erro `SyntaxError: Unexpected token`?
> - a) No lexer ou no parser, ao encontrar algo que não cabe na gramática
> - b) Na execução do código de máquina
> - c) No garbage collector
> - d) No sistema operacional
>
> > [!check]- Resposta
> > **a)** É um erro de análise: o código não chega a rodar, porque nem foi possível montar a árvore.

## Conexões

**Antes:** [[Compilação e Interpretação]], [[Árvore Binária]], [[Recursão]] · **Depois:** [[C para Quem Sabe TypeScript]] · **Relacionados:** [[Linter]], [[Formatter]], [[Regex]]
