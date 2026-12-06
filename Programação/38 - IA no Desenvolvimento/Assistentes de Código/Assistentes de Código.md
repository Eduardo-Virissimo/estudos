---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Alucinações e Limites]]"
  - "[[VS Code]]"
proximo: "[[Prompt Engineering]]"
relacionados:
  - "[[Agentes de Código]]"
  - "[[Revisão de Código Gerado por IA]]"
  - "[[Gestão de Secrets]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Assistentes de Código

> [!abstract] Por que isso importa
> Assistentes dentro do editor (GitHub Copilot, Cursor, o chat do VS Code e afins) são a porta de entrada pra programar com IA, e hoje quase toda empresa usa algum. Bem usados, tiram do caminho o código repetitivo e explicam o que você não entende; mal usados, enchem o projeto de código que você não sabe explicar. Esta nota mostra os modos de uso, quando cada um rende, e o hábito que mantém você aprendendo em vez de só aceitando.

**Ao final, você consegue:**
- distinguir autocompletar, chat e edição em vários arquivos, e quando usar cada um;
- dar ao assistente o contexto que ele precisa;
- usar a IA pra acelerar sem parar de aprender.

## O copiloto de rally

O gancho: num rally, o **copiloto** lê as anotações e avisa: "curva fechada à direita em 100 metros". Ele não dirige. Quem está com as mãos no volante e decide se acelera é o **piloto**. Um copiloto bom faz o piloto ir mais rápido com segurança; mas se o piloto parar de olhar a estrada e só obedecer, o primeiro erro de anotação vira acidente. Com assistente de código, você é o piloto.

## Os três modos

**1. Autocompletar (sugestões inline)**: enquanto você digita, o assistente sugere o resto da linha ou da função, em cinza; `Tab` aceita.
- Rende em: código repetitivo e previsível (mapear campos, escrever o próximo caso de teste parecido, imports, tipos).
- Cuidado: aceitar no automático. Leia antes do `Tab`.
- Dica: um **comentário** ou um **nome de função** bem escrito guia a sugestão: `// agrupa jogadores por rank, ordenados por nível` antes da função.

**2. Chat**: você pergunta em linguagem natural, com o código como contexto.
- Rende em: explicar código e erros, comparar abordagens, gerar um rascunho, escrever testes pra uma função selecionada.
- Dica: selecione o trecho ou mencione os arquivos (`#arquivo`, `@arquivo`, conforme a ferramenta) antes de perguntar.

**3. Edição em vários arquivos e modo agente**: você descreve a mudança, e o assistente edita vários arquivos, às vezes rodando comandos e testes ([[Agentes de Código]]).
- Rende em: mudanças bem definidas que tocam várias camadas (rota + service + teste).
- Cuidado: revise o diff inteiro antes de aceitar ([[Revisão de Código Gerado por IA]]).

## Contexto é tudo

O assistente só sabe o que está no contexto: o arquivo aberto, os trechos que a ferramenta escolheu, o que você mencionou. Antes de reclamar da resposta, confira se ele tinha como saber:

| Em vez de | Diga |
|---|---|
| "cria um endpoint de denúncias" | "cria `POST /denuncias` seguindo o padrão de `rotas/curtidas.ts`: validação com Zod, service separado, `ErroApp` pros erros, teste em Vitest como em `curtidas.test.ts`" |
| "por que dá erro?" | o erro completo, o stack trace, o trecho e o que você já tentou |
| "melhora esse código" | "esta função tem 80 linhas; separe a validação do cálculo, mantendo a mesma assinatura e os testes passando" |

Arquivos de instrução do repositório (como `AGENTS.md` ou `CLAUDE.md`) colocam as regras do projeto no contexto de toda conversa ([[Context Engineering]]).

## Usando sem parar de aprender

O risco real pra quem está começando não é a IA errar: é você **não aprender**. Alguns hábitos:
- **Tente primeiro, peça depois**, nos assuntos que você está estudando. Use a IA pra revisar a sua solução e explicar o que dava pra melhorar.
- **Nunca aceite o que você não consegue explicar.** Se não entendeu, pergunte "explique linha por linha" ou "por que assim e não com X?".
- **Peça o porquê**, não só o quê: "qual o trade-off dessa abordagem?".
- **Escreva sozinho de vez em quando**: live coding em entrevista não tem assistente ([[Entrevistas Técnicas]]).

> [!warning] Erro comum
> Colar no chat de um assistente qualquer o `.env`, um dump do banco com dados de usuários ou o código de uma empresa que proíbe isso. O que vai pro chat sai da sua máquina. Use só as ferramentas aprovadas pelo time, com as configurações de privacidade certas, e nunca cole segredos ([[Gestão de Secrets]], [[IA no Fluxo do Time]]).

## Resumo

- Você é o piloto; o assistente é o copiloto que lê as anotações.
- Autocompletar pra código previsível; chat pra entender e rascunhar; edição em vários arquivos pra mudanças bem definidas.
- O assistente só sabe o que está no contexto: aponte os arquivos, o padrão e o erro completo.
- Tente primeiro nos assuntos que está estudando; nunca aceite o que não sabe explicar.
- Nada de segredos ou dados de usuários no chat; use as ferramentas aprovadas.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (40 min).** Use os três modos do assistente pra uma tarefa real do Duos: adicionar um filtro `?regiao=br` na listagem de jogadores. (1) Escreva o teste primeiro, usando o autocompletar pros casos parecidos. (2) Peça no chat a implementação, dando o contexto do padrão das outras rotas. (3) Antes de aceitar, peça ao chat pra explicar cada linha que você não entendeu. Registre no PR o que veio da IA e o que você mudou.

> [!todo] Pronto quando
> - os testes do filtro existem e passam, inclusive o caso de região inválida (400);
> - a implementação segue o padrão das outras rotas (validação com Zod, service separado);
> - você consegue explicar cada linha do diff sem consultar a IA;
> - a descrição do PR lista o que foi gerado, o que foi corrigido por você e por quê.

> [!tip]- Dica
> No chat, mencione os arquivos de referência (`rotas/jogadores.ts`, `jogadores.test.ts`, o schema Zod existente) e diga o que **não** mudar: "não altere a assinatura do service nem os outros filtros".

> [!success]- Solução
> ```ts
> // schemas/jogadores.ts
> export const filtrosJogadores = z.object({
>   jogo: z.string().optional(),
>   regiao: z.enum(["br", "las", "na", "euw"]).optional(),
>   pagina: z.coerce.number().int().min(1).default(1),
> });
>
> // services/jogadores.ts (trecho)
> where: { ...(filtros.jogo && { jogos: { some: { slug: filtros.jogo } } }), ...(filtros.regiao && { regiao: filtros.regiao }) },
> ```
> O erro mais comum é aceitar uma sugestão que "funciona" mas foge do padrão do projeto (validação dentro do controller, `any` no filtro); o assistente segue o padrão quando você mostra qual é.

## Me teste

> [!question]- Quando o autocompletar rende mais?
> Em código repetitivo e previsível, como mapear campos, tipos, imports e casos de teste parecidos.

> [!question]- Por que dar contexto melhora a resposta do assistente?
> Porque ele só sabe o que está no contexto; com o padrão, os arquivos e o erro completo, ele não precisa adivinhar.

> [!question]- Que hábito evita que a IA atrapalhe o seu aprendizado?
> Tentar primeiro nos assuntos que está estudando e nunca aceitar código que não consegue explicar.

> [!question]- Como a ideia de conferir fatos, de [[Alucinações e Limites]], se aplica ao autocompletar?
> As sugestões podem trazer métodos ou opções inventados; leia antes de aceitar e deixe o TypeScript e os testes acusarem o que não existe.

> [!question]+ Qual o melhor pedido pra um assistente criar uma rota nova no projeto?
> - a) "faz a rota de denúncias"
> - b) "cria `POST /denuncias` seguindo o padrão de `rotas/curtidas.ts`, com validação Zod, service separado e teste como em `curtidas.test.ts`"
> - c) "faz do jeito que você achar melhor"
> - d) "copia a rota de curtidas"
>
> > [!check]- Resposta
> > **b)** Diz o que fazer, mostra o padrão a seguir e o critério (teste). Os outros deixam o assistente adivinhar.

## Conexões

**Antes:** [[Alucinações e Limites]], [[VS Code]] · **Depois:** [[Prompt Engineering]] · **Relacionados:** [[Agentes de Código]], [[Revisão de Código Gerado por IA]], [[Gestão de Secrets]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
