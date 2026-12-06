---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Débito Técnico]]"
  - "[[Markdown]]"
proximo: "[[map, filter e reduce]]"
relacionados:
  - "[[Escrita Técnica]]"
  - "[[Documentação com OpenAPI]]"
  - "[[Portfólio e GitHub]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/engenharia
nivel: escrito
revisado:
---

# Documentação

> [!abstract] Por que isso importa
> Seis meses depois, você não lembra por que escolheu Redis em vez de guardar a sessão no Postgres, nem como roda o seed. Uma pessoa nova no time também não sabe, e vai perguntar pra você, de novo. Documentação boa é curta, fica perto do código e responde exatamente as perguntas que alguém vai fazer. Num portfólio, o README é a primeira (às vezes a única) coisa que o recrutador lê.

**Ao final, você consegue:**
- escrever um README que leva alguém do clone ao projeto rodando;
- registrar uma decisão técnica num ADR, com contexto, alternativas e consequências;
- decidir o que documentar e o que deixar o próprio código explicar.

## O manual da casa alugada

O gancho: quem aluga a casa por temporada deixa um **manual na geladeira**: a senha do Wi-Fi, como liga o aquecedor, o dia do lixo, e por que não se pode usar a churrasqueira (o vizinho reclama). Não explica como a casa foi construída; responde **o que o hóspede vai perguntar**. Documentação é isso: o manual pra quem chega depois, inclusive você daqui a seis meses.

Três peças cobrem a maior parte das necessidades:

| Peça | Responde | Pra quem |
|---|---|---|
| **README** | o que é, como rodar, como usar | todo mundo que abre o repositório |
| **CONTRIBUTING** | como contribuir: padrões, testes, PRs | quem vai mexer no código |
| **ADR** | **por que** uma decisão foi tomada | quem vai questionar a decisão depois |

E a documentação da API, gerada a partir do código, já vista em [[Documentação com OpenAPI]].

## O README

```markdown
# Duos
Encontre um parceiro pra jogar ranqueada no seu horário e no seu nível.
![CI](https://github.com/.../ci.yml/badge.svg) · [Acesse](https://duos.dev)

![Tela de busca](docs/busca.png)

## Rodando localmente
Requisitos: Docker e Node 22.
    cp .env.example .env
    docker compose up -d
    docker compose exec api npx prisma migrate dev
    docker compose exec api npx prisma db seed
Front: http://localhost:5173 · API: http://localhost:3000 · Login de teste: ana@duos.dev / senha-teste-1

## Testes
    npm test            # unitários e integração (precisa do compose de pé)
    npm run test:e2e

## Arquitetura
`web/` (React + Vite) · `api/` (Express + Prisma) · Postgres · Redis (sessões e cache).
Decisões importantes em `docs/adr/`.
```

O teste de um README: **alguém consegue rodar o projeto só seguindo o README, sem te perguntar nada?** Peça pra um amigo tentar, ou faça você num clone limpo.

## O ADR: o porquê das decisões

O código mostra **o que** foi feito; ninguém lembra **por que**. Um ADR (*Architecture Decision Record*) é um arquivo curto, um por decisão importante, numerado e guardado no repositório:

```markdown
# 3. Sessões em cookie, guardadas no Redis

Data: 2026-12-04 · Status: aceita

## Contexto
O Duos tem um front web próprio no mesmo domínio. Precisamos de logout imediato
(inclusive "sair de todos os dispositivos") e proteção contra roubo de token por XSS.

## Decisão
Sessões no Redis com TTL de 7 dias; id da sessão em cookie HttpOnly, Secure, SameSite=Lax.

## Alternativas consideradas
- JWT no localStorage: sem logout imediato, exposto a XSS.
- Sessões no Postgres: funciona, mas uma consulta ao banco principal por requisição.

## Consequências
+ Logout e "sair de todos" imediatos. + Token inacessível ao JavaScript.
- O Redis vira dependência obrigatória. - Um app mobile no futuro vai precisar de outra estratégia.
```

Repare nas **consequências negativas**: um ADR honesto registra o preço da decisão. Quando alguém propuser trocar daqui a um ano, a conversa começa do contexto, não do zero. ADRs não se editam depois: uma decisão nova que substitui a antiga vira outro ADR, que diz qual ele substitui.

## O que documentar, e o que não

- **Documente o porquê**, o que não está no código: decisões, regras de negócio estranhas, limitações conhecidas.
- **Não documente o quê** linha a linha: um bom nome de função é melhor que um comentário ([[Clean Code]]).
- **Perto do código**: Markdown no repositório, revisado no mesmo PR da mudança. Wiki separada envelhece sem ninguém ver.
- **Documentação desatualizada é pior que nenhuma**: ela engana. Mudou o comando? O PR atualiza o README junto.

> [!warning] Erro comum
> README gerado pelo template do framework e nunca mais tocado ("This project was bootstrapped with Vite..."). No portfólio, isso diz ao recrutador que você não terminou o projeto. Troque por: o que é, um print, o link no ar, como rodar e as decisões interessantes ([[Portfólio e GitHub]]).

## Resumo

- Documentação é o manual da casa alugada: responde o que quem chega vai perguntar.
- README: o que é, print, link, como rodar, como testar. Teste: alguém roda sem te perguntar nada?
- ADR: uma decisão por arquivo, com contexto, alternativas e consequências (inclusive as ruins).
- Documente o porquê; o quê fica com o código e os nomes.
- Perto do código, atualizado no mesmo PR; desatualizado engana.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na raiz e em `docs/adr/`.

**Desafio (40 min).** Reescreva o README do Duos no formato da nota (com print e o link no ar) e escreva três ADRs das decisões que você já tomou no projeto: por exemplo, sessões em cookie, Prisma como ORM, e monorepo com `web/` e `api/`. Depois, faça o teste do README: clone o repositório numa pasta nova e siga só o que está escrito.

> [!todo] Pronto quando
> - um clone limpo roda seguindo só o README, sem nenhum passo "que você sabe de cabeça";
> - o README tem print, link no ar, selo do CI e o login de teste;
> - existem três ADRs numerados em `docs/adr/`, cada um com pelo menos uma alternativa e uma consequência negativa;
> - o template original do Vite sumiu do README.

> [!tip]- Dica
> Ao seguir o README no clone limpo, anote cada momento em que você precisou de algo que não estava escrito (uma variável no `.env`, um comando a mais): cada anotação vira uma linha no README.

> [!success]- Solução
> ```text
> docs/
>   adr/
>     0001-monorepo-web-e-api.md
>     0002-prisma-como-orm.md
>     0003-sessoes-em-cookie-no-redis.md
>   busca.png
> ```
> Um ADR de exemplo, curto, pro Prisma: contexto (TypeScript em toda a API, migrations versionadas); decisão (Prisma); alternativas (SQL puro com `pg`: mais controle, mais código repetitivo; Drizzle: mais perto do SQL, menos material de estudo); consequências (+ tipos gerados do schema, + migrations prontas; − consultas complexas pedem `$queryRaw`, − atenção ao N+1). O erro mais comum é escrever o ADR como propaganda da escolha, sem alternativas nem custos: aí ele não ajuda ninguém a reavaliar a decisão depois.

## Me teste

> [!question]- O que um bom README responde?
> O que é o projeto, como rodá-lo do zero, como testar e usar, com um print e o link no ar quando houver.

> [!question]- O que é um ADR, e por que ele é útil?
> Um registro curto de uma decisão técnica, com contexto, alternativas e consequências; útil porque preserva o porquê da decisão pra quem chega depois ou pra quando ela for questionada.

> [!question]- Por que documentação desatualizada é pior que nenhuma?
> Porque engana: as pessoas seguem instruções erradas e perdem tempo, ou tomam decisões com base em informação que não vale mais.

> [!question]- Que formato visto em [[Markdown]] torna o README mais fácil de seguir?
> Blocos de código pros comandos (copiáveis e sem formatação estragada), títulos pra cada seção e imagens pros prints.

> [!question]+ Onde é o melhor lugar pra documentação de como rodar o projeto?
> - a) Numa wiki separada, mantida por outra pessoa
> - b) No README do repositório, atualizado no mesmo PR que muda o processo
> - c) Na cabeça do dev mais antigo
> - d) Num documento anexado ao e-mail de boas-vindas
>
> > [!check]- Resposta
> > **b)** Perto do código, revisado junto com as mudanças, ela tem a melhor chance de continuar certa. Wikis e anexos (a, d) envelhecem sem ninguém perceber.

## Conexões

**Antes:** [[Débito Técnico]], [[Markdown]] · **Depois:** [[map, filter e reduce]] · **Relacionados:** [[Escrita Técnica]], [[Documentação com OpenAPI]], [[Portfólio e GitHub]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
