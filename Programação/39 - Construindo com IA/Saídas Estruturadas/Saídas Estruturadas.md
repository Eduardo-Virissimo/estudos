---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Streaming de Respostas]]"
  - "[[Validação com Zod]]"
proximo: "[[Tool Use (Function Calling)]]"
relacionados:
  - "[[JSON]]"
  - "[[Filas e Background Jobs]]"
  - "[[Evals]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Saídas Estruturadas

> [!abstract] Por que isso importa
> Pra mostrar a resposta de um modelo a uma pessoa, texto basta. Mas quando o **seu código** precisa usar o resultado (classificar uma denúncia, extrair dados de um texto, decidir um próximo passo), você precisa de dados com formato garantido: um JSON com campos e tipos certos. Pedir "responda em JSON" no prompt funciona quase sempre, e o "quase" quebra produção. Saídas estruturadas fazem a API **garantir** que a resposta segue um schema, que você valida com o mesmo Zod que já usa.

**Ao final, você consegue:**
- pedir respostas que seguem um schema e recebê-las já validadas;
- desenhar schemas que facilitam o trabalho do modelo;
- tratar os casos em que mesmo assim não há resultado (recusa, corte).

## O formulário com campos

O gancho: peça a alguém "me conte sobre o seu pedido" e você recebe uma história, cada pessoa de um jeito. Entregue um **formulário** com campos ("produto", "quantidade", "data", com quadradinhos pra marcar) e você recebe sempre o mesmo formato, pronto pra digitar no sistema. Saída estruturada é entregar o formulário ao modelo: ele pode pensar o que quiser, mas a resposta sai nos campos.

## Com Zod e o SDK

A triagem de denúncias do Duos: a moderação recebe dezenas por dia, e a IA faz uma primeira classificação.

```ts
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const Triagem = z.object({
  categoria: z.enum(["toxicidade", "trapaca", "perfil_falso", "spam", "sem_violacao"]),
  gravidade: z.enum(["baixa", "media", "alta"]),
  resumo: z.string().describe("Uma frase neutra resumindo o ocorrido, para a moderação"),
  precisa_revisao_humana: z.boolean().describe("true se houver ameaça, dados pessoais expostos ou dúvida"),
});
type Triagem = z.infer<typeof Triagem>;

export async function triarDenuncia(denuncia: { motivo: string; descricao: string }): Promise<Triagem | null> {
  const resposta = await ia.messages.parse({
    model: MODELO,
    max_tokens: 16000,
    output_config: { effort: "low", format: zodOutputFormat(Triagem) },
    system: REGRAS_DE_TRIAGEM,      // as definições de cada categoria e gravidade, com exemplos
    messages: [{ role: "user", content: `<denuncia motivo="${denuncia.motivo}">\n${denuncia.descricao}\n</denuncia>` }],
  });

  if (resposta.stop_reason !== "end_turn") return null;   // recusa ou corte: sem resultado
  return resposta.parsed_output;                          // já validado pelo schema (ou null se falhar)
}
```

- `messages.parse` + `zodOutputFormat` transforma o schema Zod no formato que a API exige e **valida** a resposta: em `parsed_output` vem o objeto tipado.
- O `.describe()` dos campos vira instrução pro modelo: use pra explicar o que cada campo significa.
- O resultado tipado entra direto no seu código: `if (triagem.gravidade === "alta") ...`.

Sem um SDK com esse auxiliar, o mesmo vale passando um JSON Schema em `output_config.format`; a ideia é sempre a mesma: **o schema é o contrato**.

## Desenhando bons schemas

- **Enums em vez de texto livre** sempre que as opções são conhecidas (`categoria`, `gravidade`). Texto livre gera "Toxicidade", "tóxico", "comportamento tóxico"...
- **Inclua uma saída pra "nenhuma das anteriores"** (`sem_violacao`, `outro`): sem ela, o modelo é forçado a escolher uma categoria errada.
- **Um campo de "dúvida"** (`precisa_revisao_humana`, `confianca`) deixa o modelo sinalizar quando não tem certeza, em vez de chutar com confiança.
- **Nomes e descrições claros**: o schema é parte do prompt.
- **Não peça o que o código pode calcular**: datas, somas, contagens você faz depois, com exatidão.

## O que o schema não garante

O formato é garantido; o **conteúdo**, não. Um JSON perfeitamente válido pode classificar errado. Por isso:
- **Regras de negócio no seu código**: "denúncia com gravidade alta sempre vai pra revisão humana" é um `if`, não uma esperança.
- **Meça a qualidade** com um conjunto de exemplos rotulados ([[Evals]]).
- **Trate a falta de resultado**: recusa (`refusal`), corte (`max_tokens`) ou falha de parsing devolvem nada; tenha um caminho padrão (mandar pra revisão humana).

Tarefas assim não precisam ser síncronas: a triagem roda numa fila, quando a denúncia é criada, e o resultado é salvo junto ([[Filas e Background Jobs]]).

> [!warning] Erro comum
> Pedir "responda só com JSON" no prompt e fazer `JSON.parse(resposta)` sem nenhuma proteção. Funciona nos testes, e um dia o modelo começa com "Aqui está o JSON:" ou devolve um campo com outro nome, e o job quebra (ou pior: grava `undefined` em silêncio). Use saídas estruturadas de verdade e trate o caso sem resultado.

## Resumo

- Saída estruturada é o formulário com campos: a resposta sai no formato que o seu código espera.
- `messages.parse` + `zodOutputFormat(schema)`: a API segue o schema e o SDK devolve `parsed_output` tipado.
- Enums, uma opção "nenhuma", um campo de dúvida e descrições claras fazem bons schemas.
- O formato é garantido, o conteúdo não: regras no código, qualidade medida com evals.
- Trate recusa, corte e falha de parsing com um caminho padrão.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (50 min).** Implemente a triagem automática de denúncias: quando uma denúncia é criada, um job na fila chama `triarDenuncia`, salva a categoria, a gravidade e o resumo em colunas novas, e decide a fila de moderação. Regras no código: gravidade alta ou `precisa_revisao_humana` vai pra fila prioritária; sem resultado da IA vai pra fila normal com a marca "não triada".

> [!todo] Pronto quando
> - o schema Zod tem enums, uma opção sem violação e o campo de revisão humana, com descrições;
> - a triagem roda num job da fila, nunca na requisição de criação;
> - o caso sem resultado (recusa, corte, erro) tem caminho padrão e teste;
> - os testes do job usam um cliente falso e cobrem: triagem normal, gravidade alta, e falha da IA.

> [!tip]- Dica
> Escreva as `REGRAS_DE_TRIAGEM` com uma definição curta de cada categoria e dois ou três exemplos de denúncias com a classificação esperada; elas valem mais que o schema sozinho. Guarde a versão das regras junto do resultado (`triagem_versao`), pra saber depois com que regras cada denúncia foi triada.

> [!success]- Solução
> ```ts
> // api/src/jobs/triagem.ts
> export function criarJobTriagem(deps: { triar: typeof triarDenuncia; repo: RepositorioDenuncias }) {
>   return async (job: Job<{ denunciaId: number }>) => {
>     const denuncia = await deps.repo.buscar(job.data.denunciaId);
>     if (!denuncia || denuncia.triadaEm) return;                          // idempotente
>     let triagem: Triagem | null = null;
>     try { triagem = await deps.triar(denuncia); } catch (erro) { logger.warn({ erro }, "triagem falhou"); }
>
>     const fila = !triagem ? "normal"
>       : triagem.gravidade === "alta" || triagem.precisa_revisao_humana ? "prioritaria" : "normal";
>
>     await deps.repo.salvarTriagem(denuncia.id, { ...triagem, fila, naoTriada: !triagem, versao: VERSAO_REGRAS });
>   };
> }
> ```
> O erro mais comum é deixar a IA decidir a fila ("coloque em prioritária se for grave"): a regra de negócio fica escondida no prompt, sem teste e sem garantia. A IA classifica; o código decide.

## Me teste

> [!question]- O que as saídas estruturadas garantem?
> Que a resposta segue o schema definido (campos e tipos), pronta pra ser usada pelo código.

> [!question]- O que elas não garantem?
> Que o conteúdo esteja correto; a classificação pode estar errada mesmo num JSON válido.

> [!question]- Por que incluir uma opção como `sem_violacao` num enum de categorias?
> Pra o modelo não ser forçado a escolher uma categoria errada quando nenhuma se aplica.

> [!question]- Como o Zod, visto em [[Validação com Zod]], aparece nesse fluxo?
> O mesmo schema Zod define o formato pedido à API e valida a resposta, entregando um objeto tipado.

> [!question]+ Onde deve ficar a regra "denúncias de gravidade alta vão para a fila prioritária"?
> - a) No prompt, pedindo para a IA escolher a fila
> - b) No código, num `if` sobre o resultado validado
> - c) Na descrição do campo do schema
> - d) Em lugar nenhum; a IA decide melhor
>
> > [!check]- Resposta
> > **b)** Regras de negócio ficam no código, testáveis e garantidas. A IA classifica; o código decide o que fazer com a classificação.

## Conexões

**Antes:** [[Streaming de Respostas]], [[Validação com Zod]] · **Depois:** [[Tool Use (Function Calling)]] · **Relacionados:** [[JSON]], [[Filas e Background Jobs]], [[Evals]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
