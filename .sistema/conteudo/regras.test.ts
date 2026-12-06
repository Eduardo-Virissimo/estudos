// Testes das regras do validador de notas. Rodar: node --test .sistema/conteudo/
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validarNota } from "./regras.ts";

const ctx = { notasExistentes: new Set(["Promises", "Generics", "Async e Await", "Gerenciador de Tarefas"]), topicosDoRoadmap: new Set(["Event Loop"]) };

const FM = ["---", "tipo: nota", "importancia: alta", "tempo: 1h30", "revisao: 15 min", "---"].join("\n");
const ME_TESTE = [
  "## Me teste",
  "> [!question]- O que uma função async devolve?",
  "> Sempre uma Promise.",
  "",
  "> [!question]- Por que evitar await em sequência?",
  "> Porque as operações esperam uma pela outra sem precisar.",
  "",
  "> [!question]+ Qual roda em paralelo?",
  "> - a) await um depois do outro",
  "> - b) Promise.all",
  ">",
  "> > [!check]- Resposta",
  "> > **b)** Promise.all espera todas juntas.",
].join("\n");
const CORPO = [
  "# Async e Await",
  "",
  "> [!abstract] Por que isso importa",
  "> Toda API que você chamar no trabalho é assíncrona.",
  "",
  "**Ao final, você consegue:**",
  "- escrever funções async",
  "",
  "## Do then pro await",
  "Texto com link pra [[Promises]] e [[Event Loop]].",
  "",
  "## Tratando erros",
  "Texto.",
  "",
  "## Resumo",
  "- ponto",
  "",
  "## Pratique",
  "",
  "**Onde fazer:** no repositório de estudos, em `praticas/async/`.",
  "",
  "Desafio.",
  "",
  ME_TESTE,
  "",
  "## Conexões",
  "**Antes:** [[Promises]]",
].join("\n");
const valida = `${FM}\n\n${CORPO}\n`;

const problemas = (texto: string, caminho = "Programação/x/Async e Await.md") => validarNota(caminho, texto, ctx);
const tem = (lista: string[], trecho: RegExp) => assert.ok(lista.some((p) => trecho.test(p)), `esperava ${trecho} em:\n${lista.join("\n")}`);

describe("validarNota", () => {
  it("nota no modelo passa sem problemas", () => {
    assert.deepEqual(problemas(valida), []);
  });
  it("exige tipo e importância válidos", () => {
    tem(problemas(valida.replace("tipo: nota", "tipo: ficha")), /tipo/);
    tem(problemas(valida.replace("importancia: alta", "importancia: urgente")), /importancia/);
    tem(problemas(valida.replace("importancia: alta\n", "")), /importancia/);
  });
  it("exige tempo e revisão", () => {
    tem(problemas(valida.replace("tempo: 1h30\n", "")), /tempo/);
    tem(problemas(valida.replace("revisao: 15 min\n", "")), /revisao/);
  });
  it("acusa emoji fora do código (com a linha)", () => {
    tem(problemas(valida.replace("Texto.", "Texto 🔥.")), /emoji.*linha \d+/);
    tem(problemas(valida.replace("## Tratando erros", "## 🚨 Tratando erros")), /emoji/);
    assert.deepEqual(problemas(valida.replace("Texto.", "```\nconsole.log('🔥')\n```")), []);
  });
  it("acusa título numerado", () => {
    tem(problemas(valida.replace("## Tratando erros", "## 2. Tratando erros")), /numerad/);
  });
  it("exige as seções na ordem e o abstract logo depois do título", () => {
    tem(problemas(valida.replace("## Resumo\n- ponto\n\n", "")), /Resumo/);
    tem(problemas(valida.replace("## Pratique", "## Pratica")), /Pratique/);
    tem(problemas(valida.replace("> [!abstract] Por que isso importa", "> [!note] Por que isso importa")), /abstract/);
    tem(problemas(valida.replace("## Tratando erros\nTexto.\n\n", "")), /conteúdo/);
    tem(problemas(valida.replace("**Ao final, você consegue:**", "Objetivos:")), /Ao final/);
  });
  it("Minhas anotações não existe mais no modelo", () => {
    tem(problemas(`${valida}
## Minhas anotações
`), /Minhas anotações/);
  });
  it("Pratique de Programação começa com 'Onde fazer:'", () => {
    const sem = valida.replace("**Onde fazer:** no repositório de estudos, em `praticas/async/`.\n\n", "");
    tem(problemas(sem), /Onde fazer/);
    tem(problemas(valida.replace("**Onde fazer:** no repositório de estudos, em `praticas/async/`.\n\nDesafio.", "Desafio.\n\n**Onde fazer:** no repositório de estudos.")), /Onde fazer/);
    tem(problemas(sem, "Programação\\x\\Async e Await.md"), /Onde fazer/); // caminho com barra do Windows
    assert.deepEqual(problemas(sem, "Inglês/x/Async e Await.md"), []); // Inglês não tem onde fazer
  });
  it("código dentro de callout (Solução) não conta como link nem emoji", () => {
    const comSolucao = valida.replace("Desafio.", "Desafio.\n\n> [!success]- Solução\n> ```ts\n> const m = new Map([[\"a\", \"b\"]]); // 🔥\n> ```");
    assert.deepEqual(problemas(comSolucao), []);
  });
  it("Consulta rápida é opcional, entre Me teste e Conexões", () => {
    assert.deepEqual(problemas(valida.replace("## Conexões", "## Consulta rápida\n| a | b |\n|---|---|\n\n## Conexões")), []);
  });
  it("método usa 'Como aplicar esta semana' no lugar de Pratique", () => {
    const metodo = valida.replace("tipo: nota", "tipo: metodo").replace("## Pratique", "## Como aplicar esta semana");
    assert.deepEqual(problemas(metodo), []);
  });
  it("Me teste: 3+ perguntas, todas com resposta, e 1+ múltipla escolha com letra certa", () => {
    tem(problemas(valida.replace("> Sempre uma Promise.\n", "")), /sem resposta/);
    tem(problemas(valida.replace("> > **b)** Promise.all espera todas juntas.", "> > Porque espera todas juntas.")), /letra certa/);
    const semMultipla = valida.replace(/> \[!question\]\+ Qual roda[\s\S]*?juntas\.\n/, "> [!question]- Outra?\n> Resposta.\n");
    tem(problemas(semMultipla), /múltipla escolha/);
  });
  it("links: nota existente ou tópico do Roadmap passam; o resto é erro", () => {
    tem(problemas(valida.replace("[[Event Loop]]", "[[Nota Fantasma]]")), /Nota Fantasma/);
    assert.deepEqual(problemas(valida.replace("[[Promises]] e", "[[Promises#Encadeando|promessas]] e")), []);
  });
  it("trilha não precisa de importância nem das seções", () => {
    assert.deepEqual(problemas("---\ntipo: trilha\nnome: Programação\n---\n# Roadmap\n## Git · destaque\n- [ ] [[Promises]] — alta · faz X\n"), []);
  });
  it("projeto exige as seções de projeto", () => {
    const projeto = `---\ntipo: projeto\nimportancia: alta\ntempo: 2 semanas\nrevisao: 30 min\n---\n# Gerenciador\n> [!abstract] Por que isso importa\n> X\n\n## O que você vai construir\nX\n## Requisitos\nX\n## Etapas\nX\n## Pronto quando\nX\n## Conexões\nX\n`;
    assert.deepEqual(problemas(projeto), []);
    tem(problemas(projeto.replace("## Etapas\nX\n", "")), /Etapas/);
  });
});

describe("links em tabela", () => {
  it("aceita [[Nota\\|apelido]] (o \\| escapa a barra dentro de tabelas)", () => {
    const linha = String.raw`| [[Promises\|promessas]] |`; // com a barra invertida de verdade
    assert.deepEqual(validarNota("x.md", valida.replace("Texto.", `| a |\n|---|\n${linha}`), ctx), []);
  });
});

describe("emoji de bandeira", () => {
  it("acusa bandeira como emoji", () => {
    assert.ok(validarNota("x.md", valida.replace("Texto.", "Texto 🇺🇸."), ctx).some((p) => /emoji/.test(p)));
  });
});

describe("modelo com bloco de instruções", () => {
  it("ignora o bloco %% %% entre o título e o abstract", () => {
    const comBloco = valida.replace("# Async e Await\n", "# Async e Await\n\n%%\nCOMO ESCREVER: instruções\n%%\n");
    assert.deepEqual(validarNota("x.md", comBloco, ctx), []);
  });
});
