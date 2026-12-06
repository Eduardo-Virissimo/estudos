---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Debugging]]"
  - "[[VS Code]]"
  - "[[Configurando um Projeto TypeScript]]"
proximo: "[[Logs]]"
relacionados:
  - "[[Recursão]]"
  - "[[Async e Await]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/debugging
nivel: escrito
revisado:
---

# Debugger no VS Code

> [!abstract] Por que isso importa
> Espalhar `console.log` funciona, mas cada log novo exige mudar o código e rodar de novo. O depurador te deixa **parar o programa no meio** e olhar tudo de uma vez: cada variável, quem chamou quem e o que acontece linha a linha. Num bug difícil, isso transforma uma tarde de chutes em dez minutos. E o colega sênior que vê você usando breakpoint em vez de log já sabe que você trabalha com método.

**Ao final, você consegue:**
- pausar um programa TypeScript num breakpoint e inspecionar as variáveis e a call stack;
- avançar linha a linha, entrando ou não nas funções chamadas;
- usar breakpoint condicional e logpoint pra investigar um laço sem parar em todas as voltas.

## O controle remoto do programa

Pense no depurador como o **controle remoto de um vídeo**: você pausa numa cena (breakpoint), avança quadro a quadro (passo a passo) e, com o vídeo parado, olha cada detalhe da tela (variáveis). Esse é o gancho. O `console.log` é como tirar um print: você vê só o que lembrou de fotografar.

O jeito mais simples de começar, sem configurar nada: no VS Code, abra o **terminal JavaScript Debug Terminal** (no menu "+" do terminal, ou Ctrl+Shift+P → "Debug: JavaScript Debug Terminal"). Todo programa Node que você rodar nele já vem com o depurador ligado:

```bash
# no JavaScript Debug Terminal
npx tsx src/main.ts list
```

Clique na margem à esquerda do número da linha pra marcar um **breakpoint** (bolinha vermelha). Quando o programa passar por ali, ele para, e o painel "Run and Debug" mostra tudo.

## O que você vê com o programa parado

Com o programa pausado, quatro painéis contam a história:

- **Variables**: o valor de cada variável local naquele instante. Dá pra expandir objetos e arrays.
- **Watch**: expressões que você quer acompanhar, como `tarefas.length` ou `tarefa.prazo < hoje`.
- **Call Stack**: a pilha de chamadas, de quem chamou até a linha atual. Clicar num nível mostra as variáveis daquela função. É a mesma pilha de [[Recursão]].
- **Debug Console**: um console que roda no contexto da pausa. Digite `tarefas.filter(t => t.concluida)` e veja o resultado na hora.

E os botões de navegação, que você vai usar o tempo todo:

| Botão | Atalho | O que faz |
|---|---|---|
| Continue | F5 | roda até o próximo breakpoint |
| Step Over | F10 | executa a linha inteira, sem entrar nas funções chamadas |
| Step Into | F11 | entra na função chamada nessa linha |
| Step Out | Shift+F11 | termina a função atual e volta pra quem chamou |

A regra pra não se perder: use **F10** por padrão e **F11** só quando a linha chama uma função que você suspeita. Entrar em tudo te leva pra dentro de bibliotecas que não importam.

> [!warning] Erro comum
> O breakpoint fica cinza ("Unbound breakpoint") e o programa não para. Quase sempre o depurador não consegue ligar o `.ts` ao código que roda. Com `tsx` e o JavaScript Debug Terminal isso funciona sozinho. Se você roda o JavaScript compilado (`node dist/main.js`), precisa de `"sourceMap": true` no `tsconfig.json`, pra ele saber qual linha do `.js` corresponde a qual do `.ts`.

## Breakpoint condicional e logpoint

Um bug que só aparece na tarefa de id 37, num laço de 500 tarefas, faria você apertar F5 37 vezes. Clique com o botão direito na bolinha → **Edit Breakpoint**:

- **Expression**: `tarefa.id === 37`. Só para quando a condição é verdadeira.
- **Hit Count**: `37`. Só para na 37ª vez que passar ali.
- **Log Message** (logpoint): `processando {tarefa.id} com prazo {tarefa.prazo}`. Não para: escreve no Debug Console, como um `console.log` que você não precisou colocar no código (e não esquece de apagar depois).

```ts
for (const tarefa of tarefas) {
  const atraso = diasDeAtraso(tarefa, hoje); // breakpoint aqui, condição: atraso < 0
  if (atraso > 0) atrasadas.push(tarefa);
}
```

Com a condição `atraso < 0`, você para direto no caso estranho (um atraso negativo, que não deveria existir) e investiga só ele.

## Uma configuração salva: launch.json

Pra rodar sempre do mesmo jeito com F5, crie `.vscode/launch.json` (o VS Code oferece criar pela aba Run and Debug):

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "tarefas list",
      "runtimeExecutable": "npx",
      "runtimeArgs": ["tsx", "src/main.ts", "list"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**", "**/node_modules/**"]
    }
  ]
}
```

O `skipFiles` é o que impede o F11 de entrar no código do Node e das bibliotecas.

> [!info]- Aprofundamento: depurar código assíncrono e testes
> Com `async`/`await`, a Call Stack mostra também as chamadas que vieram antes de um `await` (o VS Code chama de "async stack"), então dá pra ver de onde a Promise veio ([[Async e Await]]). Pra depurar um teste, rode `npx vitest` no JavaScript Debug Terminal: o breakpoint dentro do teste para normalmente.

## Resumo

- O depurador é o controle remoto do vídeo: pausa (breakpoint), avança quadro a quadro (F10/F11) e mostra tudo na tela parada.
- JavaScript Debug Terminal: qualquer `npx tsx` ali já roda com o depurador, sem configurar nada.
- Variables, Watch, Call Stack e Debug Console mostram o estado inteiro do programa no instante da pausa.
- F10 por padrão, F11 só pra entrar na função suspeita; `skipFiles` evita cair em bibliotecas.
- Breakpoint condicional e logpoint investigam um caso específico num laço sem parar em todas as voltas.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (30 min).** No gerenciador, coloque de propósito um bug numa função de filtro (por exemplo, troque `<` por `<=` na comparação de prazo). Sem nenhum `console.log`, use o depurador pra provar onde está o erro: um breakpoint condicional que para só na tarefa com o prazo de hoje, a Call Stack pra mostrar quem chamou o filtro e o Debug Console pra calcular a comparação certa. Depois crie um `launch.json` com duas configurações (`list` e `add`) e corrija o bug.

> [!todo] Pronto quando
> - você parou o programa exatamente na tarefa problemática, usando uma condição no breakpoint;
> - você conferiu no Debug Console o resultado da comparação certa e da errada;
> - o `.vscode/launch.json` tem duas configurações que rodam com F5;
> - nenhum `console.log` foi adicionado no código.

> [!tip]- Dica
> Datas são objetos: no Debug Console, compare com `tarefa.prazo.getTime() < hoje.getTime()` ou, se o prazo for texto ISO, compare as strings direto (`"2026-03-10" < "2026-03-11"` funciona em ordem alfabética).

> [!success]- Solução
> ```json
> {
>   "version": "0.2.0",
>   "configurations": [
>     {
>       "type": "node", "request": "launch", "name": "tarefas list",
>       "runtimeExecutable": "npx", "runtimeArgs": ["tsx", "src/main.ts", "list"],
>       "console": "integratedTerminal", "skipFiles": ["<node_internals>/**", "**/node_modules/**"]
>     },
>     {
>       "type": "node", "request": "launch", "name": "tarefas add",
>       "runtimeExecutable": "npx", "runtimeArgs": ["tsx", "src/main.ts", "add", "Teste do debug"],
>       "console": "integratedTerminal", "skipFiles": ["<node_internals>/**", "**/node_modules/**"]
>     }
>   ]
> }
> ```
> Condição do breakpoint dentro do filtro: `tarefa.prazo === hojeISO`. Parado ali, o Variables mostra o prazo, e o Debug Console mostra que `tarefa.prazo <= hojeISO` dá `true` (tarefa de hoje contada como atrasada) enquanto `<` dá `false`. O erro mais comum é colocar o breakpoint na linha da declaração da função: ele para quando a função é **definida**, não quando é chamada; coloque dentro do corpo.

## Me teste

> [!question]- Qual a diferença entre Step Over (F10) e Step Into (F11)?
> Step Over executa a linha inteira, incluindo as funções que ela chama, e para na linha seguinte. Step Into entra na função chamada naquela linha e para na primeira linha dela.

> [!question]- Pra que serve o painel Call Stack?
> Mostra a sequência de funções que chamaram até a linha atual. Clicando num nível, você vê as variáveis daquela função, o que mostra de onde veio um valor errado.

> [!question]- Qual a vantagem de um logpoint sobre um `console.log`?
> Ele escreve no Debug Console sem mudar o código: não precisa rodar de novo pra adicionar e não tem risco de ir pro commit esquecido.

> [!question]- No processo de [[Debugging]], em qual passo o depurador mais ajuda?
> No isolar: com o programa pausado, você confere o valor entre as etapas e descobre exatamente onde o dado ficou errado, sem chutar.

> [!question]+ O breakpoint aparece cinza e o programa não para. Qual a causa mais provável?
> - a) O VS Code está desatualizado
> - b) O depurador não consegue ligar o `.ts` ao JavaScript que roda (falta source map ou o programa não foi iniciado pelo depurador)
> - c) Breakpoints não funcionam em TypeScript
> - d) O arquivo tem erro de sintaxe
>
> > [!check]- Resposta
> > **b)** "Unbound breakpoint" quer dizer que o depurador não sabe em qual linha do código executado aquele breakpoint cai. Rode pelo JavaScript Debug Terminal ou ligue `"sourceMap": true`. TypeScript funciona normalmente (c está errada).

## Consulta rápida

| Ação | Como |
|---|---|
| Terminal com depurador | Ctrl+Shift+P → "Debug: JavaScript Debug Terminal" |
| Breakpoint | clique na margem, ou F9 |
| Condição / logpoint | botão direito no breakpoint → Edit Breakpoint |
| Continuar / passo | F5 · F10 (over) · F11 (into) · Shift+F11 (out) |
| Parar | Shift+F5 |

- [VS Code: Node.js debugging](https://code.visualstudio.com/docs/nodejs/nodejs-debugging): o guia oficial, com todas as opções do `launch.json` e do JavaScript Debug Terminal.

## Conexões

**Antes:** [[Debugging]], [[VS Code]], [[Configurando um Projeto TypeScript]] · **Depois:** [[Logs]] · **Relacionados:** [[Recursão]], [[Async e Await]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
