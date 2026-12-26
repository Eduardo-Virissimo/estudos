---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Como Fazer Boas Perguntas]]"
  - "[[GitHub e Pull Requests]]"
proximo: "[[Code Review]]"
relacionados:
  - "[[Documentação]]"
  - "[[Conventional Commits]]"
  - "[[Markdown]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Escrita Técnica

> [!abstract] Por que isso importa
> Boa parte do trabalho de um dev é escrita: descrição de PR, issue, mensagem de commit, README, mensagem no chat, comentário de revisão. Quem lê está sempre com pressa e com o contexto em outro lugar. Um PR bem descrito é revisado hoje; um mal descrito fica parado três dias. Escrever de forma clara e direta é uma das habilidades que mais aceleram a carreira, porque torna o seu trabalho fácil de entender, revisar e confiar.

**Ao final, você consegue:**
- escrever descrições de PR e issues que se entendem em 30 segundos;
- aplicar as regras de clareza: conclusão primeiro, frases curtas, estrutura escaneável;
- revisar o próprio texto cortando o que não ajuda o leitor.

## A manchete do jornal

O gancho: num jornal, a **manchete** conta o essencial, o primeiro parágrafo responde quem, o quê, quando e por quê, e os detalhes vêm depois. Quem só lê a manchete já sabe o principal; quem quer mais, continua. Escrita técnica funciona igual (a "pirâmide invertida"): **o mais importante primeiro**, porque a maioria dos leitores vai parar cedo.

## As regras de clareza

- **Conclusão primeiro**: comece pelo que o leitor precisa saber ou fazer. "Esta mudança corrige o 500 ao bloquear duas vezes" antes de qualquer explicação.
- **Uma ideia por frase**; frases curtas. Se a frase tem três vírgulas e dois "que", quebre.
- **Concreto em vez de vago**: "a busca caiu de 3 s pra 200 ms" em vez de "melhorou bastante a performance".
- **Estrutura escaneável**: títulos, listas, blocos de código, **negrito** só no que importa ([[Markdown]]).
- **Corte**: "basicamente", "na verdade", "vale ressaltar que", e parágrafos que repetem o anterior.
- **Escreva pro leitor**: o revisor quer saber o que muda e como testar; o usuário do README quer rodar o projeto; o colega no chat quer a resposta.

## A descrição de PR

```md
## O que muda
Bloquear o mesmo jogador duas vezes agora devolve 409 em vez de 500.

## Por quê
O `create` era chamado sem `await`, então o P2002 do Prisma escapava do `try/catch`
e chegava ao middleware como erro inesperado. Issue #42.

## Como testar
1. `npm test -- bloqueios` (novo teste: "bloquear duas vezes devolve 409")
2. Manual: POST /bloqueios duas vezes com o mesmo `bloqueadoId`.

## Observações
Procurei outros `create` sem `await` com o ESLint (`no-floating-promises`): achei e corrigi mais um em `curtidas.ts`.
```

O título segue o mesmo princípio: `fix(bloqueios): devolve 409 ao bloquear duas vezes`, não `ajustes` ([[Conventional Commits]]). Prints e GIFs ajudam muito em mudanças visuais ([[GitHub e Pull Requests]]).

## A issue

Uma boa issue de bug é uma boa pergunta escrita pra ser resolvida depois ([[Como Fazer Boas Perguntas]]):

```md
**Resumo:** a busca de duplas ignora o filtro de região quando o rank também é filtrado.
**Passos:** 1. logar como Ana_Suporte · 2. filtrar região BR + rank Ouro · 3. buscar
**Esperado:** só jogadores BR. **Atual:** aparecem jogadores EU (ex.: Mid_or_Feed).
**Ambiente:** produção, 06/12, Chrome 131.
```

Uma issue de feature diz o **problema** antes da solução: "moderadores não conseguem ver o histórico de um jogador sem abrir cada denúncia", e não "criar a tela X com os botões Y".

## Mensagens no chat

- Uma mensagem completa, não cinco picadas.
- Se é longa, comece pelo pedido ou pela conclusão, e ponha os detalhes depois.
- Responda no **fio** (thread) da conversa, pra não espalhar o assunto.
- Se a resposta não é urgente, diga ("sem pressa, pode ser amanhã").

## Revisando o próprio texto

Antes de enviar algo importante:
1. Leia como se fosse o leitor, sem o contexto que você tem.
2. A primeira frase já diz o essencial?
3. Corte 20%: quase sempre dá, e o texto melhora.
4. Leia em voz alta: onde você tropeça, a frase está ruim.

> [!warning] Erro comum
> Contar a história em ordem cronológica: "Primeiro eu tentei X, aí vi que não funcionava, então pesquisei e encontrei Y, depois testei Z e..." e só no último parágrafo dizer o que mudou. O leitor quer o resultado primeiro. A jornada, se for útil, vem depois e resumida.

## Resumo

- A manchete do jornal: o mais importante primeiro, porque a maioria para cedo.
- Clareza: conclusão primeiro, frases curtas, concreto, estrutura escaneável, cortar o supérfluo.
- PR: o que muda, por quê, como testar, observações; título específico.
- Issue de bug: resumo, passos, esperado × atual, ambiente; de feature, o problema antes da solução.
- Revise como leitor, corte 20% e leia em voz alta.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Reescreva o título de PR "ajustes no login" pra algo específico, supondo que a mudança faz o cookie de sessão expirar em 7 dias em vez de 1.
2. Corte e reorganize: "Então, basicamente, eu estava olhando o código e na verdade percebi que a função de afinidade estava, vale ressaltar, sendo chamada duas vezes, o que deixava a busca lenta, aí eu removi a chamada duplicada e agora está mais rápido."
3. Escreva uma issue de bug: ao enviar mensagem com acentos e símbolos, o nick do remetente aparece como "undefined".
4. Transforme em issue que descreve o problema, não a solução: "criar um botão de exportar CSV na tela de denúncias".
5. Que quatro seções uma descrição de PR deve ter?

> [!success]- Gabarito
> 1. `fix(auth): sessão passa a expirar em 7 dias em vez de 1` (ou `feat(auth): ...`, se for uma mudança de comportamento combinada).
> 2. "A busca ficou mais rápida: a função de afinidade era chamada duas vezes, e removi a chamada duplicada." (De preferência com o número: "de 1,2 s pra 600 ms".)
> 3. **Resumo:** mensagens com acentos e símbolos mostram o remetente como "undefined". **Passos:** abrir um match, enviar "gg, ótima partida!". **Esperado:** o nick de quem enviou. **Atual:** "undefined". **Ambiente:** produção, data, navegador.
> 4. "Moderadores precisam analisar as denúncias numa planilha (para relatórios mensais), mas hoje só conseguem vê-las na tela, uma de cada vez."
> 5. O que muda, por quê, como testar e observações.

## Me teste

> [!question]- O que é a "pirâmide invertida" na escrita?
> Colocar o mais importante primeiro e os detalhes depois, porque a maioria dos leitores para cedo.

> [!question]- O que uma descrição de PR precisa dizer?
> O que muda, por quê, como testar e observações relevantes (riscos, decisões, o que ficou de fora).

> [!question]- Por que uma issue de feature deve descrever o problema e não a solução?
> Porque o problema permite ao time avaliar a melhor solução; uma solução pronta pode não resolver a necessidade real.

> [!question]- Como os [[Conventional Commits]] aplicam a ideia de "conclusão primeiro"?
> O tipo e a descrição curta dizem logo o essencial (o que mudou e em que parte), e os detalhes ficam no corpo.

> [!question]+ Qual o melhor começo para a descrição de um PR?
> - a) "Neste PR, depois de muito pesquisar, fiz algumas mudanças..."
> - b) "Bloquear o mesmo jogador duas vezes agora devolve 409 em vez de 500."
> - c) "Oi pessoal!"
> - d) Uma lista de todos os arquivos alterados
>
> > [!check]- Resposta
> > **b)** Diz o resultado logo na primeira frase. A lista de arquivos (d) o GitHub já mostra.

## Conexões

**Antes:** [[Como Fazer Boas Perguntas]], [[GitHub e Pull Requests]] · **Depois:** [[Code Review]] · **Relacionados:** [[Documentação]], [[Conventional Commits]], [[Markdown]]
