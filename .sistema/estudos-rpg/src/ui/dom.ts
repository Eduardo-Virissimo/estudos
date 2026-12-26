// Pequenos construtores de interface reaproveitados pelas seções.
// Usam a API do Obsidian (createEl/setIcon), nunca innerHTML com texto de nota.

import { setIcon } from "obsidian";
import type { Aparencia } from "../settings.ts";

/** Marca o elemento com o tema do painel; o CSS troca a paleta. `auto` segue o tema do Obsidian. */
export function vestir(el: HTMLElement, aparencia: Aparencia): void {
  el.dataset.erpgTema = aparencia !== "auto" ? aparencia : document.body.hasClass("theme-dark") ? "escuro" : "claro";
}

export type Variante = "primario" | "secundario" | "discreto";

/** Teclas de atalho da revisão (o FichaView escuta e clica no botão com `data-atalho`). */
export const TECLAS = {
  espaco: { rotulo: "Espaço", aria: "Space" },
  seta: { rotulo: "→", aria: "ArrowRight" },
  "1": { rotulo: "1", aria: "1" },
  "2": { rotulo: "2", aria: "2" },
  a: { rotulo: "A", aria: "A" },
  b: { rotulo: "B", aria: "B" },
  c: { rotulo: "C", aria: "C" },
  d: { rotulo: "D", aria: "D" },
  e: { rotulo: "E", aria: "E" },
} as const;
export type Atalho = keyof typeof TECLAS;

/** Ícone de traço do Lucide (o conjunto que já vem no Obsidian): https://lucide.dev/icons */
export function icone(parent: HTMLElement, nome: string, cls = "erpg-ico"): HTMLElement {
  const span = parent.createSpan({ cls });
  setIcon(span, nome);
  return span;
}

export function botao(
  parent: HTMLElement,
  texto: string,
  onClick: (ev: MouseEvent) => void | Promise<void>,
  opts: { icone?: string; variante?: Variante; titulo?: string; pequeno?: boolean; atalho?: Atalho } = {},
): HTMLButtonElement {
  const attr: Record<string, string> = opts.titulo ? { "aria-label": opts.titulo, title: opts.titulo } : {};
  if (opts.atalho) Object.assign(attr, { "data-atalho": opts.atalho, "aria-keyshortcuts": TECLAS[opts.atalho].aria });
  const b = parent.createEl("button", { cls: `erpg-btn is-${opts.variante ?? "primario"}${opts.pequeno ? " is-sm" : ""}`, attr });
  if (opts.icone) icone(b, opts.icone);
  if (texto) b.createSpan({ text: texto });
  else b.addClass("is-icone");
  if (opts.atalho) b.createSpan({ cls: "erpg-tecla", text: TECLAS[opts.atalho].rotulo, attr: { "aria-hidden": "true" } });
  b.addEventListener("click", async (ev) => {
    if (b.disabled) return;
    b.disabled = true; // evita clique duplo gravando duas vezes
    try { await onClick(ev); } finally { b.disabled = false; }
  });
  return b;
}

/** Painel com moldura: devolve o corpo onde o conteúdo entra. */
export function painel(parent: HTMLElement, iconeNome: string, titulo: string, sub?: string, cls = ""): HTMLElement {
  const sec = parent.createEl("section", { cls: `erpg-painel ${cls}`.trim() });
  const cab = sec.createDiv({ cls: "erpg-painel-cab" });
  icone(cab, iconeNome, "erpg-ico erpg-selo");
  const tt = cab.createDiv({ cls: "erpg-painel-tt" });
  tt.createEl("h2", { text: titulo });
  if (sub) tt.createDiv({ cls: "erpg-painel-sub", text: sub });
  return sec.createDiv({ cls: "erpg-painel-corpo" });
}

export function barra(parent: HTMLElement, fracao: number, cls = "erpg-barra", rotulo?: string): HTMLElement {
  const pct = Math.max(0, Math.min(1, Number.isFinite(fracao) ? fracao : 0)) * 100;
  const b = parent.createDiv({ cls, attr: { role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(pct)), ...(rotulo ? { "aria-label": rotulo } : {}) } });
  b.createDiv({ cls: "erpg-barra-fill" }).style.width = `${pct.toFixed(1)}%`;
  return b;
}

export function vazio(parent: HTMLElement, texto: string, dica?: string): void {
  const v = parent.createDiv({ cls: "erpg-vazio" });
  v.createEl("p", { text: texto });
  if (dica) v.createEl("p", { cls: "erpg-dica", text: dica });
}
