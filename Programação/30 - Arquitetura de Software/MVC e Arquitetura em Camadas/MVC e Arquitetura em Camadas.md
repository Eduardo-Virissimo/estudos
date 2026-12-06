---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Mutex, Semáforos e Deadlock]]"
  - "[[Organização de Pastas de um Projeto]]"
  - "[[Rotas e Controllers]]"
proximo: "[[Monólito e Microsserviços]]"
relacionados:
  - "[[Repository]]"
  - "[[Clean Architecture e Hexagonal]]"
  - "[[Acoplamento e Coesão]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# MVC e Arquitetura em Camadas

> [!abstract] Por que isso importa
> Quase todo framework web (Laravel, Rails, Spring, NestJS, Django) organiza o código em camadas com responsabilidades separadas, e quase todo código bagunçado é o resultado de misturá-las: SQL dentro do controller, regra de negócio na tela. Você já usou essa separação no Duos (rotas, controllers, services, repositories); aqui ela ganha nome, regras e o porquê, pra você reconhecer em qualquer projeto que abrir.

**Ao final, você consegue:**
- explicar o MVC e a arquitetura em camadas, e o que cada camada pode e não pode fazer;
- colocar cada trecho de código na camada certa;
- reconhecer as violações mais comuns (controller gordo, regra no banco ou na tela).

## O restaurante, de novo, por dentro

O gancho: um restaurante tem três áreas que não se misturam.
- O **salão** (apresentação): o garçom recebe o pedido e entrega o prato. Não cozinha.
- A **cozinha** (regra de negócio): o chef decide como fazer o prato. Não atende mesa.
- A **despensa** (dados): guarda e entrega ingredientes. Não decide o cardápio.

Se o garçom começa a cozinhar no salão, ou o estoquista inventa pratos, o restaurante vira caos. Camadas são isso: cada parte do código com **uma** responsabilidade, falando só com a vizinha.

## MVC

O MVC (*Model-View-Controller*) nasceu em interfaces gráficas e foi adotado pelos frameworks web:

- **Model**: os dados e as regras sobre eles.
- **View**: o que o usuário vê (o HTML no Laravel/Rails; numa API, o JSON de resposta).
- **Controller**: recebe a requisição, chama o model e escolhe a view.

Numa API com front em React, a "view" é o JSON, e a tela de verdade é o front, que é uma aplicação separada com a própria organização.

## As camadas de uma API

O MVC sozinho não diz onde fica a regra de negócio complexa, e por isso os projetos crescem pra camadas mais explícitas, como as do Duos:

```text
rota        → qual URL chama o quê; aplica middlewares (auth, validação)
controller  → lê a requisição, chama o service, monta a resposta HTTP
service     → a regra de negócio: "curtida mútua cria match", "não curtir a si mesmo"
repository  → acesso a dados: consultas ao banco
```

A regra de dependência: **cada camada só conhece a de baixo**. O controller chama o service; o service chama o repository; nunca o contrário. E o service **não sabe** que existe HTTP (não recebe `req`, não devolve status), o que permite chamá-lo de um teste, de um script ou de um worker ([[Repository]]).

```ts
// controller: só HTTP
export async function curtir(req: Request, res: Response) {
  const resultado = await curtidas.curtir(res.locals.usuario.id, Number(req.params.id));
  res.status(201).json(resultado);
}

// service: só regra
export async function curtir(deId: number, paraId: number) {
  if (deId === paraId) throw new ErroValidacao("Não dá pra curtir a si mesmo");
  // ... cria curtida, confere se é mútua, cria match
}
```

> [!warning] Erro comum
> O **controller gordo**: o controller valida, consulta o banco, aplica regras, manda e-mail e monta a resposta, tudo em 150 linhas. Funciona até a mesma regra ser precisada num segundo lugar (um job, outra rota) e ser copiada com diferenças. O sinal: se a função usa `req` e `prisma` ao mesmo tempo, provavelmente está fazendo o trabalho de duas camadas.

## Onde cada coisa vai

| Código | Camada |
|---|---|
| ler `req.params`, escolher o status 201 | controller |
| "não pode curtir quem te bloqueou" | service |
| `prisma.curtida.findMany(...)` | repository |
| validar o formato do corpo (Zod) | middleware de validação, antes do controller |
| formatar a data pra exibir | front-end (ou o controller, no formato da resposta) |

Um modelo mental pra decidir: "se amanhã essa regra for usada por um job noturno, ela continua funcionando?". Se depende de `req`, está na camada errada.

## Resumo

- Camadas são o restaurante: salão (apresentação), cozinha (regra), despensa (dados), sem misturar.
- MVC: model (dados e regras), view (o que se vê; numa API, o JSON), controller (orquestra).
- Numa API: rota → controller (HTTP) → service (regra) → repository (dados).
- Cada camada só conhece a de baixo; o service não sabe que existe HTTP.
- Controller gordo é o erro clássico; regra que precisa de `req` está no lugar errado.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Em qual camada vai cada trecho? (a) `res.status(404).json(...)`; (b) "um jogador banido não aparece na busca"; (c) `SELECT * FROM matches WHERE ...`; (d) "o nick tem entre 3 e 20 caracteres" (formato); (e) "só pode haver um match por par de jogadores".
2. O que está errado neste service? `async function criarMatch(req, res) { ...; res.status(201).json(match); }`
3. Por que é útil que o service não conheça o `req` do Express?
4. Na arquitetura em camadas, o repository pode chamar o service? Por quê?
5. Um controller tem 200 linhas com consultas SQL e envio de e-mail. Como você o dividiria?

> [!success]- Gabarito
> 1. (a) controller; (b) service (regra) e repository (o filtro na consulta); (c) repository; (d) middleware de validação; (e) service, com a garantia final numa constraint do banco.
> 2. O service conhece HTTP: recebe `req` e responde com `res`. Ele deveria receber dados simples e devolver o match; o controller cuida da resposta.
> 3. Porque a regra pode ser chamada de qualquer lugar (testes, jobs, scripts, outra rota) e testada sem simular requisições.
> 4. Não: as dependências vão de cima pra baixo. Se o repository chamasse o service, as camadas ficariam acopladas em círculo e a regra de negócio vazaria pra camada de dados.
> 5. Validação num middleware; regra e orquestração (incluindo pedir o envio do e-mail, de preferência por uma fila) num service; consultas num repository; e o controller só traduzindo a requisição e a resposta.

## Me teste

> [!question]- O que significa cada letra de MVC?
> Model (dados e regras sobre eles), View (o que é apresentado ao usuário) e Controller (recebe a requisição, aciona o model e escolhe a view).

> [!question]- Qual a responsabilidade do service numa API em camadas?
> Conter a regra de negócio, sem saber nada de HTTP, chamando o repository pra acessar os dados.

> [!question]- O que é um "controller gordo", e por que é um problema?
> Um controller que faz validação, regra, acesso a dados e efeitos externos; a regra fica presa ao HTTP, difícil de testar e de reaproveitar.

> [!question]- Por que o padrão [[Repository]] combina com a arquitetura em camadas?
> Porque ele é a camada de dados: isola as consultas atrás de funções com nomes do domínio, e o service usa essas funções sem conhecer o banco.

> [!question]+ Onde deve ficar a regra "um jogador não pode curtir a si mesmo"?
> - a) No controller, conferindo `req.params.id`
> - b) No service de curtidas
> - c) No componente React do botão
> - d) No repository
>
> > [!check]- Resposta
> > **b)** É regra de negócio: fica no service, valendo pra qualquer caminho que crie curtidas. O front (c) pode esconder o botão como conveniência, mas não garante nada.

## Conexões

**Antes:** [[Mutex, Semáforos e Deadlock]], [[Organização de Pastas de um Projeto]], [[Rotas e Controllers]] · **Depois:** [[Monólito e Microsserviços]] · **Relacionados:** [[Repository]], [[Clean Architecture e Hexagonal]], [[Acoplamento e Coesão]]
