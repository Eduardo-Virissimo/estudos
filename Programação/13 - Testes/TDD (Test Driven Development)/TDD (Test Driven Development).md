---
tipo: nota
importancia: media
tempo: 1h
revisao: 10 min
pre-requisitos:
  - "[[Vitest]]"
  - "[[Mocks e Stubs]]"
proximo: "[[SOLID]]"
relacionados:
  - "[[Code Smells e Refatoração]]"
  - "[[Lógica de Programação]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/testes
nivel: escrito
revisado:
---

# TDD (Test Driven Development)

> [!abstract] Por que isso importa
> Muitas empresas usam TDD no dia a dia, e várias entrevistas pedem pra você resolver um problema "com TDD" na frente do avaliador. Mesmo onde ninguém exige, o ciclo do TDD resolve dois problemas reais: o de escrever código que ninguém sabe se funciona, e o de travar sem saber por onde começar. Começar pelo teste te obriga a decidir, antes, o que exatamente o código deve fazer.

**Ao final, você consegue:**
- seguir o ciclo vermelho, verde, refatora em passos pequenos;
- escolher o próximo teste mais simples que faz o código avançar;
- explicar o que é BDD e como ele muda a escrita dos testes.

## Vermelho, verde, refatora

O gancho é o **semáforo**: vermelho, verde e só então você segue em frente. O ciclo do TDD tem três passos e se repete o tempo todo:

1. **Vermelho**: escreva um teste pequeno pra um comportamento que ainda não existe. Rode e veja **falhar**.
2. **Verde**: escreva o **mínimo** de código pra esse teste passar. Pode ser feio.
3. **Refatora**: com os testes verdes, limpe o código (nomes, duplicação) sem mudar o comportamento ([[Code Smells e Refatoração]]).

Ver o teste falhar primeiro não é ritual: prova que o teste realmente testa algo. Um teste que passa antes de você escrever o código está conferindo errado.

## Um ciclo de verdade

Exemplo: o gerenciador vai ganhar o comando `edit <id> "<novo título>"`. Em vez de escrever a função inteira, comece pelo caso mais simples.

```ts
// 1. VERMELHO: o comportamento mais simples
it("troca o título da tarefa do id", () => {
  const tarefas = [{ id: 1, titulo: "Velho", concluida: false }];
  expect(editarTitulo(tarefas, 1, "Novo")[0]!.titulo).toBe("Novo");
});
// Falha: editarTitulo is not defined
```

```ts
// 2. VERDE: o mínimo pra passar
function editarTitulo(tarefas: Tarefa[], id: number, titulo: string): Tarefa[] {
  return tarefas.map((t) => (t.id === id ? { ...t, titulo } : t));
}
```

Verde. Nada pra refatorar ainda. **Próximo teste**: o que mais essa função deveria fazer?

```ts
// 1. VERMELHO de novo: o próximo comportamento
it("lança TarefaNaoEncontrada quando o id não existe", () => {
  expect(() => editarTitulo([], 99, "X")).toThrow(TarefaNaoEncontrada);
});
// Falha: a função devolve [] em silêncio

// 2. VERDE
function editarTitulo(tarefas: Tarefa[], id: number, titulo: string): Tarefa[] {
  if (!tarefas.some((t) => t.id === id)) throw new TarefaNaoEncontrada(id);
  return tarefas.map((t) => (t.id === id ? { ...t, titulo } : t));
}
```

E assim por diante: título vazio, título repetido, espaços nas pontas. Cada ciclo leva poucos minutos. No fim, a função está completa **e** cada comportamento tem um teste, que é o que te deixa mudar ela no futuro sem medo.

> [!warning] Erro comum
> Escrever cinco testes de uma vez e depois o código todo. Aí o ciclo vira "escrever testes antes", que é outra coisa: você perde o passo a passo, que é o que torna cada decisão pequena e cada erro fácil de localizar. Um teste, o código mínimo, refatora, próximo.

> [!warning] Erro comum
> Pular o refatora. O "mínimo pra passar" acumula duplicação e nomes ruins, e sem o terceiro passo o TDD produz código pior, não melhor. O verde é a hora **segura** de limpar, porque os testes conferem que nada mudou.

## Como escolher o próximo teste

A arte do TDD é a ordem dos testes. A regra: **o próximo teste mais simples que obriga o código a mudar**.

1. O caso normal mais simples.
2. As bordas que viram regra (lista vazia, id inexistente).
3. Os erros de entrada (título vazio, inválido).
4. Os casos que exigem uma generalização (vários itens, a ordem).

Se você travou no meio de um problema, esse é o mesmo jeito de destravar: qual o menor caso que eu consigo resolver agora? É a lógica de [[Lógica de Programação]] aplicada passo a passo.

## BDD: testes que falam a língua do negócio

**BDD** (*Behavior Driven Development*) é uma evolução do TDD que escreve os testes como **comportamentos**, numa linguagem que até quem não programa entende. A estrutura mais comum é o *Dado, Quando, Então* (*Given, When, Then*):

```ts
describe("Editar título", () => {
  it("dado uma tarefa existente, quando edito o título, então o novo título aparece na lista", () => {
    // Dado
    const tarefas = [tarefa({ id: 1, titulo: "Velho" })];
    // Quando
    const resultado = editarTitulo(tarefas, 1, "Novo");
    // Então
    expect(resultado[0]!.titulo).toBe("Novo");
  });
});
```

Repare que é o mesmo Arrange-Act-Assert do [[Vitest]], com nomes de negócio. Em alguns times, os cenários são escritos em arquivos `.feature` (ferramenta Cucumber) junto com quem define o produto.

> [!info]- Aprofundamento: quando o TDD atrapalha
> TDD rende muito em regras de negócio e algoritmos. Rende menos quando você ainda está **explorando** (não sabe qual biblioteca usar, está testando uma ideia): aí faça um protótipo sem testes, aprenda, jogue fora e refaça com TDD. Ninguém sério defende TDD em 100% do código.

## Resumo

- O semáforo: vermelho (teste falhando), verde (mínimo pra passar), refatora (limpar com os testes verdes).
- Ver o teste falhar primeiro prova que ele testa algo de verdade.
- Um teste por vez: o próximo teste é o mais simples que obriga o código a mudar.
- Não pule o refatora: é a hora segura de limpar, e sem ele o código piora.
- BDD escreve os testes como comportamentos (Dado, Quando, Então), na língua do negócio.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (40 min).** Implemente o comando `edit <id> "<novo título>"` com TDD, do jeito da nota: um teste por vez, vendo cada um ficar vermelho antes de escrever o código. Faça pelo menos cinco ciclos: troca o título; id inexistente; título vazio; título com espaços nas pontas (deve ser limpo); título igual ao de outra tarefa (deve ser recusado). Faça um commit a cada ciclo verde.

> [!todo] Pronto quando
> - existem pelo menos cinco testes, cada um criado antes do código que o fez passar;
> - o histórico de commits mostra os ciclos (por exemplo, `test: ...` e depois `feat: ...`, ou um commit por ciclo);
> - o comando `edit` funciona no terminal;
> - houve pelo menos um passo de refatoração com os testes verdes.

> [!tip]- Dica
> Se num ciclo você escreveu mais código do que o teste pedia, apague o excesso: ele vai ganhar o próprio teste no ciclo seguinte. O "título repetido" provavelmente reaproveita a validação que já existe pro `add`.

> [!success]- Solução
> ```ts
> describe("editarTitulo", () => {
>   const base = () => [tarefa({ id: 1, titulo: "Velho" }), tarefa({ id: 2, titulo: "Outra" })];
>
>   it("troca o título", () => expect(editarTitulo(base(), 1, "Novo")[0]!.titulo).toBe("Novo"));
>   it("id inexistente", () => expect(() => editarTitulo(base(), 99, "X")).toThrow(TarefaNaoEncontrada));
>   it("título vazio", () => expect(() => editarTitulo(base(), 1, "  ")).toThrow(TituloInvalido));
>   it("limpa espaços", () => expect(editarTitulo(base(), 1, "  Novo  ")[0]!.titulo).toBe("Novo"));
>   it("recusa repetido", () => expect(() => editarTitulo(base(), 1, "Outra")).toThrow(TituloInvalido));
> });
>
> export function editarTitulo(tarefas: Tarefa[], id: number, bruto: string): Tarefa[] {
>   if (!tarefas.some((t) => t.id === id)) throw new TarefaNaoEncontrada(id);
>   const titulo = validarTitulo(bruto, tarefas.filter((t) => t.id !== id)); // reaproveita a do add
>   return tarefas.map((t) => (t.id === id ? { ...t, titulo } : t));
> }
> ```
> O erro mais comum está no último teste: comparar com **todas** as tarefas faz a própria tarefa contar como repetida quando o título não muda. Por isso o `filter` tira ela da comparação, e esse detalhe só aparece porque o TDD obrigou a pensar no caso.

## Me teste

> [!question]- Quais são os três passos do ciclo do TDD?
> Vermelho (escrever um teste que falha), verde (o mínimo de código pra passar) e refatora (limpar o código com os testes verdes).

> [!question]- Por que ver o teste falhar antes de escrever o código?
> Pra provar que o teste realmente confere algo. Um teste que já passa sem o código existir está testando errado e nunca pegaria um bug.

> [!question]- Como escolher o próximo teste?
> O mais simples que obriga o código a mudar: primeiro o caso normal, depois as bordas, os erros de entrada e os casos que exigem generalizar.

> [!question]- Por que o passo de refatora do TDD é seguro, segundo [[Code Smells e Refatoração]]?
> Porque refatorar não muda o comportamento, e os testes que acabaram de ficar verdes conferem isso: se algo quebrar, o teste avisa na hora.

> [!question]+ Qual é o erro neste fluxo? "Escrevi os 8 testes da função, depois escrevi a função inteira, e rodei tudo."
> - a) Nenhum: isso é TDD
> - b) Faltou o passo a passo: um teste, o código mínimo, refatora, e só então o próximo
> - c) Devia ter escrito a função antes dos testes
> - d) Oito testes é pouco
>
> > [!check]- Resposta
> > **b)** Isso é "testes antes", não TDD. O valor do TDD está nos ciclos curtos: cada decisão é pequena e cada erro aparece no ciclo em que foi criado. Escrever tudo de uma vez perde isso.

## Conexões

**Antes:** [[Vitest]], [[Mocks e Stubs]] · **Depois:** [[SOLID]] · **Relacionados:** [[Code Smells e Refatoração]], [[Lógica de Programação]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
