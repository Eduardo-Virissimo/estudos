---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Tratamento de Erros na API]]"
  - "[[Validação com Zod]]"
proximo: "[[Paginação e Filtros]]"
relacionados:
  - "[[Gestão de Secrets]]"
  - "[[Ambientes (dev, staging, prod)]]"
  - "[[Vite]]"
  - "[[Docker Compose]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Variáveis de Ambiente

> [!abstract] Por que isso importa
> A mesma API roda no seu computador, nos testes, no staging e em produção, cada um com outro banco, outra porta e outras chaves. E uma senha escrita no código vai pro Git, fica no histórico pra sempre e aparece em vazamentos públicos todos os dias. Variáveis de ambiente resolvem as duas coisas, e validá-las na inicialização evita o deploy que sobe "funcionando" e quebra na primeira requisição.

**Ao final, você consegue:**
- tirar configuração e segredos do código, lendo de `process.env`;
- usar arquivos `.env` no desenvolvimento sem mandar segredo pro Git;
- validar todas as variáveis com Zod na inicialização, falhando cedo e com mensagem clara.

## O mesmo carro, outros documentos

O gancho: o código é o **carro**; as variáveis de ambiente são os **documentos no porta-luvas**. O mesmo carro roda em qualquer cidade; o que muda é o documento de cada lugar. Você não solda o documento na lataria (escreve a senha no código): troca o papel conforme onde o carro está.

```ts
// Errado: configuração e segredo soldados no código
const banco = "postgresql://admin:Senha123@db.empresa.com/duos";

// Certo: lido do ambiente
const banco = process.env.DATABASE_URL;
```

O ambiente é dado por quem roda o programa: o terminal, o Docker, a plataforma de deploy. O código só lê.

## O arquivo .env no desenvolvimento

No seu computador, escrever `export DATABASE_URL=...` toda vez é chato. O arquivo `.env` guarda as variáveis, e o Node 22 lê sozinho:

```bash
# .env (NUNCA vai pro Git)
PORT=3000
DATABASE_URL=postgresql://duos:duos@localhost:5432/duos
JWT_SECRET=troque-isto-por-algo-longo-e-aleatorio
CORS_ORIGIN=http://localhost:5173
```

```json
"scripts": { "dev": "tsx watch --env-file=.env src/server.ts" }
```

Dois arquivos, sempre:
- `.env`: os valores reais, no `.gitignore`.
- `.env.example`: os **nomes** das variáveis com valores de exemplo, **commitado**. É o manual pra quem clona o projeto: "copie pra `.env` e preencha".

> [!warning] Erro comum
> Commitar o `.env` "só uma vez" e depois apagar. O segredo continua no histórico do Git, e qualquer um com acesso ao repositório (ou a um clone antigo) o recupera. Se isso acontecer, **troque o segredo** (gere uma senha ou chave nova): apagar o arquivo não desfaz o vazamento ([[Gestão de Secrets]]).

## Validar na inicialização

`process.env.ALGO` é sempre `string | undefined`, e um nome digitado errado dá `undefined` em silêncio. O jeito profissional é ler e validar **tudo num lugar só**, assim que a aplicação sobe:

```ts
// config/env.ts
import { z } from "zod";

const Esquema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(32, "JWT_SECRET precisa de pelo menos 32 caracteres"),
  CORS_ORIGIN: z.url(),
});

const resultado = Esquema.safeParse(process.env);
if (!resultado.success) {
  console.error("Variáveis de ambiente inválidas:");
  for (const p of resultado.error.issues) console.error(`  ${p.path.join(".")}: ${p.message}`);
  process.exit(1);   // não sobe com configuração quebrada
}

export const env = resultado.data;   // tipado: env.PORT é number
```

O resto do código importa `env` e nunca toca em `process.env` direto. Faltou o `JWT_SECRET` em produção? A API **não sobe**, com uma mensagem clara no log do deploy, em vez de subir e quebrar no primeiro login às 3 da manhã. Isso é *fail fast* (falhar cedo).

> [!warning] Erro comum
> Valor padrão pra segredo: `JWT_SECRET: z.string().default("segredo")`. Em produção, se alguém esquecer de configurar, a API sobe assinando tokens com "segredo", que qualquer um pode usar pra forjar login. Padrão só pra configuração inofensiva (porta, nível de log); segredo é obrigatório.

## O que vai em variável de ambiente

| Vai | Não vai |
|---|---|
| senhas, chaves de API, segredo do JWT | regras de negócio ("máximo de 5 curtidas por dia" fica no código ou no banco) |
| endereço do banco, do Redis, de outros serviços | textos da interface |
| porta, nível de log, origem do CORS | coisas que nunca mudam entre ambientes |

E lembre do lado do front: no [[Vite]], só `VITE_` chega ao navegador, e é tudo público. Segredo é só do back.

## Resumo

- O código é o carro; as variáveis são os documentos de cada lugar: configuração e segredo fora do código.
- `.env` com os valores reais (no `.gitignore`); `.env.example` com os nomes (commitado).
- Segredo commitado vazou: troque o segredo, não só apague o arquivo.
- Valide tudo com Zod num `config/env.ts` e derrube a aplicação se faltar algo (fail fast).
- Segredo nunca tem valor padrão; o resto do código importa `env`, não `process.env`.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (25 min).** Tire toda configuração do código da API do Duos: porta, origem do CORS, nível de log e um `JWT_SECRET` (que vai ser usado na autenticação). Crie o `config/env.ts` validado com Zod, o `.env` (ignorado) e o `.env.example` (commitado). Troque todo `process.env` espalhado por `env`.

> [!todo] Pronto quando
> - `git status` não mostra o `.env`, e o `.env.example` está no repositório;
> - apagar o `JWT_SECRET` do `.env` faz a API se recusar a subir, com uma mensagem dizendo o que falta;
> - `grep -r "process.env" src` só encontra o `config/env.ts`;
> - `env.PORT` é do tipo `number` no editor.

> [!tip]- Dica
> Pra gerar um segredo aleatório: `node -e "console.log(crypto.randomBytes(48).toString('base64url'))"`. Coloque no `.env`; no `.env.example`, um texto que deixe claro que é pra trocar.

> [!success]- Solução
> ```bash
> # .env.example
> NODE_ENV=development
> PORT=3000
> LOG_LEVEL=info
> CORS_ORIGIN=http://localhost:5173
> JWT_SECRET=gere-com-node-crypto-randomBytes-48
> ```
> ```ts
> // config/env.ts
> const Esquema = z.object({
>   NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
>   PORT: z.coerce.number().int().default(3000),
>   LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
>   CORS_ORIGIN: z.url(),
>   JWT_SECRET: z.string().min(32),
> });
> // ...safeParse, mensagens e process.exit(1) como na nota
>
> // app.ts
> import { env } from "./config/env.js";
> app.use(cors({ origin: env.CORS_ORIGIN }));
> ```
> O erro mais comum é importar o `env` só em alguns arquivos e continuar com `process.env.PORT` em outros: o `PORT` que chega no `listen` é texto, e a validação de um lado não protege o outro.

## Me teste

> [!question]- Por que segredos não devem ficar no código?
> Porque o código vai pro Git e fica no histórico pra sempre; qualquer pessoa com acesso ao repositório veria o segredo, e ele vaza junto com o código.

> [!question]- Qual a diferença entre `.env` e `.env.example`?
> O `.env` tem os valores reais e fica fora do Git; o `.env.example` lista os nomes com valores de exemplo e é commitado, como guia pra quem clona o projeto.

> [!question]- O que é *fail fast* aplicado às variáveis de ambiente?
> Validar tudo na inicialização e derrubar a aplicação se faltar ou estiver errado, em vez de subir e falhar só quando a variável for usada.

> [!question]- Por que `z.coerce.number()` é necessário pra `PORT`, pensando no que você viu em [[Validação com Zod]]?
> Porque toda variável de ambiente chega como texto; o `coerce` converte pra número e valida ao mesmo tempo.

> [!question]+ Você commitou o `.env` com a senha do banco num repositório público e apagou no commit seguinte. O que fazer?
> - a) Nada, o arquivo já foi apagado
> - b) Trocar a senha do banco, porque ela continua no histórico
> - c) Tornar o repositório privado e pronto
> - d) Renomear o arquivo pra `.env.old`
>
> > [!check]- Resposta
> > **b)** O segredo está no histórico e pode já ter sido copiado (robôs varrem o GitHub atrás disso). A única correção é invalidar o segredo. Esconder o repositório (c) não desfaz uma cópia que já aconteceu.

## Conexões

**Antes:** [[Tratamento de Erros na API]], [[Validação com Zod]] · **Depois:** [[Paginação e Filtros]] · **Relacionados:** [[Gestão de Secrets]], [[Ambientes (dev, staging, prod)]], [[Vite]], [[Docker Compose]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
