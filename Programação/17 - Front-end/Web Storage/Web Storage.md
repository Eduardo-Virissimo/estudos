---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Fetch API]]"
  - "[[JSON]]"
proximo: "[[Vite]]"
relacionados:
  - "[[Cookies e Sessions]]"
  - "[[XSS e Sanitização]]"
  - "[[Estado Global no React]]"
tags:
  - programacao/front-end
nivel: escrito
revisado:
---

# Web Storage

> [!abstract] Por que isso importa
> O tema escuro que continua escuro quando você volta, o rascunho de mensagem que não some ao recarregar, os filtros da última busca: isso é `localStorage`. É fácil de usar e fácil de usar errado, e a pergunta "onde guardar o token de login: localStorage ou cookie?" aparece em entrevista e em review de segurança.

**Ao final, você consegue:**
- guardar e ler dados com `localStorage` e `sessionStorage`, inclusive objetos;
- tratar o dado guardado como entrada não confiável (pode estar velho ou quebrado);
- dizer o que nunca guardar ali, e por quê.

## A gaveta do navegador

O gancho: o Web Storage é uma **gaveta no navegador**, só do seu site. Você guarda coisas por um nome e pega de volta depois. Existem duas gavetas:

- **`localStorage`**: a gaveta que **fica**. Continua lá depois de fechar o navegador, até alguém apagar.
- **`sessionStorage`**: a gaveta que **some ao fechar a aba**. Cada aba tem a sua.

```ts
localStorage.setItem("tema", "escuro");
localStorage.getItem("tema");     // "escuro"
localStorage.getItem("inexistente"); // null
localStorage.removeItem("tema");
```

Tudo é **texto**. Pra guardar objetos, converta com [[JSON]]:

```ts
const filtros = { jogo: "valorant", regiao: "br" };
localStorage.setItem("filtros", JSON.stringify(filtros));

const salvo = JSON.parse(localStorage.getItem("filtros") ?? "null");
```

## O que voltou da gaveta pode estar errado

O dado salvo pode ter sido escrito por uma versão antiga do seu código, editado à mão nas DevTools, ou simplesmente não existir. E o próprio acesso pode falhar: em navegação anônima de alguns navegadores, ou com o armazenamento cheio, o `setItem` lança erro. Trate como dado de fora:

```ts
const EsquemaFiltros = z.object({ jogo: z.string(), regiao: z.string() });

function lerFiltros(): Filtros {
  try {
    const bruto = JSON.parse(localStorage.getItem("filtros") ?? "null");
    return EsquemaFiltros.parse(bruto);
  } catch {
    return { jogo: "valorant", regiao: "br" }; // padrão se não existir, estiver quebrado ou velho
  }
}
```

É a mesma lição de [[Validação com Zod]]: tudo que vem de fora do seu código passa pelo segurança da porta, inclusive o que o seu próprio código guardou ontem.

> [!warning] Erro comum
> Fazer `JSON.parse(localStorage.getItem("x"))` sem tratar. Se a chave não existe, o `getItem` devolve `null`, e `JSON.parse(null)` dá `null` (que quebra adiante). Se o valor estiver corrompido, o `JSON.parse` lança erro e a página inteira para de carregar. Sempre com valor padrão e `try`.

## O que nunca guardar na gaveta

O `localStorage` é lido por **qualquer JavaScript que rode na sua página**. Isso inclui um script injetado por uma falha de [[XSS e Sanitização|XSS]] e qualquer biblioteca de terceiros. Por isso:

- **Nunca** senhas, dados de cartão, documentos.
- **Token de login com cuidado**: guardar o token de acesso no `localStorage` é comum e simples, mas qualquer XSS rouba ele. A alternativa mais segura é um cookie `HttpOnly`, que o JavaScript não consegue ler ([[Cookies e Sessions]]). Pra um projeto de estudo, saber dessa troca e escolher conscientemente já é o que conta.
- **Bom pra**: preferências (tema, idioma), rascunhos, filtros, o último jogo escolhido.

E o `localStorage` não substitui o banco: é por navegador. A preferência salva no notebook não aparece no celular.

> [!info]- Aprofundamento: limites e alternativas
> Cada site tem uns 5 MB de Web Storage, e as operações são síncronas (travam a página se você guardar muita coisa). Pra volumes grandes ou dados offline mais complexos, existe o **IndexedDB**, um banco de verdade no navegador, assíncrono, mais trabalhoso de usar (bibliotecas como `idb` facilitam).

## Resumo

- Web Storage é a gaveta do navegador: `localStorage` fica, `sessionStorage` some ao fechar a aba.
- Tudo é texto: objetos vão com `JSON.stringify` e voltam com `JSON.parse`.
- O que volta pode não existir, estar quebrado ou velho: leia com `try`, valide e tenha um padrão.
- Qualquer script da página lê o `localStorage`: nada de senha ou dado sensível; token, com consciência da troca.
- É por navegador: preferências e rascunhos sim, dados do usuário vão pro servidor.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. `sessionStorage` ou `localStorage`? (a) o tema escolhido; (b) o passo atual de um formulário de cadastro em várias etapas, que deve recomeçar numa aba nova; (c) o último jogo filtrado na busca.
2. O que devolve `JSON.parse(localStorage.getItem("naoExiste"))`? E qual o problema disso?
3. Por que guardar a senha do usuário no `localStorage` "pra login automático" é grave?
4. Seu código salvava `{ "jogo": "valorant" }` e agora espera `{ "jogos": ["valorant"] }`. O que acontece com quem já tinha o formato antigo salvo, e como evitar a quebra?
5. Um usuário trocou o tema pra escuro no notebook. Por que o celular continua claro, e o que fazer se isso tiver que sincronizar?

> [!success]- Gabarito
> 1. (a) `localStorage`; (b) `sessionStorage`; (c) `localStorage`.
> 2. `null`, porque `getItem` devolve `null` e `JSON.parse(null)` dá `null`. O código que espera um objeto quebra ao acessar uma propriedade de `null`.
> 3. Porque qualquer script da página (um XSS, uma biblioteca comprometida) lê o valor, e a senha vale também em outros sites onde a pessoa a repete.
> 4. O código lê o formato velho e quebra (ou mostra errado). Validar o que foi lido e cair num valor padrão (ou converter o formato antigo) quando não bater.
> 5. Porque o `localStorage` é de cada navegador. Pra sincronizar, a preferência precisa ser salva no servidor, no perfil do usuário.

## Me teste

> [!question]- Qual a diferença entre `localStorage` e `sessionStorage`?
> O `localStorage` persiste até ser apagado, mesmo fechando o navegador. O `sessionStorage` é de cada aba e some quando ela é fechada.

> [!question]- Como guardar um objeto no Web Storage?
> Convertendo pra texto com `JSON.stringify` ao salvar e de volta com `JSON.parse` ao ler, porque o Web Storage só guarda strings.

> [!question]- Por que o que se lê do `localStorage` deve ser validado?
> Porque pode não existir, estar corrompido, ter sido editado à mão ou estar num formato de uma versão antiga do código.

> [!question]- Por que um cookie `HttpOnly`, de [[Cookies e Sessions]], protege melhor um token que o `localStorage`?
> Porque o JavaScript da página não consegue ler um cookie `HttpOnly`, então um script injetado por XSS não rouba o token; no `localStorage`, qualquer script lê.

> [!question]+ Qual destes é um bom uso do `localStorage`?
> - a) Guardar a senha pra login automático
> - b) Guardar o tema escolhido (claro ou escuro)
> - c) Guardar o número do cartão de crédito
> - d) Guardar o histórico de compras pra mostrar em outro computador
>
> > [!check]- Resposta
> > **b)** Preferência simples, sem risco se for lida. Senha e cartão (a, c) nunca; e o histórico (d) precisa estar no servidor, porque o `localStorage` não sai daquele navegador.

## Conexões

**Antes:** [[Fetch API]], [[JSON]] · **Depois:** [[Vite]] · **Relacionados:** [[Cookies e Sessions]], [[XSS e Sanitização]], [[Estado Global no React]]
