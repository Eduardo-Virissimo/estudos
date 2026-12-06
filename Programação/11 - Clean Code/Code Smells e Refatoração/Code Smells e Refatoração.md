---
tipo: nota
importancia: media
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Clean Code]]"
  - "[[DRY, KISS e YAGNI]]"
proximo: "[[Ler Código de Outras Pessoas]]"
relacionados:
  - "[[Testes Automatizados]]"
  - "[[Git Básico]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/clean-code
nivel: escrito
revisado:
---

# Code Smells e Refatoração

> [!abstract] Por que isso importa
> Seu primeiro ticket provavelmente vai ser numa função de 200 linhas que ninguém quer tocar. Você precisa mudar uma coisa sem quebrar outras dez. Saber nomear o problema ("isso é uma função longa com lista de parâmetros grande") e ter uma sequência segura de passos pra melhorar é o que separa quem tem medo do código legado de quem melhora ele a cada PR.

**Ao final, você consegue:**
- reconhecer os cinco code smells mais comuns num código real;
- aplicar refatorações básicas (extrair função, renomear, introduzir objeto de parâmetros) sem mudar o comportamento;
- refatorar em passos pequenos, com teste e commit a cada passo.

## Cheiro não é bug

Um **code smell** é como cheiro de queimado na cozinha: ainda não é incêndio, mas avisa que tem algo errado perto. O código funciona, os testes passam, e mesmo assim algo nele vai dar trabalho na próxima mudança. Esse é o gancho: smell é **aviso**, não sentença. Às vezes você cheira, investiga e decide deixar como está.

Os cinco que você mais vai encontrar:

| Smell | Como aparece | Por que incomoda |
|---|---|---|
| Função longa | 60+ linhas, blocos com comentário em cima | ninguém entende de uma vez |
| Muitos parâmetros | `criar(a, b, c, true, false, 3)` | a ordem é fácil de errar |
| Duplicação | a mesma regra em três lugares | uma cópia diverge ([[DRY, KISS e YAGNI]]) |
| Nome que não diz nada | `data`, `handle`, `process`, `util` | obriga a ler o corpo |
| Obsessão por primitivos | `string` pra tudo (status, e-mail, data) | qualquer texto entra, erros só aparecem rodando |

## Refatorar é mudar a forma, nunca o comportamento

**Refatorar** é mudar a estrutura do código sem mudar o que ele faz. Essa definição é o que torna a refatoração segura: se o comportamento não muda, os testes de antes têm que continuar passando, sem alteração.

As refatorações do dia a dia são poucas. Três resolvem a maioria dos smells:

```ts
// 1. Muitos parâmetros -> objeto de parâmetros
// Antes: qual booleano é qual?
criarTarefa("Estudar", "alta", true, false);

// Depois: cada valor diz o que é
interface NovaTarefa { titulo: string; prioridade: Prioridade; fixada?: boolean; notificar?: boolean }
criarTarefa({ titulo: "Estudar", prioridade: "alta", fixada: true });

// 2. Obsessão por primitivos -> tipo próprio
// Antes: status: string aceita "Concluida", "feito", "ok"...
type Status = "aberta" | "concluida" | "cancelada";

// 3. Função longa -> extrair função (o nome substitui o comentário)
// Antes: // calcula o atraso em dias   + 8 linhas
// Depois:
const atraso = diasDeAtraso(tarefa, hoje);
```

O exemplo mostrou o padrão: cada refatoração troca algo que o leitor precisava **decifrar** por algo que ele **lê**.

## O jeito seguro: passo pequeno, teste, commit

O risco da refatoração não é a técnica, é fazer tudo de uma vez. O ciclo seguro:

1. **Garanta um teste** que cobre o trecho. Se não existe, escreva um que descreve o comportamento atual, mesmo que estranho ([[Testes Automatizados]]).
2. Faça **uma** refatoração pequena (renomear, extrair uma função).
3. Rode os testes. Verde? **Commit** (`refactor: extrai calcularAtraso`).
4. Repita.

Se um teste ficou vermelho, você sabe exatamente qual passo quebrou, e desfaz só ele. Com uma refatoração gigante, um teste vermelho pode ter vindo de qualquer lugar.

> [!warning] Erro comum
> Refatorar e corrigir bug no mesmo commit. Se você achar um bug no meio do caminho (e vai achar), anote, termine a refatoração e corrija num commit `fix:` separado. Misturar os dois torna o review impossível: o revisor não sabe qual mudança era pra mudar comportamento e qual não era.

> [!warning] Erro comum
> Refatorar sem teste "porque é só renomear". O VS Code renomeia com segurança dentro do TypeScript, mas não dentro de strings, JSON, chamadas dinâmicas (`obj[nomeDoMetodo]`) ou outros repositórios que importam o seu código. O teste é o que pega o que a ferramenta não vê.

## Quando parar

Refatoração boa é a que serve à próxima mudança. A regra do escoteiro ("deixe o acampamento um pouco mais limpo do que encontrou") funciona bem: ao mexer num arquivo pra fazer seu ticket, melhore um pouco **o que você está tocando**. Não reescreva o módulo inteiro num PR de correção de bug.

> [!info]- Aprofundamento: o catálogo
> O livro *Refactoring* (Martin Fowler) tem um catálogo com dezenas de refatorações nomeadas e o passo a passo seguro de cada uma. Ele está online em refactoring.com/catalog. Vale consultar quando um smell não se resolve com as três de cima.

## Resumo

- Code smell é cheiro de queimado: um aviso de que a próxima mudança vai doer, não uma ordem de reescrever.
- Refatorar é mudar a forma sem mudar o comportamento; por isso os testes antigos têm que passar sem alteração.
- Extrair função, introduzir objeto de parâmetros e criar tipo próprio resolvem a maioria dos smells.
- Passo pequeno, teste, commit: se algo quebra, você sabe qual passo foi.
- Refatoração e correção de bug vão em commits separados.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/refatoracao/`.

**Desafio (35 min).** Copie a função abaixo pra `praticas/refatoracao/relatorio.ts`. Primeiro escreva três testes com `node:assert` que fixam o comportamento atual (uma lista vazia, uma com tarefas atrasadas, uma sem). Depois refatore em passos, rodando os testes e fazendo um commit a cada passo, até a função principal ter no máximo 10 linhas.

```ts
function rel(l: any[], h: string, x: boolean) {
  let s = "";
  let c = 0;
  for (const t of l) {
    // ve se ta atrasada
    if (t.p && new Date(t.p) < new Date(h) && !t.d) {
      c++;
      if (x) s += "ATRASADA: " + t.n + "\n";
    }
  }
  // monta o resumo
  s += c + " atrasada(s) de " + l.length;
  return s;
}
```

> [!todo] Pronto quando
> - os três testes passam antes e depois, sem terem sido alterados;
> - não sobrou `any`, nome de uma letra nem comentário explicando o que um trecho faz;
> - a função principal tem no máximo 10 linhas;
> - há pelo menos três commits `refactor:`.

> [!tip]- Dica
> Comece pelos nomes (é a refatoração mais segura), depois crie `type Tarefa`, depois extraia `estaAtrasada`. O booleano `x` muda o comportamento: é um forte candidato a virar um parâmetro com nome (`{ detalhar: boolean }`).

> [!success]- Solução
> ```ts
> import assert from "node:assert/strict";
>
> type Tarefa = { nome: string; prazo?: string; concluida: boolean };
>
> function estaAtrasada(tarefa: Tarefa, hoje: Date): boolean {
>   return !tarefa.concluida && tarefa.prazo !== undefined && new Date(tarefa.prazo) < hoje;
> }
>
> function relatorioDeAtrasos(tarefas: Tarefa[], hojeISO: string, opcoes: { detalhar: boolean }): string {
>   const hoje = new Date(hojeISO);
>   const atrasadas = tarefas.filter((t) => estaAtrasada(t, hoje));
>   const linhas = opcoes.detalhar ? atrasadas.map((t) => `ATRASADA: ${t.nome}\n`) : [];
>   return `${linhas.join("")}${atrasadas.length} atrasada(s) de ${tarefas.length}`;
> }
>
> const lista: Tarefa[] = [
>   { nome: "A", prazo: "2026-01-01", concluida: false },
>   { nome: "B", prazo: "2026-01-01", concluida: true },
>   { nome: "C", concluida: false },
> ];
> assert.equal(relatorioDeAtrasos([], "2026-02-01", { detalhar: true }), "0 atrasada(s) de 0");
> assert.equal(relatorioDeAtrasos(lista, "2026-02-01", { detalhar: true }), "ATRASADA: A\n1 atrasada(s) de 3");
> assert.equal(relatorioDeAtrasos(lista, "2026-02-01", { detalhar: false }), "1 atrasada(s) de 3");
> console.log("ok");
> ```
> O erro mais comum é "aproveitar" e mudar o formato da saída (por exemplo, tirar o `\n`). Isso muda o comportamento: os testes pegam, e é exatamente pra isso que você os escreveu antes.

## Me teste

> [!question]- Qual a diferença entre um code smell e um bug?
> Bug é comportamento errado. Smell é uma estrutura que funciona hoje, mas que vai tornar a próxima mudança difícil ou arriscada. Smell é aviso, não erro.

> [!question]- Por que os testes de antes têm que passar sem alteração depois de uma refatoração?
> Porque refatorar, por definição, não muda o comportamento. Se você precisou alterar um teste, mudou o comportamento, e isso não é mais refatoração.

> [!question]- Qual refatoração resolve uma chamada como `enviar(email, true, false, 2)`?
> Introduzir um objeto de parâmetros: `enviar({ destino: email, urgente: true, copia: false, tentativas: 2 })`. Cada valor passa a dizer o que é.

> [!question]- Na regra de três de [[DRY, KISS e YAGNI]], por que esperar a terceira repetição antes de extrair?
> Porque com três exemplos reais você sabe o que de fato se repete. Extrair cedo gera abstração errada, que custa mais pra desfazer do que a cópia.

> [!question]+ Refatorando, você encontra um bug. O que fazer?
> - a) Corrigir no mesmo commit, já que está mexendo ali
> - b) Ignorar, porque refatoração não muda comportamento
> - c) Terminar a refatoração e corrigir num commit `fix:` separado
> - d) Desfazer a refatoração inteira
>
> > [!check]- Resposta
> > **c)** Separar mantém cada commit com um propósito só, e o revisor entende o que era pra mudar o comportamento. Corrigir junto (a) mistura as duas coisas e torna o review e um eventual revert muito mais difíceis.

## Conexões

**Antes:** [[Clean Code]], [[DRY, KISS e YAGNI]] · **Depois:** [[Ler Código de Outras Pessoas]] · **Relacionados:** [[Testes Automatizados]], [[Git Básico]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
