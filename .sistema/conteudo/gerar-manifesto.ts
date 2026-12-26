// Gera o manifesto das notas que faltam: lê as trilhas (Roadmap e Inglês) na ordem e, pra cada tópico sem nota,
// diz em que pasta criar, a importância, a descrição, a nota anterior e a próxima (ordem da trilha).
//   node .sistema/conteudo/gerar-manifesto.ts > manifesto.json
// E se aparecer uma região nova no Roadmap? Ela precisa de uma pasta em PASTAS; o script avisa e para.

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..", "..");

/** Região da trilha (título ##) -> pasta onde as notas dela ficam. */
const PASTAS: Record<string, string> = {
  "Ferramentas": "Programação/01 - Ferramentas",
  "Clean Code": "Programação/09 - Clean Code",
  "Debugging": "Programação/10 - Debugging",
  "Tratamento de Erros": "Programação/11 - Tratamento de Erros",
  "Orientação a Objetos": "Programação/12 - Orientação a Objetos",
  "Testes de Software": "Programação/13 - Testes",
  "Design de Software": "Programação/14 - Design de Software",
  "HTTP e APIs": "Programação/15 - HTTP e APIs",
  "Formatos de Dados": "Programação/16 - Formatos de Dados",
  "Front-end": "Programação/17 - Front-end",
  "React": "Programação/18 - React",
  "Construindo uma API": "Programação/19 - Construindo uma API",
  "Banco de Dados": "Programação/20 - Banco de Dados",
  "Segurança": "Programação/21 - Segurança",
  "Autenticação e Autorização": "Programação/22 - Autenticação e Autorização",
  "DevOps": "Programação/23 - DevOps",
  "Observabilidade": "Programação/24 - Observabilidade",
  "Engenharia de Software": "Programação/25 - Engenharia de Software",
  "Programação Funcional": "Programação/26 - Programação Funcional",
  "Concorrência": "Programação/27 - Concorrência",
  "Arquitetura de Software": "Programação/28 - Arquitetura de Software",
  "Conceitos de Sistemas": "Programação/29 - Conceitos de Sistemas",
  "Sistemas Operacionais": "Programação/30 - Sistemas Operacionais",
  "Redes": "Programação/31 - Redes",
  "Fundamentos da Computação": "Programação/32 - Fundamentos da Computação",
  "Arquitetura de Computadores": "Programação/33 - Arquitetura de Computadores",
  "Compiladores": "Programação/34 - Compiladores",
  "IA no Desenvolvimento": "Programação/35 - IA no Desenvolvimento",
  "Construindo com IA": "Programação/36 - Construindo com IA",
  "Matemática": "Programação/37 - Matemática",
  "Soft Skills": "Programação/38 - Soft Skills",
  "Carreira": "Programação/39 - Carreira",
  "Gramática que mais aparece": "Inglês/03 - Independente (B1)",
  "Habilidades": "Inglês/03 - Independente (B1)",
  "Soar natural": "Inglês/04 - Fluência (B2+)",
  "Estruturas avançadas": "Inglês/04 - Fluência (B2+)",
  "Falar no trabalho": "Inglês/05 - Inglês para Programação",
};

/** Programação usa Pasta/Nota/Nota.md; Inglês usa Pasta/Nota.md. */
const caminhoDa = (pasta: string, nome: string) =>
  pasta.startsWith("Programação/") ? `${pasta}/${nome}/${nome}.md` : `${pasta}/${nome}.md`;

const TAG: Record<string, string> = {
  "Clean Code": "programacao/clean-code", "Debugging": "programacao/debugging", "Tratamento de Erros": "programacao/erros",
  "Orientação a Objetos": "programacao/orientacao-a-objetos", "Testes de Software": "programacao/testes", "Design de Software": "programacao/design",
  "HTTP e APIs": "programacao/http", "Formatos de Dados": "programacao/formatos", "Front-end": "programacao/front-end", "React": "programacao/react",
  "Construindo uma API": "programacao/api", "Banco de Dados": "programacao/banco-de-dados", "Segurança": "programacao/seguranca",
  "Autenticação e Autorização": "programacao/seguranca", "DevOps": "programacao/devops", "Observabilidade": "programacao/devops",
  "Engenharia de Software": "programacao/engenharia", "Programação Funcional": "programacao/funcional", "Concorrência": "programacao/concorrencia",
  "Arquitetura de Software": "programacao/arquitetura", "Conceitos de Sistemas": "programacao/arquitetura", "Sistemas Operacionais": "programacao/sistemas-operacionais",
  "Redes": "programacao/redes", "Fundamentos da Computação": "programacao/computacao", "Arquitetura de Computadores": "programacao/computacao",
  "Compiladores": "programacao/compiladores", "IA no Desenvolvimento": "programacao/ia", "Construindo com IA": "programacao/ia",
  "Matemática": "programacao/matematica", "Soft Skills": "programacao/soft-skills", "Carreira": "programacao/carreira", "Ferramentas": "programacao/ferramentas",
  "Gramática que mais aparece": "ingles/gramatica", "Habilidades": "ingles/habilidades", "Soar natural": "ingles/vocabulario",
  "Estruturas avançadas": "ingles/gramatica", "Falar no trabalho": "ingles/programacao",
};

function arquivosMd(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    if (n.startsWith(".")) return [];
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? arquivosMd(p) : n.endsWith(".md") ? [p] : [];
  });
}
const existentes = new Set(arquivosMd(raiz).map((p) => path.basename(p, ".md")));

interface Item { nome: string; trilha: string; estagio: string; regiao: string; importancia: string; descricao: string; pasta?: string; caminho?: string; tag?: string; anterior: string | null; proximo: string | null; existe: boolean }

const saida: Item[] = [];
for (const [trilha, arq] of [["Programação", "Programação/00 - Roadmap/Roadmap.md"], ["Inglês", "Inglês/Inglês.md"]] as const) {
  const itens: Item[] = [];
  let estagio = "", regiao = "";
  for (const l of readFileSync(path.join(raiz, arq), "utf8").split(/\r?\n/)) {
    const h1 = l.match(/^# (.*)$/); if (h1) { estagio = h1[1]!.replace(/\s*·\s*destaque$/, ""); continue; }
    const h2 = l.match(/^## (.*)$/); if (h2) { regiao = h2[1]!.replace(/\s*·\s*destaque$/, ""); continue; }
    const t = l.match(/^- \[[ x]\] \[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*—\s*(alta|media|baixa)\s*·\s*(.*)$/);
    if (!t) continue;
    itens.push({ nome: t[1]!.trim(), trilha, estagio, regiao, importancia: t[2]!, descricao: t[3]!.trim(), anterior: null, proximo: null, existe: existentes.has(t[1]!.trim()) });
  }
  itens.forEach((it, i) => { it.anterior = itens[i - 1]?.nome ?? null; it.proximo = itens[i + 1]?.nome ?? null; });
  for (const it of itens.filter((x) => !x.existe)) {
    const pasta = PASTAS[it.regiao];
    if (!pasta) throw new Error(`Região sem pasta em PASTAS: "${it.regiao}" (tópico ${it.nome})`);
    it.pasta = pasta; it.caminho = caminhoDa(pasta, it.nome); it.tag = TAG[it.regiao];
    saida.push(it);
  }
}
console.log(JSON.stringify(saida, null, 2));
