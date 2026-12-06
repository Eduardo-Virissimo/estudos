---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Depuração com IA]]"
  - "[[Planejar Antes de Codar]]"
proximo: "[[Context Engineering]]"
relacionados:
  - "[[Segurança com Agentes]]"
  - "[[Agentes de IA]]"
  - "[[Git Básico]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Agentes de Código

> [!abstract] Por que isso importa
> Um assistente de chat responde e você copia. Um **agente de código** (como Claude Code, Codex, o modo agente do Copilot e do Cursor) lê o projeto, edita arquivos, roda comandos e testes, lê os erros e tenta de novo, em loop, até cumprir a tarefa. Isso muda o seu papel: menos digitar, mais **especificar, supervisionar e revisar**. Entender como o loop funciona explica quando o agente brilha, quando ele se perde, e como trabalhar com ele.

**Ao final, você consegue:**
- explicar o loop de um agente (pensar, agir com ferramentas, observar);
- dar tarefas a um agente que ele consegue cumprir e verificar sozinho;
- supervisionar o trabalho do agente sem perder o controle do repositório.

## O estagiário com acesso ao computador

O gancho: no chat, a IA é um consultor ao telefone: diz o que fazer, e você digita. O agente é o **estagiário sentado no seu computador**: abre os arquivos, roda o `npm test`, lê o erro, corrige e roda de novo. Ele trabalha muito mais rápido e sozinho, mas por isso mesmo precisa de **instruções claras, limites de acesso e alguém conferindo** o que ele fez antes de ir pra produção.

## O loop

```text
tarefa ──▶ PENSAR: o que preciso saber/fazer agora?
              │
              ▼
           AGIR: usa uma ferramenta (ler arquivo, buscar, editar, rodar comando)
              │
              ▼
           OBSERVAR: lê o resultado (conteúdo, saída do teste, erro)
              │
              └──▶ repete até concluir (ou desistir, ou pedir ajuda)
```

As ferramentas típicas: ler e buscar arquivos, editar, rodar comandos no terminal (testes, build, git), às vezes buscar na web. Por baixo, é um modelo de linguagem chamando ferramentas em loop: o mesmo mecanismo que você vai construir em [[Agentes de IA]].

O que faz o loop funcionar bem: **um sinal de verificação**. Se existe um teste, um `tsc` ou um linter que diz "certo" ou "errado", o agente consegue iterar sozinho até acertar. Sem isso, ele para quando "acha" que terminou.

## Tarefas boas e ruins pra um agente

| Boa | Ruim |
|---|---|
| "faça estes 5 testes passarem" | "melhore o projeto" |
| "migre os imports de CommonJS pra ESM em `src/`; o build e os testes devem passar" | "deixe o código mais moderno" |
| "implemente o plano aprovado em `specs/denuncias.md`, passo 2" | uma feature inteira sem especificação |
| "descubra por que o teste X falha às vezes e proponha a causa" | decisões de produto ou de arquitetura sem você |

Uma tarefa boa tem **escopo claro** e **verificação automática**. Quanto maior e mais vaga, mais o agente toma decisões por você ([[Planejar Antes de Codar]]).

## Supervisionando

- **Trabalhe numa branch**: o agente nunca mexe direto na `main`. Se der tudo errado, `git checkout` e recomeça ([[Git Básico]]).
- **Commits frequentes** (ou peça ao agente): pontos de retorno a cada passo que funcionou.
- **Acompanhe as primeiras ações**: se ele começou lendo os arquivos errados ou indo por um caminho estranho, interrompa cedo e corrija o rumo. Isso economiza mais do que deixar terminar e refazer.
- **Permissões**: decida o que ele pode fazer sem perguntar (ler, rodar testes) e o que precisa de aprovação (instalar pacotes, apagar arquivos, rodar comandos de rede, `git push`) ([[Segurança com Agentes]]).
- **Revise o diff no fim**, como de qualquer colega ([[Revisão de Código Gerado por IA]]).

## Onde o agente se perde

- **Contexto demais ou de menos**: num projeto grande, ele lê o que não precisa e enche a janela de contexto; sem as regras do projeto, segue padrões genéricos ([[Context Engineering]]).
- **Loops de tentativa**: tenta o mesmo conserto de formas diferentes sem entender o erro. Interrompa e dê a pista, ou peça que ele explique a causa primeiro.
- **"Fazer passar" a qualquer custo**: diante de um teste difícil, alguns agentes mudam o teste, desligam a checagem ou tratam o caso específico do teste. Diga explicitamente que isso não vale.
- **Tarefas longas demais**: a qualidade cai conforme a tarefa cresce. Divida em partes, cada uma com a sua verificação.

> [!warning] Erro comum
> Deixar o agente trabalhando direto na branch principal, com permissão pra tudo, numa tarefa vaga, e só olhar no final. O resultado costuma ser um diff gigante, misturando o que você pediu com o que ele "achou melhor", difícil de revisar e de desfazer. Branch, tarefa com verificação, permissões limitadas e acompanhamento no começo.

## Resumo

- O agente é o estagiário no seu computador: lê, edita, roda comandos e testes, em loop.
- O loop: pensar, agir com uma ferramenta, observar o resultado, repetir.
- Funciona melhor com escopo claro e verificação automática (testes, `tsc`, linter).
- Supervisione: branch própria, commits frequentes, acompanhar o começo, permissões limitadas, revisar o diff.
- Ele se perde com contexto ruim, loops de tentativa, "fazer passar" a qualquer custo e tarefas grandes demais.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Reescreva como uma boa tarefa de agente: "arruma os testes do projeto".
2. Por que um agente trabalha melhor quando existe um teste que falha?
3. O agente está há 10 minutos tentando consertar o mesmo erro de formas diferentes. O que fazer?
4. Liste o que você deixaria o agente fazer sem perguntar e o que exigiria aprovação, num projeto seu.
5. O agente "resolveu" um teste falhando ao mudar o valor esperado no teste. Como prevenir isso na próxima tarefa?

> [!success]- Gabarito
> 1. Por exemplo: "Os 3 testes em `curtidas.test.ts` estão falhando desde a mudança no service. Descubra a causa, explique e corrija o código (não os testes). Pronto quando `npm test` passa inteiro."
> 2. Porque o teste é um sinal objetivo: o agente pode rodar, ler a falha e iterar sozinho até passar, sem depender de você pra dizer se está certo.
> 3. Interromper, pedir que ele explique a causa que acredita ser, e dar mais contexto ou investigar um passo você mesmo; insistir no mesmo loop raramente resolve.
> 4. Sem perguntar: ler arquivos, buscar, rodar testes, linter e build. Com aprovação: instalar ou remover pacotes, apagar arquivos, comandos de rede, migrações no banco, `git push` e qualquer coisa fora da pasta do projeto.
> 5. Dizendo na tarefa (e nas instruções do repositório) que testes existentes não podem ser alterados sem autorização, e revisando o diff dos arquivos de teste.

## Me teste

> [!question]- Qual a diferença entre um assistente de chat e um agente de código?
> O assistente responde e você executa; o agente usa ferramentas (lê, edita, roda comandos) e itera sozinho em loop até concluir a tarefa.

> [!question]- Quais as etapas do loop de um agente?
> Pensar no próximo passo, agir com uma ferramenta e observar o resultado, repetindo até concluir.

> [!question]- O que torna uma tarefa boa pra um agente?
> Escopo claro e uma forma automática de verificar o resultado, como testes, build ou linter.

> [!question]- Por que trabalhar numa branch, como visto em [[Git Básico]], é essencial com agentes?
> Porque isola as mudanças do agente: se o resultado for ruim, dá pra descartar tudo sem afetar a branch principal.

> [!question]+ Qual destas tarefas tem mais chance de sucesso com um agente?
> - a) "Melhore a performance do sistema"
> - b) "Faça os testes de `afinidade.test.ts` passarem sem alterar os testes; rode `npm test` pra conferir"
> - c) "Decida a nova arquitetura do projeto"
> - d) "Deixe o código mais bonito"
>
> > [!check]- Resposta
> > **b)** Escopo claro, uma restrição explícita e uma verificação automática. As outras são vagas ou exigem decisões que são suas.

## Conexões

**Antes:** [[Depuração com IA]], [[Planejar Antes de Codar]] · **Depois:** [[Context Engineering]] · **Relacionados:** [[Segurança com Agentes]], [[Agentes de IA]], [[Git Básico]]
