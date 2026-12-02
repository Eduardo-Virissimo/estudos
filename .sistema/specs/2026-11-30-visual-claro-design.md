# Visual claro do Obsidian: "grade suíça em linho" (2026-11-30)

## Por quê
O tema antigo (azul-marinho de console, fonte pixel, neon por nível de título) cansava pra ler por muito tempo.

## O que o usuário decidiu
- Claro, e uma identidade **só do Obsidian** (o site do GitHub Pages continua com o mundo dele, no DESIGN.md).
- **Nada de cara de jogo** no visual: XP e conquistas continuam funcionando, sem fonte pixel e sem ícones pixel.
- Lateral clara, com a **cor de cada caderno** no lugar das pastas em arco-íris.
- Direção (rodada do Impeccable): estrutura do **Cartaz Suíço** com as cores da **Encadernação à mostra** (verde-sálvia, madeira, linho bege).

## Abordagens consideradas
1. Levar o visual do site pro Obsidian: recusado pelo usuário (quer identidade própria).
2. Rodada de direções do Impeccable: Cartaz Suíço (sorteado), Fichário de estudo, Encadernação à mostra, Obsidian claro padrão. O usuário pediu a mistura Suíço + paleta da Encadernação e escolheu essa.

## Como ficou
- Contrato da direção: `.impeccable/surfaces/sistema-estudos-rpg.md`.
- Notas e interface: `.obsidian/snippets/estudos-visual.css` (backup em `Configs/obsidian/snippets/`). Tema base do Obsidian claro, sem AnuPpuccin.
- Ficha do plugin: `.sistema/estudos-rpg/styles.css`; ícones Lucide (`src/ui/dom.ts`).
- O plugin marca cada aba de nota com o caminho (`data-erpg-caminho`) e numera os h2 no modo leitura (`data-erpg-n`), em `src/ui/notas.ts`; a regra da numeração é testada (`numeroSecao`).
