---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Git Básico]]"
  - "[[Branches, Merge e Conflitos]]"
proximo: "[[Tags e Versionamento Semântico]]"
relacionados:
  - "[[Stash]]"
  - "[[Rebase e Cherry Pick]]"
  - "[[Rollback e Estratégias de Deploy]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Desfazendo Mudanças (Reset e Revert)

> [!abstract] Por que isso importa
> Um deploy quebra a produção numa sexta à tarde, e alguém pergunta: "dá pra desfazer aquele commit?". Se você responder com `reset` e `push --force` na `main`, quebra o repositório de todo o time. Saber qual comando usar em cada caso é o que faz você corrigir o erro em minutos sem criar um segundo problema, e sem perder trabalho seu no caminho.

**Ao final, você consegue:**
- escolher entre `amend`, `reset` e `revert` com uma única pergunta;
- prever o que cada modo do `reset` (`--soft`, `--mixed`, `--hard`) faz com as suas mudanças;
- recuperar commits "perdidos" depois de um `reset --hard` errado usando o `reflog`.

## A pergunta que decide tudo

Errar no Git é normal, e quase todo erro tem volta. Antes de desfazer qualquer coisa, pergunte: **esse commit já foi pro GitHub, onde outras pessoas podem ter baixado?**

Isso importa porque `amend` e `reset` **reescrevem** o histórico: apagam commits e criam outros, com hashes novos. No seu computador, tudo bem. Mas se um colega já baixou o commit antigo, agora existem duas histórias diferentes, e o Git não junta as duas sem bagunça.

Pense num livro. Enquanto o rascunho está na sua gaveta, você reescreve à vontade. Depois de impresso e distribuído, não dá pra mudar as cópias dos outros: você publica uma **errata**. O `revert` é a errata.

| O que aconteceu | Comando |
|---|---|
| Mexi num arquivo e quero descartar | `git restore arquivo` |
| Dei `add` sem querer | `git restore --staged arquivo` |
| Mensagem do último commit errada (**sem push**) | `git commit --amend -m "nova"` |
| Esqueci um arquivo no último commit (**sem push**) | `git add arquivo` + `git commit --amend --no-edit` |
| Desfazer commits, **mantendo** as mudanças (**sem push**) | `git reset --soft HEAD~1` |
| Jogar fora commits **e** mudanças (**sem push**) | `git reset --hard HEAD~1` (perigo) |
| Commit **já enviado** precisa ser desfeito | `git revert <hash>` |
| Fiz besteira e perdi commits | `git reflog` + `git reset --hard <hash>` |

Repare no "sem push" que se repete: é a pergunta aparecendo em cada linha.

## Reset: voltar a branch no tempo

O `git reset` move a branch pra trás, como se os últimos commits não tivessem acontecido. `HEAD~1` quer dizer "um commit antes do atual"; `HEAD~3`, três antes.

```text
antes:   A ── B ── C   ← main
git reset HEAD~1
depois:  A ── B        ← main   (C saiu do histórico)
```

E as mudanças que o `C` tinha? Depende do modo, e é aqui que mora o perigo:

| Modo | As mudanças de C... |
|---|---|
| `--soft` | ficam no **palco** (staged), prontas pra um novo commit |
| `--mixed` (o padrão) | ficam **nos arquivos**, fora do palco |
| `--hard` | são **apagadas** |

Os dois primeiros são seguros: você só "descommita", o trabalho continua lá. O `--hard` joga fora de verdade tudo o que não estava commitado. Na dúvida, guarde antes com `git stash` ([[Stash]]).

O `--soft` tem um uso ótimo: juntar commits bagunçados num só, **antes** de enviar.

```bash
git log --oneline
# c3 agora vai
# c2 typo
# c1 começa filtro
# b0 versão estável

git reset --soft HEAD~3        # volta pro b0; tudo de c1 a c3 fica no palco
git commit -m "feat: adiciona filtro por prioridade"
# n1 feat: adiciona filtro por prioridade
# b0 versão estável
```

Três commits de "trabalho em progresso" viraram um só, com uma mensagem que conta o que aconteceu. O código final é exatamente o mesmo.

> [!warning] Erro comum
> Dar `reset` num commit que já foi pro GitHub e tentar o `push`. O Git recusa (`! [rejected] ... (non-fast-forward)`), e a tentação é forçar com `--force`. Numa branch compartilhada, isso apaga o commit da história de quem já baixou. Se já foi enviado, use `revert`.

## Revert: a errata

O `git revert` não apaga nada. Ele cria um commit **novo** que faz exatamente o contrário de um commit antigo:

```bash
git log --oneline
# x9 feat: muda cálculo de XP   ← quebrou a produção, já está no GitHub

git revert x9    # cria "Revert feat: muda cálculo de XP"
git push         # push normal, sem forçar nada
```

```text
A ── B ── x9 ── R   ← main   (R desfaz o x9)
```

O histórico continua contando a verdade: "fizemos x9, depois desfizemos". Ninguém força nada, e a história de todo mundo continua batendo. É o jeito certo de desfazer algo na `main` compartilhada, e é o que um [[Rollback e Estratégias de Deploy|Rollback]] de código costuma fazer.

A diferença em uma frase: **reset tira commits do histórico (reescreve); revert adiciona um commit que desfaz (preserva).**

> [!info]- Aprofundamento: revertendo um merge
> Um merge commit tem dois "pais", e o Git precisa saber qual lado manter: `git revert -m 1 <hash-do-merge>` mantém o lado da branch que recebeu o merge (normalmente a `main`) e desfaz o que veio da outra.

## Reflog: o salva-vidas

O Git guarda um diário de **cada lugar** por onde o `HEAD` passou, inclusive commits que já sumiram do `git log`. É o `reflog`:

```bash
git reset --hard HEAD~3    # ops, não era pra ter feito isso
git reflog
# 9f8e7d6 HEAD@{0}: reset: moving to HEAD~3
# 3c4d5e6 HEAD@{1}: commit: feat: adiciona filtro   ← estava aqui!
git reset --hard 3c4d5e6   # de volta, tudo recuperado
```

Os três commits "sumiram", mas o reflog lembra que, um passo antes, você estava no `3c4d5e6`. Um reset pra lá e tudo reaparece. Commits que saíram do histórico ficam recuperáveis assim por um bom tempo (por padrão, pelo menos 30 dias).

O limite: o reflog só lembra de **commits**. Uma mudança que **nunca foi commitada** e foi descartada com `restore` ou `reset --hard` não volta, porque o Git nunca soube dela. Mais um motivo pra commitar com frequência.

> [!warning] Erro comum
> Usar `git clean -fd` pra limpar arquivos novos sem olhar antes. Ele apaga arquivos e pastas **não rastreados** sem perguntar. Rode sempre `git clean -n` primeiro, que só mostra o que seria apagado. Arquivos listados no `.gitignore` (como o `.env`) ficam de fora, a não ser que você use `-x`.

## Resumo

- A pergunta: o commit já foi pro GitHub? Não: pode reescrever (`amend`, `reset`). Sim: `revert`.
- `reset --soft` mantém no palco, `--mixed` (padrão) mantém nos arquivos, `--hard` apaga.
- `git revert <hash>` cria um commit que desfaz o outro, com push normal.
- `git reflog` recupera commits "perdidos"; o que nunca foi commitado não volta.
- `git clean -n` antes do `git clean -fd`.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/desfazer`, fora do repositório de estudos (o desafio cria um repositório Git próprio e quebra ele de propósito).

**Desafio (30 min).** Em `~/lab/desfazer`, erre de propósito e conserte. Faça quatro commits (`c1` a `c4`, cada um adicionando uma linha num `notas.txt`). Junte `c3` e `c4` num só com `reset --soft`. Depois rode `git reset --hard HEAD~2` "sem querer" e recupere tudo com o `reflog`. Faça mais um commit, finja que ele já foi pro GitHub e desfaça com `revert`. Por fim, crie dois arquivos lixo e limpe com `clean`, rodando o `-n` antes.

> [!todo] Pronto quando
> - depois da recuperação, `git log --oneline` mostra de novo o commit que juntou `c3` e `c4`;
> - o último commit do log começa com `Revert` e o `notas.txt` não tem a linha que ele desfez;
> - `git status` mostra a árvore limpa, sem os arquivos lixo.

> [!tip]- Dica
> No reflog, procure a linha logo **antes** do `reset: moving to HEAD~2`. É lá que você estava.

> [!success]- Solução
> ```bash
> mkdir -p ~/lab/desfazer && cd ~/lab/desfazer && git init
> for n in 1 2 3 4; do echo "linha $n" >> notas.txt; git add notas.txt; git commit -m "c$n"; done
>
> git reset --soft HEAD~2                 # c3 e c4 voltam pro palco
> git commit -m "c3 e c4 juntos"
>
> git reset --hard HEAD~2                 # o acidente: some o commit junto e o c2
> git reflog                              # HEAD@{1}: commit: c3 e c4 juntos
> git reset --hard HEAD@{1}               # volta pra lá
>
> echo "linha errada" >> notas.txt && git commit -am "c5"
> git revert HEAD --no-edit               # commit novo que desfaz o c5
>
> touch lixo1.tmp lixo2.tmp
> git clean -n                            # Would remove lixo1.tmp, lixo2.tmp
> git clean -f
> ```
> `HEAD@{1}` é "onde o HEAD estava um passo atrás", então serve no lugar do hash. O erro mais comum é usar `--hard` em vez de `--soft` na hora de juntar os commits: as mudanças somem e só o reflog salva.

## Me teste

> [!question]- Qual a diferença entre `git reset` e `git revert`?
> `reset` move a branch pra trás e tira commits do histórico, ou seja, reescreve. `revert` cria um commit novo que desfaz um antigo, preservando o histórico.

> [!question]- Você fez `git reset --hard HEAD~3` por engano. Como recupera?
> Rode `git reflog`, ache a linha de antes do reset (onde você estava) e faça `git reset --hard <hash>` pra ela.

> [!question]- O reflog recupera mudanças que nunca foram commitadas?
> Não. Ele só registra posições de commits; trabalho descartado sem nunca ter sido commitado se perde.

> [!question]+ Um commit com bug **já está no GitHub** e o time já puxou. Como desfazer?
> - a) `git reset --hard HEAD~1` e `git push --force`
> - b) Apagar o arquivo e commitar
> - c) `git revert <hash>` e `git push`
> - d) `git stash`
>
> > [!check]- Resposta
> > **c)** O `revert` cria um commit novo que desfaz o outro, sem reescrever nada, e o push é normal. A a) é a tentação clássica: o force push apaga o commit da história de quem já baixou e bagunça o repositório de todos.

> [!question]+ Qual `reset` desfaz o último commit mas **mantém as mudanças no palco**, prontas pra commitar de novo?
> - a) `git reset --soft HEAD~1`
> - b) `git reset --mixed HEAD~1`
> - c) `git reset --hard HEAD~1`
> - d) `git revert HEAD`
>
> > [!check]- Resposta
> > **a)** `--soft` mantém tudo staged. A b) é a confusão comum: `--mixed`, o padrão, mantém as mudanças nos arquivos mas tira do palco. `--hard` joga as mudanças fora.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git restore arquivo` | Descarta a mudança no arquivo |
| `git restore --staged arquivo` | Tira do palco |
| `git commit --amend` | Refaz o último commit (sem push) |
| `git reset --soft HEAD~n` | Volta n commits, mudanças no palco |
| `git reset HEAD~n` | Volta n commits, mudanças nos arquivos |
| `git reset --hard HEAD~n` | Volta e apaga as mudanças |
| `git revert hash` | Commit que desfaz (seguro após push) |
| `git reflog` | Por onde o HEAD passou |
| `git clean -n` / `git clean -fd` | Simula / apaga não rastreados |

- [Pro Git: Reset desmistificado](https://git-scm.com/book/pt-br/v2/Ferramentas-do-Git-Reset-Desmistificado): mostra com desenhos o que cada modo do `reset` faz por dentro.

## Conexões

**Antes:** [[Git Básico]], [[Branches, Merge e Conflitos]] · **Depois:** [[Tags e Versionamento Semântico]] · **Relacionados:** [[Stash]], [[Rebase e Cherry Pick]], [[Rollback e Estratégias de Deploy|Rollback]]
