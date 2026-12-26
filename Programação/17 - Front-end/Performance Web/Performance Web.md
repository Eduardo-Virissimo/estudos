---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Acessibilidade (a11y)]]"
  - "[[DevTools]]"
proximo: "[[Testes E2E com Playwright]]"
relacionados:
  - "[[Vite]]"
  - "[[Load Balancer e CDN]]"
  - "[[Lazy Loading]]"
  - "[[Cache]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Performance Web

> [!abstract] Por que isso importa
> Página lenta perde gente: no celular com 4G fraco, cada segundo a mais de carregamento faz parte das pessoas desistir. O Google usa métricas de performance no ranking de busca. Você não precisa virar especialista agora, mas precisa saber medir, ler as três métricas principais e conhecer as correções baratas que resolvem a maioria dos casos.

**Ao final, você consegue:**
- explicar o que medem LCP, INP e CLS;
- rodar o Lighthouse e saber por onde começar a corrigir;
- aplicar as correções mais baratas: imagens, carregamento sob demanda e evitar layout que pula.

## A mala de viagem

O gancho: carregar uma página é **despachar uma mala**. Quanto mais pesada, mais demora pra chegar; e se você manda tudo numa mala só, a pessoa espera tudo chegar pra usar qualquer coisa. Performance web é levar **menos peso** e mandar **primeiro o que a pessoa vai usar primeiro**.

As três métricas que o Google chama de **Core Web Vitals** medem o que a pessoa sente:

| Métrica | Mede | Bom |
|---|---|---|
| **LCP** (*Largest Contentful Paint*) | quanto demora pra aparecer o maior conteúdo da tela (a imagem principal, o título) | até 2,5 s |
| **INP** (*Interaction to Next Paint*) | quanto a página demora pra reagir a um clique ou tecla | até 200 ms |
| **CLS** (*Cumulative Layout Shift*) | quanto o conteúdo pula de lugar enquanto carrega | até 0,1 |

O CLS é aquele clique no botão errado porque uma imagem carregou em cima e empurrou tudo pra baixo.

## Medir antes de mexer

Abra as [[DevTools]] → aba **Lighthouse** → categoria Performance, modo celular. Ele simula um celular médio com internet lenta e dá a nota, as métricas e uma lista de "oportunidades" ordenadas pelo ganho. Comece de cima.

> [!warning] Erro comum
> Medir no seu computador potente, com fibra, no `npm run dev`. O modo de desenvolvimento não é otimizado, e o seu PC não é o celular do usuário. Meça o build de produção (`npm run build && npm run preview`, [[Vite]]) e no modo celular do Lighthouse.

## As correções baratas

**Imagens.** Quase sempre o maior peso da página. Use formatos modernos (WebP ou AVIF), no tamanho em que vão aparecer (não uma foto de 4000px num card de 300px), e declare `width` e `height` pra o navegador reservar o espaço antes de carregar, o que zera o CLS da imagem:

```html
<img src="/avatares/7.webp" width="64" height="64" alt="Avatar de Sova_do_Sul" loading="lazy">
```

**Carregar sob demanda.** `loading="lazy"` faz a imagem só carregar quando chega perto da tela ([[Lazy Loading]]). Não use na imagem principal do topo, que deve carregar já. No React, telas inteiras podem ser carregadas só quando a pessoa navega até elas, com `lazy(() => import("./Perfil"))`.

**JavaScript a menos.** Cada biblioteca que você instala vai na mala. Antes de adicionar uma dependência de 300 KB pra formatar uma data, veja se o `Intl.DateTimeFormat` nativo não resolve.

**Cache e CDN.** Os arquivos com hash no nome que o build do Vite gera podem ficar em cache por muito tempo, e uma CDN entrega de um servidor perto da pessoa ([[Load Balancer e CDN]]). As plataformas de deploy fazem isso sozinhas.

## Resumo

- Performance é a mala de viagem: menos peso, e primeiro o que a pessoa usa primeiro.
- LCP (o principal aparecer), INP (reagir ao clique) e CLS (nada pular de lugar).
- Meça o build de produção no modo celular do Lighthouse, não o `dev` no seu PC.
- Imagens: formato moderno, tamanho certo, `width` e `height` declarados, `loading="lazy"` fora do topo.
- Menos JavaScript e cache com CDN completam as correções baratas.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Ao abrir uma notícia, o texto aparece e, um segundo depois, um anúncio carrega em cima e empurra o texto. Qual métrica piora?
2. Um botão de curtir demora quase um segundo pra mostrar que foi clicado. Qual métrica, e qual uma causa provável?
3. A imagem principal do topo tem `loading="lazy"`. Por que isso piora o LCP?
4. O Lighthouse no seu notebook deu 98 no `npm run dev`. Por que essa nota não vale?
5. Um card mostra um avatar de 64x64 a partir de uma foto de 3000x3000 em PNG. Quais duas correções aplicar?

> [!success]- Gabarito
> 1. CLS: o conteúdo mudou de lugar depois de aparecer. A correção é reservar o espaço do anúncio.
> 2. INP. Causa provável: JavaScript pesado rodando no clique (ou na página inteira), travando a resposta.
> 3. Porque o navegador atrasa justamente o maior conteúdo da tela, que é o que o LCP mede.
> 4. Porque o `dev` não é otimizado e o notebook não representa o celular do usuário; meça o build de produção no modo celular.
> 5. Redimensionar pra perto do tamanho exibido (64 ou 128px, pra telas de alta densidade) e converter pra WebP ou AVIF; e declarar `width` e `height`.

## Me teste

> [!question]- O que mede o LCP?
> Quanto tempo demora pra aparecer o maior elemento de conteúdo da tela, como a imagem principal ou o título.

> [!question]- O que é CLS e como evitar no caso das imagens?
> É o quanto o conteúdo pula de lugar enquanto a página carrega. Nas imagens, declarar `width` e `height` faz o navegador reservar o espaço antes de carregar.

> [!question]- Por que medir a performance no build de produção e não no `dev`?
> Porque o modo de desenvolvimento não é otimizado (arquivos soltos, sem compactação), então os números não representam o que o usuário recebe.

> [!question]- Como o hash no nome dos arquivos do build do [[Vite]] ajuda no cache?
> Como o nome muda a cada versão, o navegador pode guardar o arquivo por muito tempo sem risco de usar uma versão velha: um arquivo novo tem outro nome.

> [!question]+ Qual destas mudanças mais provavelmente melhora o LCP de uma página com uma foto grande no topo?
> - a) Colocar `loading="lazy"` na foto
> - b) Servir a foto em WebP no tamanho em que aparece
> - c) Adicionar mais uma biblioteca de animação
> - d) Trocar `px` por `rem` no CSS
>
> > [!check]- Resposta
> > **b)** Menos bytes na imagem principal fazem ela aparecer antes. O `lazy` (a) atrasaria justamente essa imagem; mais JavaScript (c) só pesa.

## Conexões

**Antes:** [[Acessibilidade (a11y)]], [[DevTools]] · **Depois:** [[Testes E2E com Playwright]] · **Relacionados:** [[Vite]], [[Load Balancer e CDN]], [[Lazy Loading]], [[Cache]]
