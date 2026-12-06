---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Branches, Merge e Conflitos]]"
proximo: "[[Desfazendo Mudanças (Reset e Revert)]]"
relacionados:
  - "[[Git Básico]]"
  - "[[Rebase e Cherry Pick]]"
  - "[[Agentes em Paralelo e Git Worktrees]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Stash

> [!abstract] Por que isso importa
> Você está com o filtro de prioridade pela metade, nada commitado, e chega a mensagem no chat do time: "urgente, o comando `add` quebrou na `main`". Commitar código que nem compila suja o histórico, e trocar de branch com tudo aberto pode levar o trabalho pela metade junto. O `git stash` resolve esse momento em dois comandos, e é algo que você vai usar toda semana.

**Ao final, você consegue:**
- guardar mudanças não commitadas (inclusive arquivos novos) e voltar a elas depois, sem perder nada;
- escolher entre `pop` e `apply` e manter a lista de stashes limpa;
- resolver um `pop` que deu conflito sem perder o stash.

## Guardar, trocar de branch, trazer de volta

O cenário, do jeito que acontece:

```bash
git switch feat/filtro
# ...metade do filtro feito, nada commitado...
git switch main
# error: Your local changes to the following files would be overwritten by checkout:
#         src/tarefas.ts
# Please commit your changes or stash them before you switch branches.
```

O Git recusa porque um arquivo que você mexeu também é diferente na `main`: trocar de branch apagaria o seu trabalho. A própria mensagem sugere a saída, *stash them*:

```bash
git stash push -m "filtro pela metade"  # guarda as mudanças e limpa a pasta
git switch main
# ...corrige o bug, commita, faz push...
git switch feat/filtro
git stash pop                           # traz de volta e tira da lista
```

Pense numa mesa de trabalho. O **stash** é uma gaveta: você joga nela tudo o que está espalhado, resolve a urgência com a mesa limpa e depois devolve tudo pro lugar.

Dê sempre um nome com `-m`. Um `git stash` puro funciona, mas fica registrado como "WIP on feat/filtro: a1b2c3d ...", e com três stashes você não sabe qual é qual.

> [!warning] Erro comum
> Achar que o Git sempre recusa a troca. Ele só recusa quando a troca **sobrescreveria** algo. Se os arquivos que você mexeu são iguais nas duas branches, o `git switch main` funciona e **leva as suas mudanças junto** pra `main`. Aí um `git commit -am "fix"` apressado mistura o filtro pela metade na correção urgente. Na dúvida, rode `git status` antes de trocar e guarde com stash.

> [!warning] Erro comum
> Dar `pop` na branch errada. O `pop` aplica as mudanças **onde você está agora**. Se você esquecer de voltar pra `feat/filtro`, o filtro pela metade cai dentro da `main`. Confira a branch antes.

## O arquivo novo que fica pra trás

Por padrão, o stash só guarda arquivos que o Git **rastreia**: os que já foram commitados alguma vez ou adicionados com `git add`. Um arquivo que você **acabou de criar** fica na pasta, sem aviso nenhum.

```bash
echo "mudança pela metade" >> app.txt   # arquivo rastreado, modificado
echo "novo" > filtro.ts                 # arquivo novo (untracked)

git stash push -m "sem -u"
git status          # filtro.ts continua aí: o stash não levou

git stash pop       # desfaz o teste
git stash push -u -m "com -u"
git status          # limpo de verdade
```

O **`-u`** (de *untracked*, "não rastreado") faz o stash levar também os arquivos novos. Sem ele, o `filtro.ts` iria com você pra `main` e poderia entrar no commit da correção. Na dúvida, use sempre `git stash push -u`.

## A lista de stashes

Dá pra guardar mais de uma coisa. Os stashes ficam numa lista, com o mais recente no topo (`stash@{0}`):

```bash
git stash list
# stash@{0}: On feat/filtro: filtro pela metade
# stash@{1}: On main: teste de cor

git stash show -p stash@{1}   # mostra o diff guardado
git stash apply stash@{1}     # aplica e MANTÉM na lista
git stash pop stash@{1}       # aplica e TIRA da lista
git stash drop stash@{1}      # apaga sem aplicar
```

A diferença entre `apply` e `pop`: o `pop` aplica e apaga; o `apply` aplica e deixa uma cópia, útil quando você quer a mesma mudança em duas branches.

> [!warning] Erro comum
> Usar o stash como arquivo morto. Você guarda uma coisa, depois outra, e uma semana depois ninguém sabe o que é o `stash@{3}` nem se ainda importa. Stash é pra interrupção de **minutos ou horas**. Trabalho que vale guardar por mais tempo vira um commit numa branch. E `drop` e `git stash clear` (apaga todos) não têm volta fácil.

## Quando o pop dá conflito

Se o código mudou desde que você guardou, o `pop` pode conflitar, como um merge. Resolva do mesmo jeito ([[Branches, Merge e Conflitos]]): edite os arquivos marcados e rode `git add`. O detalhe: com conflito, o `pop` **não tira** o stash da lista, por segurança. Depois de resolver e conferir, apague você mesmo:

```bash
git stash pop
# CONFLICT (content): Merge conflict in src/tarefas.ts
# The stash entry is kept in case you need it again.
# ...resolve o conflito...
git add src/tarefas.ts
git stash drop        # agora sim, tira da lista
```

Se o stash é antigo e o código andou demais, há um caminho mais tranquilo: `git stash branch feat/retomada stash@{0}` cria uma branch nova no commit onde você estava quando guardou e aplica o stash lá, sem conflito.

> [!info]- Aprofundamento: guardar só uma parte
> `git stash push -m "só o css" src/estilo.css` guarda só aquele arquivo. `git stash push -p` pergunta trecho por trecho o que guardar. E, pra interrupções longas, as [[Agentes em Paralelo e Git Worktrees|Git Worktrees]] abrem outra branch em outra pasta, sem precisar guardar nada.

## Resumo

- `git stash push -u -m "nome"` guarda tudo, inclusive arquivos novos; `git stash pop` traz de volta.
- Sem `-u`, arquivo novo fica pra trás e vai junto pra outra branch.
- O `pop` aplica onde você está: confira a branch antes.
- `pop` tira da lista; `apply` mantém. Com conflito, o `pop` também mantém: resolva e dê `drop`.
- Stash é pra interrupção curta; trabalho que importa vira commit numa branch.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/stash-lab`, fora do repositório de estudos (o desafio cria um repositório Git próprio).

**Desafio (20 min).** Simule a interrupção urgente em `~/lab/stash-lab`:

```bash
git init -b main ~/lab/stash-lab && cd ~/lab/stash-lab
echo "v1" > app.txt && git add . && git commit -m "feat: versão inicial"
git switch -c feat/x
echo "metade" >> app.txt && echo "novo" > novo.txt   # trabalho pela metade
```

Guarde tudo com um nome, vá pra `main`, faça um commit "fix: hotfix" mudando outro arquivo, volte e recupere o trabalho. Depois, crie dois stashes diferentes, inspecione o mais antigo com `show -p`, aplique só ele e apague o outro.

> [!todo] Pronto quando
> - na `main`, `git status` está limpo e o `novo.txt` não existe lá;
> - de volta na `feat/x`, o `app.txt` tem a linha "metade" e o `novo.txt` voltou;
> - no fim, `git stash list` não mostra nada.

> [!tip]- Dica
> O `novo.txt` é o teste: sem `-u`, ele aparece na `main`. Pra "aplicar só o mais antigo e apagar o outro", olhe os números no `git stash list` antes de cada comando, porque eles mudam quando um stash sai da lista.

> [!success]- Solução
> ```bash
> git stash push -u -m "feat x pela metade"
> git switch main
> echo "corrigido" > hotfix.txt && git add . && git commit -m "fix: hotfix"
> git status                      # limpo, sem novo.txt
> git switch feat/x
> git stash pop                   # app.txt e novo.txt de volta
>
> git stash push -u -m "primeiro" # stash@{0}
> echo "outra" >> app.txt
> git stash push -m "segundo"     # agora: {0} segundo, {1} primeiro
> git stash show -p stash@{1}     # o mais antigo
> git stash pop stash@{1}         # aplica e tira; "segundo" vira stash@{0}
> git stash drop stash@{0}        # apaga o outro
> git stash list                  # vazio
> ```
> O erro mais comum é esquecer que os números andam: depois do `pop stash@{1}`, o "segundo" continua `stash@{0}`, mas se você tivesse tirado o `{0}` primeiro, o antigo `{1}` viraria `{0}`.

## Me teste

> [!question]- Pra que serve o `git stash`?
> Guardar temporariamente mudanças não commitadas e deixar a pasta limpa, pra trocar de branch ou atender outra coisa, e recuperar depois com `pop`.

> [!question]- O `git switch main` funcionou mesmo com mudanças não commitadas. O que aconteceu com elas?
> Foram junto pra `main`. O Git só recusa a troca quando ela sobrescreveria algo; se os arquivos mexidos são iguais nas duas branches, as mudanças acompanham você.

> [!question]- O `pop` deu conflito. O que acontece com o stash e o que fazer?
> Ele continua na lista, por segurança. Resolva o conflito, rode `git add` nos arquivos e apague o stash com `git stash drop`.

> [!question]+ Você criou `novo.ts` (nunca adicionado) e rodou `git stash`. O que aconteceu com ele?
> - a) Foi pro stash junto com o resto
> - b) Foi apagado
> - c) Ficou na pasta, porque o stash ignora arquivo não rastreado por padrão
> - d) Foi commitado automaticamente
>
> > [!check]- Resposta
> > **c)** Por padrão o stash só guarda arquivos rastreados. A a) é o que quase todo mundo espera na primeira vez. Pra incluir os novos, use `git stash push -u`.

> [!question]+ Qual a diferença entre `git stash apply` e `git stash pop`?
> - a) `apply` aplica e mantém na lista; `pop` aplica e remove
> - b) `apply` só funciona com o stash mais recente
> - c) `pop` aplica e mantém; `apply` aplica e remove
> - d) Nenhuma, são sinônimos
>
> > [!check]- Resposta
> > **a)** O `pop` "tira da gaveta"; o `apply` aplica e deixa uma cópia. A c) é a inversão comum. E os dois aceitam qualquer stash da lista, como `stash@{1}`.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git stash push -m "nome"` | Guarda as mudanças rastreadas |
| `git stash push -u -m "nome"` | Guarda incluindo arquivos novos |
| `git stash list` | Lista os stashes |
| `git stash show -p stash@{n}` | Mostra o diff guardado |
| `git stash pop [stash@{n}]` | Aplica e remove |
| `git stash apply stash@{n}` | Aplica e mantém |
| `git stash drop stash@{n}` | Apaga um |
| `git stash branch <nome>` | Cria uma branch a partir do stash |

- [Documentação do git stash](https://git-scm.com/docs/git-stash): todas as opções, pra quando precisar de algo específico.

## Conexões

**Antes:** [[Branches, Merge e Conflitos]] · **Depois:** [[Desfazendo Mudanças (Reset e Revert)]] · **Relacionados:** [[Git Básico]], [[Rebase e Cherry Pick]], [[Agentes em Paralelo e Git Worktrees|Git Worktrees]]
