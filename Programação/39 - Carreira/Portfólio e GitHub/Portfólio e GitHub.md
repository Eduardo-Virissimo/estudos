---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Ética Profissional]]"
  - "[[Deploy]]"
proximo: "[[Entrevistas Técnicas]]"
relacionados:
  - "[[Documentação]]"
  - "[[Conventional Commits]]"
  - "[[Escrita Técnica]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/carreira
nivel: escrito
revisado:
---

# Portfólio e GitHub

> [!abstract] Por que isso importa
> Pra uma vaga júnior, sem experiência profissional pra mostrar, o portfólio **é** a sua experiência. Quem avalia passa poucos minutos olhando: abre o perfil, clica em um ou dois projetos, lê o README, talvez abra o site. Nesse tempo precisa ficar claro que você constrói coisas que funcionam, organiza o código e sabe explicar o que fez. Dois projetos bem acabados valem mais que vinte tutoriais pela metade.

**Ao final, você consegue:**
- escolher e preparar dois ou três projetos que mostram o que você sabe;
- escrever um README que convence em 30 segundos;
- deixar o perfil do GitHub, o histórico de commits e o deploy prontos pra serem avaliados.

## A vitrine da loja

O gancho: quem passa na frente de uma loja decide em segundos se entra. Uma **vitrine** com poucas peças, bem iluminadas e arrumadas, convida. Uma vitrine com tudo amontoado, etiquetas faltando e metade das luzes apagadas faz a pessoa seguir em frente, mesmo que o estoque lá dentro seja ótimo. O seu GitHub é a vitrine: o recrutador não vai abrir os 40 repositórios. Escolha o que fica na frente e capriche na luz.

## Quais projetos mostrar

O que um bom projeto de portfólio tem:
- **Resolve um problema real ou plausível**, não é cópia de tutorial (quem avalia reconhece o "to-do list do curso X").
- **Funciona e está no ar**: um link que abre ([[Deploy]]).
- **Tem as partes que uma empresa usa**: back-end com banco, autenticação, testes, tratamento de erros, CI.
- **É seu**: você sabe explicar cada decisão, porque vai ser perguntado na entrevista.

O Duos ([[Plataforma de Matchmaking para Duos em Jogos]]) cobre quase tudo isso: API com Postgres e Redis, autenticação, WebSocket, filas, testes, deploy e até IA. Um projeto grande assim, mais um ou dois menores que mostrem outra faceta (uma biblioteca, uma ferramenta de linha de comando, um front caprichado), é um bom portfólio.

**Fixe** esses projetos no perfil do GitHub (*pinned repositories*) e arquive ou deixe privados os experimentos que não representam o seu nível atual.

## O README que convence

```md
# Duos

Encontre parceiros pra jogar em dupla: matchmaking por jogo, rank, horário e estilo, com chat em tempo real.

**[Acessar o Duos](https://duos.exemplo.dev)** · login de demonstração: `demo@duos.dev` / `demo1234`

![Tela de busca de duplas](docs/busca.png)

## O que tem
- Matchmaking com pontuação de afinidade (rank, horários, jogos em comum)
- Chat em tempo real com WebSocket; notificações por fila (BullMQ)
- Moderação com triagem de denúncias por IA e revisão humana

## Stack
TypeScript, React + Vite, Node.js + Express, PostgreSQL + Prisma, Redis, Docker, GitHub Actions.

## Decisões técnicas
- Sessão em Redis (e não JWT) pra poder revogar sessões ao banir um jogador.
- Afinidade calculada em SQL com índices, pra não carregar todos os jogadores em memória.

## Rodando localmente
    docker compose up -d && npm install && npm run dev

## Testes
    npm test     # 120 testes, unitários e de integração; CI em cada PR
```

A ordem importa ([[Escrita Técnica]]): o que é, o link funcionando, uma imagem, o que tem, a stack, as **decisões técnicas** (a seção que mais impressiona, porque mostra que você pensou) e como rodar. Um GIF de 10 segundos mostrando o uso vale mais que três parágrafos.

## O resto da vitrine

- **README do perfil** (repositório com o seu nome de usuário): duas ou três linhas sobre quem você é, o que estuda, links pros projetos principais e contato. Sem exagerar em badges.
- **Histórico de commits legível**: mensagens que dizem o que mudou ([[Conventional Commits]]), commits frequentes ao longo do tempo. Um único commit "projeto completo" levanta suspeita.
- **Issues e PRs no próprio projeto**: abrir PRs pra você mesmo, com descrição, mostra que conhece o fluxo de trabalho de um time ([[GitHub e Pull Requests]]).
- **Nada de segredos no histórico**: um `.env` commitado é a primeira coisa que um avaliador atento nota.
- **Licença** (MIT, por exemplo) ([[Ética Profissional]]).

O quadradinho verde de contribuições importa menos do que parece: ninguém contrata pela quantidade de quadradinhos, e sim pelo que eles produziram.

> [!warning] Erro comum
> Um portfólio cheio de projetos pela metade, sem README, sem deploy, com o link quebrado. Pior que não ter: passa a imagem de quem não termina o que começa. Antes de mandar o link, abra o seu perfil numa aba anônima, clique como um recrutador faria, e conserte tudo que não funciona.

## Resumo

- O GitHub é a vitrine: poucas peças, bem arrumadas e iluminadas.
- Dois ou três projetos reais, funcionando no ar, com as partes que uma empresa usa, que você saiba explicar.
- README: o que é, link, imagem, o que tem, stack, decisões técnicas, como rodar e testar.
- Perfil com README curto, repositórios fixados, commits legíveis, PRs, sem segredos, com licença.
- Teste como um recrutador: aba anônima, clicando em tudo.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]) e no seu perfil do GitHub.

**Desafio (60 min).** Deixe o Duos pronto pra vitrine: README completo no modelo da nota (com um GIF ou imagem e a seção de decisões técnicas), link do deploy funcionando com um login de demonstração, e o repositório fixado no perfil. Depois, escreva o README do seu perfil.

> [!todo] Pronto quando
> - o README do Duos tem todas as seções do modelo, com pelo menos três decisões técnicas com o porquê;
> - o link abre o app em produção, e o login de demonstração funciona (com dados falsos);
> - o perfil tem README com quem você é, o que estuda e links, e o Duos está fixado;
> - você abriu tudo numa aba anônima e não encontrou nenhum link quebrado nem segredo no histórico.

> [!tip]- Dica
> Pra procurar segredos no histórico: `git log -p | grep -i -E "password|secret|api_key|token"`. Se achar, troque o segredo (ele já vazou) antes de pensar em reescrever o histórico. Pra gravar o GIF, ferramentas como ScreenToGif (Windows) ou o gravador do próprio sistema bastam.

> [!success]- Solução
> Um README de perfil enxuto:
> ```md
> ### Oi, eu sou o [seu nome]
> Desenvolvedor em formação, focado em back-end com TypeScript e Node.js.
>
> - Construindo o **[Duos](link)**: matchmaking pra jogar em dupla, com chat em tempo real e moderação com IA.
> - Estudando agora: arquitetura de software e sistemas distribuídos.
> - Contato: [LinkedIn](link) · e-mail
> ```
> O erro mais comum é esquecer o login de demonstração: o recrutador abre o link, cai numa tela de cadastro, e desiste antes de ver qualquer coisa do que você construiu.

## Me teste

> [!question]- O que um bom projeto de portfólio deve ter?
> Resolver um problema real ou plausível, estar no ar funcionando, ter as partes que empresas usam (banco, autenticação, testes, CI) e ser algo que você saiba explicar.

> [!question]- Qual a seção do README que mais mostra maturidade técnica?
> A de decisões técnicas, com o porquê de cada escolha.

> [!question]- Por que um único commit com o projeto inteiro é um problema?
> Porque não mostra o processo de desenvolvimento e pode sugerir que o código foi copiado.

> [!question]- Como as práticas de [[Escrita Técnica]] se aplicam ao README?
> O mais importante primeiro (o que é e o link), estrutura escaneável, concreto e sem enrolação.

> [!question]+ O que mais aumenta a chance de um recrutador ver o seu projeto funcionando?
> - a) Ter 30 repositórios públicos
> - b) Um link de deploy no topo do README com um login de demonstração
> - c) Muitos badges coloridos
> - d) Um README longo sobre a sua trajetória
>
> > [!check]- Resposta
> > **b)** Em poucos cliques, quem avalia vê o projeto rodando. A quantidade de repositórios (a) e os enfeites (c) não mostram nada do que você sabe fazer.

## Conexões

**Antes:** [[Ética Profissional]], [[Deploy]] · **Depois:** [[Entrevistas Técnicas]] · **Relacionados:** [[Documentação]], [[Conventional Commits]], [[Escrita Técnica]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
