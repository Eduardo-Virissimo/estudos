---
tipo: nota
importancia: baixa
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[C para Quem Sabe TypeScript]]"
  - "[[Stack e Heap (Memória)]]"
proximo: "[[malloc e free]]"
relacionados:
  - "[[Arrays]]"
  - "[[Memória Virtual e Paginação]]"
  - "[[Unicode e UTF-8]]"
tags:
  - programacao/c
nivel: escrito
revisado:
---

# Ponteiros

> [!abstract] Por que isso importa
> Ponteiro é um endereço de memória guardado numa variável. Em JavaScript, toda variável que guarda um objeto é, por baixo, um ponteiro, mas a linguagem esconde isso. Em C, ele fica à mostra, e é o que permite alterar variáveis de outra função, percorrer arrays e criar estruturas como listas ligadas. É também a origem dos bugs mais famosos da computação: o *segmentation fault* e boa parte das falhas de segurança em software escrito em C. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- declarar, ler e escrever através de ponteiros (`&` e `*`);
- explicar a relação entre arrays, ponteiros e aritmética de ponteiros;
- explicar as strings terminadas em `\0` e os erros clássicos com elas.

## O endereço no papelzinho

O gancho: uma variável é uma **casa** com algo dentro. Um ponteiro é um **papelzinho com o endereço** dessa casa. Com o papel, você pode ir até a casa e ver ou trocar o que tem lá. Você pode copiar o papel e dar pra outra pessoa: as duas vão à **mesma** casa. E se o endereço no papel estiver errado (ou a casa tiver sido demolida), você bate numa porta que não devia.

## & e *

- `&x` = "o endereço de `x`" (escrever o endereço no papel).
- `*p` = "o que tem no endereço guardado em `p`" (ir até a casa).
- `int *p` = "p é um ponteiro pra int".

```c
int nivel = 18;
int *p = &nivel;               // p guarda o endereço de nivel

printf("%d\n", nivel);         // 18
printf("%p\n", (void*)p);      // 0x7ffd5e8a3b4c  (um endereço, em hexa)
printf("%d\n", *p);            // 18  (o que tem lá)

*p = 25;                       // escreve através do ponteiro
printf("%d\n", nivel);         // 25  ← nivel mudou
```

O uso mais comum: deixar uma função alterar uma variável de quem chamou (o C sempre passa cópias, [[C para Quem Sabe TypeScript]]):

```c
void trocar(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int x = 1, y = 2;
trocar(&x, &y);      // x = 2, y = 1
```

## Arrays e aritmética de ponteiros

Um array em C é um bloco contínuo de memória ([[Arrays]]), e o nome do array, na maioria das situações, vira um **ponteiro pro primeiro elemento**. Somar 1 num ponteiro avança **um elemento** (não um byte): o C multiplica pelo tamanho do tipo.

```c
int v[4] = {10, 20, 30, 40};
int *p = v;              // o mesmo que &v[0]

printf("%d\n", *p);        // 10
printf("%d\n", *(p + 2));  // 30  ← v[2] é exatamente *(v + 2)
```

```text
endereço:  1000  1004  1008  1012     (cada int tem 4 bytes)
valor:      10    20    30    40
            ↑ p   ↑ p+1 ↑ p+2 ↑ p+3
```

E aqui mora o perigo: o C **não confere limites**. `v[10]` compila e lê (ou escreve) o que estiver 40 bytes à frente, seja lá o que for. Escrever além do fim de um array é o **estouro de buffer**, a falha que permitiu muitos ataques históricos.

## Strings: arrays terminados em \0

Em C, uma string é um array de `char` com um byte **zero** (`'\0'`) marcando o fim. Não existe `.length`: as funções percorrem até achar o zero.

```c
char nick[] = "Ana";      // 4 bytes: 'A' 'n' 'a' '\0'
strlen(nick);             // 3  (percorre até o \0)
sizeof(nick);             // 4  (o tamanho do array, incluindo o \0)
```

Os erros clássicos:
- **esquecer o espaço do `\0`**: `char nick[3] = "Ana";` não tem onde pôr o terminador, e o `printf` continua lendo lixo da memória até achar um zero qualquer;
- **copiar sem limite**: `strcpy(destino, origem)` com uma origem maior que o destino escreve além do fim. Prefira `snprintf(destino, sizeof destino, "%s", origem)`, que respeita o tamanho.

E, como visto em [[Unicode e UTF-8]], o `strlen` conta **bytes**: `strlen("ação")` é 6.

## O ponteiro nulo e o segmentation fault

`NULL` é um ponteiro que não aponta pra lugar nenhum (o endereço 0). Ler ou escrever através dele, ou através de um endereço que não pertence ao seu processo, faz o sistema operacional matar o programa: o **segmentation fault** ([[Memória Virtual e Paginação]]). É o "Cannot read properties of null" do C, só que sem mensagem amigável e sem `try/catch`.

> [!warning] Erro comum
> Usar um ponteiro não inicializado: `int *p; *p = 5;`. O `p` contém lixo (um endereço qualquer), e a escrita vai parar num lugar aleatório: às vezes dá segfault, às vezes corrompe outra variável em silêncio e o bug aparece muito depois, longe da causa. Inicialize sempre (`int *p = NULL;`), confira antes de usar, e compile com `-Wall`, que avisa nesses casos ([[Depurando C com gdb e Valgrind]]).

## Resumo

- Ponteiro é o papelzinho com o endereço: `&x` pega o endereço, `*p` vai até ele.
- Passar endereços deixa funções alterarem variáveis de quem chamou.
- O nome do array é um ponteiro pro primeiro elemento; `v[i]` é `*(v + i)`; somar avança elementos.
- O C não confere limites: escrever além do array é estouro de buffer.
- Strings terminam em `\0`; reserve espaço pra ele e copie com limite; `NULL` e lixo dão segfault.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/c`, porque são programas de estudo sem lugar num projeto.

### Exercícios

1. Escreva `void dobrar(int *n)` que dobra o valor recebido. Chame no `main` e imprima antes e depois.
2. Percorra o array `{10, 20, 30, 40}` usando só um ponteiro e `p++`, sem `[]`.
3. Escreva sua versão de `strlen`, `int meu_strlen(const char *s)`, usando o `\0`.
4. Escreva `char nick[3] = "Ana";` e imprima com `printf("%s")`. Compile com `-Wall`. O que acontece?
5. Por que `*(v + 2)` e `v[2]` são a mesma coisa?

> [!success]- Gabarito
> 1. `void dobrar(int *n) { *n = *n * 2; }`, chamado com `dobrar(&x)`.
> 2. `int *p = v; for (int i = 0; i < 4; i++, p++) printf("%d\n", *p);` (ou `int *fim = v + 4; for (int *p = v; p < fim; p++) ...`).
> 3. `int meu_strlen(const char *s) { int n = 0; while (s[n] != '\0') n++; return n; }`.
> 4. O compilador pode avisar que o inicializador é longo demais; ao imprimir, o `printf` não acha o `\0` e continua lendo bytes da memória vizinha, mostrando lixo depois de "Ana" (ou nada estranho, por sorte: é comportamento indefinido).
> 5. Porque o nome do array vira o endereço do primeiro elemento, e somar 2 avança dois elementos; `v[2]` é, por definição, uma forma curta de escrever `*(v + 2)`.

## Me teste

> [!question]- O que fazem os operadores `&` e `*` com ponteiros?
> `&x` dá o endereço de `x`; `*p` acessa o valor guardado no endereço que está em `p`.

> [!question]- Por que somar 1 a um `int *` avança 4 bytes (normalmente)?
> Porque a aritmética de ponteiros avança em elementos do tipo apontado; somar 1 pula um `int` inteiro.

> [!question]- Como o C sabe onde termina uma string?
> Pelo byte zero (`'\0'`) no final; as funções de string percorrem os caracteres até encontrá-lo.

> [!question]- Como os ponteiros do C se relacionam com as referências vistas em [[Stack e Heap (Memória)]]?
> As referências do JavaScript são ponteiros escondidos: a variável guarda o endereço do objeto no heap, e a linguagem faz o `*` por você.

> [!question]+ O que acontece ao executar `int *p = NULL; *p = 5;`?
> - a) O valor 5 é guardado no endereço 0 normalmente
> - b) O programa é encerrado com segmentation fault
> - c) O compilador transforma em `p = 5`
> - d) Uma exceção é lançada e pode ser capturada com `try/catch`
>
> > [!check]- Resposta
> > **b)** O endereço 0 não pertence ao processo; o sistema operacional encerra o programa. C não tem exceções (d).

## Conexões

**Antes:** [[C para Quem Sabe TypeScript]], [[Stack e Heap (Memória)]] · **Depois:** [[malloc e free]] · **Relacionados:** [[Arrays]], [[Memória Virtual e Paginação]], [[Unicode e UTF-8]]
