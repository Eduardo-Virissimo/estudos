---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Operadores e Expressões]]"
  - "[[Entrada e Saída]]"
proximo: "[[Estruturas de Repetição]]"
relacionados:
  - "[[Funções]]"
  - "[[Union Types e Narrowing]]"
  - "[[Linter]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Estruturas Condicionais

> [!abstract] Por que isso importa
> Escrever um `if` você já sabe. O que aparece em revisão de código é outra coisa: a função com cinco `if` aninhados que ninguém consegue ler, a condição na ordem errada que deu desconto pra quem não devia, o `switch` sem `break` que rodou dois comandos. Esta nota é sobre escrever decisões que outra pessoa entende de primeira, e o truque principal tem nome: **retorno antecipado**.

**Ao final, você consegue:**
- ordenar uma cadeia de `else if` sem que uma condição geral esconda a específica;
- reescrever uma pirâmide de `if` aninhados como guard clauses, com o caminho feliz no fim;
- escolher entre `if`, `switch` e um objeto de consulta, e usar o `switch` sem cair no *fall-through*.

## O primeiro verdadeiro vence

Pense num caixa eletrônico. A conta existe? O valor é positivo? Tem saldo? Cada resposta leva a um caminho: com a conta inválida, ele nem pergunta o valor. As **estruturas condicionais** são isso: o programa fazer uma coisa ou outra dependendo de uma condição.

Veja um cálculo de frete por faixa de valor da compra:

```ts
function calcularFrete(valor: number): number {
  if (valor >= 300) {
    return 0;          // frete grátis
  } else if (valor >= 150) {
    return 10;         // frete reduzido
  } else {
    return 25;         // frete cheio
  }
}
```

O JavaScript testa as condições **de cima pra baixo** e para no **primeiro** verdadeiro; o resto nem é olhado. Com 200: é `>= 300`? Não. É `>= 150`? Sim. Devolve 10 e acabou.

Daí vem a regra: **a ordem importa**. Se o `valor >= 150` viesse primeiro, uma compra de 500 cairia nele e pagaria 10, porque 500 também é maior que 150. Vá **da condição mais específica pra mais geral**.

> [!warning] Erro comum
> `if (x = 5)`, com um `=` só, não compara: **atribui** 5 ao `x`. Como 5 conta como verdadeiro, o `if` sempre entra. Comparação é com `===`. A regra `no-cond-assign` do [[Linter]] acusa esse erro.

## Mais de uma condição, com nome

Muitas decisões dependem de mais de uma coisa. Pra isso existem `&&` ("e": as duas precisam ser verdade), `||` ("ou": basta uma) e `!` ("não": inverte):

```ts
if (!estaLogado) { /* manda pro login */ }
if (ehAdmin || ehDono) { /* pode editar */ }
```

Quando a condição fica comprida, **dê um nome pra ela**:

```ts
// Antes: quem lê precisa decifrar
if (usuario.idade >= 18 && usuario.cartaoValido && !usuario.bloqueado) { /* ... */ }

// Depois: o if diz o que está sendo decidido
const podeComprar = usuario.idade >= 18 && usuario.cartaoValido && !usuario.bloqueado;
if (podeComprar) { /* ... */ }
```

E lembre que uma comparação **já é** um `true` ou `false`. Então `if (idade >= 18) return true; else return false;` é só um jeito comprido de escrever `return idade >= 18;`.

## Retorno antecipado: a técnica que mais muda o seu código

Se for guardar uma coisa desta nota, guarde esta. Duas versões da mesma função do caixa eletrônico:

```ts
type Conta = { saldo: number };

// Pirâmide: cada condição empurra o código pra direita
function sacar(conta: Conta | undefined, valor: number): string {
  if (conta) {
    if (valor > 0) {
      if (conta.saldo >= valor) {
        conta.saldo -= valor;
        return "ok";
      } else { return "saldo insuficiente"; }
    } else { return "valor inválido"; }
  } else { return "conta não existe"; }
}

// Guard clauses: trata os problemas primeiro, o caminho feliz fica no fim
function sacar2(conta: Conta | undefined, valor: number): string {
  if (!conta) return "conta não existe";
  if (valor <= 0) return "valor inválido";
  if (conta.saldo < valor) return "saldo insuficiente";

  conta.saldo -= valor;
  return "ok";
}
```

As duas fazem a mesma coisa. Na primeira, pra saber qual mensagem é de qual problema, você conta chaves e casa cada `else` com o seu `if` lá em cima. A segunda se lê como uma lista: sem conta? Para. Valor inválido? Para. Sem saldo? Para. Passou por tudo? Saca.

Cada `if` com `return` no começo é uma **guard clause** (cláusula de guarda): um segurança na porta da função. O que sobra no fim é o caminho normal, sem aninhamento nenhum.

> [!warning] Erro comum
> Inverter a condição errado ao transformar a pirâmide. `if (conta.saldo >= valor)` vira, na guarda, `if (conta.saldo < valor) return ...`, e não `<=`. Na dúvida, teste o caso da borda: saldo 100, saque 100 tem que passar.

## Muitos valores fixos: switch ou objeto

Quando você compara **a mesma variável** com vários valores exatos, uma escada de `else if` fica repetitiva. O `switch` organiza, como no [[Gerenciador de Tarefas no Terminal]]:

```ts
switch (comando) {
  case "add":
    adicionar();
    break;          // sem break, o código "cai" no próximo case
  case "list":
  case "ls":        // dois valores, a mesma ação
    listar();
    break;
  default:          // nenhum dos anteriores
    console.error(`Comando desconhecido: ${comando}`);
}
```

O `switch` compara com `===`, então serve pra valores exatos (`"add"`, `3`), não pra faixas como `> 150`; pra faixa, use `if`.

> [!warning] Erro comum
> Esquecer o `break`. Depois de rodar o `case` certo, o código **continua rodando os de baixo** até achar um `break` ou o fim. Isso se chama *fall-through*. É o que permite `"list"` e `"ls"` dividirem a ação, mas na maioria das vezes é bug: o `add` rodaria e depois listaria. A regra `no-fallthrough` do linter acusa.

Quando cada caso só **devolve um valor**, um objeto de consulta é ainda mais curto:

```ts
const rotuloPorStatus: Record<number, string> = {
  200: "OK",
  404: "Não encontrado",
  500: "Erro no servidor",
};
const rotulo = rotuloPorStatus[status] ?? "Desconhecido"; // ?? = padrão se não achar
```

Adicionar um status novo é adicionar uma linha. A regra: `switch` quando cada caso **faz** coisas diferentes; objeto quando cada caso só **é** um valor diferente.

> [!info]- Aprofundamento: switch exaustivo com TypeScript
> Se `comando` for uma união de textos, como `type Comando = "add" | "list" | "done"`, o TypeScript consegue garantir que você tratou todos. No `default`, escreva `const nunca: never = comando;`. Se um dia alguém adicionar `"remove"` ao tipo e esquecer o `case`, o código para de compilar, apontando o caso faltando. A nota [[Union Types e Narrowing]] explica esse truque.

## Resumo

- Trate os problemas primeiro, com `return` (guard clauses), e deixe o caminho normal no fim, sem aninhamento.
- O primeiro `if` verdadeiro vence: ordene do mais específico pro mais geral.
- Comparação é `===`; um `=` só atribui.
- Condição comprida ganha nome: `const podeComprar = ...`.
- `switch` pra muitos valores exatos (com `break`); objeto de consulta quando cada caso só é um valor.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/senha/`.

**Desafio (30 min).** O cadastro do seu sistema precisa avisar o usuário sobre a força da senha. Em `praticas/senha/forca.ts`, escreva `forcaSenha(senha: string): string`, que devolve `"fraca"`, `"média"` ou `"forte"`. Regras: menos de 8 caracteres é fraca; 8 ou mais, com número **e** letra maiúscula, é forte; o resto é média. Pra testar número e maiúscula, use `/[0-9]/.test(senha)` e `/[A-Z]/.test(senha)` (a nota de [[Regex]] explica). Teste com `"abc"`, `"abcdefgh"`, `"Abcdefg1"` e `""`.

> [!todo] Pronto quando
> - os 4 testes mostram fraca, média, forte e fraca, nessa ordem;
> - a função não tem nenhum `else` nem `if` dentro de outro `if`;
> - as condições compostas têm nome (`const temNumero = ...`).

> [!tip]- Dica
> Comece pelo caso que encerra mais rápido: senha curta. Depois do primeiro `return`, você já sabe que a senha tem 8 ou mais, e só falta decidir entre forte e média.

> [!success]- Solução
> ```ts
> function forcaSenha(senha: string): string {
>   if (senha.length < 8) return "fraca"; // guarda: resolve o caso mais simples
>
>   const temNumero = /[0-9]/.test(senha);
>   const temMaiuscula = /[A-Z]/.test(senha);
>   if (temNumero && temMaiuscula) return "forte";
>
>   return "média"; // sobrou: 8 ou mais, mas faltou número ou maiúscula
> }
>
> for (const s of ["abc", "abcdefgh", "Abcdefg1", ""]) {
>   console.log(JSON.stringify(s), forcaSenha(s)); // JSON.stringify mostra "" visível
> }
> ```
> Funciona porque cada `return` elimina um caso, e o que chega no fim só pode ser "média". O erro mais comum é testar "forte" antes do tamanho: `"A1"` tem número e maiúscula, mas é curta, e sairia forte.

No [[Gerenciador de Tarefas no Terminal]], a etapa da linha de comando usa um `switch` sobre o comando e guard clauses pra recusar título vazio ou id inexistente.

## Me teste

> [!question]- Por que a ordem dos `else if` importa?
> Porque eles são testados de cima pra baixo e o primeiro verdadeiro vence. Uma condição geral (`>= 150`) antes de uma específica (`>= 300`) captura os casos da específica, que nunca roda.

> [!question]- O que é uma guard clause e o que ela resolve?
> É um `if` com `return` (ou `throw`) no começo da função, que trata um caso de erro e sai. Ela elimina o aninhamento: os problemas ficam no topo e o caminho principal fica no fim, sem `else`.

> [!question]- Quando usar `switch`, quando usar um objeto de consulta e quando usar `if`?
> `switch` quando a mesma variável é comparada com vários valores exatos e cada caso faz algo diferente. Objeto de consulta quando cada caso só devolve um valor. `if` pra faixas (`> 150`) e condições compostas.

> [!question]- Como simplificar `if (ativo === true) return true; else return false;`?
> `return ativo;` (ou `return ativo === true;` se `ativo` não for booleano). A comparação já produz `true` ou `false`.

> [!question]+ `valor = 500`. O que este código devolve? `if (valor >= 150) return 10; else if (valor >= 300) return 0; else return 25;`
> - a) `0`
> - b) `25`
> - c) `0` e depois `10`
> - d) `10`
>
> > [!check]- Resposta
> > **d)** O primeiro `if` verdadeiro vence, e 500 é maior que 150. A a) é o que se queria, mas só acontece com o `>= 300` vindo antes.

> [!question]+ Um `switch` tem `case "add": adicionar();` sem `break`, seguido de `case "list": listar(); break;`. O que roda com `comando = "add"`?
> - a) Só `adicionar()`
> - b) `adicionar()` e depois `listar()`
> - c) Só `listar()`
> - d) Nada: dá erro de sintaxe
>
> > [!check]- Resposta
> > **b)** Sem o `break`, a execução cai no `case` de baixo (*fall-through*) e roda `listar()` também. A a) é o que você queria: precisa do `break` depois de `adicionar()`.

## Consulta rápida

| Sintaxe | Quando usar |
|---|---|
| `if (c) { } else { }` | Decisão com 2 caminhos |
| `else if (c2)` | Várias faixas, da mais específica pra mais geral |
| `if (!ok) return ...` | Guard clause: trata o problema e sai |
| `switch (x) { case v: ...; break; }` | Muitos valores exatos, cada um com uma ação |
| `mapa[chave] ?? padrao` | Cada caso é só um valor |

- [MDN: switch](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/switch): a referência em português, com exemplos de *fall-through* intencional e acidental.
- [MDN: if...else](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/if...else): tira qualquer dúvida de sintaxe, inclusive o erro do `=` no lugar de `===`.

## Conexões

**Antes:** [[Operadores e Expressões]], [[Entrada e Saída]] · **Depois:** [[Estruturas de Repetição]] · **Relacionados:** [[Funções]], [[Union Types e Narrowing]], [[Linter]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
