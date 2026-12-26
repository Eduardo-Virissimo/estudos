---
tipo: etapa
importancia: alta
tempo: 1h30
revisao: 15 min
pre-requisitos:
  - "[[Encurtador 3 - Testes e Limite de Uso]]"
  - "[[Docker]]"
proximo:
relacionados:
  - "[[Deploy]]"
  - "[[Variáveis de Ambiente]]"
  - "[[Backup e Restore]]"
projeto:
  - "[[Encurtador de Links]]"
tags:
  - oficina/encurtador
nivel: escrito
revisado:
---

# Encurtador 4 - Docker e Deploy

> [!abstract] Por que isso importa
> Projeto que só roda na máquina de quem fez não convence ninguém. Aqui o serviço vira uma imagem, ganha um lugar seguro pro banco e aprende a desligar direito, que é o que separa um deploy tranquilo de pedidos perdidos.

**Ao final, você consegue:**
- escrever um Dockerfile pequeno, que não roda como root;
- manter o banco entre uma versão e outra;
- desligar o serviço sem cortar pedido no meio.

## Desligar com educação

Todo deploy derruba a versão antiga. O Docker avisa com um sinal, `SIGTERM`, espera 10 segundos e mata o processo. Acrescente ao fim de `src/index.ts`, trocando a linha do `listen`:

```ts
// Atrás de um proxy (Render, Fly, Nginx), o IP de quem pediu vem no cabeçalho X-Forwarded-For.
if (process.env.ATRAS_DE_PROXY === "1") app.set("trust proxy", 1);

const servidor = app.listen(porta, () => console.log(`Ouvindo em ${base}`));

function desligar(sinal: string) {
  console.log(`${sinal}: terminando os pedidos em andamento`);
  servidor.close(() => {
    links.fechar();
    process.exit(0);
  });
}
process.on("SIGTERM", () => desligar("SIGTERM")); // docker stop e deploys
process.on("SIGINT", () => desligar("SIGINT")); // Ctrl+C
```

O `servidor.close` para de aceitar conexões novas e espera as atuais terminarem. Só então o banco fecha.

A linha do `trust proxy` importa pro limite. Atrás de um proxy, todos os pedidos parecem vir do mesmo IP, e um único abusador bloquearia todo mundo. Ligue **só** quando houver um proxy: sem ele, qualquer um inventaria o próprio IP no cabeçalho.

## A imagem

**`Dockerfile`**

```dockerfile
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production

# Primeiro só as dependências: enquanto o package-lock não muda, o Docker reaproveita esta camada.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# O banco fica numa pasta própria, que vira volume. O usuário node não é root.
RUN mkdir /dados && chown node:node /dados
ENV BANCO=/dados/links.db
VOLUME /dados
USER node

EXPOSE 3000
CMD ["node", "src/index.ts"]
```

**`.dockerignore`**

```text
node_modules
*.db*
.git
test
```

O `CMD` em forma de lista faz o Node ser o processo principal e receber o `SIGTERM`. Com `npm start`, o sinal pode parar no npm e não chegar ao programa.

```bash
docker build -t encurtador .
docker run -d --name enc -p 3000:3000 -v enc-dados:/dados encurtador
```

## O banco fora do contêiner

Um contêiner é descartável: apagou, sumiu tudo o que estava dentro. O `-v enc-dados:/dados` põe a pasta do banco num **volume**, que continua existindo quando o contêiner é trocado.

Na hospedagem vale o mesmo. Escolha uma que ofereça **disco persistente**, e confira isso antes, porque em muitos planos gratuitos o disco é apagado a cada deploy. Lá, configure:

| Variável | Valor |
|---|---|
| `BASE_URL` | o endereço público, com `https://` e sem barra no fim |
| `BANCO` | um caminho dentro do disco persistente |
| `ATRAS_DE_PROXY` | `1` |

O SQLite atende **uma cópia** do serviço. Se um dia precisar de várias, é hora do [[PostgreSQL]], e só `src/links.ts` muda.

## Confira

- Crie um link, rode `docker rm -f enc`, suba de novo com o mesmo comando e consulte o código: ele continua lá.
- `docker stop enc` termina em um instante, e `docker logs enc` mostra `SIGTERM: terminando os pedidos em andamento`.
- `docker exec enc whoami` responde `node`.
- No endereço público, criar e abrir um link funciona. Marque a versão com `git tag v1.0.0`.

Daqui pra frente começam os *Extras* do [[Encurtador de Links]].

## Me teste

> [!question]- O que acontece com os links se o contêiner for apagado e não houver volume?
> Somem. O arquivo do banco estava na camada gravável do contêiner, que é apagada junto.

> [!question]- Por que `ATRAS_DE_PROXY` não fica ligado sempre?
> Ele faz o Express confiar no cabeçalho `X-Forwarded-For`. Sem um proxy que o reescreva, qualquer um manda um IP falso e escapa do limite.

> [!question]+ Por que copiar o `package-lock.json` antes do resto do código?
> - a) o npm exige essa ordem
> - b) a imagem fica menor
> - c) a camada das dependências é reaproveitada
> - d) esconde o código
>
> > [!check]- Resposta
> > **c)** Enquanto o lock não muda, o Docker pula o `npm ci`, e o build cai pra segundos. O tamanho da b) é praticamente o mesmo nas duas ordens.

## Conexões

**Antes:** [[Encurtador 3 - Testes e Limite de Uso]], [[Docker]] · **Relacionados:** [[Deploy]], [[Variáveis de Ambiente]], [[Backup e Restore]] · **Projeto:** [[Encurtador de Links]]
