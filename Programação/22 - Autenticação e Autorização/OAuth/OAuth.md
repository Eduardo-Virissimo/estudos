---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[JWT e Refresh Token]]"
  - "[[Cookies e Sessions]]"
proximo: "[[Recuperação de Senha]]"
relacionados:
  - "[[Autenticação]]"
  - "[[Gestão de Secrets]]"
  - "[[CSRF]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# OAuth

> [!abstract] Por que isso importa
> "Entrar com Google", "Entrar com Discord", "Conectar com o GitHub": quase toda aplicação oferece. Pro Duos, entrar com Discord é praticamente obrigatório, porque é onde os jogadores já estão. Por baixo, isso é OAuth 2.0 com OpenID Connect, e o fluxo tem passos que, se pulados, abrem buracos de segurança. Você não vai implementar o protocolo do zero, mas precisa entender o fluxo pra integrar direito e depurar quando der errado.

**Ao final, você consegue:**
- explicar o fluxo de autorização do OAuth 2.0 passo a passo;
- distinguir OAuth (autorização de acesso) de OpenID Connect (login);
- integrar um "Entrar com..." no back-end com `state`, PKCE e troca do código no servidor.

## A chave de manobrista

O gancho: alguns carros vêm com uma **chave de manobrista**: ela liga o carro e anda alguns quilômetros, mas não abre o porta-malas nem o porta-luvas. Você **não entrega a sua chave principal** ao manobrista; entrega uma limitada. O OAuth é isso: em vez de dar a sua senha do Discord ao Duos, o Discord entrega ao Duos uma **chave limitada** (um token de acesso) que só faz o que você autorizou, como "ver meu nome de usuário e e-mail".

Os personagens:
- **Usuário**: você, dono da conta no Discord.
- **Cliente**: o Duos, que quer acesso.
- **Provedor**: o Discord, que autentica você e emite os tokens.
- **Escopos**: o que está sendo pedido (`identify`, `email`).

## O fluxo, passo a passo

O fluxo mais usado é o *Authorization Code* com PKCE:

```text
1. Você clica "Entrar com Discord" no Duos.
2. O Duos te redireciona pro Discord:
   https://discord.com/oauth2/authorize?client_id=...&redirect_uri=https://api.duos.dev/auth/discord/callback
        &response_type=code&scope=identify%20email&state=x7Kp...&code_challenge=...
3. Você faz login NO DISCORD (o Duos nunca vê a sua senha) e aceita os escopos.
4. O Discord te redireciona de volta:  /auth/discord/callback?code=abc123&state=x7Kp...
5. O back-end do Duos troca o code por tokens, servidor a servidor, mandando o client_secret.
6. Com o token, o Duos busca quem você é, e cria a SUA sessão (Cookies e Sessions).
```

O `code` do passo 4 passa pelo navegador, onde pode vazar, mas sozinho não serve pra nada: só vira token com o `client_secret` (que fica no servidor, [[Gestão de Secrets]]) e com o PKCE.

Três proteções que você **não pode pular**:
- **`state`**: um valor aleatório que o Duos guarda (num cookie) antes do passo 2 e confere no passo 4. Sem ele, um atacante faz você completar o login **com a conta dele** (uma forma de [[CSRF]]).
- **PKCE**: o Duos gera um segredo aleatório (`code_verifier`), manda só o hash dele no passo 2 e o original no passo 5. Quem interceptar o `code` não tem o segredo.
- **`redirect_uri` exata**, cadastrada no painel do provedor. Senão, o atacante manda o `code` pro site dele.

## OAuth não é login: OpenID Connect

O OAuth 2.0 foi feito pra **autorizar acesso** ("o Duos pode ler meus servidores do Discord"), não pra dizer **quem** você é. O **OpenID Connect** (OIDC) é uma camada por cima que padroniza o login: com o escopo `openid`, o provedor devolve também um **ID token**, um [[JWT e Refresh Token|JWT]] assinado com a identidade (`sub`, `email`, `name`).

Na prática: Google e Microsoft falam OIDC completo; outros (como Discord e GitHub) são OAuth com uma rota "quem sou eu" (`/users/@me`, `/user`). Pra você, o resultado é o mesmo: um id estável do usuário no provedor.

## O que o back-end faz com isso

```ts
// passo 6, depois de trocar o code pelo token de acesso
const perfil = await fetch("https://discord.com/api/users/@me", {
  headers: { Authorization: `Bearer ${tokens.access_token}` },
}).then((r) => r.json());

// liga a conta pelo id do provedor, nunca pelo nome
let usuario = await repo.buscarPorProvedor("discord", perfil.id);
if (!usuario) usuario = await repo.criar({ nick: perfil.username, provedor: "discord", provedorId: perfil.id });

const sid = await criarSessao(usuario.id);   // daqui em diante, é a sessão do Duos
```

Repare: o token do Discord **não** vira a sessão do Duos. Ele serve só pra descobrir quem é a pessoa; depois disso, o Duos cria a própria sessão.

> [!warning] Erro comum
> Ligar contas pelo **e-mail** devolvido pelo provedor sem conferir que ele foi verificado. Se um provedor deixa cadastrar um e-mail sem confirmar, um atacante cria uma conta lá com o e-mail da vítima e, pelo "Entrar com...", cai direto na conta da vítima no seu sistema. Identifique pelo par (provedor, id do usuário no provedor) e, se for juntar contas por e-mail, exija e-mail verificado.

Na prática, use uma biblioteca que cuida dos detalhes (`arctic`, `openid-client`, ou a do seu framework, como o Auth.js no [[Next.js]]). Entender o fluxo é o que te deixa configurar e depurar.

## Resumo

- OAuth é a chave de manobrista: acesso limitado, sem entregar a senha.
- Fluxo: redireciona pro provedor → usuário aceita → volta com `code` → servidor troca por token com o secret.
- `state`, PKCE e `redirect_uri` exata não são opcionais.
- OAuth autoriza acesso; OpenID Connect padroniza o login com um ID token (JWT).
- O token do provedor só identifica a pessoa; o seu sistema cria a própria sessão. Ligue pela dupla provedor + id.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código. A integração com o Discord entra no Duos como parte do projeto, depois de [[Autorização e RBAC]].

### Exercícios

1. Ordene: (a) troca do code por token; (b) redirecionamento pro provedor com `state`; (c) usuário aceita os escopos; (d) criação da sessão do seu sistema; (e) volta pro callback com `code`.
2. Por que o `code` pode passar pelo navegador sem grande risco, mas o `client_secret` nunca?
3. O que um atacante consegue se a aplicação não confere o `state` no callback?
4. Qual a diferença entre OAuth 2.0 e OpenID Connect?
5. Por que ligar a conta pelo nome de usuário do Discord (`username`) é uma má ideia?

> [!success]- Gabarito
> 1. b, c, e, a, d.
> 2. Porque o `code` sozinho não vira token: a troca exige o `client_secret` e o `code_verifier` do PKCE, que ficam no servidor. O `client_secret` no navegador deixaria qualquer um trocar códigos em nome da sua aplicação.
> 3. Fazer a vítima completar um login com a conta do atacante (mandando a ela um link de callback com um `code` dele); a vítima passa a usar a conta do atacante, que vê o que ela fizer.
> 4. OAuth 2.0 autoriza uma aplicação a acessar recursos em nome do usuário; OpenID Connect é uma camada por cima que padroniza a autenticação, entregando um ID token com a identidade.
> 5. Porque nomes de usuário podem mudar, e outra pessoa pode passar a usar um nome antigo; o id numérico do provedor é estável e único.

## Me teste

> [!question]- Qual problema o OAuth resolve?
> Permitir que uma aplicação acesse recursos ou confirme a identidade de um usuário em outro serviço sem receber a senha dele, com um acesso limitado aos escopos autorizados.

> [!question]- Pra que serve o parâmetro `state`?
> Pra ligar o callback à requisição que a própria aplicação iniciou, impedindo que um atacante injete um `code` dele no fluxo da vítima.

> [!question]- Por que a troca do `code` pelo token acontece no back-end?
> Porque exige o `client_secret`, que não pode ficar no navegador, e porque assim o token de acesso não passa pela barra de endereço.

> [!question]- Por que, depois do "Entrar com Discord", o Duos cria a própria sessão, como em [[Cookies e Sessions]], em vez de usar o token do Discord?
> Porque o token do Discord dá acesso à conta no Discord e expira nas regras dele; a sessão do Duos é controlada pelo Duos, com os atributos e o logout que ele define.

> [!question]+ Qual o jeito correto de identificar o usuário que entrou pelo provedor?
> - a) Pelo nome de exibição
> - b) Pelo e-mail, mesmo sem saber se foi verificado
> - c) Pela dupla provedor + id do usuário no provedor
> - d) Pelo token de acesso
>
> > [!check]- Resposta
> > **c)** O id no provedor é estável e único. Nomes mudam (a), e-mails não verificados permitem tomar contas (b), e o token de acesso muda a cada login (d).

## Conexões

**Antes:** [[JWT e Refresh Token]], [[Cookies e Sessions]] · **Depois:** [[Recuperação de Senha]] · **Relacionados:** [[Autenticação]], [[Gestão de Secrets]], [[CSRF]]
