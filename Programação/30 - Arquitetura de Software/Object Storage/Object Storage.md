---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Filas e Background Jobs]]"
  - "[[Upload de Arquivos]]"
proximo: "[[Event Driven e CQRS]]"
relacionados:
  - "[[Cloud Computing]]"
  - "[[Load Balancer e CDN]]"
  - "[[Gestão de Secrets]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Object Storage

> [!abstract] Por que isso importa
> Na nota de [[Upload de Arquivos]], os avatares iam pra uma pasta do servidor, e isso quebra assim que a API tem duas instâncias ou faz um deploy novo. Em produção, arquivos vão pra um object storage (S3, Cloudflare R2, Google Cloud Storage): um serviço feito só pra guardar arquivos, praticamente infinito e barato. E com URLs pré-assinadas, o navegador manda o arquivo direto pra lá, sem passar pela sua API.

**Ao final, você consegue:**
- explicar o modelo do object storage (buckets, chaves, objetos) e por que ele substitui o disco do servidor;
- enviar e servir arquivos com o SDK do S3, mantendo o bucket privado;
- usar URLs pré-assinadas pro upload e download direto do navegador.

## O guarda-volumes da rodoviária

O gancho: o object storage é o **guarda-volumes da rodoviária**. Você entrega a mala, recebe um **número** (a chave), e não sabe nem precisa saber em qual prateleira ela fica. Pra pegar de volta, mostra o número. Não dá pra abrir a mala lá dentro e trocar uma camisa: você retira a mala inteira e entrega outra. E o guarda-volumes nunca enche.

- **Bucket**: o guarda-volumes (um "recipiente" com nome único).
- **Chave**: o número do ticket, normalmente parecido com um caminho: `avatares/7/3f9a2c.webp`.
- **Objeto**: a mala: o arquivo, mais metadados (tipo, tamanho).

Não há pastas de verdade (a `/` é só parte da chave) nem edição parcial: um objeto é escrito e lido inteiro. Em troca, ele é durável (cópias em vários lugares), escala sem limite prático e é acessível por HTTP de qualquer instância da API.

## Enviar e servir

O S3 virou um padrão: R2, MinIO (pra rodar local no Docker) e outros falam a mesma API, então o mesmo SDK serve pra todos.

```ts
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "auto",
  endpoint: env.S3_ENDPOINT,                  // R2 ou MinIO; na AWS, omite
  credentials: { accessKeyId: env.S3_KEY, secretAccessKey: env.S3_SECRET },
});

export async function salvarAvatar(jogadorId: number, bytes: Buffer, tipo: string) {
  const chave = `avatares/${jogadorId}/${randomUUID()}.webp`;   // nome NOSSO, nunca o do usuário
  await s3.send(new PutObjectCommand({ Bucket: env.S3_BUCKET, Key: chave, Body: bytes, ContentType: tipo }));
  return chave;          // no banco vai a CHAVE, não o arquivo
}
```

No banco, guarde só a chave (`jogadores.avatar_chave`). O arquivo mora no bucket.

> [!warning] Erro comum
> Deixar o bucket **público** "pra facilitar". Todo arquivo de todo usuário fica acessível a quem adivinhar (ou listar) as chaves: documentos, fotos privadas, backups. Vazamentos de buckets públicos estão entre os mais comuns da história. O bucket é privado; o acesso a cada arquivo é dado por URL pré-assinada ou por um CDN configurado só pros arquivos públicos (como avatares).

## URLs pré-assinadas

Uma URL pré-assinada é um **ticket temporário**: a API, que tem as credenciais, gera uma URL que permite **uma operação**, **num objeto**, **por pouco tempo**. Quem recebe a URL não ganha acesso a mais nada.

**Download** de um arquivo privado:

```ts
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const url = await getSignedUrl(s3, new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: chave }), { expiresIn: 300 });
// a URL funciona por 5 minutos
```

**Upload direto do navegador**, sem passar o arquivo pela API:

```text
1. front → API: "quero enviar um avatar de 800 KB, image/webp"
2. API confere permissão, tamanho e tipo; gera uma URL pré-assinada de PUT pra uma chave nova
3. front → bucket: PUT do arquivo direto na URL
4. front → API: "pronto, a chave é X"; a API confere que o objeto existe e salva no perfil
```

O arquivo pesado nunca ocupa a memória nem a banda da sua API. Pra arquivos muito grandes (vídeos), existe o **upload em partes** (*multipart upload*): o arquivo vai em pedaços, e um pedaço que falhar é reenviado sozinho.

Um detalhe: como o navegador fala direto com o bucket, o bucket precisa de uma regra de CORS liberando a origem do seu front.

## Servindo rápido

Pra arquivos públicos muito acessados (avatares, imagens do site), coloque um **CDN** na frente do bucket ([[Load Balancer e CDN]]): cópias perto do usuário, menos custo de transferência. E processe as imagens (redimensionar, converter pra WebP) numa fila, não na requisição ([[Filas e Background Jobs]]).

## Resumo

- Object storage é o guarda-volumes: bucket, chave (o ticket), objeto (a mala inteira), espaço sem fim.
- Substitui o disco do servidor: funciona com várias instâncias e sobrevive a deploys.
- No banco vai a chave; a chave é gerada por você, nunca o nome do usuário.
- Bucket privado; acesso por URL pré-assinada (uma operação, um objeto, pouco tempo).
- Upload direto do navegador com URL pré-assinada de PUT; CDN pra arquivos públicos.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), com o MinIO como mais um serviço no Compose.

**Desafio (45 min).** Troque o upload de avatar do Duos pela pasta local por object storage: MinIO no Compose em desenvolvimento (e R2 ou S3 em produção, só mudando variáveis). Implemente o upload direto do navegador com URL pré-assinada: `POST /avatares/url` devolve a URL de PUT (conferindo tipo e tamanho declarados), o front envia, e `PUT /jogadores/me/avatar` confirma a chave. Mantenha o bucket privado e sirva os avatares por URL pré-assinada de leitura.

> [!todo] Pronto quando
> - o arquivo do avatar nunca passa pela memória da API;
> - acessar a URL do objeto sem assinatura dá acesso negado;
> - a URL de upload expira em poucos minutos e só serve pra aquela chave;
> - a mesma configuração funciona com o MinIO local e com o provedor de produção, só trocando variáveis.

> [!tip]- Dica
> MinIO no Compose: `image: minio/minio`, `command: server /data --console-address ":9001"`, com `MINIO_ROOT_USER` e `MINIO_ROOT_PASSWORD`. Pro SDK falar com o MinIO, use `forcePathStyle: true` no `S3Client`. Na confirmação, use um `HeadObjectCommand` pra conferir que o objeto existe e o tamanho real, antes de salvar a chave no perfil.

> [!success]- Solução
> ```ts
> router.post("/avatares/url", exigirLogin, validar(z.object({
>   tipo: z.enum(["image/png", "image/jpeg", "image/webp"]),
>   tamanho: z.number().int().max(2 * 1024 * 1024),
> })), async (req, res) => {
>   const chave = `avatares/${res.locals.usuario.id}/${randomUUID()}`;
>   const url = await getSignedUrl(s3, new PutObjectCommand({
>     Bucket: env.S3_BUCKET, Key: chave, ContentType: req.body.tipo, ContentLength: req.body.tamanho,
>   }), { expiresIn: 120 });
>   res.json({ url, chave });
> });
>
> router.put("/jogadores/me/avatar", exigirLogin, async (req, res) => {
>   const { chave } = req.body;
>   if (!chave.startsWith(`avatares/${res.locals.usuario.id}/`)) throw new ErroApp(403, "CHAVE_INVALIDA", "Chave inválida");
>   const info = await s3.send(new HeadObjectCommand({ Bucket: env.S3_BUCKET, Key: chave }));
>   if ((info.ContentLength ?? 0) > 2 * 1024 * 1024) throw new ErroValidacao("Arquivo grande demais");
>   await repo.atualizar(res.locals.usuario.id, { avatarChave: chave });
>   res.status(204).end();
> });
> ```
> O erro mais comum é aceitar na confirmação qualquer chave que o front mandar: um usuário poderia "adotar" o avatar (ou outro arquivo) de outra pessoa. A conferência do prefixo com o id do usuário fecha isso.

## Me teste

> [!question]- Por que guardar arquivos num object storage em vez do disco do servidor?
> Porque o disco do servidor some em novos deploys e não é compartilhado entre instâncias; o object storage é durável, escala sem limite prático e é acessível por todas as instâncias.

> [!question]- O que é uma URL pré-assinada?
> Uma URL gerada por quem tem as credenciais, que permite uma operação específica (ler ou enviar) num objeto específico por um tempo limitado, sem dar acesso a mais nada.

> [!question]- O que se guarda no banco quando o arquivo vai pro object storage?
> A chave do objeto (e metadados úteis), não o arquivo.

> [!question]- Que cuidado de [[Upload de Arquivos]] continua valendo com upload direto pro bucket?
> Não confiar no nome nem no tipo declarado: a API gera a chave, limita tipo e tamanho na URL assinada, e confere o objeto real antes de aceitá-lo.

> [!question]+ Qual a forma mais segura de servir as fotos de documentos enviadas pelos usuários?
> - a) Deixar o bucket público e guardar a URL direta
> - b) Bucket privado e URLs pré-assinadas de leitura, curtas, geradas depois de conferir a permissão
> - c) Salvar as fotos no banco em Base64
> - d) Servir pela pasta `public/` do front
>
> > [!check]- Resposta
> > **b)** Cada acesso passa pela checagem de permissão e a URL expira. O bucket público (a) e a pasta pública (d) expõem tudo; Base64 no banco (c) incha o banco sem resolver o acesso.

## Conexões

**Antes:** [[Filas e Background Jobs]], [[Upload de Arquivos]] · **Depois:** [[Event Driven e CQRS]] · **Relacionados:** [[Cloud Computing]], [[Load Balancer e CDN]], [[Gestão de Secrets]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
