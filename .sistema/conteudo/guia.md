# Guia de escrita das notas (modelo novo)

Este é o brief de quem reescreve uma nota do vault. Leia inteiro antes de começar. O modelo está em
`Templates/Template.md` (nota) e `Templates/Projeto.md` (projeto). A decisão completa está em
`.sistema/specs/2026-11-30-conteudo-novo-design.md`.

## Pra quem você escreve

Uma pessoa formada em ADS que quer a **primeira vaga** como dev (TypeScript, React, Node) e precisa de inglês pro trabalho.
Ela sabe o básico de programação, aprende fazendo e se estressa com material longo, bagunçado e cheio de emoji.
Ela quer: o que **se usa no mercado**, bem explicado, gostoso de ler, com prática curta que fixa e projeto pros temas grandes.

O teste de cada parágrafo: **isso ensina algo que ela vai usar, de um jeito que dá vontade de continuar lendo?** Se não, corte.

## Propriedades (frontmatter)

```yaml
---
tipo: nota            # nota · projeto · trilha · metodo
importancia: alta     # alta · media · baixa (sem acento)
tempo: 1h30           # estudar do zero, contando a prática
revisao: 15 min       # rever quem já estudou (10 a 25 min)
pre-requisitos:
  - "[[Promises]]"
proximo: "[[Generics]]"
relacionados:
  - "[[Event Loop]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/typescript
nivel: escrito        # NÃO MUDE: copie da nota antiga
revisado: 2026-11-20  # NÃO MUDE: copie da nota antiga (pode estar vazio)
---
```

- **Copie sem mudar** `nivel`, `revisado`, `caixa` e `projeto` da nota antiga (são o progresso do usuário). Se a nota antiga não tiver `nivel`, use `escrito`.
- **Apague** `foco`. Ele vira `importancia`: essencial→`alta`, importante→`media`, bom saber→`baixa`. Ajuste se a nova avaliação for diferente (critério abaixo).
- `tempo` = minutos de leitura + prática + Me teste (1 min por pergunta). Escreva como `45 min`, `1h`, `1h30`.
- `revisao` = Me teste + reler o Resumo + ~1/4 da leitura. Arredonde pra 5 min, entre 10 e 25 min.
- Links nas propriedades vão **entre aspas**: `"[[Nota]]"`. Só links que existem (ver "Links").
- Tags: `programacao/<area>` (ferramentas, fundamentos, typescript, git, estruturas-de-dados, algoritmos, complexidade, devops, projetos) ou `ingles/<area>` (metodo, tecnicas, base, programacao).

## Importância (pensando na primeira vaga)

- **alta**: usa toda semana ou cai em entrevista. Pratique até sair sem consultar.
- **media**: aparece com frequência. Entenda bem e pratique uma vez.
- **baixa**: saiba que existe e a ideia; aprofunde quando precisar.

**Tamanho da leitura** (sem contar Pratique e Me teste; ~150 palavras por minuto; código conta):
Isso é um **teto**, não uma meta: alta **até 15 min** (~2200 palavras), media **até 10 min** (~1500), baixa **até 6 min** (~900). Se o tema couber em menos, melhor: as notas de amostra ficaram em ~8 min (alta) e ~5 min (media).
Se a nota antiga era maior, **corte**: o que é detalhe vai pra um `[!info]- Aprofundamento` curto ou sai.

## Corpo da nota (`tipo: nota`), nesta ordem exata

1. `# Título` — o nome do tópico (igual ao nome do arquivo).
2. `> [!abstract] Por que isso importa` — 2 a 4 frases. Uma situação **real de trabalho** (um PR revisado, um bug em produção, uma pergunta de entrevista, uma reunião em inglês) e o que a pessoa ganha. Nada de "X é...".
3. `**Ao final, você consegue:**` + 3 itens com verbo de ação concreto ("ler um stack trace e achar a linha que quebrou", não "entender erros").
4. **2 a 6 seções de conteúdo** `## Título que diz o que se aprende` (sem número: o plugin numera). Cada seção, no ritmo:
   - **explicação** curta (o porquê antes do como; analogia só se ajudar de verdade);
   - **exemplo comentado** (código com comentários em português; em Inglês, frases com tradução);
   - **o que o exemplo mostrou**, em 1-2 frases;
   - `> [!warning] Erro comum` quando houver um erro que a pessoa cometeria de verdade (mensagem de erro real, se tiver).
   - Detalhe que dá pra pular: `> [!info]- Aprofundamento: assunto` (recolhido).
5. `## Resumo` — 3 a 5 itens. O primeiro é o que ela deve lembrar se esquecer todo o resto.
6. `## Pratique` — ver abaixo. (Em `tipo: metodo`, o título é `## Como aplicar esta semana`.)
7. `## Me teste` — ver abaixo.
8. `## Consulta rápida` — **opcional**: só em nota de comando/sintaxe (tabela) e/ou até 2 links de **documentação oficial** (MDN, typescriptlang.org, nodejs.org, git-scm.com, docs.docker.com, Cambridge Dictionary...), cada um com uma frase dizendo por que vale. Nada de blog ou vídeo.
9. `## Conexões` — uma linha: `**Antes:** [[...]] · **Depois:** [[...]] · **Relacionados:** [[...]]` e, se houver, `· **Projeto:** [[...]]`. Mesmos links das propriedades.

Não existe seção "Minhas anotações" (o usuário não usa; o validador acusa se aparecer).

Nenhuma outra seção `##` fora dessa lista. Subseções `###` dentro das seções de conteúdo e do Pratique são permitidas.

## Estilo

- Português do Brasil, segunda pessoa ("você"), tom de colega experiente explicando no café.
- Frases curtas. Parágrafos de **até 4 linhas**. Lista só quando são itens de verdade, não pra picotar raciocínio.
- **Negrito** só no conceito-chave de cada parágrafo (no máximo 1-2 por parágrafo).
- **Nenhum emoji**, em lugar nenhum (o validador acusa). Nem nos títulos, nem em listas, nem em callouts.
- Exemplos de **mercado**: API REST, CLI, Git em time, revisão de código, deploy, entrevista técnica, e-mail/reunião em inglês.
- Use um **exemplo que volta**: um caso do começo que a nota vai resolvendo (ex.: o gerenciador de tarefas).
- Toda nota tem um **gancho**: uma imagem concreta que carrega a ideia central e não desgruda (a pilha de pratos e o Ctrl+Z em Pilhas; o porteiro em Middleware; a nota fiscal em Logs). Ele aparece na primeira seção de conteúdo e **volta no primeiro item do Resumo**. Uma imagem só, bem escolhida, vale mais que três analogias soltas.
- **Direto ao ponto**: comece cada seção pelo que se faz, não pela história do conceito. Se dá pra dizer em uma frase, diga em uma.
- **Nenhuma dúvida no ar**: se o texto levanta uma pergunta ("e se o arquivo não existir?"), responde ali mesmo.
- Termo que tem nota própria: explique em uma frase **e** linke (`[[Promises]]`) na primeira vez.
- Nada inventado: comandos e código precisam funcionar como escritos (TypeScript 5, Node 22+, ESM, Git 2.4x). Se não tiver certeza de um detalhe, não escreva o detalhe.

## Pratique

**Desafio ou exercícios?** Desafio prático só onde ele rende: tema de importância **alta**, ou **media** que se usa com as mãos (ferramenta, código, comando). Tema **baixa**, ou teórico (conceito de sistemas, história, princípio sem código próprio), leva só `### Exercícios`: 4 a 8 itens curtos (prever a saída, achar o erro, escolher entre opções, explicar em uma frase, completar), com `> [!success]- Gabarito` no fim. Nesse caso, a primeira linha é `**Onde fazer:** no papel ou de cabeça; não sobra código.` (ou `praticas/<pasta>/` se os exercícios rodam código).

**Desafio** de 20 a 40 min, em texto: o contexto (realista) e o que fazer. Em nota de Programação, a **primeira linha** do Pratique é `**Onde fazer:**`, dizendo um destes quatro lugares (o validador acusa se faltar):

| Lugar | Quando | Como escrever |
|---|---|---|
| Repositório de estudos | Exercício de 1 sessão, poucos arquivos, que roda com o TypeScript de `praticas/` (`npx tsx`). É o padrão: na dúvida, é aqui. | `**Onde fazer:** no repositório de estudos, em praticas/<pasta>/.` |
| Laboratório | O exercício cria um repositório Git próprio, instala pacotes só dele (`npm init`/`npm install`, Composer), usa Docker, ou é pra quebrar de propósito. | `**Onde fazer:** num laboratório descartável, em ~/lab/<pasta>, fora do repositório de estudos (<motivo>).` |
| Repositório próprio | Faz parte de um projeto: outras notas continuam dele, você vai usar no dia a dia ou vai pro portfólio. | `**Onde fazer:** no repositório próprio <nome> (projeto [[<Projeto>]]).` |
| Na ferramenta | Não sobra código: navegador, app, papel, configuração do sistema. | `**Onde fazer:** no Postman; não sobra código pra guardar.` |

Na nota, os caminhos e nomes de repositório vão entre crases. Use `<pasta>` curta, sem acento nem espaço (`funcoes`, `quiz`, `ordenacao`), e o mesmo caminho no texto do desafio. O motivo do laboratório vai entre parênteses, numa frase. Regra completa e exemplos: seção "Onde fazer os desafios e projetos" do `README.md`.

```markdown
**Onde fazer:** no repositório de estudos, em `praticas/quiz/`.

**Desafio (30 min).** Contexto e tarefa.

> [!todo] Pronto quando
> - critério que dá pra verificar (rodar X mostra Y)

> [!tip]- Dica
> Um empurrão sem entregar.

> [!success]- Solução
> ```ts
> // solução completa e comentada
> ```
> Por que funciona e qual o erro mais comum.
```

- Em tema grande (importância alta com muita coisa), **além** do desafio, aponte o projeto: "No [[Gerenciador de Tarefas no Terminal]], a etapa X usa isto: ..." (só projetos que existem).
- Inglês: antes do desafio, pode ter `### Exercícios` (5 a 10 itens) com gabarito em `> [!success]- Gabarito`.

## Me teste

3 a 6 perguntas, **todas com resposta**. Abertas na maioria (tirar da cabeça fixa mais) e **1 ou 2 de múltipla escolha** nas pegadinhas, neste formato exato (é o que o painel corrige):

```markdown
> [!question]- Pergunta aberta?
> Resposta completa, em 1 a 4 frases.

> [!question]+ Pergunta de múltipla escolha?
> - a) erro comum de verdade
> - b) a certa
> - c) outra confusão comum
> - d) outra confusão comum
>
> > [!check]- Resposta
> > **b)** Por que a b) está certa e por que a confusão mais comum está errada.
```

- A letra certa **varia** entre as perguntas (não seja sempre a b).
- Quando a nota tem pré-requisito, **uma** pergunta puxa um conceito dele aplicado ao tema novo (ex.: em Vitest, "por que uma função pura é fácil de testar?"). É revisão espaçada sem você perceber.
- A explicação da múltipla escolha **começa** com a letra em negrito: `**c)**`.
- Pergunta nunca exige algo que a nota não ensinou.

## Links

- Só pra notas que **existem** (a lista vem no seu brief) ou pra tópicos que estão no Roadmap (o validador sabe quais são).
- `[[Nota]]` ou `[[Nota#Seção|texto]]`. Sem caminho de pasta.

## O que preservar da nota antiga

Leia a nota antiga **inteira** antes de escrever. Preserve:
- os valores de `nivel`, `revisado`, `caixa`, `projeto`;
- os **bons exemplos**, analogias que funcionam, pegadinhas reais, mensagens de erro, o desafio (se for bom) e as perguntas boas (reescritas no formato);
- o conteúdo técnico correto. **Corrija** o que estiver errado ou desatualizado.

Descarte: emoji, as linhas "Quanto focar / Quanto tempo / Pra rever / Onde praticar", seções vazias, enrolação, repetição, "Minhas anotações" preenchidas com placeholder.
Se a nota antiga tiver texto **real** do usuário em "Minhas anotações" (não placeholder), avise no seu relatório em vez de copiar: a seção não existe mais.

## Projetos (`tipo: projeto`)

Use `Templates/Projeto.md`: Por que isso importa · O que você vai construir · Requisitos (obrigatórios/extras, como checklist) · Etapas (`###` por etapa, com os `[[tópicos]]` usados e "Pronta quando") · Pronto quando · Como mostrar no portfólio · Conexões.
Preserve a ideia e o escopo do projeto antigo; deixe-o realista pra alguém júnior terminar.

## Antes de entregar

1. Rode `node .sistema/conteudo/validar.ts "<caminho da nota>"` (a partir da pasta `estudos`) e corrija até **não sobrar nenhum problema**.
2. Confira o tamanho da leitura contra a importância.
3. Releia como a leitora: tem alguma dúvida no ar? algum termo sem explicação? algum parágrafo que enjoa? Conserte.
