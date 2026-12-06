---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Object Storage]]"
  - "[[Filas e Background Jobs]]"
proximo: "[[Clean Architecture e Hexagonal]]"
relacionados:
  - "[[Padrões Comportamentais (Strategy, Observer e Command)]]"
  - "[[Monólito e Microsserviços]]"
  - "[[Replicação, Sharding e CAP]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Event Driven e CQRS

> [!abstract] Por que isso importa
> Quando um match acontece no Duos, várias coisas precisam reagir: notificar os jogadores, atualizar o ranking, registrar nas estatísticas, mandar pro Discord. Se o service de curtidas chamar cada uma, ele vira um ponto que conhece o sistema inteiro. Arquitetura orientada a eventos inverte isso: o service anuncia "aconteceu um match" e quem se interessa reage. CQRS é uma ideia vizinha: separar o modelo que escreve do modelo que lê. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar a diferença entre comandos e eventos, e o que muda quando componentes reagem a eventos;
- reconhecer os custos: consistência eventual, ordem e depuração;
- explicar CQRS e quando separar leitura de escrita compensa.

## O sino da escola

O gancho: quando o sino da escola toca, ninguém vai de sala em sala avisando "acabou a aula". O sino **anuncia um fato**, e cada um reage do seu jeito: os alunos saem, a cantina abre, o porteiro destranca o portão. Quem toca o sino não sabe (nem precisa saber) quem vai reagir. Amanhã a biblioteca também passa a abrir no intervalo, e ninguém mexe no sino.

- **Comando**: uma ordem pra alguém específico. "Envie este e-mail." Quem manda espera que aconteça.
- **Evento**: um fato que já aconteceu, no passado. "Match criado." Quem anuncia não sabe quem escuta.

```ts
// Acoplado: o service conhece e chama todo mundo
async function criarMatch(a: number, b: number) {
  const match = await repo.criarMatch(a, b);
  await notificacoes.avisarMatch(match);
  await ranking.atualizar(a, b);
  await estatisticas.registrar("match");
  await discord.anunciar(match);           // cada novidade = mexer aqui
}

// Orientado a eventos: anuncia o fato; cada interessado assina
async function criarMatch(a: number, b: number) {
  const match = await repo.criarMatch(a, b);
  await eventos.publicar("match.criado", { matchId: match.id, jogadores: [a, b] });
}
// em outros módulos:
eventos.assinar("match.criado", notificacoes.avisarMatch);
eventos.assinar("match.criado", ranking.atualizar);
```

É o padrão Observer em escala de sistema ([[Padrões Comportamentais (Strategy, Observer e Command)]]). Os eventos podem viajar por um emissor em memória, por uma fila ([[Filas e Background Jobs]]) ou por um *broker* de mensagens (RabbitMQ, Kafka) entre serviços.

## O que você ganha, e o que paga

**Ganha**: módulos desacoplados; novidades entram sem mexer em quem publica; falha num assinante (o Discord fora) não derruba a criação do match; cada assinante escala separado.

**Paga**:
- **Consistência eventual**: o match existe, mas o ranking ainda não foi atualizado por alguns segundos ([[Replicação, Sharding e CAP]]).
- **Fluxo escondido**: "o que acontece quando sai um match?" não está mais num lugar só; está espalhado pelos assinantes. Documente os eventos e quem os escuta.
- **Ordem e duplicação**: eventos podem chegar fora de ordem ou duas vezes; os assinantes precisam ser idempotentes.

> [!warning] Erro comum
> Usar eventos pra tudo, inclusive pra coisas que **precisam** acontecer juntas e na hora. "Debitar os créditos" quando o match é criado não é um "interessado opcional": se falhar, o estado fica errado. O que faz parte da mesma regra fica na mesma transação; eventos são pra reações que podem acontecer depois e falhar sozinhas.

## CQRS

CQRS (*Command Query Responsibility Segregation*) é separar o modelo de **escrita** (comandos, que mudam o estado e aplicam as regras) do modelo de **leitura** (consultas, otimizadas pra exibir).

Na prática do dia a dia, isso pode ser bem simples: as escritas passam pelo service com todas as regras, e uma tela pesada (o ranking, o painel de estatísticas) lê de uma **tabela ou view pronta pra leitura**, atualizada por eventos ou por um job:

```text
escrita: curtir → service → tabelas normalizadas (jogadores, curtidas, matches)
                       ↓ evento "match.criado"
leitura:          ranking_por_jogo (uma tabela já agregada, pronta pra exibir)
```

Compensa quando leitura e escrita são muito diferentes (milhares de leituras do ranking pra cada match criado) ou quando a consulta de leitura ficaria pesada demais sobre o modelo de escrita. Na maioria das telas, um modelo só basta. Versões extremas (*event sourcing*: guardar só a lista de eventos e reconstruir o estado a partir deles) existem, mas são raras e complexas.

## Resumo

- Evento é o sino da escola: anuncia um fato, e quem se interessa reage; comando é uma ordem pra alguém.
- Publicar eventos desacopla: novidades assinam sem mexer em quem publica.
- O preço: consistência eventual, fluxo espalhado, ordem e duplicação (assinantes idempotentes).
- O que precisa acontecer junto fica na mesma transação; eventos são pra reações que podem esperar.
- CQRS separa escrita (regras) de leitura (modelos prontos pra exibir); compensa em telas de leitura pesada.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Comando ou evento? (a) "EnviarEmailDeBoasVindas"; (b) "JogadorCadastrado"; (c) "BanirJogador"; (d) "DenunciaRecebida".
2. Liste três reações que poderiam assinar o evento `jogador.banido` no Duos.
3. Por que "debitar créditos ao criar o match" não deveria ser um assinante de evento?
4. Depois de criar um match, o jogador abre o ranking e ainda não aparece com o ponto novo. Isso é bug? Explique.
5. Em que tela do Duos um modelo de leitura separado (CQRS) faria sentido, e por quê?

> [!success]- Gabarito
> 1. (a) comando; (b) evento; (c) comando; (d) evento.
> 2. Encerrar todas as sessões do jogador; esconder o perfil da busca (limpar o cache); notificar os matches dele; registrar na auditoria da moderação.
> 3. Porque faz parte da mesma regra que o match: se falhar, o estado fica inconsistente (match sem débito). Precisa estar na mesma transação.
> 4. Não necessariamente: é a consistência eventual de um ranking atualizado por evento. Vira problema só se o atraso for grande demais pra experiência esperada.
> 5. O ranking ou um painel de estatísticas: muitas leituras, agregações pesadas sobre muitas linhas, e pouca necessidade de estar atualizado ao segundo.

## Me teste

> [!question]- Qual a diferença entre um comando e um evento?
> O comando é uma ordem dirigida a alguém, pra que algo aconteça; o evento é um fato que já aconteceu, anunciado sem saber quem vai reagir.

> [!question]- Qual o principal benefício de uma arquitetura orientada a eventos?
> Desacoplar quem produz um fato de quem reage a ele: novas reações entram sem alterar o código que publica.

> [!question]- O que é CQRS?
> Separar o modelo usado pra escrever (comandos, com as regras) do modelo usado pra ler (consultas, otimizadas pra exibição).

> [!question]- Por que os assinantes de eventos precisam ser idempotentes, como os jobs de [[Filas e Background Jobs]]?
> Porque eventos podem ser entregues mais de uma vez; processar o mesmo evento duas vezes não pode causar efeitos duplicados.

> [!question]+ Qual destas reações ao evento "match criado" pode ficar num assinante assíncrono sem problema?
> - a) Garantir que não exista outro match igual
> - b) Anunciar o match no canal do Discord
> - c) Gravar o próprio match no banco
> - d) Debitar os créditos do match
>
> > [!check]- Resposta
> > **b)** É uma reação que pode atrasar ou falhar sem deixar o sistema inconsistente. As outras fazem parte da própria criação e precisam acontecer juntas, na mesma transação.

## Conexões

**Antes:** [[Object Storage]], [[Filas e Background Jobs]] · **Depois:** [[Clean Architecture e Hexagonal]] · **Relacionados:** [[Padrões Comportamentais (Strategy, Observer e Command)]], [[Monólito e Microsserviços]], [[Replicação, Sharding e CAP]]
