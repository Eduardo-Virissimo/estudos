---
tipo: nota
importancia: baixa
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Conventional Commits]]"
  - "[[Linter]]"
  - "[[Formatter]]"
proximo: "[[CI e CD com GitHub Actions]]"
relacionados:
  - "[[Entrada e Saída]]"
  - "[[Configurando um Projeto TypeScript]]"
  - "[[CI e CD com GitHub Actions]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Git Hooks

> [!abstract] Por que isso importa
> Você clona o projeto do time, faz o primeiro commit e o terminal recusa: "type may not be empty". Não é bug, é um hook. Quase todo projeto Node tem hooks que rodam lint, formatação e checagem de mensagem antes de cada commit. Você raramente vai criar do zero, mas precisa entender o que está acontecendo, e saber configurar no seu projeto de portfólio.

**Ao final, você consegue:**
- explicar o que um hook faz e por que um `exit 1` cancela o commit;
- configurar Husky, lint-staged e commitlint num projeto TypeScript;
- dizer por que hook não garante nada sozinho e onde a garantia de verdade fica.

## Um porteiro antes do commit

Um **hook** ("gancho") é um script que o Git roda sozinho num momento específico. Pense num porteiro: antes de o commit entrar, ele confere se está tudo certo. Se não estiver, barra.

| Hook | Quando roda | Uso típico |
|---|---|---|
| `pre-commit` | antes de criar o commit | lint, formatação, checar tipos |
| `commit-msg` | depois de escrever a mensagem | validar a mensagem |
| `pre-push` | antes de enviar | rodar os testes |

A regra que faz tudo funcionar é o **código de saída** ([[Entrada e Saída]]): se o script termina com código diferente de 0, o Git **cancela** a operação.

Todo repositório tem exemplos em `.git/hooks/*.sample`. Pra criar um, escreva o arquivo sem o `.sample`. Este recusa commits que adicionam um `console.log`:

```bash
#!/usr/bin/env bash
# Arquivo: .git/hooks/pre-commit (o #! precisa ser a PRIMEIRA linha)
# -U0 e '^+' olham só as linhas adicionadas no palco
if git diff --cached -U0 | grep '^+' | grep -q "console.log"; then
  echo "Tem console.log no commit. Remova ou use --no-verify se for de propósito."
  exit 1   # diferente de 0: o Git cancela o commit
fi
```

```bash
chmod +x .git/hooks/pre-commit   # sem permissão de execução, o hook não roda
```

O `git diff --cached` mostra o que está prestes a ser commitado. Se aparecer `console.log` numa linha nova, o script sai com `exit 1` e o commit é recusado.

> [!warning] Erro comum
> Hook que não roda e não avisa. As duas causas clássicas: faltou o `chmod +x`, ou o `#!/usr/bin/env bash` não está na primeira linha (um comentário antes dele já quebra). Você acha que o porteiro está lá, e a porta está aberta.

## Hooks pro time inteiro: Husky, lint-staged e commitlint

O hook manual tem um problema: a pasta `.git` **não vai pro repositório**. Cada pessoa teria que criar os hooks à mão. O **Husky** guarda os hooks numa pasta `.husky/`, que é versionada:

```bash
npm install -D husky
npx husky init   # cria .husky/pre-commit e o script "prepare": "husky" no package.json
```

O npm roda o script `prepare` sozinho a cada `npm install`. Então **quem clona e instala já ganha os hooks**. Cada hook vira um arquivo simples com os comandos.

Rodar o linter no projeto inteiro a cada commit fica lento. O **lint-staged** roda as ferramentas **só nos arquivos do commit**:

```bash
npm install -D lint-staged
```

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": "prettier --write"
  }
}
```

Essa chave vai no `package.json`: cada padrão de arquivo aponta pros comandos que rodam nele. E o `pre-commit` passa a chamar o lint-staged:

```bash
# .husky/pre-commit
npx lint-staged
npm run check   # checagem de tipos: precisa do projeto todo, mas é rápida
```

E o **commitlint** confere a mensagem contra os [[Conventional Commits]], no hook `commit-msg`:

```bash
npm install -D @commitlint/cli @commitlint/config-conventional
echo 'export default { extends: ["@commitlint/config-conventional"] };' > commitlint.config.js
echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg

git commit -m "ajustes"                          # recusado: subject/type may not be empty
git commit -m "fix: corrige filtro com acento"   # passa
```

Rode esses `echo` no Git Bash ou num terminal Linux/macOS. O `export default` funciona em projeto com `"type": "module"`, o padrão nos projetos novos.

> [!warning] Erro comum
> Hook lento é hook pulado. Se o `pre-commit` demora um minuto, em uma semana o time inteiro usa `--no-verify`. Mantenha em segundos (é pra isso que existe o lint-staged) e deixe testes pesados pro `pre-push` ou pra CI.

## O porteiro pode ser driblado

Qualquer pessoa pula os hooks:

```bash
git commit --no-verify -m "wip"   # ignora o pre-commit e o commit-msg
```

Isso existe pra emergências e rascunhos locais, e mostra o limite: hooks rodam **no computador de cada pessoa**, e cada pessoa pode desligar. O hook é a **primeira linha de defesa**: aviso rápido, antes de enviar. A **garantia** vem da CI ([[CI e CD com GitHub Actions|GitHub Actions]]) rodando as mesmas checagens em cada PR, com a `main` protegida exigindo que elas passem ([[Git Flow]]).

## Resumo

- Hook é um script que o Git roda num momento específico; saiu com código diferente de 0, a operação é cancelada.
- `pre-commit` pra lint e tipos, `commit-msg` pra mensagem, `pre-push` pra testes.
- `.git` não é versionado: o Husky guarda os hooks no projeto e instala via `prepare`.
- lint-staged deixa o hook rápido; hook pode ser pulado, a garantia é a CI.

## Pratique

**Onde fazer:** no repositório próprio `modelo-ts`, de [[Configurando um Projeto TypeScript]].

**Desafio (35 min).** No projeto de [[Configurando um Projeto TypeScript]] (ou num novo com `npm init -y` e `"type": "module"`), configure Husky, lint-staged e commitlint como na nota. Teste dois bloqueios: um commit com mensagem `"ajustes"` e um commit com erro de tipo. Depois clone o repositório em outra pasta, rode `npm install` e confirme que os hooks vieram junto.

> [!todo] Pronto quando
> - `git commit -m "ajustes"` é recusado e `git commit -m "chore: configura hooks"` passa;
> - um `const n: number = "texto"` no palco faz o commit falhar no `npm run check`;
> - no clone novo, depois do `npm install`, a mensagem `"ajustes"` também é recusada.

> [!tip]- Dica
> Se o clone não recusar nada, confira se o `package.json` tem `"prepare": "husky"` e se a pasta `.husky/` foi commitada.

> [!success]- Solução
> ```bash
> npm install -D husky lint-staged @commitlint/cli @commitlint/config-conventional
> npx husky init                                   # cria .husky/ e o "prepare"
> printf 'npx lint-staged\nnpm run check\n' > .husky/pre-commit
> echo 'export default { extends: ["@commitlint/config-conventional"] };' > commitlint.config.js
> echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
> # no package.json: "check": "tsc --noEmit" e a chave "lint-staged" da nota
> git add . && git commit -m "ajustes"             # recusado pelo commitlint
> git commit -m "chore: configura hooks"           # passa
>
> git clone . ../teste-hooks && cd ../teste-hooks && npm install
> echo "x" > a.txt && git add a.txt && git commit -m "ajustes"   # recusado também
> ```
> Funciona porque `.husky/` está no repositório e o `prepare` religa os hooks em cada `npm install`. O erro mais comum é o `npx husky init` sobrescrever o `pre-commit` com `npm test`: confira o conteúdo do arquivo.

No [[Gerenciador de Tarefas no Terminal]], a etapa 7 pede a suíte de testes rodando num hook antes de cada commit.

## Me teste

> [!question]- Como um hook `pre-commit` cancela um commit?
> Terminando com código de saída diferente de 0, como `exit 1`.

> [!question]- Por que usar Husky em vez de escrever direto em `.git/hooks`?
> Porque `.git/hooks` não vai pro repositório. O Husky guarda os hooks em `.husky/`, versionado, e o script `prepare` instala pra todo mundo no `npm install`.

> [!question]- O que o lint-staged resolve?
> A lentidão: ele roda lint e formatação só nos arquivos que estão no commit, não no projeto inteiro.

> [!question]+ O time tem um `pre-commit` que roda o linter. Isso garante código checado na `main`?
> - a) Sim, ninguém consegue commitar sem passar
> - b) Sim, desde que use Husky
> - c) Só se o hook estiver em `.git/hooks`
> - d) Não: dá pra pular com `--no-verify`; a garantia vem da CI com a `main` protegida
>
> > [!check]- Resposta
> > **d)** O hook roda na máquina de cada um e pode ser pulado. Ele dá aviso rápido; quem garante é a CI bloqueando o merge. A b) é a confusão comum: o Husky só distribui o hook, não impede o `--no-verify`.

## Consulta rápida

| Item | O que faz |
|---|---|
| `.git/hooks/pre-commit` | Hook manual (não versionado) |
| `npx husky init` | Cria `.husky/` e o `prepare` |
| `.husky/pre-commit` · `commit-msg` · `pre-push` | Roda antes do commit · valida a mensagem · antes do push |
| `npx lint-staged` | Ferramentas só nos arquivos do commit |
| `commitlint --edit "$1"` | Valida Conventional Commits |
| `git commit --no-verify` | Pula os hooks |

- [Pro Git: Git Hooks](https://git-scm.com/book/pt-br/v2/Customizando-o-Git-Hooks-do-Git): a lista oficial dos hooks e quando cada um roda, em português.

## Conexões

**Antes:** [[Conventional Commits]], [[Linter]], [[Formatter]] · **Depois:** [[CI e CD com GitHub Actions|GitHub Actions]] · **Relacionados:** [[Entrada e Saída]], [[Configurando um Projeto TypeScript]], [[CI e CD com GitHub Actions|CI/CD]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
