---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 15 min
pre-requisitos:
proximo: "[[Postman]]"
relacionados:
  - "[[Ler Mensagens de Erro]]"
  - "[[HTTP]]"
  - "[[Fetch API]]"
  - "[[Debugging]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# DevTools

> [!abstract] Por que isso importa
> Chega um bug no seu primeiro sprint: "o usuário clica em Salvar e nada acontece". Sem nenhuma mensagem, de fora não dá pra saber se o botão está quebrado, se a API caiu ou se salvou e a tela não atualizou. As DevTools do navegador mostram a página por dentro e respondem isso em dois minutos. Quem trabalha com front, ou com uma API que um front consome, abre essa ferramenta todo dia.

**Ao final, você consegue:**
- descobrir, olhando o painel Styles, qual regra de CSS está ganhando da sua e testar o ajuste ao vivo;
- ler um erro em vermelho no Console e chegar no arquivo e na linha que quebrou;
- achar a chamada de API de uma tela na aba Network e dizer, pelo status e pela resposta, se o problema é do front ou do servidor.

## Abrir e saber onde olhar

As DevTools vêm em todo navegador e abrem com `F12`, `Ctrl + Shift + I` ou botão direito em qualquer coisa → **Inspecionar**. São dezenas de abas, mas **três resolvem quase tudo**: Elements (a página e o CSS), Console (o que o JavaScript diz) e Network (cada conversa com o servidor).

A pergunta que guia a investigação é sempre a mesma: **o problema está no código da página ou nos dados que vieram do servidor?** O resto da nota mostra como cada aba responde um pedaço disso.

## Elements: mexer na página sem tocar no código

A aba **Elements** mostra a árvore de elementos HTML da página (o **DOM**) e, ao lado, no painel **Styles**, todo o CSS aplicado no elemento selecionado.

Aperte `Ctrl + Shift + C` e clique num título da página. A árvore pula direto pro elemento. Agora mude a cor no painel Styles: a página muda na hora. É o jeito mais rápido de testar visual, sem editar, salvar e recarregar dez vezes.

O painel Styles também responde "por que meu CSS não funciona?". Se a sua regra aparece **riscada**, outra regra ganhou dela, por ser mais específica ou por vir depois. A regra vencedora aparece logo acima, com o arquivo e a linha.

```css
/* Seu CSS */
.botao { background: blue; }

/* CSS de uma biblioteca, carregado depois */
button.botao { background: gray; }  /* mais específica: ganha, e a sua fica riscada */
```

O exemplo mostra por que olhar o Styles economiza tempo: você vê qual regra ganhou e de onde ela veio, em vez de chutar `!important`. E `Ctrl + Shift + M` liga o **modo responsivo**, que simula a tela de um celular.

> [!warning] Erro comum
> Passar vinte minutos acertando o visual no painel Styles, recarregar pra conferir e perder tudo. **O que você muda nas DevTools é temporário**: vale naquela aba até recarregar. Copie as mudanças pro seu arquivo antes.

## Console: onde o JavaScript fala com você

O **Console** mostra tudo o que o JavaScript da página escreveu: os `console.log`, os avisos em amarelo e os **erros em vermelho**. Quando uma página "não faz nada", quase sempre tem um erro ali, com o arquivo e a linha. Clique no nome do arquivo à direita da mensagem e as DevTools abrem o código naquela linha.

```text
Uncaught TypeError: Cannot read properties of undefined (reading 'map')
    at renderizarLista (lista.js:14:22)
```

Essa mensagem diz o que aconteceu (você chamou `.map` em algo `undefined`) e onde (`lista.js`, linha 14). A nota [[Ler Mensagens de Erro]] ensina a ler esse formato com calma.

O Console também funciona ao contrário: você **digita JavaScript** e ele roda dentro da página.

```js
document.querySelectorAll("a").length  // quantos links tem nesta página?
$0.textContent                         // $0 = o último elemento selecionado em Elements
copy(JSON.stringify(dados))            // copy() manda um valor pra área de transferência
```

O `$0` e o `copy()` são atalhos que só existem no Console das DevTools, não no seu código.

## Network: cada conversa com o servidor

Agora o outro cenário: nenhum erro de JavaScript, mas a lista de produtos aparece vazia. O código rodou; a suspeita passa a ser o **dado**. Quem mostra isso é a aba **Network**, que lista toda requisição da página. Pra investigar:

1. Abra a Network e recarregue a página: ela só grava o que acontece com ela aberta.
2. Clique no filtro **Fetch/XHR**, que esconde imagens e scripts e deixa só as chamadas de API.
3. Procure a requisição da tela. Está em vermelho? Nem aparece?
4. Clique nela: **Headers** mostra a URL e o método, **Payload** o que foi enviado, **Response** o que o servidor respondeu.

O **status** já diz de quem é o problema. Começa com 4 (404 rota não encontrada, 401 sem login, 400 dados inválidos): o erro foi de quem pediu, ou seja, do front. Começa com 5: o servidor quebrou. Se a requisição nem aparece, o JavaScript nunca chegou a pedir. A nota de [[HTTP]] explica os códigos com calma.

O raciocínio que fica pra vida: **erro de JavaScript no Console aponta pro código; tela errada sem erro de código é hora de abrir a Network e olhar status e resposta.** O Chrome também mostra no Console, em vermelho, as requisições que falharam (`GET .../api/produtos 404`), mas os detalhes estão na Network.

Duas opções no topo da Network valem ficar ligadas enquanto você desenvolve. **Disable cache** impede o navegador de usar arquivos antigos (só vale com as DevTools abertas; pra forçar uma vez, `Ctrl + Shift + R`). **Preserve log** mantém a lista quando a página muda de endereço, pra não perder a requisição feita no clique de um formulário.

> [!warning] Erro comum
> Mudar o código, recarregar, ver a versão antiga e concluir que "a mudança não funcionou". Era o cache. Com **Disable cache** ligado, isso não acontece.

> [!info]- Aprofundamento: Copy as cURL
> Botão direito numa requisição → **Copy → Copy as cURL** copia a requisição inteira (URL, headers, corpo) como um comando de terminal. Dá pra rodar de novo, ajustar ou colar no [[Postman]] pra investigar sem a página. Cuidado ao mandar pra alguém: o comando leva junto cookies e tokens de login.

## Quando o console.log não basta

A aba **Sources** mostra os arquivos JavaScript da página. Clique no número de uma linha e ela ganha um **breakpoint**: quando o código passar ali, ele pausa e você vê o valor de cada variável naquele instante, avançando uma linha por vez. Uma linha `debugger;` no seu próprio código faz o mesmo (com as DevTools abertas).

A aba **Application** mostra o que o site guardou no navegador: `localStorage`, `sessionStorage` e cookies. É ali que você confere se o token de login foi salvo, ou apaga tudo pra testar como visitante novo. E o **Lighthouse** gera um relatório de desempenho e acessibilidade com sugestões; saiba que existe e use quando for revisar um projeto pro portfólio.

## Resumo

- Erro de JavaScript no Console aponta pro código; tela errada sem erro de código pede a Network (status e Response).
- O que você muda nas DevTools some ao recarregar: copie pro arquivo antes.
- Regra riscada no Styles perdeu pra outra mais específica ou declarada depois; a vencedora aparece acima.
- Status 4xx é erro de quem pediu, 5xx é erro do servidor, requisição ausente é JavaScript que nem pediu.
- Deixe **Disable cache** ligado enquanto desenvolve.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/devtools/`.

**Desafio (30 min).** Um colega te manda uma página de perfil que mostra "undefined" no lugar do nome do usuário e pede ajuda. Crie `praticas/devtools/index.html` com o código abaixo, sirva a pasta com `npx serve` e abra o endereço que ele mostrar. Use **só as DevTools** pra achar a causa antes de mexer no código.

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Perfil</title>
  <style>
    h1 { color: green; }
    #nome { color: red; }
  </style>
</head>
<body>
  <h1 id="nome">Carregando...</h1>
  <p id="email"></p>
  <script type="module">
    const resposta = await fetch("https://jsonplaceholder.typicode.com/user/1");
    const usuario = await resposta.json();
    document.querySelector("#nome").textContent = usuario.name;
    document.querySelector("#email").textContent = usuario.email;
  </script>
</body>
</html>
```

Depois de corrigir o dado, responda pelo painel Styles: por que o nome aparece vermelho e não verde? Teste ao vivo uma cor nova e leve-a pro arquivo.

> [!todo] Pronto quando
> - você aponta na Network a requisição com problema, com o status que ela devolveu;
> - depois da correção, a mesma requisição aparece com status `200` e a página mostra `Leanne Graham`;
> - você explica, apontando a regra riscada no Styles, por que o `h1` não ficou verde;
> - a cor que você testou nas DevTools está no arquivo e sobrevive a um recarregamento.

> [!tip]- Dica
> Filtre a Network por Fetch/XHR e compare a URL pedida com a da documentação do jsonplaceholder: os recursos são todos no plural.

> [!success]- Solução
> Na Network, a chamada `user/1` volta com **404** e a Response é `{}`. Como `{}` não tem `name`, o código escreve `undefined` sem lançar erro nenhum: é o caso "tela errada sem erro de JavaScript". A rota certa é no plural:
> ```js
> const resposta = await fetch("https://jsonplaceholder.typicode.com/users/1"); // users, no plural
> if (!resposta.ok) throw new Error(`Falha ao buscar usuário: ${resposta.status}`); // nunca mais "undefined" calado
> ```
> No Styles, `h1 { color: green }` aparece riscada porque `#nome` é mais específico (seletor de id ganha de seletor de tag), não importa a ordem. O erro mais comum é corrigir pelo Elements, editando o texto do `h1` na árvore: some ao recarregar e não conserta nada. O `if (!resposta.ok)` é o que transforma um 404 silencioso num erro que aparece no Console.

## Me teste

> [!question]- Os dados da API não aparecem na tela e não há erro de JavaScript no Console. O que você olha e em que ordem?
> A aba Network, filtrada por Fetch/XHR: se a requisição saiu, qual o status (4xx, 5xx) e o que veio na Response. Se ela nem aparece, o JavaScript não chegou a pedir, e aí o problema volta pro código.

> [!question]- Você ajustou o CSS no painel Styles, recarregou e tudo sumiu. Por quê, e como evitar?
> Mudanças nas DevTools são temporárias e valem só até recarregar a aba. Copie o que funcionou pro arquivo de CSS antes de recarregar.

> [!question]- O que significa uma regra de CSS riscada no painel Styles?
> Que outra regra ganhou dela, por ser mais específica ou declarada depois. A vencedora aparece acima, com o arquivo e a linha.

> [!question]- Onde você confere se o token de login foi salvo no navegador?
> Na aba Application, em `localStorage`, `sessionStorage` ou Cookies, dependendo de onde o site guarda.

> [!question]+ Uma chamada de API aparece na Network com status 500. Onde está o problema mais provável?
> - a) No CSS da página
> - b) No JavaScript da página, que montou a URL errada
> - c) No servidor, que quebrou ao processar o pedido
> - d) No cache do navegador
>
> > [!check]- Resposta
> > **c)** Status que começa com 5 é erro do servidor. A confusão comum é a b): URL errada costuma dar 404, que começa com 4, o grupo dos erros de quem pediu.

> [!question]+ Você mudou o JavaScript, recarregou e o navegador continua rodando a versão antiga. O que resolve?
> - a) Ligar "Disable cache" na Network (com as DevTools abertas) ou recarregar com `Ctrl + Shift + R`
> - b) Ligar "Preserve log" na Network
> - c) Apagar o `localStorage` na aba Application
> - d) Colocar um breakpoint na aba Sources
>
> > [!check]- Resposta
> > **a)** O navegador guardou o arquivo antigo em cache. A b) é a confusão comum: Preserve log só mantém a lista de requisições quando a página muda de endereço, não mexe no cache.

## Consulta rápida

| Atalho / comando | O que faz |
|---|---|
| `F12` ou `Ctrl + Shift + I` | Abre e fecha as DevTools |
| `Ctrl + Shift + C` | Seleciona um elemento clicando na página |
| `Ctrl + Shift + M` | Modo responsivo (celular, tablet) |
| `Ctrl + Shift + R` | Recarrega ignorando o cache |
| `$0` | No Console: o elemento selecionado em Elements |
| `copy(valor)` | No Console: copia um valor pra área de transferência |
| `debugger;` | No código: pausa naquela linha |

- [Chrome DevTools](https://developer.chrome.com/docs/devtools): a documentação oficial, com um guia passo a passo da aba Network que vale a leitura.
- [Firefox DevTools](https://firefox-source-docs.mozilla.org/devtools-user/): o equivalente, se o seu navegador for o Firefox.

## Conexões

**Depois:** [[Postman]] · **Relacionados:** [[Ler Mensagens de Erro]], [[HTTP]], [[Fetch API]], [[Debugging]]
