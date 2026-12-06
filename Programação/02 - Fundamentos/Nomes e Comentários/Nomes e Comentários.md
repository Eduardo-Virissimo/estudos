---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Funções]]"
proximo: "[[Ler Mensagens de Erro]]"
relacionados:
  - "[[Modularização]]"
  - "[[Clean Code]]"
tags:
  - programacao/fundamentos
nivel: escrito
revisado:
---

# Nomes e Comentários

> [!abstract] Por que isso importa
> Você vai ler muito mais código do que escrever: o seu de três meses atrás, o do colega, o do PR que você precisa revisar até o fim do dia. Nome ruim é o comentário mais comum em code review ("o que é `d`?"), e nome bom é o jeito mais barato de deixar o código claro. Num teste técnico, quem avalia repara nisso antes de qualquer outra coisa.

**Ao final, você consegue:**
- dar nomes que dizem o que a coisa é ou faz, seguindo o padrão da comunidade TypeScript;
- trocar um número solto por uma constante com nome;
- separar o comentário que ajuda (o porquê) do que só repete o código, e apagar o segundo.

## Nomes que contam o que são

Você abre um código que escreveu há três meses:

```ts
const d = 7;
const l = u.filter((x) => x.a);
```

Sete o quê? E `l`, `u`, `x.a`? Você sabia na hora, e agora precisa ler o arquivo inteiro pra lembrar. Compare com a versão que faz exatamente a mesma coisa:

```ts
const diasAteRevisao = 7;
const usuariosAtivos = usuarios.filter((usuario) => usuario.ativo);
```

A linha se explica sozinha. Algumas regras resolvem quase todos os casos:

- **Variável é substantivo, função é verbo**: `tarefa`, `precoTotal`; `salvarTarefa()`, `calcularPreco()`.
- **Booleano é pergunta de sim ou não**: `estaAtivo`, `temPermissao`, `podeEditar`. O `if (podeEditar)` se lê sozinho; `if (status)` deixa a dúvida: status de quê?
- **Lista no plural, item no singular**: `for (const tarefa of tarefas)`.
- **A unidade vai no nome**: `tempoMs`, `pesoKg`, `precoCentavos`. Isso mata a dúvida "está em segundos ou milissegundos?", que já causou bug em muito sistema.
- **O tamanho acompanha o alcance**: um `i` num laço de três linhas é perfeito; uma variável usada no arquivo inteiro precisa de nome completo.
- **Um nome por conceito**: se você usa `buscar`, `pegar` e `obter` pra mesma ideia, quem lê acha que são três coisas diferentes.

Fuja dos genéricos (`data`, `info`, `valor`, `temp`, `handler`) e das abreviações inventadas (`qtdUsrAtv`). Pergunte "dados **de quê**?" e use a resposta como nome. O editor autocompleta; quem lê agradece.

> [!warning] Erro comum
> O pior nome é **o que mente**. Uma função `getUsuario()` que, além de buscar, salva algo no banco: alguém chama "só pra ler" e altera dados sem querer. O nome precisa dizer **tudo** o que a função faz. E se, pra dizer tudo, ele ficar comprido e cheio de "e" no meio, o problema não é o nome: a função faz coisa demais, e o caminho é dividir ([[Modularização]]).

## O padrão da comunidade TypeScript

Seguir o estilo da comunidade faz o seu código parecer "normal" pra qualquer pessoa do time:

| O quê | Estilo | Exemplo |
|---|---|---|
| variáveis e funções | `camelCase` | `totalXp`, `calcularMedia()` |
| tipos, interfaces, classes | `PascalCase` | `Tarefa`, `UsuarioAdmin` |
| constantes fixas de configuração | `UPPER_SNAKE_CASE` | `MAX_TENTATIVAS` |
| arquivos | `kebab-case` ou `camelCase` (escolha um e mantenha) | `tarefa-repo.ts` |

O ganho prático: só de bater o olho você sabe que `Tarefa` é um tipo e `tarefa` é uma variável.

Português ou inglês? No mercado, código é em inglês quase sempre, e em projeto público é o esperado. Neste vault, português ajuda a aprender. O que não dá é **misturar sem regra**, tipo `getTarefas` e `salvarUser` no mesmo arquivo: escolha um idioma por projeto.

## Números mágicos viram constantes

Um número solto no código, sem explicação, se chama **número mágico**: funciona "por mágica" e ninguém sabe por quê.

```ts
// ruim: o que é 86400000?
if (agora - ultimoAcesso > 86400000) deslogar();

// bom: o nome explica, e só há um lugar pra mudar
const UM_DIA_MS = 24 * 60 * 60 * 1000;
if (agora - ultimoAcesso > UM_DIA_MS) deslogar();
```

O exemplo mostrou dois ganhos de uma vez: o nome diz o que o número é (e a unidade, `MS`), e escrever `24 * 60 * 60 * 1000` deixa a conta conferível de cabeça. Se um dia a sessão durar dois dias, você muda num lugar só.

## Comentário bom explica o porquê

O erro mais comum com comentário é repetir o código:

```ts
// soma 1 no contador
contador++;
```

Quem sabe ler código já viu que isso soma 1. O comentário útil diz o que o código **não consegue** dizer: uma decisão, um motivo, um perigo.

```ts
// A API do banco devolve no máximo 100 itens por página e ignora o resto.
const TAMANHO_PAGINA = 100;

// Não trocar por toISOString(): ele converte pra UTC, e no Brasil
// o dia muda depois das 21h.
const hoje = dataLocal(new Date());
```

O segundo é ouro: impede que alguém, daqui a seis meses, "simplifique" o código e crie um bug que só aparece à noite.

Muitas vezes, o melhor comentário é o que **vira código**:

```ts
// ruim: o comentário tenta compensar nomes ruins
// verifica se o usuário pode receber bônus (ativo e mais de 30 dias)
function check(u: any) {
  return u.s === 1 && (Date.now() - u.c) / 86400000 > 30;
}

// bom: os nomes dizem o que o comentário dizia
const UM_DIA_MS = 86_400_000;
const DIAS_MINIMOS_PARA_BONUS = 30;

function podeReceberBonus(usuario: Usuario): boolean {
  const diasDeConta = (Date.now() - usuario.criadoEm) / UM_DIA_MS;
  return usuario.ativo && diasDeConta > DIAS_MINIMOS_PARA_BONUS;
}
```

Há um motivo a mais pra preferir poucos comentários: o código muda e o comentário fica pra trás. A partir daí ele **mente**, dizendo uma coisa enquanto o código faz outra. Comentário mentiroso é pior que nenhum.

Um tipo de comentário vale a pena: o de **documentação** (`/** */`), em funções que outras partes usam. Ele aparece no autocomplete do [[VS Code]] pra quem chama:

```ts
/**
 * Calcula o próximo intervalo de revisão.
 * @param atualDias intervalo atual, em dias
 * @param acertou se a pessoa lembrou da resposta
 * @returns dias até a próxima revisão
 */
export function proximoIntervalo(atualDias: number, acertou: boolean): number {
  return acertou ? atualDias * 2 : 1;
}
```

> [!warning] Erro comum
> Deixar código comentado "pra caso precise depois". Ele polui o arquivo, e ninguém sabe se ainda vale ou por que está ali. **Código comentado é código apagado**: o [[Git Básico|Git]] guarda o histórico, e se precisar você recupera de lá.

## Resumo

- Nome bom diz o que a coisa é ou faz sem precisar abrir: variável é substantivo, função é verbo, booleano é pergunta (`estaAtivo`).
- O nome diz tudo o que a função faz; se precisar de "e", ela faz coisa demais.
- `camelCase` pra variáveis e funções, `PascalCase` pra tipos, `UPPER_SNAKE_CASE` pra constantes.
- Comentário explica o porquê, nunca o quê. Muitas vezes, um nome melhor substitui o comentário.
- Número solto vira constante com nome. Código comentado vai embora.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/nomes/`.

**Desafio (25 min).** Uma colega pediu sua revisão em dois trechos. Faça em `praticas/nomes/revisao.ts`.

**Parte 1.** Reescreva **só os nomes** desta função, sem mudar a lógica:

```ts
function f(a: number[], b: number) {
  let r = 0;
  for (const x of a) if (x > b) r++;
  return r / a.length * 100;
}
```

**Parte 2.** Ela te contou que a API de pagamentos bloqueia quem tenta mais de 3 vezes seguidas sem pausa, e que a espera cresce a cada tentativa pra não sobrecarregar o serviço. Limpe os comentários, extraia os números mágicos e deixe só o comentário que explica o porquê:

```ts
// incrementa tentativas
tentativas++;
// se tentativas maior que 3
if (tentativas > 3) {
  // espera
  await esperar(2000 * tentativas);
}
// const pedido = await buscarPedidoV1(id);
const pedido = await buscarPedido(id);
```

> [!todo] Pronto quando
> - lendo só a assinatura da Parte 1, alguém que nunca viu a função diz o que ela faz;
> - na Parte 2 não sobra nenhum número solto, nenhum comentário que repete o código e nenhuma linha de código comentada;
> - sobra no máximo um comentário em cada parte, e ele explica um porquê.

> [!tip]- Dica
> Na Parte 1, descreva a função em voz alta ("a porcentagem de notas acima de um mínimo") e use as palavras da frase nos nomes. Na Parte 2, pergunte de cada comentário: "se eu apagar, quem lê perde alguma informação?".

> [!success]- Solução
> ```ts
> // Parte 1
> function porcentagemAcimaDe(notas: number[], notaMinima: number): number {
>   let quantidadeAcima = 0;
>   for (const nota of notas) if (nota > notaMinima) quantidadeAcima++;
>   // Lista vazia dá NaN (0 / 0): quem chama garante que há notas.
>   return (quantidadeAcima / notas.length) * 100;
> }
>
> // Parte 2
> const TENTATIVAS_SEM_PAUSA = 3;
> const PAUSA_BASE_MS = 2000;
>
> tentativas++;
> // A API de pagamentos bloqueia quem passa de 3 tentativas seguidas sem pausa;
> // a espera cresce a cada tentativa pra não sobrecarregar o serviço.
> if (tentativas > TENTATIVAS_SEM_PAUSA) {
>   await esperar(PAUSA_BASE_MS * tentativas);
> }
> const pedido = await buscarPedido(id);
> ```
> O único comentário que sobrou em cada parte é justamente o que o código não consegue dizer: um perigo (a lista vazia) e um motivo (o bloqueio da API). O erro mais comum é manter `// se tentativas maior que 3` "porque não custa nada": custa, porque no dia em que o limite mudar pra 5 ele vai mentir.

## Me teste

> [!question]- Qual estilo de nome usar pra variáveis, tipos e constantes em TypeScript?
> `camelCase` pra variáveis e funções, `PascalCase` pra tipos, interfaces e classes, e `UPPER_SNAKE_CASE` pra constantes fixas de configuração.

> [!question]- Por que um comentário desatualizado é pior que nenhum comentário?
> Porque ele mente: diz uma coisa enquanto o código faz outra, e quem lê confia no comentário. Sem comentário, a pessoa pelo menos lê o código.

> [!question]- O que é um número mágico, e como resolver?
> Um número solto no código, sem explicação, como `86400000`. Resolve dando a ele uma constante com nome e unidade, como `UM_DIA_MS`.

> [!question]- Uma função se chama `validarESalvarEEnviarEmail`. O que esse nome está dizendo?
> Que a função faz coisa demais. O nome está certo em dizer tudo, mas o problema é de desenho: ela deveria virar três funções, e quem chama decide a ordem.

> [!question]+ Qual o melhor nome pra um booleano que diz se a tarefa terminou?
> - a) `status`
> - b) `checkConcluida`
> - c) `estaConcluida`
> - d) `flag`
>
> > [!check]- Resposta
> > **c)** Booleano se lê como pergunta de sim ou não: `if (estaConcluida)`. A b) é a armadilha: o verbo `check` faz parecer uma função que verifica algo, não um valor. `status` parece texto, e `flag` não diz nada.

> [!question]+ Qual destes comentários vale a pena manter?
> - a) `// Não usar toISOString(): converte pra UTC e muda o dia depois das 21h no Brasil.`
> - b) `// soma 1 no contador`
> - c) `// const total = calcularTotalAntigo(itens);`
> - d) `// percorre a lista de tarefas`
>
> > [!check]- Resposta
> > **a)** Ele avisa de uma armadilha que o código não mostra, e evita que alguém "simplifique" e crie um bug. A b) e a d) só repetem o que o código já diz, e a c) é código comentado, que deve ser apagado (o Git guarda o histórico).

## Consulta rápida

| Coisa | Nome bom |
|---|---|
| Variável | Substantivo: `tarefaAtual` |
| Função | Verbo: `salvarTarefa()` |
| Booleano | Pergunta: `estaConcluida` |
| Lista | Plural: `tarefas` |
| Unidade | `tempoMs`, `precoCentavos` |
| Constante | `MAX_TENTATIVAS` |
| Comentário | O porquê: `// A API limita 100 por página` |

- [TypeScript: JSDoc Reference](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html): as tags de comentário de documentação (`@param`, `@returns` e outras) que o editor entende.

## Conexões

**Antes:** [[Funções]] · **Depois:** [[Ler Mensagens de Erro]] · **Relacionados:** [[Modularização]], [[Clean Code]], [[Clean Code|Legibilidade]]
