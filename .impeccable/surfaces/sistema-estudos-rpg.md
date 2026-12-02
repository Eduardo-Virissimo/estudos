---
version: 1
slug: "sistema-estudos-rpg"
primary_target: ".sistema/estudos-rpg"
related_targets: ["Configs/obsidian/snippets"]
---

# Obsidian: notas + ficha do plugin estudos-rpg

Escopo: o visual do Obsidian no PC (notas em leitura/edição, barra lateral, abas) e a ficha do plugin estudos-rpg. Não vale pro site do GitHub Pages, que tem o próprio mundo no DESIGN.md.
Modos: notas = Read; ficha do plugin = Operate.
Público e tarefa: uma pessoa estudando no PC, muitas vezes de madrugada; lê notas longas escritas como capítulo, revisa perguntas e acompanha trilhas, XP e sessão na ficha.
Restrições (do usuário, 2026-11-30): claro; identidade nova só do Obsidian (não copiar o site); nada de cara de jogo no visual (XP e conquistas continuam funcionando); lateral clara com a cor de cada caderno no lugar do arco-íris; paleta pedida: verde pastel, marrom, bege.
Momento memorável: o número da seção (01, 02…) pendurado na margem da nota, na cor do caderno.

## Direction contract
THESIS: A nota e a ficha montadas na grade do cartaz suíço: margem com o número da seção, título grande alinhado à esquerda, fios de 2px em tinta marrom. Recusa o tema escuro de console e o "creme com serifa e terracota" genérico: o bege está aqui, mas quem dá a identidade é a grade.
OWN-WORLD: Papel quase branco (#fafaf8) nas notas, lateral e fundo do painel em cinza claro (#efefec), painéis do plugin como cartões brancos com faixa de 4px na cor do painel, tinta marrom-quase-preta (#262320). Cor por caderno: Programação sálvia (#4f6e3e e campo #b9cba9), Inglês madeira (#7a5638), Diário ocre (#8a6420). Grotesca pesada (Schibsted Grotesk 800/900) nos títulos e interface, Literata no texto corrido, JetBrains Mono no código. Blocos de leitura (callout, código, cartão, regiões) de canto vivo; o que se clica tem 2px. Sombra só no que flutua (menus, janelas) e na dica de rolagem do cartão de revisão; nada de gradiente decorativo. Estrutura feita de fios de 2px em tinta e de campos chapados de cor.
STORY: Quem abre uma nota vê de cara em que caderno está (campo de cor no topo e o quadrado na lateral), lê com calma numa coluna de serifa e encontra as seções pelos números na margem. Na ficha, vê nível, XP, o que revisar hoje e o próximo passo de cada trilha, sem nenhum enfeite de jogo.
FIRST VIEWPORT: Lateral cinza-clara com cada caderno marcado por um quadrado de 12px da cor dele e a nota ativa em folha clara com um quadradinho na cor do caderno. Na nota: campo de 8px na cor do caderno colado no alto da aba, título enorme em grotesca 900 alinhado à esquerda (aparece uma vez só), texto em Literata de 17px a cerca de 66 caracteres, e cada h2 com fio de 2px em cima e o número "01" grande na margem esquerda, na cor do caderno. Painel: cartão branco no topo com o nível num bloco verde chapado (número branco), XP numa barra comprida e os números numa linha só; abaixo, cartões brancos com faixa de 4px na cor de cada painel (Próximos ocre, Revisar e Atividade verde, Trilhas madeira) e o ícone de traço nessa cor (números só nas seções da nota, onde ajudam a se achar).
FORM: grade suíça (Estilo Tipográfico Internacional) com a paleta da encadernação copta, pedida pelo usuário; candidato 7 da lista original, refeito na rodada mais segura · seed:8dcff62bd95d754d
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Calls in aberto
- Números das seções só no modo leitura (o plugin numera os h2 por pós-processador); no Live Preview o h2 fica com o fio e o quadrado.
