---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Variáveis de Ambiente]]"
  - "[[Validação com Zod]]"
  - "[[REST]]"
proximo: "[[Upload de Arquivos]]"
relacionados:
  - "[[Índices e EXPLAIN]]"
  - "[[TanStack Query]]"
  - "[[SQL Injection]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/api
nivel: escrito
revisado:
---

# Paginação e Filtros

> [!abstract] Por que isso importa
> `GET /jogadores` devolvendo todos funciona com 20 jogadores. Com 200 mil, a resposta pesa megabytes, o banco sofre, o celular trava pra desenhar a lista, e ninguém rola até o fim. Toda listagem de API de verdade é paginada e filtrável, e os limites que você coloca nos parâmetros também protegem a API de quem pede um milhão de registros de propósito.

**Ao final, você consegue:**
- paginar uma listagem por página (offset) e por cursor, sabendo quando usar cada uma;
- receber filtros e ordenação pela query string, validados e com limites;
- devolver a lista junto com as informações que o front precisa pra montar a navegação.

## O cardápio em páginas

O gancho: a API é um **cardápio**. Ninguém entrega ao cliente um cardápio de 500 páginas de uma vez: você entrega uma página, e ele pede a próxima. E dá pra pedir "só as massas, das mais baratas pras mais caras": isso são os filtros e a ordenação.

```http
GET /jogadores?jogo=valorant&regiao=br&ordem=-criadoEm&pagina=2&limite=20
```

Tudo na query string ([[REST]]): filtros pelo nome do campo, ordenação com `-` pra decrescente, página e tamanho.

## Paginação por página (offset)

A mais simples: pula `(pagina - 1) * limite` registros e pega `limite`.

```sql
SELECT * FROM jogadores WHERE jogo = 'valorant'
ORDER BY criado_em DESC
LIMIT 20 OFFSET 20;     -- página 2
```

E a resposta leva os dados **e** o que o front precisa pra navegação:

```json
{
  "dados": [ { "id": 41, "nick": "Sova_do_Sul" } ],
  "paginacao": { "pagina": 2, "limite": 20, "total": 1340, "totalPaginas": 67 }
}
```

Fácil de entender e permite pular direto pra página 50. Dois problemas aparecem com volume: o `OFFSET 100000` obriga o banco a ler e descartar 100 mil linhas (fica lento nas páginas finais), e se um jogador novo entra enquanto você navega, tudo desliza uma posição: você vê um item repetido ou pula um.

## Paginação por cursor

Em vez de "página 2", o cliente diz "continue **depois deste item**". O cursor é o valor de ordenação do último item que ele recebeu:

```sql
SELECT * FROM jogadores
WHERE id < 1234            -- o último id que o cliente viu
ORDER BY id DESC
LIMIT 20;
```

```json
{ "dados": [ ... ], "proximoCursor": "1214" }
```

É rápido em qualquer ponto (com índice, o banco vai direto ao lugar, [[Índices e EXPLAIN]]) e não duplica nem pula itens quando entram novos. Em troca, não dá pra pular pra página 50, só ir pra próxima. É o que feeds e rolagem infinita usam.

| | Offset (página) | Cursor |
|---|---|---|
| pular pra página N | sim | não |
| rápido no fim de listas enormes | não | sim |
| estável com itens entrando | não | sim |
| bom pra | tabelas com números de página, admin | feed, rolagem infinita, APIs públicas grandes |

## Validar e limitar os parâmetros

Tudo que vem da query string é texto e não confiável. O esquema define tipos, padrões e **limites**:

```ts
const ListarJogadores = z.object({
  jogo: z.enum(["valorant", "lol"]).optional(),
  regiao: z.enum(["br", "na", "eu"]).optional(),
  ordem: z.enum(["criadoEm", "-criadoEm", "nick", "-nick"]).default("-criadoEm"),
  pagina: z.coerce.number().int().min(1).default(1),
  limite: z.coerce.number().int().min(1).max(100).default(20),
});

const filtros = ListarJogadores.parse(req.query);
```

> [!warning] Erro comum
> Não limitar o `limite`. Alguém manda `?limite=10000000` e a API tenta carregar a tabela inteira na memória, derrubando o servidor pra todo mundo. Sempre um `max`.

> [!warning] Erro comum
> Montar o `ORDER BY` com o texto que veio na URL: `` `ORDER BY ${req.query.ordem}` ``. Isso é [[SQL Injection]]. Nomes de coluna não podem ir como parâmetro de query, então a ordenação **tem** que ser uma lista fechada (o `z.enum` acima) e traduzida pra coluna no seu código.

## Resumo

- A API é um cardápio: entrega uma página por vez, com filtros e ordenação na query string.
- Offset (`LIMIT` + `OFFSET`): simples e permite pular páginas; lento no fim e instável com itens novos.
- Cursor ("depois deste item"): rápido e estável; só avança, ideal pra feed e rolagem infinita.
- A resposta leva os dados e a navegação (`total`, `totalPaginas` ou `proximoCursor`).
- Valide tudo com limites (`max` no limite) e ordenação só de uma lista fechada.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `api/`.

**Desafio (35 min).** Implemente `GET /jogadores` paginado por offset, com filtros de jogo e região e ordenação por data ou nick, validado com Zod. Gere 250 jogadores falsos no repositório em memória pra testar. No front, mostre os botões Anterior e Próxima usando a TanStack Query com a página na chave.

> [!todo] Pronto quando
> - `?limite=5000` devolve 400 (ou é limitado a 100), nunca 5000 itens;
> - `?ordem=nick;DROP` devolve 400;
> - a resposta traz `total` e `totalPaginas` corretos com e sem filtro;
> - no front, Próxima fica desabilitado na última página.

> [!tip]- Dica
> No repositório em memória: filtre primeiro, guarde o `total` da lista filtrada, ordene uma cópia, e só então corte com `slice((pagina - 1) * limite, pagina * limite)`. Contar depois de cortar é o erro clássico.

> [!success]- Solução
> ```ts
> // jogadores.service.ts
> async listar(f: z.infer<typeof ListarJogadores>) {
>   const filtrados = (await repo.listar()).filter(
>     (j) => (!f.jogo || j.jogo === f.jogo) && (!f.regiao || j.regiao === f.regiao),
>   );
>   const campo = f.ordem.replace("-", "") as "criadoEm" | "nick";
>   const sentido = f.ordem.startsWith("-") ? -1 : 1;
>   const ordenados = [...filtrados].sort((a, b) => (a[campo] > b[campo] ? 1 : -1) * sentido);
>   const inicio = (f.pagina - 1) * f.limite;
>   return {
>     dados: ordenados.slice(inicio, inicio + f.limite),
>     paginacao: { pagina: f.pagina, limite: f.limite, total: filtrados.length, totalPaginas: Math.ceil(filtrados.length / f.limite) },
>   };
> }
>
> // controller
> async listar(req: Request, res: Response) {
>   res.json(await service.listar(ListarJogadores.parse(req.query)));
> }
> ```
> ```tsx
> // front
> const { data } = useQuery({ queryKey: ["jogadores", { jogo, pagina }], queryFn: () => buscarPagina(jogo, pagina), placeholderData: keepPreviousData });
> <button disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)}>Anterior</button>
> <button disabled={!data || pagina >= data.paginacao.totalPaginas} onClick={() => setPagina((p) => p + 1)}>Próxima</button>
> ```
> O `keepPreviousData` mantém a página atual na tela enquanto a próxima carrega, sem piscar "Carregando...". Quando o banco chegar, o filtro e o corte viram `WHERE`, `ORDER BY` e `LIMIT/OFFSET` no repository, e o service não muda.

## Me teste

> [!question]- Por que uma listagem de API deve ser paginada?
> Porque devolver tudo de uma vez pesa no banco, na rede e no cliente, e piora conforme os dados crescem; além disso, ninguém usa milhares de itens de uma vez.

> [!question]- Qual o problema do `OFFSET` em páginas muito distantes?
> O banco precisa ler e descartar todas as linhas antes do offset, então a consulta fica mais lenta quanto mais longe a página.

> [!question]- Quando a paginação por cursor é melhor que por página?
> Em listas grandes ou que mudam muito (feeds, rolagem infinita): é rápida em qualquer ponto e não repete nem pula itens quando entram novos. A desvantagem é não poder pular pra uma página específica.

> [!question]- Por que a ordenação precisa ser uma lista fechada, segundo [[SQL Injection]]?
> Porque nomes de coluna não podem ir como parâmetros da query; colocar o texto da URL direto no `ORDER BY` permite injetar SQL.

> [!question]+ Um app de rede social tem um feed com rolagem infinita e milhões de posts. Qual paginação usar?
> - a) Offset, com `?pagina=N`
> - b) Cursor, com "depois do último post visto"
> - c) Nenhuma, devolver tudo de uma vez
> - d) Offset com `limite` sem máximo
>
> > [!check]- Resposta
> > **b)** Rolagem infinita só avança, e o cursor é rápido em qualquer ponto e não repete posts quando chegam novos. Com offset (a), posts novos empurram tudo e o usuário vê repetidos.

## Conexões

**Antes:** [[Variáveis de Ambiente]], [[Validação com Zod]], [[REST]] · **Depois:** [[Upload de Arquivos]] · **Relacionados:** [[Índices e EXPLAIN]], [[TanStack Query]], [[SQL Injection]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
