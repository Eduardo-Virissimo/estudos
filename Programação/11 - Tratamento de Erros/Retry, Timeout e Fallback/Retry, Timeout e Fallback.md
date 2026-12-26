---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Exceções e try-catch]]"
  - "[[Promises]]"
proximo: "[[Orientação a Objetos]]"
relacionados:
  - "[[Async e Await]]"
  - "[[Logs]]"
tags:
  - programacao/erros
nivel: escrito
revisado:
---

# Retry, Timeout e Fallback

> [!abstract] Por que isso importa
> Toda chamada pela rede pode falhar por um motivo que não é culpa de ninguém: o servidor reiniciou, a conexão piscou, a API externa está sobrecarregada por dois segundos. Um sistema profissional não desiste na primeira falha temporária, não fica esperando pra sempre uma resposta que não vem e tem um plano B quando o serviço some. Essas três ideias aparecem em qualquer integração com API, e em perguntas de entrevista sobre resiliência.

**Ao final, você consegue:**
- separar falha temporária (vale tentar de novo) de falha permanente (não vale);
- implementar retry com backoff exponencial e jitter;
- colocar timeout numa chamada com `AbortSignal` e definir um fallback.

## Ligar de novo, mas não feito louco

Quando a ligação cai, você liga de novo. Se não atende, espera um pouco mais antes da próxima tentativa, e depois de algumas desiste e manda mensagem. Esse é o gancho, e ele tem as três ideias da nota: **tentar de novo** (retry), **não esperar pra sempre** tocando (timeout) e **ter outro jeito** de resolver (fallback).

Antes de tentar de novo, a pergunta mais importante: **essa falha é temporária?**

| Vale tentar de novo | Não vale |
|---|---|
| erro de rede, conexão recusada, timeout | `400 Bad Request` (você mandou algo errado) |
| `503 Service Unavailable`, `429 Too Many Requests` | `401`/`403` (falta permissão) |
| `500` em operação que pode repetir | `404` (o recurso não existe) |

Tentar de novo um `400` só manda o mesmo pedido errado mais três vezes.

## Retry com backoff exponencial

Tentar de novo **imediatamente** costuma piorar: se o servidor caiu por excesso de carga, mil clientes tentando de novo ao mesmo tempo o derrubam de novo. O **backoff exponencial** dobra a espera a cada tentativa (200 ms, 400 ms, 800 ms...), e o **jitter** sorteia um pouco esse tempo, pra os clientes não voltarem todos no mesmo instante.

```ts
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function comRetry<T>(
  operacao: () => Promise<T>,
  { tentativas = 3, esperaBaseMs = 200, podeRepetir = (_: unknown) => true } = {},
): Promise<T> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      return await operacao();
    } catch (erro) {
      if (tentativa >= tentativas || !podeRepetir(erro)) throw erro; // desiste
      const espera = esperaBaseMs * 2 ** (tentativa - 1);              // 200, 400, 800...
      const comJitter = espera / 2 + Math.random() * (espera / 2);    // entre 50% e 100%
      await esperar(comJitter);
    }
  }
}

const dados = await comRetry(() => buscarCotacao("USD"), {
  podeRepetir: (erro) => erro instanceof ErroTemporario,
});
```

O exemplo mostrou as duas travas que evitam o desastre: um **limite de tentativas** e a pergunta `podeRepetir`, que impede repetir erro permanente.

> [!warning] Erro comum
> Retry em operação que não pode ser repetida. Se `criarPagamento()` deu timeout, o pagamento pode ter sido criado e só a resposta se perdeu: tentar de novo cobra duas vezes. Só repita operações **idempotentes** (que dão o mesmo resultado se feitas duas vezes, como ler dados ou "marcar como concluída"), ou use uma chave de idempotência que o servidor reconhece.

## Timeout: não esperar pra sempre

Sem timeout, uma chamada pode ficar pendurada por minutos, segurando o usuário e os recursos do servidor. No Node 22+, o `fetch` aceita um sinal que cancela a requisição depois de um tempo:

```ts
async function buscarCotacao(moeda: string): Promise<number> {
  const resposta = await fetch(`https://api.exemplo.com/cotacao/${moeda}`, {
    signal: AbortSignal.timeout(3000), // desiste depois de 3 segundos
  });
  if (resposta.status >= 500) throw new ErroTemporario(`API respondeu ${resposta.status}`);
  if (!resposta.ok) throw new Error(`API respondeu ${resposta.status}`);
  return (await resposta.json()).valor;
}
```

Quando o tempo estoura, o `fetch` rejeita com um erro de nome `TimeoutError`. Esse é um ótimo candidato pro `podeRepetir` do retry.

## Fallback: o plano B

Às vezes, mesmo tentando, não dá. O **fallback** é o que você faz em vez de quebrar: devolver o último valor que deu certo (cache), um valor padrão, ou uma funcionalidade reduzida.

```ts
let ultimaCotacao: number | undefined;

async function cotacaoComFallback(moeda: string): Promise<{ valor: number; atualizada: boolean }> {
  try {
    ultimaCotacao = await comRetry(() => buscarCotacao(moeda), {
      podeRepetir: (e) => e instanceof ErroTemporario || (e instanceof Error && e.name === "TimeoutError"),
    });
    return { valor: ultimaCotacao, atualizada: true };
  } catch (erro) {
    logger.warn({ err: erro, moeda }, "cotação indisponível, usando a última conhecida");
    if (ultimaCotacao === undefined) throw erro; // sem plano B possível: deixa subir
    return { valor: ultimaCotacao, atualizada: false };
  }
}
```

O campo `atualizada: false` deixa a tela avisar "cotação de 10 minutos atrás", em vez de mentir que o valor é atual. Fallback bom é **honesto**.

> [!info]- Aprofundamento: circuit breaker
> Se uma API está fora do ar por 10 minutos, cada requisição sua ainda espera o timeout inteiro antes de cair no fallback. O padrão **circuit breaker** conta as falhas e, depois de várias seguidas, "abre o circuito": por um tempo, nem tenta chamar e vai direto pro fallback, testando de novo aos poucos. Bibliotecas como `opossum` implementam isso.

## Resumo

- Como numa ligação que cai: tente de novo com espera crescente, não fique tocando pra sempre, e tenha outro jeito de resolver.
- Só tente de novo falha temporária (rede, 503, 429, timeout); erro do cliente (400, 401, 404) não muda repetindo.
- Backoff exponencial dobra a espera; jitter sorteia um pouco pra os clientes não voltarem juntos.
- Só repita operação idempotente, ou você pode cobrar duas vezes.
- Timeout com `AbortSignal.timeout(ms)`; fallback bom avisa quando está usando um dado antigo.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/resiliencia/`.

**Desafio (35 min).** Escreva uma função `servicoInstavel()` que falha com `ErroTemporario` nas duas primeiras chamadas e funciona na terceira, e outra `servicoQuebrado()` que sempre lança `ErroPermanente`. Implemente `comRetry` com backoff exponencial, jitter e `podeRepetir`. Com testes de `node:assert`, prove que o instável funciona na terceira tentativa, que o quebrado **não** é repetido e que o limite de tentativas é respeitado.

> [!todo] Pronto quando
> - o serviço instável dá certo e foi chamado exatamente 3 vezes;
> - o serviço quebrado é chamado exatamente 1 vez antes de o erro subir;
> - com `tentativas: 2`, o instável falha e foi chamado 2 vezes;
> - as esperas crescem a cada tentativa (confira com um `console.log` da espera).

> [!tip]- Dica
> Conte as chamadas com uma variável fora da função (`let chamadas = 0`) e incremente dentro dela. Pra o teste não demorar, use `esperaBaseMs: 10`.

> [!success]- Solução
> ```ts
> import assert from "node:assert/strict";
>
> class ErroTemporario extends Error {}
> class ErroPermanente extends Error {}
> const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
>
> async function comRetry<T>(op: () => Promise<T>, o: { tentativas: number; esperaBaseMs: number; podeRepetir: (e: unknown) => boolean }): Promise<T> {
>   for (let t = 1; ; t++) {
>     try { return await op(); }
>     catch (e) {
>       if (t >= o.tentativas || !o.podeRepetir(e)) throw e;
>       const espera = o.esperaBaseMs * 2 ** (t - 1);
>       await esperar(espera / 2 + Math.random() * (espera / 2));
>     }
>   }
> }
>
> const opcoes = { tentativas: 3, esperaBaseMs: 10, podeRepetir: (e: unknown) => e instanceof ErroTemporario };
>
> let chamadas = 0;
> const instavel = async () => { chamadas++; if (chamadas < 3) throw new ErroTemporario("caiu"); return "ok"; };
> assert.equal(await comRetry(instavel, opcoes), "ok");
> assert.equal(chamadas, 3);
>
> let chamadasQuebrado = 0;
> const quebrado = async () => { chamadasQuebrado++; throw new ErroPermanente("400"); };
> await assert.rejects(comRetry(quebrado, opcoes), ErroPermanente);
> assert.equal(chamadasQuebrado, 1);
>
> chamadas = 0;
> await assert.rejects(comRetry(instavel, { ...opcoes, tentativas: 2 }), ErroTemporario);
> assert.equal(chamadas, 2);
> console.log("ok");
> ```
> O erro mais comum é esquecer o `await` no `return await op()`: sem ele, a Promise rejeitada sai do `try` sem ser capturada e o retry nunca acontece.

## Me teste

> [!question]- Por que não tentar de novo um erro 400?
> Porque é erro de quem fez o pedido (dados inválidos): o mesmo pedido vai falhar do mesmo jeito. Retry só ajuda em falha temporária.

> [!question]- O que o backoff exponencial e o jitter resolvem?
> O backoff dá tempo pro serviço se recuperar, dobrando a espera a cada tentativa. O jitter sorteia parte da espera pra milhares de clientes não tentarem de novo exatamente no mesmo instante e derrubarem o serviço outra vez.

> [!question]- Por que um retry pode cobrar um pagamento duas vezes?
> Porque um timeout não diz se a operação aconteceu: o pagamento pode ter sido criado e só a resposta se perdeu. Por isso só se repete operação idempotente, ou com chave de idempotência.

> [!question]- Por que o `return await` dentro do `try` é necessário no retry, segundo [[Async e Await]]?
> Sem o `await`, a função devolve a Promise e sai do `try` antes de ela rejeitar; a rejeição não é capturada e a nova tentativa nunca acontece.

> [!question]+ Qual destas operações é segura pra repetir automaticamente?
> - a) Criar um pedido de compra
> - b) Enviar um e-mail de boas-vindas
> - c) Buscar a lista de produtos
> - d) Transferir dinheiro entre contas
>
> > [!check]- Resposta
> > **c)** Ler dados é idempotente: buscar duas vezes dá o mesmo resultado e não muda nada. As outras têm efeito a cada execução: repetir criaria dois pedidos, dois e-mails ou duas transferências.

## Conexões

**Antes:** [[Exceções e try-catch]], [[Promises]] · **Depois:** [[Orientação a Objetos]] · **Relacionados:** [[Async e Await]], [[Logs]]
