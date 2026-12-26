---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Rollback e Estratégias de Deploy]]"
  - "[[Deploy]]"
proximo: "[[Nginx e Proxy Reverso]]"
relacionados:
  - "[[DNS]]"
  - "[[HTTPS e TLS]]"
  - "[[Cookies e Sessions]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Domínio e DNS na Prática

> [!abstract] Por que isso importa
> `duos-api-x7k2.onrender.com` funciona, mas `duos.dev` é profissional, fácil de lembrar e, de quebra, resolve o problema dos cookies entre front e API em domínios diferentes. Comprar um domínio e apontá-lo pras suas plataformas leva meia hora quando você sabe o que é cada registro, e uma tarde de frustração quando não sabe. Aqui é a parte prática; como o DNS funciona por dentro fica pra nota de [[DNS]].

**Ao final, você consegue:**
- comprar um domínio e entender o papel do registrador e do DNS;
- criar os registros A, CNAME e TXT pra apontar front e API;
- entender a propagação e conferir os registros com `dig` ou `nslookup`.

## A agenda de contatos da internet

O gancho: o DNS é a **agenda de contatos da internet**. Você salva "Mãe" e o celular sabe o número. As pessoas digitam `duos.dev` e o DNS diz qual é o endereço (IP) do servidor. Comprar o domínio é **reservar o nome**; configurar o DNS é **escrever o número na agenda**.

- **Registrador**: onde você compra e renova o domínio (Registro.br pra `.com.br`, Cloudflare, Porkbun, Namecheap).
- **DNS**: onde ficam os registros. Normalmente o próprio registrador, ou a Cloudflare.

## Os registros que você vai usar

| Registro | Aponta | Exemplo |
|---|---|---|
| **A** | um nome pra um IPv4 | `duos.dev → 203.0.113.10` (uma VPS) |
| **AAAA** | um nome pra um IPv6 | o mesmo, em IPv6 |
| **CNAME** | um nome pra **outro nome** | `api.duos.dev → duos-api.onrender.com` |
| **TXT** | um texto | provar que o domínio é seu, configurações de e-mail |
| **MX** | quem recebe o e-mail do domínio | `duos.dev → servidor de e-mail` |

Pro Duos, com front na Vercel e API no Render:

```text
Tipo    Nome    Valor                           
A       @       76.76.21.21              ← o IP que a Vercel indica (o @ é o domínio raiz, duos.dev)
CNAME   www     cname.vercel-dns.com
CNAME   api     duos-api.onrender.com
```

O **CNAME** é o mais comum com plataformas: em vez de um IP que pode mudar, você aponta pro nome que elas controlam, e quando o IP delas muda, nada quebra pra você.

> [!warning] Erro comum
> Tentar criar um CNAME no domínio raiz (`@`). Pela regra do DNS, o domínio raiz não pode ter CNAME (porque ele tem outros registros obrigatórios junto). Pra raiz, use o **A** que a plataforma indicar, ou o recurso de "CNAME flattening"/"ALIAS" que alguns provedores de DNS oferecem.

## TTL e propagação

Cada registro tem um **TTL**: quanto tempo os outros servidores podem guardar a resposta em cache. Com TTL de 1 hora, uma mudança pode levar até 1 hora pra chegar a todos. Isso é a "propagação".

Dica de quem já passou por isso: **antes** de uma mudança planejada, baixe o TTL pra 5 minutos; depois que tudo estabilizar, volte pra um valor maior.

Pra conferir sem depender do cache do seu navegador:

```bash
dig api.duos.dev +short              # Linux/Mac, ou no WSL
nslookup api.duos.dev 1.1.1.1        # Windows, perguntando direto pra um DNS público
```

## HTTPS de brinde

Com o domínio apontado, as plataformas (Vercel, Render, Netlify) emitem o certificado HTTPS sozinhas, pelo Let's Encrypt, e renovam automaticamente. Às vezes pedem um registro TXT pra provar que o domínio é seu. Numa VPS, quem faz isso é o Nginx com o Certbot ou o Caddy ([[Nginx e Proxy Reverso]]).

## O bônus: cookies no mesmo site

Com front em `duos.dev` e API em `api.duos.dev`, os dois são o **mesmo site** (mesmo domínio registrável). O cookie de sessão com `SameSite=Lax` volta a funcionar entre eles, e o CORS fica simples, sem os problemas de cookies de terceiros que aparecem com `*.vercel.app` e `*.onrender.com` ([[Cookies e Sessions]]).

## Resumo

- O DNS é a agenda da internet: nome → endereço. Registrador vende o nome; o DNS guarda os registros.
- A aponta pra IP; CNAME aponta pra outro nome (o preferido com plataformas); TXT prova posse.
- A raiz (`@`) não aceita CNAME: use o A indicado ou ALIAS.
- TTL define o cache; baixe antes de mudanças; confira com `dig` ou `nslookup`.
- Plataformas dão HTTPS automático; front e API no mesmo domínio resolvem cookies e CORS.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código. Se quiser fazer de verdade, um domínio barato (alguns dólares por ano) com o Duos já no ar é o caminho.

### Exercícios

1. Que registro criar? (a) `blog.duos.dev` pra um site no Netlify; (b) `duos.dev` pra uma VPS com IP `203.0.113.10`; (c) provar ao Google que o domínio é seu; (d) receber e-mails em `contato@duos.dev`.
2. Você trocou o CNAME de `api.duos.dev` há 10 minutos, mas seu navegador ainda vai pro servidor antigo. O TTL era 3600. O que está acontecendo, e como conferir o valor novo?
3. Por que preferir CNAME a A quando se aponta pra uma plataforma?
4. Por que front em `duos.vercel.app` e API em `duos-api.onrender.com` dá problema com cookie de sessão, e o domínio próprio resolve?
5. Por que baixar o TTL antes de uma migração de servidor?

> [!success]- Gabarito
> 1. (a) CNAME `blog` → endereço do Netlify; (b) A `@` → `203.0.113.10`; (c) TXT com o valor que o Google indicar; (d) MX apontando pro provedor de e-mail.
> 2. Caches (do sistema, do navegador, do provedor) ainda guardam a resposta antiga por até uma hora. Conferir com `nslookup api.duos.dev 1.1.1.1` ou `dig`, perguntando direto a um DNS público.
> 3. Porque a plataforma pode mudar os IPs dela; com CNAME, você aponta pro nome que ela controla e nada quebra.
> 4. São sites diferentes, então o cookie da API é de terceiros pro front, e `SameSite=Lax` (e os bloqueios dos navegadores) o barram. Com `duos.dev` e `api.duos.dev`, os dois são o mesmo site.
> 5. Pra que, no momento da troca, os caches expirem rápido e todos passem a ver o endereço novo em minutos, não em horas.

## Me teste

> [!question]- Qual a diferença entre um registro A e um CNAME?
> O A aponta um nome direto pra um endereço IP; o CNAME aponta um nome pra outro nome, que por sua vez é resolvido.

> [!question]- O que é o TTL de um registro DNS?
> O tempo que outros servidores e computadores podem guardar a resposta em cache antes de perguntar de novo.

> [!question]- Por que o domínio raiz não pode ter CNAME?
> Porque o CNAME não pode coexistir com outros registros no mesmo nome, e a raiz precisa ter outros registros obrigatórios; por isso se usa A ou o recurso ALIAS do provedor.

> [!question]- Por que, depois de pôr front e API sob o mesmo domínio, o `SameSite=Lax` visto em [[Cookies e Sessions]] volta a funcionar?
> Porque `duos.dev` e `api.duos.dev` compartilham o domínio registrável e contam como o mesmo site; o cookie deixa de ser de terceiros.

> [!question]+ Você quer apontar `api.duos.dev` pra sua API hospedada em `duos-api.onrender.com`. Qual registro usar?
> - a) A, com o IP que aparece hoje pra `duos-api.onrender.com`
> - b) CNAME `api` → `duos-api.onrender.com`
> - c) TXT com a URL da API
> - d) MX apontando pro Render
>
> > [!check]- Resposta
> > **b)** O CNAME segue o nome que a plataforma controla. Fixar o IP atual (a) quebra quando a plataforma o trocar; TXT (c) e MX (d) não servem pra isso.

## Conexões

**Antes:** [[Rollback e Estratégias de Deploy]], [[Deploy]] · **Depois:** [[Nginx e Proxy Reverso]] · **Relacionados:** [[DNS]], [[HTTPS e TLS]], [[Cookies e Sessions]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
