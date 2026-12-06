---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Rotas e Controllers]]"
  - "[[Higher Order Functions e Currying]]"
proximo: "[[Organização de Pastas de um Projeto]]"
relacionados:
  - "[[Padrões Estruturais (Adapter, Facade e Decorator)]]"
  - "[[Logs]]"
  - "[[Autenticação]]"
  - "[[CORS]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Middlewares

> [!abstract] Por que isso importa
> Toda API precisa fazer coisas em **todas** (ou quase todas) as rotas: ler o corpo, registrar log, conferir o token, liberar o CORS, limitar requisições. Repetir isso em cada controller é pedir pra esquecer em um. Middlewares resolvem isso, e entender a ordem em que eles rodam é o que explica bugs como "a rota responde sem estar logado" ou "o log não aparece nos erros".

**Ao final, você consegue:**
- explicar o caminho de uma requisição pela fila de middlewares;
- escrever um middleware próprio e decidir entre chamar `next()` ou responder;
- aplicar middlewares em toda a API, num router ou numa rota só.

## A fila de segurança do aeroporto

O gancho: uma requisição passa por uma **fila de postos**, como no aeroporto: check-in, raio-X, controle de passaporte, e só então o portão (a rota). Cada posto pode **deixar passar** pro próximo (`next()`), **barrar** e responder ali mesmo, ou **carimbar** algo no passageiro (acrescentar dados na requisição) pros postos seguintes.

```ts
// Um middleware é uma função (req, res, next)
function registrarTempo(req: Request, res: Response, next: NextFunction) {
  const inicio = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`);
  });
  next();   // passa pro próximo posto
}

app.use(registrarTempo);   // vale pra todas as rotas
```

A ordem do `app.use` **é** a ordem da fila:

```ts
app.use(cors({ origin: "http://localhost:5173" })); // 1. libera o front
app.use(express.json());                              // 2. lê o corpo
app.use(registrarTempo);                              // 3. log
app.use("/jogadores", jogadoresRouter);               // 4. as rotas
app.use(naoEncontrado);                               // 5. ninguém atendeu: 404
app.use(tratarErros);                                 // 6. o tratador de erros, por último
```

> [!warning] Erro comum
> Esquecer o `next()` (e também não responder). A requisição fica parada no posto, e o cliente espera até dar timeout, sem erro nenhum no log. Todo middleware termina de um de dois jeitos: chama `next()` ou envia uma resposta.

## Barrar: o middleware de autenticação

O exemplo clássico. Confere o token; se não tem, barra com 401; se tem, **carimba** quem é o usuário e deixa passar:

```ts
export function exigirLogin(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const usuario = token ? verificarToken(token) : null;
  if (!usuario) {
    res.status(401).json({ erro: "Faça login" });
    return;            // barrou: não chama next
  }
  res.locals.usuario = usuario;   // carimbo: os próximos postos sabem quem é
  next();
}
```

O carimbo fica em `res.locals` (o lugar do Express pra dados da requisição atual), e o controller lê `res.locals.usuario` ([[Autenticação]]).

## Onde aplicar

```ts
app.use(express.json());                               // toda a API
jogadoresRouter.use(exigirLogin);                      // todas as rotas desse router
jogadoresRouter.delete("/:id", exigirAdmin, remover);  // só esta rota, antes do controller
```

Repare que uma rota aceita **vários** middlewares em sequência, antes do controller. É como montar um posto extra só pra aquele portão.

## Middlewares que recebem configuração

Quando o middleware precisa de um parâmetro, crie uma função que **devolve** o middleware ([[Higher Order Functions e Currying]]):

```ts
function exigirPapel(papel: "admin" | "moderador") {
  return (req: Request, res: Response, next: NextFunction) => {
    if (res.locals.usuario?.papel !== papel) {
      res.status(403).json({ erro: "Sem permissão" });
      return;
    }
    next();
  };
}

router.delete("/:id", exigirLogin, exigirPapel("admin"), remover);
```

É o mesmo jeito do `cors({...})` e do `express.json()`: funções que devolvem o middleware configurado.

## O middleware de erro

Um middleware com **quatro** parâmetros é especial: é o tratador de erros. Quando alguém chama `next(erro)` ou uma rota `async` lança, o Express pula os middlewares comuns e vai direto pra ele. Ele fica por último. A próxima nota sobre isso, [[Tratamento de Erros na API]], monta esse tratador completo.

## Resumo

- Middlewares são a fila de postos do aeroporto: cada um deixa passar (`next()`), barra (responde) ou carimba dados.
- A ordem do `app.use` é a ordem da fila; o tratador de erros vai por último.
- Todo middleware chama `next()` ou responde; nenhum dos dois deixa a requisição pendurada.
- Dados da requisição atual vão em `res.locals` (o usuário logado, por exemplo).
- Configuração por função que devolve middleware (`exigirPapel("admin")`); vários middlewares por rota.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/src/middlewares/`.

**Desafio (35 min).** Escreva três middlewares pro Duos: (1) `logRequisicoes`, que registra método, caminho, status e tempo de cada requisição; (2) `exigirLogin`, que aceita um header `Authorization: Bearer <id-do-jogador>` (um token falso por enquanto) e carimba o jogador em `res.locals`; (3) `exigirDono`, que só deixa um jogador alterar ou apagar o **próprio** perfil. Aplique cada um no lugar certo.

> [!todo] Pronto quando
> - toda requisição, inclusive as que dão 404, aparece no log com status e tempo;
> - `POST /jogadores/1/curtidas` sem o header devolve 401;
> - o jogador 2 tentando `DELETE /jogadores/1` recebe 403, e o jogador 1 consegue;
> - `GET /health` continua funcionando sem login.

> [!tip]- Dica
> O log precisa do status final, que só existe depois que a resposta sai: use `res.on("finish", ...)`. Pro `exigirDono`, compare `res.locals.jogador.id` com `Number(req.params.id)`; ele roda **depois** do `exigirLogin`.

> [!success]- Solução
> ```ts
> export function exigirLogin(req: Request, res: Response, next: NextFunction) {
>   const id = Number(req.headers.authorization?.replace("Bearer ", ""));
>   const jogador = Number.isInteger(id) ? service.buscarPorId(id) : undefined;
>   if (!jogador) { res.status(401).json({ erro: "Faça login" }); return; }
>   res.locals.jogador = jogador;
>   next();
> }
>
> export function exigirDono(req: Request, res: Response, next: NextFunction) {
>   if (res.locals.jogador.id !== Number(req.params.id)) {
>     res.status(403).json({ erro: "Você só pode alterar o próprio perfil" });
>     return;
>   }
>   next();
> }
>
> // app.ts
> app.use(logRequisicoes);
> app.use(express.json());
> app.get("/health", (_req, res) => { res.json({ status: "ok" }); });
> app.use("/jogadores", jogadoresRouter);
>
> // jogadores.routes.ts
> jogadoresRouter.post("/:id/curtidas", exigirLogin, curtidas.curtir);
> jogadoresRouter.patch("/:id", exigirLogin, exigirDono, controller.atualizar);
> jogadoresRouter.delete("/:id", exigirLogin, exigirDono, controller.remover);
> ```
> O `logRequisicoes` vem **primeiro**, antes de tudo, pra registrar até as requisições barradas. O erro mais comum é declará-lo depois das rotas: aí ele nunca roda pras requisições que as rotas já responderam.

## Me teste

> [!question]- O que um middleware pode fazer com a requisição?
> Deixar passar pro próximo com `next()`, barrar respondendo ali mesmo, ou acrescentar dados (em `res.locals`) pros próximos.

> [!question]- O que acontece se um middleware não chama `next()` nem responde?
> A requisição fica parada, e o cliente espera até dar timeout, sem erro no log.

> [!question]- Qual a diferença entre 401 e 403 nos middlewares de acesso?
> 401: não sabemos quem você é (sem login ou token inválido). 403: sabemos quem é, mas você não tem permissão pra isso.

> [!question]- Por que `exigirPapel("admin")` é uma função que devolve outra, usando a ideia de [[Higher Order Functions e Currying]]?
> Porque o Express espera um middleware com a assinatura `(req, res, next)`; a função externa recebe a configuração e devolve o middleware que já "lembra" do papel por closure.

> [!question]+ Em que ordem estes devem ser registrados no `app`?
> - a) rotas, `express.json()`, tratador de erros
> - b) `express.json()`, rotas, tratador de erros
> - c) tratador de erros, `express.json()`, rotas
> - d) a ordem não importa
>
> > [!check]- Resposta
> > **b)** O corpo precisa ser lido antes das rotas usarem `req.body`, e o tratador de erros fica por último pra pegar o que as rotas lançarem. A ordem do `app.use` é a ordem da fila (d está errado).

## Conexões

**Antes:** [[Rotas e Controllers]], [[Higher Order Functions e Currying]] · **Depois:** [[Organização de Pastas de um Projeto]] · **Relacionados:** [[Padrões Estruturais (Adapter, Facade e Decorator)]], [[Logs]], [[Autenticação]], [[CORS]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
