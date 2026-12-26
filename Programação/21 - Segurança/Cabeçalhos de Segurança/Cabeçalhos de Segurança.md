---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[CSRF]]"
  - "[[XSS e Sanitização]]"
  - "[[Middlewares]]"
proximo: "[[Hash de Senha (bcrypt e Argon2)]]"
relacionados:
  - "[[HTTPS e TLS]]"
  - "[[Nginx e Proxy Reverso]]"
  - "[[CORS]]"
projeto:
  - "[[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Cabeçalhos de Segurança

> [!abstract] Por que isso importa
> O navegador tem várias proteções embutidas, mas muitas só ligam se o servidor pedir, por meio de headers na resposta. Com meia dúzia de headers, você bloqueia scripts injetados que escaparam, impede que o seu site seja embutido num site falso pra enganar cliques e obriga o uso de HTTPS. É uma das checagens que ferramentas de auditoria (como o projeto do Estágio 7) fazem primeiro.

**Ao final, você consegue:**
- explicar o que fazem CSP, HSTS, X-Frame-Options e os outros headers comuns;
- ativar todos de uma vez numa API Express com o `helmet`;
- escrever uma Content Security Policy básica e testar sem quebrar o site.

## As instruções pro segurança do prédio

O gancho: os headers de segurança são **instruções que você deixa pro segurança do prédio** (o navegador): "só deixe entrar entregadores destas empresas", "nunca aceite visitas pela porta dos fundos (HTTP)", "não deixe ninguém pôr a nossa fachada dentro de outro prédio". O navegador obedece, mas só se você disser.

| Header | Instrução | Protege contra |
|---|---|---|
| `Content-Security-Policy` (CSP) | de onde a página pode carregar scripts, estilos, imagens | XSS que escapou |
| `Strict-Transport-Security` (HSTS) | "por um tempo, só me acesse por HTTPS" | ataques que rebaixam pra HTTP |
| `X-Frame-Options` / `frame-ancestors` | "não me exiba dentro de um iframe de outro site" | clickjacking |
| `X-Content-Type-Options: nosniff` | "use o tipo que eu informei, não adivinhe" | arquivo enviado sendo executado como script |
| `Referrer-Policy` | quanto da URL atual vai pra outros sites | vazar ids e tokens da URL |

## CSP: a lista de entregadores

A CSP é a mais poderosa. Ela diz de onde cada tipo de recurso pode vir, e o navegador recusa o resto:

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; img-src 'self' https://cdn.duos.dev data:; connect-src 'self' https://api.duos.dev; frame-ancestors 'none'
```

Lendo: por padrão, só da própria origem (`'self'`); scripts só da própria origem; imagens também do CDN; `fetch` só pra própria API; e ninguém pode embutir a página. Um script injetado por XSS, escrito dentro do HTML ou vindo de `evil.dev`, **não roda**: não está na lista ([[XSS e Sanitização]]).

> [!warning] Erro comum
> Colocar `'unsafe-inline'` em `script-src` pra "fazer o site funcionar". Isso libera justamente os scripts escritos dentro do HTML, que é a forma mais comum de XSS, e a CSP passa a proteger pouco. Mova o JavaScript pra arquivos (o build do [[Vite]] já faz isso) e mantenha os scripts inline proibidos.

Pra adotar sem quebrar o site, comece com o header `Content-Security-Policy-Report-Only`: o navegador **não bloqueia**, só avisa no console o que **teria** bloqueado. Ajuste a lista até não sobrar aviso, e então troque pelo header de verdade.

## Clickjacking e HSTS

**Clickjacking:** o atacante carrega o seu site num `iframe` invisível por cima de um botão "Ganhe um prêmio". A vítima clica no prêmio e, na verdade, clica em "Apagar conta" no seu site, logada. `frame-ancestors 'none'` (na CSP) ou `X-Frame-Options: DENY` proíbem o seu site de aparecer dentro de outro.

**HSTS:** mesmo com redirecionamento de HTTP pra HTTPS, a **primeira** requisição pode ir por HTTP, e alguém na mesma rede Wi-Fi a intercepta. O HSTS diz ao navegador "nos próximos 12 meses, nem tente HTTP comigo" ([[HTTPS e TLS]]):

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## Tudo de uma vez: helmet

No Express, o `helmet` liga um conjunto de headers seguros com uma linha ([[Middlewares]]):

```ts
import helmet from "helmet";

app.use(helmet());   // CSP padrão, HSTS, nosniff, frame-ancestors, Referrer-Policy...

// ou ajustando a CSP
app.use(helmet({
  contentSecurityPolicy: {
    directives: { "img-src": ["'self'", "https://cdn.duos.dev", "data:"] },
  },
}));
```

Em produção, esses headers também podem ser postos pelo servidor na frente da aplicação ([[Nginx e Proxy Reverso]]) ou pela plataforma de deploy. O importante é que estejam lá: confira nas DevTools, aba Network, nos headers da resposta.

## Resumo

- Os headers são instruções pro segurança do prédio: o navegador só protege o que você pede.
- CSP diz de onde scripts e recursos podem vir; um XSS que escapa não roda. Nada de `'unsafe-inline'` em scripts.
- Adote a CSP com `Report-Only` primeiro, ajuste, depois ative.
- `frame-ancestors 'none'` impede clickjacking; HSTS obriga HTTPS; `nosniff` impede adivinhar o tipo.
- No Express, `helmet()` liga o conjunto de uma vez.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Que header resolve cada problema? (a) um site de golpe exibe o seu painel num iframe transparente; (b) um script injetado tenta carregar código de `evil.dev`; (c) a primeira visita ao seu site acontece por HTTP num Wi-Fi público; (d) um arquivo `.txt` enviado por usuário é executado como JavaScript.
2. Explique a CSP: `default-src 'self'; img-src 'self' https://i.imgur.com; frame-ancestors 'none'`.
3. Por que usar `Content-Security-Policy-Report-Only` antes de ativar a CSP?
4. Por que `script-src 'self' 'unsafe-inline'` enfraquece tanto a proteção contra XSS?
5. Você ativou o `helmet()` e as imagens do seu CDN pararam de aparecer. Qual a causa e a correção?

> [!success]- Gabarito
> 1. (a) `frame-ancestors 'none'` ou `X-Frame-Options: DENY`; (b) CSP com `script-src` restrito; (c) HSTS; (d) `X-Content-Type-Options: nosniff`.
> 2. Tudo, por padrão, só da própria origem; imagens também do imgur; e a página não pode ser exibida dentro de iframes de nenhum site.
> 3. Pra descobrir, pelos avisos no console, o que a política bloquearia, e ajustar a lista sem quebrar o site em produção.
> 4. Porque libera scripts escritos dentro do HTML, que é exatamente a forma mais comum de um XSS injetado se executar.
> 5. A CSP padrão do helmet só permite imagens da própria origem (e `data:`). Correção: acrescentar o domínio do CDN em `img-src`.

## Me teste

> [!question]- O que a Content Security Policy faz?
> Diz ao navegador de quais origens a página pode carregar scripts, estilos, imagens e conexões; o que não está na lista é bloqueado, inclusive scripts injetados.

> [!question]- O que é clickjacking e qual header o previne?
> É exibir o seu site num iframe invisível pra enganar a vítima a clicar em algo nele; `frame-ancestors 'none'` na CSP (ou `X-Frame-Options: DENY`) impede.

> [!question]- O que o HSTS resolve que um simples redirecionamento de HTTP pra HTTPS não resolve?
> A primeira requisição por HTTP, que pode ser interceptada antes do redirecionamento; com HSTS, o navegador já usa HTTPS direto nas visitas seguintes.

> [!question]- Por que a CSP é uma segunda camada contra o problema visto em [[XSS e Sanitização]], e não a primeira?
> Porque a primeira defesa é não deixar o script entrar (escapar e sanitizar); a CSP limita o estrago quando algo escapa, impedindo o script injetado de rodar ou de falar com outros domínios.

> [!question]+ Qual destas diretivas da CSP é mais perigosa de usar em `script-src`?
> - a) `'self'`
> - b) `https://cdn.duos.dev`
> - c) `'unsafe-inline'`
> - d) `'none'`
>
> > [!check]- Resposta
> > **c)** Libera scripts escritos dentro do HTML, que é como a maioria dos XSS roda. As outras restringem a origens conhecidas (a, b) ou bloqueiam tudo (d).

## Conexões

**Antes:** [[CSRF]], [[XSS e Sanitização]], [[Middlewares]] · **Depois:** [[Hash de Senha (bcrypt e Argon2)]] · **Relacionados:** [[HTTPS e TLS]], [[Nginx e Proxy Reverso]], [[CORS]] · **Projeto:** [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]
