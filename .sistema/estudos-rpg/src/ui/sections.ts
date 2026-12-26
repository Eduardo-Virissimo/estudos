// As seções da Ficha. Cada função desenha uma parte e não sabe das outras.
// O encaixe na tela (sem rolagem) é feito em view.ts + styles.css.

import { MarkdownRenderer } from "obsidian";
import { addDias, diaDaSemana, diffDias, relativo } from "../domain/dates.ts";
import { minutosPorSemana, proximosPassos, RARIDADES, type Conquista } from "../domain/progress.ts";
import { aposLembrar, infoRevisao, jaEstudada } from "../domain/review.ts";
import type { Topico, Trilha } from "../domain/types.ts";
import type { Ctx } from "./context.ts";
import { barra, botao, icone, painel, vazio } from "./dom.ts";
import { ligarFaixa } from "./faixa.ts";

const NOME_NIVEL = { escrito: "escrito", praticado: "praticado", projeto: "em projeto" } as const;
const NOME_IMPORTANCIA = { alta: "alta", media: "média", baixa: "baixa" } as const;
const RARIDADE = { patch: "patch", minor: "minor", major: "major", lts: "LTS" } as const;

function md(ctx: Ctx, el: HTMLElement, texto: string, origem: string) {
  void MarkdownRenderer.render(ctx.app, texto, el, origem, ctx.comp);
}

/** "mm:ss" (ou "h:mm:ss" depois de uma hora). */
function relogio(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const dois = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${dois(m)}:${dois(s)}` : `${dois(m)}:${dois(s)}`;
}

/** Atualiza os cronômetros visíveis sem redesenhar a ficha (chamado a cada segundo). */
export function tique(root: HTMLElement, inicio: number | null) {
  if (!inicio) return;
  const txt = relogio(Date.now() - inicio);
  root.querySelectorAll<HTMLElement>("[data-erpg-timer]").forEach((el) => { if (el.textContent !== txt) el.textContent = txt; });
}

// ---------------------------------------------------------------- Topo
/** Painel do topo: a faixa de LEDs (o XP), o nível, os números da semana e a sessão. Devolve como desligar a faixa. */
export function ficha(root: HTMLElement, ctx: Ctx, entrada: boolean): () => void {
  const { prog, settings } = ctx;
  const sec = root.createEl("header", { cls: "erpg-ficha" });

  const p = prog.partes;
  const fracao = Math.max(0, Math.min(1, (prog.xp - prog.xpNivel) / (prog.xpProximo - prog.xpNivel)));
  const faixa = sec.createEl("canvas", {
    cls: "erpg-faixa",
    attr: {
      role: "progressbar", "aria-label": "Experiência até o próximo nível", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(fracao * 100)),
      title: `De onde vem o XP: notas ${p.notas}, tópicos ${p.topicos}, dias ${p.diario}, tempo ${p.estudo}, revisões ${p.revisao}`,
    },
  });

  const id = sec.createDiv({ cls: "erpg-ficha-id" });
  const nome = id.createEl("h1", { cls: "erpg-titulo" });
  nome.createSpan({ cls: "erpg-titulo-nivel", text: `Nível ${prog.nivel}, ` });
  nome.appendText(prog.titulo);
  // E se já estiver no último título? Diz só quanto falta pro próximo nível.
  const proxTitulo = settings.titulos[Math.min(prog.nivel, settings.titulos.length - 1)];
  const destino = proxTitulo && proxTitulo !== prog.titulo ? proxTitulo : `o nível ${prog.nivel + 1}`;
  const xp = id.createEl("p", { cls: "erpg-xp" });
  xp.createSpan({ cls: "erpg-num", text: `${prog.xp} / ${prog.xpProximo} XP` });
  xp.createSpan({ text: `faltam ${Math.max(0, prog.xpProximo - prog.xp)} para ${destino}` });

  // Números: valor zero fica apagado, como um LED desligado.
  const st = sec.createDiv({ cls: "erpg-atributos" });
  const atributo = (valor: string | number, rot: string, zero: boolean, dica = `${valor} ${rot}`) => {
    const a = st.createDiv({ cls: `erpg-atributo${zero ? " is-zero" : ""}`, attr: { title: dica } });
    a.createSpan({ cls: "erpg-atributo-val", text: String(valor) });
    a.createSpan({ cls: "erpg-atributo-rot", text: rot });
  };
  atributo(prog.sequencia, prog.sequencia === 1 ? "dia seguido" : "dias seguidos", !prog.sequencia, `Sequência atual: ${prog.sequencia}. Recorde: ${prog.maiorSequencia}`);
  atributo(prog.contagemNivel.escrito, "escritas", !prog.contagemNivel.escrito);
  atributo(prog.contagemNivel.praticado, "praticadas", !prog.contagemNivel.praticado);
  atributo(prog.contagemNivel.projeto, "em projeto", !prog.contagemNivel.projeto);

  const lado = sec.createDiv({ cls: "erpg-ficha-lado" });
  sessao(lado.createDiv({ cls: "erpg-ficha-acao" }), ctx);
  medalhas(lado, ctx);
  return ligarFaixa(faixa, fracao, { entrada, viva: ctx.acoes.sessaoInicio() !== null });
}

/** Botões da sessão de estudo: iniciar, ou o cronômetro rodando com encerrar/descartar. */
function sessao(acao: HTMLElement, ctx: Ctx) {
  const inicio = ctx.acoes.sessaoInicio();
  const { xp } = ctx.settings;
  if (inicio) {
    acao.addClass("is-rodando");
    const b = botao(acao, "Encerrar", () => ctx.acoes.encerrarSessao(), { icone: "save", titulo: `Encerrar e somar os minutos no diário (+${xp.dezMinutos} XP a cada 10 min)` });
    b.createSpan({ cls: "erpg-timer", attr: { "data-erpg-timer": "" }, text: relogio(Date.now() - inicio) });
    botao(acao, "", () => {
      if (Date.now() - inicio >= 60_000 && !window.confirm("Descartar a sessão? Os minutos não vão contar.")) return;
      return ctx.acoes.descartarSessao();
    }, { icone: "x", variante: "discreto", pequeno: true, titulo: "Descartar a sessão (não conta)" });
  } else {
    botao(acao, "Iniciar sessão", () => ctx.acoes.iniciarSessao(), { icone: "play", titulo: `Cronometra o estudo · +${xp.dezMinutos} XP a cada 10 min${ctx.prog.estudouHoje ? "" : ` e +${xp.diario} XP pelo dia`}` });
  }
  botao(acao, "", () => ctx.acoes.abrirDiario(), { icone: "book-open", variante: "secundario", pequeno: true, titulo: "Abrir o diário de hoje" });
}

function descConquista(c: Conquista): string {
  return `${c.nome} (${RARIDADE[c.raridade]})\n${c.desc}\n${c.ok ? "Conquistada" : `Progresso: ${c.atual} de ${c.meta}`}`;
}

/**
 * Conquistas no topo, resumidas: o total e a PRÓXIMA a sair (a mais perto da meta).
 * "Falta pouco" motiva mais que uma fileira de cadeados. Clicar abre a lista completa.
 */
function medalhas(parent: HTMLElement, ctx: Ctx) {
  const total = ctx.conquistas.length;
  const ok = ctx.conquistas.filter((c) => c.ok).length;
  const prox = proximaConquista(ctx.conquistas);
  const rotulo = `Conquistas: ${ok} de ${total}${prox ? `. Próxima: ${prox.nome}, ${prox.atual} de ${prox.meta}` : ""}. Abrir a lista.`;
  const box = parent.createEl("button", { cls: "erpg-medalhas", attr: { "aria-label": rotulo, title: prox ? descConquista(prox) : "Todas as conquistas!" } });
  box.addEventListener("click", () => ctx.acoes.abrirConquistas());
  const m = box.createDiv({ cls: `erpg-medalha is-${prox?.raridade ?? "lts"}${prox ? "" : " is-ok"}` });
  m.style.setProperty("--p", `${prox ? Math.round((prox.atual / prox.meta) * 100) : 100}%`);
  icone(m, prox?.icone ?? "radio-tower");
  const info = box.createDiv({ cls: "erpg-medalhas-info" });
  if (prox) {
    const linha = info.createDiv({ cls: "erpg-linha" });
    linha.createSpan({ cls: "erpg-medalhas-nome", text: prox.nome });
    barra(linha, prox.atual / prox.meta, "erpg-barra", `Progresso de ${prox.nome}`);
    linha.createSpan({ cls: "erpg-num", text: `${prox.atual}/${prox.meta}` });
  } else info.createDiv({ cls: "erpg-medalhas-nome", text: "Todas conquistadas!" });
  // O total vem embaixo, como meta (não como rótulo em cima do nome).
  info.createDiv({ cls: "erpg-meta", text: `${ok} de ${total} conquistas` });
}

/** A conquista não obtida mais perto da meta (empate: a de raridade mais baixa, que é mais fácil). */
function proximaConquista(cs: Conquista[]): Conquista | undefined {
  return cs.filter((c) => !c.ok).sort((a, b) => b.atual / b.meta - a.atual / a.meta || RARIDADES.indexOf(a.raridade) - RARIDADES.indexOf(b.raridade))[0];
}

/** Lista completa das conquistas, por raridade (usada na janela de conquistas). */
export function listaConquistas(parent: HTMLElement, ctx: Ctx) {
  const grade = parent.createDiv({ cls: "erpg-conquistas" });
  for (const r of RARIDADES) {
    for (const c of ctx.conquistas.filter((x) => x.raridade === r)) {
      const card = grade.createDiv({ cls: `erpg-conquista is-${c.raridade}${c.ok ? " is-ok" : ""}` });
      const m = card.createDiv({ cls: `erpg-medalha is-${c.raridade}${c.ok ? " is-ok" : ""}` });
      m.style.setProperty("--p", `${Math.round((c.atual / c.meta) * 100)}%`);
      icone(m, c.icone);
      const info = card.createDiv({ cls: "erpg-conquista-info" });
      const topo = info.createDiv({ cls: "erpg-conquista-topo" });
      topo.createSpan({ cls: "erpg-conquista-nome", text: c.nome });
      topo.createSpan({ cls: "erpg-meta is-ouro", text: RARIDADE[c.raridade] });
      info.createDiv({ cls: "erpg-meta", text: c.desc });
      const linha = info.createDiv({ cls: "erpg-linha" });
      barra(linha, c.atual / c.meta, "erpg-barra", `Progresso de ${c.nome}`);
      linha.createSpan({ cls: `erpg-num${c.ok ? " is-ouro" : ""}`, text: c.ok ? "feito" : `${c.atual}/${c.meta}` });
    }
  }
}

// ---------------------------------------------------------------- Próximos passos
/** O próximo tópico de CADA trilha, com o progresso dela. Clicar no nome troca a aba do mapa. */
export function proximos(root: HTMLElement, ctx: Ctx) {
  const { snap } = ctx;
  const corpo = painel(root, "compass", "Próximos passos", undefined, "is-proximos");
  if (!snap.trilhas.length) {
    vazio(corpo, "Nenhuma trilha.", "Crie uma nota com a propriedade tipo: trilha, seções com “#” e tópicos “- [ ] [[Nota]] — descrição”.");
    return;
  }
  const area = corpo.createDiv({ cls: "erpg-rola erpg-proximos" });
  for (const t of snap.trilhas) {
    const todos = t.regioes.flatMap((r) => r.topicos);
    const feitos = todos.filter((x) => x.feito).length;
    const bloco = area.createDiv({ cls: "erpg-proximo" });
    const cab = bloco.createDiv({ cls: "erpg-linha" });
    const nome = cab.createEl("button", { cls: "erpg-origem", text: t.nome, attr: { "aria-label": `Ver a trilha ${t.nome} no mapa` } });
    nome.addEventListener("click", () => { ctx.estado.trilha = t.caminho; ctx.acoes.redesenhar(); });
    barra(cab, todos.length ? feitos / todos.length : 0, "erpg-barra", `Progresso em ${t.nome}`);
    cab.createSpan({ cls: "erpg-num", text: `${feitos}/${todos.length}` });
    const passos = proximosPassos(t);
    for (const x of passos) topico(bloco, ctx, t.caminho, x.topico, x.regiao);
    if (todos.length && feitos === todos.length) vazio(bloco, "Trilha completa.");
    else if (t.livre) escolherSecao(bloco, ctx, t, passos.length > 0);
  }
}

/**
 * Trilha livre: não existe "a próxima" até você escolher uma seção (uma linguagem, um app).
 * A escolha fica na própria nota da trilha, na propriedade `foco`.
 */
function escolherSecao(parent: HTMLElement, ctx: Ctx, t: Trilha, comecou: boolean) {
  const pendentes = t.regioes.filter((r) => r.topicos.some((x) => !x.feito));
  const foco = pendentes.find((r) => r.nome === t.foco);
  if (foco) {
    if (pendentes.length > 1) botao(parent.createDiv({ cls: "erpg-acoes" }), "Trocar o foco", () => ctx.acoes.focar(t, null), { icone: "shuffle", variante: "discreto", pequeno: true });
    return;
  }
  // Sem explicação na tela, pra a trilha de baixo não sumir: ela vai pro leitor de tela.
  const rotulo = comecou ? `${t.nome}: focar em uma seção só` : `${t.nome}, sem ordem obrigatória: escolha por onde começar`;
  // Seções embaixo de um título `#` (ex.: os níveis da Oficina) ficam numa fila por título.
  const filas = new Map<string, HTMLElement>();
  const filaDe = (grupo: string) => {
    const pronta = filas.get(grupo);
    if (pronta) return pronta;
    if (grupo) parent.createDiv({ cls: "erpg-rotulo", text: grupo });
    const nova = parent.createDiv({ cls: "erpg-acoes", attr: { role: "group", "aria-label": grupo ? `${rotulo}. ${grupo}` : rotulo } });
    filas.set(grupo, nova);
    return nova;
  };
  for (const r of pendentes) botao(filaDe(r.nivelTitulo === 2 ? r.grupo : ""), r.nome, () => ctx.acoes.focar(t, r.nome), { variante: "secundario", pequeno: true, titulo: r.desc || `Focar em ${r.nome}` });
}

// ---------------------------------------------------------------- Revisão espaçada (com as perguntas das notas)
/** "caixa N" é jargão do método Leitner: explica no hover. */
function dicaCaixa(caixa: number, intervalos: number[]): string {
  return `Caixa ${caixa} da revisão espaçada: quanto maior a caixa, mais longe a próxima revisão (esta volta a cada ${intervalos[caixa] ?? "?"} dia(s)).`;
}

const LETRAS_ATALHO = ["a", "b", "c", "d", "e"] as const;

/**
 * Alternativas clicáveis (ou tecla A-E). Ao escolher, marca a certa em verde, a escolhida errada
 * em vermelho e abre a explicação. E se a nota não disser qual é a certa? Só abre a explicação.
 */
function alternativas(parent: HTMLElement, ctx: Ctx, alts: string[], correta: number | undefined, origem: string) {
  const { estado } = ctx;
  const respondida = estado.escolha !== null;
  const lista = parent.createDiv({ cls: "erpg-alternativas", attr: { role: "group", "aria-label": "Alternativas" } });
  alts.forEach((alt, k) => {
    const letra = String.fromCharCode(97 + k);
    let cls = "erpg-alt";
    if (respondida && k === correta) cls += " is-certa";
    else if (respondida && k === estado.escolha) cls += " is-errada";
    const atalho = LETRAS_ATALHO[k];
    const attr: Record<string, string> = { "aria-label": `Alternativa ${letra}` };
    if (atalho && !respondida) Object.assign(attr, { "data-atalho": atalho, "aria-keyshortcuts": atalho.toUpperCase() });
    const b = lista.createEl("button", { cls, attr });
    b.disabled = respondida;
    b.createSpan({ cls: "erpg-alt-letra", text: letra.toUpperCase() });
    md(ctx, b.createSpan({ cls: "erpg-alt-texto" }), alt, origem);
    b.addEventListener("click", () => {
      estado.escolha = k;
      estado.mostrarResposta = true;
      ctx.acoes.redesenhar();
    });
  });
}

export function revisao(root: HTMLElement, ctx: Ctx) {
  const { snap, settings, estado } = ctx;
  const { hoje: fila, adiadas } = ctx.fila;
  const qtdPerguntas = (caminho: string) => snap.perguntas.filter((p) => p.caminho === caminho).length;

  // E se a nota em revisão saiu da fila (revisada em outro lugar, apagada)? Volta para a lista.
  const pos = estado.revisando ? fila.findIndex((x) => x.n.caminho === estado.revisando) : -1;
  if (estado.revisando && pos < 0) estado.revisando = null;

  const depois = adiadas ? ` · +${adiadas} depois` : "";
  const sub = !fila.length ? undefined : pos >= 0 ? `${pos + 1} de ${fila.length} hoje` : `Hoje: ${fila.length}${depois}`;
  const corpo = painel(root, "repeat", "Revisar", sub, "is-revisao");
  if (!snap.notas.length) {
    vazio(corpo, "Nenhuma nota de estudo encontrada.", "Notas com a propriedade nivel (escrito, praticado ou projeto) entram aqui.");
    return;
  }
  if (!fila.length) {
    if (adiadas) {
      vazio(corpo, "Revisões de hoje feitas!", `Mais ${adiadas} ${adiadas === 1 ? "nota nova entra" : "notas novas entram"} nos próximos dias (${settings.novasPorDia} por dia, em Configurações).`);
      return;
    }
    if (settings.soEstudadas && !snap.notas.some(jaEstudada)) {
      vazio(corpo, "Nada para revisar ainda.", "Estude um tópico e marque em Próximos passos: as perguntas dele aparecem aqui.");
      return;
    }
    const prox = snap.notas.filter((n) => n.revisado).map((n) => infoRevisao(n, snap.hoje, settings.intervalos).proxima).filter((x): x is string => !!x).sort()[0];
    vazio(corpo, "Nada para revisar hoje.", prox ? `Próxima revisão ${relativo(prox, snap.hoje)}.` : undefined);
    return;
  }

  // ---- Modo revisão: uma nota por vez, com as perguntas dela
  const atual = pos >= 0 ? fila[pos] : undefined;
  if (atual) {
    const n = atual.n;
    const proxima = fila[pos + 1]?.n.caminho ?? null;
    const perguntas = snap.perguntas.filter((p) => p.caminho === n.caminho);

    const origem = corpo.createEl("button", { cls: "erpg-origem", text: n.label, attr: { "aria-label": `Abrir a nota ${n.label}` } });
    origem.addEventListener("click", (ev) => ctx.acoes.abrirNota(n.caminho, ev.ctrlKey || ev.metaKey));
    // Posição da pergunta vai na linha de meta (não como rótulo em cima da pergunta).
    const i = Math.min(estado.perguntaIdx, Math.max(0, perguntas.length - 1));
    const qual = perguntas.length ? ` · pergunta ${i + 1} de ${perguntas.length}` : "";
    corpo.createDiv(atual.revisado
      ? { cls: "erpg-meta", text: `caixa ${atual.caixa} · revisada ${relativo(atual.revisado, snap.hoje)}${qual}`, attr: { title: dicaCaixa(atual.caixa, settings.intervalos) } }
      : { cls: "erpg-meta", text: `primeira revisão${qual}` });

    if (perguntas.length) {
      const p = perguntas[i]!;
      const area = corpo.createDiv({ cls: "erpg-rola erpg-cartao" });
      md(ctx,area.createDiv({ cls: "erpg-pergunta" }), p.pergunta, n.caminho);
      if (p.alternativas?.length) alternativas(area, ctx, p.alternativas, p.correta, n.caminho);
      if (estado.mostrarResposta) {
        const resp = area.createDiv({ cls: "erpg-resposta" });
        const { escolha } = estado;
        if (escolha !== null && p.correta !== undefined) {
          const acertou = escolha === p.correta;
          resp.createDiv({ cls: `erpg-veredito-alt ${acertou ? "is-certa" : "is-errada"}`, text: acertou ? "Acertou!" : `Errou. A certa é a ${String.fromCharCode(97 + p.correta)})` });
        }
        md(ctx, resp.createDiv(), p.resposta, n.caminho);
      }
      const row = corpo.createDiv({ cls: "erpg-acoes" });
      botao(row, estado.mostrarResposta ? "Esconder" : "Ver resposta", () => { estado.mostrarResposta = !estado.mostrarResposta; ctx.acoes.redesenhar(); }, { icone: "eye", pequeno: true, variante: "secundario", atalho: "espaco" });
      if (i < perguntas.length - 1) botao(row, "Próxima pergunta", () => { estado.perguntaIdx = i + 1; estado.mostrarResposta = false; estado.escolha = null; ctx.acoes.redesenhar(); }, { icone: "arrow-right", pequeno: true, variante: "secundario", atalho: "seta" });
    } else {
      const v = corpo.createDiv({ cls: "erpg-rola erpg-cartao" });
      vazio(v, "Essa nota não tem perguntas.", "Abra, releia e diga se lembrou. Para se testar aqui, adicione na nota callouts “> [!question]- Pergunta” com a resposta embaixo.");
      botao(corpo.createDiv({ cls: "erpg-acoes" }), "Abrir nota", (ev) => ctx.acoes.abrirNota(n.caminho, ev.ctrlKey || ev.metaKey), { icone: "external-link", pequeno: true, variante: "secundario" });
    }

    const caixaSeLembrar = aposLembrar({ caixa: n.caixa, revisado: n.revisado }, settings.intervalos);
    const dias = settings.intervalos[caixaSeLembrar] ?? "?";
    const fim = corpo.createDiv({ cls: "erpg-acoes erpg-veredito" });
    botao(fim, `Lembrei · ${dias}d`, () => ctx.acoes.revisar(n, true, proxima), { icone: "check", titulo: `Sobe para a caixa ${caixaSeLembrar}: volta em ${dias} dia(s)`, atalho: "1" });
    botao(fim, "Esqueci · 1d", () => ctx.acoes.revisar(n, false, proxima), { icone: "rotate-ccw", variante: "secundario", titulo: "Volta para a caixa 1: revisa amanhã", atalho: "2" });
    const nav = fim.createDiv({ cls: "erpg-veredito-nav" });
    if (proxima) botao(nav, "Pular", () => ctx.acoes.revisarNota(proxima), { variante: "discreto", pequeno: true, titulo: "Deixa esta para depois (continua na fila)" });
    botao(nav, "Fila", () => ctx.acoes.revisarNota(null), { icone: "list", variante: "discreto", pequeno: true, titulo: "Voltar para a lista" });
    return;
  }

  // ---- Lista da fila de hoje: um único botão principal; cada linha também abre a revisão nela
  const topo = corpo.createDiv({ cls: "erpg-acoes" });
  const total = fila.reduce((a, x) => a + qtdPerguntas(x.n.caminho), 0);
  botao(topo, "Começar revisão", () => ctx.acoes.revisarNota(fila[0]!.n.caminho), { icone: "play" });
  if (total) topo.createSpan({ cls: "erpg-dica", text: `${total} ${total === 1 ? "pergunta" : "perguntas"} pra se testar` });

  const lista = corpo.createDiv({ cls: "erpg-revisoes erpg-rola" });
  for (const x of fila) {
    const q = qtdPerguntas(x.n.caminho);
    const quando = x.revisado ? `caixa ${x.caixa} · ${relativo(x.revisado, snap.hoje)}` : "nova";
    const meta = q ? `${quando} · ${q} ${q === 1 ? "pergunta" : "perguntas"}` : quando;
    const attr: Record<string, string> = { "aria-label": `Revisar ${x.n.label} (${meta})` };
    if (x.revisado) attr.title = dicaCaixa(x.caixa, settings.intervalos);
    const row = lista.createEl("button", { cls: "erpg-revisao", attr });
    row.addEventListener("click", () => ctx.acoes.revisarNota(x.n.caminho));
    row.createSpan({ cls: "erpg-revisao-nome", text: x.n.label });
    row.createSpan({ cls: "erpg-meta", text: meta });
  }
  if (adiadas) lista.createDiv({ cls: "erpg-dica erpg-revisoes-fim", text: `+${adiadas} ${adiadas === 1 ? "nota nova entra" : "notas novas entram"} nos próximos dias (${settings.novasPorDia} por dia).` });
}

// ---------------------------------------------------------------- Atividade
const SEGMENTOS = 10;
const DIAS = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

/** Um analisador de espectro: cada barra é uma semana, cada segmento um décimo da meta. Embaixo, os dias desta semana. */
export function cronica(root: HTMLElement, ctx: Ctx) {
  const { snap, prog, settings } = ctx;
  const semanas = minutosPorSemana(snap, Math.max(4, Math.min(52, settings.semanasNoCalendario)));
  const meta = settings.metaSemanalMin;
  const corpo = painel(root, "audio-lines", "Atividade", meta > 0 ? `${prog.minutosSemana} de ${meta} min na semana` : `${prog.minutosSemana} min na semana`, "is-cronica");
  // E se uma semana passou da meta? A escala cresce, pra barra não estourar o topo.
  const teto = Math.max(meta, 60, ...semanas.map((w) => w.minutos));

  const espectro = corpo.createDiv({ cls: "erpg-espectro", attr: { role: "img", "aria-label": `Minutos por semana nas últimas ${semanas.length} semanas` } });
  semanas.forEach((w, i) => {
    // Estudou um pouco? Pelo menos um segmento acende.
    const acesos = w.minutos ? Math.max(1, Math.round((w.minutos / teto) * SEGMENTOS)) : 0;
    const col = espectro.createDiv({ cls: `erpg-coluna${i === semanas.length - 1 ? " is-atual" : ""}`, attr: { title: `Semana de ${dataCurta(w.inicio)}: ${w.minutos} min` } });
    col.style.setProperty("--n", String(acesos));
  });
  const eixo = corpo.createDiv({ cls: "erpg-eixo", attr: { "aria-hidden": "true" } });
  eixo.createSpan({ text: dataCurta(semanas[0]!.inicio) });
  eixo.createSpan({ text: "esta semana" });

  const segunda = addDias(snap.hoje, -diaDaSemana(snap.hoje));
  const semana = corpo.createDiv({ cls: "erpg-semana" });
  DIAS.forEach((nome, k) => {
    const dia = addDias(segunda, k);
    const min = snap.diario.get(dia)?.minutos ?? 0;
    // Faixas configuráveis: cada faixa ultrapassada sobe um tom (até 3).
    const lv = min ? Math.min(3, 1 + settings.faixasCalendario.filter((f) => min >= f).length) : 0;
    const d = semana.createDiv({ cls: `erpg-dia is-n${lv}${dia === snap.hoje ? " is-hoje" : ""}`, attr: { title: `${dataCurta(dia)}: ${min} min` } });
    d.createSpan({ cls: "erpg-led" });
    d.createSpan({ text: nome });
  });
}

/** "2026-11-09" → "09/11" */
const dataCurta = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

// ---------------------------------------------------------------- Trilhas (mapa compacto)
export function mapa(root: HTMLElement, ctx: Ctx) {
  const { snap, estado } = ctx;
  // E se a trilha escolhida sumiu (renomeada/apagada)? Volta para a primeira.
  const ativa = snap.trilhas.find((t) => t.caminho === estado.trilha) ?? snap.trilhas[0];
  const conta = (t: Trilha) => { const x = t.regioes.flatMap((r) => r.topicos); return [x.filter((y) => y.feito).length, x.length] as const; };
  const [f, n] = ativa ? conta(ativa) : [0, 0];
  const corpo = painel(root, "map", "Trilhas", ativa ? `${f} de ${n} tópicos` : undefined, "is-mapa");
  if (!ativa) {
    vazio(corpo, "Nenhuma trilha.", "Crie uma nota com a propriedade tipo: trilha, seções com “#” e tópicos “- [ ] [[Nota]] — descrição”.");
    return;
  }

  // Uma aba por trilha: cada área de estudo fica separada.
  if (snap.trilhas.length > 1) {
    const abas = corpo.createDiv({ cls: "erpg-abas", attr: { role: "tablist" } });
    for (const t of snap.trilhas) {
      const [tf, tn] = conta(t);
      const sel = t === ativa;
      const aba = abas.createEl("button", { cls: `erpg-aba${sel ? " is-ativa" : ""}`, attr: { role: "tab", "aria-selected": String(sel) } });
      aba.createSpan({ text: t.nome });
      aba.createSpan({ cls: "erpg-num", text: `${tn ? Math.round((tf / tn) * 100) : 0}%` });
      aba.addEventListener("click", () => { estado.trilha = t.caminho; ctx.acoes.redesenhar(); });
    }
  }

  const ferramentas = corpo.createDiv({ cls: "erpg-acoes" });
  const busca = ferramentas.createEl("button", { cls: "erpg-busca", attr: { "aria-label": "Buscar tópico" } });
  icone(busca, "search");
  busca.createSpan({ text: "Buscar tópico" });
  busca.addEventListener("click", () => ctx.acoes.abrirTopicos(null));
  botao(ferramentas, "", (ev) => ctx.acoes.abrirNota(ativa.caminho, ev.ctrlKey || ev.metaKey), { icone: "external-link", variante: "secundario", pequeno: true, titulo: `Abrir a nota da trilha ${ativa.nome}` });

  // Regiões agrupadas pelo título `#` acima delas (estágios). Trilha sem estágios = um grupo só.
  const rola = corpo.createDiv({ cls: "erpg-rola" });
  let grid: HTMLElement | null = null;
  let grupoAtual: string | null = null;
  for (const r of ativa.regioes) {
    const g = r.nivelTitulo === 2 ? r.grupo : "";
    if (!grid || g !== grupoAtual) {
      grupoAtual = g;
      if (g) rola.createDiv({ cls: "erpg-rotulo", text: g });
      grid = rola.createDiv({ cls: "erpg-regioes" });
    }
    const feitos = r.topicos.filter((x) => x.feito).length;
    const b = grid.createEl("button", {
      cls: `erpg-regiao${feitos === r.topicos.length ? " is-conquistada" : ""}${r.destaque ? " is-destaque" : ""}`,
      attr: { title: `${r.nome}: ${feitos} de ${r.topicos.length}${r.desc ? `
${r.desc}` : ""}` },
    });
    b.createSpan({ cls: "erpg-regiao-nome", text: r.nome });
    b.createSpan({ cls: "erpg-num", text: `${feitos}/${r.topicos.length}` });
    barra(b, feitos / r.topicos.length, "erpg-barra");
    b.addEventListener("click", () => ctx.acoes.abrirTopicos({ trilha: ativa.caminho, regiao: r.nome }));
  }
}

/** Card de um tópico (usado no painel da missão e na janela de tópicos). */
export function topico(parent: HTMLElement, ctx: Ctx, trilha: string, tp: Topico, contexto?: string) {
  const card = parent.createDiv({ cls: `erpg-topico${tp.feito ? " is-feito" : ""}` });
  const chk = card.createEl("button", { cls: "erpg-check", attr: { "aria-label": tp.feito ? `Desmarcar ${tp.label}` : `Marcar ${tp.label} como praticado`, "aria-pressed": String(tp.feito) } });
  icone(chk, "check");
  chk.addEventListener("click", () => ctx.acoes.alternarTopico(trilha, tp));
  const corpo = card.createEl("button", { cls: "erpg-topico-corpo", attr: { "aria-label": tp.caminho ? `Abrir ${tp.label}` : `Criar a nota ${tp.label}` } });
  const nome = corpo.createDiv({ cls: "erpg-topico-nome", text: tp.label });
  if (!tp.caminho) nome.createSpan({ cls: "erpg-selo-novo", text: "sem nota" });
  if (tp.desc) corpo.createDiv({ cls: "erpg-topico-desc", text: tp.desc });
  const nota = tp.caminho ? ctx.snap.notas.find((n) => n.caminho === tp.caminho) : undefined;
  if (nota) {
    // Rodapé do card: o nível da nota e, se a nota tiver, quanto tempo leva estudar e quanto leva só rever.
    const pe = corpo.createDiv({ cls: "erpg-topico-pe" });
    if (contexto) pe.createSpan({ text: contexto });
    const imp = nota.importancia ?? tp.importancia;
    if (imp) pe.createSpan({ cls: `erpg-imp is-${imp}`, text: NOME_IMPORTANCIA[imp], attr: { title: `Importância ${NOME_IMPORTANCIA[imp]} pra primeira vaga` } });
    // "escrito" é o ponto de partida de toda nota: só aparece quando já passou dele.
    if (nota.nivel !== "escrito") pe.createSpan({ text: NOME_NIVEL[nota.nivel] });
    const tempo = (cls: string, ic: string, texto: string, dica: string) => {
      const t = pe.createSpan({ cls, attr: { title: dica } });
      icone(t, ic);
      t.createSpan({ text: texto });
    };
    if (nota.tempo) tempo("erpg-tempo", "timer", nota.tempo, `Estudar ${nota.label} do zero: ${nota.tempo}`);
    if (nota.tempoRever) tempo("erpg-tempo is-rever", "repeat", `rever ${nota.tempoRever}`, `Já estudou ${nota.label}? Pra rever: ${nota.tempoRever}`);
  } else if (tp.importancia) {
    // Tópico ainda sem nota (ou projeto): a importância vem da própria linha da trilha.
    const pe = corpo.createDiv({ cls: "erpg-topico-pe" });
    if (contexto) pe.createSpan({ text: contexto });
    pe.createSpan({ cls: `erpg-imp is-${tp.importancia}`, text: NOME_IMPORTANCIA[tp.importancia] });
  }
  corpo.addEventListener("click", (ev) => ctx.acoes.abrirNota(tp.caminho ?? tp.alvo, ev.ctrlKey || ev.metaKey));
}

/** Lista de tópicos de uma região, ou o resultado de uma busca em todas as trilhas. */
export function listaTopicos(parent: HTMLElement, ctx: Ctx, alvo: { trilha: string; regiao: string } | null, busca: string) {
  const q = normalizar(busca.trim());
  const achados: { t: Trilha; r: string; tp: Topico }[] = [];
  for (const t of ctx.snap.trilhas) for (const r of t.regioes) {
    const naRegiao = alvo && t.caminho === alvo.trilha && r.nome === alvo.regiao;
    for (const tp of r.topicos) {
      if (q ? normalizar(`${tp.label} ${tp.desc}`).includes(q) : naRegiao) achados.push({ t, r: r.nome, tp });
    }
  }
  if (!achados.length) { vazio(parent, q ? "Nada encontrado." : "Essa região não existe mais."); return; }
  const g = parent.createDiv({ cls: "erpg-topicos" });
  achados.slice(0, 120).forEach((a) => topico(g, ctx, a.t.caminho, a.tp, q ? `${a.t.nome} · ${a.r}` : undefined));
}

function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
