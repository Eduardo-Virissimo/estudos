---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
  - "[[Modularização]]"
proximo: "[[Vitest]]"
relacionados:
  - "[[Debugging]]"
  - "[[Code Smells e Refatoração]]"
  - "[[Git Hooks]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/testes
nivel: escrito
revisado:
---

# Testes Automatizados

> [!abstract] Por que isso importa
> Toda vaga de júnior pede "conhecimento em testes", e quase toda entrevista técnica pergunta como você testa o seu código. Mais que isso: sem testes, cada mudança é um salto no escuro, e você passa a ter medo de mexer no código. Com eles, você refatora, atualiza dependências e entrega com a confiança de que um robô conferiu tudo em segundos.

**Ao final, você consegue:**
- explicar a diferença entre teste unitário, de integração e de ponta a ponta (E2E);
- desenhar a pirâmide de testes e dizer por que ela tem esse formato;
- decidir o que vale testar e ler um relatório de cobertura sem se enganar com ele.

## A rede de segurança do trapezista

O trapezista arrisca o salto porque tem a **rede embaixo**. Sem ela, faria o mesmo número com medo, devagar, e nunca tentaria algo novo. Testes automatizados são a rede do programador: esse é o gancho. Eles não impedem você de cair; garantem que, se cair, você descobre na hora, no seu computador, e não em produção.

Um teste é um código que **roda o seu código** e confere o resultado:

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { incluirTarefa } from "./regras.ts";

test("incluir dá um id maior que todos os existentes", () => {
  const tarefas = [{ id: 5, titulo: "A", concluida: false }];
  const novas = incluirTarefa(tarefas, "B");
  assert.equal(novas[1]!.id, 6);
});
```

Rodar `node --test` executa todos os testes em segundos. A pergunta "quebrei alguma coisa?" passa a ter resposta, toda vez.

## Os três tipos de teste

| Tipo | O que testa | Exemplo | Velocidade |
|---|---|---|---|
| **Unitário** | uma função ou classe, isolada | `incluirTarefa` devolve o id certo | milissegundos |
| **Integração** | várias partes juntas, com algo real (disco, banco, HTTP) | o repositório JSON grava e lê de volta | décimos de segundo |
| **Ponta a ponta (E2E)** | o sistema inteiro, como o usuário usa | rodar `tarefas add` e conferir a saída no terminal | segundos |

Cada tipo pega uma classe de erro. O unitário pega erro de lógica. O de integração pega erro de **encaixe** (o JSON gravado não é o formato que o leitor espera). O E2E pega erro de fluxo (o comando nem chama a função certa).

## A pirâmide: muitos embaixo, poucos em cima

A **pirâmide de testes** diz quantos de cada tipo ter:

```text
        /\        E2E: poucos (lentos, frágeis, caros de manter)
       /  \
      /----\      Integração: alguns
     /      \
    /--------\    Unitários: muitos (rápidos, precisos, baratos)
```

O formato vem do custo. Teste unitário roda em milissegundos e, quando falha, aponta a função exata. Teste E2E demora, depende de tudo estar de pé e, quando falha, diz só "algo no caminho quebrou". Por isso a base larga de unitários, e no topo poucos E2E cobrindo os caminhos mais importantes (o cadastro, o pagamento).

É aqui que a [[Modularização]] se paga: regra de negócio separada do disco e da tela vira função pura, e função pura é a coisa mais fácil de testar com unitário.

> [!warning] Erro comum
> A pirâmide invertida: quase nenhum unitário e uma bateria de E2E que leva 15 minutos e falha "às vezes". O time para de confiar nos testes, começa a ignorar as falhas, e a rede vira enfeite. Se um comportamento dá pra testar com unitário, teste com unitário.

## O que testar (e a armadilha da cobertura)

Teste o **comportamento**, não a implementação. A pergunta é "o que essa função promete?", não "quais linhas ela tem":

- o caminho normal (adicionar uma tarefa);
- as bordas (lista vazia, id que não existe, título com espaços);
- cada erro esperado (título vazio lança `TituloInvalido`);
- cada bug já corrigido (o **teste de regressão** de [[Debugging]]).

**Cobertura** (*coverage*) mede quantas linhas os testes executaram. É útil pra achar código que **nenhum** teste toca. Mas 100% de cobertura não quer dizer código correto:

```ts
function desconto(valor: number) { return valor > 100 ? valor * 0.9 : valor; }

test("desconto", () => {
  desconto(200); // executa a linha (cobertura 100%), mas não confere nada!
});
```

Esse teste executa tudo e não verifica nenhum resultado. Cobertura diz o que **rodou**, não o que foi **conferido**.

> [!warning] Erro comum
> Testar detalhes internos: conferir que uma função privada foi chamada, ou o formato exato de um objeto intermediário. Na primeira refatoração (que não muda o comportamento), esses testes quebram à toa, e você passa a ver os testes como obstáculo. Teste pela interface pública.

## Resumo

- Testes são a rede do trapezista: não impedem a queda, mostram ela na hora, no seu computador.
- Unitário testa uma peça isolada; integração testa o encaixe com algo real; E2E testa o sistema como o usuário usa.
- Pirâmide: muitos unitários, alguns de integração, poucos E2E, porque o custo sobe e a precisão cai em direção ao topo.
- Teste comportamento (normal, bordas, erros, bugs antigos), não detalhes internos.
- Cobertura mostra o que rodou, não o que foi conferido: é uma ferramenta, não uma meta.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (35 min).** Esta é a etapa 1 do projeto: a rede antes de mexer. Escreva, com `node:test`, testes que descrevem o comportamento **atual** das funções de regra do gerenciador. Pra cada função: o caminho normal, pelo menos uma borda e cada erro esperado. Não mude nenhuma linha do código de produção: se um teste revelar um comportamento estranho, anote num comentário `// TODO: comportamento atual, confirmar` e deixe o teste passar assim.

> [!todo] Pronto quando
> - `node --test` roda pelo menos 10 testes, todos verdes;
> - adicionar, concluir e remover têm teste de caminho normal, de borda e de erro;
> - nenhum arquivo em `src/` foi modificado;
> - comportamentos estranhos estão anotados em vez de "consertados".

> [!tip]- Dica
> Pra cada função, pergunte: o que acontece com lista vazia? com o id que não existe? com o título só de espaços? Cada pergunta é um teste.

> [!success]- Solução
> ```ts
> // test/regras.test.ts
> import { test } from "node:test";
> import assert from "node:assert/strict";
> import { incluirTarefa, concluir, remover } from "../src/dominio/regras.ts";
>
> const t = (id: number, concluida = false) => ({ id, titulo: `T${id}`, concluida });
>
> test("incluir numa lista vazia começa no id 1", () => {
>   assert.equal(incluirTarefa([], "A")[0]!.id, 1);
> });
> test("incluir não altera a lista original", () => {
>   const original = [t(1)];
>   incluirTarefa(original, "B");
>   assert.equal(original.length, 1);
> });
> test("incluir recusa título só com espaços", () => {
>   assert.throws(() => incluirTarefa([], "   "));
> });
> test("concluir marca só a tarefa do id", () => {
>   const r = concluir([t(1), t(2)], 2);
>   assert.deepEqual(r.map((x) => x.concluida), [false, true]);
> });
> test("concluir id inexistente lança erro", () => {
>   assert.throws(() => concluir([t(1)], 99));
> });
> test("remover tira só a tarefa do id", () => {
>   assert.deepEqual(remover([t(1), t(2)], 1).map((x) => x.id), [2]);
> });
> ```
> O erro mais comum é testar só o caminho feliz: aí os testes passam, mas a rede tem um buraco exatamente onde os bugs moram, nas bordas.

## Me teste

> [!question]- Qual a diferença entre teste unitário e de integração?
> O unitário testa uma peça isolada, sem disco, rede ou banco. O de integração testa várias peças juntas, com algo real, pra pegar erros de encaixe entre elas.

> [!question]- Por que a pirâmide de testes tem muitos unitários na base e poucos E2E no topo?
> Porque o unitário é rápido, barato e aponta a função exata quando falha; o E2E é lento, frágil e só diz que algo no caminho quebrou. Você cobre o máximo com o barato e usa o caro só nos fluxos mais importantes.

> [!question]- Por que 100% de cobertura não garante código correto?
> Porque cobertura mede quais linhas foram executadas, não se o resultado foi conferido. Um teste sem nenhum `assert` executa o código e dá cobertura total sem verificar nada.

> [!question]- Por que a separação de [[Modularização]] deixa o código mais fácil de testar?
> Porque as regras ficam em funções puras, sem disco nem tela, que recebem dados e devolvem dados: o teste só chama a função e confere o retorno, sem preparar nada.

> [!question]+ Você quer garantir que o comando `tarefas add` grava a tarefa no arquivo e que o `list` mostra ela depois. Que tipo de teste é esse?
> - a) Unitário
> - b) De integração ou E2E, porque envolve o disco e o fluxo do comando
> - c) Teste de cobertura
> - d) Não dá pra testar automaticamente
>
> > [!check]- Resposta
> > **b)** Envolve várias peças e um recurso real (o arquivo). Testar só `incluirTarefa` (a) confere a lógica, mas não que o comando grava e lê de volta do jeito certo. "Teste de cobertura" (c) não é um tipo de teste, é uma medida.

## Conexões

**Antes:** [[Funções]], [[Modularização]] · **Depois:** [[Vitest]] · **Relacionados:** [[Debugging]], [[Code Smells e Refatoração]], [[Git Hooks]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
