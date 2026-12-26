// A faixa de pixels do topo: LEDs que pingam da borda, com pontilhado Bayer e meio-tom.
// Não é só enfeite: a parte acesa é o XP. Da esquerda até a fração do nível, os LEDs brilham;
// dali pra frente ficam apagados. Com uma sessão de estudo rodando, a faixa se mexe devagar.

const CELULA = 7;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const ruido = (x: number) => { const i = Math.floor(x), k = (1 - Math.cos((x - i) * Math.PI)) / 2; return hash(i) * (1 - k) + hash(i + 1) * k; };
function ruido2(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash(a * 57.3 + b * 113.1);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}

/** Desenha um quadro. `t` é o tempo em segundos; as cores vêm do CSS (tema escuro ou claro). */
function quadro(c: HTMLCanvasElement, fracao: number, t: number) {
  const { clientWidth: w, clientHeight: h } = c;
  const g = c.getContext("2d");
  if (!g || !w || !h) return;
  const dpr = window.devicePixelRatio || 1;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const css = getComputedStyle(c);
  const aceso = css.getPropertyValue("--texto").trim(), apagado = css.getPropertyValue("--led-apagado").trim();
  const colunas = Math.ceil(w / CELULA), linhas = Math.floor(h / CELULA);
  const limite = fracao * colunas;

  for (let x = 0; x < colunas; x++) {
    const ligado = x < limite;
    const onda = 0.42 + 0.14 * Math.sin(x * 0.045 + t * 0.35) + 0.12 * ruido(x * 0.11 + t * 0.25) + 0.09 * ruido(x * 0.37 - t * 0.6);
    const semente = hash(x * 3.7);
    const pingo = semente > 0.8 ? Math.max(0, Math.sin(t * (0.35 + semente * 0.5) + x)) * 0.45 : 0;
    const fundo = Math.min(1, onda + pingo) * linhas;
    for (let y = 0; y < fundo; y++) {
      const v = 1 - (y / fundo) ** 2.2;
      const densidade = v * (0.5 + 0.75 * ruido2(x * 0.09 + t * 0.12, y * 0.17 - t * 0.08));
      if (densidade * 1.15 < BAYER[((y & 3) << 2) | (x & 3)]!) continue;
      const ponta = pingo > 0.12 && v < 0.22;
      const tam = Math.min(6, Math.max(2, Math.round(1.75 + 4.1 * densidade)));
      const brilho = ruido2(x * 0.045 - t * 0.07, y * 0.07 + 40);
      g.fillStyle = ligado ? aceso : apagado;
      g.globalAlpha = !ligado ? 1 : ponta ? 1 : Math.min(1, 0.22 + 0.78 * Math.max(0, v * 0.45 + brilho * 0.75 - 0.12) ** 1.2);
      g.fillRect(x * CELULA + (CELULA - tam) / 2, y * CELULA + (CELULA - tam) / 2, tam, tam);
    }
  }
  g.globalAlpha = 1;
}

/**
 * Liga a faixa a um canvas. Devolve a função que a desliga.
 * `entrada`: acende da esquerda até o XP atual (uma vez). `viva`: sessão rodando, movimento lento a 8 quadros/s.
 * E se a pessoa pede menos movimento no sistema? Desenha parada. E se a aba está escondida? Não desenha.
 */
export function ligarFaixa(c: HTMLCanvasElement, fracao: number, opcoes: { entrada: boolean; viva: boolean }): () => void {
  const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = 7.3;
  let atual = opcoes.entrada && !parado ? 0 : fracao;
  let tempo = t0, raf = 0;
  const desenhar = () => quadro(c, atual, tempo);
  const obs = new ResizeObserver(desenhar);
  obs.observe(c);

  if (atual !== fracao) {
    const inicio = performance.now();
    const passo = (agora: number) => {
      const k = Math.min(1, (agora - inicio) / 900);
      atual = fracao * (1 - (1 - k) ** 3);
      desenhar();
      if (k < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  }
  const relogio = opcoes.viva && !parado
    ? window.setInterval(() => { if (c.offsetParent) { tempo = t0 + performance.now() / 1000; desenhar(); } }, 125)
    : 0;
  return () => { obs.disconnect(); cancelAnimationFrame(raf); window.clearInterval(relogio); };
}
