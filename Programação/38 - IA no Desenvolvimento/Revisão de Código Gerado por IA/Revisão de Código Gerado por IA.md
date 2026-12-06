---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Planejar Antes de Codar]]"
  - "[[Testes Automatizados]]"
proximo: "[[Depuração com IA]]"
relacionados:
  - "[[Code Review]]"
  - "[[Ler Código de Outras Pessoas]]"
  - "[[Code Smells e Refatoração]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Revisão de Código Gerado por IA

> [!abstract] Por que isso importa
> O código que a IA escreveu e você commitou é **seu**. Se quebrar produção, vazar dados ou ninguém conseguir manter, a responsabilidade é de quem aprovou, não da ferramenta. Como a IA escreve rápido, a habilidade que fica valiosa é **revisar** bem: ler cada mudança, entender, desconfiar dos pontos certos e ter testes que pegam o que a leitura deixou passar. É, cada vez mais, o que se espera de um júnior no dia a dia.

**Ao final, você consegue:**
- revisar um diff gerado por IA com um roteiro do que conferir;
- reconhecer os erros típicos que a IA comete;
- usar testes como rede de segurança e saber quando rejeitar e recomeçar.

## O fiscal de obra

O gancho: a construtora entregou a obra rápido e bonita. O **fiscal** não confere só se "parece uma casa": abre o quadro de luz, testa as tomadas, olha se o encanamento vai pro lugar certo, mede o que está escondido atrás do reboco. Os problemas caros nunca estão na pintura. Com código gerado por IA é igual: ele quase sempre **parece** bom. Os problemas estão nos casos de erro, na segurança e nas coisas que ele mudou sem você pedir.

## O roteiro

Leia o diff **inteiro** (não só o resumo que a IA escreveu sobre ele), nesta ordem:

**1. Escopo**: mudou só o que devia? Arquivos inesperados, reformatação de código não relacionado, dependências novas, testes alterados pra passar?

**2. Entendimento**: você consegue explicar cada linha? O que não entende, pergunte ou reescreva. Código que ninguém do time entende é dívida ([[Débito Técnico]]).

**3. Correção**: os casos de borda e de erro. Lista vazia, `null`, usuário sem permissão, requisição repetida, valores no limite.

**4. Segurança**: entrada validada? Consulta montada com concatenação ([[SQL Injection]])? Dados de outro usuário acessíveis? Segredo no código? Permissão conferida ([[Autorização e RBAC]])?

**5. Padrões do projeto**: segue a estrutura, os nomes e o tratamento de erros existentes, ou inventou um jeito novo?

**6. Testes**: existem, testam o comportamento (e não a implementação), e **falham** quando o código está errado?

## Os erros típicos da IA

| Erro | Como aparece |
|---|---|
| **escopo inflado** | "aproveitei e refatorei" arquivos que você não pediu |
| **teste que não testa** | `expect(mock).toHaveBeenCalled()` sem conferir o resultado; asserções que sempre passam |
| **teste ajustado ao bug** | o teste falhou, e a IA mudou o **teste** em vez do código |
| **tratamento de erro engolido** | `catch (e) { console.log(e) }` e segue como se nada tivesse acontecido |
| **caminho feliz só** | funciona no exemplo; quebra com lista vazia ou concorrência |
| **duplicação** | reescreveu uma função que já existia no projeto |
| **dependência desnecessária** | instalou uma biblioteca pra algo de 5 linhas |
| **API inventada** | método que não existe na versão instalada ([[Alucinações e Limites]]) |

## Testes como rede de segurança

Leitura cansa e deixa passar coisas; testes não cansam. Duas práticas:
- **Os critérios vêm antes**: os testes saem da especificação, idealmente escritos (ou ao menos revisados) por você antes da implementação ([[Planejar Antes de Codar]]).
- **Teste o teste**: quebre o código de propósito (troque um `>=` por `>`, comente uma validação) e veja se algum teste falha. Se nada falha, o teste não está protegendo aquilo.

E rode tudo: os testes, o linter, o `tsc`. Um agente que diz "os testes passam" pode estar falando de um subconjunto, ou de uma execução antiga.

## Quando rejeitar

Às vezes, revisar e consertar custa mais do que recomeçar. Rejeite e refaça (com um pedido melhor) quando:
- o diff ficou enorme e espalhado pra uma mudança pequena;
- a abordagem está errada desde a base;
- você não consegue entender o que foi feito.

Recomeçar com um plano melhor é rápido com IA; o custo afundado não é motivo pra aceitar código ruim.

> [!warning] Erro comum
> Revisar o **resumo** que a IA escreveu ("adicionei validação e testes") em vez do **diff**. O resumo é o que ela acha que fez, e às vezes descreve uma intenção que o código não cumpre. A fonte da verdade é o diff e os testes rodando, nunca a descrição.

## Resumo

- Você é o fiscal de obra: o código é seu, e os problemas caros estão escondidos, não na pintura.
- Roteiro: escopo, entendimento, correção (bordas e erros), segurança, padrões, testes.
- Erros típicos: escopo inflado, teste que não testa ou foi ajustado ao bug, erro engolido, só o caminho feliz.
- Teste o teste quebrando o código de propósito; rode testes, linter e `tsc` você mesmo.
- Revise o diff, não o resumo; rejeite e recomece quando consertar custar mais.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), numa branch descartável.

**Desafio (45 min).** Peça a um assistente, numa branch nova e com um pedido propositalmente vago ("adiciona bloqueio de jogadores"), que implemente a funcionalidade inteira. Depois, revise o diff com o roteiro da nota como se fosse o PR de um colega: anote cada problema, classifique pela etapa do roteiro e decida entre aprovar com correções ou rejeitar e refazer.

> [!todo] Pronto quando
> - a revisão está escrita (como comentários de PR ou em `revisao.md`), com cada problema ligado a uma etapa do roteiro;
> - você "testou os testes" quebrando o código de propósito em pelo menos dois pontos;
> - a revisão cobre segurança: um jogador consegue bloquear em nome de outro? Bloqueado ainda aparece na busca?
> - a decisão final (corrigir ou refazer) está justificada.

> [!tip]- Dica
> Rode `git diff --stat main` primeiro pra ver o tamanho e os arquivos tocados. Os pontos férteis: o `id` do bloqueador vem do corpo da requisição (em vez da sessão)? A busca de jogadores e o envio de mensagens respeitam o bloqueio? Há índice único pro par?

> [!success]- Solução
> Uma revisão típica:
> ```md
> 1. ESCOPO: alterou `services/jogadores.ts` reformatando 200 linhas sem relação. Pedir pra reverter.
> 2. SEGURANÇA: `bloqueadorId` vem de `req.body` → qualquer um bloqueia em nome de outro. Usar `res.locals.usuario.id`.
> 3. CORREÇÃO: a busca não filtra bloqueados; as mensagens também não.
> 4. TESTES: `expect(repo.bloquear).toHaveBeenCalled()` só confere a chamada; trocar a regra por `return` vazio
>    e o teste continua passando → não protege nada.
> Decisão: refazer com spec e plano; o problema de autorização e o escopo inflado mostram que a base está errada.
> ```
> O erro mais comum é aprovar porque "os testes passam", sem conferir se os testes falhariam com o código errado.

## Me teste

> [!question]- Quem é responsável pelo código gerado por IA que você commitou?
> Você: quem aprova e envia o código responde por ele, como se tivesse escrito.

> [!question]- O que significa "testar o teste"?
> Quebrar o código de propósito e conferir que algum teste falha; se nenhum falha, o teste não protege aquele comportamento.

> [!question]- Cite três erros típicos de código gerado por IA.
> Escopo inflado (mudanças não pedidas), testes que não testam ou foram ajustados ao bug, e erros engolidos num `catch` (também: só o caminho feliz, duplicação, dependências desnecessárias).

> [!question]- Como a especificação de [[Planejar Antes de Codar]] ajuda na revisão?
> Ela dá o critério objetivo: cada regra e cada item de "pronto quando" vira algo a conferir no diff e nos testes.

> [!question]+ O agente disse: "adicionei a validação e todos os testes passam". O que você confere primeiro?
> - a) Nada, ele já confirmou
> - b) O diff e a execução dos testes você mesmo, incluindo se eles falham com o código quebrado
> - c) Só se o resumo está bem escrito
> - d) Se o código está formatado
>
> > [!check]- Resposta
> > **b)** O resumo é a intenção; o diff e os testes rodando são a verdade.

## Conexões

**Antes:** [[Planejar Antes de Codar]], [[Testes Automatizados]] · **Depois:** [[Depuração com IA]] · **Relacionados:** [[Code Review]], [[Ler Código de Outras Pessoas]], [[Code Smells e Refatoração]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
