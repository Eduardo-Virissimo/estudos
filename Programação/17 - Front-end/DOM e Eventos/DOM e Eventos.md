---
tipo: nota
importancia: alta
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[HTML Semântico]]"
  - "[[Funções]]"
proximo: "[[Fetch API]]"
relacionados:
  - "[[React]]"
  - "[[Padrões Comportamentais (Strategy, Observer e Command)]]"
  - "[[XSS e Sanitização]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# DOM e Eventos

> [!abstract] Por que isso importa
> O React esconde o DOM, mas não o elimina: quando um clique não funciona, um evento dispara duas vezes ou um formulário recarrega a página, a causa está aqui. Entrevistas de front-end perguntam sobre propagação de eventos e delegação, e saber manipular a página sem framework é o que te deixa entender o que o React faz por você.

**Ao final, você consegue:**
- selecionar, criar e alterar elementos da página com JavaScript;
- reagir a cliques, digitação e envio de formulário com `addEventListener`;
- explicar a propagação de eventos e usar delegação pra listas que mudam.

## A árvore genealógica da página

O gancho: o **DOM** é a **árvore genealógica da página**. O navegador lê o HTML e monta uma árvore de objetos: o `html` é o avô, `head` e `body` são os filhos, e assim por diante até o último `span`. O JavaScript mexe nessa árvore, e o navegador redesenha a tela.

```ts
// Selecionar
const titulo = document.querySelector("h1");                  // o primeiro que combina
const cards = document.querySelectorAll<HTMLElement>(".card"); // todos (uma NodeList)

// Ler e alterar
titulo!.textContent = "3 jogadores encontrados";
cards[0]!.classList.add("destaque");
const botao = document.querySelector<HTMLButtonElement>("#curtir")!;
botao.disabled = true;

// Criar e inserir
const item = document.createElement("li");
item.textContent = "Sova_do_Sul";
document.querySelector("#lista")!.append(item);
```

`querySelector` usa os mesmos seletores do CSS ([[CSS Básico]]). Ele devolve `null` se não achar, por isso o TypeScript exige o `!` ou uma checagem.

> [!warning] Erro comum
> Usar `innerHTML` com dado que veio do usuário: `lista.innerHTML += "<li>" + nick + "</li>"`. Se o nick for `<img src=x onerror="roubarSessao()">`, o código roda na página de todo mundo que abrir a lista. Isso é XSS ([[XSS e Sanitização]]). Pra texto, use **sempre** `textContent`, que trata tudo como texto puro.

## Eventos: reagir ao que o usuário faz

O navegador dispara **eventos** (clique, tecla, envio de formulário), e você registra uma função pra reagir:

```ts
botao.addEventListener("click", (evento) => {
  console.log("curtiu", evento.target);
});

const busca = document.querySelector<HTMLInputElement>("#busca")!;
busca.addEventListener("input", () => filtrar(busca.value)); // a cada letra digitada

const form = document.querySelector("form")!;
form.addEventListener("submit", (evento) => {
  evento.preventDefault(); // impede o comportamento padrão: recarregar a página
  enviar(new FormData(form));
});
```

O `preventDefault` é o que segura o formulário de recarregar a página inteira, e é a primeira coisa que falta quando "o formulário some ao clicar".

## Propagação: o evento sobe a árvore

Quando você clica num botão dentro de um card dentro de uma lista, o evento não acontece só no botão: ele **sobe** pela árvore, passando pelo card, pela lista e indo até o `document`. Isso se chama **propagação** (*bubbling*).

Daí sai a **delegação de eventos**: em vez de um ouvinte em cada um dos 200 botões, você põe **um** na lista, e descobre qual botão foi clicado:

```ts
document.querySelector("#resultados")!.addEventListener("click", (evento) => {
  const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-curtir]");
  if (!botao) return;                    // o clique foi em outra coisa do card
  curtir(Number(botao.dataset.curtir));  // <button data-curtir="7">
});
```

Funciona até pros cards que forem adicionados **depois**, porque o ouvinte está na lista, que nunca muda. O `closest` sobe a árvore a partir do alvo até achar o botão, o que resolve o clique num ícone dentro do botão.

> [!warning] Erro comum
> Adicionar o ouvinte toda vez que a lista é redesenhada. Cada chamada soma mais um ouvinte, e depois de três redesenhos um clique curte três vezes. Delegação, com um ouvinte só no container, evita isso; e se precisar remover, guarde a função e use `removeEventListener`.

## Como isso se conecta com o React

Tudo isso é o que o [[React]] faz por você: ele mantém a árvore em sincronia com os dados e usa delegação por baixo. No React você não chama `querySelector` nem `addEventListener`; escreve `<button onClick={...}>` e muda o estado. Mas os eventos são os mesmos, o `preventDefault` é o mesmo, e a propagação também acontece lá.

## Resumo

- O DOM é a árvore genealógica da página: o JavaScript altera a árvore e o navegador redesenha.
- `querySelector` seleciona com seletores de CSS e pode devolver `null`.
- Texto vindo de usuário vai em `textContent`, nunca em `innerHTML`.
- `addEventListener` reage a eventos; `preventDefault` impede o comportamento padrão, como o formulário recarregar a página.
- Eventos sobem a árvore: um ouvinte no container (delegação) atende a todos os filhos, inclusive os que entrarem depois.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/dom/` (um `index.html` e um `main.js`, abertos direto no navegador).

**Desafio (35 min).** Sem framework, faça uma lista de jogadores com: um campo de busca que filtra pelo nick enquanto você digita; um formulário que adiciona um jogador (sem recarregar a página); e um botão "Curtir" em cada card que alterna entre "Curtir" e "Curtido". Use **um único** ouvinte de clique na lista (delegação), e `textContent` pra todo texto.

> [!todo] Pronto quando
> - adicionar um jogador não recarrega a página e ele aparece na lista;
> - o botão Curtir funciona também nos jogadores adicionados depois;
> - existe só um `addEventListener("click", ...)` pra todos os botões;
> - adicionar um jogador com nick `<b>oi</b>` mostra o texto literal, sem negrito.

> [!tip]- Dica
> Guarde os jogadores num array e tenha uma função `desenhar()` que limpa a lista (`lista.replaceChildren()`) e cria os itens de novo a partir do array. Filtrar, adicionar e curtir só mudam o array e chamam `desenhar()`: é a ideia que o React automatiza.

> [!success]- Solução
> ```js
> const jogadores = [{ id: 1, nick: "Sova_do_Sul", curtido: false }];
> const lista = document.querySelector("#lista");
> const busca = document.querySelector("#busca");
>
> function desenhar() {
>   const termo = busca.value.toLowerCase();
>   lista.replaceChildren(
>     ...jogadores.filter((j) => j.nick.toLowerCase().includes(termo)).map((j) => {
>       const li = document.createElement("li");
>       const nome = document.createElement("span");
>       nome.textContent = j.nick;                 // texto puro: sem risco de XSS
>       const botao = document.createElement("button");
>       botao.type = "button";
>       botao.dataset.curtir = String(j.id);
>       botao.textContent = j.curtido ? "Curtido" : "Curtir";
>       li.append(nome, " ", botao);
>       return li;
>     }),
>   );
> }
>
> lista.addEventListener("click", (e) => {             // um ouvinte só (delegação)
>   const botao = e.target.closest("button[data-curtir]");
>   if (!botao) return;
>   const j = jogadores.find((x) => x.id === Number(botao.dataset.curtir));
>   j.curtido = !j.curtido;
>   desenhar();
> });
> busca.addEventListener("input", desenhar);
> document.querySelector("#novo").addEventListener("submit", (e) => {
>   e.preventDefault();
>   const campo = e.target.elements.nick;
>   jogadores.push({ id: Date.now(), nick: campo.value.trim(), curtido: false });
>   campo.value = "";
>   desenhar();
> });
> desenhar();
> ```
> O erro mais comum é registrar o ouvinte de clique dentro do `desenhar()`: a cada redesenho soma um ouvinte, e o botão passa a alternar duas, três vezes por clique.

## Me teste

> [!question]- O que é o DOM?
> A representação da página como uma árvore de objetos, montada pelo navegador a partir do HTML; o JavaScript altera essa árvore e o navegador redesenha a tela.

> [!question]- Pra que serve o `preventDefault()` no evento `submit`?
> Pra impedir o comportamento padrão do formulário, que é enviar e recarregar a página, deixando o JavaScript tratar o envio.

> [!question]- O que é delegação de eventos e qual a vantagem?
> Colocar um ouvinte só no container, aproveitando que os eventos sobem a árvore, e descobrir pelo alvo qual filho foi clicado. Funciona pra filhos adicionados depois e evita centenas de ouvintes.

> [!question]- Por que `textContent` é mais seguro que `innerHTML`, segundo [[XSS e Sanitização]]?
> Porque `textContent` trata tudo como texto puro, enquanto `innerHTML` interpreta HTML: um dado com uma tag `<script>` ou um `onerror` seria executado na página.

> [!question]+ Você clica num ícone `<svg>` dentro de um botão, e o ouvinte da lista recebe o clique. O que `evento.target` contém?
> - a) O botão
> - b) A lista
> - c) O ícone (ou uma parte dele), por isso se usa `closest("button")`
> - d) O `document`
>
> > [!check]- Resposta
> > **c)** O `target` é o elemento mais interno onde o clique aconteceu. Por isso a delegação usa `closest` pra subir até o botão. Quem recebeu o ouvinte (a lista) é o `currentTarget`, não o `target`.

## Conexões

**Antes:** [[HTML Semântico]], [[Funções]] · **Depois:** [[Fetch API]] · **Relacionados:** [[React]], [[Padrões Comportamentais (Strategy, Observer e Command)]], [[XSS e Sanitização]]
