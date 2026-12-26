---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Hash de Senha (bcrypt e Argon2)]]"
  - "[[Binário e Hexadecimal]]"
proximo: "[[Gestão de Secrets]]"
relacionados:
  - "[[HTTPS e TLS]]"
  - "[[JWT e Refresh Token]]"
  - "[[SSH]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Criptografia

> [!abstract] Por que isso importa
> Você usa criptografia o tempo todo sem ver: o cadeado do HTTPS, a chave SSH do GitHub, a assinatura do JWT. Não precisa implementar nada disso (e nunca deveria), mas precisa saber o que cada peça faz pra não confundir as três operações que mais aparecem: **codificar**, **fazer hash** e **criptografar**. Confundir é o que leva a "protegi a senha com Base64".

**Ao final, você consegue:**
- distinguir codificar, fazer hash e criptografar, e quando usar cada um;
- explicar criptografia simétrica e assimétrica e onde cada uma aparece;
- explicar o que é uma assinatura digital.

## Três operações que parecem iguais

O gancho: pense em três jeitos de mandar uma mensagem.

- **Codificar** é **traduzir pra outro alfabeto**, como escrever em código Morse. Qualquer um com a tabela lê. Não esconde nada; serve pra transportar.
- **Fazer hash** é a **impressão digital**: identifica o conteúdo, mas não dá pra reconstruí-lo a partir dela ([[Hash de Senha (bcrypt e Argon2)]]).
- **Criptografar** é **trancar num cofre**: só quem tem a chave abre e lê o original.

| Operação | Volta ao original? | Precisa de chave? | Pra quê | Exemplo |
|---|---|---|---|---|
| codificar | sim, qualquer um | não | transportar dados (texto em URL, binário em JSON) | Base64, URL encoding |
| hash | não | não | conferir integridade, guardar senhas | SHA-256, Argon2 |
| criptografar | sim, com a chave | sim | esconder o conteúdo | AES, RSA |

```ts
btoa("senha123");   // "c2VuaGExMjM="  → isso NÃO protege nada: atob() desfaz na hora
```

> [!warning] Erro comum
> Achar que Base64 protege. Um token, uma senha ou um dado "em Base64" está apenas escrito de outro jeito; qualquer um decodifica em um segundo. É o caso do payload do JWT: está em Base64, e qualquer pessoa lê o que tem dentro ([[JWT e Refresh Token]]).

## Simétrica: uma chave só

Na criptografia **simétrica**, a **mesma chave** tranca e destranca, como a chave de casa. É rápida e serve pra grandes volumes de dados. O padrão é o **AES**.

```ts
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const chave = randomBytes(32);           // 256 bits, guardada como segredo
const iv = randomBytes(12);              // aleatório a cada mensagem, pode ir junto
const cifra = createCipheriv("aes-256-gcm", chave, iv);
const cifrado = Buffer.concat([cifra.update("CPF 123.456.789-00", "utf8"), cifra.final()]);
const tag = cifra.getAuthTag();          // confere que ninguém alterou o texto cifrado
```

O problema da simétrica: como entregar a chave pra outra pessoa sem que ninguém a intercepte no caminho?

## Assimétrica: o cadeado aberto

Na **assimétrica**, cada um tem um **par de chaves**: uma **pública**, que pode ser distribuída pra todo mundo, e uma **privada**, que nunca sai de você. O que a pública tranca, só a privada abre.

A imagem: você distribui **cadeados abertos** (a chave pública). Qualquer um pode fechar uma caixa com o seu cadeado, mas só você tem a chave que abre. Resolve o problema de entregar a chave: a pública pode ir por qualquer canal. É mais lenta, então na prática é usada pra **combinar uma chave simétrica** de forma segura, e o resto da conversa vai na simétrica. É exatamente o que o HTTPS faz ([[HTTPS e TLS]]).

Você já usa isso: a chave SSH que você cadastrou no GitHub é a sua **chave pública**; a privada fica no seu computador ([[SSH]]).

## Assinatura digital

O par de chaves também funciona ao contrário: o que a chave **privada** "assina", qualquer um confere com a **pública**. Isso prova duas coisas: **quem** assinou (só ele tem a privada) e que o conteúdo **não foi alterado** (a assinatura não bateria).

É assim que os commits "Verified" do GitHub, as atualizações de sistema e alguns JWTs funcionam: o conteúdo não está escondido (qualquer um lê), mas ninguém consegue falsificá-lo.

> [!warning] Erro comum
> Implementar o seu próprio algoritmo ou montar as peças na mão sem saber (reusar o `iv`, escolher um modo inseguro, comparar assinaturas com `===`). Use bibliotecas e padrões prontos, com os parâmetros recomendados; a criptografia quebra nos detalhes.

## Resumo

- Codificar é traduzir de alfabeto (Base64): qualquer um desfaz, não protege nada.
- Hash é a impressão digital: não volta; serve pra integridade e senhas.
- Criptografar é trancar no cofre: com a chave, volta ao original.
- Simétrica (AES): uma chave, rápida, com o problema de entregar a chave. Assimétrica (RSA, curvas elípticas): par pública/privada, resolve a entrega.
- Assinatura digital: a privada assina, a pública confere; prova autoria e que nada foi alterado.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Codificar, hash ou criptografar? (a) guardar a senha de um usuário; (b) guardar o CPF pra mostrar depois ao próprio usuário; (c) mandar uma imagem dentro de um JSON; (d) conferir que um arquivo baixado não foi corrompido.
2. Um colega diz que o token da API é seguro porque "está em Base64". O que você responde?
3. Por que a criptografia assimétrica resolve o problema de entregar a chave?
4. No GitHub, você cadastrou a chave pública. O que aconteceria se você tivesse cadastrado a privada por engano?
5. Um JWT assinado tem o payload `{"papel":"jogador"}`. Um usuário troca pra `{"papel":"admin"}`. Por que o servidor percebe?

> [!success]- Gabarito
> 1. (a) hash (Argon2); (b) criptografar (precisa voltar ao original); (c) codificar (Base64); (d) hash (comparar com o hash publicado).
> 2. Que Base64 é só outra forma de escrever; qualquer um decodifica na hora. Não esconde nem protege nada.
> 3. Porque a chave pública pode ser distribuída abertamente: ela só tranca, e quem abre é a privada, que nunca sai do dono.
> 4. A chave privada teria vazado: quem a tivesse poderia se passar por você. Seria preciso gerar um par novo e remover o antigo.
> 5. Porque a assinatura foi calculada sobre o conteúdo original; com o payload alterado, a assinatura não confere mais, e o usuário não consegue gerar uma nova sem a chave secreta do servidor.

## Me teste

> [!question]- Qual a diferença entre codificar, fazer hash e criptografar?
> Codificar muda o formato e qualquer um desfaz; o hash é de mão única e não volta; criptografar esconde o conteúdo, e só quem tem a chave volta ao original.

> [!question]- Qual a diferença entre criptografia simétrica e assimétrica?
> Na simétrica, a mesma chave tranca e destranca; na assimétrica, há um par: a pública tranca (ou confere assinaturas) e só a privada destranca (ou assina).

> [!question]- O que uma assinatura digital garante?
> Quem assinou (o dono da chave privada) e que o conteúdo não foi alterado depois da assinatura.

> [!question]- Por que o hash, visto em [[Hash de Senha (bcrypt e Argon2)]], é a escolha pra senhas e não a criptografia?
> Porque a senha nunca precisa voltar ao original: basta comparar hashes. Com criptografia, a chave permitiria recuperar todas as senhas se vazasse.

> [!question]+ O que acontece com um texto passado por Base64?
> - a) Fica protegido, só o servidor lê
> - b) Fica escrito em outro alfabeto, e qualquer um decodifica
> - c) Vira um hash irreversível
> - d) Fica criptografado com uma chave padrão
>
> > [!check]- Resposta
> > **b)** Base64 é uma codificação: transforma bytes em texto pra transportar, e qualquer um desfaz com `atob`. Não esconde nada.

## Conexões

**Antes:** [[Hash de Senha (bcrypt e Argon2)]], [[Binário e Hexadecimal]] · **Depois:** [[Gestão de Secrets]] · **Relacionados:** [[HTTPS e TLS]], [[JWT e Refresh Token]], [[SSH]]
