---
tipo: projeto
importancia: alta
tempo: 3 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Clean Code]]"
relacionados:
  - "[[Estruturas de Dados do Zero]]"
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/projetos
---

# Gerenciador de Tarefas Profissional

> [!abstract] Por que isso importa
> No Estágio 1 você fez o gerenciador funcionar. Aqui você faz ele funcionar **do jeito que um time aceitaria num code review**: com testes que pegam regressão, erros tratados com mensagem clara, dados de fora validados, classes onde elas ajudam e um README que alguém entende sem te perguntar nada. É exatamente a diferença entre "sei programar" e "sei trabalhar num código que outras pessoas mantêm", que é o que a entrevista de júnior tenta descobrir.

## O que você vai construir

A **versão 2.0.0** do repositório `tarefas`, o mesmo do [[Gerenciador de Tarefas no Terminal]]. Você não recomeça: refatora o que já existe, um passo de cada vez, sempre com os testes passando.

Pra quem usa, quase nada muda por fora. Muda por dentro, e muda o que acontece quando algo dá errado:

```bash
tarefas add ""
# Erro: o título não pode ser vazio. Exemplo: tarefas add "Estudar Vitest"

tarefas done 99
# Erro: não existe tarefa com id 99. Use "tarefas list" pra ver os ids.

# tarefas.json editado à mão e quebrado:
tarefas list
# Erro: tarefas.json está corrompido (linha 4: "prioridade" deve ser baixa, media ou alta).
# Seu arquivo foi copiado pra tarefas.json.bak antes de qualquer mudança.

npm test
#  ✓ test/regras.test.ts (14)
#  ✓ test/repositorio.test.ts (6)
#  ✓ test/cli.test.ts (9)
#  Test Files  3 passed · Tests  29 passed
```

A estrutura de pastas vira esta (o que é novo está comentado):

```text
src/
  dominio/
    tarefa.ts          esquema Zod + type Tarefa derivado dele          (novo)
    regras.ts          funções puras, agora testadas
    erros.ts           ErroDeTarefa, TarefaNaoEncontrada, ArquivoCorrompido (novo)
  dados/
    repositorio.ts     interface RepositorioDeTarefas                    (novo)
    repositorio-json.ts implementação que lê e grava o JSON             (novo)
    repositorio-memoria.ts implementação em memória, usada nos testes   (novo)
  cli/
    interpretar.ts     process.argv -> Comando
    executar.ts        Comando -> resultado (recebe o repositório de fora)
    formatar.ts
  main.ts              monta tudo e trata o erro que ninguém tratou
test/
  regras.test.ts · repositorio.test.ts · cli.test.ts
```

## Requisitos

**Obrigatórios (versão 2.0.0)**
- [ ] Testes com Vitest cobrindo todas as funções de `regras.ts` e os comandos da CLI
- [ ] Nenhuma regra de negócio depende de `fs`, `console` ou `process`: elas recebem dados e devolvem dados
- [ ] Erros próprios (`TarefaNaoEncontrada`, `TituloInvalido`, `ArquivoCorrompido`) com mensagem que diz o que fazer
- [ ] O conteúdo do `tarefas.json` é validado com Zod ao carregar; o `type Tarefa` é derivado do esquema
- [ ] Um `RepositorioDeTarefas` (interface) com duas implementações: JSON e memória
- [ ] O comando recebe o repositório por parâmetro (injeção de dependência): os testes usam o de memória
- [ ] Erro não tratado em `main.ts` vira mensagem amigável e código de saída `1`, sem stack trace na cara do usuário
- [ ] README com: o que é, como instalar, exemplos de uso, como rodar os testes e as decisões de design
- [ ] Histórico com Conventional Commits e a tag `v2.0.0`

**Extras (se sobrar tempo)**
- [ ] `--verbose` liga logs de debug (com Pino) sem poluir a saída normal
- [ ] Backup automático `tarefas.json.bak` antes de sobrescrever um arquivo que estava corrompido
- [ ] Cobertura de testes acima de 80% em `src/dominio` (`vitest --coverage`)
- [ ] Um comando novo (`edit <id> "<novo título>"`) feito com TDD: teste primeiro, código depois

## Etapas

### Etapa 1: rede de segurança antes de mexer
Antes de refatorar, escreva testes que descrevem o comportamento **atual**. Se um teste quebrar durante a refatoração, você mudou algo sem querer. Comece pelas funções puras de `regras.ts`: são as mais fáceis. Usa: [[Testes Automatizados]], [[Vitest]].
**Pronta quando:** `npm test` roda pelo menos 10 testes verdes, cobrindo adicionar, concluir, remover e os casos de borda (título vazio, id inexistente, lista vazia).

### Etapa 2: limpar o código com os testes ligados
Com a rede montada, aplique o que aprendeu: nomes que dizem a intenção, funções curtas que fazem uma coisa, duplicação removida. Refatore em passos pequenos e rode os testes a cada passo. Usa: [[Clean Code]], [[DRY, KISS e YAGNI]], [[Code Smells e Refatoração]].
**Pronta quando:** nenhuma função passa de ~25 linhas, nenhum nome genérico (`data`, `info`, `aux`) sobrou, e os testes da etapa 1 continuam verdes sem terem sido alterados.

### Etapa 3: erros que ajudam
Troque os `throw new Error("...")` soltos por classes de erro próprias, e trate tudo num lugar só, no `main.ts`. Cada mensagem diz o que aconteceu **e** o que fazer. Usa: [[Exceções e try-catch]], [[Debugging]].
**Pronta quando:** rodar cada comando com entrada errada mostra uma mensagem clara e termina com código `1`; nenhum caminho mostra stack trace pro usuário; há um teste pra cada tipo de erro.

### Etapa 4: não confiar no que vem de fora
O `tarefas.json` pode ter sido editado à mão. Descreva o formato com Zod, valide ao carregar e derive o `type Tarefa` do esquema, pra tipo e validação nunca saírem de sincronia. Usa: [[Validação com Zod]].
**Pronta quando:** um JSON com campo faltando, tipo errado ou prioridade inválida gera `ArquivoCorrompido` com a linha ou o campo do problema; há um `type Tarefa = z.infer<...>` e nenhum `as Tarefa` no código.

### Etapa 5: separar o "o quê" do "onde"
Crie a interface `RepositorioDeTarefas` e mova a leitura e escrita do JSON pra uma implementação. Faça uma segunda, em memória, e passe o repositório por parâmetro pros comandos. Agora os testes da CLI não tocam no disco. Usa: [[Orientação a Objetos]], [[Interfaces e Classes Abstratas]], [[Dependency Injection]], [[Repository]].
**Pronta quando:** `executar.ts` não importa `fs`; os testes de CLI usam o repositório em memória; trocar JSON por outro formato só exigiria uma classe nova.

### Etapa 6: entregar como profissional
README completo, commits organizados, versão marcada. Releia o código como se fosse de outra pessoa (você daqui a 3 meses). Usa: [[Ler Código de Outras Pessoas]], [[Conventional Commits]], [[Tags e Versionamento Semântico]].
**Pronta quando:** alguém que nunca viu o projeto consegue clonar, instalar, rodar e rodar os testes só lendo o README; a tag `v2.0.0` está no GitHub.

## Pronto quando

> [!todo] Pronto quando
> - `npm test` passa com pelo menos 25 testes, sem nenhum teste tocar no disco de verdade
> - toda entrada inválida (comando, id, título, JSON) gera mensagem clara e código de saída `1`
> - o tipo `Tarefa` vem do esquema Zod, e o JSON é validado ao carregar
> - os comandos recebem o repositório por parâmetro, com duas implementações (JSON e memória)
> - o README explica uso, testes e as três decisões de design mais importantes
> - a tag `v2.0.0` está publicada

## Como mostrar no portfólio

No README, abra com um GIF de 10 segundos do terminal e logo depois a seção **"Decisões de design"**, com três itens curtos: por que o repositório é uma interface (testes sem disco), por que o tipo vem do Zod (uma fonte de verdade) e por que os erros são classes (mensagem e código de saída num lugar só).

Numa entrevista, conte a história da refatoração: "fiz a versão 1 no Estágio 1, depois voltei, escrevi testes do comportamento antigo e refatorei com eles ligados". Mostre um commit de refatoração ao lado do teste que ficou verde antes e depois. Isso responde de uma vez três perguntas clássicas: como você testa, como você refatora sem quebrar e como você lida com código legado.

## Conexões

**Tópicos usados:** [[Clean Code]] · [[Code Smells e Refatoração]] · [[Testes Automatizados]] · [[Vitest]] · [[Mocks e Stubs]] · [[TDD (Test Driven Development)]] · [[Exceções e try-catch]] · [[Validação com Zod]] · [[Orientação a Objetos]] · [[Dependency Injection]] · [[Repository]] · [[Logs]] · **Relacionados:** [[Gerenciador de Tarefas no Terminal]] · [[Estruturas de Dados do Zero]]
