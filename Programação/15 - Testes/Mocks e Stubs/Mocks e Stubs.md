---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Vitest]]"
  - "[[Interfaces e Classes Abstratas]]"
proximo: "[[TDD (Test Driven Development)]]"
relacionados:
  - "[[Dependency Injection]]"
  - "[[Datas e Fusos Horários]]"
  - "[[Retry, Timeout e Fallback]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/testes
nivel: escrito
revisado:
---

# Mocks e Stubs

> [!abstract] Por que isso importa
> Como testar uma função que manda e-mail sem mandar e-mail de verdade? Que consulta uma API paga? Que depende de "hoje" ser segunda-feira? Você troca a dependência real por uma versão falsa que você controla. Isso é dia a dia em qualquer base de código com testes, e saber quando **não** usar mock é tão importante quanto saber usar.

**Ao final, você consegue:**
- trocar uma dependência por um stub (resposta pronta) ou um mock (que registra as chamadas) com `vi.fn`;
- controlar o relógio com fake timers pra testar código que depende de data e de espera;
- reconhecer quando um teste tem mock demais e está testando o mock, não o código.

## O dublê de cinema

Na cena perigosa, entra o **dublê**: parece o ator o bastante pra cena funcionar, e ninguém se machuca. Esse é o gancho. Nos testes, o dublê (*test double*) substitui a dependência que é lenta, cara, imprevisível ou perigosa: a API externa, o envio de e-mail, o relógio, o banco.

Existem dois dublês que você mais vai usar:

- **Stub**: devolve uma resposta pronta. "Quando perguntarem a cotação, responda 5.20." Você usa pra **controlar a entrada** do código testado.
- **Mock**: além de responder, **registra como foi chamado**. Você usa pra **conferir que algo aconteceu** ("o e-mail foi enviado uma vez, pra este endereço").

## vi.fn: o dublê do Vitest

`vi.fn()` cria uma função falsa que lembra de todas as chamadas, e que pode devolver o que você quiser:

```ts
import { expect, it, vi } from "vitest";

interface Notificador { enviar(destino: string, msg: string): Promise<void> }

async function concluirEAvisar(tarefa: Tarefa, avisar: Notificador) {
  const concluida = { ...tarefa, concluida: true };
  await avisar.enviar(tarefa.responsavel, `"${tarefa.titulo}" foi concluída`);
  return concluida;
}

it("avisa o responsável ao concluir", async () => {
  const notificador = { enviar: vi.fn().mockResolvedValue(undefined) }; // mock

  await concluirEAvisar({ id: 1, titulo: "Deploy", concluida: false, responsavel: "ana@x.com" }, notificador);

  expect(notificador.enviar).toHaveBeenCalledOnce();
  expect(notificador.enviar).toHaveBeenCalledWith("ana@x.com", '"Deploy" foi concluída');
});
```

Isso só funcionou porque `concluirEAvisar` **recebe** o notificador de fora, em vez de criar um serviço de e-mail lá dentro. Receber as dependências por parâmetro é o que abre a porta pro dublê entrar, e é o assunto de [[Dependency Injection]].

Pra stubs, as formas mais comuns:

```ts
const cotacao = vi.fn().mockResolvedValue(5.2);             // Promise que resolve com 5.2
const falha = vi.fn().mockRejectedValue(new Error("503"));  // Promise que rejeita
const instavel = vi.fn()
  .mockRejectedValueOnce(new Error("503"))                  // 1ª chamada falha
  .mockResolvedValue(5.2);                                  // as próximas funcionam
```

O `instavel` é perfeito pra testar o retry de [[Retry, Timeout e Fallback]] sem rede nenhuma.

## Controlar o tempo: fake timers

Código que depende de "agora" ou de esperas é imprevisível: o teste passa de manhã e falha à noite, ou demora segundos esperando um `setTimeout`. O Vitest troca o relógio por um que você controla:

```ts
import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers()); // devolve o relógio de verdade

it("marca como atrasada depois do prazo", () => {
  vi.setSystemTime(new Date("2026-03-11T10:00:00-03:00")); // "hoje" é 11/03
  expect(estaAtrasada({ prazo: "2026-03-10" })).toBe(true);
});

it("tenta de novo depois de 1 segundo", async () => {
  const operacao = vi.fn().mockRejectedValueOnce(new Error("503")).mockResolvedValue("ok");
  const promessa = comRetry(operacao, { esperaBaseMs: 1000 });
  await vi.advanceTimersByTimeAsync(1000); // pula 1 segundo na hora
  await expect(promessa).resolves.toBe("ok");
});
```

O teste do retry, que levaria um segundo de verdade, roda instantaneamente.

## Quando não usar mock

Mock é uma ferramenta pras **bordas** do sistema (rede, e-mail, relógio, sorteio). Usado no meio do código, ele vira um problema: o teste passa a conferir **como** o código foi escrito, e não **o que** ele faz.

```ts
// Mock demais: testa a implementação, quebra a cada refatoração
it("adiciona tarefa", () => {
  const validar = vi.fn(); const gerarId = vi.fn().mockReturnValue(7);
  adicionar(lista, "X", { validar, gerarId });
  expect(validar).toHaveBeenCalled(); // e se você juntar validar e gerarId numa função só?
});

// Melhor: as regras são puras, use as de verdade e confira o resultado
it("adiciona tarefa", () => {
  expect(adicionar([], "Estudar").at(-1)!.titulo).toBe("Estudar");
});
```

> [!warning] Erro comum
> Mockar a coisa que você está testando, ou tudo em volta dela. Se o teste só passa porque cada dependência foi configurada pra devolver exatamente o esperado, ele não prova nada: você está testando o mock. Regra: **mock só nas bordas; regras de negócio, use as reais**.

> [!info]- Aprofundamento: vi.mock e vi.spyOn
> `vi.mock("./email.ts")` troca um módulo inteiro por uma versão falsa, útil quando o código importa a dependência direto em vez de recebê-la. `vi.spyOn(objeto, "metodo")` observa um método real (e pode trocar a resposta) sem substituir o objeto. Os dois funcionam, mas costumam ser sinal de que a dependência poderia ter sido recebida por parâmetro.

## Resumo

- O dublê de cinema substitui a dependência perigosa, lenta ou imprevisível: rede, e-mail, relógio, banco.
- Stub devolve resposta pronta (controla a entrada); mock registra as chamadas (confere que algo aconteceu).
- `vi.fn().mockResolvedValue(x)` e `toHaveBeenCalledWith(...)` resolvem a maioria dos casos.
- Fake timers controlam a data e as esperas: teste de tempo fica previsível e instantâneo.
- Mock só nas bordas; nas regras de negócio, use o código real, senão você testa o mock.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/mocks/`.

**Desafio (35 min).** Crie um `lembrete.ts` com a função `enviarLembretes(tarefas, notificador, agora)`, que envia uma mensagem pra cada tarefa não concluída cujo prazo vence nas próximas 24 horas, e devolve quantas mensagens enviou. Teste com Vitest: use `vi.fn()` como notificador, e fake timers (ou o parâmetro `agora`) pra fixar a data. Cubra: tarefa vencendo amanhã (envia), vencendo daqui a 3 dias (não envia), já concluída (não envia) e notificador que falha numa das mensagens (as outras continuam sendo enviadas).

> [!todo] Pronto quando
> - os quatro cenários estão testados e passando;
> - os testes conferem o destinatário e o texto da mensagem com `toHaveBeenCalledWith`;
> - nenhum teste depende da data real do computador;
> - a falha de uma mensagem não impede as outras.

> [!tip]- Dica
> Receber o `agora` como parâmetro (com valor padrão `new Date()`) é ainda mais simples que fake timers: no teste você passa a data que quiser. Pra continuar depois de uma falha, envolva cada envio num `try/catch` e conte só os que deram certo.

> [!success]- Solução
> ```ts
> // lembrete.ts
> export interface Notificador { enviar(destino: string, msg: string): Promise<void> }
> type Tarefa = { titulo: string; prazo: string; concluida: boolean; responsavel: string };
> const UM_DIA = 24 * 60 * 60 * 1000;
>
> export async function enviarLembretes(tarefas: Tarefa[], notificador: Notificador, agora = new Date()) {
>   let enviadas = 0;
>   for (const t of tarefas) {
>     const falta = new Date(t.prazo).getTime() - agora.getTime();
>     if (t.concluida || falta < 0 || falta > UM_DIA) continue;
>     try {
>       await notificador.enviar(t.responsavel, `Lembrete: "${t.titulo}" vence em breve`);
>       enviadas++;
>     } catch { /* uma falha não para as outras; aqui caberia um log */ }
>   }
>   return enviadas;
> }
>
> // lembrete.test.ts
> import { expect, it, vi } from "vitest";
> const agora = new Date("2026-03-10T09:00:00Z");
> const t = (titulo: string, prazo: string, concluida = false) => ({ titulo, prazo, concluida, responsavel: `${titulo}@x.com` });
>
> it("envia só pra quem vence em 24h e não está concluída", async () => {
>   const n = { enviar: vi.fn().mockResolvedValue(undefined) };
>   const total = await enviarLembretes(
>     [t("a", "2026-03-11T08:00:00Z"), t("b", "2026-03-13T09:00:00Z"), t("c", "2026-03-11T08:00:00Z", true)],
>     n, agora);
>   expect(total).toBe(1);
>   expect(n.enviar).toHaveBeenCalledWith("a@x.com", 'Lembrete: "a" vence em breve');
> });
>
> it("continua depois de uma falha", async () => {
>   const n = { enviar: vi.fn().mockRejectedValueOnce(new Error("smtp")).mockResolvedValue(undefined) };
>   const total = await enviarLembretes([t("a", "2026-03-11T08:00:00Z"), t("b", "2026-03-11T08:00:00Z")], n, agora);
>   expect(n.enviar).toHaveBeenCalledTimes(2);
>   expect(total).toBe(1);
> });
> ```
> O erro mais comum é usar `new Date()` dentro da função sem deixar trocar: o teste passa hoje e falha amanhã, quando "daqui a 24h" já é outro dia.

## Me teste

> [!question]- Qual a diferença entre stub e mock?
> O stub só devolve uma resposta pronta, pra controlar a entrada do código testado. O mock também registra como foi chamado, pra você conferir que uma interação aconteceu.

> [!question]- Por que receber as dependências por parâmetro facilita usar mocks?
> Porque o teste pode passar um dublê no lugar da dependência real. Se a função cria a dependência lá dentro (um `new ServicoDeEmail()`), não há como trocá-la sem truques.

> [!question]- Pra que servem os fake timers?
> Pra controlar a data atual e as esperas (`setTimeout`) no teste: ele fica previsível, independente do dia em que roda, e instantâneo, sem esperar de verdade.

> [!question]- No padrão Arrange-Act-Assert de [[Vitest]], em qual parte entra a criação do mock e em qual a conferência das chamadas?
> O mock é criado e configurado no Arrange; a conferência com `toHaveBeenCalledWith` fica no Assert, depois da ação.

> [!question]+ Qual destas é a melhor candidata a ser substituída por um mock num teste?
> - a) A função pura que calcula o desconto
> - b) O serviço que envia SMS pra um número real
> - c) A função que formata a data
> - d) O esquema Zod que valida a entrada
>
> > [!check]- Resposta
> > **b)** É uma borda: lenta, paga e com efeito no mundo real. As outras são lógica pura e previsível; mockar elas faria o teste conferir o mock, e não o seu código.

## Conexões

**Antes:** [[Vitest]], [[Interfaces e Classes Abstratas]] · **Depois:** [[TDD (Test Driven Development)]] · **Relacionados:** [[Dependency Injection]], [[Datas e Fusos Horários]], [[Retry, Timeout e Fallback]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
