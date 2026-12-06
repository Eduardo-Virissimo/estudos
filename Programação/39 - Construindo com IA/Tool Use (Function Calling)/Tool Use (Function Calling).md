---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Saídas Estruturadas]]"
  - "[[Validação com Zod]]"
proximo: "[[Embeddings e Banco Vetorial]]"
relacionados:
  - "[[Agentes de IA]]"
  - "[[MCP (Model Context Protocol)]]"
  - "[[Autorização e RBAC]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Tool Use (Function Calling)

> [!abstract] Por que isso importa
> Sozinho, um modelo só sabe o que estava no treino e no que você mandou na mensagem. Ele não sabe quantas denúncias um jogador tem, nem pode consultar o banco. Com **tool use**, você descreve funções do seu sistema (nome, descrição, parâmetros), e o modelo pode **pedir** pra chamá-las quando precisar. Quem executa é o seu código; o modelo só decide quando e com que argumentos. É a base de todo assistente que "faz coisas" e de todo agente.

**Ao final, você consegue:**
- definir ferramentas com schema e descrição que o modelo usa bem;
- implementar o loop de tool use (pedido, execução, resultado, resposta);
- proteger as ferramentas com validação e autorização, como qualquer endpoint.

## O cozinheiro e o garçom

O gancho: o modelo é um **garçom** muito esperto que conversa com o cliente, mas **não entra na cozinha**. Quando o cliente pergunta "tem sobremesa sem lactose?", o garçom não inventa: preenche uma comanda ("consultar cardápio: sem lactose, sobremesa") e passa pela janelinha. A cozinha (o seu código) executa e devolve o resultado, e o garçom responde ao cliente com base nele. O garçom decide **o que pedir**; a cozinha decide **se e como fazer**.

## Definindo uma ferramenta

```ts
const ferramentas: Anthropic.Tool[] = [
  {
    name: "buscar_denuncias_do_jogador",
    description:
      "Lista as denúncias recebidas por um jogador do Duos, da mais recente para a mais antiga. " +
      "Use quando precisar saber o histórico de comportamento de um jogador antes de opinar sobre uma denúncia.",
    input_schema: {
      type: "object",
      properties: {
        nick: { type: "string", description: "O nick exato do jogador, como Ana_Suporte" },
        limite: { type: "integer", description: "Quantas denúncias trazer, de 1 a 20" },
      },
      required: ["nick"],
    },
  },
];
```

A **descrição** é o que o modelo lê pra decidir quando usar a ferramenta: diga o que ela faz, quando usar e o que devolve. Nomes claros e parâmetros descritos valem tanto quanto o código.

## O loop

```text
1. você manda: mensagens + lista de ferramentas
2. o modelo responde com stop_reason "tool_use" e um ou mais blocos tool_use { id, name, input }
3. o SEU código executa cada ferramenta pedida
4. você manda de volta: a resposta do modelo + um tool_result para cada id
5. o modelo continua: pede outra ferramenta (volta ao 3) ou responde em texto (end_turn)
```

```ts
const mensagens: Anthropic.MessageParam[] = [{ role: "user", content: pergunta }];

while (true) {
  const resposta = await ia.messages.create({ model: MODELO, max_tokens: 16000, system: SISTEMA, tools: ferramentas, messages: mensagens });
  if (resposta.stop_reason !== "tool_use") return resposta;       // end_turn, max_tokens, refusal: sai do loop

  mensagens.push({ role: "assistant", content: resposta.content }); // a resposta inteira, com os blocos tool_use

  const resultados: Anthropic.ToolResultBlockParam[] = [];
  for (const bloco of resposta.content) {
    if (bloco.type !== "tool_use") continue;
    try {
      const saida = await executar(bloco.name, bloco.input, usuarioLogado);
      resultados.push({ type: "tool_result", tool_use_id: bloco.id, content: JSON.stringify(saida) });
    } catch (erro) {
      resultados.push({ type: "tool_result", tool_use_id: bloco.id, content: String(erro), is_error: true });
    }
  }
  mensagens.push({ role: "user", content: resultados });          // todos os resultados numa só mensagem
}
```

Os detalhes que pegam:
- Devolva a resposta do modelo **inteira** no histórico, não só o texto.
- Cada `tool_use` precisa de um `tool_result` com o mesmo `id`, todos na mesma mensagem.
- Erros voltam como resultado com `is_error: true`: o modelo lê e pode tentar de outro jeito, em vez de o loop quebrar.
- Ponha um **limite de voltas** no loop em produção (por exemplo, 10), pra um caso estranho não rodar pra sempre.

## O atalho: o tool runner do SDK

O SDK tem um auxiliar que faz o loop e valida a entrada com Zod:

```ts
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";

const buscarDenuncias = betaZodTool({
  name: "buscar_denuncias_do_jogador",
  description: "Lista as denúncias recebidas por um jogador do Duos, da mais recente para a mais antiga.",
  inputSchema: z.object({ nick: z.string(), limite: z.number().int().min(1).max(20).default(5) }),
  run: async ({ nick, limite }) => JSON.stringify(await repo.denunciasDe(nick, limite)),
});

const final = await ia.beta.messages.toolRunner({
  model: MODELO, max_tokens: 16000, system: SISTEMA, tools: [buscarDenuncias], messages: [{ role: "user", content: pergunta }],
});
```

Use o runner no dia a dia; entenda o loop manual pra saber o que está acontecendo, e use-o quando precisar de controle (aprovação humana antes de uma ferramenta, logs, limites).

## Ferramentas são endpoints

A entrada de uma ferramenta vem do **modelo**, que é influenciado pelo **usuário** (e por qualquer texto que ele leu). Trate como entrada de usuário:
- **Valide** os argumentos (Zod), sempre.
- **Autorize** com o usuário **logado** da sessão, nunca com um id que veio do modelo ([[Autorização e RBAC]]). Se o assistente é de um jogador comum, a ferramenta só vê os dados dele.
- **Prefira ferramentas de leitura**; ações que mudam algo (banir, apagar, mandar mensagem) pedem confirmação humana.
- **Devolva só o necessário**: resultados enormes enchem o contexto; dados pessoais que o modelo não precisa nem deveriam sair.

> [!warning] Erro comum
> Criar uma ferramenta genérica como `executar_sql(consulta)` "pra o modelo ter liberdade". É uma porta de injeção com tradutor embutido: um usuário pede educadamente, e o modelo monta a consulta que apaga ou vaza o banco. Ferramentas boas são **estreitas**: uma ação específica, parâmetros validados, permissão conferida.

## Resumo

- O modelo é o garçom que preenche a comanda; o seu código é a cozinha que executa (ou recusa).
- A ferramenta tem nome, descrição (quando usar, o que devolve) e schema dos parâmetros.
- Loop: `tool_use` → executar → `tool_result` com o mesmo id (erros com `is_error`) → repetir até `end_turn`; limite as voltas.
- O tool runner do SDK faz o loop e valida com Zod; o manual dá controle.
- Ferramentas são endpoints: validar, autorizar pelo usuário logado, preferir leitura, devolver só o necessário.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (60 min).** Crie o assistente da moderação: `POST /moderacao/assistente`, só para quem tem a permissão `moderar`, que responde perguntas como "o Mid_or_Feed tem histórico de toxicidade?". Ele tem duas ferramentas de leitura: `buscar_denuncias_do_jogador` e `resumo_de_matches_do_jogador` (quantidade de matches e de bloqueios recebidos nos últimos 30 dias).

> [!todo] Pronto quando
> - as duas ferramentas validam a entrada com Zod e devolvem só os campos necessários (sem e-mail nem dados pessoais);
> - a rota exige `exigir("moderar")`, e as ferramentas conferem a permissão de novo com o usuário da sessão;
> - o loop tem limite de voltas e trata erro de ferramenta com `is_error`;
> - os testes usam um cliente falso que primeiro pede uma ferramenta e depois responde, conferindo que o `tool_result` voltou com o `id` certo.

> [!tip]- Dica
> Pra testar o loop sem a API, o cliente falso devolve na primeira chamada `{ stop_reason: "tool_use", content: [{ type: "tool_use", id: "t1", name: "buscar_denuncias_do_jogador", input: { nick: "Mid_or_Feed" } }] }` e, na segunda, `{ stop_reason: "end_turn", content: [{ type: "text", text: "..." }] }`. Inspecione as `messages` da segunda chamada.

> [!success]- Solução
> ```ts
> // api/src/ia/ferramentas-moderacao.ts
> export function ferramentasModeracao(usuario: Usuario, repo: RepositorioModeracao) {
>   const exigirModerador = () => { if (!usuario.permissoes.includes("moderar")) throw new ErroApp(403, "PROIBIDO", "Sem permissão."); };
>   return [
>     betaZodTool({
>       name: "buscar_denuncias_do_jogador",
>       description: "Lista as denúncias recebidas por um jogador (categoria, gravidade, status, data). Use para avaliar o histórico de comportamento.",
>       inputSchema: z.object({ nick: z.string().min(3).max(16), limite: z.number().int().min(1).max(20).default(5) }),
>       run: async ({ nick, limite }) => {
>         exigirModerador();
>         const lista = await repo.denunciasDe(nick, limite);
>         return JSON.stringify(lista.map(({ categoria, gravidade, status, criadaEm }) => ({ categoria, gravidade, status, criadaEm })));
>       },
>     }),
>     // resumo_de_matches_do_jogador no mesmo formato
>   ];
> }
> ```
> O erro mais comum é conferir a permissão só na rota e deixar a ferramenta confiar em qualquer argumento: se um dia a mesma ferramenta for reaproveitada no assistente dos jogadores, ela vaza dados da moderação.

## Me teste

> [!question]- Quem executa a ferramenta: o modelo ou o seu código?
> O seu código. O modelo só pede a ferramenta, com nome e argumentos; a execução (e a decisão de executar) é sua.

> [!question]- O que precisa voltar para o modelo depois de executar uma ferramenta?
> A resposta dele inteira no histórico e, na mensagem seguinte, um `tool_result` com o mesmo `tool_use_id` para cada ferramenta pedida.

> [!question]- Como sinalizar ao modelo que uma ferramenta falhou?
> Devolvendo o `tool_result` com a mensagem de erro e `is_error: true`, pra ele poder tentar de outro jeito.

> [!question]- Por que a autorização vista em [[Autorização e RBAC]] precisa estar dentro da ferramenta?
> Porque a entrada da ferramenta vem do modelo, influenciado pelo usuário; a permissão deve ser conferida com o usuário logado, não com o que o modelo mandou.

> [!question]+ Qual destas ferramentas é a mais segura para um assistente de jogadores?
> - a) `executar_sql(consulta)`
> - b) `buscar_jogador(id)`, que devolve qualquer jogador com e-mail e telefone
> - c) `meus_matches_recentes(limite)`, que usa o jogador da sessão e devolve nick, jogo e data
> - d) `apagar_conta(id)`
>
> > [!check]- Resposta
> > **c)** É estreita, só de leitura, usa o usuário da sessão e devolve só o necessário. As outras abrem injeção (a), vazam dados (b) ou fazem ações destrutivas a partir de um id do modelo (d).

## Conexões

**Antes:** [[Saídas Estruturadas]], [[Validação com Zod]] · **Depois:** [[Embeddings e Banco Vetorial]] · **Relacionados:** [[Agentes de IA]], [[MCP (Model Context Protocol)]], [[Autorização e RBAC]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
