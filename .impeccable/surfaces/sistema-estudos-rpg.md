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
Restrições (do usuário, 2026-11-30): claro; identidade só do Obsidian (não copiar o site); nada de cara de jogo no visual (XP e conquistas continuam funcionando); lateral clara com a cor de cada caderno no lugar do arco-íris.
Revisão (do usuário, 2026-12-07): o visual "grade suíça em linho" ficou seco (tudo com o mesmo peso, quadros iguais, fontes sem graça). Pedido: mais bonito, com cores que diferenciam as coisas. O usuário aprovou o resultado nas notas ("mt melhor") e pediu o mesmo no painel.
Momento memorável: abrir a nota e saber o que é cada bloco pela cor antes de ler (Erro comum vermelho, Me teste violeta, Solução verde).

## Direction contract
THESIS: Caderno colorido: cada tipo de coisa tem uma cor fixa, a mesma nas notas e na ficha, sobre papel claro com cartões brancos arredondados.
OWN-WORLD: Papel #fcfbf8, lateral #f4f2ee, tinta azul-escura #1d2433. Caderno: Programação índigo #4f46e5, Inglês coral #e8590c, Diário âmbar, Templates ardósia. Quadros: abstract índigo, info azul, question violeta, success/check verde, warning vermelho, todo turquesa, tip âmbar. Código em bloco escuro #1e1e2e com sintaxe colorida; código em linha rosa. Plus Jakarta Sans (títulos e interface), Source Sans 3 (texto), JetBrains Mono sem ligaduras. Cantos 6-16px, sombra leve em cartões.
STORY: Quem abre uma nota reconhece cada bloco pela cor; os termos-chave saltam com o marca-texto do negrito; as seções têm o número num selo colorido. Na ficha, cada painel tem a cor do que representa (Próximos âmbar, Revisar violeta, Atividade verde, Trilhas índigo).
FIRST VIEWPORT: Faixa de 5px em degradê na cor do caderno no alto da nota; título 2,6em/800; etiquetas de importância e tempo em pílulas; o quadro índigo "Por que isso importa"; h2 com selo "01" na cor do caderno e traço embaixo. Ficha: faixa do topo branca com o nível num bloco índigo→violeta e XP numa pílula com o mesmo degradê; três colunas de painéis brancos com cabeçalho colorido.
FORM: caderno colorido (cor com significado), refeito a pedido do usuário em 2026-12-07 sobre a grade anterior
FINISH: conferido por prévias renderizadas no Edge headless (nota e ficha); DESIGN.md atualizado na seção "Obsidian: Caderno Colorido"

## Calls in aberto
- Números das seções só no modo leitura (o plugin numera os h2 por pós-processador); no Live Preview o h2 fica com o fio e o quadrado.
