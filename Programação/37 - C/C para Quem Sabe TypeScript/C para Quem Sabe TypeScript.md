---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Lexer, Parser e AST]]"
  - "[[Compilação e Interpretação]]"
proximo: "[[Ponteiros]]"
relacionados:
  - "[[Stack e Heap (Memória)]]"
  - "[[Binário e Hexadecimal]]"
  - "[[PHP para Quem Sabe TypeScript]]"
tags:
  - programacao/c
nivel: escrito
revisado:
---

# C para Quem Sabe TypeScript

> [!abstract] Por que isso importa
> C é a linguagem por baixo de quase tudo: o kernel do Linux, o Node (em C++), o Postgres, o Redis, o Git, o interpretador do Python e do PHP. Você provavelmente não vai trabalhar com C, mas escrever um pouco dele mostra, na prática, tudo que o JavaScript faz por você: tipos com tamanho fixo, memória que você mesmo gerencia, compilação e linkagem. Esta nota traduz o que você já sabe de TypeScript pro C. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- compilar e rodar um programa em C com `gcc`;
- traduzir variáveis, funções, laços, arrays e structs do TypeScript pro C;
- explicar o que é linkagem e pra que servem os arquivos `.h`.

## Dirigir carro manual

O gancho: o TypeScript é um **carro automático**: você acelera e ele troca as marchas, liga o farol sozinho e avisa se a porta está aberta. O C é um **carro manual antigo**: embreagem, marcha, afogador. Mais controle e mais rápido nas mãos certas, mas se esquecer de trocar a marcha, o motor morre (ou, em C, o programa quebra de um jeito que o carro automático nunca deixaria).

## Olá, compilador

```c
// ola.c
#include <stdio.h>          // como um import: traz a declaração do printf

int main(void) {            // o programa começa aqui; o int é o código de saída
    printf("Olá, %s! Nível %d\n", "Ana_Suporte", 18);
    return 0;               // 0 = deu certo (o mesmo do process.exit(0))
}
```

```bash
gcc -Wall -Wextra -g ola.c -o ola    # compila: -Wall e -Wextra = mais avisos; -g = info pra depurar
./ola                                # roda o executável gerado
```

Não há `node ola.c`: o C é compilado antes, pra código de máquina ([[Compilação e Interpretação]]). O `gcc` gera um executável que roda sozinho.

## Traduzindo o que você já sabe

| TypeScript | C | Observação |
|---|---|---|
| `let nivel: number = 18;` | `int nivel = 18;` | tipos com tamanho fixo |
| `const PI = 3.14;` | `const double PI = 3.14;` | |
| `let ativo = true;` | `bool ativo = true;` | precisa de `#include <stdbool.h>` |
| `"texto"` | `char texto[] = "texto";` | string é um array de `char` terminado em `\0` ([[Ponteiros]]) |
| `function dobro(n: number): number` | `int dobro(int n)` | o tipo vem antes do nome |
| `for (let i = 0; i < 10; i++)` | `for (int i = 0; i < 10; i++)` | igual |
| `if`, `while`, `switch` | iguais | |
| `console.log` | `printf("%d\n", x)` | formato: `%d` int, `%f` double, `%s` string, `%c` char |
| `[1, 2, 3]` | `int v[3] = {1, 2, 3};` | tamanho fixo, sem `.length`, sem `push` |
| `type Jogador = {...}` | `struct Jogador {...};` | |
| `null` | `NULL` | |
| exceções, `try/catch` | não existem | erros por valor de retorno |

## Tipos com tamanho

Em C, cada tipo ocupa um número fixo de bytes ([[Binário e Hexadecimal]]), e o `sizeof` diz quantos:

```c
printf("%zu %zu %zu %zu\n", sizeof(char), sizeof(int), sizeof(double), sizeof(long));
// 1 4 8 8  (na maioria dos sistemas de 64 bits)
```

Não há `number` que serve pra tudo: `int` (inteiro, normalmente 32 bits), `long`, `double` (ponto flutuante de 64 bits, o mesmo do `number` do JS), `char` (um byte). E os inteiros **estouram** de verdade: `int x = 2147483647; x + 1` é comportamento indefinido.

## Structs

```c
#include <string.h>

struct Jogador {
    int id;
    char nick[17];        // 16 caracteres + o \0 do final
    int nivel;
};

void subir_nivel(struct Jogador *j) {   // recebe o ENDEREÇO (veja Ponteiros)
    j->nivel += 1;                       // -> acessa campo através de um ponteiro
}

int main(void) {
    struct Jogador ana = { .id = 7, .nivel = 18 };
    strcpy(ana.nick, "Ana_Suporte");
    subir_nivel(&ana);
    printf("%s está no nível %d\n", ana.nick, ana.nivel);   // 19
    return 0;
}
```

Por padrão, o C passa **cópias** pras funções, inclusive de structs inteiras. Pra função alterar o original, você passa o endereço (`&ana`). É a mesma diferença entre valor e referência que no JS acontece escondida ([[Stack e Heap (Memória)]]).

## Arquivos .h e linkagem

Em projetos maiores, o código se divide em vários `.c`. Cada um é **compilado separado** em um arquivo objeto (`.o`), e o **linker** junta todos num executável. Pra um arquivo usar a função de outro, ele precisa da **declaração** (a assinatura), que fica num `.h` (*header*):

```c
// jogador.h        → a "interface": o que existe
int afinidade(int nivel_a, int nivel_b);

// jogador.c        → a implementação
#include "jogador.h"
int afinidade(int a, int b) { return 100 - (a > b ? a - b : b - a); }

// main.c           → o uso
#include "jogador.h"
```

```bash
gcc -Wall -c jogador.c          # gera jogador.o
gcc -Wall -c main.c             # gera main.o
gcc jogador.o main.o -o duos    # o linker junta os dois
```

O erro `undefined reference to 'afinidade'` é do **linker**: a declaração existia, mas a implementação não foi incluída na hora de juntar.

> [!warning] Erro comum
> Compilar sem `-Wall -Wextra` e ignorar os avisos. O C aceita muita coisa que é quase certamente um erro (variável não inicializada, `printf` com formato errado, comparação entre tipos diferentes) e só **avisa**; sem os avisos ligados, nem isso. Trate todo aviso como erro (dá pra exigir com `-Werror`).

## Resumo

- C é o carro manual: mais controle, e nenhuma proteção automática.
- Compila com `gcc -Wall -Wextra -g arquivo.c -o programa`; o executável roda sozinho.
- Tipos têm tamanho fixo (`sizeof`); inteiros estouram; strings são arrays de `char` terminados em `\0`.
- Structs agrupam dados; funções recebem cópias, a não ser que você passe o endereço.
- Cada `.c` é compilado separado; o `.h` declara, o linker junta (`undefined reference` é dele).

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/c` (no WSL, com `sudo apt install build-essential`), porque são programas de estudo sem lugar num projeto.

### Exercícios

1. Compile e rode o `ola.c` da nota. Troque o `%d` por `%s` no `printf` e compile com `-Wall`. O que o compilador diz?
2. Escreva uma função `int somar(int v[], int tamanho)` que soma um array, e use-a no `main` com `{3, 5, 8}`. Por que é preciso passar o tamanho?
3. Rode o programa de `sizeof` da nota na sua máquina e anote os tamanhos.
4. Crie a `struct Jogador` e uma função `void subir_nivel(struct Jogador j)` (sem ponteiro). Chame e imprima o nível depois. O que acontece, e por quê?
5. Divida o exercício 2 em `soma.h`, `soma.c` e `main.c`, compile separado e junte com o linker. Depois, tente juntar sem o `soma.o`: qual erro aparece?

> [!success]- Gabarito
> 1. Um aviso de formato, como `format '%s' expects argument of type 'char *', but argument has type 'int'`. Sem `-Wall`, o programa compilaria e quebraria (ou imprimiria lixo) ao rodar.
> 2. `int somar(int v[], int tamanho) { int s = 0; for (int i = 0; i < tamanho; i++) s += v[i]; return s; }`. Em C, o array não carrega o próprio tamanho; dentro da função, ele é só o endereço do primeiro elemento.
> 3. Normalmente `char` 1, `int` 4, `double` 8, `long` 8 (no Linux de 64 bits).
> 4. O nível não muda: a função recebeu uma cópia da struct e alterou a cópia. Pra alterar o original, receba `struct Jogador *j` e chame com `&ana`.
> 5. `gcc -c soma.c`, `gcc -c main.c`, `gcc soma.o main.o -o soma`. Sem o `soma.o`, o linker dá `undefined reference to 'somar'`.

## Me teste

> [!question]- Como se compila e roda um programa em C?
> Compilando com `gcc` (por exemplo, `gcc -Wall arquivo.c -o programa`) e executando o binário gerado (`./programa`).

> [!question]- Por que, em C, uma função que recebe uma struct não altera o original?
> Porque o C passa argumentos por valor: a função recebe uma cópia; pra alterar o original, é preciso passar o endereço (um ponteiro).

> [!question]- Pra que serve um arquivo `.h`?
> Pra declarar funções, tipos e constantes que outros arquivos vão usar, sem a implementação; é a interface do módulo.

> [!question]- Relacionando com [[Compilação e Interpretação]]: por que o executável gerado pelo `gcc` roda sem nada instalado, e um script Node não?
> Porque o `gcc` gera código de máquina pra aquela arquitetura e sistema; o script Node precisa do V8 pra ser traduzido e executado.

> [!question]+ O que significa o erro `undefined reference to 'afinidade'`?
> - a) Erro de sintaxe no `afinidade`
> - b) O linker não encontrou a implementação da função ao juntar os arquivos objeto
> - c) A variável `afinidade` não foi inicializada
> - d) Falta memória
>
> > [!check]- Resposta
> > **b)** A declaração (no `.h`) bastou pra compilar, mas na hora de juntar, o arquivo com a implementação não foi incluído.

## Conexões

**Antes:** [[Lexer, Parser e AST]], [[Compilação e Interpretação]] · **Depois:** [[Ponteiros]] · **Relacionados:** [[Stack e Heap (Memória)]], [[Binário e Hexadecimal]], [[PHP para Quem Sabe TypeScript]]
