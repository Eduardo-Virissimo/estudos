// O plugin ajuda o visual das NOTAS (o CSS fica no snippet do vault, ver Configs/obsidian/snippets):
//  1. Marca cada aba de nota com o caminho do arquivo (data-erpg-caminho), pro CSS pintar
//     a nota com a cor do caderno, do mesmo jeito que pinta a pasta na barra lateral.
//  2. Numera as seções de conteúdo (h2) no modo leitura (data-erpg-n="01"), pro CSS pendurar o número na margem.
//  3. Logo abaixo do título (h1), no modo leitura, põe uma faixa com importância, tempo e revisão
//     tirados das propriedades (que ficam escondidas no documento).
// E se o snippet estiver desligado? Os atributos e a faixa ficam lá sem estilo, mas legíveis.

import { MarkdownView, TFile, type MarkdownPostProcessorContext, type Plugin } from "obsidian";
import { lerImportancia, numeroSecao, tempoDaNota } from "../domain/parse.ts";

const NOME_IMPORTANCIA = { alta: "alta", media: "média", baixa: "baixa" } as const;

export function ligarVisualDasNotas(plugin: Plugin): void {
  const { app } = plugin;

  const marcar = () => {
    app.workspace.iterateAllLeaves((leaf) => {
      if (!(leaf.view instanceof MarkdownView)) return;
      const caminho = leaf.view.file?.path ?? "";
      const el = leaf.view.containerEl;
      if (el.dataset.erpgCaminho !== caminho) el.dataset.erpgCaminho = caminho;
    });
  };
  plugin.registerEvent(app.workspace.on("file-open", marcar));
  plugin.registerEvent(app.workspace.on("layout-change", marcar));
  plugin.registerEvent(app.vault.on("rename", marcar));
  app.workspace.onLayoutReady(marcar);
  plugin.register(() => {
    app.workspace.iterateAllLeaves((leaf) => { delete leaf.view.containerEl.dataset.erpgCaminho; });
  });

  /** Títulos da nota (linha, nível, texto) a partir do cache do Obsidian. */
  const titulosDe = (ctx: MarkdownPostProcessorContext) => {
    const arquivo = app.vault.getAbstractFileByPath(ctx.sourcePath);
    if (!(arquivo instanceof TFile)) return null;
    return (app.metadataCache.getFileCache(arquivo)?.headings ?? []).map((t) => ({ linha: t.position.start.line, nivel: t.level, texto: t.heading }));
  };

  plugin.registerMarkdownPostProcessor((el, ctx) => {
    // Só títulos que são o próprio bloco (não um título dentro de callout ou de nota embutida).
    const h1 = el.querySelector<HTMLElement>(":scope > h1");
    const h2 = el.querySelector<HTMLElement>(":scope > h2");
    const info = (h1 || h2) && ctx.getSectionInfo(el);
    const titulos = info && titulosDe(ctx);
    if (!info || !titulos) return;

    if (h2) {
      const n = numeroSecao(titulos, info.lineStart);
      if (n) h2.dataset.erpgN = n;
    }

    // Faixa de meta: só embaixo do PRIMEIRO h1 da nota, e só se houver alguma propriedade pra mostrar.
    if (h1 && !el.querySelector(".erpg-meta-nota") && titulos.find((t) => t.nivel === 1)?.linha === info.lineStart) {
      const fm = (ctx.frontmatter ?? {}) as Record<string, unknown>;
      const imp = lerImportancia(fm);
      const { tempo, revisao } = tempoDaNota(fm, "");
      if (!imp && !tempo && !revisao) return;
      const faixa = createDiv({ cls: "erpg-meta-nota" });
      if (imp) faixa.createSpan({ cls: `erpg-imp is-${imp}`, text: `importância ${NOME_IMPORTANCIA[imp]}` });
      if (tempo) faixa.createSpan({ cls: "erpg-meta-item", text: `estudar: ${tempo}` });
      if (revisao) faixa.createSpan({ cls: "erpg-meta-item", text: `rever: ${revisao}` });
      h1.insertAdjacentElement("afterend", faixa);
    }
  });
}
