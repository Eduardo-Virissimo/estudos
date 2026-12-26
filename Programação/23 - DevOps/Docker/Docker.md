---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 20 min
pre-requisitos:
  - "[[Terminal]]"
  - "[[Gerenciador de Pacotes]]"
proximo: "[[Docker Compose]]"
relacionados:
  - "[[Docker Compose]]"
  - "[[Variáveis de Ambiente]]"
  - "[[CI e CD com GitHub Actions]]"
  - "[[Virtualização]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Docker

> [!abstract] Por que isso importa
> Você termina a API, manda o repositório pro colega e ouve: "não roda aqui". Ele tem o Node 18, você o 22; ele não tem o Postgres; uma variável de ambiente só existia na sua máquina. Quase toda empresa usa Docker pra acabar com esse "na minha máquina funciona": no primeiro dia de trabalho, o README vai pedir um `docker compose up`. Saber o básico (rodar, construir imagem, subir app e banco juntos) é o que te deixa produtivo nesse dia.

**Ao final, você consegue:**
- escrever um Dockerfile pra uma API Node que aproveita o cache e não leva `node_modules` nem `.env` pra imagem;
- subir uma API e um Postgres juntos com `docker compose up`, com dados que sobrevivem ao `down`;
- diagnosticar o "o container roda mas o `localhost` não responde" e o "a API não acha o banco".

## Imagem e container: o molde e o que roda

O nome vem dos **contêineres de navio**: uma caixa de tamanho padrão que qualquer navio, trem ou caminhão sabe carregar, não importa o que vai dentro. O Docker faz isso com programas. Você empacota a aplicação **junto com tudo o que ela precisa** (a versão do Node, as bibliotecas, a configuração), e esse pacote roda igual em qualquer computador com Docker.

Duas palavras parecem a mesma coisa no começo, e não são:

| | Imagem | Container |
|---|---|---|
| O que é | o pacote pronto, o molde | o programa rodando, criado a partir da imagem |
| Muda? | não: é imutável | sim: tem estado enquanto roda, e é descartável |
| Comparação | a planta da casa | a casa construída |

Uma imagem pode virar vários containers ao mesmo tempo, como uma classe vira vários objetos ([[Classes no TypeScript]]). Veja na prática, com a imagem oficial do Node:

```bash
docker run --rm node:22-alpine node -e "console.log(process.version)"
# v22.x.x  -> baixou a imagem (só na primeira vez), criou um container,
#             rodou o comando e, com --rm, apagou o container no fim
```

Você nem tem Node 22 instalado e o comando funcionou. Esse é o ponto: a imagem trouxe o Node junto.

E a diferença pra uma [[Virtualização|máquina virtual]]? A VM simula um computador **inteiro**, com sistema operacional completo dentro: é pesada e leva minutos pra ligar. O container **compartilha** o núcleo do sistema da máquina e isola só a aplicação: é leve e liga em segundos.

## O Dockerfile: a receita da imagem

O **Dockerfile** é um arquivo de texto com a receita da imagem, um passo por linha:

```dockerfile
# Base: Node 22 na versão alpine (bem pequena)
FROM node:22-alpine

# Pasta de trabalho dentro do container
WORKDIR /app

# Copia SÓ os arquivos de dependências primeiro...
COPY package*.json ./
# ...e instala (npm ci precisa do package-lock.json)
RUN npm ci

# Agora copia o resto do código
COPY . .

# Documenta a porta que a aplicação usa (não abre nada sozinho)
EXPOSE 3000

# Roda como o usuário "node", que a imagem oficial já traz, e não como root
USER node

# Comando que roda quando o container liga
CMD ["node", "server.js"]
```

Repare na ordem do meio: por que copiar o `package.json`, instalar e **só depois** copiar o código? Porque cada linha cria uma **camada**, e o Docker guarda as camadas em cache. No próximo build, ele reaproveita tudo até a primeira linha cuja entrada mudou. O código muda toda hora; as dependências, quase nunca. Com essa ordem, o `npm ci` (o passo lento) só roda de novo quando o `package.json` muda.

Pra construir a imagem e rodar um container dela:

```bash
docker build -t minha-api .            # cria a imagem "minha-api" com o Dockerfile desta pasta
docker run -d -p 3000:3000 minha-api   # -d: roda em segundo plano
```

O `USER node` também importa: por padrão, o processo dentro do container roda como root (administrador). Se alguém invadir a aplicação, invade com poder total. As imagens oficiais do Node já trazem um usuário comum chamado `node`; use-o.

> [!warning] Erro comum
> Esquecer o `.dockerignore`. Sem ele, o `COPY . .` leva o `node_modules`, o `.git` e o `.env` pra dentro da imagem: o build fica lento, a imagem fica enorme e, pior, suas senhas viajam junto se você publicar a imagem. Crie na mesma pasta do Dockerfile:
> ```text
> node_modules
> .git
> .env
> dist
> ```

> [!info]- Aprofundamento: imagem de produção com multi-stage
> Uma imagem ingênua passa fácil de 1 GB. O **multi-stage** usa uma imagem pra construir (com TypeScript e tudo) e outra, enxuta, pra rodar, que recebe só o resultado:
> ```dockerfile
> FROM node:22-alpine AS build
> WORKDIR /app
> COPY package*.json ./
> RUN npm ci
> COPY . .
> RUN npm run build              # gera dist/ com o tsc
>
> FROM node:22-alpine
> WORKDIR /app
> ENV NODE_ENV=production
> COPY package*.json ./
> RUN npm ci --omit=dev          # só as dependências de produção
> COPY --from=build /app/dist ./dist
> USER node
> CMD ["node", "dist/server.js"]
> ```
> `docker images` mostra o tamanho de cada imagem pra você comparar antes e depois.

## Portas: do container pro seu computador

Este é o tropeço mais comum. Um container tem a sua própria rede, isolada da sua máquina. A aplicação pode estar ouvindo na porta 3000 **dentro** do container, e o seu navegador não enxerga nada até você ligar uma porta da sua máquina a ela:

```bash
docker run -p 8080:3000 minha-api
#             ^^^^ ^^^^
#     na sua máquina   dentro do container
```

O formato é sempre `-p PORTA_DA_MÁQUINA:PORTA_DO_CONTAINER`. Aqui você abre `localhost:8080` e o Docker encaminha pra porta 3000 do container.

Container rodando e `localhost` sem resposta? Confira nesta ordem:

1. Você passou o `-p`? (`docker ps` mostra as portas na coluna PORTS.)
2. A porta da direita é a que a aplicação **realmente** usa? (`docker logs <id>` costuma mostrar "listening on port...".)
3. A aplicação escuta em todas as interfaces, e não só em `localhost`?

O terceiro é o traiçoeiro. **Dentro do container, `localhost` é só o próprio container.** O `server.listen(3000)` do Node e o `app.listen(3000)` do Express escutam em todas as interfaces por padrão, então funcionam. Mas se o código faz `listen(3000, "localhost")`, ou se é um servidor de desenvolvimento que escuta só em `localhost` por padrão (como o do Vite), ele recusa a conexão que vem de fora. A correção é escutar em `0.0.0.0` (no Vite, `vite --host`).

## Compose: a API e o banco juntos

Uma aplicação real tem a API, o banco e às vezes um cache. Subir cada um com um `docker run` cheio de opções é trabalhoso e fácil de errar. O [[Docker Compose]] descreve tudo num arquivo `compose.yaml`:

```yaml
services:
  api:
    build: .                      # usa o Dockerfile desta pasta
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:${POSTGRES_PASSWORD}@db:5432/app
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}   # vem do arquivo .env
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data   # os dados do banco ficam fora do container

volumes:
  pgdata:
```

```bash
docker compose up -d       # constrói o que precisar e sobe tudo em segundo plano
docker compose logs -f api # acompanha os logs da API
docker compose down        # para e remove os containers (o volume fica)
```

Três detalhes desse arquivo resolvem os problemas mais comuns.

**O host do banco é `db`, o nome do serviço.** O compose cria uma rede onde cada serviço acha o outro pelo nome. Usar `localhost` na `DATABASE_URL` não funciona, pelo motivo da seção anterior: dentro do container da API, `localhost` é a própria API.

**O volume guarda os dados.** Containers são descartáveis: o que fica dentro deles some quando são removidos. Ótimo pra aplicação, péssimo pro banco. Um **volume** ([[Docker Compose|Volumes]]) guarda os dados fora do container, e eles sobrevivem a um `down` seguido de `up`.

**A senha não está no arquivo.** O `${POSTGRES_PASSWORD}` é lido de um arquivo `.env` na mesma pasta, que fica fora do Git (no `.gitignore`). Assim o `compose.yaml` vai pro repositório sem segredo nenhum. Mais sobre isso em [[Variáveis de Ambiente]].

> [!warning] Erro comum
> `docker compose down -v` apaga os volumes junto. É útil pra recomeçar o banco do zero, mas se você rodar achando que é só um `down`, perde todos os dados de desenvolvimento.

> [!info]- Aprofundamento: o `depends_on` não espera o banco ficar pronto
> O `depends_on` simples só garante que o container do banco **liga** antes da API, não que o Postgres já aceita conexões (ele leva alguns segundos). Pra esperar de verdade, adicione um healthcheck no banco e uma condição na API:
> ```yaml
>   db:
>     healthcheck:
>       test: ["CMD-SHELL", "pg_isready -U app -d app"]
>       interval: 5s
>       retries: 5
>   api:
>     depends_on:
>       db:
>         condition: service_healthy
> ```
> Tutoriais antigos usam `docker-compose` (com hífen) e uma linha `version: '3.8'` no topo. Hoje o comando é `docker compose`, com espaço, e o `version` é obsoleto: o Compose avisa e ignora.

## Investigar quando algo dá errado

Estes comandos resolvem quase toda investigação do dia a dia:

```bash
docker ps                          # containers rodando (com as portas)
docker ps -a                       # todos, inclusive os que pararam com erro
docker logs -f <id>                # o que o container escreveu no console
docker exec -it <id> sh            # abre um terminal dentro do container
docker compose exec db psql -U app -d app   # entra no banco do compose
```

O fluxo é quase sempre o mesmo. O container não aparece no `docker ps`? Ele parou: procure no `docker ps -a` e leia o `docker logs` dele, que costuma ter o erro. Ele roda, mas se comporta estranho? Entre com `exec -it ... sh` e olhe os arquivos e as variáveis (`env`) como se estivesse lá dentro.

> [!warning] Erro comum
> `docker system prune -a` limpa imagens, containers parados e cache de build que não estão em uso. Libera muito espaço, mas na próxima vez cada imagem vai ser baixada ou construída de novo. Rode quando o disco apertar, não como rotina.

## Resumo

- Imagem é o molde imutável; container é a imagem rodando. Com Docker, quem clona o projeto não precisa instalar Node nem banco.
- No Dockerfile, copie o `package.json` e instale **antes** de copiar o código: a camada lenta fica em cache.
- `-p MÁQUINA:CONTAINER` liga as portas; dentro do container, `localhost` é o próprio container.
- No compose, um serviço acha o outro pelo **nome** (`db`), e o **volume** guarda os dados do banco.
- `.dockerignore` mantém `node_modules`, `.git` e `.env` fora da imagem; senha fica no `.env`, fora do Git.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/docker-api`, fora do repositório de estudos (o desafio usa Docker e um projeto npm próprio).

**Desafio (40 min).** Seu time quer que qualquer pessoa suba a API de exemplo com um comando só. Em `~/lab/docker-api`, rode `npm init -y`, `npm pkg set type=module` e `npm install` (isso gera o `package-lock.json` que o `npm ci` exige). Crie este `server.js`:

```js
import { createServer } from "node:http";

const porta = Number(process.env.PORT ?? 3000);
createServer((req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: true, banco: process.env.DATABASE_URL ? "configurado" : "faltando" }));
}).listen(porta, () => console.log(`ouvindo na porta ${porta}`));
```

Agora escreva o `Dockerfile`, o `.dockerignore`, o `.env` (com `POSTGRES_PASSWORD`) e um `compose.yaml` com a API e um Postgres com volume. Depois prove que os dados do banco sobrevivem a um `docker compose down`.

> [!todo] Pronto quando
> - `docker compose up -d` sobe os dois serviços e `curl localhost:3000` responde `{"ok":true,"banco":"configurado"}`;
> - uma tabela criada com `docker compose exec db psql ...` continua lá depois de `docker compose down` e `up -d`;
> - a senha não está dentro da imagem: `docker compose exec api ls -a` não mostra o `.env`.

> [!tip]- Dica
> Comece pelo Dockerfile sozinho e teste com `docker build` e `docker run -p 3000:3000`. Só depois escreva o compose. Pra testar o volume: `docker compose exec db psql -U app -d app -c "CREATE TABLE notas (texto text); INSERT INTO notas VALUES ('sobrevivi');"`.

> [!success]- Solução
> `Dockerfile` e `.dockerignore`: os da seção do Dockerfile, sem mudança. `.env` (não vai pro Git):
> ```text
> POSTGRES_PASSWORD=senha-de-dev
> ```
> `compose.yaml`: o da seção do compose, igual. Pra verificar:
> ```bash
> docker compose up -d
> curl localhost:3000            # {"ok":true,"banco":"configurado"}
> docker compose exec db psql -U app -d app -c "CREATE TABLE notas (texto text); INSERT INTO notas VALUES ('sobrevivi');"
> docker compose down            # sem -v: o volume pgdata fica
> docker compose up -d
> docker compose exec db psql -U app -d app -c "SELECT * FROM notas;"   # mostra 'sobrevivi'
> ```
> Funciona porque o Postgres grava em `/var/lib/postgresql/data`, que está no volume `pgdata`, fora do container. Os erros mais comuns: rodar o `psql` logo depois do `up` e receber *the database system is starting up* (espere uns segundos), e usar `down -v`, que apaga o volume e a tabela junto.

Na [[Plataforma de Matchmaking para Duos em Jogos]], a etapa de DevOps usa este mesmo padrão pra subir a API e o banco: Dockerfile, `.dockerignore`, compose com volume e senha no `.env`.

## Me teste

> [!question]- Qual a diferença entre imagem e container?
> A imagem é o molde imutável, construído a partir do Dockerfile. O container é uma instância rodando dessa imagem, com estado e descartável. Uma imagem pode gerar vários containers ao mesmo tempo.

> [!question]- Por que copiar o `package.json` e rodar `npm ci` antes de copiar o resto do código?
> Por causa do cache de camadas. O Docker reaproveita as camadas até a primeira que mudou; como o código muda muito mais que as dependências, essa ordem evita reinstalar tudo a cada build.

> [!question]- O container está rodando, mas `localhost:3000` não responde. O que você confere?
> Se passou o `-p` (e com qual porta), se a porta da direita é a que a aplicação realmente usa (os logs mostram) e se a aplicação escuta em todas as interfaces (`0.0.0.0`), e não só em `localhost`, que dentro do container é só ele mesmo.

> [!question]- Pra que serve o volume no serviço do banco?
> Pra guardar os dados fora do container. Containers são descartáveis; sem o volume, um `docker compose down` apagaria o banco inteiro.

> [!question]+ A API roda num container e o banco em outro, no mesmo `compose.yaml`. Qual host usar na conexão com o banco?
> - a) `localhost`
> - b) `127.0.0.1`
> - c) O IP da sua máquina
> - d) O nome do serviço do banco no compose (ex.: `db`)
>
> > [!check]- Resposta
> > **d)** O compose cria uma rede onde os serviços se acham pelo nome. A a) é o erro clássico: dentro do container da API, `localhost` é a própria API, não o banco.

> [!question]+ `docker run -p 8080:3000 api`. Que endereço você abre no navegador?
> - a) `localhost:3000`
> - b) `localhost:8080`
> - c) `api:3000`
> - d) `localhost:8080:3000`
>
> > [!check]- Resposta
> > **b)** O formato é `-p PORTA_DA_MÁQUINA:PORTA_DO_CONTAINER`. A aplicação escuta na 3000 dentro do container, e você acessa pela 8080 na sua máquina. A a) só funcionaria com `-p 3000:3000`.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `docker build -t nome .` | Cria uma imagem a partir do Dockerfile da pasta |
| `docker run -d -p 8080:3000 nome` | Cria e roda um container em segundo plano |
| `docker images` | Lista as imagens locais (com o tamanho) |
| `docker ps` / `docker ps -a` | Containers rodando / todos |
| `docker stop` / `docker rm` / `docker rmi` | Para / remove um container / remove uma imagem |
| `docker logs -f <id>` | Acompanha os logs |
| `docker exec -it <id> sh` | Abre um terminal dentro do container |
| `docker compose up -d` / `down` | Sobe / derruba os serviços (o volume fica) |
| `docker compose down -v` | Derruba e apaga os volumes |
| `docker system prune -a` | Limpa imagens, containers e cache sem uso |

- [Docker Docs: Get started](https://docs.docker.com/get-started/): o guia oficial que monta uma aplicação do zero, passo a passo. O melhor próximo passo depois desta nota.
- [Docker Docs: Compose file reference](https://docs.docker.com/reference/compose-file/): todas as opções do `compose.yaml`, pra quando precisar de algo além do básico.

## Conexões

**Antes:** [[Terminal]], [[Gerenciador de Pacotes]] · **Depois:** [[Docker Compose]] · **Relacionados:** [[Virtualização]], [[Variáveis de Ambiente]], [[CI e CD com GitHub Actions|CI/CD]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
