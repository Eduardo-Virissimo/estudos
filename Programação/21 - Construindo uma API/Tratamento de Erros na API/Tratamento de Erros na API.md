---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Organização de Pastas de um Projeto]]"
  - "[[Exceções e try-catch]]"
  - "[[Validação com Zod]]"
proximo: "[[Variáveis de Ambiente]]"
relacionados:
  - "[[Status Codes]]"
  - "[[Logs]]"
  - "[[Rastreamento de Erros]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Tratamento de Erros na API

> [!abstract] Por que isso importa
> Toda API dá erro: dado inválido, recurso que não existe, banco fora do ar. A diferença entre uma API profissional e uma amadora é o que o cliente recebe nessa hora. Na amadora, cada rota responde de um jeito, metade dos erros vira 500 com uma stack trace exposta, e o front não sabe o que mostrar. Na profissional, todo erro tem o mesmo formato, o status certo, e nenhum detalhe interno vaza.

**Ao final, você consegue:**
- definir um formato único de resposta de erro e classes de erro da aplicação;
- escrever o middleware que captura tudo que as rotas lançarem;
- transformar erros de validação do Zod em 400 com os detalhes de cada campo.

## A central de reclamações

O gancho: em vez de cada funcionário tratar reclamação do seu jeito, a loja tem uma **central de reclamações**. Qualquer problema, em qualquer setor, é encaminhado pra lá, e a central responde ao cliente sempre no mesmo formato. Na API, os services e controllers só **lançam** o erro; um middleware no fim da fila é a central que monta a resposta.

O formato que o front vai receber em **qualquer** erro:

```json
{
  "erro": {
    "codigo": "NICK_EM_USO",
    "mensagem": "Esse nick já está em uso",
    "detalhes": [{ "campo": "nick", "mensagem": "Esse nick já está em uso" }]
  }
}
```

O `codigo` é estável e serve pro código do front decidir o que fazer; a `mensagem` é pra pessoa ler.

## Erros da aplicação

Uma classe base carrega o status e o código, e subclasses dão nome aos casos comuns ([[Exceções e try-catch]]):

```ts
// compartilhado/erros.ts
export class ErroApp extends Error {
  constructor(public status: number, public codigo: string, mensagem: string, public detalhes?: unknown) {
    super(mensagem);
  }
}
export class ErroNaoEncontrado extends ErroApp {
  constructor(recurso: string) { super(404, "NAO_ENCONTRADO", `${recurso} não encontrado`); }
}
export class ErroConflito extends ErroApp {
  constructor(codigo: string, mensagem: string) { super(409, codigo, mensagem); }
}
export class ErroProibido extends ErroApp {
  constructor() { super(403, "PROIBIDO", "Você não tem permissão pra isso"); }
}
```

O service lança sem saber de HTTP direto; ele só diz **o que** deu errado:

```ts
async criar(dados: NovoJogador) {
  if (await repo.buscarPorNick(dados.nick)) throw new ErroConflito("NICK_EM_USO", "Esse nick já está em uso");
  return repo.criar(dados);
}
```

## O middleware que captura tudo

Com quatro parâmetros e registrado por último, ele recebe qualquer erro lançado nas rotas (o Express 5 já repassa os erros de funções `async`):

```ts
// compartilhado/middlewares/tratar-erros.ts
import { ZodError } from "zod";

export function tratarErros(erro: unknown, req: Request, res: Response, _next: NextFunction) {
  if (erro instanceof ZodError) {
    res.status(400).json({ erro: {
      codigo: "DADOS_INVALIDOS",
      mensagem: "Confira os campos enviados",
      detalhes: erro.issues.map((i) => ({ campo: i.path.join("."), mensagem: i.message })),
    }});
    return;
  }
  if (erro instanceof ErroApp) {
    res.status(erro.status).json({ erro: { codigo: erro.codigo, mensagem: erro.message, detalhes: erro.detalhes } });
    return;
  }
  // Inesperado: registra tudo no log, mas responde algo genérico
  logger.error({ err: erro, rota: req.originalUrl }, "erro inesperado");
  res.status(500).json({ erro: { codigo: "ERRO_INTERNO", mensagem: "Algo deu errado. Tente de novo." } });
}

// e um 404 pras rotas que não existem, antes dele
export function naoEncontrado(req: Request, _res: Response, next: NextFunction) {
  next(new ErroApp(404, "ROTA_NAO_ENCONTRADA", `Rota ${req.method} ${req.path} não existe`));
}
```

Com isso, o controller fica limpo: valida com `Esquema.parse(req.body)` (que lança `ZodError`) e chama o service (que lança `ErroApp`). Nenhum `try/catch` nas rotas.

> [!warning] Erro comum
> Mandar `erro.message` ou a stack trace de um erro **inesperado** pro cliente. Uma mensagem como "relation jogadores does not exist" ou um caminho de arquivo do servidor ensina pra um atacante como a API é por dentro. Os detalhes vão pro log ([[Logs]]); pro cliente, só a mensagem genérica.

> [!warning] Erro comum
> `try/catch` em todo controller, cada um respondendo de um jeito, e às vezes um `catch` vazio que engole o erro. Deixe os erros subirem até a central. Só use `try/catch` numa rota quando for **fazer algo** com o erro ali (tentar outra fonte, por exemplo).

## O status certo pra cada caso

| Situação | Status | Código de exemplo |
|---|---|---|
| corpo ou parâmetro inválido | 400 | `DADOS_INVALIDOS` |
| sem login ou token inválido | 401 | `NAO_AUTENTICADO` |
| logado, mas sem permissão | 403 | `PROIBIDO` |
| recurso não existe | 404 | `NAO_ENCONTRADO` |
| conflito com o estado atual | 409 | `NICK_EM_USO` |
| bug ou dependência fora do ar | 500 | `ERRO_INTERNO` |

Erros 4xx são culpa do cliente, e ele pode corrigir. Erros 5xx são culpa do servidor, e são eles que você precisa ser avisado ([[Rastreamento de Erros]]).

## Resumo

- A central de reclamações: as rotas só lançam; um middleware no fim monta todas as respostas de erro.
- Formato único: `{ erro: { codigo, mensagem, detalhes } }`, com um código estável pro front.
- Classes `ErroApp` com status e código; o service lança sem conhecer `res`.
- `ZodError` vira 400 com os campos; erro inesperado vira 500 genérico, com os detalhes só no log.
- Nada de stack trace pro cliente, nem `try/catch` repetido em todo controller.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/src/compartilhado/`.

**Desafio (35 min).** Implemente o tratamento de erros do Duos: as classes de erro, o middleware `tratarErros`, o `naoEncontrado` pra rotas inexistentes, e validação com Zod no `POST /jogadores` e no `PATCH /jogadores/:id`. Remova todo `res.status(4xx)` dos controllers, trocando por erros lançados.

> [!todo] Pronto quando
> - `POST /jogadores` com corpo vazio devolve 400 com um item em `detalhes` pra cada campo;
> - nick repetido devolve 409 com o código `NICK_EM_USO`;
> - `GET /qualquer-coisa` devolve 404 no mesmo formato;
> - um `throw new Error("teste")` numa rota devolve 500 genérico, e a mensagem "teste" aparece só no log do servidor.

> [!tip]- Dica
> Pra validar o `:id` também, um esquema `z.coerce.number().int().positive()` com `.parse(req.params.id)`: um `/jogadores/abc` vira 400 em vez de uma busca por `NaN`.

> [!success]- Solução
> ```ts
> // jogadores/jogadores.schemas.ts
> export const NovoJogador = z.object({
>   nick: z.string().trim().min(3).max(20).regex(/^\w+$/),
>   jogo: z.enum(["valorant", "lol"]),
> });
> export const AtualizarJogador = NovoJogador.partial();
> export const IdParam = z.coerce.number().int().positive();
>
> // jogadores/jogadores.controller.ts
> export function criarJogadoresController(service: JogadoresService) {
>   return {
>     async criar(req: Request, res: Response) {
>       const jogador = await service.criar(NovoJogador.parse(req.body));
>       res.status(201).location(`/jogadores/${jogador.id}`).json(jogador);
>     },
>     async buscarPorId(req: Request, res: Response) {
>       const jogador = await service.buscarPorId(IdParam.parse(req.params.id));
>       if (!jogador) throw new ErroNaoEncontrado("Jogador");
>       res.json(jogador);
>     },
>   };
> }
>
> // app.ts (o fim da fila)
> app.use("/jogadores", jogadoresRouter);
> app.use(naoEncontrado);
> app.use(tratarErros);
> ```
> O controller ficou sem nenhum `if` de erro de validação. O erro mais comum é registrar o `tratarErros` antes das rotas: ele nunca recebe nada, e o Express usa o tratador padrão dele, que responde HTML com a stack trace em desenvolvimento.

## Me teste

> [!question]- Por que ter um formato único de resposta de erro?
> Pra o front tratar qualquer erro do mesmo jeito: ler o código pra decidir o que fazer e mostrar a mensagem, sem um caso especial por rota.

> [!question]- O que o middleware de erro faz com um erro inesperado?
> Registra tudo no log (mensagem, stack, rota) e responde ao cliente um 500 com uma mensagem genérica, sem detalhes internos.

> [!question]- Como o Express reconhece um middleware de erro?
> Pela assinatura com quatro parâmetros: `(erro, req, res, next)`. Ele é chamado quando alguém lança ou chama `next(erro)`.

> [!question]- Que ideia de [[Exceções e try-catch]] permite tirar o `try/catch` de todos os controllers?
> A exceção sobe pela pilha de chamadas até alguém tratar; deixando subir, um só tratador no fim cuida de todas, em vez de cada função tratar do seu jeito.

> [!question]+ O banco caiu e o `repo.listar()` lança "connection refused". O que o cliente deve receber?
> - a) 500 com `{ "erro": { "codigo": "ERRO_INTERNO", "mensagem": "Algo deu errado. Tente de novo." } }`
> - b) 500 com a mensagem "connection refused to 10.0.0.5:5432"
> - c) 400, porque a requisição falhou
> - d) 200 com uma lista vazia
>
> > [!check]- Resposta
> > **a)** O problema é do servidor (5xx), e os detalhes ficam no log. A (b) expõe o endereço interno do banco; a (c) culpa o cliente; a (d) esconde a falha e mostra "nenhum jogador" como se fosse verdade.

## Conexões

**Antes:** [[Organização de Pastas de um Projeto]], [[Exceções e try-catch]], [[Validação com Zod]] · **Depois:** [[Variáveis de Ambiente]] · **Relacionados:** [[Status Codes]], [[Logs]], [[Rastreamento de Erros]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
