---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[DOM e Eventos]]"
  - "[[Async e Await]]"
  - "[[HTTP]]"
proximo: "[[Web Storage]]"
relacionados:
  - "[[TanStack Query]]"
  - "[[CORS]]"
  - "[[Validação com Zod]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Fetch API

> [!abstract] Por que isso importa
> Toda tela que mostra dados de um servidor faz uma requisição, e no navegador (e no Node 18+) isso é o `fetch`. O bug mais comum de quem começa: o `fetch` **não dá erro** quando a API responde 404 ou 500, e a tela mostra "undefined" em vez de uma mensagem de erro. Saber os três estados de toda requisição (carregando, deu certo, deu erro) é a base de qualquer interface que fala com uma API.

**Ao final, você consegue:**
- fazer GET e POST com `fetch`, mandando JSON e o token de autenticação;
- tratar os dois tipos de falha: a rede que caiu e a resposta com status de erro;
- mostrar carregando, sucesso e erro na tela, e cancelar uma requisição que não importa mais.

## O pedido no restaurante

O gancho: `fetch` é **fazer o pedido no restaurante**. Você faz o pedido e recebe uma comanda (a Promise); a comida chega depois. E chegar comida **não quer dizer que veio o prato certo**: pode chegar o garçom dizendo "acabou" (um 404). Você confere o que chegou antes de comer.

```ts
const resposta = await fetch("https://api.duos.dev/jogadores?jogo=valorant");
if (!resposta.ok) {                                    // ok é true só pra status 200 a 299
  throw new Error(`a API respondeu ${resposta.status}`);
}
const dados = await resposta.json();                  // ler o corpo também é assíncrono
```

São **dois** `await`: um pra resposta chegar (os headers e o status) e outro pra ler o corpo.

> [!warning] Erro comum
> Achar que o `fetch` rejeita em erro HTTP. Ele só rejeita quando **não houve resposta** (sem internet, DNS errado, bloqueio de [[CORS]]). Um 404 ou um 500 é uma resposta que chegou, e a Promise resolve normalmente. Sem conferir o `resposta.ok`, o código segue e faz `.json()` numa página de erro.

## Mandar dados: POST com JSON e token

```ts
async function curtir(jogadorId: number, token: string) {
  const resposta = await fetch(`/api/jogadores/${jogadorId}/curtidas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",     // sem isso o servidor não lê o corpo como JSON
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ origem: "busca" }), // o corpo vai como texto
  });
  if (!resposta.ok) throw new ErroDaApi(resposta.status, await resposta.json());
  return resposta.json() as Promise<{ match: boolean }>;
}
```

O corpo é texto, por isso o `JSON.stringify`. E o `Content-Type` é o que faz o servidor entender que aquele texto é JSON ([[HTTP]]).

## Os três estados da tela

Toda requisição deixa a tela em um de três estados, e a interface precisa mostrar os três:

```ts
async function carregarJogadores() {
  lista.setAttribute("aria-busy", "true");
  mensagem.textContent = "Carregando...";           // 1. carregando
  try {
    const jogadores = await buscarJogadores();
    desenhar(jogadores);                            // 2. deu certo
    mensagem.textContent = jogadores.length ? "" : "Nenhum jogador com esses filtros.";
  } catch (erro) {
    mensagem.textContent = "Não deu pra carregar. Tente de novo.";  // 3. deu erro
  } finally {
    lista.removeAttribute("aria-busy");
  }
}
```

Repare no quarto estado escondido: deu certo, mas **veio vazio**. Uma lista vazia sem mensagem parece bug. No React, a biblioteca [[TanStack Query]] cuida desses estados por você, mas são exatamente estes.

## Cancelar e limitar o tempo

Se a pessoa digita na busca, cada letra dispara uma requisição, e as respostas podem chegar **fora de ordem**: a busca por "sov" chega depois da por "sova" e sobrescreve o resultado certo. O `AbortController` cancela a anterior:

```ts
let controle: AbortController | undefined;

async function buscar(termo: string) {
  controle?.abort();                     // cancela a busca anterior, se ainda estiver no ar
  controle = new AbortController();
  try {
    const r = await fetch(`/api/jogadores?nick=${encodeURIComponent(termo)}`, { signal: controle.signal });
    desenhar(await r.json());
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === "AbortError") return; // cancelada: normal
    throw erro;
  }
}
```

Pra não esperar pra sempre uma API que travou, `signal: AbortSignal.timeout(8000)` desiste depois de 8 segundos ([[Retry, Timeout e Fallback]]).

> [!warning] Erro comum
> Montar a URL com o termo cru: `` `/api?nick=${termo}` ``. Um nick com `&` ou `#` quebra a URL. Use `encodeURIComponent(termo)` ou, melhor, `new URLSearchParams({ nick: termo, jogo })`, que codifica tudo.

## Resumo

- `fetch` é o pedido no restaurante: chegar resposta não quer dizer que veio o certo; confira o `resposta.ok`.
- Ele só rejeita quando não há resposta (rede, CORS); 404 e 500 resolvem normalmente.
- POST com JSON: `method`, `Content-Type: application/json` e `body: JSON.stringify(...)`.
- Toda tela que busca dados mostra carregando, sucesso, vazio e erro.
- `AbortController` cancela a requisição velha; `AbortSignal.timeout` limita a espera; parâmetros com `URLSearchParams`.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/fetch/` (um `index.html` e um `main.js`).

**Desafio (35 min).** Faça uma busca de usuários do GitHub: um campo de texto que, a cada letra (com um intervalo mínimo de 300 ms entre buscas), chama `https://api.github.com/search/users?q=<termo>` e mostra os 10 primeiros com avatar e login. Trate os quatro estados (carregando, resultado, vazio e erro), cancele a busca anterior quando chegar uma nova, e mostre uma mensagem específica quando o status for 403 (o limite de requisições do GitHub).

> [!todo] Pronto quando
> - digitar rápido não mostra resultados de buscas antigas;
> - buscar um nome que não existe mostra "nenhum usuário encontrado";
> - desligar a internet e buscar mostra uma mensagem de erro, não uma tela vazia;
> - estourar o limite (muitas buscas seguidas) mostra uma mensagem sobre o limite.

> [!tip]- Dica
> O "intervalo mínimo" é um *debounce*: guarde o id de um `setTimeout`, cancele com `clearTimeout` a cada letra e só busque quando a pessoa parar de digitar por 300 ms. O avatar vem no campo `avatar_url` de cada item.

> [!success]- Solução
> ```js
> const campo = document.querySelector("#busca");
> const lista = document.querySelector("#lista");
> const msg = document.querySelector("#mensagem");
> let espera, controle;
>
> campo.addEventListener("input", () => {
>   clearTimeout(espera);
>   espera = setTimeout(() => buscar(campo.value.trim()), 300); // debounce
> });
>
> async function buscar(termo) {
>   controle?.abort();
>   if (!termo) { lista.replaceChildren(); msg.textContent = ""; return; }
>   controle = new AbortController();
>   msg.textContent = "Carregando...";
>   try {
>     const url = `https://api.github.com/search/users?${new URLSearchParams({ q: termo, per_page: "10" })}`;
>     const r = await fetch(url, { signal: controle.signal });
>     if (r.status === 403) { msg.textContent = "Limite de buscas do GitHub atingido. Espere um minuto."; return; }
>     if (!r.ok) throw new Error(`status ${r.status}`);
>     const { items } = await r.json();
>     lista.replaceChildren(...items.map((u) => {
>       const li = document.createElement("li");
>       const img = document.createElement("img");
>       img.src = u.avatar_url; img.alt = ""; img.width = 32;
>       li.append(img, " ", u.login);
>       return li;
>     }));
>     msg.textContent = items.length ? "" : "Nenhum usuário encontrado.";
>   } catch (e) {
>     if (e.name === "AbortError") return;
>     msg.textContent = "Não deu pra buscar. Confira sua conexão.";
>   }
> }
> ```
> O erro mais comum é tratar o `AbortError` como erro de verdade: a cada letra a tela pisca "Não deu pra buscar" por causa da busca que você mesmo cancelou.

## Me teste

> [!question]- O `fetch` rejeita a Promise quando a API responde 404?
> Não. Ele só rejeita quando não há resposta (rede, DNS, CORS). Um 404 resolve normalmente, e é preciso conferir `resposta.ok` ou `resposta.status`.

> [!question]- O que é preciso pra mandar JSON num POST com fetch?
> `method: "POST"`, o header `Content-Type: application/json` e o corpo convertido com `JSON.stringify`.

> [!question]- Por que cancelar a requisição anterior numa busca que dispara a cada letra?
> Porque as respostas podem chegar fora de ordem, e uma busca antiga, chegando por último, sobrescreveria o resultado da busca atual.

> [!question]- Por que um `fetch` pra outra origem pode falhar mesmo com a API funcionando, segundo [[CORS]]?
> Porque o navegador bloqueia a leitura da resposta se o servidor não liberar a origem do seu site com o header `Access-Control-Allow-Origin`; nesse caso o `fetch` rejeita.

> [!question]+ Qual destes trechos trata corretamente uma resposta de erro?
> - a) `const dados = await (await fetch(url)).json();`
> - b) `const r = await fetch(url); if (!r.ok) throw new Error(String(r.status)); const dados = await r.json();`
> - c) `try { await fetch(url) } catch { /* trata 404 aqui */ }`
> - d) `fetch(url).then((r) => r.json()).catch(() => mostrarErro())`
>
> > [!check]- Resposta
> > **b)** Confere o status antes de ler o corpo. Em (a) e (d), um 404 segue como sucesso e o `.json()` lê a página de erro; em (c), o `catch` nunca pega um 404, porque o fetch não rejeita nesse caso.

## Consulta rápida

| Precisa de | Use |
|---|---|
| saber se deu certo | `resposta.ok` (200 a 299) e `resposta.status` |
| ler o corpo | `await resposta.json()` ou `.text()` |
| mandar JSON | `method`, `Content-Type: application/json`, `body: JSON.stringify(x)` |
| montar a query | `new URLSearchParams({ a, b })` |
| cancelar | `AbortController` e `signal` |
| limitar o tempo | `signal: AbortSignal.timeout(ms)` |

- [MDN: Usando a Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch): o guia completo, com headers, corpo e cancelamento.

## Conexões

**Antes:** [[DOM e Eventos]], [[Async e Await]], [[HTTP]] · **Depois:** [[Web Storage]] · **Relacionados:** [[TanStack Query]], [[CORS]], [[Validação com Zod]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
