---
tipo: nota
importancia: alta
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Variáveis e Tipos de Dados]]"
  - "[[Funções]]"
proximo: "[[Node.js]]"
relacionados:
  - "[[Tipos Básicos do TypeScript]]"
  - "[[Configurando um Projeto TypeScript]]"
  - "[[Validação com Zod]]"
projeto:
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# JavaScript e TypeScript

> [!abstract] Por que isso importa
> Quase toda vaga júnior de front, back ou full stack em JavaScript pede TypeScript, e a maioria dos projetos novos já nasce nele. Numa entrevista, "o que o TypeScript faz quando o código roda?" separa quem decorou sintaxe de quem entendeu a ferramenta. E no dia a dia, saber o que ele confere (e o que **não** confere) é o que evita o bug que passa no editor e explode em produção.

**Ao final, você consegue:**
- explicar o caminho de um arquivo `.ts` até rodar, e por que os tipos somem nesse caminho;
- apontar quais erros o TypeScript pega antes de rodar e quais só uma validação rodando pega;
- decidir onde anotar tipos e onde deixar a inferência trabalhar.

## TypeScript é JavaScript com um revisor

Comece pelo **JavaScript**: a linguagem que roda no navegador e, com o [[Node.js]], também no servidor e no terminal. O **TypeScript** é JavaScript **com tipos**. Você escreve `nome: string`, um programa chamado **compilador** confere tudo antes de rodar e depois **apaga os tipos**, gerando JavaScript comum.

```text
tarefas.ts  ──(o compilador confere os tipos)──►  tem erro? avisa aqui
     │
     └──(apaga os tipos)──►  tarefas.js  ──►  Node ou navegador executa
```

Você escreve isto:

```ts
function saudar(nome: string): string {
  return `Olá, ${nome}`;
}
```

E o que roda de verdade é isto:

```js
function saudar(nome) {
  return `Olá, ${nome}`;
}
```

O `: string` sumiu. Ele só existiu pro compilador conferir que ninguém chamaria `saudar(42)`. Pense num revisor de PR que lê cada linha enquanto você digita: ele não programa por você, só não deixa passar os erros bobos. Olhe dois que ele pega:

```ts
function calcularTotal(preco: number, quantidade: number) {
  return preco * quantidade;
}

calcularTotal("10", 2);
// erro: Argument of type 'string' is not assignable to parameter of type 'number'.
// Em JS puro, "10" * 2 dá 20 e funciona... até alguém passar "10,00" e dar NaN em produção.

const usuario = { nome: "Ana", email: "ana@exemplo.com" };
usuario.emial;
// erro: Property 'emial' does not exist on type '{ nome: string; email: string; }'. Did you mean 'email'?
// Em JS puro: undefined, sem aviso nenhum.
```

Em JavaScript, os dois seriam **silenciosos**: o programa roda, dá um resultado errado e você descobre bem depois. Com TypeScript, eles aparecem sublinhados em vermelho enquanto você digita.

Os ganhos vão além dos erros. O [[VS Code]] passa a ter **autocomplete de verdade**, porque sabe o que cada valor tem. Você **refatora sem medo**: renomeia uma propriedade e o compilador lista todo lugar que quebrou. E a assinatura vira **documentação**: `(id: number) => Promise<Tarefa>` já diz como usar a função.

> [!warning] Erro comum
> Achar que TypeScript é outra linguagem. Não é: tudo o que vale em JavaScript continua valendo, o `===`, o truthy e falsy, o `this`, o assincronismo. O TypeScript só **acrescenta** tipos, e não muda em nada como o código roda. Por isso, estudar TypeScript é estudar JavaScript.

## Os tipos somem quando o programa roda

Esta é a ideia mais importante da nota. O TypeScript confere **o seu código**. Ele não confere **os dados** que chegam enquanto o programa roda:

```ts
function processar(id: number) {
  return id.toFixed(0);
}

processar(JSON.parse('"abc"')); // compila sem erro... e quebra rodando
// TypeError: id.toFixed is not a function
```

Compila porque o `JSON.parse` devolve **`any`**, um tipo especial que desliga a checagem, e o TypeScript simplesmente acredita. Quando o programa roda, os tipos já foram apagados, e ninguém confere se `"abc"` é mesmo um número.

Guarde assim: **o tipo é uma promessa, não uma verificação.** No seu próprio código, o compilador garante a promessa. Mas um dado que vem **de fora** (teclado, arquivo, API) nunca passou pelo compilador. Ele precisa ser **validado enquanto o programa roda**, com `if` e checagens, ou com bibliotecas feitas pra isso, como em [[Validação com Zod]].

> [!warning] Erro comum
> Colocar `any` pra "fazer o erro sumir". O erro não sumiu: você só desligou a checagem justamente onde ela estava ajudando, e ele vai aparecer rodando. Quando você realmente não sabe o tipo de um valor, use `unknown`, que obriga a conferir antes de usar ([[Tipos Básicos do TypeScript]] explica).

## Você não precisa anotar tudo

Na maioria das vezes, o TypeScript **descobre o tipo sozinho** pelo valor. Isso se chama **inferência**:

```ts
const nivel = 3;              // o TypeScript já sabe: number
const nomes = ["Ana", "Bia"]; // string[]
nomes.push(42);               // erro: Argument of type 'number' is not assignable to parameter of type 'string'.
```

Você não escreveu tipo nenhum, e ele pegou o erro mesmo assim. A regra prática: **anote os parâmetros das funções**, porque o TypeScript não tem como adivinhar o que vai chegar neles, e o que ele não consegue deduzir sozinho (como um array que começa vazio: `const ids: number[] = []`). O resto, deixe a inferência trabalhar. `const x: number = 5` é só ruído.

Um teste rápido mostra tudo junto. No VS Code, crie um `bug.ts`:

```ts
type Tarefa = { titulo: string; concluida: boolean };

function concluir(tarefa: Tarefa) {
  tarefa.concluido = true; // erro de digitação
}
```

O `concluido` fica sublinhado na hora: `Property 'concluido' does not exist on type 'Tarefa'. Did you mean 'concluida'?`. Agora renomeie pra `bug.js` e apague o `type`. Nenhum aviso. Rodando, o JavaScript cria uma propriedade nova chamada `concluido`, e a tarefa continua "não concluída" pra sempre. Você ficaria horas se perguntando por que o botão de concluir não funciona.

> [!info]- Aprofundamento: TypeScript, JavaScript e ECMAScript
> **ECMAScript** é o nome do padrão oficial do JavaScript; as versões (ES2022, ES2024...) dizem quais recursos a linguagem tem. O TypeScript acompanha esse padrão e só acrescenta a camada de tipos por cima. Por isso o `tsconfig.json` tem uma opção `target`: ela diz pra qual versão do ECMAScript o código vai ser gerado.

## Resumo

- O compilador confere os tipos e depois apaga eles: quando o programa roda, os tipos não existem.
- TypeScript é JavaScript com tipos; tudo o que vale em JavaScript continua valendo.
- O tipo é uma promessa sobre o seu código; dado que vem de fora precisa ser validado rodando.
- `any` desliga a checagem; quando não souber o tipo, use `unknown`.
- A inferência deduz a maioria dos tipos; anote os parâmetros das funções.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/desconto/`.

**Desafio (30 min).** Um colega escreveu, em JavaScript puro, a função de desconto de uma loja e jura que ela "funciona". Em `praticas/desconto/desconto.js`, escreva `aplicarDesconto(preco, porcentagem)`, que devolve o preço com desconto, e chame com quatro entradas erradas: um texto (`"100"`), um `undefined`, uma porcentagem de `150` e os argumentos trocados (`aplicarDesconto(10, 200)` querendo dizer preço 200 e 10%). Rode com `node desconto.js` e anote o que sai em cada caso. Depois copie pra `desconto.ts`, adicione os tipos e veja quais erros o TypeScript pega **antes** de rodar.

> [!todo] Pronto quando
> - você tem uma tabela com as quatro entradas, o que o JavaScript devolveu e se o TypeScript acusou;
> - você sabe dizer quais dos quatro casos só uma validação rodando pegaria;
> - a versão `.ts` lança um erro claro pra porcentagem fora de 0 a 100.

> [!tip]- Dica
> O `150` é um `number` perfeitamente válido, e os argumentos trocados também são dois números. O tipo não sabe nada sobre **regras** do negócio.

> [!success]- Solução
> ```ts
> // desconto.ts
> function aplicarDesconto(preco: number, porcentagem: number): number {
>   // regra de negócio: o tipo não sabe disso, então conferimos rodando
>   if (porcentagem < 0 || porcentagem > 100) {
>     throw new Error(`Porcentagem inválida: ${porcentagem}. Use um valor de 0 a 100.`);
>   }
>   return preco * (1 - porcentagem / 100);
> }
>
> aplicarDesconto("100", 10);  // TS acusa: string não é number (em JS dava 90, por sorte)
> aplicarDesconto(undefined, 10); // TS acusa: undefined não é number (em JS dava NaN)
> aplicarDesconto(100, 150);   // TS aceita: só o if rodando pega (em JS dava -50)
> aplicarDesconto(10, 200);    // TS aceita, e o if pega por acaso; com (10, 20) nem ele pegaria
> ```
> O TypeScript pega **tipo errado** (texto, `undefined`), mas não pega **valor errado** nem **ordem trocada** de dois números: isso é regra de negócio, e só validação rodando (ou um teste) pega. O erro mais comum é achar que, por compilar, a função está correta.

## Me teste

> [!question]- Os tipos do TypeScript existem quando o programa roda?
> Não. O compilador confere os tipos e depois apaga eles, gerando JavaScript comum. Eles servem pra checar o código antes de rodar e pro editor ajudar você.

> [!question]- Por que dados de fora (API, arquivo, teclado) precisam de validação mesmo em TypeScript?
> Porque o TypeScript confia no tipo declarado e não confere nada enquanto o programa roda. O dado real pode chegar em outro formato, e só uma checagem em execução descobre.

> [!question]- Onde vale anotar tipos, e onde deixar a inferência trabalhar?
> Anote os parâmetros das funções e o que o TypeScript não consegue deduzir, como um array que começa vazio. Em `const nivel = 3`, ele já sabe que é `number`: anotar é só ruído.

> [!question]- Por que usar `any` pra calar um erro é má ideia?
> Porque desliga a checagem justamente onde ela ajudaria. O erro continua lá e aparece rodando. Quando não souber o tipo, use `unknown`, que obriga a conferir antes de usar.

> [!question]+ Você escreveu `const dados: Usuario = await resposta.json()`. Se a API mandar outro formato, o que acontece quando o código roda?
> - a) O TypeScript lança um erro na hora
> - b) Nada avisa: os tipos já foram apagados
> - c) O campo errado vira `null`
> - d) O `json()` rejeita a Promise
>
> > [!check]- Resposta
> > **b)** Tipos só existem na compilação. A a) é a confusão comum: o TypeScript não está mais lá quando o código roda. Dado de fora precisa ser validado, com checagens ou uma biblioteca como o Zod.

> [!question]+ Qual destes erros o TypeScript **não** pega antes de rodar?
> - a) `calcularTotal("10", 2)` numa função que pede `number`
> - b) `usuario.emial` num objeto que tem `email`
> - c) `aplicarDesconto(100, 150)`, com porcentagem acima de 100
> - d) `nomes.push(42)` num `string[]`
>
> > [!check]- Resposta
> > **c)** `150` é um `number` válido; o tipo não sabe que porcentagem vai de 0 a 100. Essa é uma regra de negócio, que só uma validação rodando pega. As outras três são erros de tipo, que o compilador acusa enquanto você digita.

## Consulta rápida

- [TypeScript para programadores JavaScript](https://www.typescriptlang.org/pt/docs/handbook/typescript-in-5-minutes.html): o guia oficial, em português, que leva cinco minutos.
- [TypeScript Playground](https://www.typescriptlang.org/play): escreva TypeScript e veja, ao lado, o JavaScript gerado; é o jeito mais rápido de ver os tipos sumindo.

## Conexões

**Antes:** [[Variáveis e Tipos de Dados]], [[Funções]] · **Depois:** [[Node.js]] · **Relacionados:** [[Tipos Básicos do TypeScript]], [[Configurando um Projeto TypeScript]], [[Validação com Zod]]
