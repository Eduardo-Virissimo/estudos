---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Debugger no VS Code]]"
  - "[[Entrada e Saída]]"
proximo: "[[Profiling]]"
relacionados:
  - "[[JSON]]"
  - "[[Exceções e try-catch]]"
  - "[[Gerenciador de Pacotes]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/debugging
nivel: escrito
revisado:
---

# Logs

> [!abstract] Por que isso importa
> Em produção não existe depurador: o servidor está rodando, um usuário reclama que o pagamento falhou às 14h32, e a única testemunha é o log. Se ele diz só "erro", você não tem nada. Se ele diz qual usuário, qual pedido, qual etapa e qual erro, você resolve em minutos. Escrever bons logs é escrever as pistas que o você do futuro vai precisar.

**Ao final, você consegue:**
- escolher o nível certo (debug, info, warn, error) pra cada mensagem;
- escrever logs estruturados em JSON com Pino, com contexto que dá pra filtrar;
- evitar os dois erros mais caros: logar dado sensível e logar sem contexto.

## A caixa-preta do avião

O log é a **caixa-preta do avião**: ninguém olha enquanto o voo vai bem, mas quando algo dá errado, é a única forma de saber o que aconteceu. E ela só ajuda se gravou as coisas certas antes do acidente. Esse é o gancho: você escreve o log **agora** pensando no dia do problema.

Um bom log responde: **quando** (horário), **o quê** (a mensagem), **quanto importa** (o nível) e **em qual contexto** (qual usuário, qual tarefa, qual requisição).

```ts
// Ruim: não diz nada no dia do problema
console.log("erro");

// Bom: dá pra investigar sem depurador
logger.error({ tarefaId: 37, operacao: "salvar", err }, "falha ao salvar tarefa");
```

## Os níveis: o volume de cada mensagem

Cada mensagem tem um nível. Em produção você liga só os níveis de cima e silencia o resto; em desenvolvimento, liga tudo.

| Nível | Quando usar | Exemplo |
|---|---|---|
| `error` | algo falhou e precisa de atenção | não conseguiu salvar no disco |
| `warn` | algo estranho, mas o programa seguiu | arquivo antigo sem "prioridade", assumiu "media" |
| `info` | eventos normais e importantes do negócio | tarefa criada, servidor iniciou na porta 3000 |
| `debug` | detalhes pra investigar, desligado em produção | lista filtrada tem 12 itens |

A pergunta que decide: **se isso aparecer às 3 da manhã, alguém precisa acordar?** Sim é `error`. "Vale olhar amanhã" é `warn`. "É bom saber que aconteceu" é `info`. "Só me interessa debugando" é `debug`.

> [!warning] Erro comum
> Tudo como `error`. Se o log de erro tem 400 mensagens por hora e 395 são normais ("usuário digitou senha errada" é comportamento esperado, é `info` ou `warn`), ninguém olha mais, e o erro de verdade se perde no meio.

## Log estruturado: JSON em vez de frase

Uma frase como `"Tarefa 37 do usuário ana salva em 12ms"` é fácil de ler e difícil de **filtrar**: como achar todas as tarefas que demoraram mais de 100ms? Um log estruturado grava cada informação num campo:

```json
{"level":30,"time":1764950000000,"tarefaId":37,"usuario":"ana","duracaoMs":12,"msg":"tarefa salva"}
```

Agora qualquer ferramenta filtra `duracaoMs > 100` ou `usuario = "ana"`. O **Pino** é a biblioteca de log mais usada no Node, e grava exatamente nesse formato:

```ts
import pino from "pino";

// nível por variável de ambiente: LOG_LEVEL=debug em desenvolvimento
export const logger = pino({ level: process.env.LOG_LEVEL ?? "info" });

logger.info({ tarefaId: 37, duracaoMs: 12 }, "tarefa salva");

// Logger filho: todo log dele carrega o contexto, sem repetir
const log = logger.child({ comando: "add" });
log.debug({ titulo }, "validando título");

try {
  await salvarTarefas(tarefas);
} catch (err) {
  log.error({ err }, "falha ao salvar"); // o Pino serializa o erro com mensagem e stack
}
```

Pra ler bonito no terminal durante o desenvolvimento, passe a saída pelo `pino-pretty`: `npx tsx src/main.ts | npx pino-pretty`. Em produção, fica o JSON, que é o que as ferramentas leem.

> [!warning] Erro comum
> Escrever o log com texto concatenado: `log.info("tarefa " + id + " salva")`. Você perde o campo `tarefaId` e volta a ter uma frase impossível de filtrar. Passe o contexto como objeto no primeiro argumento.

## O que nunca vai pro log

Log fica guardado, é copiado pra várias ferramentas e lido por muita gente. Por isso **nunca** registre:

- senhas, tokens, chaves de API, o header `Authorization`;
- dados pessoais além do necessário (CPF, cartão, endereço completo): isso também é questão de LGPD;
- o corpo inteiro de uma requisição "só pra garantir".

O Pino tem a opção `redact`, que apaga campos sensíveis automaticamente:

```ts
const logger = pino({ redact: ["req.headers.authorization", "*.senha", "*.token"] });
logger.info({ usuario: { email: "ana@x.com", senha: "123" } }, "login");
// {"usuario":{"email":"ana@x.com","senha":"[Redacted]"},"msg":"login"}
```

> [!info]- Aprofundamento: por que não só console.log?
> O `console.log` não tem níveis que dá pra desligar, não gera JSON e é síncrono no terminal (pode atrasar um servidor sob carga). Num script de 50 linhas, ele basta. Num serviço que roda dias seguidos, use uma biblioteca de log. Em [[Observabilidade]], os logs se juntam com métricas e traces.

## Resumo

- O log é a caixa-preta do avião: escreva agora as pistas que você vai precisar no dia do problema.
- Use o nível certo: error acorda alguém, warn é pra olhar depois, info é evento normal, debug é investigação.
- Log estruturado (JSON com campos) dá pra filtrar; frase concatenada não.
- Pino com `child` carrega contexto sem repetição, e `pino-pretty` deixa legível no desenvolvimento.
- Nunca logue senha, token ou dado pessoal sem necessidade; use `redact`.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (30 min).** Instale o Pino no gerenciador (`npm install pino` e `npm install -D pino-pretty`) e crie `src/log.ts` com um logger cujo nível vem de `LOG_LEVEL` (padrão `warn`, pra não poluir a saída do CLI). Registre: `info` quando uma tarefa é criada, concluída ou removida (com o id); `warn` quando um arquivo antigo é carregado sem algum campo; `error` quando salvar falha (com o erro). Adicione a opção `--verbose` que muda o nível pra `debug`.

> [!todo] Pronto quando
> - `tarefas list` continua mostrando só a lista, sem nenhum log misturado;
> - `LOG_LEVEL=info tarefas add "X"` mostra um JSON com `tarefaId`;
> - `tarefas list --verbose | npx pino-pretty` mostra os logs de debug legíveis;
> - nenhum log usa texto concatenado com o contexto.

> [!tip]- Dica
> Um CLI mistura duas saídas: o resultado pro usuário e os logs. Mande os logs pro **stderr** (`pino({...}, pino.destination(2))`), e o resultado continua sozinho no stdout. Assim `tarefas list > lista.txt` grava só a lista.

> [!success]- Solução
> ```ts
> // src/log.ts
> import pino from "pino";
>
> const verbose = process.argv.includes("--verbose");
> export const logger = pino(
>   { level: verbose ? "debug" : (process.env.LOG_LEVEL ?? "warn") },
>   pino.destination(2), // stderr: os logs não se misturam com a saída do comando
> );
>
> // src/cli/executar.ts (trecho)
> const log = logger.child({ comando: "add" });
> const novas = incluirTarefa(tarefas, titulo);
> const criada = novas.at(-1)!;
> log.info({ tarefaId: criada.id }, "tarefa criada");
> ```
> O erro mais comum é deixar o nível padrão em `info` num CLI: aí toda execução imprime JSON junto com a lista, e o comando fica ilegível. Em servidor, `info` é o padrão certo; em CLI, `warn`.

## Me teste

> [!question]- Quais informações um bom log precisa ter?
> Quando aconteceu, o que aconteceu, o nível de importância e o contexto (qual usuário, qual recurso, qual operação) pra dar pra investigar sem depurador.

> [!question]- Qual a vantagem de um log estruturado em JSON sobre uma frase?
> Cada informação fica num campo, então ferramentas conseguem filtrar e agregar (todas as requisições de um usuário, todas acima de 100ms). Uma frase só dá pra buscar por texto.

> [!question]- Cite três coisas que nunca devem ir pro log.
> Senhas, tokens/chaves de API (incluindo o header `Authorization`) e dados pessoais além do necessário, como CPF ou cartão.

> [!question]- Por que, no processo de [[Debugging]], um bom log ajuda tanto quanto o depurador em produção?
> Porque em produção não dá pra pausar o programa: o log é o que permite reproduzir e isolar o problema, mostrando o valor das coisas em cada etapa no momento em que falhou.

> [!question]+ Um usuário digitou a senha errada no login. Qual nível de log?
> - a) `error`, porque o login falhou
> - b) `info` ou `warn`, porque é um comportamento esperado
> - c) `debug`, porque não importa
> - d) Nenhum: senha errada não se loga
>
> > [!check]- Resposta
> > **b)** É algo que acontece normalmente, não uma falha do sistema; `warn` se você quer acompanhar tentativas repetidas. Usar `error` (a) enche o log de erro de ruído e esconde as falhas reais. E pode logar o evento, só nunca a senha digitada.

## Consulta rápida

| Pino | O que faz |
|---|---|
| `pino({ level: "info" })` | cria o logger com nível mínimo |
| `logger.info({ id }, "msg")` | log com contexto em campos |
| `logger.child({ comando })` | logger que sempre inclui esse contexto |
| `logger.error({ err }, "msg")` | serializa o erro com stack |
| `pino({ redact: ["*.senha"] })` | apaga campos sensíveis |
| `... \| npx pino-pretty` | leitura bonita no terminal |

- [Documentação do Pino](https://getpino.io): opções, níveis, `redact` e destinos de saída.

## Conexões

**Antes:** [[Debugger no VS Code]], [[Entrada e Saída]] · **Depois:** [[Profiling]] · **Relacionados:** [[JSON]], [[Exceções e try-catch]], [[Gerenciador de Pacotes]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
