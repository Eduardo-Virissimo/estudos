---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Stack e Heap (Memória)]]"
proximo: "[[Garbage Collector]]"
relacionados:
  - "[[Hierarquia de Memória]]"
  - "[[Ponteiros]]"
  - "[[Virtualização]]"
tags:
  - programacao/sistemas-operacionais
nivel: escrito
revisado:
---

# Memória Virtual e Paginação

> [!abstract] Por que isso importa
> Cada programa rodando no seu computador acha que tem a memória inteira só pra ele, começando do endereço zero. Isso é uma ilusão criada pelo sistema operacional, e é ela que impede um programa de ler a memória do outro, que permite rodar programas maiores que a RAM e que explica por que o computador fica lento quando a memória acaba (o famoso "swap"). *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o que é memória virtual e por que cada processo tem o seu espaço de endereços;
- explicar páginas, a tabela de páginas e a falta de página;
- explicar swap e por que a máquina fica lenta quando a RAM acaba.

## O hotel com números de quarto falsos

O gancho: imagine um hotel em que cada hóspede recebe um mapa dizendo "o seu quarto é o 1, o banheiro é o 2, o armário é o 3". **Todos** os hóspedes têm um "quarto 1", e ninguém entra no quarto do outro. Na recepção, uma tabela traduz: o "quarto 1" do hóspede A é o 412 de verdade; o "quarto 1" do hóspede B é o 207. Se o hotel lota, alguns pertences vão pro **depósito no subsolo** e voltam quando o hóspede pede, demorando bem mais.

- Os números do mapa são os **endereços virtuais**.
- A tabela da recepção é a **tabela de páginas**.
- Os quartos de verdade são a **RAM física**.
- O depósito no subsolo é o **swap** (no disco).

## Páginas e tradução

A memória é dividida em blocos de tamanho fixo, normalmente 4 KB: as **páginas** (do lado virtual) e os **quadros** (do lado físico). Cada processo tem a sua **tabela de páginas**, que diz em qual quadro da RAM está cada página dele.

```text
Processo A: página 0 → quadro 731     Processo B: página 0 → quadro 12
            página 1 → quadro 88                  página 1 → (no disco, swap)
            página 2 → (ainda não usada)
```

Toda vez que o programa acessa um endereço, um componente da CPU (a MMU) traduz o endereço virtual pro físico usando essa tabela. Pra isso ser rápido, existe um cache só dessas traduções, o TLB.

O que essa ilusão dá:
- **Isolamento**: o processo A não tem como montar um endereço que caia na memória do B. Tentar acessar uma página que não é sua dá *segmentation fault* ([[Ponteiros]]).
- **Simplicidade**: todo programa começa do mesmo endereço, sem saber o que mais está rodando.
- **Usar menos RAM**: páginas só ocupam RAM quando são usadas; bibliotecas iguais podem ser compartilhadas entre processos.

## Falta de página e swap

Quando o programa acessa uma página que não está na RAM, acontece uma **falta de página** (*page fault*): o kernel pausa o processo, traz a página (do disco, se estava no swap) pra um quadro livre, atualiza a tabela e deixa o processo continuar.

Se a RAM está cheia, o kernel escolhe páginas pouco usadas e as manda pro **swap**, no disco. Funciona, mas o disco é milhares de vezes mais lento que a RAM ([[Hierarquia de Memória]]). Quando os programas precisam de mais memória do que existe, o sistema passa a maior parte do tempo trocando páginas entre RAM e disco: o **thrashing**. É a "máquina travando" com o disco piscando sem parar.

> [!warning] Erro comum
> Achar que, porque existe swap, um servidor nunca fica "sem memória". Com a API e o banco usando swap, cada requisição fica dezenas de vezes mais lenta, os health checks falham e tudo cai do mesmo jeito, só que devagar. E se nem o swap der conta, o kernel do Linux chama o **OOM killer**, que mata o processo que mais usa memória (muitas vezes o banco ou a sua API). Monitore o uso de memória ([[Observabilidade]]) e dimensione pra não depender do swap.

## Resumo

- Memória virtual é o hotel com números falsos: cada processo acha que tem a memória toda, começando do zero.
- A memória é dividida em páginas; a tabela de páginas de cada processo traduz pra RAM física.
- Isolamento entre processos, simplicidade e economia de RAM vêm dessa tradução.
- Falta de página: o kernel traz a página que faltava; swap guarda páginas no disco quando a RAM enche.
- Thrashing e OOM killer: memória insuficiente derruba o sistema mesmo com swap.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Dois processos usam o endereço virtual `0x1000`. Eles estão acessando a mesma memória? Por quê?
2. O que acontece, passo a passo, quando um processo acessa uma página que está no swap?
3. Por que um servidor que começou a usar muito swap fica tão lento?
4. O que é o OOM killer, e o que ele costuma matar?
5. Como a memória virtual protege o seu navegador de um programa malicioso rodando na mesma máquina?

> [!success]- Gabarito
> 1. Não: cada processo tem a sua tabela de páginas, e o mesmo endereço virtual é traduzido pra quadros físicos diferentes.
> 2. A MMU vê que a página não está na RAM e gera uma falta de página; o kernel pausa o processo, lê a página do disco pra um quadro livre (mandando outra pro swap, se preciso), atualiza a tabela e retoma o processo.
> 3. Porque o disco é milhares de vezes mais lento que a RAM; cada acesso a uma página no swap custa uma leitura de disco, e o sistema pode passar mais tempo trocando páginas do que trabalhando.
> 4. Um mecanismo do kernel do Linux que, quando a memória acaba de vez, mata um processo pra liberar memória; costuma escolher o que usa mais, como um banco de dados ou a própria API.
> 5. Porque o programa malicioso só consegue endereçar as próprias páginas; não existe endereço virtual dele que leve à memória do navegador.

## Me teste

> [!question]- O que é memória virtual?
> Uma abstração do sistema operacional em que cada processo enxerga um espaço de endereços próprio, traduzido pra memória física por tabelas de páginas.

> [!question]- O que é uma falta de página?
> O evento que acontece quando um processo acessa uma página que não está na RAM; o kernel a carrega e o processo continua.

> [!question]- O que é thrashing?
> Quando o sistema passa a maior parte do tempo trocando páginas entre a RAM e o swap, porque os programas precisam de mais memória do que existe.

> [!question]- Por que a diferença de velocidade vista em [[Hierarquia de Memória]] torna o swap tão caro?
> Porque o swap mora no disco, que é ordens de grandeza mais lento que a RAM; cada página trazida de lá custa muito mais tempo que um acesso à memória.

> [!question]+ O que garante que um processo não leia a memória de outro?
> - a) O garbage collector
> - b) A memória virtual: cada processo tem a sua tabela de páginas, e não consegue endereçar quadros que não são dele
> - c) O firewall
> - d) O swap
>
> > [!check]- Resposta
> > **b)** A tradução de endereços por processo cria o isolamento. O GC (a) cuida de lixo dentro de um processo, e o firewall (c) é de rede.

## Conexões

**Antes:** [[Stack e Heap (Memória)]] · **Depois:** [[Garbage Collector]] · **Relacionados:** [[Hierarquia de Memória]], [[Ponteiros]], [[Virtualização]]
