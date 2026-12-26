---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Escalabilidade e Disponibilidade]]"
  - "[[Redis]]"
  - "[[HTTP]]"
proximo: "[[Lazy Loading]]"
relacionados:
  - "[[Memoization]]"
  - "[[Load Balancer e CDN]]"
  - "[[TanStack Query]]"
  - "[[Hierarquia de Memória]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Cache

> [!abstract] Por que isso importa
> Cache é a forma mais barata de deixar um sistema rápido: em vez de buscar ou calcular de novo, guardar o resultado perto de quem usa. Ele existe em todas as camadas, do navegador ao banco, e você já usou alguns (o [[Redis]], o [[TanStack Query]], o `useMemo`). Mas é também uma fonte clássica de bugs: "mudei e não atualizou". Há uma piada famosa que diz que as duas coisas mais difíceis da computação são invalidar cache e dar nome às coisas.

**Ao final, você consegue:**
- listar as camadas de cache, do navegador ao banco, e o que cabe em cada uma;
- configurar cache HTTP com `Cache-Control` e `ETag`;
- escolher TTL e estratégia de invalidação, e evitar servir dado velho ou privado.

## O bolso, a mochila e o armário

O gancho: pense em onde você guarda as coisas que usa. O que usa toda hora fica no **bolso** (rápido, cabe pouco). O que usa às vezes, na **mochila**. O resto, no **armário de casa** (cabe tudo, mas demora pra buscar). Cache é isso: cópias do que se usa muito, guardadas **mais perto** e num lugar **mais rápido**, com o original no armário. O próprio computador funciona assim por dentro ([[Hierarquia de Memória]]).

## As camadas

```text
navegador ─▶ CDN ─▶ API (memória / Redis) ─▶ banco (cache interno do Postgres)
 o mais perto                                                     o original
```

| Camada | O que guardar | Quem invalida |
|---|---|---|
| navegador (cache HTTP) | arquivos estáticos, respostas públicas | headers da resposta |
| front (TanStack Query) | dados da API já buscados na sessão | o próprio app, ao alterar dados |
| CDN | imagens, JS, CSS, páginas públicas | TTL ou purge manual |
| aplicação (Redis) | consultas pesadas, resultados compartilhados | o código, ao alterar dados |
| banco | páginas de dados usadas com frequência | o próprio banco |

## Cache HTTP: mandar o navegador guardar

O servidor diz, pelos headers, se e por quanto tempo a resposta pode ser guardada:

```text
Cache-Control: public, max-age=31536000, immutable   ← JS/CSS com hash no nome (app.3f9a.js)
Cache-Control: no-cache                               ← pode guardar, mas confere antes de usar
Cache-Control: private, max-age=60                    ← só o navegador do usuário (não o CDN)
Cache-Control: no-store                               ← nunca guarde (dados sensíveis)
```

Os arquivos do build do [[Vite]] têm um hash no nome que muda quando o conteúdo muda: podem ser guardados "pra sempre", porque uma versão nova tem outro nome. O `index.html`, que aponta pra eles, usa `no-cache`.

O **ETag** é uma impressão digital da resposta. O navegador pergunta "ainda é esta?" (`If-None-Match`), e se for, o servidor responde **304 Not Modified**, sem corpo: economiza a transferência ([[Status Codes]]). O Express gera ETag por padrão.

> [!warning] Erro comum
> Uma resposta com dados **pessoais** (o `/me`, as mensagens) com `Cache-Control: public`. Um CDN ou proxy guarda a resposta e a entrega pro **próximo usuário** que pedir a mesma URL: um vazamento de dados por configuração. Respostas que dependem de quem está logado são `private` ou `no-store`.

## TTL e invalidação

Duas formas de manter o cache honesto:

- **TTL** (tempo de vida): o dado expira sozinho depois de X. Simples e garantido, mas pode servir dado velho até expirar. A pergunta pra escolher: **por quanto tempo é aceitável mostrar algo desatualizado?** O ranking: 1 minuto. O nome de um jogo: 1 dia. O saldo: nunca.
- **Invalidação ativa**: quando o dado muda, apague (ou atualize) a cópia. Exata, mas fácil de esquecer num dos caminhos que alteram o dado.

O mais comum é combinar: invalidar ao mudar **e** ter um TTL como rede de segurança, caso algum caminho esqueça.

Um problema clássico: o **estouro de cache** (*cache stampede*). A chave popular expira, e mil requisições ao mesmo tempo não acham nada e vão todas ao banco. Soluções: renovar antes de expirar, deixar só uma requisição recalcular (uma trava), ou variar um pouco o TTL.

## Quando não usar

- O dado precisa estar **sempre** certo (saldo, estoque na hora da compra).
- A consulta já é rápida: o cache só acrescenta complexidade e chance de bug.
- O resultado é diferente pra cada usuário e raramente repetido: quase nunca acerta.

**Meça antes**: ache a consulta lenta ([[Profiling]], [[Índices e EXPLAIN]]); às vezes um índice resolve melhor que um cache.

## Resumo

- Cache é o bolso, a mochila e o armário: cópias do que se usa muito, mais perto e mais rápido.
- Camadas: navegador, front, CDN, aplicação (Redis), banco; cada uma com o seu tipo de dado.
- `Cache-Control` define quem guarda e por quanto tempo; arquivos com hash no nome podem ficar pra sempre; ETag dá o 304.
- Dados pessoais nunca `public`; `private` ou `no-store`.
- TTL (quanto de atraso é aceitável) + invalidação ao mudar; cuidado com o estouro; meça antes de cachear.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (35 min).** Revise o cache do Duos em todas as camadas: (1) arquivos do build do front com cache longo e `index.html` com `no-cache`; (2) `GET /jogos` (lista que quase nunca muda) com `Cache-Control: public, max-age=3600`; (3) `GET /me` e as mensagens com `no-store`; (4) o ranking no Redis com TTL de 60 s e invalidação ao curtir. Confira tudo nas DevTools, aba Network.

> [!todo] Pronto quando
> - recarregar a página mostra os JS e CSS vindos do cache ("disk cache" ou "memory cache");
> - a segunda chamada a `GET /jogos` não chega na API (ou recebe 304);
> - nenhuma resposta com dados do usuário logado tem `public`;
> - curtir alguém atualiza o ranking na próxima leitura, sem esperar o TTL.

> [!tip]- Dica
> Na plataforma estática do front, os headers ficam no arquivo de configuração (`vercel.json`, `_headers` na Netlify). Na API, um middleware pequeno resolve: `const semCache = (_req, res, next) => { res.set("Cache-Control", "no-store"); next(); }`, aplicado nas rotas autenticadas.

> [!success]- Solução
> ```json
> // web/vercel.json (trecho)
> {
>   "headers": [
>     { "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
>     { "source": "/index.html", "headers": [{ "key": "Cache-Control", "value": "no-cache" }] }
>   ]
> }
> ```
> ```ts
> // api: público e estável
> router.get("/jogos", (_req, res, next) => { res.set("Cache-Control", "public, max-age=3600"); next(); }, controller.listarJogos);
> // api: tudo que é do usuário logado
> router.use(exigirLogin, (_req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
> ```
> O erro mais comum é colocar `max-age` longo no `index.html`: os usuários ficam presos na versão antiga do site por horas depois de um deploy, porque o HTML antigo aponta pros arquivos antigos.

## Me teste

> [!question]- O que é cache, e qual o seu principal risco?
> Uma cópia de um dado guardada mais perto e mais rápida que o original; o risco é servir um dado desatualizado (ou de outro usuário, se mal configurado).

> [!question]- Qual a diferença entre `no-cache` e `no-store`?
> `no-cache` permite guardar, mas exige conferir com o servidor antes de usar; `no-store` proíbe guardar.

> [!question]- Como escolher o TTL de um dado em cache?
> Pelo tempo máximo que é aceitável mostrar uma versão desatualizada daquele dado.

> [!question]- Qual a relação entre cache e a [[Memoization]] que você viu antes?
> Memoization é um cache dentro de uma função, por entrada; o cache de sistema aplica a mesma ideia entre camadas, com os mesmos cuidados de pureza, limite e invalidação.

> [!question]+ Qual header usar na resposta de `GET /me`, com os dados do usuário logado?
> - a) `Cache-Control: public, max-age=3600`
> - b) `Cache-Control: no-store` (ou `private`)
> - c) `Cache-Control: immutable`
> - d) Nenhum, o padrão é seguro
>
> > [!check]- Resposta
> > **b)** Dados de um usuário não podem ser guardados em caches compartilhados. Com `public` (a), um CDN poderia entregar os dados de uma pessoa pra outra.

## Conexões

**Antes:** [[Escalabilidade e Disponibilidade]], [[Redis]], [[HTTP]] · **Depois:** [[Lazy Loading]] · **Relacionados:** [[Memoization]], [[Load Balancer e CDN]], [[TanStack Query]], [[Hierarquia de Memória]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
