---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Docker]]"
  - "[[Variáveis de Ambiente]]"
proximo: "[[CI e CD com GitHub Actions]]"
relacionados:
  - "[[PostgreSQL]]"
  - "[[Redis]]"
  - "[[Migrations e Seeds]]"
  - "[[Ambientes (dev, staging, prod)]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Docker Compose

> [!abstract] Por que isso importa
> Na nota de [[Docker]] você subiu uma API e um banco juntos. Um projeto de verdade tem mais peças (API, front, Postgres, Redis, um worker de filas) e precisa que alguém novo no time rode tudo com **um comando**, sem instalar Postgres na máquina nem perguntar "qual versão você usa?". O Compose é a forma padrão de fazer isso no desenvolvimento, e saber montar um bom `compose.yaml` é uma habilidade que todo time usa no primeiro dia.

**Ao final, você consegue:**
- descrever um ambiente com vários serviços, rede, volumes e healthchecks;
- usar volumes nomeados pra dados e bind mounts pra recarregar o código ao editar;
- rodar comandos pontuais (migrations, seeds, psql) dentro do ambiente com `exec` e `run`.

## A partitura da orquestra

O gancho: cada container é um **músico**. Com `docker run`, você chama um por um, explicando a cada um o que tocar. O `compose.yaml` é a **partitura**: descreve todos os músicos, quem entra depois de quem, e o maestro (`docker compose up`) faz a orquestra tocar junta, sempre igual, em qualquer máquina.

O ambiente de desenvolvimento do Duos:

```yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: duos
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: duos
    ports: ["5432:5432"]                         # pra abrir no seu cliente SQL
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U duos -d duos"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s

  api:
    build: ./api
    command: npm run dev
    env_file: ./api/.env
    environment:
      DATABASE_URL: postgresql://duos:${POSTGRES_PASSWORD}@db:5432/duos
      REDIS_URL: redis://redis:6379
    ports: ["3000:3000"]
    volumes:
      - ./api:/app                               # bind mount: o código da sua máquina
      - /app/node_modules                        # mas os node_modules ficam os do container
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_healthy }

volumes:
  pgdata:
```

## Rede: cada serviço acha o outro pelo nome

O Compose cria uma rede só do projeto. Dentro dela, `db`, `redis` e `api` são nomes que funcionam como endereços. Por isso a `DATABASE_URL` usa `@db:5432`, e não `localhost`.

Já o `ports` é outra coisa: publica a porta **pra sua máquina**. A API não precisa do `ports` do banco pra falar com ele; o `5432:5432` está ali só pra você abrir o banco no DBeaver. O Redis, sem `ports`, só é acessível de dentro da rede, e tudo bem.

## Dois tipos de volume

| | Volume nomeado (`pgdata:/...`) | Bind mount (`./api:/app`) |
|---|---|---|
| onde ficam os arquivos | numa área gerenciada pelo Docker | numa pasta sua |
| pra quê | dados que precisam sobreviver (banco) | código que você edita e quer ver recarregar |
| sobrevive a `down` | sim (some com `down -v`) | é a sua pasta, sempre está lá |

O bind mount do código, com `npm run dev` (que observa os arquivos), faz a API recarregar quando você salva no VS Code, mesmo rodando no container. A linha `- /app/node_modules` evita que os `node_modules` da sua máquina (Windows, por exemplo) substituam os do container (Linux), que podem ter binários diferentes.

> [!warning] Erro comum
> Esquecer o healthcheck e usar só `depends_on: [db]`. A API sobe um segundo depois do container do banco, mas o Postgres ainda está inicializando, e a primeira conexão falha com "connection refused". Em vez de colocar `sleep 10` no comando, declare o healthcheck e use `condition: service_healthy`.

## Comandos pontuais

```bash
docker compose up -d                        # sobe tudo
docker compose ps                           # o que está de pé, e o estado do healthcheck
docker compose logs -f api                  # logs da API ao vivo
docker compose exec api npx prisma migrate dev    # roda dentro do container que já está de pé
docker compose exec db psql -U duos         # abre o psql do banco
docker compose run --rm api npm test        # cria um container temporário só pra isso
docker compose up -d --build api            # reconstrói a imagem depois de mudar o Dockerfile ou o package.json
docker compose down                         # para tudo (dados ficam no volume)
```

> [!info]- Aprofundamento: profiles e override
> **Profiles** deixam serviços opcionais fora do `up` comum. Um `adminer` (interface web pro banco) com `profiles: [ferramentas]` só sobe com `docker compose --profile ferramentas up`.
>
> **Override**: o Compose lê automaticamente um `compose.override.yaml` junto com o `compose.yaml` e mescla os dois. Um padrão comum é deixar no `compose.yaml` o que vale pra todos e, no override (fora do Git), os ajustes pessoais de cada dev, como uma porta diferente ([[Ambientes (dev, staging, prod)]]).

## Resumo

- O `compose.yaml` é a partitura: todos os serviços descritos, um comando pra tocar.
- Na rede do projeto, cada serviço é encontrado pelo nome (`db`, `redis`); `ports` é só pra sua máquina.
- Volume nomeado guarda dados (banco); bind mount liga o código pra recarregar ao salvar.
- Healthcheck + `condition: service_healthy` em vez de `sleep`.
- `exec` roda no container de pé; `run --rm` cria um temporário; `--build` reconstrói.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na raiz.

**Desafio (40 min).** Monte o `compose.yaml` do Duos com `db`, `redis`, `api` e `web` (o Vite em modo dev), com healthchecks e recarga ao salvar na API e no front. Acrescente um `.env.example` na raiz e uma seção no README: "Rodando localmente". Teste o caminho de quem chega no time: apague os volumes, clone o repositório numa pasta nova e siga só o README.

> [!todo] Pronto quando
> - um clone novo + `cp .env.example .env` + `docker compose up -d` deixa tudo de pé, sem instalar Node ou Postgres na máquina;
> - `docker compose ps` mostra `db` e `redis` como `healthy`;
> - editar um arquivo da API ou do front recarrega sem reiniciar containers;
> - as migrations e o seed rodam com um comando documentado no README.

> [!tip]- Dica
> O Vite dentro de um container precisa escutar em todas as interfaces: `vite --host 0.0.0.0` (ou `server.host: true` no `vite.config.ts`). Se a recarga não funcionar no Windows com bind mount, ative o polling: `server.watch.usePolling: true`.

> [!success]- Solução
> ```yaml
>   web:
>     build: ./web
>     command: npm run dev -- --host 0.0.0.0
>     ports: ["5173:5173"]
>     volumes:
>       - ./web:/app
>       - /app/node_modules
>     environment:
>       VITE_API_URL: http://localhost:3000   # o NAVEGADOR acessa a API, então é localhost
>     depends_on: [api]
> ```
> ```markdown
> ## Rodando localmente
> cp .env.example .env
> docker compose up -d
> docker compose exec api npx prisma migrate dev
> docker compose exec api npx prisma db seed
> Front: http://localhost:5173 · API: http://localhost:3000
> ```
> Repare no `VITE_API_URL`: quem chama a API é o navegador, que roda na sua máquina, então o endereço é `localhost`, não `api`. O erro mais comum é usar `http://api:3000` no front, nome que só existe dentro da rede do Compose.

## Me teste

> [!question]- Por que, dentro do Compose, a API se conecta ao banco por `db` e não por `localhost`?
> Porque cada serviço roda no próprio container, onde `localhost` é ele mesmo; o Compose cria uma rede em que cada serviço é encontrado pelo nome.

> [!question]- Qual a diferença entre volume nomeado e bind mount?
> O volume nomeado é gerenciado pelo Docker e serve pra dados que precisam persistir; o bind mount liga uma pasta da sua máquina ao container, útil pra editar código e ver a mudança na hora.

> [!question]- Qual a diferença entre `docker compose exec` e `docker compose run --rm`?
> O `exec` roda um comando num container que já está de pé; o `run --rm` cria um container novo só pra aquele comando e o remove no fim.

> [!question]- Por que as migrations, vistas em [[Migrations e Seeds]], rodam com `exec api` e não direto na sua máquina?
> Porque o ambiente com as versões certas de Node e Prisma, e o acesso ao banco pelo nome `db`, existe dentro do container; rodando nele, o comando funciona igual pra todo o time.

> [!question]+ A API sobe junto com o Postgres e falha na primeira conexão com "connection refused". Qual a correção certa?
> - a) Colocar `sleep 15` no comando da API
> - b) Adicionar um healthcheck no banco e `depends_on` com `condition: service_healthy`
> - c) Trocar `db` por `localhost` na URL
> - d) Remover o `depends_on`
>
> > [!check]- Resposta
> > **b)** O healthcheck diz quando o Postgres está pronto de verdade. O `sleep` (a) é um chute que falha em máquinas lentas e atrasa as rápidas; `localhost` (c) quebraria a conexão de vez.

## Conexões

**Antes:** [[Docker]], [[Variáveis de Ambiente]] · **Depois:** [[CI e CD com GitHub Actions]] · **Relacionados:** [[PostgreSQL]], [[Redis]], [[Migrations e Seeds]], [[Ambientes (dev, staging, prod)]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
