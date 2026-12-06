---
tipo: nota
importancia: baixa
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Branches, Merge e Conflitos]]"
  - "[[GitHub e Pull Requests]]"
proximo: "[[Git Hooks]]"
relacionados:
  - "[[Tags e Versionamento Semântico]]"
  - "[[CI e CD com GitHub Actions]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Git Flow

> [!abstract] Por que isso importa
> Numa entrevista, alguém pergunta: "vocês usavam Git Flow ou trunk-based?". E no primeiro dia de trabalho, o time te diz de qual branch sair e pra qual mandar o PR. Você não precisa decorar nenhum fluxo, mas precisa reconhecer os três mais comuns e saber por que a maioria dos times web prefere o mais simples.

**Ao final, você consegue:**
- trabalhar no GitHub Flow e proteger a `main` de um repositório seu;
- explicar as branches do Git Flow e por que um hotfix volta pra duas delas;
- dizer qual fluxo combina com cada tipo de projeto.

## GitHub Flow: o que você vai usar

Um **fluxo de branches** é o combinado do time: quais branches existem e por onde o código passa até a produção. O mais simples, e o mais usado em web, é o **GitHub Flow**:

```text
main   ●────●────●────●────●   (sempre pronta pra ir pro ar)
        \  /  \  /  \  /
         ●     ●     ●          (branches curtas, sempre com PR)
```

Você cria uma branch a partir da `main`, faz commits pequenos, abre o PR, espera revisão e testes automáticos ([[CI e CD com GitHub Actions|GitHub Actions]]) e faz o merge. Uma regra só sustenta tudo: **a `main` sempre funciona.** Correção urgente segue o mesmo caminho: branch `fix/...`, PR, merge.

Pra regra não depender da atenção de cada um, **proteja a `main`** no GitHub (Settings, em Branches ou Rulesets): exija PR antes do merge, exija que os checks passem e bloqueie push forçado. Sem isso, um `git push --force` acidental pode apagar o trabalho do time.

> [!warning] Erro comum
> Misturar estilos no botão de merge do PR. **Merge commit** mantém os commits da branch mais um commit de merge; **Squash and merge** transforma o PR inteiro em um commit só; **Rebase and merge** põe os commits em linha reta. Combine uma opção com o time e deixe só ela ligada no repositório.

## O Git Flow clássico

Criado por Vincent Driessen em 2010, o **Git Flow** tem cinco tipos de branch:

| Branch | Sai de | Volta pra | Papel |
|---|---|---|---|
| `main` | | | o que está em produção; cada merge ganha uma tag `vX.Y.Z` |
| `develop` | `main` | | onde as funcionalidades se juntam |
| `feature/*` | `develop` | `develop` | uma funcionalidade |
| `release/*` | `develop` | `main` **e** `develop` | congela a versão: só ajustes finais |
| `hotfix/*` | `main` | `main` **e** `develop` | bug urgente em produção |

O detalhe que cai em entrevista: **o hotfix volta pra duas branches.** O bug está em produção, então a correção sai da `main` e volta pra ela. Mas também precisa ir pra `develop`: senão a próxima versão, que sai da `develop`, traz o bug de volta.

```bash
git switch main && git switch -c hotfix/1.2.1
git commit -am "fix: corrige crash ao abrir arquivo vazio"

git switch main
git merge --no-ff hotfix/1.2.1           # --no-ff: sempre cria merge commit
git tag -a v1.2.1 -m "Hotfix: arquivo vazio"

git switch develop
git merge --no-ff hotfix/1.2.1           # a correção não pode se perder
git branch -d hotfix/1.2.1
git push origin main develop --follow-tags
```

Compare com o GitHub Flow: lá, a mesma correção é uma branch, um PR e um merge. O Git Flow **é bom** pra software com versões lançadas de tempos em tempos e às vezes mantidas em paralelo (app de celular, biblioteca com v1 e v2). **É pesado** pra sites e APIs com vários deploys por dia.

## Trunk-Based, e como escolher

No **Trunk-Based Development**, todo mundo junta código na `main` pelo menos uma vez por dia, com branches de horas. O que não está pronto entra **desligado** por uma **feature flag**:

```ts
if (flags.novoFiltro) mostrarNovoFiltro(); // em produção, mas invisível até ligar a flag
```

Exige testes automáticos fortes e disciplina. Pra escolher:

| Situação | Fluxo |
|---|---|
| Projeto pessoal, portfólio, time pequeno com deploy contínuo | GitHub Flow |
| Time experiente, CI forte, muitos deploys por dia | Trunk-Based |
| Versões lançadas e mantidas em paralelo | Git Flow |

## Resumo

- Nos seus projetos, use GitHub Flow: só a `main` e branches curtas com PR; a `main` sempre funciona.
- Proteja a `main`: exigir PR, exigir checks, bloquear force push.
- Git Flow: `main`, `develop`, `feature`, `release`, `hotfix`; o hotfix volta pra `main` e pra `develop`.
- Git Flow pra versões lançadas; Trunk-Based pra times com CI forte e feature flags.

## Pratique

**Onde fazer:** a proteção da `main` num repositório seu no GitHub (o `modelo-ts` serve); o hotfix num laboratório descartável, em `~/lab/gitflow`, fora do repositório de estudos (ele cria um repositório Git próprio).

**Desafio (25 min).** Num repositório seu no GitHub, configure a proteção da `main` exigindo PR e bloqueando force push. Tente um `git push` direto na `main` e veja a recusa. Depois, em `~/lab/gitflow`, simule um hotfix do Git Flow: crie `develop` a partir da `main`, faça um commit numa `hotfix/1.0.1` saída da `main` e junte nas duas com `--no-ff`, com tag `v1.0.1`.

> [!todo] Pronto quando
> - o push direto na `main` protegida é recusado com uma mensagem de regra (`protected branch` ou `rule violations`);
> - `git log --oneline --graph --all` mostra o hotfix entrando na `main` e na `develop`;
> - `git tag` lista `v1.0.1`.

> [!tip]- Dica
> Sem `--no-ff`, o merge na `main` pode virar fast-forward e o desenho não mostra a branch de hotfix.

> [!success]- Solução
> ```bash
> mkdir -p ~/lab/gitflow && cd ~/lab/gitflow && git init -b main
> echo "v1" > app.txt && git add . && git commit -m "feat: versão inicial"
> git switch -c develop
> echo "novidade" >> app.txt && git commit -am "feat: novidade em desenvolvimento"
>
> git switch main && git switch -c hotfix/1.0.1
> echo "corrigido" > fix.txt && git add fix.txt && git commit -m "fix: corrige bug em produção"
> git switch main && git merge --no-ff hotfix/1.0.1 -m "Merge hotfix/1.0.1"
> git tag -a v1.0.1 -m "Hotfix 1.0.1"
> git switch develop && git merge --no-ff hotfix/1.0.1 -m "Merge hotfix/1.0.1 na develop"
> git branch -d hotfix/1.0.1
> git log --oneline --graph --all
> ```
> O erro mais comum é esquecer o merge na `develop`: o bug some da produção e volta na próxima release.

## Me teste

> [!question]- Qual a regra central do GitHub Flow?
> A `main` sempre funciona: tudo entra por PR revisado e testado, então ela pode ir pra produção a qualquer momento.

> [!question]- Quando o Git Flow faz sentido?
> Quando o software é lançado em versões de tempos em tempos, às vezes com várias mantidas em paralelo, como apps de celular e bibliotecas.

> [!question]- O que é uma feature flag no Trunk-Based?
> Uma chave que deixa código não terminado entrar na `main` e ir pra produção desligado, invisível pro usuário até alguém ligar.

> [!question]+ No Git Flow, de onde sai e pra onde volta um hotfix?
> - a) Sai da `develop` e volta só pra `develop`
> - b) Sai de uma `feature` e volta pra `main`
> - c) Sai da `main` e volta pra `main` e pra `develop`
> - d) Sai da `main` e volta só pra `main`
>
> > [!check]- Resposta
> > **c)** O bug está em produção, então sai da `main`, e volta pras duas pra correção não sumir na próxima release. A d) é o erro comum: sem voltar pra `develop`, o bug reaparece.

## Conexões

**Antes:** [[Branches, Merge e Conflitos]], [[GitHub e Pull Requests]] · **Depois:** [[Git Hooks]] · **Relacionados:** [[Tags e Versionamento Semântico]], [[CI e CD com GitHub Actions|GitHub Actions]], [[CI e CD com GitHub Actions|CI/CD]]
