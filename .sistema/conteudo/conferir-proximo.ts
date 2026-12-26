// Compara a propriedade `proximo` de cada nota existente com o tópico seguinte na trilha.
//   node .sistema/conteudo/conferir-proximo.ts
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { lerFrontmatter } from "./regras.ts";

const raiz = path.resolve(import.meta.dirname, "..", "..");
const walk = (p: string): string[] => readdirSync(p).flatMap((n) => {
  if (n.startsWith(".")) return [];
  const q = path.join(p, n);
  return statSync(q).isDirectory() ? walk(q) : n.endsWith(".md") ? [q] : [];
});
const notas = new Map(walk(raiz).map((p) => [path.basename(p, ".md"), p]));
for (const trilha of ["Programação/00 - Roadmap/Roadmap.md", "Inglês/Inglês.md", "Linguagens/Linguagens.md", "Oficina/Oficina.md"]) {
  const texto = readFileSync(path.join(raiz, trilha), "utf8");
  const topicos = (t: string) => [...t.matchAll(/^- \[[ x]\] \[\[([^\]|]+)/gm)].map((m) => m[1]!.trim());
  const ordem = topicos(texto);
  // Trilha livre: a última nota de cada seção pode não ter próximo, porque as seções são independentes.
  const livre = lerFrontmatter(texto).fm.sequencia === "livre";
  const finais = new Set(livre ? texto.split(/^#{1,2} /m).map((s) => topicos(s).at(-1)) : []);
  ordem.forEach((nome, i) => {
    const p = notas.get(nome);
    if (!p || lerFrontmatter(readFileSync(p, "utf8")).fm.tipo === "projeto") return;
    const atual = (lerFrontmatter(readFileSync(p, "utf8")).fm.proximo ?? "").replace(/^\[\[|\]\]$/g, "");
    const esperado = ordem[i + 1] ?? "";
    if (atual !== esperado && !(atual === "" && finais.has(nome))) console.log(`${nome}: proximo = "${atual}" | trilha diz "${esperado}"`);
  });
}
