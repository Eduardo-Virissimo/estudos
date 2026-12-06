---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[JavaScript e TypeScript]]"
  - "[[Terminal]]"
proximo: "[[Configurando um Projeto TypeScript]]"
relacionados:
  - "[[Gerenciador de Pacotes]]"
  - "[[Event Loop]]"
  - "[[Ler e Escrever Arquivos]]"
  - "[[Variáveis de Ambiente]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Node.js

> [!abstract] Por que isso importa
> A API do back-end, o script que roda no deploy, o linter, o `npm install`: tudo isso roda em Node. No primeiro dia de trabalho, alguém vai te pedir pra "subir o projeto local", e a primeira pergunta vai ser "qual a sua versão do Node?". Entender o que o Node tem, o que ele não tem e como rodar código nele é o chão de todo o resto da trilha.

**Ao final, você consegue:**
- explicar a diferença entre o JavaScript do navegador e o do Node, e reconhecer o erro `document is not defined`;
- instalar a versão LTS, conferir a versão e rodar código com `node`, `npx tsx`, `--watch` e o REPL;
- escrever um script que usa `process.argv`, `process.env`, `node:fs` e `node:path`.

## O mesmo idioma, outro país

Por muito tempo, o JavaScript só rodava dentro do navegador. Em 2009, o **Node.js** pegou o motor que executa JavaScript no Chrome, o **V8**, e colocou pra rodar direto no sistema operacional. Com isso vieram coisas que o navegador nunca teve: ler arquivos, criar servidores, acessar o processo.

Pense no JavaScript como um idioma e no ambiente como o país. A gramática é a mesma, mas o que existe em volta muda:

| | Navegador | Node.js |
|---|---|---|
| A página (`document`, `window`) | sim | não |
| Arquivos (`node:fs`) | não | sim |
| Criar servidor HTTP | não | sim |
| Processo e argumentos (`process`) | não | sim |
| `fetch`, `console`, `setTimeout` | sim | sim |

As diferenças fazem sentido. No navegador, ler arquivos do seu computador seria um desastre: qualquer site leria os seus documentos. E no Node não existe página, então não existe `document`.

> [!warning] Erro comum
> `ReferenceError: document is not defined` (ou `window is not defined`). O código foi feito pro navegador e está rodando no Node. Não tem nada errado com ele: só está no país errado. Acontece muito ao copiar um exemplo de front-end pra um script.

O Node também popularizou um jeito de trabalhar **assíncrono**: em vez de ficar parado esperando o disco ou a rede, ele segue atendendo outras coisas e é avisado quando o resultado chega. Por isso um único processo Node atende muita gente ao mesmo tempo. Como isso funciona por dentro está em [[Promises]] e no [[Event Loop]].

## Instalar e rodar

Baixe a versão **LTS** em nodejs.org. LTS quer dizer *Long Term Support*: a versão estável, que recebe correções por anos. As versões pares (22, 24...) viram LTS; a "Current" tem as novidades e muda mais. Pra estudar e trabalhar, LTS.

O instalador já coloca no PATH o `node` e o `npm`, o [[Gerenciador de Pacotes]] que instala bibliotecas. Confira no [[Terminal]]:

```bash
node --version   # v22.x ou mais nova
npm --version
```

Os jeitos de rodar código:

```bash
node ola.js          # executa um arquivo JavaScript
npx tsx ola.ts       # executa TypeScript sem compilar antes
node --watch ola.js  # roda de novo toda vez que você salva
node                 # abre o REPL (.exit pra sair)
```

O **REPL** (*Read-Eval-Print Loop*) é um prompt onde você digita uma linha de JavaScript e vê o resultado na hora. Perfeito pra tirar uma dúvida rápida, como "quanto dá `"5" + 3`?", sem criar arquivo.

> [!warning] Erro comum
> Você segue um tutorial recente e um recurso "não existe": `--env-file` dá `bad option`, ou um método dá `is not a function`. Quase sempre é Node velho. Rode `node --version` e atualize pra LTS. Se projetos diferentes pedirem versões diferentes, use um gerenciador de versões, como o **fnm** ou o **nvm-windows**.

> [!info]- Aprofundamento: `node ola.ts` direto
> As versões recentes do Node rodam arquivos `.ts` direto, apagando os tipos na hora, sem conferir nada. Funciona pra scripts simples, mas não aceita recursos de TypeScript que geram código (como `enum`). Pra projeto de verdade, o caminho está em [[Configurando um Projeto TypeScript]].

## O que já vem na caixa

O Node traz módulos prontos, que você usa sem instalar nada. Importe com o prefixo `node:`, que deixa claro que é nativo e evita confusão com pacotes do npm de mesmo nome:

| Módulo | Pra quê |
|---|---|
| `node:fs` | ler e escrever arquivos ([[Ler e Escrever Arquivos]]) |
| `node:path` | montar caminhos que funcionam em qualquer sistema |
| `node:process` | argumentos, variáveis de ambiente, código de saída |
| `node:readline` | perguntar no terminal ([[Entrada e Saída]]) |
| `node:http` | servidor HTTP ([[Servidor HTTP com Node.js]]) |
| `node:test` | testes, sem instalar nada |

Um script que junta os principais: ele lista as notas `.md` de uma pasta e conta as linhas de cada uma.

```ts
// contar-linhas.ts — rode com: npx tsx contar-linhas.ts ./notas
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const pasta = process.argv[2] ?? "."; // argv[0] é o node, argv[1] é o script
const notas = readdirSync(pasta).filter((f) => f.endsWith(".md"));

for (const nota of notas) {
  const texto = readFileSync(path.join(pasta, nota), "utf-8");
  console.log(`${nota}: ${texto.split("\n").length} linhas`);
}
console.log(`Total: ${notas.length} notas`);
```

O exemplo mostrou três coisas do dia a dia. O `process.argv` traz o que foi digitado no terminal, e os seus argumentos começam no índice 2. O `path.join` monta o caminho com a barra certa (`\` no Windows, `/` no Linux), coisa que `pasta + "/" + nota` não faz. E as funções `...Sync` esperam terminar antes de seguir: ótimas em scripts curtos, ruins num servidor, que deve usar as versões com Promise.

> [!warning] Erro comum
> Um caminho relativo como `"dados.json"` é procurado na pasta **de onde você rodou o comando**, não na pasta do arquivo `.ts`. Rodou de outra pasta e deu `ENOENT: no such file or directory`? É isso. A nota [[Ler e Escrever Arquivos]] mostra como montar o caminho a partir do próprio arquivo.

## Configuração que muda de máquina pra máquina

A porta do servidor, a URL e a senha do banco mudam entre o seu computador, o do colega e a produção. Essas coisas não ficam no código: ficam em **variáveis de ambiente**, que o programa lê quando roda.

```ts
// servidor.ts
const porta = Number(process.env.PORT ?? 3000); // tudo em process.env é string (ou undefined)
console.log(`Subindo na porta ${porta}`);
```

```bash
PORT=8080 npx tsx servidor.ts            # Bash
$env:PORT=8080; npx tsx servidor.ts      # PowerShell
node --env-file=.env servidor.js         # lê as variáveis de um arquivo .env
```

O `--env-file` existe a partir do Node 20.6. O arquivo `.env` guarda segredos, então ele vai no `.gitignore` e nunca no repositório. A nota [[Variáveis de Ambiente]] aprofunda.

Pra terminar um script avisando que algo deu errado, defina o **código de saída**: `process.exitCode = 1`. Zero é sucesso; qualquer outro número é falha. É assim que o CI e o terminal sabem que o script falhou.

## Resumo

- O Node roda JavaScript fora do navegador: tem arquivos, processo e servidor; não tem `document` nem `window`.
- Instale a LTS. Algo "não existe"? Confira o `node --version`.
- `node arquivo.js`, `npx tsx arquivo.ts`, `--watch` pra reiniciar ao salvar, `node` sozinho pro REPL.
- Módulos nativos com `node:` (`fs`, `path`, `process`); caminhos com `path.join`.
- Configuração que muda por máquina vai em variáveis de ambiente (`process.env`), e falha se sinaliza com `process.exitCode = 1`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/node-info/`.

**Desafio (25 min).** Antes de abrir uma issue num projeto open source, pedem que você cole as informações do seu ambiente. Crie `praticas/node-info/info.ts`, que mostra: a versão do Node (`process.version`), o sistema (`process.platform`), a pasta atual (`process.cwd()`), os argumentos recebidos e o valor da variável `AMBIENTE` (ou `"desenvolvimento"` se ela não existir). Se receber o argumento `--falhar`, o script termina com código de saída 1.

> [!todo] Pronto quando
> - `npx tsx info.ts a b c` mostra as cinco informações, com `[ 'a', 'b', 'c' ]` nos argumentos;
> - rodar com a variável `AMBIENTE=producao` muda o valor mostrado;
> - depois de `npx tsx info.ts --falhar`, `echo $?` (Bash) ou `$LASTEXITCODE` (PowerShell) mostra `1`;
> - rodando com `npx tsx watch info.ts`, salvar o arquivo reinicia o script sozinho.

> [!tip]- Dica
> Os argumentos são `process.argv.slice(2)`. Pra checar a flag, `args.includes("--falhar")`. Pra variável com valor padrão, `??`.

> [!success]- Solução
> ```ts
> // info.ts — rode com: npx tsx info.ts a b c
> const args = process.argv.slice(2);          // só o que você digitou depois do script
> const ambiente = process.env.AMBIENTE ?? "desenvolvimento";
>
> console.log(`Node:       ${process.version}`);
> console.log(`Sistema:    ${process.platform}`);
> console.log(`Pasta:      ${process.cwd()}`);
> console.log("Argumentos:", args);
> console.log(`Ambiente:   ${ambiente}`);
>
> if (args.includes("--falhar")) {
>   console.error("Falha pedida pelo argumento --falhar");
>   process.exitCode = 1; // o processo termina normalmente, mas sinaliza falha
> }
> ```
> O erro mais comum é usar `process.argv` direto e se confundir com os dois primeiros itens (o caminho do Node e o do script). O segundo é usar `process.exit(1)` no meio do código: funciona, mas corta o programa na hora, inclusive saídas que ainda não foram escritas. `process.exitCode` deixa terminar em paz.

## Me teste

> [!question]- O que é o Node.js, numa frase?
> Um ambiente que executa JavaScript fora do navegador, usando o motor V8, com acesso a arquivos, rede e processo.

> [!question]- O que significa LTS e por que escolher essa versão?
> *Long Term Support*: a versão estável, que recebe correções por anos. É a recomendada pra estudar e pra projetos; a "Current" muda mais.

> [!question]- Apareceu `document is not defined`. O que aconteceu?
> Um código feito pro navegador está rodando no Node, onde não existe página. O código não está errado; está no ambiente errado.

> [!question]- Por que usar `path.join` em vez de concatenar caminhos com `+`?
> Porque ele usa o separador certo de cada sistema (`\` no Windows, `/` no Linux) e evita barras duplicadas ou faltando.

> [!question]- Onde ficam configurações como a porta e a senha do banco, e como o código lê?
> Em variáveis de ambiente, fora do código. O código lê com `process.env.NOME`, que sempre devolve string ou `undefined`.

> [!question]+ Qual destes **não** existe no Node.js puro?
> - a) `process`
> - b) `fs`
> - c) `fetch`
> - d) `document`
>
> > [!check]- Resposta
> > **d)** `document` é a página HTML, que só existe no navegador. `process` e `fs` são do Node. A c) engana muita gente: `fetch` existe nos dois desde o Node 18.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `node --version` | Versão instalada |
| `node arquivo.js` | Executa JavaScript |
| `npx tsx arquivo.ts` | Executa TypeScript |
| `node --watch arquivo.js` | Reinicia ao salvar |
| `node` | Abre o REPL (`.exit` sai) |
| `node --env-file=.env app.js` | Carrega variáveis do `.env` |
| `process.argv.slice(2)` | Argumentos do terminal |
| `process.env.NOME` | Variável de ambiente |
| `process.exitCode = 1` | Sinaliza falha ao terminar |

- [Node.js: Introduction to Node.js](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs): a introdução oficial, curta, pra fixar como o Node pensa.
- [Node.js: documentação da API](https://nodejs.org/api/): a referência de cada módulo nativo (`fs`, `path`, `process`), com a versão em que cada recurso surgiu.

## Conexões

**Antes:** [[JavaScript e TypeScript]], [[Terminal]] · **Depois:** [[Configurando um Projeto TypeScript]] · **Relacionados:** [[Gerenciador de Pacotes]], [[Event Loop]], [[Ler e Escrever Arquivos]], [[Variáveis de Ambiente]]
