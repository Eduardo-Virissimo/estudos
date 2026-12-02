// Tipos do "mundo" do plugin. Nada aqui depende do Obsidian: são só dados.

export type Nivel = "escrito" | "praticado" | "projeto";
export const NIVEIS: readonly Nivel[] = ["escrito", "praticado", "projeto"];

/** Quanto o tópico pesa pra primeira vaga (propriedade `importancia` da nota). */
export type Importancia = "alta" | "media" | "baixa";
export const IMPORTANCIAS: readonly Importancia[] = ["alta", "media", "baixa"];

/** Um tópico de uma trilha (uma linha `- [ ] [[Nota]] — descrição`). */
export interface Topico {
  label: string;
  /** Destino do wikilink, como escrito. */
  alvo: string;
  desc: string;
  feito: boolean;
  /** Linha no arquivo da trilha e o texto exato dela (para editar com segurança). */
  linha: number;
  raw: string;
  /** Caminho da nota resolvida, ou null se a nota ainda não existe. */
  caminho: string | null;
  /** Importância escrita na linha da trilha (`— alta · descrição`), ou null. */
  importancia: Importancia | null;
}

/** Uma seção de uma trilha (`# 1️⃣ Ferramentas`). No jogo: uma "região" do mapa. */
export interface Regiao {
  nome: string;
  nivelTitulo: 1 | 2;
  /** Último título `#` acima desta região (ex.: "Estágio 1 · Primeiros passos"). Agrupa regiões `##` no mapa. */
  grupo: string;
  destaque: boolean;
  desc: string;
  topicos: Topico[];
}

/** Uma nota com `tipo: trilha` (ex.: Roadmap de Programação, Inglês...). */
export interface Trilha {
  caminho: string;
  nome: string;
  regioes: Regiao[];
}

/** Uma nota de estudo: qualquer nota com a propriedade `nivel`. */
export interface NotaEstudo {
  caminho: string;
  label: string;
  nivel: Nivel;
  caixa: number;
  revisado: string | null; // YYYY-MM-DD
  /** Região/trilha que aponta para esta nota (se alguma apontar). */
  area: string | null;
  /** O "⏱️ Quanto tempo" da nota (ex.: "1h30"), ou null se ela não tiver. */
  tempo: string | null;
  /** O "🔁 Pra rever" da nota (ex.: "15 min"): o tempo de quem já estudou e só quer revisar. */
  tempoRever: string | null;
  /** Importância da nota (propriedade `importancia`, ou o `foco` antigo convertido). */
  importancia: Importancia | null;
}

export interface Pergunta {
  pergunta: string;
  resposta: string;
  /** Múltipla escolha: alternativas (a, b, c...) e o índice da certa. */
  alternativas?: string[];
  correta?: number;
  caminho: string;
  nota: string;
}

export interface DiaDiario {
  data: string; // YYYY-MM-DD
  caminho: string;
  minutos: number;
}

/** Foto do vault num instante. A interface só lê daqui. */
export interface Snapshot {
  hoje: string;
  trilhas: Trilha[];
  notas: NotaEstudo[];
  perguntas: Pergunta[];
  diario: Map<string, DiaDiario>;
}
