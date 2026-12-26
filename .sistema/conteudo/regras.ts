// Regras do modelo de nota (os modelos ficam em Templates/).
// Funções puras: recebem o texto da nota e devolvem a lista de problemas (vazia = nota ok).
// O CLI que lê os arquivos do vault fica em validar.ts.

import { parsePerguntas } from "../estudos-rpg/src/domain/parse.ts";

export interface Contexto {
  /** Nomes (sem .md) de todas as notas do vault, pra conferir os [[links]]. */
  notasExistentes: Set<string>;
  /** Alvos de [[links]] das trilhas: tópicos que ainda não têm nota, mas estão no Roadmap. */
  topicosDoRoadmap: Set<string>;
}

const TIPOS = ["nota", "projeto", "etapa", "trilha", "metodo"];
const IMPORTANCIAS = ["alta", "media", "baixa"];
const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}]/u; // bandeiras são 2 letras regionais
/** Seções fixas depois do conteúdo, na ordem. `null` = opcional. */
const CAUDA_NOTA: [string, boolean][] = [["Resumo", true], ["Pratique", true], ["Me teste", true], ["Consulta rápida", false], ["Conexões", true]];
/** Etapa de um app da Oficina: conteúdo e, no fim, como saber que deu certo. */
const CAUDA_ETAPA: [string, boolean][] = [["Confira", true], ["Me teste", true], ["Conexões", true]];
const SECOES_PROJETO = ["O que você vai construir", "Requisitos", "Etapas", "Pronto quando", "Conexões"];

/** Frontmatter simples (chave: valor e listas com "  - item"). */
export function lerFrontmatter(texto: string): { fm: Record<string, string>; linhasFm: number; corpo: string[] } {
  const linhas = texto.replace(/\r\n/g, "\n").split("\n");
  const fm: Record<string, string> = {};
  if (linhas[0] !== "---") return { fm, linhasFm: 0, corpo: linhas };
  const fim = linhas.indexOf("---", 1);
  if (fim < 0) return { fm, linhasFm: 0, corpo: linhas };
  let chave = "";
  for (const l of linhas.slice(1, fim)) {
    const kv = l.match(/^([\w-]+):\s*(.*)$/);
    if (kv) { chave = kv[1]!; fm[chave] = (kv[2] ?? "").trim().replace(/^["']|["']$/g, ""); continue; }
    const item = l.match(/^\s+-\s+(.*)$/);
    if (item && chave) fm[chave] = `${fm[chave] ? `${fm[chave]}\n` : ""}${item[1]}`;
  }
  return { fm, linhasFm: fim + 1, corpo: linhas.slice(fim + 1) };
}

/** Linhas fora de blocos de código (com o número da linha no arquivo, a partir de 1). */
function foraDeCodigo(corpo: string[], deslocamento: number): { n: number; texto: string }[] {
  const out: { n: number; texto: string }[] = [];
  let emCodigo = false;
  corpo.forEach((texto, i) => {
    // A cerca pode estar dentro de callout ("> ```ts" na Solução), com um ou mais ">".
    if (/^\s*(>\s*)*(```|~~~)/.test(texto)) { emCodigo = !emCodigo; return; }
    if (!emCodigo) out.push({ n: i + deslocamento + 1, texto });
  });
  return out;
}

const semCodigoEmLinha = (t: string) => t.replace(/`[^`]*`/g, "");

export function validarNota(caminho: string, texto: string, ctx: Contexto): string[] {
  const erros: string[] = [];
  const { fm, linhasFm, corpo } = lerFrontmatter(texto);
  const tipo = fm.tipo ?? "";

  if (!TIPOS.includes(tipo)) erros.push(`tipo ausente ou inválido ("${tipo}"); use ${TIPOS.join(", ")}`);
  if (tipo !== "trilha") {
    if (!IMPORTANCIAS.includes(fm.importancia ?? "")) erros.push(`importancia ausente ou inválida ("${fm.importancia ?? ""}"); use alta, media ou baixa`);
    if (!fm.tempo) erros.push("propriedade tempo ausente");
    if (!fm.revisao) erros.push("propriedade revisao ausente");
  }

  // Emoji: nas propriedades e no texto (fora de código).
  texto.replace(/\r\n/g, "\n").split("\n").slice(0, linhasFm).forEach((l, i) => { if (EMOJI.test(l)) erros.push(`emoji nas propriedades, linha ${i + 1}`); });
  const linhas = foraDeCodigo(corpo, linhasFm);
  for (const { n, texto: l } of linhas) if (EMOJI.test(semCodigoEmLinha(l))) erros.push(`emoji na linha ${n}`);

  // Títulos
  const h2 = linhas.filter((l) => /^## /.test(l.texto)).map((l) => ({ n: l.n, nome: l.texto.slice(3).trim() }));
  for (const h of h2) if (/^\d+\./.test(h.nome)) erros.push(`título numerado na linha ${h.n} ("${h.nome}"); o plugin numera sozinho`);

  if (tipo === "nota" || tipo === "metodo" || tipo === "etapa") erros.push(...estruturaDeNota(linhas, h2, tipo));
  if (tipo === "nota" && /(^|[\\/])(Programação|Linguagens)[\\/]/.test(caminho)) erros.push(...ondeFazer(linhas));
  if (tipo === "projeto") for (const s of SECOES_PROJETO) if (!h2.some((h) => h.nome === s)) erros.push(`seção "## ${s}" ausente (projeto)`);
  if (tipo === "nota" || tipo === "metodo" || tipo === "etapa") erros.push(...meTeste(corpo.join("\n")));

  // Links
  for (const { texto: l } of linhas) {
    // Dentro de tabela o apelido vem como [[Nota\|apelido]]: a barra invertida não faz parte do nome.
    for (const m of semCodigoEmLinha(l).matchAll(/(!?)\[\[([^\]|#]+?)\\?(?:#[^\]|]*)?\\?(?:\|[^\]]*)?\]\]/g)) {
      const alvo = (m[2] ?? "").trim();
      if (m[1] && /\.(png|jpe?g|gif|svg|webp|pdf)$/i.test(alvo)) continue;
      const nome = alvo.split("/").pop()!.replace(/\.md$/, "");
      if (!ctx.notasExistentes.has(nome) && !ctx.topicosDoRoadmap.has(nome)) erros.push(`link pra nota que não existe nem está no Roadmap: [[${alvo}]]`);
    }
  }
  return [...new Set(erros)];
}

function estruturaDeNota(linhas: { n: number; texto: string }[], h2: { n: number; nome: string }[], tipo: string): string[] {
  const erros: string[] = [];
  const iTitulo = linhas.findIndex((l) => /^# /.test(l.texto));
  if (iTitulo < 0) return ["título (# ...) ausente"];
  // Pula linhas vazias e o bloco de instruções %% ... %% do modelo (comentário do Obsidian).
  let emComentario = false;
  const depois = linhas.slice(iTitulo + 1).find((l) => {
    const t = l.texto.trim();
    if (t === "%%") { emComentario = !emComentario; return false; }
    return !emComentario && t !== "";
  });
  if (!depois || !/^> \[!abstract\]/.test(depois.texto)) erros.push('"> [!abstract] Por que isso importa" deve vir logo depois do título');
  const ao = linhas.find((l) => l.texto.trim() === "**Ao final, você consegue:**");
  if (!ao) erros.push('linha "**Ao final, você consegue:**" ausente');

  const cauda = tipo === "etapa" ? CAUDA_ETAPA : CAUDA_NOTA.map(([nome, obrig]) => [nome === "Pratique" && tipo === "metodo" ? "Como aplicar esta semana" : nome, obrig] as const);
  const primeira = cauda[0]![0]; // "Resumo" nas notas, "Confira" nas etapas
  const iResumo = h2.findIndex((h) => h.nome === primeira);
  if (iResumo < 0) return [...erros, `seção "## ${primeira}" ausente`];
  if (iResumo < 2) erros.push(`poucas seções de conteúdo antes de ${primeira} (${iResumo}); o mínimo é 2`);
  if (ao && h2[0] && ao.n > h2[0].n) erros.push('"**Ao final, você consegue:**" deve vir antes da primeira seção');

  // Depois dela: exatamente a cauda, na ordem (as opcionais podem faltar).
  const resto = h2.slice(iResumo).map((h) => h.nome);
  let j = 0;
  for (const [nome, obrig] of cauda) {
    if (resto[j] === nome) { j++; continue; }
    if (obrig) erros.push(`seção "## ${nome}" ausente ou fora de ordem (esperado: ${cauda.filter(([, o]) => o).map(([n]) => n).join(", ")})`);
  }
  if (j < resto.length) erros.push(`seções sobrando depois de ${primeira}: ${resto.slice(j).join(", ")}`);
  return erros;
}

/**
 * Em Programação e Linguagens, a primeira linha do Pratique diz onde fazer o desafio (regra no README:
 * repositório de estudos em praticas/, laboratório ~/lab, repositório próprio do projeto ou na ferramenta).
 */
function ondeFazer(linhas: { n: number; texto: string }[]): string[] {
  const i = linhas.findIndex((l) => l.texto.trim() === "## Pratique");
  if (i < 0) return []; // a falta do Pratique já é acusada na estrutura
  const primeira = linhas.slice(i + 1).find((l) => l.texto.trim() !== "");
  if (!primeira || !primeira.texto.startsWith("**Onde fazer:**")) {
    return ['Pratique: a primeira linha deve ser "**Onde fazer:** ..." (repositório de estudos em praticas/, laboratório ~/lab, repositório próprio ou na ferramenta; ver README)'];
  }
  return [];
}

function meTeste(texto: string): string[] {
  const m = texto.match(/^## Me teste\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  if (!m) return [];
  const secao = m[1] ?? "";
  const lidas = parsePerguntas(secao);
  const escritas = (secao.match(/^> \[!question\]/gm) ?? []).length;
  const erros: string[] = [];
  if (escritas > lidas.length) erros.push(`Me teste: ${escritas - lidas.length} pergunta(s) sem resposta (ou com placeholder)`);
  if (lidas.length < 3) erros.push(`Me teste: só ${lidas.length} pergunta(s); o mínimo é 3`);
  const multiplas = lidas.filter((p) => p.alternativas?.length);
  if (!multiplas.length) erros.push("Me teste: falta pelo menos 1 pergunta de múltipla escolha");
  for (const p of multiplas) if (p.correta === undefined) erros.push(`Me teste: múltipla escolha sem letra certa na resposta ("${p.pergunta.slice(0, 50)}"); comece a explicação com **x)**`);
  return erros;
}
