---
tipo: nota
importancia: alta
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Comunicação]]"
  - "[[Ler Mensagens de Erro]]"
proximo: "[[Escrita Técnica]]"
relacionados:
  - "[[Debugging]]"
  - "[[Depuração com IA]]"
  - "[[Prompt Engineering]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Como Fazer Boas Perguntas

> [!abstract] Por que isso importa
> "Não tá funcionando, alguém ajuda?" é a pergunta que todo mundo ignora, não por maldade, mas porque não dá pra ajudar sem informação. Uma boa pergunta tem contexto, o erro exato, o que você já tentou e um exemplo mínimo, e recebe resposta em minutos. A mesma estrutura vale pra um colega, um fórum, uma issue no GitHub e uma IA ([[Depuração com IA]]). E muitas vezes, ao escrever a pergunta direito, você mesmo descobre a resposta.

**Ao final, você consegue:**
- escrever uma pergunta com contexto, objetivo, erro exato, tentativas e exemplo mínimo;
- montar um exemplo mínimo reproduzível;
- saber quanto tentar sozinho antes de perguntar, e como fechar o ciclo depois.

## O médico por telefone

O gancho: você liga pro médico e diz "tô passando mal". Ele não tem como ajudar. Agora: "desde ontem tenho febre de 38,5, dor de garganta, tomei paracetamol às 8h e baixou um pouco, não tenho alergia". Em um minuto, ele sabe o que fazer. Quem vai te ajudar não está dentro da sua cabeça nem da sua tela: a pergunta é tudo o que ele vê.

## A anatomia da boa pergunta

```text
1. OBJETIVO       o que estou tentando fazer (e por quê, se ajudar)
2. CONTEXTO       ambiente, versões, onde acontece
3. O PROBLEMA     o que eu esperava × o que acontece, com o erro EXATO (texto, não print)
4. TENTATIVAS     o que já tentei e o resultado de cada uma
5. EXEMPLO        o menor código que reproduz o problema
```

```text
RUIM:
  o prisma não funciona, alguém sabe?

BOA:
  Estou criando a rota de bloquear jogador no Duos (Express 5, Prisma 6, Postgres 17).
  Ao bloquear duas vezes o mesmo jogador, esperava um 409, mas recebo 500:

    PrismaClientKnownRequestError: Unique constraint failed on the fields: (`bloqueador_id`,`bloqueado_id`)
    code: 'P2002'

  Já tentei: envolver em try/catch e checar `erro.code === "P2002"`, mas o catch não pega,
  o erro chega direto no middleware. Código mínimo:

    router.post("/bloqueios", exigirLogin, async (req, res) => {
      try { prisma.bloqueio.create({ data: {...} }); res.status(201).end(); }
      catch (erro) { if (erro.code === "P2002") return res.status(409).end(); throw erro; }
    });

  O que estou deixando passar?
```

(A resposta, aliás, está no exemplo: falta o `await`, então a promise rejeita fora do `try`. É comum descobrir isso ao montar a pergunta.)

## O exemplo mínimo reproduzível

É o menor pedaço de código que **ainda** mostra o problema, sem o resto do projeto. Como montar:
1. Comece pelo código real que falha.
2. Vá **removendo** o que não é necessário (outras rotas, middlewares, campos) e confira, a cada corte, se o erro continua.
3. Pare quando qualquer corte a mais faz o erro sumir.

Os dois ganhos: quem ajuda entende em segundos, e, em metade das vezes, **você encontra a causa** no meio do processo, porque o corte que faz o erro sumir aponta pra ela ([[Debugging]]).

## Antes de perguntar, e depois

**Antes** (mas sem exagerar):
- leia a mensagem de erro inteira ([[Ler Mensagens de Erro]]);
- busque o erro exato (entre aspas) na documentação, nas issues da biblioteca e na web;
- tente uma ou duas hipóteses.

A regra prática: **15 a 30 minutos sem progresso, pergunte**. Antes disso, você perde a chance de aprender tentando; muito depois, perde tempo do projeto.

**Onde**: dúvida do projeto, no canal do time (não no privado, pra todos aprenderem e a resposta ficar registrada); bug de biblioteca, nas issues dela, depois de procurar se já existe.

**Depois**:
- **feche o ciclo**: conte o que resolveu ("era o `await`, obrigado!"). Quem ajudou quer saber, e o próximo que buscar encontra a resposta;
- se você mesmo descobriu, **responda a própria pergunta**;
- anote pra não perguntar de novo.

> [!warning] Erro comum
> Mandar só "oi, tudo bem? posso fazer uma pergunta?" e esperar a resposta pra só então perguntar. A pessoa responde "pode", e aí espera mais 10 minutos você escrever. Mande a pergunta completa de uma vez; quem ler responde quando puder. E mande o erro como **texto**, não como print da tela: texto dá pra copiar e buscar.

## Resumo

- O médico por telefone: quem ajuda só vê a sua pergunta.
- Objetivo, contexto, esperado × aconteceu com o erro exato, tentativas, exemplo mínimo.
- Exemplo mínimo: corte até o erro sumir; muitas vezes revela a causa.
- Pesquise antes, mas 15 a 30 minutos sem progresso é a hora de perguntar; no canal do time.
- Feche o ciclo contando o que resolveu; pergunta completa de uma vez, erro como texto.

## Pratique

**Onde fazer:** no papel ou num arquivo `perguntas.md` em `~/lab/soft-skills`, usando erros reais que você teve.

**Desafio (30 min).** Escolha dois problemas reais que você enfrentou estudando (um erro de código e uma dúvida de conceito). Pra cada um, escreva a pergunta completa com os cinco elementos. No de código, monte o exemplo mínimo cortando até o erro sumir e anote o que descobriu no processo.

> [!todo] Pronto quando
> - as duas perguntas têm objetivo, contexto, esperado × aconteceu, tentativas e exemplo (ou trecho) mínimo;
> - o erro está como texto completo, não resumido;
> - o exemplo mínimo tem menos de 20 linhas e ainda reproduz o problema;
> - você anotou se, ao montar a pergunta, descobriu a resposta sozinho.

> [!tip]- Dica
> Se não tiver um erro recente, crie um no laboratório: uma função `async` chamada sem `await` dentro de `try/catch`, ou um `map` em `undefined`. Depois escreva a pergunta como se não soubesse a causa.

> [!success]- Solução
> Uma pergunta de conceito bem feita:
> ```text
> Objetivo: entender quando usar `type` e quando usar `interface` no TypeScript.
> Contexto: TS 5.6, projeto do Duos. Li a seção do handbook sobre "Differences Between Type Aliases and Interfaces".
> Dúvida: entendi que interface pode ser reaberta (declaration merging), mas não sei se isso
> importa num projeto de aplicação, ou só em bibliotecas. No nosso caso (tipos de props e de
> respostas da API), existe alguma razão prática pra preferir um dos dois?
> Já pensei: usar `type` em tudo por consistência, mas o ESLint do projeto sugere interface.
> ```
> O erro mais comum é perguntar "qual a diferença entre type e interface?" sem dizer o que já leu e onde está a dúvida de verdade, o que gera respostas genéricas que você já conhecia.

## Me teste

> [!question]- Quais os cinco elementos de uma boa pergunta técnica?
> Objetivo, contexto, o problema (esperado × aconteceu, com o erro exato), o que já tentou e um exemplo mínimo.

> [!question]- Como montar um exemplo mínimo reproduzível?
> Partir do código que falha e ir removendo o que não é necessário, conferindo a cada corte que o erro continua, até não dar pra cortar mais.

> [!question]- Por que perguntar no canal do time, e não no privado?
> Pra que outros aprendam, possam ajudar e a resposta fique registrada pra quem tiver a mesma dúvida.

> [!question]- Como a habilidade de [[Ler Mensagens de Erro]] ajuda a fazer boas perguntas?
> Lendo o erro inteiro, você entende o que importa nele, muitas vezes resolve sozinho e, se não, sabe qual parte incluir na pergunta.

> [!question]+ Qual destas mensagens tem mais chance de receber ajuda rápida?
> - a) "Oi, alguém pode me ajudar?"
> - b) "O login não funciona"
> - c) "Ao fazer POST /login com senha certa recebo 401; o cookie não aparece nas DevTools. Express 5 + express-session, front em outra porta. Já conferi `credentials: 'include'`. Trecho: ..."
> - d) Um print da tela inteira, sem texto
>
> > [!check]- Resposta
> > **c)** Tem objetivo, o erro, o contexto, o que já foi tentado e o código. As outras obrigam quem ajuda a perguntar tudo de novo.

## Conexões

**Antes:** [[Comunicação]], [[Ler Mensagens de Erro]] · **Depois:** [[Escrita Técnica]] · **Relacionados:** [[Debugging]], [[Depuração com IA]], [[Prompt Engineering]]
