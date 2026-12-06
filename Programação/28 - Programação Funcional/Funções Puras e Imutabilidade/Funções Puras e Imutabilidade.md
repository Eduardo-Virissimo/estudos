---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[map, filter e reduce]]"
  - "[[Funções]]"
proximo: "[[Closures]]"
relacionados:
  - "[[Estado e Hooks]]"
  - "[[Testes Automatizados]]"
  - "[[Objetos e Arrays no JavaScript]]"
tags:
  - programacao/funcional
nivel: escrito
revisado:
---

# Funções Puras e Imutabilidade

> [!abstract] Por que isso importa
> Na nota de [[Funções]] você viu a diferença entre função pura e com efeito colateral. Aqui é a parte que pega no dia a dia: **não alterar** os dados que você recebe. O React só atualiza a tela se você cria um objeto novo; um bug de "o valor mudou sozinho" quase sempre é um objeto alterado em outro lugar; e funções puras são as mais fáceis de testar. Imutabilidade é o hábito que evita uma família inteira de bugs.

**Ao final, você consegue:**
- reconhecer funções puras e isolar os efeitos colaterais nas bordas do programa;
- criar cópias alteradas de objetos e arrays (spread, `toSorted`, `with`, `structuredClone`) em vez de alterar o original;
- usar `readonly` e `as const` pra o TypeScript impedir alterações acidentais.

## O documento original e a cópia

O gancho: num cartório, ninguém rabisca o **documento original**. Se precisa de uma versão com o endereço novo, faz-se **uma cópia com a alteração**, e o original continua intacto, pra quem mais precisar dele. Imutabilidade é tratar os dados assim: em vez de alterar, criar uma versão nova.

Por quê? Porque em JavaScript objetos e arrays são passados **por referência**: quem recebe o objeto recebe o **mesmo** objeto, não uma cópia.

```ts
function subirNivel(jogador: Jogador) {
  jogador.nivel += 1;       // altera o objeto DE QUEM CHAMOU
  return jogador;
}

const ana = { nick: "Ana_Suporte", nivel: 18 };
const anaNova = subirNivel(ana);
console.log(ana.nivel);          // 19: o original mudou "sozinho"
console.log(ana === anaNova);    // true: é o mesmo objeto
```

A versão pura:

```ts
function subirNivel(jogador: Jogador): Jogador {
  return { ...jogador, nivel: jogador.nivel + 1 };   // objeto novo; o original fica intacto
}
```

## As ferramentas de cópia

```ts
// objetos
const atualizado = { ...jogador, regiao: "na" };                 // muda um campo
const semEmail = (({ email, ...resto }) => resto)(jogador);     // remove um campo

// arrays: as versões que NÃO alteram
lista.toSorted((a, b) => a.nivel - b.nivel)   // em vez de sort()
lista.toReversed()                             // em vez de reverse()
lista.toSpliced(2, 1)                          // em vez de splice()
lista.with(0, novoPrimeiro)                    // em vez de lista[0] = ...
[...lista, novo]                               // em vez de push()
lista.filter((j) => j.id !== id)               // remover
lista.map((j) => (j.id === id ? { ...j, online: true } : j))   // alterar um item
```

> [!warning] Erro comum
> Achar que o spread copia tudo. Ele faz uma cópia **rasa**: o primeiro nível é novo, mas objetos dentro dele continuam compartilhados. `const copia = { ...jogador }; copia.jogos.push("lol")` altera os jogos do original também. Pra copiar níveis internos, copie também o nível que vai mudar (`{ ...jogador, jogos: [...jogador.jogos, "lol"] }`) ou use `structuredClone(jogador)` pra uma cópia profunda.

## O TypeScript como guarda

```ts
type Jogador = { readonly nick: string; readonly jogos: readonly string[] };

function adicionarJogo(j: Jogador, jogo: string): Jogador {
  // j.jogos.push(jogo);   ← erro de compilação: push não existe em readonly string[]
  return { ...j, jogos: [...j.jogos, jogo] };
}

const REGIOES = ["br", "na", "eu"] as const;   // readonly e com os valores exatos como tipo
```

O `readonly` só existe na compilação (não muda nada em tempo de execução), mas pega o erro antes de ele existir. O `Object.freeze` congela de verdade, em tempo de execução, mas só o primeiro nível.

## Funções puras no meio, efeitos nas bordas

Um programa útil precisa de efeitos: ler o banco, gravar arquivo, mandar e-mail. A ideia não é eliminá-los, é **empurrá-los pras bordas**:

```ts
// borda: efeito (busca)
const jogadores = await repo.listar();
// meio: lógica pura (fácil de testar, sem mock)
const compativeis = filtrarCompativeis(jogadores, perfil);
const ranking = ordenarPorAfinidade(compativeis, perfil);
// borda: efeito (resposta)
res.json(ranking);
```

As funções do meio recebem dados e devolvem dados: testá-las é só chamar e comparar, sem banco, sem mock ([[Testes Automatizados]]).

E é exatamente o que o React exige: o estado nunca é alterado, sempre substituído. `setJogadores([...jogadores, novo])` funciona; `jogadores.push(novo); setJogadores(jogadores)` não atualiza a tela, porque é o mesmo array ([[Estado e Hooks]]).

## Resumo

- O original no cartório não se rabisca: crie uma cópia com a mudança.
- Objetos e arrays vão por referência; alterar o recebido altera o de quem chamou.
- Spread, `toSorted`, `toReversed`, `with`, `filter` e `map` criam versões novas; o spread é raso, `structuredClone` é profundo.
- `readonly` e `as const` fazem o TypeScript barrar alterações acidentais.
- Lógica pura no meio, efeitos nas bordas; o React depende de estado substituído, não alterado.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Quais funções são puras? (a) `const dobro = (n) => n * 2`; (b) `const agora = () => new Date()`; (c) `const ordenar = (l) => l.sort()`; (d) `const somaTotal = (l) => l.reduce((a, b) => a + b, 0)`.
2. Reescreva sem alterar o original: `function marcarOnline(lista, id) { const j = lista.find(x => x.id === id); j.online = true; return lista; }`.
3. Por que `const copia = { ...perfil }; copia.endereco.cidade = "Recife"` altera o `perfil` original?
4. No React, por que `jogadores.push(novo); setJogadores(jogadores)` não atualiza a tela?
5. Uma função calcula o preço com desconto e também grava um log no banco. Como separar a parte pura?

> [!success]- Gabarito
> 1. (a) e (d) são puras. (b) depende do relógio (cada chamada dá um resultado); (c) altera o array recebido.
> 2. `const marcarOnline = (lista, id) => lista.map((j) => (j.id === id ? { ...j, online: true } : j));`
> 3. Porque o spread copia só o primeiro nível; `endereco` continua sendo o mesmo objeto nos dois. Seria preciso `{ ...perfil, endereco: { ...perfil.endereco, cidade: "Recife" } }`.
> 4. Porque o React compara a referência: é o mesmo array, então ele conclui que nada mudou. É preciso passar um array novo, como `[...jogadores, novo]`.
> 5. Uma função pura `calcularPreco(preco, desconto)` que só calcula, e quem chama (na borda) usa o resultado e grava o log.

## Me teste

> [!question]- O que torna uma função pura?
> Devolver sempre o mesmo resultado pra mesma entrada e não causar efeitos colaterais, como alterar os argumentos, variáveis externas, banco ou arquivos.

> [!question]- Qual a diferença entre cópia rasa e profunda?
> A rasa (spread) cria um objeto novo só no primeiro nível, compartilhando os objetos internos; a profunda (`structuredClone`) copia todos os níveis.

> [!question]- O que significa "efeitos nas bordas"?
> Concentrar leitura e escrita externas (banco, rede, arquivos) no começo e no fim do fluxo, deixando a lógica do meio em funções puras, fáceis de testar.

> [!question]- Como a ideia de função pura, de [[Funções]], se liga a não alterar os argumentos?
> Alterar um objeto recebido é um efeito colateral: muda algo fora da função. Pra ser pura, a função cria e devolve um objeto novo.

> [!question]+ Qual destas linhas ordena os jogadores sem alterar o array original?
> - a) `jogadores.sort((a, b) => a.nivel - b.nivel)`
> - b) `jogadores.toSorted((a, b) => a.nivel - b.nivel)`
> - c) `jogadores.reverse()`
> - d) `const copia = jogadores; copia.sort()`
>
> > [!check]- Resposta
> > **b)** O `toSorted` devolve uma cópia ordenada. O `sort` (a) e o `reverse` (c) alteram o original, e em (d) `copia` é o mesmo array, não uma cópia.

## Conexões

**Antes:** [[map, filter e reduce]], [[Funções]] · **Depois:** [[Closures]] · **Relacionados:** [[Estado e Hooks]], [[Testes Automatizados]], [[Objetos e Arrays no JavaScript]]
