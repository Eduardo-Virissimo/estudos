# Conteúdo novo do vault: modelo fixo + reescrita de todas as notas (2026-11-30)

## Por quê
O usuário está estressado com o material: cada nota tem um formato, o texto é longo e enjoa, há emoji demais, as notas não usam a organização do Obsidian (propriedades, links, callouts) e não dá pra saber o que é importante. Ele quer um material que **ensine**: didático, gostoso de ler, focado no que se usa no **mercado de trabalho**, com **3 níveis de importância**, desafios curtos que fixam e projetos pros temas grandes, sem deixar dúvida no ar e ligado aos outros tópicos.

## Objetivos
- Um modelo de nota **fixo e previsível**: o leitor sabe onde está cada coisa em qualquer nota.
- **Importância** em toda nota: `alta`, `media` ou `baixa` (única por nota; o que é detalhe dentro de uma nota vai pra um bloco recolhível "Aprofundamento").
- **Todas as notas de conteúdo reescritas** no modelo: Programação (~100, inclusive o Roadmap e as Ideias de Projetos) e Inglês (32).
- Didática: abre com o porquê no trabalho, objetivos claros, explicação → exemplo comentado → erro comum, resumo, prática com critério de pronto e solução, perguntas com resposta, conexões.
- Organização do Obsidian: propriedades tipadas, links de pré-requisito/próximo/relacionados, callouts, tags.
- **Sem emoji** no texto, nos títulos e nas propriedades (só quando o emoji é o assunto).

## Fora do escopo
- Criar notas novas pros ~400 tópicos do Roadmap que ainda não têm nota (é outro projeto; o Roadmap continua listando-os).
- Entradas do Diário (são registro, não conteúdo). O modelo do Diário só perde emoji se tiver.
- O visual (feito hoje; continua igual).

## Anti-objetivos (falhou mesmo "funcionando")
- Virar ficha seca/lista de tópicos: cada seção continua sendo **texto explicativo**, em segunda pessoa, frases curtas, com exemplo.
- Pergunta sem resposta, link quebrado, conceito usado antes de ser explicado (ou sem link pra onde é explicado).
- Conteúdo inventado: fatos técnicos errados, comandos que não funcionam, links não verificados.
- Notas que perdem o que as antigas tinham de bom (exemplos, pegadinhas reais, desafios) só pra caber no molde.

## Abordagens consideradas (escolha do usuário: A)
- **A) Reescrever tudo no modelo novo** (escolhida): resolve "sem padrão" e "enjoa" de uma vez; é a mais longa.
- B) Só reorganizar (texto atual no esqueleto novo): rápida, mas mantém o texto que cansa.
- C) A com curadoria antes (cortar/juntar tópicos fracos): recomendada por mim, recusada; nenhuma nota é apagada sem o usuário pedir.

## O modelo (decidido)

### Propriedades (frontmatter)
| Propriedade | Valores | Quem lê |
|---|---|---|
| `tipo` | `nota` · `projeto` · `trilha` · `metodo` | site, plugin |
| `importancia` | `alta` · `media` · `baixa` | plugin, site, nota |
| `tempo` | texto curto: `1h30` (estudar do zero, inclui prática) | plugin, site |
| `revisao` | texto curto: `15 min` (rever quem já estudou) | plugin, site |
| `pre-requisitos` | lista de `[[links]]` | nota (Conexões) |
| `proximo` | `[[link]]` | nota |
| `relacionados` | lista de `[[links]]` | nota |
| `projeto` | lista de `[[links]]` pra notas `tipo: projeto` que usam o tópico | já existe |
| `tags` | hierárquicas: `programacao/typescript`, `ingles/gramatica` | Obsidian |
| `nivel` | `escrito` · `praticado` · `projeto` (domínio do usuário; XP do plugin) | plugin (já existe; o usuário muda à mão) |
| `revisado`, `caixa` | revisão espaçada | plugin (já existe; não mexer nos valores) |

`foco` sai (vira `importancia`: essencial→alta, importante→media, bom saber→baixa). As linhas em negrito "Quanto focar / Quanto tempo / Pra rever / Onde praticar" saem do corpo: viram propriedades.

### Significado dos níveis (pensando na primeira vaga)
- **alta**: usa toda semana ou cai em entrevista. Pratique até sair sem consultar.
- **media**: aparece com frequência. Entenda bem e pratique uma vez.
- **baixa**: saiba que existe e a ideia; aprofunde quando precisar.

### Corpo da nota (`tipo: nota`), nesta ordem
1. `# Título` (o nome do tópico).
2. `> [!abstract] Por que isso importa` — 2 a 4 frases com uma situação real de trabalho e o que o leitor ganha.
3. `**Ao final, você consegue:**` + 3 objetivos concretos (verbo de ação).
4. Seções `## Título que diz o que se aprende` (2 a 6; sem "N." no título, o plugin numera). Ritmo de cada uma: explicação curta → exemplo comentado (código, frase em inglês, comando) → o erro comum quando houver (`> [!warning] Erro comum`). Detalhe que não é essencial vai em `> [!info]- Aprofundamento: …` (recolhido). Termo de outra nota: explica em uma frase **e** linka.
5. `## Resumo` — 3 a 5 itens; se esquecer tudo, isto fica.
6. `## Pratique` — **Desafio** de 20 a 40 min: contexto, o que fazer, `> [!todo] Pronto quando` (critérios verificáveis), dica em `> [!tip]- Dica` e solução comentada em `> [!success]- Solução`. Em temas grandes, em vez do desafio (ou além dele), aponta o **Projeto** (`[[nota tipo projeto]]`) e qual parte dele usa o tópico. Notas de Inglês podem ter `### Exercícios` antes do desafio, com gabarito recolhido.
7. `## Me teste` — 3 a 6 perguntas, **todas com resposta**: abertas (`> [!question]- …` + resposta) e 1-2 de múltipla escolha no formato que o plugin corrige (`> - a) …` + `> > [!check]- Resposta` / `> > **b)** porquê`). Letra certa varia.
8. (opcional) `## Consulta rápida` — ver Decisões, item 2.
9. `## Conexões` — **Antes:** pré-requisitos · **Depois:** próximo passo · **Relacionados:** e, se houver, **Projeto:**. (Repete as propriedades em texto, pra funcionar no site e no Live Preview.)
(Sem "Minhas anotações": removida a pedido do usuário em 2026-11-30.)

### Outros tipos
- `tipo: projeto` (Ideias de Projetos e projetos de estágio): Por que importa · O que você vai construir · Requisitos (obrigatórios/extras) · Etapas (cada uma com `[[tópicos]]` usados e critério de pronto) · Pronto quando · Como apresentar no portfólio · Conexões.
- `tipo: trilha` (Roadmap de Programação, trilha de Inglês): mantém a estrutura que o plugin lê (`#` estágio, `##` região, `- [ ] [[Nota]] — descrição`); a linha passa a `- [ ] [[Nota]] — alta · descrição` (sem emoji), a abertura explica os níveis e a ordem. O estado `[x]` de cada tópico **é preservado**.
- `tipo: metodo` (Inglês/00 - Método, técnicas): mesmo corpo da nota, Pratique vira "Como aplicar esta semana".

### Estilo (vale pra tudo)
Português do Brasil, segunda pessoa, frases curtas, parágrafos de até 4 linhas, negrito só no conceito-chave, nenhum emoji, código sempre comentado em PT, exemplos de mercado (APIs, CLI, Git em time, entrevista). Nada de "X é…" seco na abertura. Nenhuma dúvida levantada sem resposta. Links só pra notas que existem ou para tópicos do Roadmap (link não resolvido é aceito só se o tópico estiver no Roadmap).

## Mudanças de sistema (decididas)
- **Plugin estudos-rpg**: `tempo`/`revisao` lidos das propriedades (com fallback pras linhas antigas até a reescrita acabar); chip de importância nos cards de tópico; `parseTrilha` reconhece `alta·/media·/baixa·` no começo da descrição e não mostra isso como texto; o pós-processador do modo leitura injeta, no topo da nota, uma **faixa de meta** (importância, tempo, revisão) a partir das propriedades, porque as propriedades ficam escondidas no documento.
- **Site** (`.sistema/site/build.ts`): mostra importância/tempo/revisão na linha de meta a partir das propriedades; confere que renderiza os callouts usados (`abstract`, `info-`, `todo`, `tip-`, `success-`, `warning`).
- **Validador** (script novo em `.sistema/`, rodado com Node): pra cada nota, checa propriedades obrigatórias e valores válidos, seções obrigatórias na ordem, ausência de emoji em títulos/texto, perguntas que o `parsePerguntas` lê com resposta, e links resolvidos (ou presentes no Roadmap). Sai com a lista de problemas por nota.
- **Template** `Templates/Template.md` reescrito; `Templates/Projeto.md` novo.
- Memórias do assistente: "notas como capítulo" e "quanto tempo em toda nota" ficam desatualizadas e são reescritas.

## Processo (decidido)
1. Modelo + validador + ajustes de plugin/site.
2. **Piloto**: 3 notas reescritas (uma de Programação `alta`, uma de Inglês, um projeto) → o usuário aprova ou corrige o modelo.
3. Lotes por pasta, em paralelo com subagentes que recebem o guia de estilo, o modelo, a nota antiga e a lista de notas existentes. Cada lote passa no validador; eu leio uma amostra antes de seguir.
4. Roadmap e trilha de Inglês por último (dependem dos níveis das notas).
5. Commit por lote (o usuário usa obsidian-git; commits só quando ele pedir).

## Decisões minhas (o usuário pode corrigir na aprovação)
1. **Tamanho**: leitura (sem contar Pratique e Me teste) de **10–15 min** em nota `alta`, **6–10 min** em `media`, **3–6 min** em `baixa` (~150 palavras/min, código conta como texto). O piloto calibra; o brief dos subagentes leva esses números.
2. **"Pra consultar depois"** vira `## Consulta rápida`, **opcional**, entre Me teste e Conexões: só a tabela de sintaxe/comandos (em notas de comando ou sintaxe) e no máximo 2 leituras de **documentação oficial** (MDN, docs do TypeScript/Node/Git/Docker, Cambridge Dictionary etc.), com uma frase dizendo por que vale. Nada de blog/vídeo solto.
3. **Projetos novos**: pode criar notas `tipo: projeto` quando uma área grande não tem projeto (ex.: projeto do Estágio 3, um projeto de Inglês), no máximo 5, em `Programação/Ideias de Projetos/` e `Inglês/Projetos/`. Os 8 existentes são reescritos no modelo de projeto.
4. **Trilhas sem emoji**: estágios e regiões sem emoji; região em destaque passa a ser marcada com ` · destaque` no fim do título (o `parseTrilha` reconhece isso no lugar do ⭐); os marcadores 🧪/🧩/🏋️ saem da linha do tópico (a própria nota diz como praticar); as linhas 🎯/✅/🔨 viram texto ("Objetivo:", "Pronto quando:", "Projeto:"). A pasta `00 - Roadmap 🗺️` vira `00 - Roadmap` (o Obsidian atualiza os links).
5. **Números das seções**: os títulos **não** levam "N."; o plugin passa a numerar só as seções de conteúdo, ou seja, os h2 **antes** de `## Resumo` (Resumo, Pratique, Me teste, Consulta rápida, Conexões e Minhas anotações ficam sem número). O visual não muda.
6. **Commits**: eu não faço commit; o obsidian-git continua fazendo os backups automáticos. Se o usuário quiser um commit limpo por lote, ele pede.

## Fica com quem constrói
- Nível de cada nota (decidido nota a nota pelo critério acima; o `foco` atual é o ponto de partida).
- Quantas seções, perguntas e se o tema pede desafio, projeto ou os dois.
- Tempos (`tempo`, `revisao`) recalculados pelo tamanho novo.
- Ordem dos lotes e tamanho de cada um.
