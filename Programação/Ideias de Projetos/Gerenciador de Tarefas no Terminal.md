---
tipo: projeto
importancia: alta
tempo: 3 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Async e Await]]"
relacionados:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/projetos
---

# Gerenciador de Tarefas no Terminal

> [!abstract] Por que isso importa
> Este é o projeto dos Estágios 1 e 3 do [[Roadmap]]. Ele é pequeno o bastante pra você terminar e grande o bastante pra juntar tudo do Estágio 1: TypeScript, arquivos, erros e Git. Numa entrevista, um CLI que você usa de verdade, com testes, PRs e versões no GitHub, mostra exatamente o que um time espera de alguém júnior: código organizado e o hábito de entregar.

## O que você vai construir

Um programa de linha de comando (CLI), em TypeScript, pra adicionar, listar, concluir e remover tarefas, salvando tudo num arquivo JSON. Você vai usar pra organizar a sua própria semana de estudos.

```bash
tarefas add "Estudar Promises" --prioridade alta
tarefas list
#  [ ] 1. Estudar Promises        (alta)
#  [x] 2. Configurar o tsconfig   (média)
tarefas done 1
tarefas remove 2
tarefas stats
#  2 tarefas · 1 concluída (50%)
```

O código fica separado em módulos, cada um com uma responsabilidade:

```text
src/
  tipos.ts          type Tarefa e type Comando (união discriminada)
  regras.ts         adicionar, concluir, remover, filtrar: funções puras, sem console nem fs
  armazenamento.ts  carregar() e salvar(): o único arquivo que usa fs
  cli.ts            lê process.argv e transforma em Comando
  formatar.ts       monta o texto que aparece no terminal
  main.ts           junta tudo
```

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] `add "<título>"` cria uma tarefa e recusa título vazio ou repetido
- [ ] `list` mostra todas, com `[ ]` ou `[x]`
- [ ] `done <id>` e `remove <id>`, com erro claro se o id não existir
- [ ] salva em `tarefas.json` e funciona no primeiro uso, quando o arquivo ainda não existe
- [ ] `help` (e comando desconhecido) mostra como usar
- [ ] código de saída `1` quando algo dá errado
- [ ] TypeScript com `strict: true` e nenhum `any`
- [ ] JSON corrompido gera uma mensagem clara, não um crash

**Extras (versões 1.x)**
- [ ] `--prioridade baixa|média|alta` no `add` e filtro no `list` (1.1.0)
- [ ] `stats` com total, concluídas e porcentagem (1.2.0)
- [ ] `edit <id> "<novo título>"`
- [ ] prazo (`--prazo 2026-12-01`) e aviso de tarefas atrasadas
- [ ] escrita atômica: grava num arquivo temporário e renomeia, pra não corromper se o programa cair
- [ ] comando global com `"bin"` no `package.json` e `npm link`

## Etapas

### Etapa 1: repositório e projeto
Crie o repositório no GitHub **antes** do primeiro código, com `.gitignore` de Node, e configure o TypeScript com `strict`. Usa: [[Git Básico]], [[Configurando um Projeto TypeScript]].
**Pronta quando:** `npm run check` passa num `main.ts` vazio e o primeiro commit está no GitHub.

### Etapa 2: as regras puras
Escreva `tipos.ts` e `regras.ts`: funções que recebem uma lista e devolvem uma lista **nova**, sem ler arquivo nem escrever no terminal. Teste chamando-as no `main.ts`. Usa: [[Funções]], [[Interfaces e Type Aliases]], [[Union Types e Narrowing]], [[Objetos e Arrays no JavaScript]].
**Pronta quando:** adicionar, concluir e remover funcionam no `main.ts` e nenhuma delas altera a lista original.

### Etapa 3: salvar e carregar
Implemente `armazenamento.ts`. Trate só o erro de arquivo inexistente (`ENOENT`) e deixe os outros subirem com uma mensagem clara. Usa: [[Async e Await]], [[Ler e Escrever Arquivos]], [[Módulos ES (import e export)]].
**Pronta quando:** fechar e abrir o programa mantém as tarefas, e um `tarefas.json` corrompido mostra um erro legível.

### Etapa 4: a linha de comando
Implemente `cli.ts` (argumentos viram um `Comando`) e `formatar.ts`. Use um `switch` exaustivo sobre o tipo do comando. Usa: [[Entrada e Saída]], [[Estruturas Condicionais]], [[Modularização]].
**Pronta quando:** todos os comandos obrigatórios funcionam pelo terminal e um comando desconhecido mostra o `help` com código de saída `1`.

### Etapa 5: publicar a 1.0.0
Escreva o README e publique a primeira versão com tag. Usa: [[GitHub e Pull Requests]], [[Tags e Versionamento Semântico]], [[Conventional Commits]].
**Pronta quando:** a tag `v1.0.0` está no GitHub e o README explica como instalar e usar cada comando.

### Etapa 6: versões 1.x em fluxo de time
Cada extra entra numa branch própria, por pull request, com um `CHANGELOG.md` atualizado. Usa: [[GitHub e Pull Requests]], [[Git Hooks]], [[Datas e Fusos Horários]].
**Pronta quando:** pelo menos dois extras entraram por PR e cada um tem a sua tag (`v1.1.0`, `v1.2.0`).

### Etapa 7: profissionalizar (Estágio 3)
Volte ao projeto depois do Estágio 3: escreva testes das regras, trate erros de forma centralizada e refatore o que ficou confuso. Usa: [[Testes Automatizados|Testes Unitários]], [[Vitest]], [[Code Smells e Refatoração|Refatoração]], [[Exceções e try-catch|Tratamento Global de Erros]], [[Code Smells e Refatoração|Code Smells]].
**Pronta quando:** `regras.ts` tem testes pra todos os comandos e a suíte roda num hook antes de cada commit.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios funcionam e a `v1.0.0` está no GitHub;
> - o histórico tem commits pequenos no padrão Conventional Commits e pelo menos dois PRs;
> - você usou o programa de verdade pra organizar a semana por 7 dias seguidos.

## Como mostrar no portfólio

No README, coloque: o que o programa faz em uma frase, um GIF ou print do terminal, como instalar, todos os comandos com exemplo e uma seção "Decisões" com dois ou três porquês (por que as regras são puras, por que só o `ENOENT` é tratado, por que união discriminada nos comandos). Numa entrevista, essas decisões são o que você conta: elas mostram que você pensou no código, não só que ele funciona.

## Conexões

**Tópicos usados:** [[Funções]] · [[Union Types e Narrowing]] · [[Async e Await]] · [[Ler e Escrever Arquivos]] · [[Git Básico]] · [[GitHub e Pull Requests]] · [[Testes Automatizados|Testes Unitários]] · **Relacionados:** [[Estruturas de Dados do Zero]]
