---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[TCP e UDP]]"
  - "[[Criptografia]]"
proximo: "[[Versões do HTTP]]"
relacionados:
  - "[[Cabeçalhos de Segurança]]"
  - "[[Nginx e Proxy Reverso]]"
  - "[[Domínio e DNS na Prática]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# HTTPS e TLS

> [!abstract] Por que isso importa
> O cadeado do navegador garante três coisas: ninguém no caminho lê o que você manda (a senha no Wi-Fi do café), ninguém altera (um provedor injetando anúncio) e o site é mesmo quem diz ser. Quem garante isso é o TLS. Como dev, você vai configurar certificados, entender erros como `CERT_HAS_EXPIRED` e `self signed certificate`, e precisa saber por que "desligar a verificação" não é solução.

**Ao final, você consegue:**
- explicar as três garantias do TLS (sigilo, integridade, autenticidade);
- descrever o aperto de mão do TLS e o papel do certificado e das autoridades certificadoras;
- resolver os erros mais comuns de certificado sem desligar a segurança.

## O cofre e o cartório

O gancho: você quer combinar um segredo com uma loja, por carta, sabendo que o carteiro lê tudo. A loja te manda um **cadeado aberto** (a chave pública) junto com um **documento autenticado em cartório** dizendo "este cadeado é mesmo da Loja X" (o certificado). Você confere o carimbo do cartório (a autoridade certificadora), coloca a sua proposta de segredo numa caixa, tranca com o cadeado da loja e manda. Só a loja tem a chave que abre. Daí em diante, os dois usam o segredo combinado pra trancar tudo, rapidinho.

## As três garantias

| Garantia | Protege contra | Como |
|---|---|---|
| **Sigilo** | alguém lendo no caminho | criptografia simétrica com uma chave de sessão |
| **Integridade** | alguém alterando no caminho | cada mensagem tem um código de autenticação; alterou, não confere |
| **Autenticidade** | um impostor se passando pelo site | o certificado, assinado por uma autoridade confiável |

Sem a autenticidade, as outras duas não valem nada: você teria uma conversa secreta e íntegra... com o impostor.

## O aperto de mão (TLS 1.3)

Depois da conexão TCP ([[TCP e UDP]]):

```text
cliente ── "olá: versões e cifras que aceito + minha parte da troca de chaves" ──▶ servidor
cliente ◀── "olá: cifra escolhida + minha parte da troca + CERTIFICADO + assinatura" ── servidor
   o cliente confere o certificado e a assinatura;
   os dois calculam a MESMA chave de sessão sem nunca enviá-la
cliente ══ dados criptografados com a chave de sessão ══▶ servidor
```

São duas ideias de [[Criptografia]] trabalhando juntas:
- **assimétrica** (chave pública e privada), lenta, usada só no começo pra provar a identidade e combinar a chave;
- **simétrica** (uma chave só), rápida, usada pra todo o resto da conversa.

No TLS 1.3, isso custa uma ida e volta; somado ao TCP, são duas antes do primeiro byte de resposta.

## Certificados e a cadeia de confiança

O certificado diz: "a chave pública X pertence ao domínio `duos.app`, válido até tal data", assinado por uma **autoridade certificadora** (CA). Como o navegador confia nessa assinatura?

```text
certificado de duos.app       (assinado por ▼)
certificado intermediário R11 (assinado por ▼)
certificado raiz ISRG Root X1 ← já vem instalado no sistema e no navegador
```

O navegador confere a cadeia até uma raiz que ele já conhece, e confere se o nome do domínio bate e se está dentro da validade. O **Let's Encrypt** emite certificados gratuitos e automáticos, provando que você controla o domínio (por um arquivo no servidor ou um registro DNS); as plataformas de deploy e o Caddy fazem isso sozinhos, e a renovação acontece a cada poucos meses ([[Nginx e Proxy Reverso]]).

## Os erros de sempre

| Erro | Causa provável | Conserto |
|---|---|---|
| `CERT_HAS_EXPIRED` | a renovação automática falhou | conferir o renovador (certbot, a plataforma) |
| `ERR_CERT_COMMON_NAME_INVALID` | o certificado é de outro nome (`www` × sem `www`) | emitir pros dois nomes |
| `unable to verify the first certificate` | o servidor não envia o intermediário | configurar a cadeia completa (`fullchain.pem`) |
| `self signed certificate` | certificado de desenvolvimento, sem CA | em dev, use `mkcert`; em produção, um certificado de verdade |
| conteúdo misto | página HTTPS carregando script por HTTP | tudo por HTTPS; HSTS ([[Cabeçalhos de Segurança]]) |

> [!warning] Erro comum
> Resolver erro de certificado com `NODE_TLS_REJECT_UNAUTHORIZED=0` ou `rejectUnauthorized: false`. Isso desliga a **autenticidade**: a conexão continua criptografada, mas com qualquer um que se passe pelo servidor. Esquecido em produção, abre a porta pra um ataque de intermediário. Conserte a causa (a cadeia, o nome, a CA de desenvolvimento) em vez de desligar a verificação.

## Resumo

- TLS é o cofre e o cartório: o certificado prova quem é o dono do cadeado, e o segredo combinado tranca a conversa.
- Três garantias: sigilo, integridade e autenticidade; sem a última, as outras não valem.
- O aperto de mão usa criptografia assimétrica pra identidade e combinação; a conversa usa simétrica.
- Certificados são confiáveis por uma cadeia até uma raiz instalada; Let's Encrypt automatiza a emissão.
- Erros de certificado se consertam na causa; nunca desligue a verificação.

## Pratique

**Onde fazer:** no terminal da sua máquina, com `curl` e `openssl` (no WSL ou Git Bash); nada é alterado.

### Exercícios

1. Rode `curl -v https://github.com -o /dev/null` e encontre: a versão do TLS, o nome no certificado (`subject`), quem emitiu (`issuer`) e a validade.
2. Rode `openssl s_client -connect github.com:443 -servername github.com < /dev/null` e conte quantos certificados a cadeia tem.
3. Abra `https://expired.badssl.com` e `https://wrong.host.badssl.com` no navegador e com `curl`. Que erro cada um dá, e por quê?
4. Por que o TLS usa criptografia assimétrica só no começo, e não na conversa inteira?
5. Um colega colocou `NODE_TLS_REJECT_UNAUTHORIZED=0` no `.env` de produção "pra parar um erro". Que risco isso cria?

> [!success]- Gabarito
> 1. Na saída do `curl -v`: a linha `SSL connection using TLSv1.3`, e a seção `Server certificate` com `subject: CN=github.com`, o `issuer` (a autoridade) e as datas `start date` e `expire date`.
> 2. Normalmente dois ou três: o do site, um ou mais intermediários (a raiz já está instalada no sistema e às vezes não é enviada).
> 3. O primeiro dá certificado expirado (a data de validade passou); o segundo, nome inválido (o certificado é de outro domínio).
> 4. Porque a assimétrica é muito mais lenta; ela só é necessária pra provar a identidade e combinar a chave, e a simétrica, rápida, cuida do resto.
> 5. A API passa a aceitar qualquer certificado, inclusive de um impostor; alguém no meio do caminho (na rede, num DNS comprometido) pode ler e alterar o tráfego, incluindo senhas e tokens.

## Me teste

> [!question]- Quais as três garantias do TLS?
> Sigilo (ninguém lê), integridade (ninguém altera sem ser percebido) e autenticidade (o servidor é quem diz ser).

> [!question]- Pra que serve a autoridade certificadora?
> Pra assinar o certificado, atestando que a chave pública pertence ao domínio; o navegador confia nela porque a raiz já vem instalada.

> [!question]- Por que desligar a verificação de certificado é perigoso?
> Porque remove a autenticidade: a conexão fica criptografada, mas com quem quer que se passe pelo servidor.

> [!question]- Que tipos de [[Criptografia]] o TLS combina, e pra quê?
> Assimétrica, pra provar a identidade do servidor e combinar a chave; simétrica, pra criptografar a conversa com rapidez.

> [!question]+ O `curl` diz `unable to verify the first certificate`, mas o navegador abre o site. Qual a causa mais provável?
> - a) O certificado expirou
> - b) O servidor não está enviando o certificado intermediário da cadeia
> - c) O DNS está errado
> - d) A porta 443 está fechada
>
> > [!check]- Resposta
> > **b)** Navegadores às vezes completam a cadeia sozinhos; o `curl` não. O conserto é configurar o servidor com a cadeia completa (`fullchain.pem`).

## Conexões

**Antes:** [[TCP e UDP]], [[Criptografia]] · **Depois:** [[Versões do HTTP]] · **Relacionados:** [[Cabeçalhos de Segurança]], [[Nginx e Proxy Reverso]], [[Domínio e DNS na Prática]]
