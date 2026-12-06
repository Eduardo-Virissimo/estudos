---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Cabeçalhos de Segurança]]"
  - "[[Hash Table]]"
proximo: "[[Criptografia]]"
relacionados:
  - "[[Autenticação]]"
  - "[[Rate Limiting]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Hash de Senha (bcrypt e Argon2)

> [!abstract] Por que isso importa
> Toda base de dados um dia pode vazar. A questão é o que o atacante encontra lá. Se as senhas estão em texto puro, ele tem acesso imediato às contas, e às contas de outros sites onde as pessoas repetem a senha. Com o hash certo, ele tem um monte de texto inútil que levaria séculos pra quebrar. Guardar senha errado é um dos erros mais graves que um dev pode cometer, e um dos mais fáceis de evitar.

**Ao final, você consegue:**
- explicar o que é hash, por que é de mão única e por que senha nunca é criptografada;
- explicar o salt e por que algoritmos de senha precisam ser lentos;
- cadastrar e conferir senhas com Argon2 (ou bcrypt) na API.

## O moedor de carne

O gancho: um hash é um **moedor de carne**. Você põe a senha, sai uma "carne moída" de tamanho fixo. A mesma senha sempre sai igual, mas **não dá pra desmoer**: da carne moída, você não reconstrói o bife. Pra conferir um login, você não desmói nada: mói a senha digitada e compara as duas carnes moídas.

```text
"cachorro123"  →  hash  →  "$argon2id$v=19$m=19456,t=2,p=1$k3N...$Qf8..."
```

Por isso senha é **hash**, nunca criptografia: criptografia tem uma chave que **desfaz** ([[Criptografia]]), e se a chave vazar junto com o banco, todas as senhas voltam. Com hash, não existe chave.

## Por que não SHA-256 ou MD5

MD5, SHA-1 e SHA-256 são hashes de verdade, mas feitos pra serem **rápidos**: uma placa de vídeo calcula bilhões de SHA-256 por segundo. O atacante que roubou o banco testa todas as senhas comuns e variações (`123456`, `senha2024`, `cachorro123`...) contra cada hash em minutos. E há tabelas prontas com o hash de milhões de senhas comuns: basta procurar.

Duas defesas resolvem:

**1. Salt.** Um valor aleatório diferente pra cada usuário, misturado à senha antes de moer. Duas pessoas com a mesma senha têm hashes diferentes, e as tabelas prontas deixam de servir: o atacante precisa atacar cada senha separadamente.

**2. Lentidão de propósito.** Algoritmos feitos pra senha (Argon2, bcrypt, scrypt) são **lentos e configuráveis**: levam uns 100 ms e, no caso do Argon2, exigem bastante memória. Pro seu login, 100 ms é nada. Pro atacante testando bilhões de tentativas, vira impraticável.

| Algoritmo | Pra senha? |
|---|---|
| texto puro, Base64 | nunca (Base64 nem é hash, é só outro jeito de escrever) |
| MD5, SHA-1, SHA-256 | não: rápidos demais |
| **Argon2id** | sim: o recomendado hoje |
| **bcrypt** | sim: antigo, confiável, muito usado (limite de 72 bytes na senha) |

## Na prática, com Argon2

As bibliotecas cuidam de salt e configuração: o resultado já traz tudo dentro (o algoritmo, os parâmetros, o salt e o hash).

```ts
import { hash, verify } from "@node-rs/argon2";

// Cadastro: guarda só o hash
const senhaHash = await hash(senha);              // salt aleatório e parâmetros seguros por padrão
await repo.criarUsuario({ email, senhaHash });

// Login: confere a senha digitada contra o hash guardado
const usuario = await repo.buscarPorEmail(email);
const ok = usuario ? await verify(usuario.senhaHash, senha) : false;
if (!ok) throw new ErroApp(401, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos");
```

Com bcrypt, é igual: `await bcrypt.hash(senha, 12)` e `await bcrypt.compare(senha, senhaHash)`.

> [!warning] Erro comum
> Mensagens diferentes pra "e-mail não existe" e "senha errada". O atacante usa a diferença pra descobrir quais e-mails têm conta. Responda sempre "E-mail ou senha inválidos", e de preferência gaste o mesmo tempo nos dois casos (rodando um `verify` contra um hash qualquer quando o usuário não existe), pra o tempo de resposta também não denunciar.

> [!warning] Erro comum
> Escrever o próprio esquema ("SHA-256 duas vezes com o e-mail como salt"). Criptografia caseira sempre tem um buraco que você não vê. Use Argon2id ou bcrypt de uma biblioteca conhecida, com os padrões dela.

## O resto do cuidado com senhas

- **Limite de tentativas** no login ([[Rate Limiting]]): sem ele, o atacante testa senhas direto na sua API.
- **Senha mínima de 8 caracteres** e checagem contra listas de senhas vazadas, em vez de regras como "uma maiúscula e um símbolo", que geram `Senha@123`.
- **Nunca** registre a senha em log, nem por acidente (cuidado com `logger.info(req.body)` na rota de login).
- O hash nunca sai da API: nada de `SELECT *` devolvendo `senha_hash` no JSON.

## Resumo

- Hash é o moedor de carne: mão única; o login mói a senha digitada e compara.
- Senha é hash, nunca criptografia (que tem chave e volta).
- MD5 e SHA-256 são rápidos demais; senha precisa de salt e de um algoritmo lento: Argon2id ou bcrypt.
- A biblioteca guarda salt e parâmetros dentro do próprio hash: `hash()` no cadastro, `verify()` no login.
- Mesma mensagem pra e-mail inexistente e senha errada; limite de tentativas; senha nunca em log.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (30 min).** Adicione cadastro e login com senha ao Duos: `POST /auth/cadastro` (e-mail, senha de no mínimo 8 caracteres, nick) guarda o hash com Argon2; `POST /auth/login` confere e responde a mesma mensagem pra e-mail inexistente e senha errada. Escreva testes de integração cobrindo cadastro, login certo, senha errada e e-mail inexistente.

> [!todo] Pronto quando
> - a coluna no banco guarda algo que começa com `$argon2id$`, nunca a senha;
> - dois usuários com a mesma senha têm hashes diferentes;
> - "senha errada" e "e-mail inexistente" devolvem exatamente a mesma resposta;
> - nenhuma resposta da API e nenhum log contém a senha ou o hash.

> [!tip]- Dica
> Por enquanto, o login só responde `{ id, nick }` com 200. Quem vai transformar isso numa sessão ou num token são as notas de [[Autenticação]]. Pra igualar o tempo quando o e-mail não existe, gere um hash falso uma vez na inicialização e rode o `verify` contra ele.

> [!success]- Solução
> ```ts
> const HASH_FALSO = await hash("senha-que-ninguem-usa");
>
> export async function cadastrar(dados: { email: string; senha: string; nick: string }) {
>   if (await repo.buscarPorEmail(dados.email)) throw new ErroConflito("EMAIL_EM_USO", "E-mail já cadastrado");
>   const senhaHash = await hash(dados.senha);
>   const usuario = await repo.criar({ email: dados.email, nick: dados.nick, senhaHash });
>   return { id: usuario.id, nick: usuario.nick };
> }
>
> export async function entrar(email: string, senha: string) {
>   const usuario = await repo.buscarPorEmail(email);
>   const ok = await verify(usuario?.senhaHash ?? HASH_FALSO, senha);
>   if (!usuario || !ok) throw new ErroApp(401, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos");
>   return { id: usuario.id, nick: usuario.nick };
> }
> ```
> O `verify` roda sempre, existindo o usuário ou não, então o tempo de resposta não revela quais e-mails têm conta. O erro mais comum é o repository devolver o `senhaHash` e o controller mandar o objeto inteiro na resposta.

## Me teste

> [!question]- Por que senha se guarda com hash e não com criptografia?
> Porque a criptografia tem uma chave que permite voltar ao original; se a chave vazar, todas as senhas voltam. O hash é de mão única: não existe chave pra desfazer.

> [!question]- O que é o salt e o que ele impede?
> Um valor aleatório diferente por usuário, misturado à senha antes do hash; impede o uso de tabelas prontas e faz senhas iguais gerarem hashes diferentes.

> [!question]- Por que SHA-256 não serve pra senha, se é um hash seguro?
> Porque é rápido demais: um atacante com o banco testa bilhões de senhas por segundo. Algoritmos de senha são lentos de propósito.

> [!question]- O que o hash de senha tem em comum e de diferente com a função de hash de uma [[Hash Table]]?
> Os dois transformam uma entrada num valor fixo e sempre igual pra mesma entrada. A diferença é o objetivo: na tabela hash, a função é rápida e serve pra achar a posição; na senha, ela é lenta de propósito e precisa ser impossível de reverter.

> [!question]+ Qual destas formas de guardar senha é a correta hoje?
> - a) `md5(senha)`
> - b) `sha256(senha + "segredo-fixo")`
> - c) `argon2id(senha)`, com salt aleatório gerado pela biblioteca
> - d) `encrypt(senha, CHAVE)` com AES
>
> > [!check]- Resposta
> > **c)** Argon2id é lento, usa memória e tem salt por usuário. O MD5 (a) e o SHA-256 (b) são rápidos, e um "salt" fixo igual pra todos não impede ataque em massa; a criptografia (d) pode ser desfeita com a chave.

## Conexões

**Antes:** [[Cabeçalhos de Segurança]], [[Hash Table]] · **Depois:** [[Criptografia]] · **Relacionados:** [[Autenticação]], [[Rate Limiting]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
