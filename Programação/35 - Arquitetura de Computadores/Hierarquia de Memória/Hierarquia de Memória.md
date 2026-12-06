---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[CPU e Execução de Instruções]]"
proximo: "[[Compilação e Interpretação]]"
relacionados:
  - "[[Cache]]"
  - "[[Memória Virtual e Paginação]]"
  - "[[Arrays]]"
tags:
  - programacao/computacao
nivel: escrito
revisado:
---

# Hierarquia de Memória

> [!abstract] Por que isso importa
> Uma conta na CPU leva menos de um nanossegundo; buscar o dado na RAM leva uns 100; no SSD, dezenas de milhares; num servidor do outro lado do mundo, milhões. Essa diferença gigantesca explica quase toda decisão de performance, do hardware à arquitetura de sistemas: por que existe cache em todo lugar, por que arrays são mais rápidos de percorrer do que estruturas espalhadas, e por que uma consulta ao banco dentro de um laço é desastrosa. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- ordenar os níveis de memória por velocidade, tamanho e custo, com as ordens de grandeza;
- explicar os caches L1, L2 e L3 e o princípio da localidade;
- usar essas proporções pra raciocinar sobre performance.

## Se um ciclo fosse um segundo

O gancho: os tempos reais (nanossegundos) não dizem nada à intuição. Então **estique**: se um ciclo da CPU durasse **1 segundo**, os outros tempos ficariam assim:

| Acesso | Tempo real (aprox.) | Na escala humana |
|---|---|---|
| registrador | 0,3 ns | 1 segundo |
| cache L1 | 1 ns | 3 segundos |
| cache L2 | 4 ns | 13 segundos |
| cache L3 | 15 ns | 50 segundos |
| RAM | 100 ns | 5 minutos |
| SSD (leitura) | 100 µs | 4 dias |
| ida e volta na mesma região da nuvem | 0,5 ms | 19 dias |
| HDD (busca) | 5 ms | 6 meses |
| ida e volta Brasil–EUA | 150 ms | 15 anos |

Ler um dado da RAM é como esperar 5 minutos por algo que estava na bancada. Uma consulta a outro continente é esperar **15 anos**.

## A pirâmide

```text
          registradores        ← minúsculo, o mais rápido, o mais caro por byte
         cache L1 (por núcleo)
        cache L2 (por núcleo)
       cache L3 (compartilhado)
      RAM (gigabytes)
     SSD / HDD (terabytes)      ← enorme, lento, barato
```

Quanto mais perto da CPU, mais rápido, menor e mais caro. A arquitetura toda é um jogo de manter o que se usa **agora** no nível mais alto possível, igual ao bolso, à mochila e ao armário ([[Cache]]).

## Caches da CPU e localidade

Os caches L1, L2 e L3 são automáticos: a CPU guarda ali cópias do que leu da RAM. E ela não traz um byte só: traz uma **linha de cache** inteira (normalmente 64 bytes), apostando em duas formas de **localidade**:

- **Localidade temporal**: o que foi usado agora deve ser usado de novo logo (a variável do laço).
- **Localidade espacial**: o que está **ao lado** deve ser usado logo (o próximo item do array).

É por isso que percorrer um **array** em ordem é muito rápido: os itens estão lado a lado na memória, e cada linha de cache traz vários de uma vez ([[Arrays]]). Já uma lista ligada, com nós espalhados pela memória, causa uma "falta de cache" a cada nó.

```text
percorrer matriz linha a linha     → acessos vizinhos, aproveita a linha de cache → rápido
percorrer a mesma matriz coluna a coluna → pulos grandes, cada acesso vai à RAM → várias vezes mais lento
```

## A mesma lição em escala de sistema

A hierarquia continua fora do computador: memória do processo → Redis na mesma rede → banco → outro serviço em outra região → outro continente. Cada degrau custa ordens de grandeza a mais. As consequências que você já viu:

- uma consulta ao banco num laço ([[Problema N+1]]) são 100 idas de 0,5 ms em vez de uma;
- o CDN existe pra trocar "15 anos" por "19 dias" ([[Load Balancer e CDN]]);
- guardar no Redis o que é lido o tempo todo evita descer um degrau.

> [!warning] Erro comum
> Gastar horas otimizando uma função de 2 microssegundos enquanto ela faz uma chamada de rede de 200 milissegundos. A hierarquia diz onde está o dinheiro: **primeiro elimine idas à rede e ao disco**, depois pense em memória, e só por último em CPU ([[Profiling]]).

## Resumo

- Se um ciclo fosse 1 s: RAM são 5 minutos, SSD 4 dias, outro continente 15 anos.
- A pirâmide: registradores, L1, L2, L3, RAM, disco; mais perto é mais rápido, menor e mais caro.
- Caches da CPU trazem linhas de 64 bytes, apostando em localidade temporal e espacial.
- Arrays percorridos em ordem aproveitam o cache; estruturas espalhadas não.
- Em sistemas: elimine idas à rede e ao disco antes de otimizar CPU.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Ordene do mais rápido pro mais lento: SSD, cache L2, RAM, registrador, ida e volta na rede local, cache L1.
2. Uma rota faz 50 consultas ao banco de 1 ms cada, em sequência. Usando a escala da nota, por que juntá-las numa consulta só ajuda mais do que otimizar o código JavaScript da rota?
3. Explique, com localidade espacial, por que somar os elementos de um array é mais rápido que somar os nós de uma lista ligada com os mesmos valores.
4. Por que percorrer uma matriz grande coluna por coluna é mais lento do que linha por linha (numa linguagem que guarda as linhas contínuas)?
5. Relacione a hierarquia de memória da CPU com as camadas de cache de um sistema web.

> [!success]- Gabarito
> 1. Registrador, cache L1, cache L2, RAM, ida e volta na rede local, SSD (a leitura de SSD e a rede local estão próximas; a rede costuma ser mais lenta que uma leitura de SSD rápida, então rede local por último é aceitável também; o importante é a ordem dos quatro primeiros).
> 2. As 50 consultas somam 50 ms de espera; o código JS da rota, na escala de microssegundos, é milhares de vezes menor. Juntar as consultas elimina a maior parte do tempo.
> 3. Os elementos do array ficam lado a lado; cada linha de cache traz vários de uma vez. Os nós da lista estão espalhados, e cada um provoca uma ida à RAM.
> 4. Porque os elementos de uma mesma coluna ficam distantes na memória; cada acesso cai numa linha de cache diferente, e as linhas trazidas são descartadas antes de serem aproveitadas.
> 5. É a mesma ideia: manter perto o que se usa com frequência. Registradores e L1 equivalem à memória do processo; L3 e RAM, ao Redis; o disco, ao banco; e regiões distantes, à origem que o CDN evita.

## Me teste

> [!question]- Por que existem os caches L1, L2 e L3 na CPU?
> Porque a RAM é muito mais lenta que a CPU; os caches guardam perto dela cópias dos dados usados recentemente ou vizinhos, evitando a espera.

> [!question]- O que é localidade espacial?
> A tendência de, após acessar um endereço, o programa acessar os endereços vizinhos logo em seguida.

> [!question]- O que é uma linha de cache?
> O bloco (normalmente de 64 bytes) que a CPU traz da RAM de uma vez, mesmo quando só um byte foi pedido.

> [!question]- Como a hierarquia de memória explica o custo do [[Problema N+1]]?
> Cada consulta é uma ida à rede e ao disco do banco, degraus muito lentos; repeti-la N vezes multiplica a espera mais cara do sistema.

> [!question]+ Qual destes acessos é mais lento?
> - a) Ler da RAM
> - b) Ler do cache L3
> - c) Uma ida e volta de rede entre continentes
> - d) Ler do SSD
>
> > [!check]- Resposta
> > **c)** Cerca de 150 ms, mais de mil vezes uma leitura de SSD (d) e mais de um milhão de vezes uma leitura da RAM (a).

## Conexões

**Antes:** [[CPU e Execução de Instruções]] · **Depois:** [[Compilação e Interpretação]] · **Relacionados:** [[Cache]], [[Memória Virtual e Paginação]], [[Arrays]]
