# Conteúdo novo do vault — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um modelo fixo de nota (importância alta/media/baixa, didático, sem emoji) e todas as notas de conteúdo do vault reescritas nele, com plugin, site e um validador acompanhando.

**Architecture:** As regras puras (ler propriedades, ler trilhas, numerar seções, validar uma nota) ficam em TypeScript testável sem Obsidian. O plugin e o site só consomem essas funções. O conteúdo é reescrito por lotes de subagentes que recebem um guia único e passam no validador antes de seguir.

**Tech Stack:** TypeScript rodado direto no Node 24 (`node --test`, sem build), plugin Obsidian (esbuild), gerador do site em `.sistema/site/build.ts`.

**Spec:** `.sistema/specs/2026-11-30-conteudo-novo-design.md` (ler inteiro antes de qualquer tarefa; a seção "Decisões minhas" vale como requisito).

## Global Constraints

- Valores de `importancia`: exatamente `alta`, `media`, `baixa` (sem acento em `media`). Mapeamento do `foco` antigo: essencial→alta, importante→media, bom saber→baixa.
- Propriedades: `tipo`, `importancia`, `tempo`, `revisao`, `pre-requisitos`, `proximo`, `relacionados`, `projeto`, `tags`, `nivel`, `revisado`, `caixa`. Os valores de `nivel`, `revisado` e `caixa` existentes **nunca** mudam.
- Ordem do corpo da nota: `# Título` → `> [!abstract] Por que isso importa` → `**Ao final, você consegue:**` → seções de conteúdo (`##` sem "N.") → `## Resumo` → `## Pratique` → `## Me teste` → (`## Consulta rápida`) → `## Conexões`.
- Nenhum emoji em títulos, texto ou propriedades (exceto quando o emoji é o assunto).
- Leitura (sem Pratique e Me teste): alta 10–15 min, media 6–10, baixa 3–6, a ~150 palavras/min.
- Toda pergunta tem resposta; múltipla escolha no formato que `parsePerguntas` lê; letra certa varia.
- Nenhuma nota é apagada; no máximo 5 notas `tipo: projeto` novas.
- Sem commits: o usuário usa obsidian-git. Cada tarefa termina com testes/validador verdes.
- Ao terminar código do plugin: `npm run build` em `.sistema/estudos-rpg` (typecheck + testes + instala).

## Review Focus

- Nota antiga que ainda tem as linhas "Quanto tempo"/"Pra rever" e não tem as propriedades: o painel continua mostrando o tempo (fallback) — teste em Task 1.
- Trilha com linhas antigas (emoji 🔥📌💤 e ⭐) misturadas com as novas: os tópicos continuam aparecendo e marcando — teste em Task 1.
- Nota sem `## Resumo` (Diário, nota antiga): a numeração das seções continua igual à de hoje — teste em Task 1.
- Pergunta de múltipla escolha cuja explicação não começa com a letra: o validador acusa, porque o painel não saberia corrigir — teste em Task 3.
- Link para nota inexistente que está no Roadmap é aceito; que não está, é erro — teste em Task 3.

---

### Task 1: Regras puras do plugin (propriedades, trilha, numeração)

**Files:**
- Modify: `.sistema/estudos-rpg/src/domain/parse.ts`, `.sistema/estudos-rpg/src/domain/types.ts`
- Test: `.sistema/estudos-rpg/test/domain.test.ts`

**Interfaces:**
- Produces:
  - `type Importancia = "alta" | "media" | "baixa"` e `IMPORTANCIAS: readonly Importancia[]` em `types.ts`.
  - `lerImportancia(fm: Record<string, unknown>): Importancia | null` — aceita `importancia`; se ausente, converte `foco` (essencial/importante/bom saber); qualquer outro valor → null.
  - `tempoDaNota(fm: Record<string, unknown>, texto: string): { tempo: string | null; revisao: string | null }` — propriedades `tempo`/`revisao` primeiro; senão `parseTempo`/`parseTempoRever` do texto.
  - `Topico` ganha `importancia: Importancia | null`; `parseTrilha` tira o prefixo `alta · `/`media · `/`baixa · ` (também `média`) da `desc` e preenche o campo; linhas antigas com 🔥/📌/💤 no começo da desc viram alta/media/baixa e o emoji sai da desc.
  - Região: `destaque` = título termina com `· destaque` **ou** contém ⭐; o nome sai sem o sufixo.
  - `numeroSecao(titulos: { linha: number; nivel: number; texto: string }[], linha: number): string | null` — numera só os h2 antes do primeiro h2 cujo texto é `Resumo`; sem `Resumo`, numera todos os h2 (comportamento atual). Continua null com menos de 2 h2 numeráveis.

- [ ] **Step 1: Testes que falham** em `domain.test.ts`: `lerImportancia({importancia:"alta"})==="alta"`, `lerImportancia({foco:"bom saber"})==="baixa"`, `lerImportancia({importancia:"x"})===null`; `tempoDaNota({tempo:"1h30",revisao:"15 min"},"")` → `{tempo:"1h30",revisao:"15 min"}` e `tempoDaNota({}, "**⏱️ Quanto tempo: cerca de 1h.**")` → `{tempo:"1h",revisao:null}`; `parseTrilha` com `- [ ] [[A]] — alta · faz X` → desc `"faz X"`, importancia `"alta"`, e com `- [x] [[B]] — 📌 🧪 faz Y` → importancia `"media"`, feito true, desc sem emoji; região `## Git · destaque` → nome `"Git"`, destaque true; `numeroSecao` com h2 [A(10), B(20), Resumo(30), Pratique(40)] → A="01", B="02", Resumo=null, Pratique=null. Atualizar os testes atuais de `numeroSecao` pro novo formato (com `texto`).
- [ ] **Step 2:** `cd .sistema/estudos-rpg && npm test` → FAIL nas novas.
- [ ] **Step 3:** Implementar em `parse.ts`/`types.ts` com as assinaturas acima.
- [ ] **Step 4:** `npm test` → PASS; `npm run typecheck` → sem erros (o chamador de `numeroSecao` em `ui/notas.ts` passa `texto: t.heading`).

### Task 2: Plugin e site mostram importância e tempo

**Files:**
- Modify: `.sistema/estudos-rpg/src/vault/indexer.ts`, `src/domain/types.ts` (`NotaEstudo.importancia`), `src/ui/sections.ts` (card de tópico), `src/ui/notas.ts`, `styles.css`
- Modify: `../.obsidian/snippets/estudos-visual.css` (faixa de meta na nota) e cópia em `Configs/obsidian/snippets/`
- Modify: `.sistema/site/build.ts` (função `paginaDeNota`, array `meta`)

**Interfaces:**
- Consumes: `lerImportancia`, `tempoDaNota`, `Topico.importancia` (Task 1).
- Produces: classe CSS `erpg-imp is-alta|is-media|is-baixa` (chip) e bloco `.erpg-meta-nota` no topo da nota em modo leitura.

- [ ] **Step 1:** `indexer.ts` usa `tempoDaNota(fm, texto)` e grava `importancia: lerImportancia(fm)` em `NotaEstudo`.
- [ ] **Step 2:** No card de tópico (`topico()` em `sections.ts`), antes do nível: chip com texto `alta`/`media`/`baixa` (da nota, senão do `Topico.importancia` da trilha). Cores: alta = verde (campo + texto forte), media = ocre, baixa = cinza (`--linho-2`/`--tinta-2`).
- [ ] **Step 3:** Em `notas.ts`, pós-processador: quando o bloco é o primeiro `h1` da nota (`ctx.getSectionInfo(el).lineStart` == linha do primeiro heading de nível 1 no cache), inserir depois do h1 um `div.erpg-meta-nota` com `Importância alta · Estudar 1h30 · Rever 15 min` a partir de `ctx.frontmatter` (só os que existirem; nada se não houver nenhum). Estilo no snippet: linha em grotesca 13px, chip da importância com as mesmas cores do Step 2, fio de 1px embaixo.
- [ ] **Step 4:** Site: no array `meta` de `paginaDeNota`, acrescentar `importância ${p.campos.importancia}` quando válido e trocar "N min de leitura" por `estudar ${p.campos.tempo}` quando houver `tempo`.
- [ ] **Step 5:** `npm run build` no plugin → PASS e instalado; `cd .sistema/site && npm run build` → sem erro; abrir uma página gerada de nota com `importancia` e conferir a linha de meta.

### Task 3: Validador de notas

**Files:**
- Create: `.sistema/conteudo/validar.ts` (CLI), `.sistema/conteudo/regras.ts` (funções puras), `.sistema/conteudo/regras.test.ts`

**Interfaces:**
- Consumes: `parsePerguntas`, `lerImportancia` de `../estudos-rpg/src/domain/parse.ts`.
- Produces: `validarNota(caminho: string, texto: string, contexto: { notasExistentes: Set<string>; topicosDoRoadmap: Set<string> }): string[]` (lista de problemas, vazia = ok). CLI: `node .sistema/conteudo/validar.ts [pasta ou arquivo...]` imprime `caminho: problema` por linha e sai com código 1 se houver problema; sem argumentos, valida `Programação/` e `Inglês/` (ignora `Diário/`, `Templates/`).

Regras (cada uma um teste com uma nota mínima em string):
- frontmatter com `tipo` válido e `importancia` válida (`tipo: trilha` dispensa importância); `tempo` e `revisao` presentes em `nota`/`metodo`/`projeto`.
- `tipo: nota`/`metodo`: seções na ordem dos Global Constraints (Consulta rápida opcional; seções de conteúdo ≥ 2 entre "Ao final" e Resumo; em `metodo`, `## Como aplicar esta semana` no lugar de `## Pratique`); `> [!abstract]` logo depois do h1.
- nenhum emoji (regex `\p{Extended_Pictographic}`) em linhas de título, nas propriedades e fora de blocos de código — reporta a linha.
- `## Me teste`: ≥ 3 perguntas lidas por `parsePerguntas`; ≥ 1 de múltipla escolha com `correta` definida; nenhuma resposta vazia.
- títulos `##` sem prefixo numérico (`/^## \d+\./`).
- wikilinks: alvo existe em `notasExistentes` ou está em `topicosDoRoadmap`; senão erro.
- `tipo: projeto`: seções `O que você vai construir`, `Requisitos`, `Etapas`, `Pronto quando`, `Conexões`.

- [ ] **Step 1:** Escrever `regras.test.ts` com um caso válido e um inválido por regra (inclui os dois itens do Review Focus).
- [ ] **Step 2:** `node --test .sistema/conteudo/` → FAIL.
- [ ] **Step 3:** Implementar `regras.ts` e o CLI `validar.ts` (lê os arquivos, monta `notasExistentes` pelos nomes de arquivo e `topicosDoRoadmap` pelos `[[alvos]]` das notas `tipo: trilha`).
- [ ] **Step 4:** `node --test .sistema/conteudo/` → PASS; `node .sistema/conteudo/validar.ts` roda no vault atual e lista problemas (esperado: quase todas as notas falham — é o ponto de partida).

### Task 4: Modelos e guia de escrita

**Files:**
- Modify: `Templates/Template.md`
- Create: `Templates/Projeto.md`, `.sistema/conteudo/guia.md`

- [ ] **Step 1:** `Template.md` no formato do spec (propriedades + corpo na ordem fixa), com instruções curtas num `%% %%` no topo e placeholders entre `[ ]` (o `parsePerguntas` já ignora perguntas placeholder).
- [ ] **Step 2:** `Projeto.md` com as seções do `tipo: projeto` do spec.
- [ ] **Step 3:** `guia.md`: o brief que todo subagente recebe — critério dos níveis, tamanhos, estilo (copiar "Estilo" e "Decisões" do spec), ritmo das seções, como fazer o desafio (contexto, tarefa, `[!todo] Pronto quando`, `[!tip]- Dica`, `[!success]- Solução` comentada), regras de perguntas, de links e de Consulta rápida, o que preservar da nota antiga (exemplos, pegadinhas, desafios bons, os valores de `nivel`/`revisado`/`caixa`/`projeto`), e o comando do validador que precisa passar.
- [ ] **Step 4:** `node .sistema/conteudo/validar.ts Templates/` não é exigido (placeholders); conferir que `Template.md` abre no Obsidian sem erro de frontmatter (YAML válido).

### Task 5: Piloto (3 notas) — PARA pra aprovação do usuário

**Files:**
- Rewrite: `Programação/03 - TypeScript/Async e Await/Async e Await.md`, `Inglês/02 - Base (A1-A2)/Artigos (a, an, the).md`, uma nota de `Programação/Ideias de Projetos/` (a mais ligada às trilhas).

- [ ] **Step 1:** Reescrever as 3 seguindo `guia.md`.
- [ ] **Step 2:** `node .sistema/conteudo/validar.ts` nos 3 arquivos → sem problemas.
- [ ] **Step 3:** Mostrar ao usuário (caminhos + o que mudou) e **esperar aprovação**. Correções dele entram no `guia.md`/modelo antes da Task 6.

### Task 6: Lotes de reescrita

**Files:** todas as notas de `Programação/` (exceto o Roadmap) e de `Inglês/` (exceto `Inglês.md`), por pasta.

- [ ] **Step 1:** Para cada pasta, despachar subagentes (até 4 em paralelo, ~5 notas cada) com: `guia.md`, `Template.md`/`Projeto.md`, a lista de notas existentes, as notas do lote. Cada um reescreve, roda o validador nos seus arquivos e devolve a lista.
- [ ] **Step 2:** Após cada pasta: `node .sistema/conteudo/validar.ts <pasta>` → sem problemas; ler 1 nota do lote inteira e conferir tom, tamanho e respostas.
- [ ] **Step 3:** Projetos novos (máx. 5) criados quando o subagente aponta uma área grande sem projeto; registrar quais.

### Task 7: Trilhas e fechamento

**Files:** `Programação/00 - Roadmap 🗺️/Roadmap.md` (pasta renomeada pra `00 - Roadmap`), `Inglês/Inglês.md`; memórias do assistente; `Configs/` (backup).

- [ ] **Step 1:** Renomear a pasta (`git mv`); conferir com `grep -rn "Roadmap 🗺️"` em `.sistema/` e no vault que nada referencia o caminho antigo.
- [ ] **Step 2:** Reescrever as trilhas: abertura explicando níveis e ordem, estágios/regiões sem emoji, região em destaque com `· destaque`, linhas `- [ ] [[Nota]] — alta · descrição` com a importância da nota (ou estimada, pra tópico sem nota) e **o `[x]` de cada tópico preservado** (comparar a contagem de `[x]` antes/depois).
- [ ] **Step 3:** `node .sistema/conteudo/validar.ts` no vault inteiro → sem problemas; `npm run build` no plugin e no site → PASS.
- [ ] **Step 4:** Atualizar memórias (`feedback-notas-explicativas`, `feedback-nota-quanto-tempo`, `feedback-me-teste-alternativas`) pro modelo novo; rodar `Configs/backup.ps1`.
