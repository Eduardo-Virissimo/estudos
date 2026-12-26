// Testes das regras do jogo (sem Obsidian). Rodar: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addDias, diaDaSemana, diffDias, parseISO, relativo } from "../src/domain/dates.ts";
import { parsePerguntas, parseTempo, parseTempoRever, parseTrilha, lerOpcoesTrilha, alternarCheckbox, limparTitulo, numeroSecao, lerImportancia, tempoDaNota } from "../src/domain/parse.ts";
import { CONQUISTAS, RARIDADES, minutosPorSemana, proximosPassos, calcularProgresso, maiorSequencia, nivelPara, sequencia, avaliarConquistas } from "../src/domain/progress.ts";
import { aposEsquecer, aposLembrar, filaDoDia, infoRevisao, jaEstudada, normalizarCaixa, ordenarFila } from "../src/domain/review.ts";
import type { Snapshot, Trilha } from "../src/domain/types.ts";
import { DEFAULT_SETTINGS, mergeSettings } from "../src/settings.ts";

const INT = [0, 1, 3, 7, 14, 30, 60];

describe("datas", () => {
  it("valida e normaliza", () => {
    assert.equal(parseISO("2026-11-11"), "2026-11-11");
    assert.equal(parseISO("2026-11-11T10:00"), "2026-11-11");
    assert.equal(parseISO("2026-02-30"), null);
    assert.equal(parseISO("ontem"), null);
    assert.equal(parseISO(undefined), null);
  });
  it("soma dias atravessando mês e ano", () => {
    assert.equal(addDias("2026-12-31", 1), "2027-01-01");
    assert.equal(diffDias("2026-11-01", "2026-11-11"), 10);
    assert.equal(relativo("2026-11-12", "2026-11-11"), "amanhã");
    assert.equal(diaDaSemana("2026-11-09"), 0); // segunda
    assert.equal(diaDaSemana("2026-11-15"), 6); // domingo
  });
});

describe("parse", () => {
  const trilha = [
    "---", "tipo: trilha", "---",
    "# 🗺️ Roadmap", "> intro",
    "# 1️⃣ Ferramentas ⭐", "> O ferramental.",
    "- [x] [[VS Code]] — editor.",
    "- [ ] [[pasta/Bash/README|Bash]] — shell.",
    "- [ ] sem link nenhum",
    "```", "- [ ] [[Dentro de código]]", "```",
    "## 🔸 Inglês", "- [ ] [[Phrasal Verbs]]",
  ].join("\n");

  it("lê regiões e tópicos, ignora código e linhas sem link", () => {
    const r = parseTrilha(trilha, (a) => (a === "VS Code" ? "VsCode/README.md" : null));
    assert.deepEqual(r.map((x) => x.nome), ["Ferramentas", "Inglês"]);
    assert.equal(r[0]?.destaque, true);
    assert.equal(r[0]?.desc, "O ferramental.");
    assert.equal(r[0]?.topicos.length, 2);
    assert.equal(r[0]?.topicos[0]?.caminho, "VsCode/README.md");
    assert.equal(r[0]?.topicos[1]?.label, "Bash");
    assert.equal(r[1]?.nivelTitulo, 2);
    assert.equal(r[1]?.grupo, "Ferramentas"); // a região ## herda o último #
  });

  it("estágios (#) agrupam módulos (##) e somem do mapa se não tiverem tópicos próprios", () => {
    const r = parseTrilha(["# 🌱 Estágio 1 · Base", "> 🎯 Objetivo", "## Git", "- [ ] [[Git Básico]]", "## Fundamentos", "- [ ] [[Funções]]"].join("\n"), () => null);
    assert.deepEqual(r.map((x) => [x.nome, x.grupo]), [["Git", "Estágio 1 · Base"], ["Fundamentos", "Estágio 1 · Base"]]);
  });

  it("lê perguntas e ignora placeholders do template", () => {
    const p = parsePerguntas(["> [!question]- O que é `ls`?", "> lista arquivos", "", "> [!question]- [Pergunta 1]", "> [Resposta]"].join("\n"));
    assert.deepEqual(p, [{ pergunta: "O que é `ls`?", resposta: "lista arquivos" }]);
  });

  it("lê pergunta de múltipla escolha: alternativas, letra certa e explicação", () => {
    const p = parsePerguntas([
      "> [!question]+ Qual retorna `undefined`?",
      "> - a) `n => n * 2`",
      "> - b) `n => { n * 2 }`",
      "> - c) `(n) => (n * 2)`",
      ">",
      "> > [!check]- Resposta",
      "> > **b)** Com chaves precisa de `return`.",
      "",
      "> [!question]- Aberta?",
      "> sim",
    ].join("\n"));
    assert.deepEqual(p, [
      { pergunta: "Qual retorna `undefined`?", resposta: "**b)** Com chaves precisa de `return`.", alternativas: ["`n => n * 2`", "`n => { n * 2 }`", "`(n) => (n * 2)`"], correta: 1 },
      { pergunta: "Aberta?", resposta: "sim" },
    ]);
  });

  it("múltipla escolha sem letra certa válida vira pergunta sem correção automática", () => {
    const p = parsePerguntas(["> [!question]+ X?", "> - a) um", "> - b) dois", "> > [!check]- Resposta", "> > **z)** nada"].join("\n"));
    assert.equal(p[0]?.correta, undefined);
    assert.deepEqual(p[0]?.alternativas, ["um", "dois"]);
  });

  it("alterna checkbox e limpa títulos", () => {
    assert.equal(alternarCheckbox("- [ ] a"), "- [x] a");
    assert.equal(alternarCheckbox("- [X] a"), "- [ ] a");
    assert.equal(limparTitulo("2️⃣9️⃣ IA no Desenvolvimento ⭐🧭"), "IA no Desenvolvimento");
  });
});

describe("revisão", () => {
  it("nunca revisada está vencida", () => {
    assert.equal(infoRevisao({ caixa: 0, revisado: null }, "2026-11-11", INT).vencida, true);
  });
  it("caixa 2 revisada há 3 dias vence hoje; há 2, não", () => {
    assert.equal(infoRevisao({ caixa: 2, revisado: "2026-11-08" }, "2026-11-11", INT).vencida, true);
    assert.equal(infoRevisao({ caixa: 2, revisado: "2026-11-09" }, "2026-11-11", INT).vencida, false);
  });
  it("lembrar sobe até o limite; na primeira revisão pula a caixa 1", () => {
    assert.equal(aposLembrar({ caixa: 0, revisado: null }, INT), 2);
    assert.notEqual(aposLembrar({ caixa: 0, revisado: null }, INT), aposEsquecer(), "lembrei e esqueci não podem dar o mesmo");
    assert.equal(aposLembrar({ caixa: 0, revisado: null }, [0, 1]), 1, "com uma caixa só, não passa do limite");
    assert.equal(aposLembrar({ caixa: 3, revisado: "2026-11-01" }, INT), 4);
    assert.equal(aposLembrar({ caixa: 6, revisado: "2026-11-01" }, INT), 6);
  });
  it("fila do dia: vencidas todas, novas até o limite (descontando as feitas hoje)", () => {
    const nova = { caixa: 0, revisado: null };
    const velha = { caixa: 2, revisado: "2026-11-01" };
    const fila = [nova, nova, nova, velha, nova];
    assert.deepEqual(filaDoDia(fila, 2, 0), { hoje: [nova, nova, velha], adiadas: 2 });
    assert.deepEqual(filaDoDia(fila, 2, 1), { hoje: [nova, velha], adiadas: 3 });
    assert.deepEqual(filaDoDia(fila, 2, 5), { hoje: [velha], adiadas: 4 }, "limite estourado não fica negativo");
    assert.deepEqual(filaDoDia(fila, 0, 9), { hoje: fila, adiadas: 0 }, "0 = sem limite");
  });
  it("só entra na revisão o que já foi estudado", () => {
    const n = { revisado: null, nivel: "escrito", marcada: false } as const;
    assert.equal(jaEstudada(n), false, "escrita e desmarcada: espera");
    assert.equal(jaEstudada({ ...n, marcada: true }), true);
    assert.equal(jaEstudada({ ...n, marcada: null }), true, "fora das trilhas: não há o que marcar");
    assert.equal(jaEstudada({ ...n, nivel: "praticado" }), true);
    assert.equal(jaEstudada({ ...n, revisado: "2026-11-01" }), true);
  });
  it("novas entram na ordem das trilhas, antes das atrasadas", () => {
    const x = (posicao: number, proxima: string | null) => ({ caixa: 0, revisado: null, vencida: true, proxima, n: { posicao } });
    assert.deepEqual(ordenarFila([x(9, "2026-11-02"), x(5, null), x(2, null), x(1, "2026-11-01")]).map((i) => i.n.posicao), [2, 5, 1, 9]);
  });
  it("caixa inválida vira 0 e caixa enorme é limitada", () => {
    assert.equal(normalizarCaixa("abc", INT), 0);
    assert.equal(normalizarCaixa(99, INT), 6);
  });
});


describe("progresso", () => {
  it("curva de nível", () => {
    assert.deepEqual(nivelPara(0), { nivel: 1, base: 0, proximo: 100 });
    assert.deepEqual(nivelPara(380), { nivel: 3, base: 300, proximo: 600 });
  });
  it("sequência conta até ontem se hoje ainda não estudou", () => {
    const dias = new Set(["2026-11-09", "2026-11-10"]);
    assert.equal(sequencia(dias, "2026-11-11"), 2);
    dias.add("2026-11-11");
    assert.equal(sequencia(dias, "2026-11-11"), 3);
    assert.equal(sequencia(new Set(["2026-11-05"]), "2026-11-11"), 0);
  });
  it("vault vazio não quebra", () => {
    const vazio: Snapshot = { hoje: "2026-11-11", trilhas: [], notas: [], perguntas: [], diario: new Map() };
    const p = calcularProgresso(vazio, DEFAULT_SETTINGS.xp, DEFAULT_SETTINGS.titulos);
    assert.equal(p.xp, 0);
    assert.equal(p.titulo, DEFAULT_SETTINGS.titulos[0]);
    assert.ok(avaliarConquistas(vazio, p, { caixaFinal: 6 }).every((c) => !c.ok));
  });
  it("maior sequência da história", () => {
    assert.equal(maiorSequencia(new Set()), 0);
    assert.equal(maiorSequencia(new Set(["2026-10-01", "2026-10-02", "2026-10-03", "2026-11-10"])), 3);
  });
  it("XP de tempo conta blocos de 10 min por dia; minutos da semana começam na segunda", () => {
    const dia = (data: string, minutos: number) => [data, { data, caminho: data + ".md", minutos }] as const;
    const s: Snapshot = { hoje: "2026-11-12", trilhas: [], notas: [], perguntas: [], diario: new Map([dia("2026-11-08", 60), dia("2026-11-09", 25), dia("2026-11-12", 9)]) };
    const p = calcularProgresso(s, DEFAULT_SETTINGS.xp, DEFAULT_SETTINGS.titulos);
    assert.equal(p.partes.estudo, (6 + 2 + 0) * DEFAULT_SETTINGS.xp.dezMinutos);
    assert.equal(p.minutosSemana, 25 + 9);
    assert.equal(p.minutosHoje, 9);
  });
});

describe("conquistas", () => {
  it("de sequência não somem quando a chama apaga", () => {
    const dias = ["2026-10-01", "2026-10-02", "2026-10-03"].map((d) => [d, { data: d, caminho: d, minutos: 30 }] as const);
    const s: Snapshot = { hoje: "2026-11-12", trilhas: [], notas: [], perguntas: [], diario: new Map(dias) };
    const p = calcularProgresso(s, DEFAULT_SETTINGS.xp, DEFAULT_SETTINGS.titulos);
    assert.equal(p.sequencia, 0);
    const c = avaliarConquistas(s, p, { caixaFinal: 6 });
    assert.equal(c.find((x) => x.id === "chama-3")?.ok, true);
    assert.deepEqual([c.find((x) => x.id === "chama-7")?.atual, c.find((x) => x.id === "chama-7")?.meta], [3, 7]);
  });
  it("ids únicos e raridade válida em todas", () => {
    const ids = CONQUISTAS.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const c of CONQUISTAS) assert.ok(RARIDADES.includes(c.raridade), c.id);
  });
});

describe("configurações", () => {
  it("campos novos ganham padrão quando a config salva é antiga", () => {
    const s = mergeSettings({ xp: { escrito: 1 } as never, intervalos: [] });
    assert.equal(s.xp.escrito, 1);
    assert.equal(s.xp.caixa, DEFAULT_SETTINGS.xp.caixa);
    assert.deepEqual(s.intervalos, DEFAULT_SETTINGS.intervalos);
    assert.equal(s.novasPorDia, DEFAULT_SETTINGS.novasPorDia);
    assert.equal(mergeSettings({ novasPorDia: -3 }).novasPorDia, DEFAULT_SETTINGS.novasPorDia, "negativo é ignorado");
    assert.equal(mergeSettings({ novasPorDia: 0 }).novasPorDia, 0, "0 (sem limite) é válido");
  });
  it("campos que não existem mais (do treino removido) e tipos errados são descartados", () => {
    const antiga = { perguntasPorTreino: 5, xp: { treino: 20, acerto: 5, diario: "x" }, abrirAoIniciar: "sim", titulos: [] };
    const s = mergeSettings(antiga) as unknown as Record<string, unknown> & { xp: Record<string, unknown> };
    assert.equal("perguntasPorTreino" in s, false);
    assert.equal("treino" in s.xp, false);
    assert.equal(s.xp.diario, DEFAULT_SETTINGS.xp.diario);
    assert.equal(s.abrirAoIniciar, DEFAULT_SETTINGS.abrirAoIniciar);
    assert.deepEqual(s.titulos, DEFAULT_SETTINGS.titulos);
    assert.doesNotThrow(() => mergeSettings(null));
    assert.doesNotThrow(() => mergeSettings("lixo"));
  });
});

describe("tempo de estudo da nota", () => {
  it("lê o total em negrito da linha ⏱️ Quanto tempo", () => {
    assert.equal(parseTempo("**Quanto focar: 🔥 essencial.** x\n\n**⏱️ Quanto tempo: cerca de 1h30.** Uns 25 min de leitura."), "1h30");
    assert.equal(parseTempo("**⏱️ Quanto tempo: cerca de 45 min.** Uns 15 min..."), "45 min");
  });
  it("desafio de vários dias vem inteiro", () => {
    assert.equal(parseTempo("**⏱️ Quanto tempo: cerca de 30 min no primeiro dia, depois 7 dias de uns 30 a 60 min.** No primeiro dia: ..."), "30 min no primeiro dia, depois 7 dias de uns 30 a 60 min");
  });
  it("aceita a linha escrita à mão sem ⏱️ e sem 'cerca de'; sem a linha dá null", () => {
    assert.equal(parseTempo("**Quanto tempo: 2h.** leitura e desafio"), "2h");
    assert.equal(parseTempo("# Nota\n\nTexto sem tempo nenhum."), null);
    assert.equal(parseTempo("Falei do **Quanto tempo:** no meio da frase"), null, "só vale no começo da linha, com o valor no negrito");
  });
});

describe("tempo pra rever", () => {
  const nota = "**⏱️ Quanto tempo: cerca de 1h30.** Uns 25 min...\n\n**🔁 Pra rever: cerca de 15 min.** Se você já estudou, faça o Me teste primeiro...";
  it("lê o rever separado do estudar", () => {
    assert.equal(parseTempoRever(nota), "15 min");
    assert.equal(parseTempo(nota), "1h30", "a linha de rever não atrapalha a de estudar");
  });
  it("sem a linha dá null; escrita à mão sem 🔁 também vale", () => {
    assert.equal(parseTempoRever("**⏱️ Quanto tempo: cerca de 1h.** Uns..."), null);
    assert.equal(parseTempoRever("**Pra rever: 10 min.** Me teste."), "10 min");
  });
});

describe("numeração das seções", () => {
  const h = (linha: number, nivel = 2, texto = "Seção") => ({ linha, nivel, texto });
  it("numera os h2 pela ordem, com dois dígitos", () => {
    const t = [h(0, 1), h(10), h(20, 3), h(30)];
    assert.equal(numeroSecao(t, 10), "01");
    assert.equal(numeroSecao(t, 30), "02");
  });
  it("não numera o que não é h2", () => {
    assert.equal(numeroSecao([h(0, 1), h(10), h(20)], 0), null);
    assert.equal(numeroSecao([h(10), h(20)], 15), null);
  });
  it("nota com um h2 só não ganha número", () => {
    assert.equal(numeroSecao([h(0, 1), h(10)], 10), null);
  });
});

describe("modelo novo de nota", () => {
  it("lê a importância (e converte o foco antigo)", () => {
    assert.equal(lerImportancia({ importancia: "alta" }), "alta");
    assert.equal(lerImportancia({ importancia: "media" }), "media");
    assert.equal(lerImportancia({ foco: "essencial" }), "alta");
    assert.equal(lerImportancia({ foco: "importante" }), "media");
    assert.equal(lerImportancia({ foco: "bom saber" }), "baixa");
    assert.equal(lerImportancia({ importancia: "x" }), null);
    assert.equal(lerImportancia({}), null);
  });
  it("tempo vem das propriedades; sem elas, das linhas antigas", () => {
    assert.deepEqual(tempoDaNota({ tempo: "1h30", revisao: "15 min" }, ""), { tempo: "1h30", revisao: "15 min" });
    assert.deepEqual(tempoDaNota({}, "**⏱️ Quanto tempo: cerca de 1h.** Uns..."), { tempo: "1h", revisao: null });
    assert.deepEqual(tempoDaNota({ tempo: 45 }, ""), { tempo: "45", revisao: null });
  });
  it("trilha: importância no começo da descrição (nova e com emoji antigo)", () => {
    const r = parseTrilha(["## Git · destaque", "- [ ] [[A]] — alta · faz X", "- [x] [[B]] — 📌 🧪 faz Y", "- [ ] [[C]] — média · faz Z", "- [ ] [[D]] — sem nível"].join("\n"), () => null);
    const [a, b, c, d] = r[0]!.topicos;
    assert.equal(r[0]!.nome, "Git");
    assert.equal(r[0]!.destaque, true);
    assert.deepEqual([a!.desc, a!.importancia], ["faz X", "alta"]);
    assert.deepEqual([b!.desc, b!.importancia, b!.feito], ["faz Y", "media", true]);
    assert.deepEqual([c!.desc, c!.importancia], ["faz Z", "media"]);
    assert.deepEqual([d!.desc, d!.importancia], ["sem nível", null]);
  });
  it("numera só as seções de conteúdo, antes do Resumo", () => {
    const t = [{ linha: 0, nivel: 1, texto: "T" }, { linha: 10, nivel: 2, texto: "A" }, { linha: 20, nivel: 2, texto: "B" }, { linha: 30, nivel: 2, texto: "Resumo" }, { linha: 40, nivel: 2, texto: "Pratique" }];
    assert.equal(numeroSecao(t, 10), "01");
    assert.equal(numeroSecao(t, 20), "02");
    assert.equal(numeroSecao(t, 30), null);
    assert.equal(numeroSecao(t, 40), null);
  });
});

describe("numeração em notas de projeto", () => {
  it("para no 'Pronto quando' quando não há Resumo", () => {
    const t = [{ linha: 10, nivel: 2, texto: "O que você vai construir" }, { linha: 20, nivel: 2, texto: "Requisitos" }, { linha: 30, nivel: 2, texto: "Etapas" }, { linha: 40, nivel: 2, texto: "Pronto quando" }, { linha: 50, nivel: 2, texto: "Conexões" }];
    assert.equal(numeroSecao(t, 30), "03");
    assert.equal(numeroSecao(t, 40), null);
    assert.equal(numeroSecao(t, 50), null);
  });
});

describe("trilha livre", () => {
  const texto = ["# Python", "- [x] [[Base]]", "- [ ] [[Coleções]]", "# Go", "- [ ] [[Slices]]", "# Java", "- [x] [[Records]]", "- [ ] [[Streams]]"].join("\n");
  const trilha = (o: Partial<Trilha> = {}): Trilha => ({ caminho: "L.md", nome: "Linguagens", regioes: parseTrilha(texto, () => null), ordem: 1, livre: true, foco: null, ...o });
  const nomes = (t: Trilha) => proximosPassos(t).map((p) => p.topico.label);

  it("em ordem: só o primeiro tópico não feito", () => assert.deepEqual(nomes(trilha({ livre: false })), ["Coleções"]));
  it("livre sem foco: o próximo de cada seção já começada", () => assert.deepEqual(nomes(trilha()), ["Coleções", "Streams"]));
  it("livre com foco: só a seção escolhida", () => assert.deepEqual(nomes(trilha({ foco: "Go" })), ["Slices"]));
  it("foco que não existe mais é ignorado", () => assert.deepEqual(nomes(trilha({ foco: "Rust" })), ["Coleções", "Streams"]));
  it("nada começado: lista vazia (a tela oferece as seções)", () => {
    assert.deepEqual(nomes(trilha({ regioes: parseTrilha(texto.replaceAll("[x]", "[ ]"), () => null) })), []);
  });
  it("lê as propriedades e ignora valor estranho", () => {
    assert.deepEqual(lerOpcoesTrilha({ ordem: 3, sequencia: "Livre", foco: " Go " }), { ordem: 3, livre: true, foco: "Go" });
    assert.deepEqual(lerOpcoesTrilha({ ordem: "x", foco: null }), { ordem: Number.MAX_SAFE_INTEGER, livre: false, foco: null });
  });
});

describe("minutos por semana", () => {
  it("soma de segunda a domingo e ignora dias futuros ou antigos demais", () => {
    const dia = (data: string, minutos: number) => [data, { data, caminho: "", minutos }] as const;
    const s: Snapshot = { hoje: "2026-11-11", trilhas: [], notas: [], perguntas: [], diario: new Map([dia("2026-11-09", 10), dia("2026-11-11", 5), dia("2026-11-08", 30), dia("2026-11-12", 99), dia("2026-01-01", 99)]) };
    assert.deepEqual(minutosPorSemana(s, 2), [{ inicio: "2026-11-02", minutos: 30 }, { inicio: "2026-11-09", minutos: 15 }]);
  });
});

describe("troca de tema", () => {
  const antigos = ["Aprendiz", "Escudeiro", "Cavaleiro", "Cavaleiro do Código", "Mago dos Bits", "Arquimago", "Lorde do Terminal", "Lenda do Reino"];
  it("títulos antigos nunca editados viram os novos; editados ficam", () => {
    assert.deepEqual(mergeSettings({ titulos: antigos }).titulos, DEFAULT_SETTINGS.titulos);
    assert.deepEqual(mergeSettings({ titulos: ["Meu título", ...antigos.slice(1)] }).titulos[0], "Meu título");
  });
  it("XP por nota escrita: padrão antigo vira 0; valor editado ou já migrado fica", () => {
    assert.equal(mergeSettings({ xp: { escrito: 20 } }).xp.escrito, 0);
    assert.equal(mergeSettings({ xp: { escrito: 35 } }).xp.escrito, 35);
    assert.equal(mergeSettings({ aparencia: "escuro", xp: { escrito: 20 } }).xp.escrito, 20);
  });
  it("aparência inválida volta pro padrão", () => {
    assert.equal(mergeSettings({ aparencia: "roxo" }).aparencia, "escuro");
    assert.equal(mergeSettings({ aparencia: "auto" }).aparencia, "auto");
  });
});
