---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Lazy Loading]]"
  - "[[Concorrência e Paralelismo]]"
proximo: "[[Stack e Heap (Memória)]]"
relacionados:
  - "[[Linux para Servidores]]"
  - "[[Event Loop]]"
  - "[[Virtualização]]"
tags:
  - programacao/sistemas-operacionais
nivel: escrito
revisado:
---

# Sistemas Operacionais

> [!abstract] Por que isso importa
> Todo programa que você escreve pede coisas ao sistema operacional: ler um arquivo, abrir uma conexão, criar um processo, pedir memória. Entender o que o SO faz por baixo explica por que o Node delega o I/O, o que acontece quando o servidor "fica sem memória", por que um processo não enxerga a memória de outro e o que são aqueles "sinais" que matam um processo. É fundamento de computação que aparece em entrevistas e em investigações de produção. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o papel do kernel e a diferença entre modo usuário e modo kernel;
- explicar chamadas de sistema e escalonamento de processos;
- reconhecer as formas de comunicação entre processos (pipes, sinais, sockets).

## O síndico do prédio

O gancho: o sistema operacional é o **síndico de um prédio** com muitos moradores (os programas). Os moradores não mexem direto na caixa d'água, no quadro de luz ou no elevador: **pedem ao síndico**, que decide, divide de forma justa e impede que um morador estrague a vida dos outros. Ele também decide quem usa o elevador agora (a CPU) e guarda a chave de cada apartamento (a memória de cada processo).

As funções do SO:
- **gerenciar processos**: criar, pausar, escalonar e encerrar;
- **gerenciar memória**: dar a cada processo o seu espaço, isolado ([[Memória Virtual e Paginação]]);
- **gerenciar arquivos e dispositivos**: disco, rede, teclado ([[Sistema de Arquivos e Permissões]]);
- **proteger**: um programa não lê a memória de outro nem mexe no hardware direto.

## Kernel, modo usuário e chamadas de sistema

O **kernel** é o núcleo do SO, com acesso total ao hardware. Ele roda em **modo kernel** (privilegiado); os seus programas rodam em **modo usuário** (restrito). Um programa em modo usuário não consegue ler o disco sozinho: ele faz uma **chamada de sistema** (*syscall*) e o kernel executa por ele.

```text
seu código:  fs.readFile("dados.json")
Node/libuv:  open() → read() → close()        ← chamadas de sistema
kernel:      fala com o driver do disco, copia os bytes pra memória do processo
```

Toda leitura de arquivo, conexão de rede ou alocação de memória passa por aí. Trocar de modo custa um pouco, e é por isso que ler um arquivo byte a byte é tão mais lento que ler em blocos.

No Linux, dá pra ver as chamadas de um programa com `strace node app.js`.

## Escalonamento

Um computador com 8 núcleos roda centenas de processos "ao mesmo tempo". O **escalonador** do kernel dá a cada processo uma **fatia de tempo** num núcleo (alguns milissegundos), pausa, guarda o estado (registradores, onde parou) e dá a vez ao próximo. Essa troca é a **troca de contexto**. É tão rápida que parece simultâneo: é a concorrência do SO ([[Concorrência e Paralelismo]]).

Um processo esperando I/O (o disco, a rede) **sai da fila** e não gasta CPU até o dado chegar. É essa espera eficiente que o Node aproveita: a thread do JavaScript não fica bloqueada esperando o disco; o kernel avisa quando terminou ([[Event Loop]]).

## Processos conversando (IPC)

Processos têm memória isolada; pra conversar, usam mecanismos do SO:

| Mecanismo | Como funciona | Exemplo que você já viu |
|---|---|---|
| **pipe** | a saída de um vira a entrada do outro | `cat log.txt \| grep erro` ([[Bash]]) |
| **sinal** | uma notificação curta enviada a um processo | `Ctrl+C` manda `SIGINT`; `kill` manda `SIGTERM` |
| **socket** | troca de dados, na mesma máquina ou pela rede | a API falando com o Postgres |
| **arquivo / memória compartilhada** | os dois leem e escrevem no mesmo lugar | menos comum no dia a dia web |

Os sinais importam em produção: quando a plataforma vai parar a sua API (num deploy), ela manda `SIGTERM` e espera alguns segundos antes do `SIGKILL` (que mata na hora, sem aviso).

```ts
process.on("SIGTERM", async () => {
  servidor.close();             // para de aceitar requisições novas e termina as em andamento
  await prisma.$disconnect();
  process.exit(0);
});
```

> [!warning] Erro comum
> Ignorar o `SIGTERM`. A cada deploy, a API é morta no meio de requisições: um usuário recebe erro, um job para pela metade, uma transação fica aberta. Tratar o sinal e encerrar com calma (*graceful shutdown*) faz os deploys passarem sem ninguém notar.

## Resumo

- O SO é o síndico: divide CPU, memória, arquivos e dispositivos, e protege um processo do outro.
- O kernel roda privilegiado; os programas pedem tudo por chamadas de sistema.
- O escalonador alterna processos em fatias de tempo; quem espera I/O não gasta CPU.
- Processos conversam por pipes, sinais, sockets e arquivos.
- Trate o `SIGTERM` pra encerrar com calma nos deploys.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Por que um programa comum não pode ler o disco diretamente, sem passar pelo kernel?
2. O que acontece com um processo que pediu pra ler um arquivo grande enquanto espera o disco?
3. Que mecanismo de comunicação entre processos aparece em: (a) `npm test | tee resultado.txt`; (b) apertar `Ctrl+C` no terminal; (c) a API consultando o Redis?
4. Qual a diferença entre `SIGTERM` e `SIGKILL`?
5. Por que trocar de contexto entre muitos processos ou threads tem um custo?

> [!success]- Gabarito
> 1. Por proteção e organização: só o kernel, em modo privilegiado, acessa o hardware; assim um programa não corrompe o disco nem lê dados de outro, e o acesso é dividido entre todos.
> 2. Sai da fila de execução e fica bloqueado, sem gastar CPU; o kernel o acorda quando o dado chega.
> 3. (a) pipe; (b) sinal (`SIGINT`); (c) socket.
> 4. O `SIGTERM` pede pra o processo terminar e pode ser tratado (pra encerrar com calma); o `SIGKILL` mata na hora e não pode ser tratado.
> 5. Porque o kernel precisa salvar e restaurar o estado (registradores, informações do processo) e os caches da CPU perdem os dados do processo anterior.

## Me teste

> [!question]- O que é o kernel?
> O núcleo do sistema operacional, que roda em modo privilegiado e controla o hardware, a memória e os processos.

> [!question]- O que é uma chamada de sistema?
> O pedido que um programa em modo usuário faz ao kernel pra executar uma operação privilegiada, como ler um arquivo ou abrir uma conexão.

> [!question]- O que o escalonador faz?
> Decide qual processo ou thread usa cada núcleo da CPU e por quanto tempo, alternando entre eles.

> [!question]- Por que o Node, como visto em [[Event Loop]], se beneficia de o kernel não gastar CPU com processos esperando I/O?
> Porque o Node pede o I/O e segue executando outros callbacks; o kernel cuida da espera e avisa quando terminou, então uma única thread atende muitas operações.

> [!question]+ A plataforma de deploy vai parar a sua API pra subir a versão nova. Que sinal ela manda primeiro?
> - a) `SIGKILL`
> - b) `SIGTERM`
> - c) `SIGINT` sempre
> - d) Nenhum, ela desliga a máquina
>
> > [!check]- Resposta
> > **b)** O `SIGTERM` dá a chance de encerrar com calma; o `SIGKILL` (a) vem depois do prazo, se o processo não tiver saído.

## Conexões

**Antes:** [[Lazy Loading]], [[Concorrência e Paralelismo]] · **Depois:** [[Stack e Heap (Memória)]] · **Relacionados:** [[Linux para Servidores]], [[Event Loop]], [[Virtualização]]
