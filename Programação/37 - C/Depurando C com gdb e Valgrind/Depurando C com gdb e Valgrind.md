---
tipo: nota
importancia: baixa
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[malloc e free]]"
  - "[[Debugging]]"
proximo: "[[PHP para Quem Sabe TypeScript]]"
relacionados:
  - "[[Ponteiros]]"
  - "[[Debugger no VS Code]]"
  - "[[Garbage Collector]]"
tags:
  - programacao/c
nivel: escrito
revisado:
---

# Depurando C com gdb e Valgrind

> [!abstract] Por que isso importa
> Em C, o erro raramente aparece onde nasceu: o programa cai com `Segmentation fault (core dumped)` sem dizer linha nenhuma, ou funciona hoje e corrompe dados amanhã. Duas ferramentas resolvem quase tudo: o **gdb**, que mostra onde o programa quebrou e deixa você parar e inspecionar, e o **Valgrind** (ou o AddressSanitizer), que flagra cada acesso inválido e cada vazamento. É o mesmo raciocínio do debugger do Node, num ambiente sem rede de proteção. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- achar a linha de um segfault com o `gdb` e inspecionar variáveis;
- encontrar vazamentos e acessos inválidos com o Valgrind;
- usar o AddressSanitizer como alternativa rápida.

## O detetive e o raio-X

O gancho:
- O **gdb** é o **detetive** que chega à cena do crime: ele diz exatamente onde o corpo caiu (a linha), quem estava por perto (as variáveis) e o caminho até ali (a pilha de chamadas). E pode até voltar a cena em câmera lenta, parando onde quiser.
- O **Valgrind** é o **raio-X** que examina o paciente enquanto ele vive: aponta cada osso quebrado (acesso inválido), mesmo que o paciente ainda não tenha reclamado, e no fim lista o que ficou esquecido (vazamentos).

## Compile pra depurar

```bash
gcc -Wall -Wextra -g -O0 programa.c -o programa
```

- `-g`: inclui no executável as informações que ligam o código de máquina às linhas do seu `.c`. Sem ela, o gdb só mostra endereços.
- `-O0`: sem otimizações. Com otimização, o compilador reordena e remove variáveis, e o passo a passo fica confuso.

## gdb: onde quebrou

```c
// bug.c
#include <stdio.h>
struct Jogador { char nick[17]; int nivel; };

int nivel_de(struct Jogador *j) { return j->nivel; }

int main(void) {
    struct Jogador *ana = NULL;      // esqueceram de alocar
    printf("%d\n", nivel_de(ana));
}
```

```text
$ gdb ./bug
(gdb) run
Program received signal SIGSEGV, Segmentation fault.
0x... in nivel_de (j=0x0) at bug.c:4
4	int nivel_de(struct Jogador *j) { return j->nivel; }
(gdb) bt                       ← a pilha de chamadas (backtrace)
#0  nivel_de (j=0x0) at bug.c:4
#1  main () at bug.c:8
(gdb) print j
$1 = (struct Jogador *) 0x0    ← o ponteiro é NULL: crime resolvido
```

Os comandos que você mais vai usar (é o mesmo vocabulário do debugger do VS Code, [[Debugger no VS Code]]):

| Comando | Faz |
|---|---|
| `run` (`r`) | roda o programa |
| `bt` | mostra a pilha de chamadas |
| `break arquivo.c:12` (`b`) | põe um breakpoint |
| `next` (`n`) | executa a próxima linha, sem entrar nas funções |
| `step` (`s`) | executa entrando na função |
| `continue` (`c`) | segue até o próximo breakpoint |
| `print x` (`p`) | mostra o valor de uma expressão (`p *j`, `p v[2]`) |
| `watch x` | para quando `x` mudar (ótimo pra "quem alterou isso?") |
| `quit` (`q`) | sai |

## Valgrind: vazamentos e acessos inválidos

```c
// vaza.c
#include <stdlib.h>
int main(void) {
    int *v = malloc(3 * sizeof(int));
    v[3] = 99;          // escreve 1 int além do fim
    return 0;           // e nunca dá free
}
```

```text
$ valgrind --leak-check=full ./vaza
Invalid write of size 4
   at main (vaza.c:4)
 Address 0x4a4b04c is 0 bytes after a block of size 12 alloc'd
   at malloc
   by main (vaza.c:3)

12 bytes in 1 blocks are definitely lost
   at malloc
   by main (vaza.c:3)
```

Ele mostra **as duas pontas**: onde o acesso errado aconteceu (linha 4) e onde aquele bloco foi alocado (linha 3), e no fim, cada vazamento com a linha do `malloc` correspondente. O programa roda umas 20 a 50 vezes mais devagar sob o Valgrind, então use com entradas pequenas.

**Alternativa rápida**: o **AddressSanitizer**, embutido no `gcc` e no `clang`:

```bash
gcc -g -fsanitize=address,undefined programa.c -o programa && ./programa
```

Ele instrumenta o código na compilação, roda só umas 2 vezes mais devagar, e para no primeiro acesso inválido com um relatório parecido com o do Valgrind. É o que muitos projetos usam nos testes do CI.

> [!warning] Erro comum
> Ver o programa "funcionando" e concluir que não há bug de memória. Escrever 4 bytes além do fim de um bloco pode não causar nada visível hoje e corromper outro dado depois, com outra entrada. Rode o Valgrind ou o AddressSanitizer **sempre** nos seus programas em C, mesmo os que parecem certos, e trate "0 errors" e "no leaks are possible" como parte de "pronto".

## Resumo

- O gdb é o detetive (onde quebrou, quem estava lá); o Valgrind é o raio-X (o que está quebrado e o que vazou).
- Compile com `-g -O0` pra depurar.
- No gdb: `run`, `bt`, `break`, `next`, `step`, `print`, `watch`.
- O Valgrind mostra o acesso inválido e onde o bloco foi alocado, e lista os vazamentos.
- AddressSanitizer (`-fsanitize=address`) é a alternativa rápida; rode sempre, mesmo quando "funciona".

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/c` (no WSL, com `sudo apt install gdb valgrind`), porque são programas de estudo sem lugar num projeto.

### Exercícios

1. Compile o `bug.c` da nota e reproduza a sessão do gdb até o `print j`.
2. Rode o `vaza.c` no Valgrind, leia o relatório e corrija os dois problemas. Rode de novo até aparecer `0 errors`.
3. Compile o `vaza.c` original com `-fsanitize=address` e compare a mensagem com a do Valgrind.
4. No programa do `Vetor` (de [[malloc e free]]), coloque um breakpoint no `realloc` e use `print v->capacidade` a cada parada.
5. Pra que serve o `watch` do gdb? Dê um exemplo de bug em que ele ajudaria.

> [!success]- Gabarito
> 1. `gdb ./bug`, `run`, `bt` e `print j`; o ponteiro aparece como `0x0`.
> 2. Trocar `v[3]` por `v[2]` (o último índice válido) e adicionar `free(v);` antes do `return`.
> 3. O AddressSanitizer para com `heap-buffer-overflow`, mostrando a linha da escrita e a do `malloc`; o relatório de vazamento aparece no fim (com o LeakSanitizer).
> 4. `break push` (ou a linha do `realloc`), `run`, e a cada parada `print v->capacidade` e `continue`: aparecem 0, 4, 8, 16.
> 5. Pra parar no exato momento em que uma variável muda. Exemplo: um campo de uma struct aparece com um valor absurdo, e você não sabe quem o alterou; `watch jogador.nivel` para na linha culpada (muitas vezes, um estouro de array vizinho).

## Me teste

> [!question]- Pra que serve a opção `-g` do `gcc`?
> Pra incluir informações de depuração que ligam o código de máquina às linhas e variáveis do código-fonte.

> [!question]- O que o comando `bt` mostra no gdb?
> A pilha de chamadas (backtrace) no ponto em que o programa parou, com cada função e linha.

> [!question]- O que o Valgrind detecta?
> Acessos inválidos à memória (fora dos limites, depois do `free`, leitura de memória não inicializada) e vazamentos.

> [!question]- Como o raciocínio do [[Debugging]] que você já usa no Node se aplica no gdb?
> É o mesmo método: reproduzir, parar perto do problema com breakpoints, inspecionar o estado e a pilha, e formular hipóteses; só mudam os comandos.

> [!question]+ O Valgrind diz `12 bytes in 1 blocks are definitely lost`. O que isso significa?
> - a) O programa escreveu 12 bytes fora do lugar
> - b) Um bloco de 12 bytes foi alocado e nunca liberado
> - c) O disco perdeu 12 bytes
> - d) O programa caiu com segfault
>
> > [!check]- Resposta
> > **b)** É um vazamento: um `malloc` sem `free` correspondente; o relatório mostra a linha onde o bloco foi alocado.

## Conexões

**Antes:** [[malloc e free]], [[Debugging]] · **Depois:** [[PHP para Quem Sabe TypeScript]] · **Relacionados:** [[Ponteiros]], [[Debugger no VS Code]], [[Garbage Collector]]
