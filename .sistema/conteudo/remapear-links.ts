// Troca links pra tópicos que o Roadmap juntou numa nota só (mapa em mapa-topicos.json).
//   node .sistema/conteudo/remapear-links.ts [pasta|arquivo ...]   (padrão: Programação e Inglês)
// No texto, [[Antigo]] vira [[Novo|Antigo]] (a frase continua igual); [[Antigo|apelido]] vira [[Novo|apelido]].
// Nas propriedades, "[[Antigo]]" vira "[[Novo]]" e itens repetidos da lista somem.
// Não mexe em trilhas (tipo: trilha) nem dentro de blocos de código.

import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..", "..");
const mapa: Record<string, string> = JSON.parse(readFileSync(path.join(import.meta.dirname, "mapa-topicos.json"), "utf8"));

function arquivosMd(p: string): string[] {
  if (!statSync(p).isDirectory()) return p.endsWith(".md") ? [p] : [];
  return readdirSync(p).flatMap((n) => arquivosMd(path.join(p, n)));
}

const LINK = /\[\[([^\]|#\\]+?)(#[^\]|\\]*)?(\\?\|[^\]]*)?\]\]/g;

function trocarCorpo(linha: string): string {
  const tabela = linha.trimStart().startsWith("|");
  return linha.replace(LINK, (todo, alvo: string, _secao: string | undefined, apelido: string | undefined) => {
    const novo = mapa[alvo.trim()];
    if (!novo) return todo;
    if (apelido) return `[[${novo}${apelido}]]`;
    return `[[${novo}${tabela ? "\\|" : "|"}${alvo.trim()}]]`;
  });
}

function trocarPropriedades(linhas: string[]): string[] {
  const out: string[] = [];
  let chave = "";
  const vistos = new Map<string, Set<string>>();
  for (const l of linhas) {
    const kv = l.match(/^([\w-]+):/);
    if (kv) chave = kv[1]!;
    const nova = l.replace(LINK, (todo, alvo: string) => {
      const novo = mapa[alvo.trim()];
      return novo ? `[[${novo}]]` : todo;
    });
    const item = nova.match(/^\s+-\s+(.*)$/);
    if (item) {
      const set = vistos.get(chave) ?? new Set<string>();
      vistos.set(chave, set);
      if (set.has(item[1]!)) continue;
      set.add(item[1]!);
    }
    out.push(nova);
  }
  return out;
}

const alvos = process.argv.slice(2).length ? process.argv.slice(2) : ["Programação", "Inglês"];
let mudados = 0;
for (const arq of alvos.flatMap((a) => arquivosMd(path.resolve(raiz, a)))) {
  const texto = readFileSync(arq, "utf8");
  const crlf = texto.includes("\r\n");
  const linhas = texto.replace(/\r\n/g, "\n").split("\n");
  let fimFm = -1;
  if (linhas[0] === "---") fimFm = linhas.indexOf("---", 1);
  const fm = linhas.slice(0, fimFm + 1);
  if (fm.some((l) => /^tipo:\s*trilha/.test(l))) continue;
  let emCodigo = false;
  const corpo = linhas.slice(fimFm + 1).map((l) => {
    if (/^\s*(>\s*)*(```|~~~)/.test(l)) { emCodigo = !emCodigo; return l; }
    return emCodigo ? l : trocarCorpo(l);
  });
  const novo = [...(fimFm > 0 ? trocarPropriedades(fm) : fm), ...corpo].join("\n");
  const final = crlf ? novo.replace(/\n/g, "\r\n") : novo;
  if (final !== texto) { writeFileSync(arq, final); mudados++; console.log(path.relative(raiz, arq)); }
}
console.log(`${mudados} arquivo(s) atualizado(s).`);
