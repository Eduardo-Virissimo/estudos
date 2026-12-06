---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Paginação e Filtros]]"
  - "[[Middlewares]]"
proximo: "[[Testes de Integração]]"
relacionados:
  - "[[Object Storage]]"
  - "[[OWASP Top 10]]"
  - "[[Ler e Escrever Arquivos]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Upload de Arquivos

> [!abstract] Por que isso importa
> Foto de perfil, anexo, comprovante, planilha pra importar: quase todo sistema recebe arquivos. E upload é uma das portas de entrada favoritas de ataque: um "avatar.png" que é um script, um arquivo de 5 GB que lota o disco, um nome como `../../server.ts` que sobrescreve código. Fazer upload certo é pouca coisa a mais, e é a diferença entre um recurso e uma brecha.

**Ao final, você consegue:**
- receber um arquivo com `multipart/form-data` usando o `multer`;
- validar tamanho e tipo do arquivo pelo conteúdo, não pelo nome;
- salvar com um nome gerado por você e guardar no banco só o caminho.

## O envelope com o pacote

O gancho: uma requisição JSON é uma **carta**: só texto. Pra mandar um arquivo, você usa um **envelope com divisórias** (`multipart/form-data`): numa parte vai o texto do formulário, noutra o pacote (os bytes do arquivo), cada uma com sua etiqueta. O `express.json()` não abre esse envelope; quem abre é o **multer**.

No front, é um `FormData`:

```ts
const form = new FormData();
form.append("avatar", arquivoDoInput);   // o File do <input type="file">
await fetch("/api/jogadores/7/avatar", { method: "POST", body: form, headers: { Authorization: `Bearer ${token}` } });
// NÃO defina Content-Type: o navegador põe multipart com a "divisória" certa
```

Na API:

```ts
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),           // fica na memória pra você validar antes de salvar
  limits: { fileSize: 2 * 1024 * 1024 },     // 2 MB: passou disso, erro
});

router.post("/:id/avatar", exigirLogin, exigirDono, upload.single("avatar"), controller.enviarAvatar);
// req.file: { originalname, mimetype, size, buffer }
```

> [!warning] Erro comum
> Definir `Content-Type: multipart/form-data` à mão no `fetch`. O envelope precisa de uma "divisória" (o `boundary`) que o navegador gera e coloca nesse header; escrito à mão, fica sem ela e a API não consegue ler nada. Com `FormData`, deixe o header em branco.

## Não confie no nome nem no tipo declarado

O `originalname` e o `mimetype` vêm **do cliente**: qualquer um renomeia `virus.exe` pra `foto.png` e declara `image/png`. Confira o **conteúdo**: todo formato de arquivo começa com bytes fixos, a "assinatura" (os *magic bytes*).

```ts
import { fileTypeFromBuffer } from "file-type";

const PERMITIDOS = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function enviarAvatar(req: Request, res: Response) {
  if (!req.file) throw new ErroApp(400, "ARQUIVO_AUSENTE", "Envie uma imagem no campo avatar");

  const tipo = await fileTypeFromBuffer(req.file.buffer);   // lê os primeiros bytes
  if (!tipo || !PERMITIDOS.has(tipo.mime)) {
    throw new ErroApp(415, "TIPO_NAO_PERMITIDO", "Use PNG, JPEG ou WebP");
  }

  const nome = `${crypto.randomUUID()}.${tipo.ext}`;          // nome gerado por você
  await writeFile(path.join(PASTA_UPLOADS, nome), req.file.buffer);
  await service.atualizarAvatar(Number(req.params.id), `/uploads/${nome}`);
  res.status(201).json({ url: `/uploads/${nome}` });
}
```

Três defesas nesse trecho:
1. **Tamanho** limitado no multer (o arquivo gigante nem termina de chegar).
2. **Tipo pelo conteúdo**, de uma lista permitida (não uma lista proibida).
3. **Nome gerado** (um UUID): o nome original nunca vira caminho no disco. Um `../../server.ts` no nome não tem como escapar da pasta.

> [!warning] Erro comum
> Salvar com o nome original: `writeFile("uploads/" + req.file.originalname, ...)`. Além do `../` que sai da pasta (*path traversal*), dois usuários que mandam "foto.jpg" sobrescrevem um ao outro. Gere o nome; se precisar do original, guarde no banco como texto.

## Onde guardar: disco, não banco

O banco guarda só o **caminho** (ou a URL) do arquivo; os bytes ficam fora dele. Guardar imagens dentro do banco o deixa enorme, lento pra fazer backup e caro.

No desenvolvimento, uma pasta local (`uploads/`, no `.gitignore`) servida pelo Express basta. Em produção, o disco do servidor é um problema: some num novo deploy e não é compartilhado entre duas instâncias da API. Aí entra o **object storage** (S3, Cloudflare R2), um serviço feito pra guardar arquivos ([[Object Storage]]). A troca é só no lugar do `writeFile`, e é melhor isolar isso numa função `salvarArquivo`.

## Resumo

- Upload é o envelope com divisórias (`multipart/form-data`): o multer abre, o `express.json()` não.
- No front, `FormData` sem definir o `Content-Type` à mão.
- Limite de tamanho no multer, tipo conferido pelo conteúdo (magic bytes) contra uma lista permitida.
- Nome do arquivo gerado por você (UUID); o nome original nunca vira caminho no disco.
- O banco guarda o caminho; os bytes ficam no disco (dev) ou no object storage (produção).

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (35 min).** Implemente o upload de avatar do Duos: `POST /jogadores/:id/avatar` (só o próprio jogador), até 2 MB, só PNG, JPEG ou WebP conferidos pelo conteúdo, salvos com UUID em `uploads/` e servidos em `/uploads`. Teste com uma imagem real, com um `.txt` renomeado pra `.png` e com uma imagem grande.

> [!todo] Pronto quando
> - uma imagem PNG de verdade é salva e abre em `http://localhost:3000/uploads/<uuid>.png`;
> - o `.txt` renomeado pra `.png` é recusado com 415;
> - um arquivo de 5 MB é recusado com 413 no formato padrão de erro;
> - a pasta `uploads/` está no `.gitignore`.

> [!tip]- Dica
> O multer lança um `MulterError` com `code: "LIMIT_FILE_SIZE"` quando o limite estoura. Trate no `tratarErros`: `if (erro instanceof multer.MulterError && erro.code === "LIMIT_FILE_SIZE")` → 413. Pra servir a pasta: `app.use("/uploads", express.static("uploads"))`. Teste com `curl -F "avatar=@foto.png" -H "Authorization: Bearer 1" ...`.

> [!success]- Solução
> ```ts
> // compartilhado/middlewares/tratar-erros.ts (acrescente antes do 500)
> if (erro instanceof multer.MulterError) {
>   const status = erro.code === "LIMIT_FILE_SIZE" ? 413 : 400;
>   res.status(status).json({ erro: { codigo: erro.code, mensagem: status === 413 ? "Arquivo maior que 2 MB" : erro.message } });
>   return;
> }
>
> // compartilhado/arquivos.ts: o único lugar que sabe onde os arquivos moram
> export async function salvarArquivo(buffer: Buffer, ext: string) {
>   const nome = `${crypto.randomUUID()}.${ext}`;
>   await mkdir("uploads", { recursive: true });
>   await writeFile(path.join("uploads", nome), buffer);
>   return `/uploads/${nome}`;
> }
>
> // app.ts
> app.use("/uploads", express.static("uploads", { maxAge: "7d" }));
> ```
> Com o `salvarArquivo` isolado, trocar pra object storage em produção muda um arquivo. O erro mais comum é conferir só o `req.file.mimetype`, que vem do cliente: o `.txt` renomeado passa.

## Me teste

> [!question]- Por que o `express.json()` não lê um upload de arquivo?
> Porque o upload vem em `multipart/form-data`, um formato com várias partes (texto e bytes), e não em JSON; é preciso um leitor de multipart como o multer.

> [!question]- Por que conferir o tipo do arquivo pelo conteúdo e não pela extensão?
> Porque o nome e o tipo declarado vêm do cliente e podem ser falsificados; os primeiros bytes (a assinatura do formato) dizem o que o arquivo realmente é.

> [!question]- Por que nunca usar o nome original do arquivo pra salvar no disco?
> Porque ele pode conter `../` e sair da pasta (path traversal), e dois arquivos com o mesmo nome se sobrescrevem. Um nome gerado (UUID) evita os dois problemas.

> [!question]- Em que middleware, da nota [[Middlewares]], o `upload.single("avatar")` se encaixa, e por que ele vem depois do `exigirLogin`?
> É um middleware de rota que lê o arquivo e coloca em `req.file`. Vem depois do login pra não gastar memória e banda recebendo arquivo de quem nem tem permissão.

> [!question]+ Onde guardar as imagens de avatar de uma API em produção com duas instâncias?
> - a) Numa coluna do banco, em binário
> - b) Na pasta `uploads/` do servidor
> - c) Num object storage (S3, R2), guardando a URL no banco
> - d) No localStorage do navegador
>
> > [!check]- Resposta
> > **c)** O object storage é compartilhado entre as instâncias e não some no deploy. A pasta local (b) existe só em uma instância e é apagada num novo deploy; o banco (a) fica enorme e lento.

## Conexões

**Antes:** [[Paginação e Filtros]], [[Middlewares]] · **Depois:** [[Testes de Integração]] · **Relacionados:** [[Object Storage]], [[OWASP Top 10]], [[Ler e Escrever Arquivos]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
