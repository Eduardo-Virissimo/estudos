// Configurações do plugin. Tudo que poderia estar "fixo no código" mora aqui
// e pode ser mudado em Configurações → Painel de Estudos.

export interface XPConfig {
  escrito: number;
  praticado: number;
  projeto: number;
  topico: number;
  diario: number;
  /** XP a cada 10 minutos estudados num dia. */
  dezMinutos: number;
  caixa: number;
}

/** `auto` segue o tema claro/escuro do Obsidian. */
export type Aparencia = "escuro" | "claro" | "auto";
export const APARENCIAS: readonly Aparencia[] = ["escuro", "claro", "auto"];

export interface Settings {
  aparencia: Aparencia;
  /** Abre o painel de estudo quando o Obsidian inicia. */
  abrirAoIniciar: boolean;
  /** Pasta onde ficam as notas do diário (YYYY-MM-DD.md). */
  pastaDiario: string;
  /** Nota usada como modelo do diário. Aceita {{date}}. */
  templateDiario: string;
  /** Pastas ignoradas (templates, rascunhos). Uma por linha. */
  pastasIgnoradas: string[];
  /** Dias até a próxima revisão para cada caixa (índice = caixa). */
  intervalos: number[];
  /** Só entram na revisão notas já estudadas (tópico marcado ou nota praticada). */
  soEstudadas: boolean;
  /** Notas nunca revisadas que entram na fila por dia (0 = sem limite). */
  novasPorDia: number;
  semanasNoCalendario: number;
  /** Minutos que separam as cores do calendário (ex.: [25, 50] = <25, <50, 50+). */
  faixasCalendario: number[];
  /** Meta de minutos por semana (0 = sem meta). */
  metaSemanalMin: number;
  /** Sessão esquecida ligada? Conta no máximo isso (minutos). */
  sessaoMaxMin: number;
  xp: XPConfig;
  titulos: string[];
}

/** Os títulos da versão antiga (tema medieval). Só servem pra reconhecer quem nunca os editou. */
const TITULOS_ANTIGOS = ["Aprendiz", "Escudeiro", "Cavaleiro", "Cavaleiro do Código", "Mago dos Bits", "Arquimago", "Lorde do Terminal", "Lenda do Reino"];

export const DEFAULT_SETTINGS: Settings = {
  aparencia: "escuro",
  abrirAoIniciar: true,
  pastaDiario: "Diário",
  templateDiario: "Templates/Diário.md",
  pastasIgnoradas: ["Templates"],
  intervalos: [0, 1, 3, 7, 14, 30, 60],
  soEstudadas: true,
  novasPorDia: 10,
  semanasNoCalendario: 30,
  faixasCalendario: [25, 50],
  metaSemanalMin: 300,
  sessaoMaxMin: 240,
  // Nota só escrita vale 0: o nível mede estudo, não o tamanho do vault.
  xp: { escrito: 0, praticado: 60, projeto: 120, topico: 10, diario: 15, dezMinutos: 5, caixa: 10 },
  titulos: ["hello, world", "primeiro commit", "branch própria", "pull request aberto", "code review", "merge na main", "deploy em produção", "no ar"],
};

/**
 * Junta o que foi salvo com os padrões.
 * E se a config salva for de uma versão antiga? Campos novos ganham o padrão,
 * campos que não existem mais (ex.: do treino removido) são descartados,
 * e valores com tipo errado são ignorados. Títulos antigos nunca editados viram os novos;
 * se você escreveu os seus, eles ficam.
 */
export function mergeSettings(saved: unknown): Settings {
  const s = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const xpSalvo = (s.xp && typeof s.xp === "object" ? s.xp : {}) as Record<string, unknown>;
  const xp = { ...d.xp };
  for (const k of Object.keys(xp) as (keyof XPConfig)[]) if (typeof xpSalvo[k] === "number") xp[k] = xpSalvo[k] as number;
  // Config da versão 1 (não tinha `aparencia`) com o valor padrão da época: passa pro novo. Valor editado fica.
  if (s.aparencia === undefined && xpSalvo.escrito === 20) xp.escrito = d.xp.escrito;

  const titulos = listaDe(s.titulos, (x): x is string => typeof x === "string" && x.trim() !== "", d.titulos, 1);

  return {
    aparencia: APARENCIAS.includes(s.aparencia as Aparencia) ? (s.aparencia as Aparencia) : d.aparencia,
    abrirAoIniciar: typeof s.abrirAoIniciar === "boolean" ? s.abrirAoIniciar : d.abrirAoIniciar,
    pastaDiario: typeof s.pastaDiario === "string" && s.pastaDiario.trim() ? s.pastaDiario : d.pastaDiario,
    templateDiario: typeof s.templateDiario === "string" ? s.templateDiario : d.templateDiario,
    pastasIgnoradas: Array.isArray(s.pastasIgnoradas) ? s.pastasIgnoradas.filter((x): x is string => typeof x === "string") : d.pastasIgnoradas,
    intervalos: listaDe(s.intervalos, (x): x is number => typeof x === "number" && x >= 0, d.intervalos, 2),
    soEstudadas: typeof s.soEstudadas === "boolean" ? s.soEstudadas : d.soEstudadas,
    novasPorDia: typeof s.novasPorDia === "number" && s.novasPorDia >= 0 ? Math.floor(s.novasPorDia) : d.novasPorDia,
    semanasNoCalendario: typeof s.semanasNoCalendario === "number" ? s.semanasNoCalendario : d.semanasNoCalendario,
    faixasCalendario: listaDe(s.faixasCalendario, (x): x is number => typeof x === "number" && x > 0, d.faixasCalendario, 1).sort((a, b) => a - b),
    metaSemanalMin: typeof s.metaSemanalMin === "number" && s.metaSemanalMin >= 0 ? s.metaSemanalMin : d.metaSemanalMin,
    sessaoMaxMin: typeof s.sessaoMaxMin === "number" && s.sessaoMaxMin >= 1 ? s.sessaoMaxMin : d.sessaoMaxMin,
    xp,
    titulos: titulos.join("|") === TITULOS_ANTIGOS.join("|") ? [...d.titulos] : titulos,
  };
}

function listaDe<T>(v: unknown, valido: (x: unknown) => x is T, padrao: T[], minimo: number): T[] {
  if (!Array.isArray(v)) return [...padrao];
  const ok = v.filter(valido);
  return ok.length >= minimo ? ok : [...padrao];
}
