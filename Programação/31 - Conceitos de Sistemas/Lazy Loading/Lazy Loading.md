---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Cache]]"
  - "[[Performance Web]]"
proximo: "[[Sistemas Operacionais]]"
relacionados:
  - "[[Problema N+1]]"
  - "[[Roteamento no Front-end]]"
  - "[[Vite]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Lazy Loading

> [!abstract] Por que isso importa
> Uma página que baixa todas as imagens, todo o código de todas as telas e todos os dados relacionados antes de mostrar qualquer coisa é lenta, e a maior parte do que ela baixou o usuário nunca vai usar. Lazy loading é carregar só quando precisa. No front, é uma das formas mais simples de deixar o site rápido; no back, com ORMs, a mesma ideia pode virar o problema N+1. Saber os dois lados evita os dois erros.

**Ao final, você consegue:**
- aplicar lazy loading em imagens e em código (rotas e componentes) no front-end;
- explicar o lazy loading de relações em ORMs e por que ele causa o N+1;
- decidir entre carregar já (eager) e carregar depois (lazy).

## O cardápio do delivery

O gancho: o aplicativo de delivery não baixa as fotos de **todos** os pratos de **todos** os restaurantes da cidade quando você abre. Ele mostra os primeiros, e as fotos de baixo vão aparecendo conforme você rola. O cardápio completo de um restaurante só vem quando você entra nele. Isso é lazy loading: **adiar até o momento em que precisa**.

O oposto, carregar tudo antes, é o **eager loading**. Nenhum dos dois é sempre melhor: a pergunta é **quando** e **quanto** o usuário vai precisar.

## Imagens

O jeito mais simples possível:

```html
<img src="/avatares/7.webp" alt="Avatar de Sova_do_Sul" loading="lazy" width="96" height="96">
```

O navegador só baixa a imagem quando ela está chegando perto da área visível. `width` e `height` reservam o espaço, pra página não "pular" quando a imagem chega ([[Performance Web]]).

> [!warning] Erro comum
> `loading="lazy"` na imagem principal do topo da página (o banner, o avatar grande do perfil). Ela é a primeira coisa que o usuário vê, e o lazy atrasa justamente ela. Lazy é pro que está **abaixo da dobra**; a imagem principal carrega já (e pode até ganhar `fetchpriority="high"`).

## Código: dividir o pacote

Sem divisão, o [[Vite]] gera um JavaScript único com todas as telas: o usuário que só quer fazer login baixa o painel de moderação junto. Com `lazy`, cada tela vira um arquivo separado, baixado quando a rota é visitada ([[Roteamento no Front-end]]):

```tsx
import { lazy, Suspense } from "react";

const PainelModeracao = lazy(() => import("./paginas/PainelModeracao"));
const Mensagens = lazy(() => import("./paginas/Mensagens"));

<Suspense fallback={<Carregando />}>
  <Routes>
    <Route path="/moderacao" element={<PainelModeracao />} />
    <Route path="/mensagens" element={<Mensagens />} />
  </Routes>
</Suspense>
```

O `import()` dinâmico vira um pedaço separado (*chunk*) no build. O mesmo vale pra bibliotecas pesadas usadas em um lugar só (um editor de texto rico, uma biblioteca de gráficos): importe só quando o componente abrir.

## Dados: listas e rolagem

Em vez de buscar mil jogadores, busque os 20 primeiros e o resto conforme o usuário rola (rolagem infinita) ou pede a próxima página ([[Paginação e Filtros]]). O TanStack Query tem o `useInfiniteQuery` pra isso.

## O outro lado: relações no ORM

Alguns ORMs carregam relações de forma **preguiçosa**: `jogador.matches` só busca os matches quando você acessa a propriedade. Dentro de um laço, isso é o [[Problema N+1]]:

```ts
for (const jogador of jogadores) {
  console.log(await jogador.matches());   // uma consulta POR jogador: 1 + N consultas
}
```

Aqui o lazy é o vilão, e a solução é o **eager**: buscar tudo de uma vez quando você **sabe** que vai precisar.

```ts
const jogadores = await prisma.jogador.findMany({ include: { matches: true } });   // 2 consultas, não 1 + N
```

O Prisma não carrega relações sozinho (você pede com `include`), o que evita parte do problema; ORMs com lazy automático (como o Eloquent do Laravel e o Hibernate) exigem mais atenção.

## Resumo

- Lazy loading é o cardápio do delivery: carregar quando precisa, não tudo antes.
- Imagens abaixo da dobra com `loading="lazy"` e tamanho reservado; a imagem principal carrega já.
- Código dividido por rota com `lazy` + `Suspense`; bibliotecas pesadas importadas sob demanda.
- Listas: página ou rolagem infinita em vez de tudo.
- Em ORMs, o lazy de relações num laço vira N+1; quando você sabe que vai usar, carregue junto (eager).

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Lazy ou eager? (a) a foto de capa no topo do perfil; (b) os avatares de uma lista de 200 jogadores; (c) o código da tela de moderação, usada por 1% dos usuários; (d) os jogos de cada jogador numa listagem que mostra os jogos de todos.
2. Por que o `width` e o `height` na imagem com `loading="lazy"` importam?
3. Depois de aplicar `lazy` nas rotas, a navegação pra tela de mensagens mostra um "carregando" de meio segundo. Como melhorar sem desfazer a divisão?
4. Explique por que lazy loading de relações pode causar o problema N+1.
5. Qual o risco de aplicar `lazy` em todo componente pequeno da aplicação?

> [!success]- Gabarito
> 1. (a) eager (é a primeira coisa vista); (b) lazy; (c) lazy; (d) eager (`include`), porque todos serão exibidos.
> 2. Reservam o espaço da imagem antes de ela chegar; sem isso, o conteúdo pula quando ela aparece (mudança de layout).
> 3. Pré-carregando o código da tela quando houver um sinal de que o usuário vai pra ela (passar o mouse no link, ou depois que a tela atual carregou), chamando o mesmo `import()` antes.
> 4. Porque cada acesso à relação dispara uma consulta; num laço sobre N itens, são N consultas extras além da primeira.
> 5. Muitos arquivos pequenos e vários estados de carregando: mais requisições e uma experiência picotada, com pouco ganho no tamanho total.

## Me teste

> [!question]- O que é lazy loading?
> Adiar o carregamento de um recurso (imagem, código, dados) até o momento em que ele é realmente necessário.

> [!question]- Como dividir o código de um app React por rota?
> Com `lazy(() => import("./Pagina"))` e um `Suspense` em volta das rotas; cada página vira um arquivo separado no build.

> [!question]- Quando o eager loading é melhor que o lazy?
> Quando você sabe que vai usar o dado ou recurso logo, especialmente relações de muitos itens num laço, pra evitar uma consulta por item.

> [!question]- Por que o `include` do Prisma, visto em [[Problema N+1]], é eager loading?
> Porque busca a relação junto com a consulta principal, em poucas consultas, em vez de buscá-la item a item depois.

> [!question]+ Em qual destas imagens NÃO se deve usar `loading="lazy"`?
> - a) Os avatares no fim de uma lista longa
> - b) A imagem principal no topo da página
> - c) As fotos de uma galeria abaixo da dobra
> - d) As miniaturas no rodapé
>
> > [!check]- Resposta
> > **b)** A imagem principal é vista na hora; atrasá-la piora o carregamento percebido. As outras ficam fora da área visível no começo.

## Conexões

**Antes:** [[Cache]], [[Performance Web]] · **Depois:** [[Sistemas Operacionais]] · **Relacionados:** [[Problema N+1]], [[Roteamento no Front-end]], [[Vite]]
