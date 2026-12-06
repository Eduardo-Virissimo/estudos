---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Ponteiros]]"
  - "[[Garbage Collector]]"
proximo: "[[Depurando C com gdb e Valgrind]]"
relacionados:
  - "[[Stack e Heap (Memória)]]"
  - "[[Listas Ligadas]]"
  - "[[Gestão de Secrets]]"
tags:
  - programacao/c
nivel: escrito
revisado:
---

# malloc e free

> [!abstract] Por que isso importa
> No JavaScript, você cria objetos e o garbage collector limpa. Em C, não há coletor: cada pedaço de memória do heap é pedido com `malloc` e **devolvido à mão** com `free`. Esquecer de devolver é vazamento; devolver duas vezes ou usar depois de devolver são bugs que corrompem o programa e viram falhas de segurança graves. Fazer isso na mão uma vez é o melhor jeito de entender o que o GC faz por você o tempo todo, e por que linguagens como Rust nasceram. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- alocar e liberar memória com `malloc`, `calloc`, `realloc` e `free`;
- montar um array que cresce, como o `push` do JavaScript;
- reconhecer vazamento, uso depois do `free` e liberação dupla.

## O armário alugado

O gancho: o heap é um **depósito de armários pra alugar**. O `malloc` é ir ao balcão e dizer "quero um armário de 40 bytes": você recebe **a chave** (um ponteiro). Enquanto estiver com ele, é seu. O `free` é **devolver a chave**. Se você nunca devolve, o depósito vai ficando sem armários (vazamento). Se devolve e continua usando a chave de cópia que guardou, abre um armário que agora é de **outra pessoa** (uso depois do `free`). E devolver a mesma chave duas vezes confunde o balcão inteiro (liberação dupla).

## Pedindo e devolvendo

```c
#include <stdlib.h>

int *notas = malloc(5 * sizeof(int));   // 5 ints no heap; o conteúdo começa com LIXO
if (notas == NULL) {                    // malloc pode falhar (sem memória)
    fprintf(stderr, "sem memória\n");
    return 1;
}
for (int i = 0; i < 5; i++) notas[i] = i * 10;
free(notas);                            // devolve
notas = NULL;                           // boa prática: a chave velha não abre mais nada
```

- `malloc(n)`: n bytes, com lixo dentro.
- `calloc(qtd, tamanho)`: zerado, já multiplica qtd × tamanho.
- `realloc(p, novo_tamanho)`: aumenta ou diminui um bloco; pode mudar de lugar, copiando o conteúdo.
- `free(p)`: devolve. `free(NULL)` não faz nada (é seguro).

Por que usar o heap, se a stack é mais simples ([[Stack e Heap (Memória)]])? Porque o que está na stack **some quando a função termina**, e o tamanho precisa ser conhecido de antemão. No heap, o bloco vive até você liberar e pode ter o tamanho decidido na hora.

```c
int *criar_errado(void) {
    int v[3] = {1, 2, 3};
    return v;            // ERRADO: v morre quando a função termina; o ponteiro aponta pra lixo
}

int *criar_certo(void) {
    int *v = malloc(3 * sizeof(int));
    v[0] = 1; v[1] = 2; v[2] = 3;
    return v;            // certo: vive no heap; quem chamou fica responsável pelo free
}
```

## Um array que cresce (o push do C)

```c
typedef struct {
    int *dados;
    size_t tamanho;      // quantos itens tem
    size_t capacidade;   // quantos cabem
} Vetor;

void push(Vetor *v, int valor) {
    if (v->tamanho == v->capacidade) {
        size_t nova = v->capacidade ? v->capacidade * 2 : 4;   // dobra a capacidade
        int *novo = realloc(v->dados, nova * sizeof(int));
        if (!novo) { /* tratar falta de memória */ return; }
        v->dados = novo;
        v->capacidade = nova;
    }
    v->dados[v->tamanho++] = valor;
}

void liberar(Vetor *v) { free(v->dados); v->dados = NULL; v->tamanho = v->capacidade = 0; }
```

É assim que o array do JavaScript funciona por dentro: uma capacidade que **dobra** quando enche, o que deixa o `push` rápido em média ([[Arrays]]).

## Os três pecados

| Pecado | O que é | Consequência |
|---|---|---|
| **vazamento** | alocar e nunca liberar | a memória do processo só cresce |
| **uso depois do free** | usar o ponteiro depois de liberar | lê ou corrompe dados que agora são de outra alocação |
| **liberação dupla** | `free` duas vezes no mesmo ponteiro | corrompe a estrutura interna do alocador |

Os dois últimos não são só bugs: são das falhas de segurança mais exploradas em software escrito em C e C++ (navegadores, sistemas operacionais). Por isso, muitas empresas migram partes críticas pra linguagens que garantem segurança de memória, como o Rust, em que o compilador recusa esses três pecados.

Uma regra que ajuda: **cada `malloc` tem um dono**, que é responsável pelo `free`. Documente quem é o dono quando uma função devolve memória alocada.

> [!warning] Erro comum
> Guardar dados sensíveis (uma senha, uma chave) num bloco e só dar `free`. O `free` devolve o armário, mas **não limpa** o que estava dentro: os bytes continuam lá até alguém reutilizar o espaço, e podem vazar num dump de memória. Pra segredos, sobrescreva antes de liberar (com uma função que o compilador não remova, como `explicit_bzero`) ([[Gestão de Secrets]]).

## Resumo

- O heap é o depósito de armários: `malloc` pega a chave, `free` devolve.
- `malloc` vem com lixo, `calloc` vem zerado, `realloc` muda o tamanho; sempre confira se veio `NULL`.
- Memória da stack morre com a função; o heap vive até o `free`.
- Um array que dobra de capacidade com `realloc` é o `push` por dentro.
- Os três pecados: vazamento, uso depois do `free` e liberação dupla; cada `malloc` tem um dono.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/c`, porque são programas de estudo sem lugar num projeto.

### Exercícios

1. Aloque um array de `n` inteiros (com `n` lido do usuário), preencha com os quadrados de 0 a n−1, imprima e libere.
2. Implemente o `Vetor` da nota, faça 20 `push` e imprima a capacidade a cada mudança. Que sequência aparece?
3. Encontre o problema: `char *nick = malloc(4); strcpy(nick, "Ana_Suporte");`.
4. Encontre o problema: `free(p); printf("%d\n", *p);`.
5. Por que a função `criar_errado` da nota é um bug, mesmo que às vezes "funcione"?

> [!success]- Gabarito
> 1. `int *v = malloc(n * sizeof(int)); if (!v) return 1; for (int i = 0; i < n; i++) v[i] = i * i; /* imprime */ free(v);`.
> 2. 4, 8, 16, 32: a capacidade dobra cada vez que enche.
> 3. Estouro de buffer: o bloco tem 4 bytes e a string precisa de 12 (11 letras + o `\0`); o `strcpy` escreve além do fim.
> 4. Uso depois do `free`: o bloco já foi devolvido, e a leitura acessa memória que pode ter sido reaproveitada.
> 5. Porque `v` vive na stack da função e deixa de existir quando ela retorna; o ponteiro devolvido aponta pra uma região que será sobrescrita pela próxima chamada de função. "Funcionar" às vezes é sorte de os bytes ainda não terem sido sobrescritos.

## Me teste

> [!question]- Qual a diferença entre `malloc` e `calloc`?
> O `malloc` devolve um bloco com conteúdo indefinido (lixo); o `calloc` devolve o bloco zerado e recebe a quantidade e o tamanho de cada item.

> [!question]- O que é um uso depois do `free`?
> Acessar memória através de um ponteiro depois que ela foi liberada; o espaço pode já pertencer a outra alocação.

> [!question]- Por que uma função não pode retornar o endereço de um array local?
> Porque o array local vive na stack e é descartado quando a função termina; o endereço passa a apontar pra memória inválida.

> [!question]- Comparando com o [[Garbage Collector]], que pecado de memória o GC elimina e qual ele não elimina?
> O GC elimina o uso depois do `free` e a liberação dupla (você nunca libera à mão); mas não elimina vazamentos por referências esquecidas.

> [!question]+ Qual destas práticas ajuda a evitar o uso de um ponteiro depois do `free`?
> - a) Chamar `free` duas vezes pra garantir
> - b) Atribuir `NULL` ao ponteiro logo depois do `free`
> - c) Usar `malloc` em vez de `calloc`
> - d) Aumentar a memória da máquina
>
> > [!check]- Resposta
> > **b)** Um uso posterior vira um acesso a `NULL`, que falha na hora e de forma previsível, em vez de corromper dados em silêncio. Liberar duas vezes (a) é outro pecado.

## Conexões

**Antes:** [[Ponteiros]], [[Garbage Collector]] · **Depois:** [[Depurando C com gdb e Valgrind]] · **Relacionados:** [[Stack e Heap (Memória)]], [[Listas Ligadas]], [[Gestão de Secrets]]
