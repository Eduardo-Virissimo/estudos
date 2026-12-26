---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Modelos Locais e Fine-tuning]]"
  - "[[Estruturas Condicionais]]"
proximo: "[[Logaritmos e Exponenciais]]"
relacionados:
  - "[[Operadores e Expressões]]"
  - "[[Set]]"
  - "[[JOIN]]"
tags:
  - programacao/matematica
nivel: escrito
revisado:
---

# Lógica Booleana e Conjuntos

> [!abstract] Por que isso importa
> Todo `if` é uma expressão booleana, e os `if` difíceis de ler quase sempre são lógica booleana mal simplificada: `!(a && !b) || (!a && c)`. Com meia dúzia de regras (principalmente as **leis de De Morgan**), você transforma condições confusas em condições óbvias, e evita bugs de "achei que era `&&` mas era `||`". Os **conjuntos** são o mesmo raciocínio aplicado a coleções: união, interseção e diferença aparecem em `Set`, em `JOIN` de SQL e em filtros.

**Ao final, você consegue:**
- montar a tabela-verdade de uma expressão e saber quando duas expressões são equivalentes;
- simplificar condições com De Morgan e eliminar duplas negações;
- usar união, interseção e diferença em código e reconhecê-las no SQL.

## Interruptores em série e em paralelo

O gancho: duas lâmpadas e dois interruptores. Com os interruptores **em série** (um depois do outro), a luz só acende se **os dois** estiverem ligados: é o `AND`. Com os interruptores **em paralelo** (dois caminhos), basta **um** ligado: é o `OR`. O `NOT` é um interruptor invertido: ligado apaga, desligado acende. Toda condição de `if` é um circuito desses.

## As três operações e a tabela-verdade

| a | b | a AND b (`&&`) | a OR b (`\|\|`) | NOT a (`!`) |
|---|---|---|---|---|
| V | V | V | V | F |
| V | F | F | V | F |
| F | V | F | V | V |
| F | F | F | F | V |

Uma **tabela-verdade** lista todas as combinações de entradas (2 variáveis: 4 linhas; 3 variáveis: 8 linhas; n variáveis: 2ⁿ). Duas expressões são **equivalentes** quando dão o mesmo resultado em todas as linhas: é assim que se prova que uma simplificação está certa.

## As leis que mais rendem

**De Morgan**: o `NOT` "atravessa" o parêntese trocando `AND` por `OR` e vice-versa.

```ts
!(a && b)  ===  !a || !b      // "não é (logado E admin)" = "não logado OU não admin"
!(a || b)  ===  !a && !b      // "nem banido nem suspenso" = "não banido E não suspenso"
```

Outras que limpam código:

| Lei | Forma |
|---|---|
| dupla negação | `!!a` → `a` (como booleano) |
| identidade | `a && true` → `a` · `a \|\| false` → `a` |
| anulação | `a && false` → `false` · `a \|\| true` → `true` |
| absorção | `a \|\| (a && b)` → `a` · `a && (a \|\| b)` → `a` |
| distributiva | `a && (b \|\| c)` → `(a && b) \|\| (a && c)` |

Na prática, no Duos:

```ts
// antes: difícil de ler
if (!(!jogador.banido && jogador.emailVerificado)) bloquearAcesso();

// De Morgan: !(!banido && verificado) = banido || !verificado
if (jogador.banido || !jogador.emailVerificado) bloquearAcesso();
```

Uma dica de legibilidade: dê nome às condições (`const podeJogar = !jogador.banido && jogador.emailVerificado`) e prefira condições afirmativas. `if (!naoPodeEntrar)` exige duas negações na cabeça de quem lê.

O JavaScript ainda faz **curto-circuito**: em `a && b`, se `a` é falso, `b` nem é avaliado. Por isso `usuario && usuario.nome` não quebra quando `usuario` é `null` ([[Operadores e Expressões]]).

## Conjuntos

Um conjunto é uma coleção **sem repetição**. As três operações básicas correspondem direto à lógica:

| Operação | Ideia | Lógica | Exemplo no Duos |
|---|---|---|---|
| união A ∪ B | está em A **ou** em B | OR | jogos que Ana **ou** Sova jogam |
| interseção A ∩ B | está em A **e** em B | AND | jogos que **os dois** jogam (afinidade!) |
| diferença A − B | está em A **e não** em B | AND NOT | jogos da Ana que o Sova não joga |

```ts
const ana = new Set(["valorant", "lol", "cs2"]);
const sova = new Set(["valorant", "cs2", "fortnite"]);

const emComum = ana.intersection(sova);     // Set { "valorant", "cs2" }
const todos = ana.union(sova);              // Set { "valorant", "lol", "cs2", "fortnite" }
const soDaAna = ana.difference(sova);       // Set { "lol" }
```

Os métodos `union`, `intersection` e `difference` existem no `Set` do JavaScript moderno ([[Set]]). No SQL, as mesmas ideias aparecem como `UNION`, `INTERSECT`, `EXCEPT`, e o `INNER JOIN` é uma interseção pela chave ([[JOIN]]).

> [!warning] Erro comum
> Negar uma condição composta "trocando só o sinal": transformar `idade >= 18 && aceitouTermos` em `idade < 18 && !aceitouTermos` pra testar o caso contrário. Pela lei de De Morgan, o contrário é `idade < 18 || !aceitouTermos`. Com o `&&`, um menor de idade que aceitou os termos passaria.

## Resumo

- AND é série (os dois), OR é paralelo (pelo menos um), NOT inverte.
- Tabela-verdade: 2ⁿ linhas; expressões equivalentes dão o mesmo resultado em todas.
- De Morgan: `!(a && b) = !a || !b` e `!(a || b) = !a && !b`; ao negar, troque o operador.
- Nomeie condições e prefira formas afirmativas; o curto-circuito evita avaliar o lado direito.
- Conjuntos: união (OR), interseção (AND), diferença (AND NOT); em `Set` e no SQL.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Monte a tabela-verdade de `a && !b`.
2. Simplifique com De Morgan: `!(logado && temPermissao)` e `!(banido || suspenso)`.
3. Simplifique: `if (!(!estaOnline)) ...` e `if (ehAdmin || (ehAdmin && ehModerador)) ...`.
4. Escreva o contrário exato (a negação) de `rank >= 10 && regiao === "br"`, sem usar `!(...)`.
5. Com `A = {1, 2, 3, 4}` e `B = {3, 4, 5}`, calcule A ∪ B, A ∩ B, A − B e B − A.

> [!success]- Gabarito
> 1. V,V → F · V,F → V · F,V → F · F,F → F (só é verdadeiro quando `a` é V e `b` é F).
> 2. `!logado || !temPermissao` e `!banido && !suspenso`.
> 3. `if (estaOnline)` (dupla negação) e `if (ehAdmin)` (absorção).
> 4. `rank < 10 || regiao !== "br"`.
> 5. A ∪ B = {1, 2, 3, 4, 5}; A ∩ B = {3, 4}; A − B = {1, 2}; B − A = {5}.

## Me teste

> [!question]- O que dizem as leis de De Morgan?
> A negação de um AND é o OR das negações, e a negação de um OR é o AND das negações: `!(a && b) = !a || !b` e `!(a || b) = !a && !b`.

> [!question]- Quantas linhas tem a tabela-verdade de uma expressão com 4 variáveis?
> 2⁴ = 16 linhas.

> [!question]- Que operação de conjuntos calcula os jogos em comum entre dois jogadores?
> A interseção: os elementos que estão nos dois conjuntos.

> [!question]- Como o curto-circuito, visto em [[Operadores e Expressões]], se relaciona com a tabela do AND?
> Se o primeiro operando do AND é falso, o resultado é falso em qualquer caso; por isso o segundo nem precisa ser avaliado.

> [!question]+ Qual expressão é equivalente a `!(online && disponivel)`?
> - a) `!online && !disponivel`
> - b) `!online || !disponivel`
> - c) `online || disponivel`
> - d) `!online && disponivel`
>
> > [!check]- Resposta
> > **b)** Pela lei de De Morgan, o `!` atravessa o parêntese e o `&&` vira `||`. A a) é o erro comum de esquecer de trocar o operador.

## Conexões

**Antes:** [[Modelos Locais e Fine-tuning]], [[Estruturas Condicionais]] · **Depois:** [[Logaritmos e Exponenciais]] · **Relacionados:** [[Operadores e Expressões]], [[Set]], [[JOIN]]
