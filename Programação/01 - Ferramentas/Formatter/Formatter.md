---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Gerenciador de Pacotes]]"
proximo: "[[Regex]]"
relacionados:
  - "[[Git Básico]]"
  - "[[Linter]]"
  - "[[VS Code]]"
  - "[[Git Hooks]]"
  - "[[Conventional Commits]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Formatter

> [!abstract] Por que isso importa
> Você abre um pull request pra corrigir um bug de uma linha, e o revisor vê **duzentas linhas mudadas**: o seu editor trocou aspas e espaços do arquivo inteiro ao salvar. A linha que importa some no meio do ruído. Um formatter configurado no repositório acaba com isso, e com as discussões de estilo em code review, de uma vez.

**Ao final, você consegue:**
- configurar o Prettier num projeto pra formatar todo arquivo ao salvar no VS Code;
- deixar a configuração no repositório pra que o time inteiro formate igual;
- formatar um projeto antigo num commit separado e travar a CI quando algo chegar fora do padrão.

## Forma, não conteúdo

Um **formatter** reescreve espaços, aspas, quebras de linha e ponto e vírgula num padrão fixo e **nunca muda o que o código faz**. Em JavaScript e TypeScript, o padrão de mercado é o **Prettier**.

```js
// Antes
const soma = (a,b)=>{return a+b}
if(x==1){console.log('ok')}

// Depois do Prettier (configuração padrão)
const soma = (a, b) => {
  return a + b;
};
if (x == 1) {
  console.log("ok");
}
```

Ficou legível, mas repare: o `==` continua lá. Em JavaScript, `==` converte tipos antes de comparar e quase sempre o certo é `===`. O formatter nem pisca, porque **ele não corrige erros**. Isso é trabalho do [[Linter]]. A divisão que vale fixar: formatter cuida da forma, linter cuida do conteúdo.

Outras linguagens têm o seu: Black ou Ruff em Python, `gofmt` em Go, `rustfmt` em Rust. A ideia é a mesma.

## Formatar ao salvar e esquecer

Se você precisa lembrar de rodar o formatter, um dia esquece. O certo é o editor formatar **toda vez que você salva**. Instale o Prettier no projeto, com a versão fixa:

```bash
npm install --save-dev --save-exact prettier   # vai pro devDependencies, sem ^ na versão
```

No [[VS Code]], instale a extensão Prettier e crie `.vscode/settings.json` no projeto:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

Agora você escreve do jeito que sair, aperta `Ctrl + S` e o código se arruma. A versão fixa (`--save-exact`) importa: versões diferentes do Prettier às vezes formatam um pouco diferente, e aí o diff de ruído volta pela porta dos fundos.

> [!warning] Erro comum
> Salvar e nada acontecer. As suspeitas, nesta ordem: falta o `editor.defaultFormatter` (o VS Code não sabe qual usar), a extensão não está instalada, o arquivo está no `.prettierignore`, ou há um erro de sintaxe que impede o Prettier de entender o código. Abra a aba Output do VS Code e escolha "Prettier" na lista: o motivo aparece lá.

## A configuração mora no repositório

Se cada pessoa configurar o Prettier no próprio editor, cada uma formata de um jeito e o problema do PR volta. Por isso a configuração vai num `.prettierrc` **versionado no Git**:

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "printWidth": 100
}
```

Ela é pequena de propósito. O Prettier é **opinativo**: tem poucas opções justamente pra ninguém reabrir a discussão de "tab ou espaço". O time escolhe uma vez e a conversa acaba. Junto, um `.prettierignore` pula o que não é código seu:

```text
dist
build
coverage
```

Pelo terminal, dois comandos cobrem o resto. Coloque-os como scripts no `package.json`:

```json
{
  "scripts": {
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

O `--write` formata o projeto inteiro. O `--check` **só confere**, sem mudar nada, e sai com erro se algum arquivo estiver fora do padrão. É ele que vai na **CI** (o robô que roda verificações a cada push): código mal formatado nem chega na branch principal.

## Ligando num projeto que já existe

Num projeto antigo, o primeiro `npm run format` muda **centenas de arquivos**. Tudo bem, desde que vá num **commit só dele**, sem nenhuma mudança de lógica:

```bash
npm run format
git add -A
git commit -m "style: formata o projeto com Prettier"   # prefixo style do Conventional Commits
```

Se você misturar isso com uma correção de bug, ninguém acha a correção no meio das mil linhas reformatadas, nem você daqui a seis meses usando `git blame`.

> [!warning] Erro comum
> ESLint e Prettier brigando: um formata de um jeito, o outro reclama daquele jeito. A solução é instalar o `eslint-config-prettier`, que desliga as regras de estilo do ESLint que fazem o mesmo trabalho do formatter. O linter fica só com o conteúdo.

> [!info]- Aprofundamento: formatar só o que vai no commit
> Em projeto grande, rodar o Prettier em tudo a cada commit é lento. O `lint-staged`, chamado por um [[Git Hooks|hook]] de pre-commit, formata só os arquivos que estão no `git add`. É a configuração mais comum em times que usam Prettier.

## Resumo

- O formatter muda só a aparência, nunca o comportamento, e não corrige bug: isso é o linter.
- Formatar ao salvar no editor, e você nunca mais pensa em formatação.
- `.prettierrc`, `.prettierignore` e a versão exata do Prettier vão pro repositório.
- `--write` formata, `--check` só confere e é o que roda na CI.
- Formatação de projeto antigo vai num commit separado, só dela.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/formatter`, fora do repositório de estudos (o desafio cria um projeto npm e um repositório Git próprios).

**Desafio (25 min).** Você entrou num projeto sem padrão de formatação. Crie `~/lab/formatter`, rode `npm init -y` e crie `src/app.js` bem bagunçado (tudo numa linha, aspas misturadas, sem espaços). Faça um commit assim mesmo, como se fosse o código antigo. Depois configure o Prettier do jeito do time: instalação com versão fixa, `.prettierrc`, `.prettierignore`, os scripts `format` e `format:check` e o formatar ao salvar do VS Code. Por fim, formate o projeto num commit separado.

> [!todo] Pronto quando
> - `npm run format:check` passa sem nenhum aviso;
> - você bagunça uma linha de `src/app.js` sem salvar pelo editor e o `format:check` falha, citando o arquivo;
> - salvar o arquivo no VS Code arruma a linha sozinho;
> - `git log --oneline` mostra a formatação num commit `style:` só dela.

> [!tip]- Dica
> Bagunce o arquivo por fora do VS Code (com `echo` no terminal, por exemplo) pra testar o `--check`; se editar no VS Code, o formatar ao salvar conserta antes de você conferir.

> [!success]- Solução
> ```bash
> cd ~/lab/formatter
> npm install --save-dev --save-exact prettier
> echo '{ "semi": true, "singleQuote": false, "tabWidth": 2 }' > .prettierrc
> printf 'node_modules\ndist\n' > .prettierignore
> npm pkg set scripts.format="prettier --write ." scripts.format:check="prettier --check ."
> mkdir -p .vscode   # e cole o settings.json da nota dentro de .vscode/settings.json
>
> npm run format                       # formata tudo
> git add -A
> git commit -m "style: configura e aplica o Prettier"
>
> echo "const x={a:1}" >> src/app.js   # bagunça por fora do editor
> npm run format:check                 # falha e cita src/app.js
> ```
> Funciona porque a configuração inteira está em arquivos do projeto: quem clonar o repositório formata igual. O erro mais comum é esquecer o `editor.defaultFormatter`: com mais de um formatter instalado, o VS Code não escolhe sozinho e o salvar não formata.

## Me teste

> [!question]- Qual a diferença entre formatter e linter?
> O formatter cuida da aparência (espaços, aspas, quebras de linha) sem mudar o comportamento. O linter aponta problemas de conteúdo e bugs prováveis, como variável não usada ou `==` no lugar de `===`.

> [!question]- Por que a configuração do Prettier vai pro repositório, e não só pro seu editor?
> Pra todo mundo do time formatar igual. Com configurações diferentes, cada pessoa que salva um arquivo reformata o trabalho da outra e os diffs viram ruído.

> [!question]- Por que formatar um projeto antigo num commit separado?
> Pra não misturar mudança de estilo com mudança de lógica. A revisão e o `git blame` continuam mostrando onde a lógica mudou de verdade.

> [!question]+ O que `npx prettier --check .` faz?
> - a) Formata todos os arquivos do projeto
> - b) Formata só os arquivos que estão no `git add`
> - c) Aponta bugs prováveis, como `==` no lugar de `===`
> - d) Confere se tudo está formatado, sem alterar nada, e falha se não estiver
>
> > [!check]- Resposta
> > **d)** O `--check` só confere, por isso é o que vai na CI. Quem formata é o `--write`, a confusão mais comum. E a c) é trabalho do linter.

> [!question]+ Qual destas coisas é trabalho do formatter, e não do linter?
> - a) Avisar que uma variável foi declarada e nunca usada
> - b) Trocar aspas simples por duplas e quebrar linhas longas
> - c) Proibir `==` no lugar de `===`
> - d) Detectar um `await` esquecido
>
> > [!check]- Resposta
> > **b)** O formatter só mexe na aparência. As outras opções mudam ou analisam o que o código faz: são regras de qualidade, trabalho do linter.

## Consulta rápida

| Comando / arquivo | O que faz |
|---|---|
| `npm i -D -E prettier` | Instala o Prettier com versão fixa |
| `npx prettier --write .` | Formata todos os arquivos suportados |
| `npx prettier --check .` | Só confere; falha se algo estiver fora do padrão |
| `.prettierrc` | Configuração do time |
| `.prettierignore` | O que não deve ser formatado |
| `"editor.formatOnSave": true` | VS Code formata ao salvar |

- [Documentação do Prettier](https://prettier.io/docs/): curta e direta; a página "Rationale" explica por que ele tem tão poucas opções.

## Conexões

**Antes:** [[Gerenciador de Pacotes]] · **Depois:** [[Regex]] · **Relacionados:** [[Git Básico]], [[Linter]], [[VS Code]], [[Git Hooks]], [[Conventional Commits]]
