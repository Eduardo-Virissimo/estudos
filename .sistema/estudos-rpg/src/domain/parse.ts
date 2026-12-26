// Leitura do Markdown das notas. Funções puras: recebem texto, devolvem dados.
// O Obsidian não aparece aqui, por isso dá pra testar com `npm test`.

import { IMPORTANCIAS, type Importancia, type Regiao, type Topico } from "./types.ts";

/** O `foco` antigo (🔥 essencial / 📌 importante / 💤 bom saber) virou `importancia`. */
const FOCO_ANTIGO: Record<string, Importancia> = { essencial: "alta", importante: "media", "bom saber": "baixa", "🔥": "alta", "📌": "media", "💤": "baixa" };

function paraImportancia(v: unknown): Importancia | null {
  const s = String(v ?? "").toLowerCase().trim().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return (IMPORTANCIAS as readonly string[]).includes(s) ? (s as Importancia) : null;
}

/** Importância da nota: `importancia` (alta/media/baixa); sem ela, converte o `foco` antigo. Valor estranho → null. */
export function lerImportancia(fm: Record<string, unknown>): Importancia | null {
  if (fm.importancia !== undefined && fm.importancia !== null && fm.importancia !== "") return paraImportancia(fm.importancia);
  return FOCO_ANTIGO[String(fm.foco ?? "").toLowerCase().trim()] ?? null;
}

/**
 * Tempo pra estudar e pra rever: propriedades `tempo`/`revisao` primeiro; sem elas, as linhas antigas
 * em negrito ("Quanto tempo" / "Pra rever"), pra nota ainda não reescrita não perder a informação.
 */
export function tempoDaNota(fm: Record<string, unknown>, texto: string): { tempo: string | null; revisao: string | null } {
  const prop = (v: unknown) => (v === undefined || v === null || String(v).trim() === "" ? null : String(v).trim());
  return { tempo: prop(fm.tempo) ?? parseTempo(texto), revisao: prop(fm.revisao) ?? parseTempoRever(texto) };
}

/** "alta · faz X" → ["alta", "faz X"]; "📌 🧪 faz Y" → ["media", "faz Y"]; sem nível → [null, texto]. */
function importanciaDaDesc(desc: string): [Importancia | null, string] {
  const nova = desc.match(/^(alta|m[eé]dia|baixa)\s*·\s*(.*)$/i);
  if (nova) return [paraImportancia(nova[1]), (nova[2] ?? "").trim()];
  const antiga = desc.match(/^(🔥|📌|💤)/u);
  const semEmoji = desc.replace(EMOJI, "").replace(/\s+/g, " ").trim();
  return [antiga ? FOCO_ANTIGO[antiga[1]!] ?? null : null, antiga ? semEmoji : desc];
}

const EMOJI = /\p{Extended_Pictographic}|️|‍|⃣/gu;

/** "# 1️⃣ Ferramentas ⭐" -> "Ferramentas" */
export function limparTitulo(t: string): string {
  return t.replace(/^(?:[0-9#*]️?⃣\s*)+/u, "").replace(EMOJI, "").replace(/\s+/g, " ").trim();
}

const CHECKBOX = /^\s*-\s\[([ xX])\]\s+(.*)$/;
const WIKILINK = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/;

/**
 * Lê uma trilha: títulos `#`/`##` viram regiões, checklists com wikilink viram tópicos.
 * `resolver` transforma o alvo do link no caminho da nota (ou null se não existe).
 */
export function parseTrilha(texto: string, resolver: (alvo: string) => string | null): Regiao[] {
  const regioes: Regiao[] = [];
  let atual: Regiao | null = null;
  let emFrontmatter = false;
  let emCodigo = false;
  let grupo = "";

  texto.split(/\r?\n/).forEach((linha, i) => {
    if (i === 0 && linha === "---") { emFrontmatter = true; return; }
    if (emFrontmatter) { if (linha === "---") emFrontmatter = false; return; }
    if (/^\s*(```|~~~)/.test(linha)) { emCodigo = !emCodigo; return; }
    if (emCodigo) return;

    const h = linha.match(/^(#{1,2})\s+(.*)$/);
    if (h) {
      // Destaque: "## Git · destaque" (modelo novo) ou o ⭐ das trilhas antigas.
      const bruto = h[2] ?? "";
      const marcado = /\s*·\s*destaque\s*$/i.test(bruto);
      const nome = limparTitulo(bruto.replace(/\s*·\s*destaque\s*$/i, ""));
      const nivelTitulo = (h[1]?.length ?? 1) as 1 | 2;
      if (nivelTitulo === 1) grupo = nome;
      atual = { nome, nivelTitulo, grupo, destaque: marcado || /⭐/.test(bruto), desc: "", topicos: [] };
      regioes.push(atual);
      return;
    }
    if (!atual) return;
    const regiao: Regiao = atual;

    const q = linha.match(/^>\s?(.*)$/);
    if (q) { if (!regiao.desc && !regiao.topicos.length) regiao.desc = (q[1] ?? "").trim(); return; }

    const c = linha.match(CHECKBOX);
    if (!c) return;
    const resto = c[2] ?? "";
    const link = resto.match(WIKILINK);
    if (!link) return;
    const alvo = (link[1] ?? "").trim();
    let label = link[2]?.trim() || alvo.split("/").pop() || alvo;
    if (label.toLowerCase() === "readme") { const p = alvo.split("/"); label = p[p.length - 2] ?? label; }
    const depois = resto.slice(resto.indexOf(link[0]) + link[0].length);
    const traco = depois.search(/[—–-]\s/);
    const [importancia, desc] = importanciaDaDesc((traco >= 0 ? depois.slice(traco + 1) : depois).replace(/[`*_]/g, "").trim());

    const topico: Topico = { label, alvo, desc, feito: (c[1] ?? " ").toLowerCase() === "x", linha: i, raw: linha, caminho: resolver(alvo), importancia };
    regiao.topicos.push(topico);
  });

  return regioes.filter((r) => r.topicos.length > 0);
}

/** Propriedades opcionais da nota de trilha: `ordem`, `sequencia: livre` e `foco`. Valor estranho → padrão. */
export function lerOpcoesTrilha(fm: Record<string, unknown>): { ordem: number; livre: boolean; foco: string | null } {
  const ordem = typeof fm.ordem === "number" && Number.isFinite(fm.ordem) ? fm.ordem : Number.MAX_SAFE_INTEGER;
  const foco = typeof fm.foco === "string" ? fm.foco.trim() : "";
  return { ordem, livre: String(fm.sequencia ?? "").toLowerCase().trim() === "livre", foco: foco || null };
}

export interface PerguntaLida {
  pergunta: string;
  /** Pergunta aberta: a resposta. Múltipla escolha: a explicação (começa com `**b)**`). */
  resposta: string;
  /** Só em múltipla escolha: o texto de cada alternativa, na ordem a, b, c... */
  alternativas?: string[];
  /** Índice da alternativa certa; ausente se a explicação não começar com uma letra válida. */
  correta?: number;
}

const ALTERNATIVA = /^-\s+([a-z])\)\s+(.*)$/;
const juntar = (linhas: string[]) => linhas.join(" ").replace(/\s+/g, " ").trim();

/**
 * Extrai perguntas de callouts `> [!question]- Pergunta` + linhas `> resposta`.
 * Múltipla escolha: linhas `> - a) ...` e a explicação num callout aninhado
 * `> > [!check]- Resposta` / `> > **b)** porque...`.
 * Ignora placeholders do template (`[Pergunta 1...]`).
 */
export function parsePerguntas(texto: string): PerguntaLida[] {
  const out: PerguntaLida[] = [];
  const re = /^> \[!question\][-+]?[ \t]*(.+)\n((?:>.*(?:\n|$))*)/gm;
  const t = texto.replace(/\r\n/g, "\n");
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const pergunta = (m[1] ?? "").trim();
    const corpo = (m[2] ?? "").split("\n").map((l) => l.replace(/^>\s?/, ""));
    const alternativas = corpo.map((l) => l.match(ALTERNATIVA)?.[2]?.trim()).filter((x): x is string => !!x);

    let resposta: string;
    let correta: number | undefined;
    if (alternativas.length) {
      const explicacao = corpo.filter((l) => /^>/.test(l) && !/^>\s?\[!/.test(l)).map((l) => l.replace(/^>\s?/, ""));
      resposta = juntar(explicacao);
      const letra = resposta.match(/^\**([a-z])\)/)?.[1];
      const idx = letra ? letra.charCodeAt(0) - 97 : -1;
      if (idx >= 0 && idx < alternativas.length) correta = idx;
    } else {
      resposta = juntar(corpo);
    }

    if (!pergunta || /^\[.*\]$/.test(pergunta) || !resposta || /^\[.*\]$/.test(resposta)) continue;
    out.push(alternativas.length ? { pergunta, resposta, alternativas, ...(correta !== undefined && { correta }) } : { pergunta, resposta });
  }
  return out;
}

/**
 * Lê o tempo de estudo da nota: a parte em negrito de `**⏱️ Quanto tempo: cerca de 1h30.** Uns 25 min...`.
 * Devolve só o que interessa pra um card ("1h30"), ou null se a nota não tiver a linha.
 * Aceita a linha sem o ⏱️ e sem o "cerca de", pra uma nota escrita à mão não sumir.
 */
export function parseTempo(texto: string): string | null {
  return valorEmNegrito(texto, /^\*\*(?:⏱️?\s*)?Quanto tempo:\s*([^*\n]+?)\s*\*\*/mu);
}

/** Tempo pra rever quem já estudou: `**🔁 Pra rever: cerca de 15 min.** Faça o Me teste...` -> "15 min". */
export function parseTempoRever(texto: string): string | null {
  return valorEmNegrito(texto, /^\*\*(?:🔁\s*)?Pra rever:\s*([^*\n]+?)\s*\*\*/mu);
}

function valorEmNegrito(texto: string, re: RegExp): string | null {
  const t = (texto.match(re)?.[1] ?? "").replace(/^cerca de\s+/i, "").replace(/\.$/, "").trim();
  return t || null;
}

/** Troca `[ ]` por `[x]` (e vice-versa) numa linha. */
export function alternarCheckbox(linha: string): string {
  return /\[[xX]\]/.test(linha) ? linha.replace(/\[[xX]\]/, "[ ]") : linha.replace(/\[ \]/, "[x]");
}

/** Remove a sintaxe de wikilink pra exibir: `[[a|b]]` -> `b`, `[[a]]` -> `a`. */
export function semWikilinks(t: string): string {
  return t.replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2");
}

/**
 * Número da seção (h2) que começa na `linha`, com dois dígitos ("01", "02"…), pela ordem dos h2 da nota.
 * Só as seções de CONTEÚDO ganham número: os h2 antes da primeira seção de fechamento
 * ("Resumo" nas notas; "Pronto quando" nos projetos; "Conexões" em qualquer uma). Elas e o que vem
 * depois ficam sem número. Nota sem nenhuma delas (antiga, diário): numera todos os h2.
 * E se a nota tiver um h2 só? Não numera: "01" sozinho não ajuda a se achar.
 * E se a linha não for um h2 numerável? Devolve null.
 */
const FECHAMENTO = new Set(["resumo", "pronto quando", "conexões"]);

export function numeroSecao(titulos: { linha: number; nivel: number; texto: string }[], linha: number): string | null {
  const todos = titulos.filter((t) => t.nivel === 2).sort((a, b) => a.linha - b.linha);
  const fim = todos.findIndex((t) => FECHAMENTO.has(t.texto.trim().toLowerCase()));
  const h2 = (fim >= 0 ? todos.slice(0, fim) : todos).map((t) => t.linha);
  const i = h2.indexOf(linha);
  return h2.length < 2 || i < 0 ? null : String(i + 1).padStart(2, "0");
}
