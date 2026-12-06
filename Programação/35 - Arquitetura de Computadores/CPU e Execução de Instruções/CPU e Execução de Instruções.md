---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Ponto Flutuante]]"
  - "[[Binário e Hexadecimal]]"
proximo: "[[Hierarquia de Memória]]"
relacionados:
  - "[[Sistemas Operacionais]]"
  - "[[Concorrência e Paralelismo]]"
  - "[[Compilação e Interpretação]]"
tags:
  - programacao/computacao
nivel: escrito
revisado:
---

# CPU e Execução de Instruções

> [!abstract] Por que isso importa
> Todo código que você escreve, por mais alto nível que seja, termina como uma sequência de instruções minúsculas que a CPU executa bilhões de vezes por segundo: "carregue este número", "some", "compare", "pule pra lá". Entender esse ciclo tira a mágica do computador, explica o que são "núcleos" e "GHz", por que um `if` imprevisível num laço pesado é mais lento e o que o compilador faz com o seu código. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- descrever as partes da CPU (registradores, ULA, unidade de controle) e o ciclo de instrução;
- explicar clock, núcleos e o que um pipeline acelera;
- explicar previsão de desvio e por que dados previsíveis rodam mais rápido.

## O cozinheiro e a receita

O gancho: a CPU é um **cozinheiro** seguindo uma receita, linha por linha. A **bancada** (os registradores) é minúscula, mas tudo ali está à mão. A **despensa** (a memória RAM) é grande, mas buscar algo lá demora. Cada linha da receita é simples: "pegue o ovo da despensa", "misture", "se a massa estiver mole, volte ao passo 3". O **metrônomo** da cozinha (o clock) dita o ritmo. E uma cozinha com vários cozinheiros (núcleos) faz várias receitas ao mesmo tempo.

## As partes

- **Registradores**: memória minúscula e ultrarrápida dentro da CPU (algumas dezenas, de 64 bits cada). Toda conta acontece entre registradores.
- **ULA** (unidade lógica e aritmética): faz as contas (soma, subtração, `AND`, `OR`, comparações).
- **Unidade de controle**: lê a instrução e coordena as outras partes.
- **Contador de programa** (PC): um registrador que guarda o endereço da **próxima** instrução.
- **Barramentos**: as "estradas" que ligam a CPU à memória e aos dispositivos.

## O ciclo de instrução

A CPU repete, sem parar, três passos:

```text
1. BUSCAR      lê da memória a instrução no endereço do contador de programa
2. DECODIFICAR entende qual operação é e com quais registradores
3. EXECUTAR    faz a operação (na ULA, ou lendo/gravando na memória) e avança o contador
```

Um `const total = a + b` vira algo assim, em assembly (a linguagem das instruções, legível por humanos):

```text
mov  rax, [a]      ; carrega a da memória pro registrador rax
add  rax, [b]      ; soma b
mov  [total], rax  ; grava o resultado na memória
```

Um `if` vira uma **comparação** e um **desvio** condicional (`cmp` e `jne`, "pule se não for igual"). Laços são desvios que voltam pra trás. É tudo o que existe: carregar, gravar, calcular, comparar e pular. O conjunto de instruções que uma CPU entende é a **arquitetura** dela: **x86-64** (a maioria dos PCs e servidores) e **ARM** (celulares, Macs com chips Apple, cada vez mais servidores). Um programa compilado pra uma não roda na outra ([[Compilação e Interpretação]]).

## Clock, núcleos e pipeline

**Clock**: o ritmo da CPU, em ciclos por segundo. 3 GHz = 3 bilhões de ciclos por segundo. Mais clock gasta mais energia e esquenta mais, então ele parou de subir muito há anos.

**Núcleos**: CPUs inteiras dentro do mesmo chip, cada uma com o seu ciclo de instrução. Executam ao mesmo tempo de verdade: é o paralelismo ([[Concorrência e Paralelismo]]). Um programa só aproveita vários núcleos se usar vários processos ou threads; o JavaScript, numa thread só, usa um núcleo (a não ser com `worker_threads`).

**Pipeline**: em vez de terminar uma instrução pra começar a próxima, a CPU trabalha como uma **linha de montagem**: enquanto executa uma, já decodifica a seguinte e busca a outra. Assim, termina cerca de uma (ou várias) instruções por ciclo.

## Previsão de desvio

O pipeline tem um problema: num `if`, a CPU ainda não sabe pra que lado vai, mas precisa continuar buscando instruções. Então ela **chuta** (prevê, com base no histórico) e segue adiante. Se acertou, ótimo; se errou, joga fora o trabalho adiantado e recomeça: custa uns 15 a 20 ciclos.

Por isso, num laço pesado, um `if` **previsível** roda bem mais rápido que um aleatório:

```ts
for (const n of numeros) if (n >= 128) soma += n;
// numeros ORDENADO: o if é previsível (muitos "não", depois só "sim") → rápido
// numeros ALEATÓRIO: a CPU erra metade das previsões → várias vezes mais lento
```

> [!warning] Erro comum
> Sair otimizando código de aplicação web pensando em ciclos de CPU e desvios. Isso importa em laços que rodam milhões de vezes (processamento de imagem, jogos, motores de banco); numa API, o tempo é dominado por rede, banco e I/O, milhares de vezes maiores. Meça antes ([[Profiling]]): o conhecimento aqui serve pra **entender** o que você vê, não pra micro-otimizar no escuro.

## Resumo

- A CPU é o cozinheiro: registradores na bancada, RAM na despensa, o clock como metrônomo.
- Ciclo de instrução: buscar, decodificar, executar, sem parar.
- Todo código vira carregar, gravar, calcular, comparar e pular; x86-64 e ARM são arquiteturas diferentes.
- Clock é o ritmo; núcleos são CPUs em paralelo; o pipeline é uma linha de montagem de instruções.
- A previsão de desvio chuta o lado do `if`; dados previsíveis rodam mais rápido; meça antes de otimizar.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Descreva o que acontece em cada passo do ciclo de instrução para `add rax, rbx`.
2. Um programa em JavaScript puro, sem workers, roda num servidor de 8 núcleos. Quantos núcleos ele usa ao mesmo tempo, executando JS? Como usar os outros?
3. Por que um programa compilado pra x86-64 não roda num Mac com chip ARM sem tradução?
4. Explique, com a analogia da linha de montagem, por que um erro de previsão de desvio custa caro.
5. Em que tipo de código vale pensar em previsão de desvio, e em que tipo não vale?

> [!success]- Gabarito
> 1. Buscar: lê a instrução no endereço do contador de programa. Decodificar: identifica uma soma entre `rax` e `rbx`. Executar: a ULA soma, guarda em `rax`, e o contador avança pra próxima instrução.
> 2. Um núcleo executando JavaScript; pra usar os outros: `worker_threads`, vários processos (o modo cluster) ou várias instâncias atrás de um balanceador.
> 3. Porque as instruções de máquina são diferentes em cada arquitetura; o binário x86 é uma sequência de instruções que o chip ARM não entende (o Rosetta, no Mac, traduz).
> 4. A linha de montagem já começou a trabalhar nas instruções do lado previsto; se o lado era o outro, tudo que estava na linha é descartado e ela recomeça vazia.
> 5. Vale em laços muito quentes, que rodam milhões de vezes (processamento numérico, jogos, compressão). Não vale em código de aplicação dominado por rede, banco e I/O.

## Me teste

> [!question]- Quais os três passos do ciclo de instrução?
> Buscar a instrução na memória, decodificá-la e executá-la.

> [!question]- O que são registradores?
> Memórias minúsculas e muito rápidas dentro da CPU, onde ficam os valores com que ela está calculando.

> [!question]- O que o pipeline da CPU faz?
> Sobrepõe as etapas de várias instruções, como uma linha de montagem, pra terminar cerca de uma ou mais instruções por ciclo.

> [!question]- Como os núcleos da CPU se relacionam com o paralelismo visto em [[Concorrência e Paralelismo]]?
> Cada núcleo executa instruções de forma independente; ter vários núcleos é o que permite paralelismo de verdade, com tarefas rodando no mesmo instante.

> [!question]+ Por que somar só os elementos maiores que 128 de um array é mais rápido quando o array está ordenado?
> - a) Porque arrays ordenados ocupam menos memória
> - b) Porque o `if` fica previsível, e a CPU acerta quase todas as previsões de desvio
> - c) Porque o JavaScript pula os elementos ordenados
> - d) Porque o clock sobe
>
> > [!check]- Resposta
> > **b)** Ordenado, o resultado do `if` segue um padrão (vários "não", depois só "sim"); aleatório, a CPU erra metade das previsões e descarta trabalho.

## Conexões

**Antes:** [[Ponto Flutuante]], [[Binário e Hexadecimal]] · **Depois:** [[Hierarquia de Memória]] · **Relacionados:** [[Sistemas Operacionais]], [[Concorrência e Paralelismo]], [[Compilação e Interpretação]]
