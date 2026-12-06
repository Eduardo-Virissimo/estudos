---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Git Básico]]"
  - "[[GitHub e Pull Requests]]"
proximo: "[[Rebase e Cherry Pick]]"
relacionados:
  - "[[Stash]]"
  - "[[VS Code]]"
  - "[[Formatter]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Branches, Merge e Conflitos

> [!abstract] Por que isso importa
> Num time, cada tarefa vira uma branch, e toda semana alguém mexe na mesma linha que você. O PR fica com conflito, e quem trava nessa hora perde a tarde ou, pior, apaga sem querer a correção de um colega. Saber ler os marcadores de conflito e resolver com calma é o que te deixa tranquilo pra pegar qualquer tarefa.

**Ao final, você consegue:**
- criar, trocar e apagar branches e explicar por que criar uma é instantâneo;
- prever se um merge vai ser fast-forward ou gerar um merge commit;
- resolver um conflito lendo os marcadores, combinando os dois lados quando preciso, e desistir com `git merge --abort` se se perder.

## Uma branch é só um ponteiro

Você tem uma ideia arriscada pro gerenciador de tarefas: reescrever o filtro. Pode ficar ótimo ou quebrar tudo. Uma **branch** deixa você testar numa linha paralela, sem encostar na `main`, que continua funcionando. Deu errado? Apaga a branch e pronto.

```text
          C ── D   ← feat/filtro (você está aqui)
         /
A ── B ── E        ← main
```

A surpresa: uma branch **não é uma cópia** do projeto. É um **ponteiro**, um nome que aponta pra um commit e anda sozinho a cada commit novo. Por isso criar uma é instantâneo, mesmo num projeto gigante. E o `HEAD` é o nome de onde você está agora.

```bash
git branch                  # lista (a atual tem *)
git switch -c feat/filtro   # cria e já troca pra ela
git switch main             # troca de branch
git branch -d feat/filtro   # apaga (só se já foi juntada)
git branch -a               # inclui as branches do remoto
```

Em tutoriais antigos aparece `git checkout -b nome`, que faz o mesmo que `git switch -c nome`. Nomes de mercado: curtos, minúsculos, com o tipo na frente, como `feat/filtro-prioridade` ou `fix/titulo-vazio`.

> [!warning] Erro comum
> Trocar de branch com mudanças não commitadas. O Git leva as mudanças junto pra outra branch, ou se recusa a trocar se elas conflitarem com o que tem lá. Commite antes, ou guarde temporariamente com o [[Stash]]. E cuidado com `git branch -D` (D maiúsculo): ele apaga à força, mesmo com commits que nunca foram juntados.

## Juntando de volta: fast-forward ou merge commit

Com a branch pronta, você vai pra branch que vai **receber** e traz a outra:

```bash
git switch main          # quem RECEBE
git merge feat/filtro    # traz as mudanças da outra
```

O resultado depende de uma coisa: a `main` andou enquanto você trabalhava?

Se **não andou**, o Git faz um **fast-forward**: só move o ponteiro da `main` pra frente, sem commit novo.

```text
A ── B ── C ── D   ← main, feat/filtro
```

Se **as duas andaram**, o Git cria um **merge commit**, um commit especial que junta as duas pontas:

```text
          C ── D
         /      \
A ── B ── E ──── M   ← main
```

Boa prática de time: se a `main` andou, traga a `main` pra **sua** branch primeiro e resolva os conflitos lá. Assim a `main` só recebe coisa já resolvida e testada. É o que você faz quando o PR acusa conflito.

```bash
git switch feat/filtro
git merge main            # ou git rebase main (veja Rebase e Cherry Pick)
```

E o conselho que evita a maioria dos conflitos: **branches curtas**. Uma branch de horas ou poucos dias quase nunca dá problema. Uma de três semanas quase sempre dá, porque a `main` mudou muito no meio tempo.

## Lendo um conflito sem pânico

Você mudou uma linha na sua branch. Alguém mudou **a mesma linha** na `main`. No merge, o Git não sabe qual está certa, então para e pergunta:

```text
CONFLICT (content): Merge conflict in src/tarefas.ts
Automatic merge failed; fix conflicts and then commit the result.
```

E o arquivo fica assim:

```ts
<<<<<<< HEAD
const LIMITE = 50;
=======
const LIMITE_TAREFAS = 100;
>>>>>>> feat/filtro
```

Entre `<<<<<<< HEAD` e `=======` está a versão da branch **onde você está**, a que recebe. Entre `=======` e `>>>>>>> feat/filtro` está a versão que **está chegando**.

Nenhum lado está "errado": cada pessoa fez algo que fazia sentido. O seu trabalho é decidir como o código deve ficar **depois** de juntar. Os passos:

1. `git status` lista os arquivos em conflito como `both modified`.
2. Em cada um, decida: um lado, o outro, ou **uma combinação**. Aqui, talvez `const LIMITE_TAREFAS = 50;`, o nome novo com o valor antigo.
3. **Apague os marcadores** `<<<<<<<`, `=======` e `>>>>>>>`.
4. Rode o programa e os testes.
5. `git add src/tarefas.ts` (marca como resolvido) e `git commit` (a mensagem de merge já vem pronta).

No [[VS Code]], aparecem botões em cima de cada conflito: **Accept Current Change** (o seu), **Accept Incoming Change** (o que chega), **Accept Both Changes** e o **Merge Editor**, com os lados em painéis. Se você se perder, `git merge --abort` volta tudo pra antes do merge.

> [!warning] Erro comum
> Três erros na hora de resolver. **Commitar os marcadores**: um `<<<<<<<` esquecido quebra o build; busque por ele no projeto antes de commitar. **Aceitar um lado sem ler**: "Accept Incoming" em tudo pode apagar a correção de outra pessoa. **Resolver e não testar**: cada lado compilava sozinho, mas a combinação pode não compilar.

## Provocando um conflito de propósito

O melhor jeito de perder o medo é causar um conflito onde nada importa. Digite:

```bash
git init -b main conflito && cd conflito   # -b main garante o nome da branch
echo "cor = azul" > config.txt
git add . && git commit -m "config inicial"

git switch -c tema-escuro
echo "cor = preto" > config.txt
git commit -am "muda cor pra preto"        # -a: adiciona os arquivos já rastreados

git switch main
echo "cor = verde" > config.txt
git commit -am "muda cor pra verde"

git merge tema-escuro          # CONFLICT
cat config.txt                 # veja os marcadores

echo "cor = preto" > config.txt   # decidiu: fica preto
git add config.txt
git commit -m "Merge tema-escuro: mantém cor preta"
git log --oneline --graph
```

As duas branches mudaram a mesma linha, cada uma pra uma cor. O `git log --graph` no fim desenha as duas linhas se juntando no merge commit.

> [!info]- Aprofundamento: conflito de reformatação
> Nunca reformate um arquivo inteiro junto com uma mudança de lógica. A reformatação mexe em todas as linhas, e qualquer outra mudança no arquivo vira conflito. Aplique o [[Formatter]] no projeto inteiro num commit separado, uma vez, e o problema some.

## Resumo

- Conflito: entre `<<<<<<< HEAD` e `=======` é o lado onde você está; depois, o que chega. Decida, apague os marcadores, teste, `git add`, `git commit`.
- Uma branch é um ponteiro pra um commit, não uma cópia; criar é instantâneo.
- `git switch -c nome` cria; `git merge nome` traz a outra branch pra onde você está.
- Fast-forward só move o ponteiro; merge commit junta duas linhas que andaram.
- `git merge --abort` desiste; branches curtas evitam a maioria dos conflitos.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab`, fora do repositório de estudos (o desafio cria repositórios Git próprios).

**Desafio (40 min).** Em `~/lab`, resolva três tipos de conflito no mesmo repositório. Primeiro, reproduza o exemplo da nota (ele cria a pasta `conflito`) e resolva escolhendo **um** lado. Depois, crie um arquivo `limite.ts` com `const LIMITE = 50;`; numa branch, renomeie a variável pra `LIMITE_TAREFAS`; na `main`, mude o valor pra `100`; resolva **combinando** os dois. Por fim, provoque outro conflito, comece o merge e desista com `git merge --abort`.

> [!todo] Pronto quando
> - `git log --oneline --graph` mostra dois merge commits;
> - `limite.ts` termina com `const LIMITE_TAREFAS = 100;`;
> - `git grep "<<<<<<<"` não encontra nada;
> - depois do `--abort`, `git status` mostra a árvore limpa, como antes do merge.

> [!tip]- Dica
> Pra combinar, não escolha botão nenhum: apague as três linhas de marcador e escreva à mão a linha que junta o melhor dos dois lados.

> [!success]- Solução
> ```bash
> # o primeiro conflito é o exemplo da nota; continue no mesmo repositório
> echo "const LIMITE = 50;" > limite.ts
> git add limite.ts && git commit -m "adiciona limite"
>
> git switch -c renomeia
> echo "const LIMITE_TAREFAS = 50;" > limite.ts
> git commit -am "renomeia limite"
>
> git switch main
> echo "const LIMITE = 100;" > limite.ts
> git commit -am "aumenta limite"
>
> git merge renomeia                         # CONFLICT
> echo "const LIMITE_TAREFAS = 100;" > limite.ts   # nome de um lado, valor do outro
> git add limite.ts && git commit -m "Merge renomeia: nome novo com limite 100"
>
> # conflito pra desistir
> git switch -c outra && echo "x" > limite.ts && git commit -am "x"
> git switch main && echo "y" > limite.ts && git commit -am "y"
> git merge outra                            # CONFLICT
> git merge --abort                          # volta pra antes do merge
> git status                                 # nothing to commit, working tree clean
> ```
> O erro mais comum na combinação é aceitar um lado inteiro e perder a mudança do outro: ou o nome volta a ser `LIMITE`, ou o valor volta a ser 50.

## Me teste

> [!question]- Por que criar uma branch é instantâneo, mesmo num projeto enorme?
> Porque a branch é só um ponteiro, um nome apontando pra um commit. Nenhum arquivo é copiado.

> [!question]- Quando um merge vira fast-forward e quando gera merge commit?
> Fast-forward quando a branch que recebe não andou desde que a outra saiu: o Git só move o ponteiro. Merge commit quando as duas andaram: o Git cria um commit que junta as duas pontas.

> [!question]- Quais são os passos pra resolver um conflito?
> Abrir cada arquivo em conflito, decidir o código final (um lado, o outro ou uma combinação), apagar os marcadores, testar, dar `git add` no arquivo e `git commit`.

> [!question]- O PR acusa conflito com a `main`. Onde você resolve?
> Na sua branch: `git switch` pra ela, `git merge main`, resolve, testa e dá push. Assim a `main` só recebe código já resolvido.

> [!question]+ Num conflito durante `git merge feat/filtro`, você está na `main`. O que fica entre `<<<<<<< HEAD` e `=======`?
> - a) A versão da `feat/filtro`, que está chegando
> - b) O trecho que o Git já resolveu sozinho
> - c) A versão do primeiro commit do projeto
> - d) A versão da `main`, onde você está
>
> > [!check]- Resposta
> > **d)** `HEAD` é onde você está agora, a branch que recebe o merge. A versão que chega fica entre `=======` e `>>>>>>> feat/filtro`. A a) é a confusão mais comum: inverter os lados.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git switch -c nome` | Cria e troca |
| `git switch nome` | Troca |
| `git branch` / `git branch -a` | Lista locais / inclui remotas |
| `git branch -d nome` | Apaga (já juntada) |
| `git merge nome` | Junta na branch atual |
| `git merge --abort` | Desiste do merge |
| `git diff --name-only --diff-filter=U` | Lista os arquivos em conflito |
| `git log --oneline --graph --all` | Desenha as branches |

- [Pro Git: Branches em poucas palavras](https://git-scm.com/book/pt-br/v2/Branches-no-Git-Branches-em-poucas-palavras): explica o ponteiro e o `HEAD` com desenhos, em português.

## Conexões

**Antes:** [[Git Básico]], [[GitHub e Pull Requests]] · **Depois:** [[Rebase e Cherry Pick]] · **Relacionados:** [[Stash]], [[VS Code]], [[Formatter]]
