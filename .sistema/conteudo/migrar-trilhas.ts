// Roda o migrarTrilha nas notas tipo: trilha do vault, com a importância tirada de cada nota.
//   node .sistema/conteudo/migrar-trilhas.ts
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { lerFrontmatter } from "./regras.ts";
import { migrarTrilha } from "./trilha.ts";

const raiz = path.resolve(import.meta.dirname, "..", "..");
const md = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n);
  if (n.startsWith(".") || n === "node_modules" || n === "Configs") return [];
  return statSync(p).isDirectory() ? md(p) : n.endsWith(".md") ? [p] : [];
});
const arquivos = [...md(path.join(raiz, "Programação")), ...md(path.join(raiz, "Inglês"))];
const importancia = new Map<string, string>();
const trilhas: string[] = [];
for (const p of arquivos) {
  const { fm } = lerFrontmatter(readFileSync(p, "utf8"));
  if (fm.tipo === "trilha") trilhas.push(p);
  if (["alta", "media", "baixa"].includes(fm.importancia ?? "")) importancia.set(path.basename(p, ".md"), fm.importancia!);
}
for (const p of trilhas) {
  const antes = readFileSync(p, "utf8");
  const depois = migrarTrilha(antes, (n) => importancia.get(n) ?? null);
  const x = (t: string) => (t.match(/^\s*- \[[xX]\]/gm) ?? []).length;
  if (x(antes) !== x(depois)) throw new Error(`${p}: contagem de [x] mudou (${x(antes)} → ${x(depois)})`);
  writeFileSync(p, depois);
  console.log(`${path.relative(raiz, p)}: migrada ([x] = ${x(depois)})`);
}
