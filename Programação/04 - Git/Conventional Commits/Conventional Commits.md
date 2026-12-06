---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Git Básico]]"
proximo: "[[Git Flow]]"
relacionados:
  - "[[Tags e Versionamento Semântico]]"
  - "[[Git Hooks]]"
  - "[[Inglês em Commits, Issues e PRs]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/git
nivel: escrito
revisado:
---

# Conventional Commits

> [!abstract] Por que isso importa
> Muitos times exigem esse padrão de mensagem, e alguns recusam o commit automaticamente se ele não seguir. Quando um bug aparece em produção, um histórico com `fix(storage): ...` e `feat(cli): ...` te diz em segundos onde procurar, enquanto um cheio de "ajustes" não diz nada. E o recrutador que abre o seu GitHub vê, no histórico, se você trabalha como alguém de time.

**Ao final, você consegue:**
- escrever mensagens no formato `tipo(escopo): descrição` escolhendo o tipo certo, principalmente entre `feat`, `fix` e `refactor`;
- reescrever um histórico de "ajustes" e "agora vai" em mensagens que contam o que aconteceu;
- marcar uma mudança que quebra compatibilidade e saber que versão ela gera.

## O formato

Abra o histórico de qualquer projeto pessoal e você acha: "ajustes", "wip", "agora vai", "agora vai!!!". Daqui a três meses, procurando quando um bug apareceu, cada commit é uma caixa sem etiqueta.

Os **Conventional Commits** são um padrão simples pra mensagem:

```text
tipo(escopo opcional): descrição curta no imperativo

Corpo opcional: o PORQUÊ da mudança, o que o diff não mostra.

Rodapé opcional: BREAKING CHANGE: ..., Closes #12
```

Só a primeira linha é obrigatória, e na maioria dos commits ela basta. Veja um histórico com ela:

```text
feat(cli): adiciona opção --prioridade ao comando add
fix: impede tarefa com título só de espaços
docs(readme): explica como instalar com npm
refactor(storage): extrai leitura do JSON para função própria
test: cobre conclusão de tarefa inexistente
```

Você bate o olho e sabe o que aconteceu, em que ordem e onde. O **escopo**, entre parênteses, é a parte do projeto afetada (`cli`, `storage`, `api`). É opcional, mas ajuda a responder "o que mudou no armazenamento?".

## Os tipos

Poucos tipos cobrem o dia a dia:

| Tipo | Quando | Efeito na versão |
|---|---|---|
| `feat` | funcionalidade nova pro usuário | sobe o **MINOR** (1.2.0 → 1.3.0) |
| `fix` | correção de bug | sobe o **PATCH** (1.2.0 → 1.2.1) |
| `docs` | só documentação | nenhum |
| `refactor` | muda a estrutura sem mudar o comportamento | nenhum |
| `test` | adiciona ou corrige testes | nenhum |
| `chore` | manutenção que não é código do produto | nenhum |

A diferença que mais importa: **`feat` é algo novo; `fix` é algo que já existia e estava errado.** E ela decide como o número da versão sobe ([[Tags e Versionamento Semântico]]).

Há tipos mais específicos, comuns em projetos grandes: `style` (formatação), `perf` (desempenho), `build` (dependências, `package.json`), `ci` (pipelines) e `revert`.

> [!warning] Erro comum
> Escolher o tipo pelo tamanho da mudança. Usar `fix` pra algo que **nunca funcionou** (se não existia, é `feat`). Chamar refatoração de `feat` pra parecer importante: a versão sobe à toa e o changelog engana quem lê. E jogar tudo que não se encaixa em `chore`, que vira gaveta de bagunça. Use o tipo específico.

## Uma descrição que diz alguma coisa

A descrição dá mais trabalho, e quatro regras resolvem. Escreva no **imperativo**: complete a frase "este commit vai..." ("adiciona", "corrige", "remove"). Diga **o que o commit faz**, não o que você fez. Seja **específico**: `fix: corrige bug` não diz qual bug. Seja **curto**: até uns 72 caracteres, minúscula e sem ponto final, pela convenção mais comum.

| Antes | Depois |
|---|---|
| `ajustes` | `fix(cli): mostra ajuda quando nenhum comando é passado` |
| `agora vai!!!` | `fix(storage): cria pasta dados se não existir` |
| `update readme` | `docs(readme): adiciona exemplos de uso` |
| `mudei tudo` | `refactor: separa regras em regras.ts` + `refactor: separa leitura em armazenamento.ts` + `test: adiciona testes das regras` |

A última linha mostra o teste que vale mais que as regras: **se você não consegue escolher um tipo, o commit está grande demais.** "Mudei tudo" não tem tipo porque são várias mudanças, que deviam ser vários commits. O padrão te empurra pra commits menores, mais fáceis de revisar e de desfazer.

## O porquê no corpo, e a mudança que quebra

O diff mostra **o que** mudou. Só a mensagem conta **por quê**:

```text
fix(storage): grava tarefas com escrita atômica

Se o processo era interrompido no meio do writeFile, o tarefas.json
ficava pela metade e o programa não abria mais. Agora grava num
arquivo .tmp e renomeia.

Closes #18
```

Daqui a um ano, alguém vai olhar o `.tmp` e pensar "dá pra simplificar". O corpo responde e impede que o bug volte. O `Closes #18` fecha a issue 18 no GitHub quando o commit chega na branch principal.

Quando uma mudança **quebra a compatibilidade** (quem usava a versão antiga precisa mudar algo), marque com `!` depois do tipo, e explique no rodapé:

```text
feat(storage)!: salva tarefas em objeto com campo versao

BREAKING CHANGE: arquivos tarefas.json no formato antigo (array puro)
não são mais lidos. Rode `tarefas migrar` para converter.
```

Isso sobe o **MAJOR** (1.4.2 → 2.0.0). Com as mensagens estruturadas, ferramentas como o **release-please** e o **semantic-release** leem os commits desde a última versão, decidem o próximo número e escrevem o changelog. E um hook com o **commitlint** recusa mensagens fora do padrão ([[Git Hooks]]).

> [!info]- Aprofundamento: português ou inglês?
> Em projetos públicos e times internacionais, a mensagem vai em inglês (`feat: add priority filter`). Em projetos pessoais, português serve. O que importa é ser consistente dentro do repositório. Os tipos (`feat`, `fix`) ficam sempre em inglês. Pra treinar, veja [[Inglês em Commits, Issues e PRs]].

## Resumo

- Formato: `tipo(escopo): descrição`. Só a primeira linha é obrigatória.
- `feat` é algo novo (MINOR); `fix` corrige o que existia (PATCH); `!` ou `BREAKING CHANGE:` sobe o MAJOR.
- Descrição no imperativo, específica, curta: o que o commit faz.
- Não consegue escolher um tipo? O commit está grande demais.
- O corpo conta o porquê, que o diff não mostra.

## Pratique

**Onde fazer:** no papel pra reescrever as mensagens; os cinco commits de verdade, nos repositórios dos seus projetos.

**Desafio (25 min).** Você entrou num time e o tech lead pediu pra limpar o histórico de uma branch antes do PR. Reescreva estas mensagens no padrão (a descrição do que o commit mudou está entre parênteses):

1. `arrumei` (o comando `done` aceitava id negativo; agora recusa)
2. `coisas novas` (criou o comando `stats`, que mostra total e concluídas)
3. `readme` (adicionou a seção de instalação no README)
4. `limpeza` (renomeou variáveis em `formatar.ts`, sem mudar a saída)
5. `deps` (atualizou o TypeScript no `package.json`)
6. `formato novo` (o `tarefas.json` virou objeto com campo `versao`; o formato antigo não é mais lido)

Depois, nos seus próximos cinco commits de verdade, use o padrão, e escreva pelo menos um com corpo.

> [!todo] Pronto quando
> - as seis mensagens têm um tipo só cada uma, e a 6 está marcada como breaking change;
> - `git log --oneline --grep "^feat"` no seu projeto lista só os commits de funcionalidade;
> - pelo menos um dos seus commits mostra corpo em `git log -1 --format=%B <hash>`.

> [!tip]- Dica
> Pergunte, pra cada uma: o usuário ganhou algo novo, algo que estava errado ficou certo, ou nada mudou pra ele?

> [!success]- Solução
> ```text
> 1. fix(cli): recusa id negativo no comando done
> 2. feat(cli): adiciona comando stats com total e concluídas
> 3. docs(readme): adiciona seção de instalação
> 4. refactor(formatar): renomeia variáveis para nomes descritivos
> 5. build: atualiza typescript
> 6. feat(storage)!: salva tarefas em objeto com campo versao
>
>    BREAKING CHANGE: o formato antigo (array puro) não é mais lido.
> ```
> A 1 é `fix` porque o comando existia e aceitava um valor errado. A 4 é `refactor` porque a saída não mudou. O erro mais comum é a 5 virar `fix` ou `feat`: atualizar dependência não muda nada pro usuário, é `build` (ou `chore`, em times que não usam `build`).

No [[Gerenciador de Tarefas no Terminal]], o "Pronto quando" pede um histórico inteiro neste padrão.

## Me teste

> [!question]- Qual a diferença entre `feat` e `fix`, e o que cada um faz com a versão?
> `feat` adiciona uma funcionalidade nova e sobe o MINOR. `fix` corrige algo que já existia e estava errado, e sobe o PATCH.

> [!question]- O que vai no corpo do commit?
> O porquê da mudança e o contexto que o diff não mostra, como o bug que ela evita.

> [!question]- Como marcar uma mudança que quebra compatibilidade?
> Com `!` depois do tipo ou escopo (`feat(storage)!:`) e, de preferência, um rodapé `BREAKING CHANGE:` explicando o que quem usa precisa fazer. Isso sobe o MAJOR.

> [!question]- Você não consegue escolher um tipo pro commit. O que isso indica?
> Que ele está grande demais: tem várias mudanças misturadas, que deviam ser commits separados.

> [!question]+ Você trocou um `for` por `map` sem mudar o resultado. Qual tipo?
> - a) `feat`
> - b) `fix`
> - c) `chore`
> - d) `refactor`
>
> > [!check]- Resposta
> > **d)** `refactor` muda o código sem mudar o comportamento. A c) é a tentação comum, mas `chore` é manutenção fora do código do produto (configuração, dependências). E não é `feat` nem `fix`, porque nada mudou pro usuário.

## Consulta rápida

| Tipo | Uso |
|---|---|
| `feat:` | Funcionalidade nova (MINOR) |
| `fix:` | Correção de bug (PATCH) |
| `docs:` | Documentação |
| `refactor:` | Estrutura, sem mudar comportamento |
| `test:` | Testes |
| `build:` / `ci:` | Dependências / pipeline |
| `chore:` | Manutenção |
| `tipo!:` + `BREAKING CHANGE:` | Quebra compatibilidade (MAJOR) |

- [Especificação Conventional Commits 1.0.0](https://www.conventionalcommits.org/pt-br/v1.0.0/): o padrão oficial, curto e em português.

## Conexões

**Antes:** [[Git Básico]] · **Depois:** [[Git Flow]] · **Relacionados:** [[Tags e Versionamento Semântico]], [[Git Hooks]], [[Inglês em Commits, Issues e PRs]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]], [[Estruturas de Dados do Zero]]
