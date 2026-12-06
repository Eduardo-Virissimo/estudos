---
tipo: nota
importancia: alta
tempo: 55 min
revisao: 15 min
pre-requisitos:
  - "[[Terminal]]"
proximo: "[[Linter]]"
relacionados:
  - "[[Node.js]]"
  - "[[Tags e Versionamento Semântico]]"
  - "[[Configurando um Projeto TypeScript]]"
  - "[[Auditoria de Dependências]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Gerenciador de Pacotes

> [!abstract] Por que isso importa
> No primeiro dia num time, você clona o repositório e roda `npm install`. Na primeira semana, alguém diz "na minha máquina funciona" e a causa é uma versão diferente de pacote. Na primeira entrevista, perguntam a diferença entre `dependencies` e `devDependencies`. Entender o que o npm faz com o `package.json` e o lockfile resolve as três situações.

**Ao final, você consegue:**
- ler um `package.json` e dizer quais versões de cada pacote ele aceita;
- clonar um projeto e deixá-lo rodando com os comandos e arquivos certos, sem subir `node_modules` pro Git;
- escolher entre `npm install` e `npm ci` e entre `dependencies` e `devDependencies` sabendo o porquê.

## Pra que serve um gerenciador de pacotes

Você precisa mostrar "há 3 dias" ao lado de uma data. Dá pra escrever do zero (diferença em milissegundos, plural, meses, fuso...) ou usar uma biblioteca que milhões de pessoas já testaram, como a `date-fns`. Projeto de verdade é montado em cima de **pacotes**: código pronto pra validar dados, lidar com datas, criar servidores.

Só que pacotes têm versões e dependem de outros pacotes, que dependem de outros. Alguém precisa baixar tudo isso, na versão certa, em cada máquina onde o projeto roda. Esse alguém é o **gerenciador de pacotes**: no ecossistema [[Node.js]], o **npm**, que já vem com o Node.

```bash
npm init -y              # cria o package.json do projeto
npm install date-fns     # baixa o pacote e anota no package.json
```

```js
import { formatDistanceToNow, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";

const data = subDays(new Date(), 3);  // três dias atrás
console.log(formatDistanceToNow(data, { addSuffix: true, locale: ptBR })); // "há 3 dias"
```

Duas linhas de terminal e você tem uma biblioteca inteira. O resto da nota é sobre o que essas duas linhas mexeram no seu projeto.

## A lista de compras e o recibo

O `package.json` é o **manifesto**: a lista de compras do projeto, com o que ele precisa e quais versões aceita.

```json
{
  "name": "meu-projeto",
  "type": "module",
  "dependencies": {
    "date-fns": "^4.1.0"
  },
  "devDependencies": {
    "prettier": "^3.3.0"
  }
}
```

O `^` quer dizer que `^4.1.0` **não é uma versão exata**, é um intervalo. As versões seguem o [[Tags e Versionamento Semântico|SemVer]], `MAJOR.MINOR.PATCH`: MAJOR muda quando algo quebra, MINOR quando entra recurso novo, PATCH quando corrige bug. O `^` aceita MINOR e PATCH novos (qualquer `4.x.x` a partir de `4.1.0`); o `~` aceita só PATCH (`4.1.x`).

Aí mora o problema. Você instala hoje e pega a `4.1.0`. Um colega instala daqui a um mês e pega a `4.2.0`, que saiu nesse meio tempo. Duas máquinas, duas versões, e um bug que só aparece numa delas.

Quem resolve isso é o **lockfile**, o `package-lock.json`. Se o manifesto é a lista de compras, o lockfile é o **recibo**: anota a versão **exata** de cada pacote instalado, inclusive das dependências das dependências. Quando outra pessoa roda `npm install`, o npm segue o recibo e todo mundo fica com as mesmas versões.

| Arquivo | Diz | Quem escreve |
|---|---|---|
| `package.json` | o que você quer (intervalos) | você, ou o `npm install pacote` |
| `package-lock.json` | o que foi instalado (exato) | o npm, sozinho |

> [!warning] Erro comum
> Apagar o `package-lock.json` pra "resolver" um problema de instalação. Funciona na hora, mas sem ele cada pessoa volta a instalar versões diferentes e o "na minha máquina funciona" volta junto. Leia a mensagem de erro antes: ela costuma dizer qual pacote exige qual versão.

## O que o programa precisa, e o que só você precisa

O `package.json` tem duas listas porque nem todo pacote é igual. As **`dependencies`** são o que o programa precisa **pra rodar**: um servidor precisa do `express`, o exemplo das datas precisa do `date-fns`. As **`devDependencies`** são o que **você** precisa pra programar: o [[Linter]], o [[Formatter]], o TypeScript, as ferramentas de teste.

```bash
npm install date-fns     # vai pra dependencies
npm install -D prettier  # -D (--save-dev) manda pra devDependencies
```

A separação aparece no deploy: lá é comum instalar com `npm ci --omit=dev`, que pula as `devDependencies`. O servidor não precisa do Prettier pra rodar, e cada pacote a menos é menos coisa pra baixar e menos código de terceiros em produção.

## O que vai pro Git, e como clonar um projeto

Depois do `npm install` aparece a pasta `node_modules`, onde os pacotes ficam de verdade. Ela é **enorme** (centenas de megabytes é comum) e pode ser recriada a qualquer momento a partir do manifesto e do lockfile. A regra:

```gitignore
# .gitignore
node_modules/
```

`package.json` e `package-lock.json` **vão** pro Git; `node_modules/` **não vai**. Com isso, deixar o projeto de outra pessoa rodando é uma receita curta:

```bash
git clone https://github.com/usuario/projeto.git
cd projeto
npm install      # recria o node_modules a partir do package.json e do lockfile
npm start        # roda o script "start" do package.json
```

O `package.json` também guarda os **scripts**, os atalhos do projeto. Ninguém precisa decorar comando: é abrir o arquivo e ler.

```json
{
  "scripts": {
    "start": "node index.js",
    "lint": "eslint .",
    "format": "prettier --write ."
  }
}
```

Você roda com `npm run lint`. Só `start` e `test` dispensam o `run`. E pra rodar a ferramenta de um pacote sem criar script, existe o `npx`: `npx prettier --check .` usa a versão instalada no projeto, ou baixa uma na hora se não houver.

> [!warning] Erro comum
> Subir `node_modules` pro Git porque esqueceu o `.gitignore`. O repositório fica gigante e cheio de arquivo que não é seu. Se já aconteceu, crie o `.gitignore` e rode `git rm -r --cached node_modules` pra tirar a pasta do Git sem apagá-la do disco.

## npm install no dia a dia, npm ci na automação

Os dois instalam dependências, e a diferença entre eles é a diferença entre manifesto e lockfile.

O **`npm install`** é o do dia a dia. Instala e, se precisar, **atualiza o lockfile**: quando você adiciona um pacote novo, por exemplo.

O **`npm ci`** (*clean install*) é pra CI e servidores. Ele apaga o `node_modules`, instala **exatamente** o que está no lockfile e **falha** se o lockfile não bater com o `package.json`. É rígido de propósito: na automação você quer testar exatamente o que está no repositório, sem atualização surpresa.

## Pacote é código de um estranho

Todo pacote que você instala é **código de outra pessoa rodando na sua máquina**. Na maioria das vezes, tudo bem. Mas existem pacotes maliciosos publicados com nomes quase iguais aos famosos, esperando um erro de digitação. Antes de instalar, confira se o nome está certo, se o pacote é popular e se foi atualizado recentemente. E rode `npm audit` de vez em quando: ele lista vulnerabilidades conhecidas nas suas dependências.

> [!info]- Aprofundamento: outras linguagens e o ambiente virtual do Python
> A ideia de manifesto e lockfile vale em todo lugar: pip, uv e poetry no Python, Maven e Gradle no Java, Cargo no Rust, Composer no PHP. No ecossistema Node, `pnpm` e `yarn` são alternativas ao npm com os próprios lockfiles. O Python tem uma particularidade: por padrão instala pacotes no computador inteiro, e por isso cada projeto ganha um **ambiente virtual** (`python -m venv .venv`), uma pasta isolada só com os pacotes dele. E não confunda com `winget`, `apt` e `brew`: esses instalam **programas** no sistema (Git, Node), não bibliotecas de um projeto.

## Resumo

- `package.json` diz o que você quer (intervalos); `package-lock.json` diz o que foi instalado (exato). Os dois vão pro Git; `node_modules` não.
- `^4.1.0` aceita qualquer `4.x.x` a partir dela; `~4.1.0` aceita só `4.1.x`.
- `dependencies` é o que o programa precisa pra rodar; `devDependencies` (`-D`) é o que você precisa pra programar.
- `npm install` no dia a dia; `npm ci` na CI, que segue o lockfile à risca e falha se ele não bater.
- Nunca apague o lockfile pra "resolver" problema: leia o erro.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/quando`, fora do repositório de estudos (o desafio cria um projeto npm com dependências próprias).

**Desafio (35 min).** Transforme o exemplo das datas num comando de terminal de verdade, igual aos que você instala do npm. Em `~/lab/quando`, crie um projeto com `date-fns` como dependência e `prettier` como dependência de desenvolvimento, e um `index.js` que recebe uma data (`quando 2026-01-15`) e imprime a distância até hoje em português. Configure o `package.json` pra que, depois de `npm link`, o comando `quando` funcione de qualquer pasta. Por fim, simule a CI: apague o `node_modules` e reinstale com `npm ci`.

> [!todo] Pronto quando
> - num terminal novo, em outra pasta, `quando 2026-01-15` imprime algo como `há 10 meses`;
> - `quando` sem argumento ou com data inválida mostra o jeito de usar e sai com código `1`;
> - `date-fns` aparece em `dependencies` e `prettier` em `devDependencies`;
> - depois de apagar o `node_modules`, `npm ci` recria tudo e o comando volta a funcionar;
> - `git status` não mostra o `node_modules`.

> [!tip]- Dica
> O campo `"bin"` do `package.json` liga o nome do comando ao arquivo. E o arquivo precisa começar com `#!/usr/bin/env node`, a mesma ideia do shebang do [[Bash]].

> [!success]- Solução
> ```bash
> mkdir -p ~/lab/quando && cd ~/lab/quando
> npm init -y
> npm install date-fns
> npm install -D prettier
> npm pkg set type=module bin.quando=./index.js   # ESM + nome do comando
> echo "node_modules/" > .gitignore
> ```
> ```js
> #!/usr/bin/env node
> // index.js: imprime a distância entre uma data e hoje
> import { formatDistanceToNow } from "date-fns";
> import { ptBR } from "date-fns/locale";
>
> const entrada = process.argv[2];
> const data = new Date(entrada ?? "");
> if (Number.isNaN(data.getTime())) {        // sem argumento ou data inválida
>   console.error("Uso: quando AAAA-MM-DD");
>   process.exit(1);
> }
> console.log(formatDistanceToNow(data, { addSuffix: true, locale: ptBR }));
> ```
> ```bash
> npm link                    # registra o comando "quando" no sistema
> cd ~ && quando 2026-01-15
> cd ~/lab/quando && rm -rf node_modules && npm ci && quando 2026-01-15
> ```
> Funciona porque o `"bin"` diz ao npm qual arquivo vira comando, e o `npm link` coloca esse comando no PATH. O erro mais comum é esquecer o `"type": "module"`: o Node trata o arquivo como CommonJS e reclama do `import`.

No [[Gerenciador de Tarefas no Terminal]], o extra "comando global" segue exatamente este caminho de `"bin"` e `npm link`.

## Me teste

> [!question]- Qual a diferença entre `package.json` e `package-lock.json`?
> O `package.json` lista as dependências e as faixas de versão aceitas; quem escreve é você. O lockfile registra a versão exata instalada de cada pacote, inclusive das dependências das dependências; quem escreve é o npm.

> [!question]- O que vai pro Git: `package.json`, `package-lock.json`, `node_modules`?
> Os dois primeiros vão. O `node_modules` não: entra no `.gitignore`, porque é enorme e pode ser recriado com `npm install` a partir dos outros dois.

> [!question]- Dê um exemplo de dependência de produção e um de desenvolvimento, e diga como instalar cada uma.
> Produção: `express` ou `date-fns`, que o programa usa rodando (`npm install pacote`). Desenvolvimento: `prettier` ou `eslint`, que só ajudam a programar (`npm install -D pacote`).

> [!question]- Um colega sugere apagar o lockfile porque a instalação falhou. O que você responde?
> Que isso esconde o problema e traz outro: sem lockfile, cada máquina instala versões diferentes. O certo é ler o erro, que costuma dizer qual pacote exige qual versão, e atualizar o pacote mais antigo.

> [!question]+ O `package.json` tem `"date-fns": "^4.1.0"`. Qual versão o `npm install` pode instalar?
> - a) Só a `4.1.0`
> - b) `4.1.9`, mas não `4.2.0`
> - c) Qualquer uma, até a `5.2.0`
> - d) `4.6.0`, mas não `5.0.0`
>
> > [!check]- Resposta
> > **d)** O `^` aceita MINOR e PATCH novos, mas nunca muda o MAJOR. A b) é a confusão mais comum: quem trava no MINOR (`4.1.x`) é o `~`.

> [!question]+ No pipeline de CI, qual comando instala as dependências?
> - a) `npm install`, porque atualiza o lockfile se precisar
> - b) `npm ci`, porque instala exatamente o lockfile e falha se ele não bater
> - c) `npm update`, pra pegar as versões mais novas
> - d) `npx install`
>
> > [!check]- Resposta
> > **b)** O `npm ci` apaga o `node_modules`, instala exatamente o lockfile e falha se ele não bate com o `package.json`: a CI testa o mesmo que você. A a) é o erro comum: atualizar o lockfile no meio da CI é justamente a surpresa que se quer evitar.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `npm init -y` | Cria o `package.json` |
| `npm install` | Instala as dependências do projeto |
| `npm install pacote` / `-D pacote` | Adiciona um pacote / como dependência de dev |
| `npm uninstall pacote` | Remove um pacote |
| `npm ci` | Instalação limpa, exatamente o lockfile |
| `npm run nome` | Roda um script do `package.json` |
| `npm outdated` | Mostra o que tem versão nova |
| `npm audit` | Lista vulnerabilidades conhecidas |
| `npx ferramenta` | Roda a ferramenta de um pacote |

- [Documentação do npm](https://docs.npmjs.com): referência de cada comando e de cada campo do `package.json`.
- [Especificação do SemVer](https://semver.org/lang/pt-BR/): em português, cabe numa leitura de dez minutos.

## Conexões

**Antes:** [[Terminal]] · **Depois:** [[Linter]] · **Relacionados:** [[Node.js]], [[Tags e Versionamento Semântico]], [[Configurando um Projeto TypeScript]], [[Auditoria de Dependências]]
