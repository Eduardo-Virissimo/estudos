# Brief: escrever notas novas do vault (2026-12-05)

Você vai escrever notas que ainda não existem. Pasta base: `C:\Users\eduar\Documents\Obsidian Vault\estudos` (todos os caminhos abaixo partem dela).

## Leia antes de escrever (nesta ordem)

1. `.sistema/conteudo/guia.md` — **as regras do modelo. Leia inteiro e siga à risca.** Ele manda em tudo que este brief não muda.
2. `Templates/Template.md` (nota) e, se for escrever um projeto, `Templates/Projeto.md`.
3. Uma nota de referência, pra ver o nível de qualidade esperado:
   - Programação: `Programação/04 - Git/Stash/Stash.md`
   - Inglês: `Inglês/02 - Base (A1-A2)/Present Continuous.md`
4. O seu pedaço do manifesto, em `.sistema/conteudo/manifesto.json` (procure pelo `nome` de cada nota sua). Cada item diz:
   - `caminho` — onde criar o arquivo (crie as pastas que faltarem);
   - `importancia` — use esse valor; `tag` — a tag da nota;
   - `descricao` — o que o Roadmap promete que a nota ensina (**cumpra a promessa inteira**);
   - `anterior` e `proximo` — vizinhos na trilha. `proximo` vai na propriedade `proximo`. O `anterior` é o pré-requisito padrão; troque ou acrescente se outro tópico for o pré-requisito de verdade.
5. `.sistema/conteudo/mapa-topicos.json` — tópicos antigos que foram **absorvidos** pelas notas novas (chave = tópico antigo, valor = nota nova). Se o nome da sua nota aparece como valor, **cada tópico antigo que aponta pra ela precisa estar coberto** (uma seção, um parágrafo ou um `[!info]- Aprofundamento`, conforme o peso). Ex.: `CRUD em SQL` cobre CRUD, SELECT, INSERT, UPDATE e DELETE.

Se uma nota sua já existir quando você for criar, **não sobrescreva**: avise no relatório.

## Propriedades de nota nova

```yaml
---
tipo: nota
importancia: <do manifesto>
tempo: <calcule pelo guia>
revisao: <calcule pelo guia>
pre-requisitos:
  - "[[...]]"
proximo: "[[<do manifesto>]]"
relacionados:
  - "[[...]]"
projeto:
  - "[[...]]"          # só se um projeto existente usa o tópico; senão deixe "projeto:" vazio
tags:
  - <tag do manifesto>
nivel: escrito
revisado:
---
```

Links válidos: qualquer nota que existe no vault **ou** qualquer tópico das trilhas (`Programação/00 - Roadmap/Roadmap.md` e `Inglês/Inglês.md`). Use os nomes **exatos** do Roadmap (ex.: `[[Exceções e try-catch]]`, não `[[try/catch]]`). Nunca linke tópico antigo do `mapa-topicos.json`.

Projetos que existem (só estes podem ir em `projeto:`):
`Gerenciador de Tarefas no Terminal` (Estágio 1, CLI em TS que salva JSON) · `Estruturas de Dados do Zero` (Estágio 2) · `Treino de Live Coding` · `Gerenciador de Tarefas Profissional` (Estágio 3: o gerenciador com testes, erros tratados, validação, README) · `Plataforma de Matchmaking para Duos em Jogos` (Estágio 4/5: React + API Node + Postgres, login JWT, perfil com jogos e rank, busca com filtros, deploy) · `Site de Roadmap para o Vault de Estudos` (Estágio 5) · `Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões` (Estágio 6: telas em tempo real, uploads grandes, fila) · `Plataforma de Análise de Vulnerabilidades de Segurança para Websites` (Estágio 7) · `Desenvolvimento de Aplicativo para Leitura e Aprendizado Interativo` (Estágio 8: RAG sobre PDFs) · `API de Tarefas em Laravel` · `Plataforma SaaS para Criação de RPGs Personalizados` · `Apresentar um Projeto em Inglês` (trilha de Inglês).

## O exemplo que volta

Use o projeto do estágio como exemplo condutor sempre que couber, pra a nota conversar com o resto do vault:
- Estágio 3 (Clean Code, Debugging, Erros, OO, Testes, Design): o gerenciador de tarefas em TypeScript (`tarefas.json`, comandos `add`, `list`, `done`).
- Estágio 4 e 5 (HTTP, front, API, banco, segurança, DevOps): a API e o front do Matchmaking (usuários, jogos, perfis com rank, convites de duo).
- Estágio 6: a plataforma de conteúdo para TVs. Estágio 7: o analisador de segurança de sites. Estágio 8: o app de leitura com IA.
- Não force: se outro exemplo de mercado ensina melhor, use-o.

## Versões e ferramentas (o que se usa em 2026)

Escreva código que **funciona como está escrito**. Node 22+ com ESM e TypeScript 5 (rodando com `tsx` ou `node` direto em `.ts`), Express 5 (erros de handler `async` já vão pro middleware de erro), React 19 com componentes de função, Vite, Tailwind CSS v4 (`@import "tailwindcss";`, sem `tailwind.config.js` obrigatório), React Router v7, TanStack Query v5 (`useQuery({ queryKey, queryFn })`), Next.js com App Router, Prisma (schema + `prisma migrate dev`), Zod (use só a API estável: `z.object`, `z.string().min()`, `z.number().int()`, `z.enum`, `z.coerce`, `safeParse`, `z.infer`; evite `z.string().email()` × `z.email()` e opções de mensagem que mudaram entre versões), Vitest, Playwright, Testing Library, Supertest, Pino, PostgreSQL 16+, `docker compose` (v2, sem a chave `version:`), GitHub Actions com `actions/checkout@v4` e `actions/setup-node@v4`.
Se não tiver certeza de um detalhe (flag, nome de opção, número), **não escreva o detalhe**: explique a ideia e aponte a documentação oficial na Consulta rápida.

## Pra quem é

Formada em ADS, sabe o fundamental, quer a primeira vaga. Não perca tempo com o óbvio; vá no que o mercado usa e no que derruba júnior (a pegadinha, o erro real, a pergunta de entrevista). Importância `baixa` = nota curta (até ~900 palavras de leitura): a ideia, um exemplo e quando isso aparece na vida real. Não infle.

## Prática conforme o tipo de tema

- Tema que se **usa no dia a dia** (código, ferramenta, comando): desafio prático de 20-40 min com `Pronto quando` verificável e solução completa; se o tema é grande, aponte também a etapa do projeto do estágio que usa isso.
- Tema **conceitual** (arquitetura, redes, SO, soft skills, matemática): o desafio pode ser uma análise, um diagrama, um experimento curto no terminal (`curl`, `dig`, `node -e`) ou uma situação pra resolver por escrito, sempre com critério de pronto e solução comentada. O Me teste pesa mais aqui.
- Inglês: `### Exercícios` (5-10 itens com `> [!success]- Gabarito`) antes do desafio, como nas notas de A1-A2. Nunca use `[!question]` fora do Me teste.

## Antes de entregar cada nota

1. `node .sistema/conteudo/validar.ts "<caminho da nota>"` até **0 problemas**.
2. Conte as palavras da leitura (do título até antes de `## Pratique`) e confira contra o teto da importância (alta ~2200, media ~1500, baixa ~900):
   `node -e "const t=require('fs').readFileSync(process.argv[1],'utf8');const i=t.indexOf('## Pratique');console.log(t.slice(t.indexOf('\n# '),i).split(/\s+/).length)" "<caminho>"`
3. Releia como a leitora: termo sem explicação? pergunta levantada sem resposta? código que não roda? Conserte.

## Regras de trabalho

- Mexa **só** nos arquivos das suas notas. Não edite Roadmap, outras notas, guia ou scripts. Se achar um problema fora do seu escopo, conte no relatório.
- Escreva tudo em UTF-8. Nada de emoji. Português do Brasil.
- Não faça commit.

## Relatório final (curto)

Para cada nota: caminho, importância, palavras de leitura, resultado do validador. Depois: qualquer dúvida técnica que você deixou de fora por não ter certeza, e problemas que viu em outras notas.
