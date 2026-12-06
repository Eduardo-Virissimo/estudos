---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Code Smells e Refatoração]]"
  - "[[Git Básico]]"
proximo: "[[Debugging]]"
relacionados:
  - "[[VS Code]]"
  - "[[Ler Documentação]]"
  - "[[Testes Automatizados]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/clean-code
nivel: escrito
revisado:
---

# Ler Código de Outras Pessoas

> [!abstract] Por que isso importa
> No primeiro mês de emprego você vai ler muito mais código do que escrever. Te dão acesso a um repositório com 800 arquivos e um ticket: "o filtro de data não respeita o fuso". Ninguém espera que você entenda tudo; esperam que você ache **o caminho** do filtro até o banco sem precisar perguntar a cada passo. É uma habilidade que se treina, e quase ninguém ensina.

**Ao final, você consegue:**
- achar o ponto de entrada de um projeto e seguir o fluxo de uma funcionalidade até o fim;
- usar busca, "ir para definição" e testes pra entender um trecho sem ler tudo;
- usar o `git log` e o `git blame` pra descobrir por que um código está do jeito que está.

## Você não lê, você investiga

Ninguém lê um projeto de cima a baixo, como um livro. O gancho desta nota é o **detetive**: você chega na cena com uma pergunta ("onde o filtro de data é aplicado?") e segue pistas até a resposta, ignorando todo o resto da casa.

O primeiro passo é saber onde o programa **começa**. Em quase todo projeto Node, está escrito no `package.json`:

```json
{
  "name": "tarefas",
  "main": "dist/main.js",
  "scripts": {
    "dev": "tsx watch src/main.ts",
    "test": "vitest"
  }
}
```

O script `dev` diz que tudo começa em `src/main.ts`. Em uma API, procure onde o servidor sobe e onde as rotas são registradas (`app.get(...)`, `router.post(...)`). Em React, o `main.tsx` que renderiza o `<App />`. Num CLI, onde `process.argv` é lido.

Antes de abrir código, leia em três minutos: o **README** (como rodar), a **árvore de pastas** (como as responsabilidades foram divididas) e o `package.json` (quais bibliotecas, logo quais conceitos aparecem).

## Seguir o fio de uma funcionalidade

Com a pergunta na mão, puxe o fio a partir de algo que você **vê**: um texto na tela, uma mensagem de erro, o nome de uma rota.

```bash
# 1. Busque o texto visível pra achar onde ele nasce
git grep -n "Nenhuma tarefa encontrada"
# src/cli/formatar.ts:42:    return "Nenhuma tarefa encontrada";

# 2. Busque quem chama a função que produz o texto
git grep -n "formatarLista("
# src/cli/executar.ts:18:  return formatarLista(filtradas);
```

No [[VS Code]], três atalhos fazem a maior parte do trabalho: **F12** (ir para a definição), **Shift+F12** (ver todos os usos) e **Ctrl+Shift+F** (buscar no projeto). Vá do texto visível até a regra, saltando de definição em definição, e anote o caminho:

```text
cli/interpretar.ts  ->  cli/executar.ts  ->  dominio/regras.ts:filtrarPorData()  ->  dados/repositorio-json.ts
```

Esse rabisco de cinco linhas é o mapa da funcionalidade. Com ele você sabe onde mexer e o que pode quebrar.

> [!warning] Erro comum
> Tentar entender cada função que aparece no caminho. Se uma função se chama `formatarData` e o seu ticket não é sobre formato de data, **confie no nome** e siga em frente. Você entra em detalhe só no trecho que o ticket pede.

## Testes são a documentação que não mente

Comentário pode estar desatualizado; teste que passa não pode. Antes de ler uma função complicada, procure o teste dela: ele mostra **exemplos de entrada e saída** e, muitas vezes, os casos de borda que o autor quis garantir.

```ts
// test/regras.test.ts: em 5 linhas você entende o que filtrarPorData faz
it("inclui tarefas do dia, ignorando a hora", () => {
  const tarefas = [tarefa({ prazo: "2026-03-10T23:59:00-03:00" })];
  expect(filtrarPorData(tarefas, "2026-03-10")).toHaveLength(1);
});
```

E se não entender o que uma função faz, rode ela. Um `console.log` temporário ou o depurador ([[Debugger no VS Code]]) mostram o valor real de cada variável, que vale mais que adivinhar lendo.

## Por que está assim? Pergunte ao Git

Às vezes o código parece errado de propósito: um `setTimeout` estranho, um `if` que trata um caso esquisito. Antes de "consertar", descubra por que ele existe:

```bash
git blame -L 40,55 src/dominio/regras.ts   # quem mudou cada linha, e em qual commit
git show a1b2c3d                            # a mensagem e a mudança inteira daquele commit
git log --oneline -- src/dominio/regras.ts  # a história do arquivo
```

Uma mensagem como `fix: considera fuso do usuário no filtro de data (#212)` explica o `if` esquisito e aponta pra issue com a discussão. Por isso [[Conventional Commits]] e mensagens com o porquê valem tanto: são as respostas que você vai procurar daqui a um ano.

> [!warning] Erro comum
> Usar o `git blame` pra achar culpado. A pergunta é "qual o contexto dessa linha", nunca "quem fez essa besteira". Em time, o tom importa tanto quanto a informação.

## Resumo

- Seja o detetive: chegue com uma pergunta e siga pistas, sem ler o projeto inteiro.
- Comece pelo README, pela árvore de pastas e pelo `package.json`, que mostra onde o programa começa.
- Puxe o fio a partir de algo visível (texto, erro, rota) com busca, F12 e Shift+F12, e anote o caminho.
- Testes mostram exemplos reais de entrada e saída; rodar o código vale mais que adivinhar.
- `git blame` e `git log` explicam por que um código estranho existe, antes de você mudá-lo.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/leitura`, fora do repositório de estudos (você vai clonar um projeto de outra pessoa).

**Desafio (40 min).** Clone um projeto open source pequeno e conhecido em TypeScript: o `nanoid` (`git clone https://github.com/ai/nanoid`). Sem ler o projeto inteiro, responda num arquivo `respostas.md`: (1) qual arquivo é o ponto de entrada e como você descobriu; (2) o caminho completo de uma chamada `nanoid()` até o ponto onde os bytes aleatórios são gerados; (3) por que o código usa um "pool" de bytes em vez de gerar um por vez (procure a resposta no `git log` ou nos comentários); (4) qual teste garante que o tamanho padrão do id é 21.

> [!todo] Pronto quando
> - as quatro perguntas estão respondidas com o nome do arquivo e a linha;
> - o caminho da pergunta 2 tem pelo menos três passos anotados, como no rabisco da nota;
> - você usou pelo menos uma vez `git grep`, F12 e `git log`.

> [!tip]- Dica
> O `package.json` do nanoid tem um campo `exports` que diz qual arquivo é usado no Node e qual no navegador. Pra pergunta 3, busque por "pool" com `git grep -n pool` e depois veja o `git log -S pool --oneline`, que lista os commits que adicionaram ou removeram essa palavra.

> [!success]- Solução
> Os nomes exatos mudam entre versões, então o que importa é o caminho do raciocínio:
> 1. No `package.json`, o campo `exports` aponta pro arquivo de entrada do Node (algo como `index.js`); o `main` ou `exports["."]` responde.
> 2. `nanoid()` → a função exportada no arquivo de entrada → `fillPool(...)` → `crypto.getRandomValues` ou `randomFill` do módulo `node:crypto`.
> 3. Gerar bytes aleatórios do sistema tem um custo fixo por chamada; pedir um bloco grande de uma vez e ir consumindo é muito mais rápido quando se gera muitos ids. Os comentários perto de `POOL_SIZE_MULTIPLIER` e o histórico com `git log -S` mostram isso.
> 4. Um teste no arquivo de testes que chama `nanoid()` sem argumento e confere `length` igual a 21.
>
> O erro mais comum é começar abrindo arquivo por arquivo em ordem alfabética. Começar pelo `exports` do `package.json` corta 90% do caminho.

## Me teste

> [!question]- Onde você olha primeiro pra descobrir por onde um projeto Node começa?
> No `package.json`: os campos `main`/`exports` e os `scripts` (`dev`, `start`) dizem qual arquivo é executado primeiro.

> [!question]- Por que começar a investigação a partir de um texto visível ou de uma mensagem de erro?
> Porque é uma pista exata: buscar esse texto leva direto ao ponto do código que o produz, e de lá você segue quem chama quem.

> [!question]- Para que servem `git blame` e `git log` numa investigação?
> Pra descobrir o contexto de uma linha: em qual commit ela entrou e com qual mensagem, o que costuma explicar por que um código que parece errado está daquele jeito.

> [!question]- Por que refatorar um código que você ainda não entende é perigoso, segundo [[Code Smells e Refatoração]]?
> Porque refatorar exige não mudar o comportamento, e sem entender o código (e sem testes) você não tem como saber se mudou. Primeiro entenda e garanta um teste, depois refatore.

> [!question]+ Você precisa entender uma função de 60 linhas. Qual o melhor primeiro passo?
> - a) Ler linha por linha desde o começo do arquivo
> - b) Procurar o teste dessa função e ver os exemplos de entrada e saída
> - c) Reescrever a função do seu jeito pra entender
> - d) Perguntar pro autor antes de olhar qualquer coisa
>
> > [!check]- Resposta
> > **b)** O teste mostra o comportamento esperado com exemplos concretos e os casos de borda. Ler linha a linha (a) funciona, mas é lento; reescrever (c) arrisca mudar o comportamento; perguntar é válido, depois de ter feito o dever de casa.

## Conexões

**Antes:** [[Code Smells e Refatoração]], [[Git Básico]] · **Depois:** [[Debugging]] · **Relacionados:** [[VS Code]], [[Ler Documentação]], [[Testes Automatizados]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
