// Valida as notas do vault contra o modelo novo.
//   node .sistema/conteudo/validar.ts                  -> as quatro áreas de estudo
//   node .sistema/conteudo/validar.ts <pasta|arquivo>  -> só esses (caminhos a partir da pasta "estudos")
// Imprime "caminho: problema" por linha e sai com código 1 se achar algum problema.
// E se rodar de outra pasta? Os caminhos são resolvidos a partir da pasta "estudos" (dois níveis acima deste arquivo).

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { lerFrontmatter, validarNota } from "./regras.ts";

const raiz = path.resolve(import.meta.dirname, "..", "..");
const IGNORAR = new Set([".git", ".obsidian", ".sistema", ".impeccable", ".superpowers", "node_modules", "Configs", "graphify-out"]);

function arquivosMd(dir: string): string[] {
  const out: string[] = [];
  for (const nome of readdirSync(dir)) {
    if (IGNORAR.has(nome)) continue;
    const p = path.join(dir, nome);
    if (statSync(p).isDirectory()) out.push(...arquivosMd(p));
    else if (nome.endsWith(".md")) out.push(p);
  }
  return out;
}

const todas = arquivosMd(raiz);
const notasExistentes = new Set(todas.map((p) => path.basename(p, ".md")));
const topicosDoRoadmap = new Set<string>();
for (const p of todas) {
  const texto = readFileSync(p, "utf8");
  if (lerFrontmatter(texto).fm.tipo !== "trilha") continue;
  for (const m of texto.matchAll(/\[\[([^\]|#]+)/g)) topicosDoRoadmap.add((m[1] ?? "").trim().split("/").pop()!);
}

const alvos = process.argv.slice(2).length ? process.argv.slice(2) : ["Programação", "Inglês", "Linguagens", "Oficina"];
const arquivos = alvos.flatMap((a) => {
  const p = path.resolve(raiz, a);
  return statSync(p).isDirectory() ? arquivosMd(p) : [p];
});

let total = 0;
let comProblema = 0;
for (const p of arquivos) {
  const problemas = validarNota(p, readFileSync(p, "utf8"), { notasExistentes, topicosDoRoadmap });
  if (!problemas.length) continue;
  comProblema++;
  total += problemas.length;
  const rel = path.relative(raiz, p).replace(/\\/g, "/");
  for (const x of problemas) console.log(`${rel}: ${x}`);
}
console.log(`\n${arquivos.length} nota(s) conferida(s); ${comProblema} com problema (${total} no total).`);
process.exitCode = comProblema ? 1 : 0;
