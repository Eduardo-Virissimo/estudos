---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Git Básico]]"
proximo: "[[Conventional Commits]]"
relacionados:
  - "[[Gerenciador de Pacotes]]"
  - "[[GitHub e Pull Requests]]"
  - "[[Deploy]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Tags e Versionamento Semântico

> [!abstract] Por que isso importa
> O Dependabot abre um PR no seu projeto: "Bump zod from 3.23.8 to 4.0.0". Dá pra aprovar de olhos fechados? E se fosse `3.24.0`? Só pelo número você já consegue responder, e é o mesmo número que o `npm` lê pra decidir o que atualiza sozinho. Quando for a sua vez de publicar, as tags do Git marcam cada versão no histórico, e é isso que vira uma Release no GitHub e o ponto de partida de um deploy.

**Ao final, você consegue:**
- decidir se uma mudança sobe o PATCH, o MINOR ou o MAJOR de uma versão;
- dizer até onde o `npm update` pode subir uma dependência escrita como `^3.23.8` ou `~1.11.10`;
- criar e enviar uma tag anotada pro GitHub, à mão ou com `npm version`.

## O que cada número promete

O **Versionamento Semântico** (SemVer) organiza a versão em três partes, `MAJOR.MINOR.PATCH`, e cada uma é uma **promessa** pra quem usa o seu código:

| Mudou o quê | Sobe | Exemplo |
|---|---|---|
| Correção de bug, sem mudar como se usa | **PATCH** | `1.4.2` → `1.4.3` |
| Funcionalidade nova, compatível | **MINOR** (zera o patch) | `1.4.3` → `1.5.0` |
| Mudança que quebra quem usa | **MAJOR** (zera os outros) | `1.5.0` → `2.0.0` |

Voltando ao PR do começo: de `3.23.8` pra `3.24.0`, o SemVer garante que nada do que você usava mudou, só tem coisa nova. Já o `4.0.0` é um aviso: "algo vai quebrar, leia as notas da versão antes".

"Quebrar quem usa" é qualquer coisa que obrigue o outro a mudar o próprio código: remover ou renomear uma função ou opção, mudar o formato de uma resposta, mudar um comportamento esperado. No gerenciador de tarefas, a história ficaria assim:

| Mudança | Versão |
|---|---|
| Primeira versão usável | `1.0.0` |
| Corrige: título só com espaços era aceito | `1.0.1` |
| Adiciona `--prioridade` (opcional) | `1.1.0` |
| Adiciona o comando `stats` | `1.2.0` |
| Muda o formato do `tarefas.json` (versões antigas não leem mais) | `2.0.0` |

O `--prioridade` é novo, mas **opcional**: quem não usa nem percebe, então é minor. Mudar o formato do arquivo quebra quem tem tarefas salvas, então é major.

Dois casos especiais. A fase **`0.x.y`** é a infância do projeto: qualquer coisa pode mudar, e a promessa só começa no `1.0.0`. E as versões de **pré-lançamento**, como `2.0.0-beta.1` ou `2.0.0-rc.1`, vêm **antes** do `2.0.0`, pra quem quer testar o que vem aí.

> [!warning] Erro comum
> Quebrar a compatibilidade num minor porque "é só uma mudancinha no formato". Quem confiou na promessa recebe a quebra sem pedir (a próxima seção mostra como). Na dúvida, é major.

## Onde a promessa vira prática: o package.json

Olhe as dependências de um projeto:

```json
"dependencies": {
  "zod": "^3.23.8",
  "dayjs": "~1.11.10",
  "left-pad": "1.3.0"
}
```

O símbolo na frente diz até onde o `npm` pode subir sozinho num `npm update`:

| Escrito | Aceita | Por quê |
|---|---|---|
| `^3.23.8` | de `3.23.8` até antes de `4.0.0` | minor e patch são compatíveis (é o padrão do `npm install`) |
| `~1.11.10` | de `1.11.10` até antes de `1.12.0` | só patch |
| `1.3.0` | exatamente essa | trava |

O `^` **confia na promessa**: aceita tudo que é compatível, nunca um major novo. Por isso quebrar a compatibilidade num minor é tão grave: todo projeto com a sua biblioteca em `^` recebe a quebra no próximo `npm update`, sem ter feito nada de errado.

Quem guarda a versão **exata** instalada é o `package-lock.json`; os símbolos só dizem até onde ela pode subir. O [[Gerenciador de Pacotes]] explica a relação entre os dois.

> [!info]- Aprofundamento: o `^` muda de comportamento no `0.x`
> Como no `0.x` tudo pode quebrar, o `^` fica mais cauteloso: `^0.2.3` aceita só até antes de `0.3.0`, e `^0.0.3` aceita só a `0.0.3`. Se uma dependência sua está no `0.x`, cada minor novo pode ter quebra, e o `npm update` não sobe sozinho.

## As tags marcam as versões no Git

Uma **tag** é um nome colado num commit. A diferença pra uma branch: a branch anda a cada commit novo, a tag fica **sempre** no mesmo lugar. Daqui a um ano, a `v1.0.0` ainda aponta pro mesmo código.

```bash
git tag -a v1.0.0 -m "Primeira versão estável"  # tag anotada: guarda autor, data e mensagem
git tag                                          # lista as tags
git tag -l "v1.*"                                # filtra
git show v1.0.0                                  # mostra a tag e o commit
git tag -a v0.9.0 a1b2c3d -m "Versão de testes"  # marca um commit antigo
```

Pra versões, use sempre tags **anotadas** (`-a`). A tag "leve" (`git tag v1.0.0`, sem `-a`) é só um nome, sem autor, data nem mensagem.

Pra ver como o código estava numa versão antiga, `git switch --detach v1.0.0`. Você fica em *detached HEAD*: dá pra olhar e rodar, mas commits feitos ali não ficam em branch nenhuma. Pra mudar algo a partir dali, crie uma branch: `git switch -c hotfix/1.0 v1.0.0`.

> [!warning] Erro comum
> Criar a tag, dar `git push` e ela não aparecer no GitHub. O `git push` normal **não envia tags**. Use `git push origin v1.0.0` (uma) ou `git push --follow-tags` (as anotadas ligadas aos commits que você está enviando).

> [!warning] Erro comum
> Mudar uma tag já publicada. Quem baixou a `v1.0.0` fica com um código diferente do seu com o mesmo nome, e ninguém mais sabe o que `v1.0.0` significa. Errou? Lance a `v1.0.1`. Apagar (`git tag -d v1.0.0` e `git push origin --delete v1.0.0`) só se ninguém usou ainda.

## Lançando uma versão

O `npm` faz o trabalho repetitivo de uma vez:

```bash
npm version patch   # 1.0.0 → 1.0.1: muda o package.json, faz o commit e cria a tag v1.0.1
npm version minor   # → 1.1.0
npm version major   # → 2.0.0
git push --follow-tags
```

O `npm version` só roda com a pasta limpa (tudo commitado); se não, ele recusa. A tag que ele cria já é anotada.

No GitHub, uma tag pode virar uma **Release**: uma página com as notas do que mudou. Pela linha de comando do GitHub (o `gh`), `gh release create v1.1.0 --generate-notes` monta as notas a partir dos PRs. E o **changelog** é o arquivo `CHANGELOG.md` que conta, pra pessoas, o que mudou em cada versão. O formato mais usado (o "Keep a Changelog") agrupa por tipo:

```markdown
## [1.1.0] - 2026-11-15
### Adicionado
- Filtro por prioridade no comando `list`.
### Corrigido
- Título só com espaços era aceito.
```

Com [[Conventional Commits]], ferramentas leem as mensagens desde a última versão e escolhem o número sozinhas: teve `feat`? Minor. Só `fix`? Patch.

## Resumo

- `MAJOR.MINOR.PATCH`: patch corrige, minor adiciona algo compatível, major quebra. Na dúvida, major.
- `^3.23.8` aceita até antes de `4.0.0`; `~1.11.10`, até antes de `1.12.0`. Por isso a promessa importa.
- Uma tag marca um commit pra sempre: use `-a` e nunca mude uma tag publicada.
- `git push` não envia tags: use `--follow-tags`.
- `npm version patch|minor|major` muda o `package.json`, commita e cria a tag de uma vez.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/versoes-lab`, fora do repositório de estudos (o desafio cria um repositório Git e um projeto npm próprios).

**Desafio (30 min).** Lance três versões de um projeto de teste em `~/lab/versoes-lab`:

```bash
git init -b main ~/lab/versoes-lab && cd ~/lab/versoes-lab
npm init -y                                    # cria o package.json na versão 1.0.0
echo "console.log('tarefas')" > index.js
git add . && git commit -m "feat: versão inicial"
```

Marque a `v1.0.0` com uma tag anotada. Faça uma correção (qualquer mudança no `index.js`), commite com `fix:` e lance a próxima versão com `npm version`. Depois faça uma funcionalidade nova, commite com `feat:` e lance de novo, escolhendo o tipo certo. Por fim, escreva um `CHANGELOG.md` com as três versões. Pra fechar, abra o `package.json` de um projeto seu e escreva, pra cada dependência, até que versão o `npm update` poderia subir.

> [!todo] Pronto quando
> - `git tag` lista `v1.0.0`, `v1.0.1` e `v1.1.0`;
> - `git cat-file -t v1.1.0` mostra `tag` (anotada, e não `commit`);
> - o `"version"` do `package.json` é `1.1.0` e o changelog tem uma seção por versão.

> [!tip]- Dica
> Se o `npm version` reclamar de *Git working directory not clean*, falta commitar a sua mudança antes. A correção sobe o patch; a funcionalidade nova, o minor.

> [!success]- Solução
> ```bash
> git tag -a v1.0.0 -m "Primeira versão"
>
> echo "// corrige saída" >> index.js
> git commit -am "fix: corrige a saída"
> npm version patch -m "chore: release %s"   # 1.0.1, commit e tag v1.0.1
>
> echo "// novo comando" >> index.js
> git commit -am "feat: adiciona comando novo"
> npm version minor -m "chore: release %s"   # 1.1.0, commit e tag v1.1.0
>
> git tag                                    # v1.0.0, v1.0.1, v1.1.0
> git cat-file -t v1.1.0                     # tag
> ```
> O `%s` na mensagem vira o número da versão. Se o repositório tiver um remoto, `git push --follow-tags` envia os commits e as tags juntos. O erro mais comum é usar `minor` pra correção "porque mudou bastante código": o que decide é o efeito pra quem usa, não o tamanho da mudança.

No [[Gerenciador de Tarefas no Terminal]], a Etapa 5 publica a `v1.0.0` com tag, e a Etapa 6 lança cada extra como uma versão `1.x` com changelog.

## Me teste

> [!question]- Qual a diferença entre tag e branch?
> A branch anda a cada commit novo; a tag aponta sempre pro mesmo commit. Por isso a tag serve pra marcar uma versão.

> [!question]- Que versões `^2.3.1` aceita? E `~2.3.1`?
> `^2.3.1` aceita de 2.3.1 até antes de 3.0.0 (qualquer minor e patch da 2). `~2.3.1` aceita de 2.3.1 até antes de 2.4.0 (só patch).

> [!question]- Por que quebrar compatibilidade num minor é tão grave?
> Porque quem usa `^` recebe essa versão automaticamente no `npm update`, e o código dessas pessoas quebra sem que elas tenham mudado nada.

> [!question]- Você criou a tag e deu `git push`, mas ela não aparece no GitHub. Por quê?
> O `git push` normal não envia tags. Use `git push origin v1.0.0` ou `git push --follow-tags`.

> [!question]+ Seu app está na `2.4.1`. Você corrigiu um bug sem mudar nada de como se usa. Qual a próxima versão?
> - a) `3.0.0`
> - b) `2.5.0`
> - c) `2.4.1-fix`
> - d) `2.4.2`
>
> > [!check]- Resposta
> > **d)** Correção que não muda a forma de usar sobe o PATCH. A b) é a confusão comum: MINOR é pra funcionalidade nova compatível, não pra correção, por maior que ela seja.

> [!question]+ Você mudou o formato do `tarefas.json` e as versões antigas não conseguem mais ler o arquivo. Você está na `1.2.0`. Qual a próxima?
> - a) `2.0.0`
> - b) `1.3.0`
> - c) `1.2.1`
> - d) `1.2.0-beta.1`
>
> > [!check]- Resposta
> > **a)** Quebrou quem usa, então sobe o MAJOR e zera os outros. A b) é a tentação de "é só uma mudancinha", que faria quem usa `^1.2.0` receber a quebra sem aviso.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `git tag -a v1.0.0 -m "msg"` | Cria uma tag anotada |
| `git tag` / `git show v1.0.0` | Lista / mostra uma tag |
| `git push --follow-tags` | Envia commits e as tags anotadas ligadas a eles |
| `git tag -d v1.0.0` + `git push origin --delete v1.0.0` | Apaga local e no GitHub |
| `npm version patch\|minor\|major` | Sobe a versão, commita e cria a tag |
| `gh release create v1.1.0 --generate-notes` | Cria uma Release no GitHub |
| `^1.2.3` / `~1.2.3` | Até antes de `2.0.0` / até antes de `1.3.0` |

- [Especificação do SemVer](https://semver.org/lang/pt-BR/): curta e em português; a fonte de todas as regras desta nota.
- [Documentação do git tag](https://git-scm.com/docs/git-tag): todas as opções de tag, pra quando precisar de algo específico.

## Conexões

**Antes:** [[Git Básico]] · **Depois:** [[Conventional Commits]] · **Relacionados:** [[Gerenciador de Pacotes]], [[GitHub e Pull Requests]], [[Deploy]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
