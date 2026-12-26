---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Sistema de Arquivos e Permissões]]"
  - "[[Docker]]"
proximo: "[[Camadas de Rede (TCP-IP e OSI)]]"
relacionados:
  - "[[Cloud Computing]]"
  - "[[Kubernetes]]"
  - "[[Sistemas Operacionais]]"
tags:
  - programacao/sistemas-operacionais
nivel: escrito
revisado:
---

# Virtualização

> [!abstract] Por que isso importa
> A VPS que você aluga é uma máquina virtual. O WSL do seu Windows é uma máquina virtual. Os containers Docker parecem a mesma coisa, mas não são, e a diferença explica por que um container sobe em um segundo e uma VM em um minuto, por que um container Linux precisa de uma VM pra rodar no Windows e por que containers isolam menos. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o que é uma máquina virtual e o papel do hypervisor;
- explicar como os containers isolam processos sem um sistema operacional próprio;
- escolher entre VM e container conforme o isolamento e o custo.

## Casas e apartamentos

O gancho:
- Uma **máquina virtual** é uma **casa** construída no mesmo terreno: tem a própria fundação, encanamento e quadro de luz (o próprio sistema operacional completo). Isolamento total, mas cara e lenta de construir.
- Um **container** é um **apartamento** num prédio: cada um tem a sua porta, as suas paredes e a sua chave, mas a fundação, o encanamento e o elevador (o **kernel**) são do prédio. Leve, rápido de ocupar, mas os vizinhos dividem a estrutura.

## Máquinas virtuais

Um **hypervisor** cria computadores de mentira em cima do hardware real: cada VM recebe CPUs, memória e um disco virtuais, e roda um **sistema operacional completo**, com o próprio kernel.

```text
┌─────────── VM 1 ──────────┐ ┌─────────── VM 2 ──────────┐
│ app  │ Ubuntu (kernel)    │ │ app  │ Windows (kernel)   │
└───────────────────────────┘ └───────────────────────────┘
              hypervisor (KVM, Hyper-V, VMware)
                    hardware real
```

- Isolamento forte: uma VM não enxerga a outra; dá até pra ter sistemas diferentes.
- Custo: cada VM carrega um SO inteiro (gigabytes de disco, centenas de MB de memória) e leva dezenas de segundos pra iniciar.

É isso que as nuvens vendem como VPS ou instâncias ([[Cloud Computing]]): fatias de servidores físicos enormes, divididas por um hypervisor. As CPUs modernas têm instruções próprias pra isso, então a perda de desempenho é pequena.

## Containers

Um container **não** tem kernel próprio: é um **processo comum** do sistema, com uma visão limitada da máquina. O kernel do Linux oferece dois recursos pra isso:

- **namespaces**: o que o processo **enxerga**. Ele vê só os próprios processos (o app é o processo 1), a própria rede, o próprio sistema de arquivos e o próprio nome de máquina.
- **cgroups**: quanto o processo **pode usar**: limite de CPU e memória ([[Docker]] `--memory=512m`).

```text
┌ container A ┐ ┌ container B ┐ ┌ container C ┐
│ app + libs  │ │ app + libs  │ │ app + libs  │
└─────────────┘ └─────────────┘ └─────────────┘
          um kernel Linux, compartilhado
                hardware (ou uma VM)
```

A imagem carrega só o app e as bibliotecas, não um SO inteiro. Por isso sobe em menos de um segundo e cabe às dezenas numa máquina.

E como o kernel é compartilhado: um container **Linux** precisa de um kernel Linux. No Windows e no Mac, o Docker Desktop roda uma VM Linux escondida (no Windows, pelo WSL 2), e os containers rodam dentro dela.

## Comparando

| | Máquina virtual | Container |
|---|---|---|
| tem kernel próprio | sim | não, usa o do host |
| inicia em | dezenas de segundos | menos de um segundo |
| tamanho | gigabytes | dezenas ou centenas de MB |
| isolamento | forte | bom, mas compartilha o kernel |
| SO diferente do host | sim | não (Linux em Linux) |

Na prática, os dois andam juntos: na nuvem, os seus containers rodam dentro de VMs. A VM isola um cliente do outro; o container empacota e isola as aplicações dentro dela ([[Kubernetes]]).

> [!warning] Erro comum
> Tratar o container como uma barreira de segurança tão forte quanto uma VM. Como o kernel é compartilhado, uma falha no kernel ou um container mal configurado (rodando como root, com `--privileged`, ou com o socket do Docker montado) pode dar acesso ao host. Rode containers como usuário comum, sem privilégios extras, e não monte `/var/run/docker.sock` sem necessidade.

## Resumo

- VM é uma casa (SO completo, isolamento forte, pesada); container é um apartamento (kernel compartilhado, leve).
- O hypervisor divide o hardware em máquinas virtuais; a VPS da nuvem é uma VM.
- Container é um processo com namespaces (o que vê) e cgroups (quanto usa).
- Containers Linux precisam de kernel Linux; no Windows e no Mac, o Docker roda uma VM escondida.
- Na nuvem, containers rodam dentro de VMs; container isola menos, então nada de root e `--privileged`.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. VM ou container? (a) rodar um programa que só funciona no Windows num servidor Linux; (b) empacotar a API do Duos com as dependências; (c) separar clientes diferentes de uma nuvem pública; (d) subir 30 cópias da mesma API em segundos.
2. Por que um container sobe tão mais rápido que uma VM?
3. O que são namespaces e cgroups, em uma frase cada?
4. Por que o Docker no Windows precisa do WSL 2?
5. Cite duas configurações que enfraquecem o isolamento de um container.

> [!success]- Gabarito
> 1. (a) VM (precisa de outro sistema operacional); (b) container; (c) VM (isolamento forte entre clientes); (d) container.
> 2. Porque não inicializa um sistema operacional: é só um processo novo, com uma visão limitada, usando o kernel que já está rodando.
> 3. Namespaces limitam o que o processo enxerga (processos, rede, arquivos); cgroups limitam quanto ele pode usar (CPU, memória).
> 4. Porque containers Linux precisam de um kernel Linux; o WSL 2 fornece uma VM leve com esse kernel.
> 5. Rodar como root, usar `--privileged` e montar o socket do Docker dentro do container.

## Me teste

> [!question]- O que é um hypervisor?
> O software que divide o hardware real em máquinas virtuais, cada uma com CPUs, memória e disco virtuais e um sistema operacional próprio.

> [!question]- Qual a principal diferença técnica entre um container e uma VM?
> O container compartilha o kernel do host e é só um processo isolado; a VM tem um sistema operacional completo, com o próprio kernel.

> [!question]- Por que containers são considerados menos isolados que VMs?
> Porque todos dividem o mesmo kernel; uma falha nele ou uma configuração permissiva pode dar acesso ao host e aos outros containers.

> [!question]- Como os containers de [[Docker]] e as VMs da nuvem se combinam na prática?
> Os containers rodam dentro de VMs: a VM isola os clientes da nuvem entre si, e os containers empacotam e isolam as aplicações dentro dela.

> [!question]+ Por que um container Linux não roda direto no kernel do Windows?
> - a) Porque o Windows não tem memória suficiente
> - b) Porque o container usa o kernel do host, e ele precisa ser um kernel Linux
> - c) Porque o Docker é proibido no Windows
> - d) Porque a imagem é grande demais
>
> > [!check]- Resposta
> > **b)** O container não traz kernel próprio; por isso o Docker Desktop usa uma VM Linux (o WSL 2) pra rodá-lo.

## Conexões

**Antes:** [[Sistema de Arquivos e Permissões]], [[Docker]] · **Depois:** [[Camadas de Rede (TCP-IP e OSI)]] · **Relacionados:** [[Cloud Computing]], [[Kubernetes]], [[Sistemas Operacionais]]
