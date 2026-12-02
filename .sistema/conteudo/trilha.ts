// Converte uma trilha (Roadmap, Inglês) do formato antigo pro modelo novo, sem perder progresso:
//  - títulos sem emoji; "⭐" vira o sufixo " · destaque" (o parseTrilha do plugin reconhece);
//  - linhas "> 🎯 / ✅ / 🔨" viram "> **Objetivo:** / **Pronto pra seguir quando** / **Projeto do estágio:**" sem emoji;
//  - tópico "- [x] [[Nota]] — 🔥 🧪 desc" vira "- [x] [[Nota]] — alta · desc", com a importância
//    tirada da PRÓPRIA nota (propriedade importancia) e, sem nota, do emoji antigo (🔥 alta, 📌 media, 💤 baixa);
//  - o [ ]/[x] de cada tópico nunca muda.
// Função pura: quem lê e grava os arquivos é o script que chama.

// Regional_Indicator: as bandeiras (🇺🇸) são duas "letras regionais", não pictogramas.
const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{20E3}]/gu;
const ANTIGO: Record<string, string> = { "🔥": "alta", "📌": "media", "💤": "baixa" };

const semEmoji = (t: string) => t.replace(/(?:[0-9#*]\u{FE0F}?\u{20E3})/gu, "").replace(EMOJI, "").replace(/[ \t]{2,}/g, " ").replace(/\s+$/, "");

/** `importanciaDe(nome)` devolve a importância da nota que existe com esse nome, ou null. */
export function migrarTrilha(texto: string, importanciaDe: (nome: string) => string | null): string {
  return texto.replace(/\r\n/g, "\n").split("\n").map((linha) => {
    const h = linha.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const destaque = /⭐/u.test(h[2]!);
      const titulo = semEmoji(h[2]!).trim();
      return `${h[1]} ${titulo}${destaque && !/· destaque$/.test(titulo) ? " · destaque" : ""}`;
    }
    const topico = linha.match(/^(\s*- \[[ xX]\] )(\[\[[^\]]+\]\])(\s*[—–-]\s*)?(.*)$/);
    if (topico) {
      const [, inicio, link, , resto = ""] = topico;
      const nome = link!.slice(2, -2).split("|")[0]!.split("#")[0]!.split("/").pop()!.trim();
      const jaTem = resto.match(/^(alta|media|baixa)\s*·\s*(.*)$/);
      const antigo = Object.keys(ANTIGO).find((e) => resto.includes(e));
      const nivel = importanciaDe(nome) ?? jaTem?.[1] ?? (antigo ? ANTIGO[antigo]! : null);
      const desc = semEmoji(jaTem ? jaTem[2]! : resto).trim();
      return `${inicio}${link}${nivel || desc ? " — " : ""}${nivel ? `${nivel}${desc ? " · " : ""}` : ""}${desc}`;
    }
    return semEmoji(linha)
      .replace(/^>\s*\*\*Objetivo:\*\*/, "> **Objetivo:**")
      .replace(/^>\s+\*\*/, "> **");
  }).join("\n");
}
