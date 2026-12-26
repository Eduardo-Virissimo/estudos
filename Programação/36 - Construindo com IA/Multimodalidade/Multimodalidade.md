---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Sistemas Multiagente]]"
  - "[[API de LLMs]]"
proximo: "[[Modelos Locais e Fine-tuning]]"
relacionados:
  - "[[Object Storage]]"
  - "[[Saídas Estruturadas]]"
  - "[[Acessibilidade (a11y)]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Multimodalidade

> [!abstract] Por que isso importa
> Os modelos atuais não leem só texto: entendem **imagens** (fotos, prints, gráficos, diagramas) e **documentos PDF**, com tabelas e figuras. Isso abre recursos que antes exigiam sistemas especializados: extrair dados de uma nota fiscal, descrever uma imagem pra acessibilidade, analisar o print de um erro, conferir se uma foto de perfil é adequada. Do ponto de vista do código, é só mais um tipo de bloco na mensagem. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- enviar imagens e PDFs para um modelo junto com texto;
- combinar visão com saídas estruturadas pra extrair dados;
- conhecer os limites e os cuidados (custo, privacidade, erros de leitura).

## Mandar a foto em vez de descrever

O gancho: tentar explicar ao mecânico pelo telefone o barulho do carro ("é tipo um tec-tec quando faço curva") funciona mal. Mandar um **vídeo** resolve em segundos. Com modelos é igual: em vez de descrever o print do erro, o gráfico ou o documento, você manda a imagem, e ele lê o que está lá, inclusive o que você não teria pensado em descrever.

## Imagens e documentos na mensagem

O conteúdo da mensagem vira uma lista de blocos: texto, imagem, documento.

```ts
const resposta = await ia.messages.create({
  model: MODELO,
  max_tokens: 16000,
  messages: [{
    role: "user",
    content: [
      { type: "image", source: { type: "url", url: urlDaFotoDePerfil } },
      { type: "text", text: "Esta foto de perfil de uma plataforma de jogos é adequada? Ela mostra nudez, violência explícita, símbolos de ódio ou dados pessoais (documentos, endereço)?" },
    ],
  }],
});
```

- A imagem pode ir por **URL** ou em **base64** (`{ type: "base64", media_type: "image/png", data: ... }`).
- PDFs vão como bloco `document`: o modelo lê o texto **e** as imagens das páginas (tabelas, gráficos).
- Ponha a imagem **antes** da pergunta: costuma dar resultados melhores.
- Várias imagens numa mensagem permitem comparar ("qual destas duas telas tem o botão desalinhado?").

Pra arquivos usados muitas vezes, os provedores oferecem uma **API de arquivos**: você sobe uma vez e referencia pelo id, em vez de reenviar a cada chamada.

## Extraindo dados

Visão + [[Saídas Estruturadas]] é uma combinação poderosa: o print de um placar de partida vira um JSON com jogadores, abates e resultado; uma nota fiscal vira itens e total.

```ts
const Placar = z.object({
  vencedor: z.enum(["time_a", "time_b"]),
  jogadores: z.array(z.object({ nick: z.string(), abates: z.number().int(), mortes: z.number().int() })),
});
// messages.parse com a imagem do placar e output_config: { format: zodOutputFormat(Placar) }
```

Mas confira o que importa: o modelo pode ler errado um número pequeno, borrado ou cortado. Valide somas e coerência no código, e marque pra revisão humana o que não fecha.

## Cuidados

- **Custo**: imagens viram muitos tokens (proporcional à resolução). Redimensione antes de enviar; uma foto de 12 megapixels raramente é necessária.
- **Privacidade**: imagens trazem mais do que parece (rostos, documentos, endereço ao fundo). Envie só o necessário, e siga as regras da empresa ([[IA no Fluxo do Time]]).
- **Injeção por imagem**: texto escrito dentro de uma imagem também é lido e pode conter instruções ([[Prompt Injection e Guardrails]]).
- **Limites**: leitura de texto muito pequeno, contagem exata de muitos objetos e posições precisas ainda falham às vezes. Teste com os seus casos reais.

Além de entender imagens, há modelos que **geram** imagens, áudio e voz, em geral de outros provedores; a integração segue a mesma lógica de API.

> [!warning] Erro comum
> Usar visão pra aprovar ou recusar fotos automaticamente, sem revisão humana e sem medir. Uma foto normal recusada irrita o usuário; uma imprópria aprovada vira problema sério. Use o modelo pra **triar** (aprovar o óbvio, mandar o duvidoso pra um moderador) e meça com um conjunto de imagens rotuladas ([[Evals]]).

## Resumo

- Mande a foto em vez de descrever: imagens e PDFs entram como blocos na mensagem.
- Imagem por URL ou base64, antes da pergunta; PDFs como `document`; API de arquivos pra reuso.
- Visão + saídas estruturadas extrai dados de prints, placares e documentos; valide no código.
- Cuidados: imagens custam tokens (redimensione), carregam dados pessoais, podem conter injeção.
- Pra decisões sobre pessoas, triagem com revisão humana e eval.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Escreva o `content` de uma mensagem que manda o print de um erro (por URL) e pede a causa provável.
2. Por que redimensionar uma imagem antes de enviar?
3. O modelo extraiu de um placar: 3 jogadores com 10, 8 e 7 abates, e o total do time "27". O que o código deveria fazer?
4. Cite dois riscos de privacidade ao enviar fotos de usuários a um modelo.
5. Na moderação de fotos de perfil, que decisão o modelo pode tomar sozinho, e qual vai pra um humano?

> [!success]- Gabarito
> 1. `[{ type: "image", source: { type: "url", url: urlDoPrint } }, { type: "text", text: "Este é o erro que aparece ao fazer login no Duos. Qual a causa provável e o que devo conferir?" }]`
> 2. Porque o custo em tokens cresce com a resolução, e raramente é preciso a imagem inteira em alta resolução.
> 3. Conferir a soma (10 + 8 + 7 = 25, não 27): como não fecha, marcar pra revisão humana em vez de gravar.
> 4. Rostos e dados de terceiros na foto, e informações no fundo (documentos, endereço, placas); também o envio de dados pessoais a um serviço externo sem necessidade.
> 5. Pode aprovar sozinho as claramente adequadas; as duvidosas ou possivelmente impróprias vão pra um moderador.

## Me teste

> [!question]- Como enviar uma imagem a um modelo pela API?
> Como um bloco do tipo `image` no conteúdo da mensagem, por URL ou base64, junto dos blocos de texto.

> [!question]- O que muda ao enviar um PDF em vez de só o texto extraído?
> O modelo também enxerga as imagens das páginas, como tabelas, gráficos e layout.

> [!question]- Por que imagens podem ser vetor de prompt injection?
> Porque o texto escrito dentro da imagem também é lido pelo modelo e pode conter instruções.

> [!question]- Como as [[Saídas Estruturadas]] se combinam com visão?
> O modelo lê a imagem e devolve os dados num schema definido, prontos pra validar e usar no código.

> [!question]+ Qual a melhor forma de usar visão para moderar fotos de perfil?
> - a) Aprovar e recusar tudo automaticamente
> - b) Triar: aprovar as claramente adequadas e mandar as duvidosas a um moderador, medindo com um eval
> - c) Não moderar fotos
> - d) Pedir ao usuário que se autoavalie
>
> > [!check]- Resposta
> > **b)** Aproveita a automação no óbvio e mantém o humano nas decisões incertas, com a qualidade medida.

## Conexões

**Antes:** [[Sistemas Multiagente]], [[API de LLMs]] · **Depois:** [[Modelos Locais e Fine-tuning]] · **Relacionados:** [[Object Storage]], [[Saídas Estruturadas]], [[Acessibilidade (a11y)]]
