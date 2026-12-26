---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Assistentes de Código]]"
  - "[[Requisitos e User Stories]]"
proximo: "[[Planejar Antes de Codar]]"
relacionados:
  - "[[Como Fazer Boas Perguntas]]"
  - "[[Escrita Técnica]]"
  - "[[Context Engineering]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Prompt Engineering

> [!abstract] Por que isso importa
> A diferença entre "a IA não serve pra isso" e "a IA resolveu em dois minutos" quase sempre está no pedido. Prompt engineering é o nome chique pra uma habilidade velha: **explicar bem uma tarefa** pra alguém que não está na sua cabeça. É a mesma habilidade de escrever uma boa issue, uma boa pergunta no fórum ou uma boa user story, e vale tanto pro assistente quanto pra quando você for construir produtos com IA ([[API de LLMs]]).

**Ao final, você consegue:**
- escrever pedidos com objetivo, contexto, restrições e critério de pronto;
- usar exemplos e formato de saída pra obter respostas previsíveis;
- iterar num prompt ruim até ele funcionar.

## O estagiário talentoso no primeiro dia

O gancho: imagine um **estagiário muito talentoso no primeiro dia** na empresa. Ele programa bem, mas não sabe nada do projeto, do time, das convenções nem do que você tem na cabeça. Se você disser "arruma o login", ele vai fazer **alguma coisa**, provavelmente não o que você queria. Se você disser o que está quebrado, onde fica o código, como o time costuma fazer e como saber que ficou pronto, ele acerta. A IA é esse estagiário, **em toda conversa nova**.

## Os quatro ingredientes

1. **Objetivo**: o que você quer e **por quê**. O porquê ajuda o modelo a tomar as decisões que você não especificou.
2. **Contexto**: o que ele precisa saber (arquivos, versões, padrões do projeto, o que já foi tentado).
3. **Restrições**: o que não pode mudar, o que evitar, limites de escopo.
4. **Critério de pronto**: como saber que terminou (testes passando, formato da resposta, tamanho).

```text
RUIM:
  melhora a função de afinidade

BOM:
  Objetivo: a função `calcularAfinidade` (src/matchmaking/afinidade.ts) está difícil de ler
  e quero adicionar um critério novo (idioma) depois. Refatore pra deixar cada critério
  numa função separada.
  Contexto: TypeScript 5, testes em Vitest em afinidade.test.ts. Os pesos atuais são
  rank 40%, horário 30%, jogos 30%.
  Restrições: não mude a assinatura pública nem os pesos; nada de bibliotecas novas.
  Pronto quando: os testes existentes passam sem alteração e cada critério é uma função
  pura testável. Mostre o diff e explique em 3 linhas o que mudou.
```

O segundo é maior, e é por isso que funciona. A tentação é economizar no pedido e pagar depois em idas e voltas.

## Técnicas que rendem

**Exemplos** (*few-shot*): mostre um ou dois exemplos do que você quer. Um exemplo vale mais que um parágrafo de descrição.

```text
Gere mensagens de commit no padrão do projeto. Exemplos:
  feat(curtidas): impede curtir o mesmo jogador duas vezes
  fix(auth): renova o cookie de sessão ao trocar a senha
Agora, para este diff: ...
```

**Formato de saída explícito**: "responda só com o código", "uma tabela com colunas X, Y", "em JSON com os campos...". Quando o resultado vai ser usado por código, use saídas estruturadas de verdade ([[Saídas Estruturadas]]).

**Dividir a tarefa**: em vez de "faz a feature inteira", peça o plano, depois cada parte ([[Planejar Antes de Codar]]).

**Dar um papel e um público**: "explique pra alguém que sabe JavaScript mas nunca viu SQL" muda o nível da explicação.

**Pedir as dúvidas antes**: "antes de começar, liste as perguntas que você precisa que eu responda". Revela o que faltou no seu pedido.

**Dizer o que fazer, não só o que não fazer**: "use `async/await`" é mais claro que "não use `.then`".

## Iterando

Prompt raramente sai perfeito de primeira. Quando a resposta vier errada, em vez de repetir o pedido mais alto:
- **Diagnostique**: faltou contexto? O critério estava vago? Havia duas interpretações possíveis?
- **Corrija o pedido**, não só a resposta: o que você acrescentaria pra o estagiário acertar sozinho?
- Num chat longo e confuso, **comece uma conversa nova** com o pedido melhorado; o histórico de tentativas erradas atrapalha mais do que ajuda.

> [!warning] Erro comum
> Achar que existe uma "fórmula mágica" (frases como "você é um especialista mundial", gritar em maiúsculas, prometer gorjeta). Os modelos atuais respondem a **clareza**, não a truques. Exagerar na ênfase ("NUNCA", "SEMPRE", "CRÍTICO") costuma deixar o modelo rígido e exagerado nas regras. Escreva como escreveria pra uma pessoa competente: claro, completo e com o porquê.

## Resumo

- A IA é o estagiário talentoso no primeiro dia, em toda conversa nova: explique como pra ele.
- Quatro ingredientes: objetivo (com o porquê), contexto, restrições, critério de pronto.
- Exemplos, formato de saída, tarefas divididas e "liste suas dúvidas antes" rendem muito.
- Resposta errada: diagnostique o pedido e reescreva; em chats confusos, comece de novo.
- Clareza vence truques; ênfase exagerada atrapalha.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/prompts`, porque o objetivo é comparar versões de pedidos, não produzir código pro projeto.

**Desafio (30 min).** Pegue três pedidos ruins e transforme em bons, testando os dois num assistente: (1) "faz um teste pra essa função" (escolha uma função sua); (2) "explica esse erro" (use um erro real que você teve); (3) "cria um script que organiza meus arquivos". Pra cada um, registre a resposta do pedido ruim, a versão com os quatro ingredientes e a resposta nova.

> [!todo] Pronto quando
> - `~/lab/prompts/comparacao.md` tem os três pares de pedidos e um resumo das respostas;
> - cada pedido bom tem objetivo com o porquê, contexto, restrições e critério de pronto, identificados;
> - pelo menos um pedido usa um exemplo ou um formato de saída explícito;
> - você anotou, pra cada par, o que o pedido ruim deixou a IA adivinhar.

> [!tip]- Dica
> No pedido de teste, diga o framework (Vitest), os casos que importam (o normal, os limites, o erro) e onde salvar. No do erro, cole a mensagem completa, o stack trace e o trecho, e diga o que você já tentou. No do script, diga o sistema, as pastas, a regra de organização e o que fazer com conflitos de nome.

> [!success]- Solução
> Um par típico:
> ```text
> RUIM: faz um teste pra essa função
> BOM:  Escreva testes em Vitest para `formatarNick(nick: string)` (src/util/nick.ts).
>       Ela remove espaços nas pontas, limita a 16 grafemas e rejeita vazio lançando ErroValidacao.
>       Cubra: caso normal, espaços nas pontas, exatamente 16, 17 com emoji, vazio.
>       Use describe/it em português, como em src/util/datas.test.ts. Só o arquivo de teste.
> ```
> O que o ruim deixou adivinhar: o framework, os casos de borda, o estilo dos testes e o que entregar. O erro mais comum é testar só o pedido ruim "melhorado" com mais adjetivos ("faz um teste COMPLETO e PROFISSIONAL") em vez de acrescentar informação.

## Me teste

> [!question]- Quais os quatro ingredientes de um bom prompt?
> Objetivo (com o porquê), contexto, restrições e critério de pronto.

> [!question]- Por que incluir o "porquê" no objetivo?
> Porque ajuda o modelo a tomar as decisões que você não especificou, alinhadas com o que você realmente quer.

> [!question]- O que fazer quando a resposta vem errada?
> Diagnosticar o que faltou no pedido (contexto, critério, ambiguidade), reescrevê-lo e, num chat confuso, começar uma conversa nova.

> [!question]- O que um bom prompt tem em comum com uma boa user story, de [[Requisitos e User Stories]]?
> Os dois dizem o objetivo e o porquê, dão o contexto necessário e definem critérios de aceitação claros pra saber quando está pronto.

> [!question]+ Qual destes acréscimos mais melhora o pedido "cria uma função que valida o nick"?
> - a) "Capriche, é muito importante!!!"
> - b) "Você é o melhor programador do mundo"
> - c) "Regras: 3 a 16 caracteres, só letras, números e `_`; retorne `{ ok: false, motivo }` em vez de lançar erro; exemplos: `Ana_Suporte` ok, `a` falha"
> - d) "Faz rápido"
>
> > [!check]- Resposta
> > **c)** Acrescenta informação: regras, formato do retorno e exemplos. As outras só mudam o tom.

## Conexões

**Antes:** [[Assistentes de Código]], [[Requisitos e User Stories]] · **Depois:** [[Planejar Antes de Codar]] · **Relacionados:** [[Como Fazer Boas Perguntas]], [[Escrita Técnica]], [[Context Engineering]]
