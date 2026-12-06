---
tipo: nota
importancia: media
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Branches, Merge e Conflitos]]"
proximo: "[[Stash]]"
relacionados:
  - "[[GitHub e Pull Requests]]"
  - "[[Desfazendo Mudanças (Reset e Revert)]]"
  - "[[Conventional Commits]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Rebase e Cherry Pick

> [!abstract] Por que isso importa
> Você abre um PR e o revisor comenta: "atualiza com a main e limpa esses commits de wip antes de eu revisar". Muitos times pedem isso, e a ferramenta é o rebase. Na semana seguinte, um bug corrigido na sua branch precisa ir pra produção agora, sem o resto da funcionalidade: aí entra o cherry-pick. Saber usar os dois, e saber quando **não** usar, evita o tipo de estrago no histórico que atrapalha o time inteiro.

**Ao final, você consegue:**
- atualizar a sua branch com a `main` usando rebase, resolvendo conflitos com `--continue` ou desistindo com `--abort`;
- transformar commits "wip" e "corrige typo" em commits limpos com `git rebase -i` antes de abrir o PR;
- levar um único commit de uma branch pra outra com `git cherry-pick`.

## Merge trança, rebase deixa em linha reta

O cenário: você fez os commits `C` e `D` na sua branch `feat/filtro`, e enquanto isso a `main` ganhou o `E`.

```text
          C ── D   ← feat/filtro
         /
A ── B ── E        ← main
```

Pra trazer o `E`, você já conhece o merge ([[Branches, Merge e Conflitos]]). Ele cria um commit de merge `M` que junta as duas linhas. Preserva a história exatamente como aconteceu, mas o desenho fica trançado:

```text
          C ── D ── M   ← feat/filtro
         /         /
A ── B ── E ───────
```

O **rebase** faz outra coisa: tira os seus commits do caminho, move a branch pra cima do `E` e reaplica os seus commits, um por um:

```text
A ── B ── E ── C' ── D'   ← feat/filtro
```

Linha reta, como se você tivesse começado o trabalho agora, a partir da `main` mais nova. Mas repare nos apóstrofos. `C'` e `D'` **não são** os mesmos `C` e `D`: são commits **novos**, com o mesmo conteúdo e **hashes diferentes**. Guarde esse detalhe: a regra mais importante da nota sai dele.

```bash
git switch feat/filtro
git fetch origin            # baixa a main mais nova do GitHub
git rebase origin/main      # reaplica seus commits em cima dela
```

## Conflito no meio do rebase

O rebase reaplica commit por commit, então ele pode parar **em cada commit** que conflitar. Você resolve igual a um merge:

```bash
# edite os arquivos marcados com <<<<<<< e >>>>>>>, depois:
git add src/filtro.ts
git rebase --continue   # segue pro próximo commit
git rebase --abort      # ou desiste: tudo volta como era antes do rebase
```

Ficar parado no meio assusta, porque você está "entre dois lugares". Duas coisas te mantêm seguro: o `git status` sempre diz em que commit você está e o que falta, e o `--abort` desfaz tudo.

> [!warning] Erro comum
> Rodar `git commit` depois de resolver o conflito. Durante um rebase, o certo é `git add` e `git rebase --continue`: o próprio rebase recria o commit. Um `git commit` solto ali cria um commit extra no meio da sua branch.

> [!info]- Aprofundamento: "ours" e "theirs" ficam invertidos
> No merge, *ours* é a sua branch. No rebase, é o contrário: o Git está reaplicando os seus commits em cima da `main`, então *ours* é a `main` e *theirs* é o seu commit. Se for usar `git checkout --ours` ou `--theirs` durante um rebase, lembre disso, ou resolva pelo editor, que mostra o conteúdo de cada lado.

## A regra de ouro

**Nunca faça rebase de commits que outras pessoas já têm.**

O motivo são os hashes novos. Imagine que um colega já baixou os seus `C` e `D`. Você faz rebase e cria `C'` e `D'`. Pro Git, são commits completamente diferentes que só por acaso têm o mesmo conteúdo. Quando vocês juntarem o trabalho, aparecem commits duplicados e conflitos sem sentido.

A regra prática: **na sua branch, que só você usa, rebase à vontade. Na `main` ou numa branch compartilhada, use merge.**

Depois de um rebase numa branch que você já tinha enviado pro GitHub, o `git push` normal é recusado com `! [rejected] ... (non-fast-forward)`, porque o histórico remoto e o seu divergiram. Na **sua** branch, você força o envio:

```bash
git push --force-with-lease
```

O `--force-with-lease` força, mas **falha** se alguém enviou algo pra essa branch que você ainda não baixou. O `--force` puro apaga sem aviso o trabalho de outra pessoa. E nunca force na `main`.

> [!warning] Erro comum
> Achar que perdeu commits depois de um rebase que deu errado. O Git guarda por onde o `HEAD` passou: `git reflog` lista esses pontos, e `git reset --hard <hash>` te leva de volta pra antes do rebase. A nota [[Desfazendo Mudanças (Reset e Revert)]] mostra o passo a passo.

## Arrumando os commits antes do PR

Enquanto você trabalha, é normal fazer commits como "wip" e "corrige typo". Antes de abrir o PR, o **rebase interativo** deixa o histórico apresentável:

```bash
git rebase -i HEAD~4   # mexer nos últimos 4 commits
```

O Git abre o editor com a lista, do mais antigo (em cima) pro mais novo:

```text
pick a1b2c3d feat: adiciona filtro por prioridade
pick d4e5f6a wip
pick 7a8b9c0 corrige typo
pick 1d2e3f4 test: cobre o filtro por prioridade
```

Você troca o `pick` de cada linha pelo que quer fazer:

| Comando | O que faz |
|---|---|
| `pick` (`p`) | mantém como está |
| `reword` (`r`) | mantém, mas abre pra mudar a mensagem |
| `squash` (`s`) | junta com o commit de cima, combinando as mensagens |
| `fixup` (`f`) | junta com o de cima, descartando a mensagem deste |
| `drop` (`d`) | apaga o commit |
| mudar a ordem das linhas | reordena os commits |

Trocando as duas linhas do meio por `fixup`, salvando e fechando o editor:

```text
pick a1b2c3d feat: adiciona filtro por prioridade
fixup d4e5f6a wip
fixup 7a8b9c0 corrige typo
pick 1d2e3f4 test: cobre o filtro por prioridade
```

O "wip" e o "corrige typo" se fundem no commit do filtro e as mensagens deles somem. Dois commits limpos, no padrão de [[Conventional Commits]], em vez de quatro. Quem revisa vê a história da mudança, não o seu processo de tentativa e erro.

> [!info]- Aprofundamento: `--fixup` e `--autosquash`
> Quando você já sabe que um commit corrige outro, marque na hora: `git commit --fixup=a1b2c3d`. O Git cria um commit chamado `fixup! feat: adiciona filtro...`. Depois, `git rebase -i --autosquash origin/main` já abre a lista com ele posicionado e marcado como `fixup`; é só salvar.

## Cherry-pick: um commit só

Às vezes você quer **um commit específico** de outra branch, não a branch inteira. O caso clássico: você corrigiu um bug na sua branch de funcionalidade, e a `main` precisa dessa correção agora, sem o resto, que ainda não está pronto.

```bash
git switch main
git cherry-pick 7a8b9c0     # copia esse commit pra cá (com hash novo)
git cherry-pick a1b2 d4e5   # vários de uma vez, na ordem dada
git cherry-pick --abort     # se der conflito e você quiser desistir
```

O nome vem de "colher cerejas": você escolhe só as que quer. Os usos típicos são levar um hotfix pra uma branch de release e resgatar um commit de uma branch abandonada. Como o rebase, ele cria um commit novo com o mesmo conteúdo.

> [!warning] Erro comum
> Usar cherry-pick como fluxo normal entre branches. O mesmo conteúdo fica em dois commits diferentes, e na hora do merge entre essas branches essas duplicatas viram conflito. É ferramenta de exceção.

| Situação | Use |
|---|---|
| Atualizar a **sua** branch com a `main` | `rebase` (ou merge, se o time preferir) |
| Limpar commits antes de abrir o PR | `rebase -i` |
| Branch que outras pessoas usam | merge, nunca rebase |
| Levar uma correção pra outra branch | `cherry-pick` |

## Resumo

- Rebase cria commits **novos**, com hashes novos: nunca faça rebase de commits que outras pessoas já têm.
- Merge junta com um commit de merge (trançado); rebase reaplica seus commits em cima da base (linha reta).
- Conflito no rebase: resolve, `git add`, `git rebase --continue`; ou `--abort` pra desistir.
- Depois de rebase numa branch já enviada: `git push --force-with-lease`. Nunca force na `main`.
- `rebase -i` arruma os commits antes do PR; `cherry-pick` copia um commit só.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/rebase-lab`, fora do repositório de estudos (o desafio cria um repositório Git próprio).

**Desafio (40 min).** Simule o pedido do revisor num repositório de teste em `~/lab/rebase-lab`. Monte a situação com estes comandos:

```bash
git init -b main ~/lab/rebase-lab && cd ~/lab/rebase-lab
echo "v1" > app.txt && git add . && git commit -m "feat: versão inicial"
git switch -c feat/filtro
echo "filtro" > filtro.txt && git add . && git commit -m "feat: adiciona filtro"
echo "wip" >> filtro.txt && git commit -am "wip"
echo "typo" >> filtro.txt && echo "v1 revisado" > app.txt && git commit -am "corrige typo"
git switch main
echo "v2" > app.txt && git commit -am "fix: corrige app"
```

Agora: (1) anote os hashes da `feat/filtro` com `git log --oneline`; (2) faça rebase dela na `main` (vai dar conflito em `app.txt` de propósito: resolva e continue); (3) com `rebase -i`, junte os três commits num só; (4) crie uma branch `hotfix` a partir da `feat/filtro` com um commit que troca o conteúdo de `app.txt` por `v3`, e traga **só esse commit** pra `main` com `cherry-pick` (outro conflito: resolva também).

> [!todo] Pronto quando
> - `git log --oneline --graph --all` mostra a `feat/filtro` em linha reta sobre a `main`, com um único commit `feat: adiciona filtro`;
> - os hashes da `feat/filtro` são diferentes dos que você anotou no passo 1, e você sabe explicar por quê;
> - a `main` tem o commit do hotfix e não tem o `filtro.txt`.

> [!tip]- Dica
> No passo 3, a lista do `rebase -i HEAD~3` tem o "feat: adiciona filtro" em cima: mantenha o `pick` nele e use `fixup` nos dois de baixo. Os dois conflitos são na mesma linha de `app.txt`: a `main` e a sua branch mudaram essa linha de jeitos diferentes. Abra o arquivo, deixe o conteúdo final que você quer e apague os marcadores.

> [!success]- Solução
> ```bash
> git switch feat/filtro
> git log --oneline              # anote os hashes
> git rebase main                # para no "corrige typo": conflito em app.txt
> # edite app.txt (por exemplo, "v2 revisado") e depois:
> git add app.txt
> git rebase --continue
> git rebase -i HEAD~3           # pick / fixup / fixup, salve e feche
>
> git switch -c hotfix
> echo "v3" > app.txt && git commit -am "fix: ajusta app"
> git switch main
> git cherry-pick hotfix         # o nome da branch aponta pro último commit dela
> # conflito em app.txt: edite, deixe "v3" e depois:
> git add app.txt
> git cherry-pick --continue
>
> git log --oneline --graph --all
> ```
> Os hashes mudam porque o rebase cria commits novos: o pai deles agora é outro, e o hash depende do pai. O erro mais comum é rodar `git commit` no meio do conflito em vez de `--continue`.

## Me teste

> [!question]- Qual a diferença entre merge e rebase?
> O merge junta as duas linhas com um commit de merge e preserva a história real (desenho trançado). O rebase reaplica os seus commits em cima da outra base, criando commits novos e um histórico linear.

> [!question]- Depois de um rebase, o `git push` foi recusado. Por quê, e o que fazer?
> Os commits foram recriados com hashes novos, então o histórico remoto e o local divergiram. Se a branch é só sua, use `git push --force-with-lease`; se é compartilhada, você não deveria ter feito rebase.

> [!question]- Qual a diferença entre `squash` e `fixup` no rebase interativo?
> Os dois juntam o commit com o de cima. O `squash` combina as mensagens (e abre o editor pra você ajustar); o `fixup` descarta a mensagem do commit juntado.

> [!question]- Pra que serve o cherry-pick, e por que não usá-lo sempre?
> Pra copiar um commit específico de outra branch, como um hotfix. Usado com frequência, deixa o mesmo conteúdo em commits diferentes, que viram conflito quando as branches se juntam.

> [!question]+ Por que `--force-with-lease` é mais seguro que `--force`?
> - a) Porque só funciona na `main`
> - b) Porque faz merge automático com o remoto antes de enviar
> - c) Porque recusa o envio se o remoto tiver commits que você ainda não baixou
> - d) Porque não reescreve o histórico
>
> > [!check]- Resposta
> > **c)** Ele confere se o remoto ainda está como você viu da última vez; se alguém enviou algo nesse meio tempo, o push falha em vez de apagar o trabalho da pessoa. A d) é a confusão comum: ele reescreve o histórico remoto, sim, só que com essa proteção.

> [!question]+ Qual é a regra de ouro do rebase?
> - a) Sempre usar `--force` depois
> - b) Só fazer rebase de um commit por vez
> - c) Nunca fazer rebase da `main` local
> - d) Não fazer rebase de commits que outras pessoas já têm
>
> > [!check]- Resposta
> > **d)** O rebase reescreve commits com hashes novos. Se outra pessoa já tem os antigos, os históricos divergem e surgem duplicatas e conflitos. Na sua branch, que só você usa, rebase à vontade.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git rebase origin/main` | Reaplica a branch atual em cima da main remota |
| `git rebase --continue` / `--abort` | Segue depois do conflito / desiste |
| `git rebase -i HEAD~3` | Edita os últimos 3 commits |
| `git commit --fixup=<hash>` + `git rebase -i --autosquash <base>` | Correção posicionada automaticamente |
| `git push --force-with-lease` | Push depois de rebase (só na sua branch) |
| `git cherry-pick <hash>` | Copia um commit pra branch atual |
| `git reflog` | Onde o `HEAD` já esteve (salva-vidas) |

- [Pro Git: Rebase](https://git-scm.com/book/pt-br/v2/Branches-no-Git-Rebase): em português, com a seção "Os perigos do rebase" explicando a regra de ouro com um exemplo.

## Conexões

**Antes:** [[Branches, Merge e Conflitos]] · **Depois:** [[Stash]] · **Relacionados:** [[GitHub e Pull Requests]], [[Desfazendo Mudanças (Reset e Revert)]], [[Conventional Commits]]
