import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { migrarTrilha } from "./trilha.ts";

const imp = (n: string) => ({ Terminal: "alta", Bash: "baixa" } as Record<string, string>)[n] ?? null;

describe("migrarTrilha", () => {
  it("tira emoji dos títulos e troca ⭐ por · destaque", () => {
    assert.equal(migrarTrilha("# 🌱 Estágio 1 · Primeiros passos", imp), "# Estágio 1 · Primeiros passos");
    assert.equal(migrarTrilha("## IA no Desenvolvimento ⭐", imp), "## IA no Desenvolvimento · destaque");
    assert.equal(migrarTrilha("# 1️⃣ Ferramentas", imp), "# Ferramentas");
  });
  it("tópico: importância da nota manda; sem nota, vale o emoji antigo; [x] preservado", () => {
    assert.equal(migrarTrilha("- [x] [[Terminal]] — 🔥 🧪 interface de linha de comando.", imp), "- [x] [[Terminal]] — alta · interface de linha de comando.");
    assert.equal(migrarTrilha("- [ ] [[Bash]] — 📌 🧪 shell padrão.", imp), "- [ ] [[Bash]] — baixa · shell padrão.");
    assert.equal(migrarTrilha("- [ ] [[Kafka]] — 💤 mensageria.", imp), "- [ ] [[Kafka]] — baixa · mensageria.");
    assert.equal(migrarTrilha("- [ ] [[Sem Nada]] — algo.", imp), "- [ ] [[Sem Nada]] — algo.");
  });
  it("linhas de estágio perdem o emoji e mantêm o texto", () => {
    assert.equal(migrarTrilha("> 🎯 **Objetivo:** Montar o ambiente.", imp), "> **Objetivo:** Montar o ambiente.");
    assert.equal(migrarTrilha("> ✅ **Pronto pra seguir quando** você cria.", imp), "> **Pronto pra seguir quando** você cria.");
  });
  it("rodar de novo não muda nada (idempotente)", () => {
    const uma = migrarTrilha("## Git ⭐\n- [x] [[Terminal]] — 🔥 cmd", imp);
    assert.equal(migrarTrilha(uma, imp), uma);
  });
});

describe("bandeiras", () => {
  it("tira bandeira (letras regionais) do título", () => {
    assert.equal(migrarTrilha("# 🇺🇸 Trilha de Inglês", imp), "# Trilha de Inglês");
  });
});
