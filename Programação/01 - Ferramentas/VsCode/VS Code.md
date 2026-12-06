---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Terminal]]"
proximo: "[[Markdown]]"
relacionados:
  - "[[Formatter]]"
  - "[[Linter]]"
  - "[[Git Básico]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# VS Code

> [!abstract] Por que isso importa
> Numa vaga júnior, é bem provável que você faça pair programming com alguém do time no primeiro mês, e a pessoa vai reparar em como você usa o editor. Abrir arquivos pelo nome, renomear uma função no projeto inteiro sem quebrar nada e parar o código num breakpoint em vez de espalhar `console.log` são coisas pequenas que economizam horas por semana e mostram que você sabe trabalhar.

**Ao final, você consegue:**
- abrir arquivos, achar comandos e renomear símbolos só pelo teclado;
- configurar um projeto com `.vscode/settings.json` pra que o time inteiro formate igual;
- pausar um programa Node num breakpoint e inspecionar as variáveis pra achar um bug.

## Um atalho pra achar todos os outros

Se você decorar um único atalho, que seja o da **Command Palette**: `Ctrl + Shift + P` (no macOS, `Cmd + Shift + P`). Ela abre uma caixa onde você escreve **o que quer fazer**: "format document", "toggle word wrap", "change language mode". Quase tudo que o VS Code faz está ali, e você não precisa saber em qual menu.

E tem um bônus: do lado de cada comando, a Palette mostra **o atalho dele**. É assim que se aprende atalho sem decorar lista: você usa um comando pela Palette algumas vezes, vê o atalho ali do lado, e um dia passa a usar direto.

## Os atalhos que pagam o aluguel

Estes cobrem a maior parte do dia (no macOS, troque `Ctrl` por `Cmd`):

| Atalho | O que faz |
|---|---|
| `Ctrl + P` | Abre um arquivo pelo nome (digite só um pedaço: `cli` acha `src/cli.ts`) |
| `` Ctrl + ` `` | Abre e fecha o terminal integrado, já na pasta do projeto |
| `F12` | Vai pra definição da função ou variável sob o cursor |
| `F2` | Renomeia um símbolo no projeto inteiro |
| `Ctrl + D` | Seleciona a próxima ocorrência da palavra (repita pra pegar mais) |
| `Ctrl + Shift + F` | Procura um texto em todos os arquivos |

O `F2` merece atenção. Renomear com "buscar e substituir" é perigoso: trocar `nome` por `nomeCompleto` também transforma `sobrenome` em `sobrenomeCompleto`. O `F2` **entende o código**: muda só aquele símbolo, em todos os arquivos que o usam, e atualiza os `import`.

E o superpoder: o **multi-cursor**. `Alt + Clique` põe cursores extras, e o que você digita sai em todos ao mesmo tempo. Com `Ctrl + D` repetido, você seleciona cada ocorrência de uma palavra e edita todas juntas.

```text
Antes (5 linhas coladas de uma planilha):   Depois (10 segundos de multi-cursor):
ana                                          "ana",
bruno                                        "bruno",
carla                                        "carla",
```

Selecione as linhas, aperte `Shift + Alt + I` (um cursor no fim de cada linha selecionada), digite `",`, aperte `Home` e digite `"`. O que o exemplo mostrou: edição repetitiva em muitas linhas é trabalho de segundos, não de minutos.

Não tente decorar todos os atalhos. Pratique esses até virarem automáticos e acrescente um por vez, quando sentir falta.

## Configuração sua e configuração do projeto

O VS Code tem **dois níveis** de configuração, e entender isso evita muita briga em PR.

As de **usuário** (*User*) valem pra todos os projetos que você abrir. Ali vai o gosto pessoal: tema, tamanho da fonte, minimapa. As de **projeto** (*Workspace*) ficam em `.vscode/settings.json` dentro da pasta do projeto e valem só ali. Quando os dois definem a mesma coisa, **o do projeto ganha**. E como o arquivo está na pasta, ele vai pro Git, e o time inteiro trabalha com as mesmas regras.

```jsonc
// .vscode/settings.json — vai pro repositório
{
  "editor.formatOnSave": true,                           // formata toda vez que salva
  "editor.defaultFormatter": "esbenp.prettier-vscode",   // o formatador é o Prettier
  "files.autoSave": "onFocusChange"                      // salva ao trocar de arquivo ou janela
}
```

Ao lado dele, um `.vscode/extensions.json` faz o VS Code **sugerir** as extensões do projeto pra quem abrir a pasta:

```json
{ "recommendations": ["esbenp.prettier-vscode", "dbaeumer.vscode-eslint"] }
```

Pra isso funcionar, abra sempre **a pasta do projeto** (`File > Open Folder`, ou `code .` no terminal), não um arquivo solto. É pela pasta que o VS Code acha o `.vscode`. Pra editar as suas configurações de usuário em JSON, use a Palette: "Preferences: Open User Settings (JSON)".

> [!warning] Erro comum
> Ligar `editor.formatOnSave` junto com `"files.autoSave": "afterDelay"`. O VS Code **não formata** arquivos salvos pelo autosave com atraso, e você fica achando que o Prettier quebrou. Use `onFocusChange` (ou deixe o autosave desligado e salve com `Ctrl + S`). A configuração completa do Prettier está na nota do [[Formatter]].

## Depurar em vez de espalhar console.log

O `console.log` funciona, mas te obriga a adivinhar o que imprimir, rodar de novo, apagar depois. O **debugger** para o programa numa linha e mostra **todas** as variáveis naquele momento.

O jeito mais simples com Node: abra a Palette e rode "Debug: JavaScript Debug Terminal". Ele abre um terminal especial, e qualquer `node` (ou `npx tsx`) rodado ali para nos seus breakpoints.

```js
// total.js — deveria mostrar 230
const itens = [
  { nome: "Teclado", preco: 150 },
  { nome: "Mouse", preco: "80" },  // veio de um formulário, como texto
];
let total = 0;
for (const item of itens) {
  total += item.preco;             // clique à esquerda do número desta linha (ou F9)
}
console.log(total);                // mostra 15080
```

Com o breakpoint na linha do `+=`, rode `node total.js` no Debug Terminal. O programa para ali, e o painel **Variables** mostra `total` e `item`. Aperte `F5` pra continuar até a próxima parada, `F10` pra executar uma linha. Na segunda volta, você vê `total` virar `"15080"`, com aspas: `150 + "80"` concatenou texto em vez de somar.

O que o exemplo mostrou: o debugger responde "qual era o valor aqui?" sem você editar o código. A correção é converter na entrada: `total += Number(item.preco)`.

## Extensões, sem exagero

O VS Code começa enxuto e cresce com extensões (`Ctrl + Shift + X`). Pra JavaScript e TypeScript, quatro valem quase sempre: **ESLint**, que aponta bugs prováveis ([[Linter]]); **Prettier**, que formata ([[Formatter]]); **Error Lens**, que escreve o erro na própria linha em vez de esconder num sublinhado; e **GitLens**, que mostra quem mudou cada linha e quando. O Git em si já vem embutido: `Ctrl + Shift + G` mostra o que mudou e faz o commit (a nota de [[Git Básico]] explica o que acontece por trás).

Editor ficou lento? Quase sempre é extensão demais. Rode "Developer: Show Running Extensions" pela Palette pra ver quem pesa, ou "Help: Start Extension Bisect", que desliga metade das extensões por vez até achar a culpada. Se você trabalha com stacks diferentes, os **Profiles** guardam conjuntos separados de extensões e configurações (um "TypeScript", outro "Python") e você troca conforme o projeto.

> [!warning] Erro comum
> `code .` no terminal responde "command not found". O VS Code não está no PATH. No Windows, reinstale marcando "Add to PATH"; no macOS, rode "Shell Command: Install 'code' command in PATH" pela Palette. Depois, feche e abra o terminal.

## Resumo

- `Ctrl + Shift + P` acha qualquer comando e mostra o atalho dele de brinde.
- `Ctrl + P` abre arquivo, `F12` vai pra definição, `F2` renomeia com segurança, `Ctrl + D` e `Alt + Clique` editam várias ocorrências.
- `.vscode/settings.json` é a configuração do projeto: ganha da sua, vai pro Git e alinha o time.
- Breakpoint + JavaScript Debug Terminal mostram o valor de tudo, sem `console.log`.
- Abra a pasta, não o arquivo solto. Editor lento: extensão demais.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/editor/`.

**Desafio (30 min).** Monte um projeto de treino em `praticas/editor`, do jeito que um time configuraria. Abra a pasta com `code .`, crie `.vscode/settings.json` com formatação ao salvar pelo Prettier e `.vscode/extensions.json` recomendando Prettier e ESLint. Crie o `total.js` da nota, escrito bem bagunçado (tudo numa linha, espaços sobrando), salve e veja ele se arrumar. Depois ache o bug com breakpoint, sem usar `console.log`, e corrija. Por fim, renomeie `itens` pra `carrinho` com `F2`.

> [!todo] Pronto quando
> - salvar o `total.js` bagunçado deixa o código formatado sozinho;
> - você viu no painel Variables o momento em que `total` vira texto;
> - `node total.js` mostra `230`, e o `F2` trocou todas as ocorrências de `itens` de uma vez;
> - você fez tudo sem sair do VS Code (o terminal integrado conta).

> [!tip]- Dica
> Se salvar não formata, confira três coisas: a extensão Prettier está instalada, o `files.autoSave` não é `afterDelay`, e você abriu a **pasta** `praticas/editor`, não só o arquivo. O Debug Terminal fica na Palette, procurando por "JavaScript Debug Terminal".

> [!success]- Solução
> ```jsonc
> // praticas/editor/.vscode/settings.json
> {
>   "editor.formatOnSave": true,
>   "editor.defaultFormatter": "esbenp.prettier-vscode",
>   "files.autoSave": "onFocusChange"
> }
> ```
> ```json
> // praticas/editor/.vscode/extensions.json
> { "recommendations": ["esbenp.prettier-vscode", "dbaeumer.vscode-eslint"] }
> ```
> ```js
> // total.js corrigido
> const carrinho = [
>   { nome: "Teclado", preco: 150 },
>   { nome: "Mouse", preco: "80" },
> ];
> let total = 0;
> for (const item of carrinho) {
>   total += Number(item.preco); // converte texto em número antes de somar
> }
> console.log(total); // 230
> ```
> A configuração funciona porque fica na pasta do projeto e ganha das suas preferências. O erro mais comum é abrir só o arquivo (`code total.js`): o VS Code não acha o `.vscode` e nada do que você configurou vale.

## Me teste

> [!question]- Por que usar `F2` em vez de buscar e substituir pra renomear uma função?
> O `F2` entende o código e muda só aquele símbolo, em todos os arquivos que o usam, inclusive nos `import`. O substituir troca qualquer texto parecido, como `nome` dentro de `sobrenome`.

> [!question]- Você ligou `editor.formatOnSave` mas o arquivo não formata quando é salvo sozinho. O que checar?
> Se o `files.autoSave` está como `afterDelay`: nesse modo o VS Code não formata. Troque por `onFocusChange`. Confira também se há um formatador definido (`editor.defaultFormatter`) e a extensão instalada.

> [!question]- Como pausar um script Node numa linha pra ver o valor das variáveis?
> Marque um breakpoint clicando à esquerda do número da linha (ou `F9`), abra o "JavaScript Debug Terminal" pela Palette e rode o script ali. O programa para na linha e o painel Variables mostra os valores; `F5` continua e `F10` avança uma linha.

> [!question]- `code .` não é reconhecido no terminal. Como resolver?
> O VS Code não está no PATH. No Windows, reinstale marcando "Add to PATH"; no macOS, rode "Shell Command: Install 'code' command in PATH" pela Palette. Depois, reabra o terminal.

> [!question]+ Você quer que **só este projeto** use o Prettier ao salvar, pro time inteiro. Onde configurar?
> - a) Nas configurações de usuário (User)
> - b) Num Profile novo
> - c) Em `.vscode/settings.json`, dentro da pasta do projeto
> - d) Nas configurações da extensão do Prettier, globalmente
>
> > [!check]- Resposta
> > **c)** O `.vscode/settings.json` vale só pra aquela pasta, ganha das configurações de usuário e vai pro Git, então todo mundo do time recebe. A a) é a confusão comum: User vale pra todos os seus projetos e fica só no seu computador.

## Consulta rápida

| Atalho (Windows/Linux) | O que faz |
|---|---|
| `Ctrl + Shift + P` | Command Palette |
| `Ctrl + P` | Abre arquivo pelo nome |
| `` Ctrl + ` `` | Terminal integrado |
| `Ctrl + Shift + F` | Procura em todos os arquivos |
| `Ctrl + Shift + G` / `Ctrl + Shift + X` | Painel do Git / extensões |
| `F12` / `Shift + F12` | Vai pra definição / mostra onde é usado |
| `F2` | Renomeia o símbolo no projeto |
| `Ctrl + D` / `Alt + Clique` | Próxima ocorrência / cursor extra |
| `Shift + Alt + I` | Cursor no fim de cada linha selecionada |
| `Alt + ↑ / ↓` / `Shift + Alt + ↓` | Move a linha / duplica a linha |
| `Ctrl + /` | Comenta ou descomenta |
| `F9` / `F5` / `F10` | Breakpoint / continua / avança uma linha |

- [Documentação do VS Code](https://code.visualstudio.com/docs): a seção "Getting Started" tem vídeos curtos que valem muito, e a de "Debugging" mostra todos os jeitos de depurar.
- [Atalhos de teclado pra Windows (PDF)](https://code.visualstudio.com/shortcuts/keyboard-shortcuts-windows.pdf): imprima e deixe do lado do teclado por uma semana.

## Conexões

**Antes:** [[Terminal]] · **Depois:** [[Markdown]] · **Relacionados:** [[Formatter]], [[Linter]], [[Git Básico]]
