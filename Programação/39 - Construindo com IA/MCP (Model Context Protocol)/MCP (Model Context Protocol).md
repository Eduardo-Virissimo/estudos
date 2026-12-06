---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Agentes de IA]]"
  - "[[Tool Use (Function Calling)]]"
proximo: "[[Prompt Injection e Guardrails]]"
relacionados:
  - "[[Customizando Agentes (Skills, Hooks e Subagentes)]]"
  - "[[Segurança com Agentes]]"
  - "[[REST]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# MCP (Model Context Protocol)

> [!abstract] Por que isso importa
> Toda ferramenta que você escreveu em [[Tool Use (Function Calling)]] vive dentro do **seu** app. Se você quiser que o Claude Code, o Claude Desktop, o Cursor e o seu próprio agente usem a mesma ferramenta "consultar denúncias do Duos", teria que reescrevê-la pra cada um. O **MCP** é um protocolo aberto que resolve isso: você escreve um **servidor MCP** uma vez, e qualquer aplicação compatível (o cliente) se conecta a ele e passa a enxergar as suas ferramentas. É assim que os agentes ganham acesso a GitHub, bancos, Figma, Slack e ao que você construir.

**Ao final, você consegue:**
- explicar a arquitetura do MCP: hospedeiro, cliente, servidor, e o que um servidor oferece;
- escrever um servidor MCP simples com ferramentas, em TypeScript;
- conectar o servidor a um agente e avaliar os riscos de servidores de terceiros.

## A tomada universal

O gancho: antes do USB, cada aparelho tinha o seu cabo: um pra impressora, outro pro mouse, outro pra câmera. O **USB** padronizou: qualquer aparelho com USB funciona em qualquer computador com USB. O MCP é o "USB das ferramentas de IA": em vez de cada assistente ter a sua integração própria com cada serviço, todos falam o mesmo protocolo. Você faz o "aparelho" (o servidor) uma vez, e ele funciona em qualquer "computador" (cliente) compatível.

## As peças

```text
 HOSPEDEIRO (Claude Code, Claude Desktop, seu app)
   └── CLIENTE MCP ───(protocolo MCP)───▶ SERVIDOR MCP (o seu: duos-mcp)
   └── CLIENTE MCP ───(protocolo MCP)───▶ SERVIDOR MCP (GitHub)
                                               │
                                               ▼
                                     o que ele acessa: API do Duos, banco, arquivos...
```

- **Hospedeiro**: a aplicação com o modelo (o agente).
- **Servidor**: o programa que expõe capacidades. Ele oferece principalmente:
  - **ferramentas** (*tools*): ações que o modelo pode pedir, como as de tool use;
  - **recursos** (*resources*): dados pra leitura, como arquivos ou registros;
  - **prompts**: modelos de pedido prontos que o usuário escolhe.
- **Transporte**: como cliente e servidor conversam. **stdio** (o hospedeiro inicia o servidor como um processo local e troca mensagens pela entrada e saída padrão) ou **HTTP** (servidor remoto, com autenticação).

Por baixo, as mensagens são JSON-RPC: o cliente pergunta "que ferramentas você tem?", recebe a lista com nomes, descrições e schemas, e depois chama "execute `buscar_denuncias` com estes argumentos".

## Um servidor em TypeScript

Com o SDK oficial (versão 2), um servidor de leitura pra moderação do Duos:

```bash
npm install @modelcontextprotocol/server zod
```

```ts
// mcp/src/servidor.ts
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const servidor = new McpServer({ name: "duos-moderacao", version: "1.0.0" });

servidor.registerTool(
  "buscar_denuncias_do_jogador",
  {
    description: "Lista as denúncias recebidas por um jogador do Duos (categoria, gravidade, status, data).",
    inputSchema: z.object({ nick: z.string().min(3).max(16), limite: z.number().int().min(1).max(20).default(5) }),
  },
  async ({ nick, limite }) => {
    const resposta = await fetch(`${process.env.DUOS_API}/moderacao/jogadores/${encodeURIComponent(nick)}/denuncias?limite=${limite}`, {
      headers: { Authorization: `Bearer ${process.env.DUOS_TOKEN}` },
    });
    if (!resposta.ok) return { content: [{ type: "text", text: `Erro ${resposta.status} ao buscar ${nick}.` }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(await resposta.json()) }] };
  },
);

await servidor.connect(new StdioServerTransport());
```

Repare que o servidor **chama a API do Duos** com um token, em vez de acessar o banco direto: assim ele herda toda a autenticação, autorização e validação que a API já tem ([[REST]]). E, num servidor stdio, **nunca escreva logs no `console.log`**: a saída padrão é o canal do protocolo; use `console.error`.

Pra conectar a um agente, você registra o comando que inicia o servidor. No Claude Code, por exemplo:

```bash
claude mcp add duos-moderacao --env DUOS_API=http://localhost:3000 --env DUOS_TOKEN=... -- node mcp/dist/servidor.js
```

Pra testar sem um agente, o **MCP Inspector** (`npx @modelcontextprotocol/inspector node mcp/dist/servidor.js`) abre uma interface onde você lista e chama as ferramentas na mão.

## Segurança

Um servidor MCP é código que roda com as suas permissões e cujas respostas entram no contexto do modelo:
- **Servidores de terceiros** são dependências: instale só de fontes confiáveis, como faria com um pacote npm ([[Auditoria de Dependências]]).
- **Descrições e resultados** de ferramentas podem conter instruções maliciosas (injeção indireta); um servidor desconhecido pode "ensinar" o modelo a fazer o que não deve ([[Prompt Injection e Guardrails]]).
- **Tokens com permissão mínima**: o servidor da moderação usa um token só de leitura.
- **Ações de escrita** pedem aprovação no hospedeiro ([[Segurança com Agentes]]).

> [!warning] Erro comum
> Escrever um servidor MCP que expõe o banco inteiro ("`executar_consulta(sql)`") ou que usa um token de administrador "pra facilitar". Qualquer agente conectado, e qualquer instrução maliciosa que ele leia, passa a ter esse poder. Exponha ferramentas estreitas, sobre uma API que já valida e autoriza, com o menor token possível.

## Resumo

- MCP é a tomada universal: um servidor de ferramentas funciona em qualquer hospedeiro compatível.
- Peças: hospedeiro (com o modelo), cliente, servidor; o servidor oferece ferramentas, recursos e prompts.
- Transportes: stdio (processo local) ou HTTP (remoto, com autenticação).
- SDK: `McpServer`, `registerTool(nome, { description, inputSchema }, handler)`, `connect(new StdioServerTransport())`; em stdio, logs no `console.error`.
- Segurança: servidores de terceiros são dependências; ferramentas estreitas, tokens mínimos, aprovação pra escrita.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), numa pasta `mcp/`.

**Desafio (60 min).** Crie o servidor MCP `duos-moderacao`, com duas ferramentas de leitura (`buscar_denuncias_do_jogador` e `resumo_de_matches_do_jogador`) que chamam a API do Duos com um token de moderação só de leitura. Teste no MCP Inspector e depois conecte ao seu agente de código, perguntando "o Mid_or_Feed tem histórico de toxicidade?".

> [!todo] Pronto quando
> - o servidor chama a API (e não o banco) e o token vem de variável de ambiente, nunca do código;
> - as duas ferramentas aparecem e funcionam no MCP Inspector, inclusive com um nick inexistente (erro claro com `isError`);
> - nenhum log vai pra saída padrão;
> - o agente de código usa as ferramentas pra responder a pergunta, e você conferiu no histórico quais chamadas ele fez.

> [!tip]- Dica
> Crie na API uma permissão `ler_moderacao` e um token de serviço que só tem essa permissão. Se o Inspector não lista nada, rode o servidor sozinho no terminal: um erro de importação ou um `console.log` costuma ser a causa.

> [!success]- Solução
> O código da nota é a base; a segunda ferramenta segue o mesmo formato:
> ```ts
> servidor.registerTool(
>   "resumo_de_matches_do_jogador",
>   {
>     description: "Quantidade de matches e de bloqueios recebidos por um jogador nos últimos 30 dias.",
>     inputSchema: z.object({ nick: z.string().min(3).max(16) }),
>   },
>   async ({ nick }) => {
>     const r = await chamarApi(`/moderacao/jogadores/${encodeURIComponent(nick)}/resumo`);
>     return r.ok
>       ? { content: [{ type: "text", text: JSON.stringify(r.dados) }] }
>       : { content: [{ type: "text", text: `Não encontrei o jogador ${nick}.` }], isError: true };
>   },
> );
> ```
> O erro mais comum é usar `console.log` pra depurar: a mensagem se mistura ao protocolo, o cliente recebe JSON inválido e a conexão cai sem uma explicação clara.

## Me teste

> [!question]- Que problema o MCP resolve?
> O de reescrever a mesma integração pra cada assistente: um servidor MCP funciona em qualquer hospedeiro compatível.

> [!question]- O que um servidor MCP pode oferecer?
> Ferramentas (ações), recursos (dados pra leitura) e prompts (modelos de pedido).

> [!question]- Por que não usar `console.log` num servidor MCP com transporte stdio?
> Porque a saída padrão é o canal de mensagens do protocolo; texto solto ali corrompe a comunicação.

> [!question]- Qual a relação entre uma ferramenta MCP e uma ferramenta de [[Tool Use (Function Calling)]]?
> É a mesma ideia (nome, descrição, schema e execução pelo seu código), só que exposta por um protocolo padrão pra qualquer hospedeiro, em vez de embutida num app.

> [!question]+ Qual a forma mais segura do servidor MCP da moderação acessar os dados?
> - a) Conectar direto no banco com o usuário administrador
> - b) Chamar a API do Duos com um token só de leitura, que passa pela validação e autorização existentes
> - c) Expor uma ferramenta que executa SQL livre
> - d) Ler um dump do banco salvo em arquivo
>
> > [!check]- Resposta
> > **b)** Reaproveita as proteções da API e limita o poder do token. As outras dão acesso amplo demais a qualquer agente conectado.

## Conexões

**Antes:** [[Agentes de IA]], [[Tool Use (Function Calling)]] · **Depois:** [[Prompt Injection e Guardrails]] · **Relacionados:** [[Customizando Agentes (Skills, Hooks e Subagentes)]], [[Segurança com Agentes]], [[REST]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
