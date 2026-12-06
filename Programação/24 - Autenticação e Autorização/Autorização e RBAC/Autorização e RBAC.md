---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Recuperação de Senha]]"
  - "[[Autenticação]]"
  - "[[Middlewares]]"
proximo: "[[Linux para Servidores]]"
relacionados:
  - "[[OWASP Top 10]]"
  - "[[Testes de Integração]]"
  - "[[Gestão de Secrets]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Autorização e RBAC

> [!abstract] Por que isso importa
> Controle de acesso quebrado é o primeiro lugar do [[OWASP Top 10]]: a falha mais encontrada em aplicações reais. Não é falta de biblioteca: é uma rota que esqueceu de conferir se o recurso é de quem está pedindo, ou se a pessoa tem o papel necessário. Autorização bem feita é uma disciplina: centralizar as regras, conferir em toda rota e negar por padrão.

**Ao final, você consegue:**
- implementar papéis (RBAC) com um middleware que exige papel ou permissão;
- conferir o dono do recurso (a outra metade da autorização, que o papel não cobre);
- aplicar o princípio do menor privilégio e negar por padrão.

## As chaves do hotel

O gancho: num hotel, o **cartão do hóspede** abre só o quarto dele; o da **camareira** abre todos os quartos do andar dela; o do **gerente** abre tudo. Ninguém recebe a chave-mestra "por via das dúvidas". Isso é autorização: **papéis** (hóspede, camareira, gerente) que dão permissões, **posse** (o *seu* quarto) e **menor privilégio** (cada um com o mínimo que precisa).

Depois da [[Autenticação]], você sabe **quem** é. A autorização responde: **pode?**

## RBAC: papéis que dão permissões

No RBAC (*Role-Based Access Control*), as permissões são dadas aos **papéis**, e as pessoas recebem papéis. No Duos:

```ts
const PERMISSOES = {
  jogador:   ["perfil:editar-proprio", "curtida:criar", "mensagem:enviar", "denuncia:criar"],
  moderador: ["perfil:editar-proprio", "curtida:criar", "mensagem:enviar", "denuncia:criar",
              "denuncia:ver", "jogador:banir"],
  admin:     ["*"],
} as const satisfies Record<string, readonly string[]>;

type Papel = keyof typeof PERMISSOES;

export function pode(papel: Papel, permissao: string) {
  const lista: readonly string[] = PERMISSOES[papel];
  return lista.includes("*") || lista.includes(permissao);
}

export function exigir(permissao: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const usuario = res.locals.usuario;
    if (!usuario) throw new ErroApp(401, "NAO_AUTENTICADO", "Faça login");
    if (!pode(usuario.papel, permissao)) throw new ErroApp(403, "SEM_PERMISSAO", "Sem permissão");
    next();
  };
}

router.get("/denuncias", exigirLogin, exigir("denuncia:ver"), controller.listarDenuncias);
router.post("/jogadores/:id/banir", exigirLogin, exigir("jogador:banir"), controller.banir);
```

Por que conferir **permissões**, e não papéis direto (`if (papel === "admin")`)? Porque, quando surgir o papel "suporte", você só cria uma lista de permissões; com `if` por papel, teria que caçar cada `if` no código.

## A outra metade: posse

O papel não responde tudo. "Jogador pode editar perfil" é verdade, mas **qual** perfil? Só o **próprio**. Essa regra depende do **recurso**, não só do papel, e é onde mora o IDOR:

```ts
export async function editarPerfil(usuario: Usuario, jogadorId: number, dados: EditarPerfil) {
  const ehDono = usuario.id === jogadorId;
  if (!ehDono && !pode(usuario.papel, "perfil:editar-qualquer")) {
    throw new ErroNaoEncontrado("Jogador");          // 404: não confirma que existe
  }
  return repo.atualizar(jogadorId, dados);
}
```

Pra listas, a posse vai direto **na consulta**: `WHERE match_id = $1 AND (jogador_a = $2 OR jogador_b = $2)`. Nunca busque tudo e filtre depois, nem confie num `usuarioId` que veio no corpo da requisição: o dono é sempre o `res.locals.usuario`.

> [!warning] Erro comum
> Pegar o id do usuário do corpo ou da URL em vez da sessão: `POST /curtidas { deId: 7, paraId: 12 }`. Qualquer um curte em nome de qualquer outro trocando o `deId`. Quem está agindo vem **sempre** da autenticação; do cliente, vem só o alvo da ação.

## Negar por padrão e menor privilégio

- **Negar por padrão**: uma rota nova sem regra deve ser **fechada**. Um jeito: aplicar `exigirLogin` no roteador inteiro e abrir explicitamente as poucas rotas públicas.
- **Menor privilégio**: um papel novo nasce sem permissão nenhuma; o usuário do banco da API não é superusuário; o token do CI só tem o escopo que usa ([[Gestão de Secrets]]).
- **Conferir no servidor, em toda rota**: esconder botões no front é experiência do usuário, não segurança.
- **Testar a negação**: pra cada rota protegida, um teste de que o usuário errado recebe 403 ou 404 ([[Testes de Integração]]). Testes de "funciona" todo mundo escreve; os de "não deixa" são os que pegam a falha.

## Além do RBAC

Quando as regras ficam mais ricas ("o moderador só pode banir jogadores da região dele", "a mensagem só pode ser apagada nos primeiros 5 minutos"), elas dependem de **atributos** do usuário, do recurso e do contexto. Isso se chama ABAC (*Attribute-Based Access Control*). Você não precisa de uma biblioteca pra começar: funções como `podeApagarMensagem(usuario, mensagem)` num lugar só, testadas, já são ABAC.

## Resumo

- Autorização é a chave do hotel: papéis dão permissões, a posse limita ao que é seu, ninguém ganha chave-mestra.
- RBAC: permissões por papel, conferidas com `exigir("permissao")`, não com `if (papel === ...)`.
- Posse é a outra metade: confira o dono do recurso (e responda 404); nas listas, filtre na consulta.
- Quem age vem da sessão, nunca do corpo ou da URL.
- Negue por padrão, dê o menor privilégio, confira no servidor e teste a negação.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), em `api/`.

**Desafio (45 min).** Adicione papéis ao Duos (`jogador`, `moderador`, `admin`, numa coluna com padrão `jogador`, criada por migration). Implemente `exigir(permissao)`, proteja a listagem de denúncias e o banimento, e confira a posse em: editar perfil, ler mensagens de um match e apagar a própria mensagem. Escreva testes de integração da negação pra cada uma dessas rotas.

> [!todo] Pronto quando
> - um jogador comum recebe 403 em `GET /denuncias` e o moderador recebe 200;
> - o jogador 2 recebe 404 ao tentar editar o perfil do jogador 1 ou ler mensagens de um match do qual não participa;
> - nenhuma rota usa um id de "quem está agindo" vindo do corpo ou da URL;
> - existe pelo menos um teste de negação pra cada rota protegida.

> [!tip]- Dica
> Um teste de negação que se repete fica bom com `it.each`: uma tabela de `[método, rota, usuário, status esperado]`, e o mesmo corpo de teste pra todas as linhas. Pra logar como cada papel no teste, crie os usuários no seed de teste e use um `request.agent` por papel.

> [!success]- Solução
> ```ts
> // a posse vai na consulta: quem não participa não acha nada
> export function mensagensDoMatch(matchId: number, usuarioId: number) {
>   return prisma.mensagem.findMany({
>     where: { matchId, match: { OR: [{ jogadorAId: usuarioId }, { jogadorBId: usuarioId }] } },
>     orderBy: { enviadaEm: "asc" },
>   });
> }
>
> it.each([
>   ["get",   "/denuncias",           "jogador",   403],
>   ["get",   "/denuncias",           "moderador", 200],
>   ["patch", "/jogadores/1",         "jogador2",  404],
>   ["get",   "/matches/1/mensagens", "jogador3",  404],
> ])("%s %s como %s → %i", async (metodo, rota, quem, status) => {
>   await agentes[quem][metodo](rota).send({}).expect(status);
> });
> ```
> Pra devolver 404 quando a lista vem vazia porque o match não é seu, confira antes se o match existe **pra esse usuário** (com o mesmo filtro de participante). O erro mais comum é proteger a rota de leitura e esquecer a de alteração ou de exclusão do mesmo recurso.

## Me teste

> [!question]- O que é RBAC?
> Controle de acesso baseado em papéis: as permissões são atribuídas a papéis, e cada usuário recebe um ou mais papéis.

> [!question]- Por que o papel sozinho não basta pra autorizar a edição de um perfil?
> Porque o papel diz que jogadores podem editar perfis, mas não qual; é preciso conferir a posse, isto é, se o perfil é do próprio usuário.

> [!question]- O que é o princípio do menor privilégio?
> Dar a cada usuário, papel, token ou serviço apenas as permissões mínimas necessárias pro que ele faz.

> [!question]- Por que a falha de IDOR, descrita em [[OWASP Top 10]], não é resolvida pelo middleware `exigir(permissao)`?
> Porque o middleware confere o papel, que é igual pra todos os jogadores; o IDOR é acessar o recurso de outro usuário com o mesmo papel, e só a checagem de posse impede.

> [!question]+ Na rota `POST /curtidas`, de onde deve vir o id de quem está curtindo?
> - a) Do corpo da requisição, campo `deId`
> - b) Da URL, como `/jogadores/:deId/curtidas`
> - c) Da sessão do usuário autenticado (`res.locals.usuario.id`)
> - d) De um header personalizado `X-Usuario-Id`
>
> > [!check]- Resposta
> > **c)** Quem age vem sempre da autenticação. Corpo (a), URL (b) e headers (d) são controlados pelo cliente, e qualquer um poderia curtir em nome de outro.

## Conexões

**Antes:** [[Recuperação de Senha]], [[Autenticação]], [[Middlewares]] · **Depois:** [[Linux para Servidores]] · **Relacionados:** [[OWASP Top 10]], [[Testes de Integração]], [[Gestão de Secrets]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
