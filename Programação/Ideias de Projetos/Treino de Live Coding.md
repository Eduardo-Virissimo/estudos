---
tipo: projeto
importancia: alta
tempo: 4 semanas (30 a 45 min por dia)
revisao: 30 min
pre-requisitos:
  - "[[Roteiro de Live Coding]]"
  - "[[Reconhecer o Padrão do Problema]]"
relacionados:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/projetos
---

# Treino de Live Coding

> [!abstract] Por que isso importa
> Ler sobre live coding não te faz passar num live coding: o que faz é ter resolvido, **falando**, uns vinte problemas antes da entrevista. Este projeto é esse treino, com escopo fechado: quatro semanas, um problema por dia, um simulado gravado por semana. No fim, você tem uma pasta com 20 problemas anotados e a prova, pra você mesmo, de que consegue resolver um problema novo com alguém olhando.

## O que você vai construir

Uma pasta `exercicios/` com um arquivo por problema resolvido e uma pasta de gravações dos simulados. Cada arquivo começa com um comentário fixo e termina com os testes:

```ts
// exercicios/001-two-sum.ts
// Problema: Two Sum (LeetCode)
// Ideia: um Map de "valor que falta" -> índice; numa passada só.
// Tempo: O(n) · Memória: O(n)
// Primeira vez: travei no passo 4 e li a solução. Refeito no dia seguinte sem olhar.

function twoSum(nums: number[], alvo: number): [number, number] | null {
  const posicaoDe = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = posicaoDe.get(alvo - nums[i]);
    if (j !== undefined) return [j, i];
    posicaoDe.set(nums[i], i);
  }
  return null;
}

console.log(twoSum([2, 7, 11, 15], 9)); // [ 0, 1 ]
```

Se você já começou o [[Estruturas de Dados do Zero]], use a pasta `exercicios/` dele: os 20 problemas daqui contam pros 30 de lá.

**A rotina de cada dia (30 a 45 min):**

1. Leia o enunciado e ligue um timer de 30 minutos.
2. Resolva com o [[Roteiro de Live Coding]], **falando em voz alta**, num editor sem autocompletar.
3. Se passar 15 minutos sem nenhuma ideia, leia a solução, entenda e anote no comentário. **No dia seguinte, refaça do zero sem olhar**, antes do problema novo.
4. Escreva o comentário do topo e os testes. Pronto: o dia acabou.

## Requisitos

**Obrigatórios**
- [ ] 20 problemas em `exercicios/`, cada um com o comentário do topo (problema, ideia em uma frase, tempo, memória, como foi)
- [ ] cada arquivo roda com `npx tsx` e imprime o resultado de pelo menos 3 casos, incluindo um de borda
- [ ] 5 simulados gravados: o diagnóstico e um no fim de cada semana
- [ ] depois de cada simulado, uma linha em `simulados.md`: data, problema, se terminou, e uma coisa a corrigir no próximo

**Extras (se sobrar tempo)**
- [ ] um simulado com outra pessoa fazendo o papel de entrevistador (um colega da área ou alguém da faculdade)

## Etapas

### Etapa 0: simulado de diagnóstico (40 min, no primeiro dia)
Antes de treinar, veja onde você está. O time de plataforma quer validar arquivos de configuração: um trecho com `(`, `[` e `{` precisa ter cada um fechado pelo tipo certo e na ordem certa, ignorando os outros caracteres. Escreva `balanceado(texto: string): boolean` gravando a tela com sua voz (no Windows, `Win + Alt + R`), com timer de 40 minutos, sem consultar nada. Os casos: `""`, `"([]){}"` e `"{ a: [1, 2] }"` dão `true`; `"(]"`, `"(("` e `")("` dão `false`. Não importa se terminou: assista os primeiros 5 minutos e anote em `simulados.md` o que mais te atrapalhou. Usa: [[Como Funciona um Live Coding]], [[Roteiro de Live Coding]], [[Pilhas]].
**Pronta quando:** a gravação existe e `simulados.md` tem a primeira linha.

> [!success]- Solução do diagnóstico
> ```ts
> function balanceado(texto: string): boolean {
>   const parDe: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
>   const abertos: string[] = []; // pilha dos que abriram e ainda não fecharam
>   for (const c of texto) {
>     if (c === "(" || c === "[" || c === "{") abertos.push(c);
>     else if (c in parDe && abertos.pop() !== parDe[c]) return false; // fechou errado ou sem ninguém aberto
>   }
>   return abertos.length === 0; // sobrou alguém aberto? não fechou tudo
> }
> ```
> O(n) de tempo e de memória. Os erros mais comuns: esquecer o `abertos.length === 0` do fim (aí `"(("` dá `true`) e contar abertos e fechados com números (aí `"(]"` e `")("` passam).

### Etapa 1: semana 1, mapas e strings
Two Sum, Contains Duplicate, Valid Anagram, First Unique Character in a String, Group Anagrams. Antes, leia o Resumo das notas; a nota inteira, só se errar. Usa: [[Hash Table]], [[Set]], [[Strings]], [[TypeScript para Live Coding]].
**Pronta quando:** os 5 arquivos existem e o simulado da semana foi gravado, com um problema da semana que você não resolveu de primeira.

### Etapa 2: semana 2, dois ponteiros e janela
Valid Palindrome, Move Zeroes, Two Sum II, Best Time to Buy and Sell Stock, Longest Substring Without Repeating Characters. Usa: [[Two Pointers]], [[Sliding Window]], [[Reconhecer o Padrão do Problema]].
**Pronta quando:** os 5 arquivos existem, cada comentário diz o sinal do enunciado que apontou o padrão, e o simulado da semana foi gravado.

### Etapa 3: semana 3, pilha e busca binária
Valid Parentheses, Min Stack, Binary Search, Search Insert Position, Daily Temperatures. Usa: [[Pilhas]], [[Busca Binária]], [[Quando Você Trava no Live Coding]].
**Pronta quando:** os 5 arquivos existem e o simulado da semana foi gravado. Se travou em algum, o comentário diz qual das quatro saídas você usou.

### Etapa 4: semana 4, listas, árvores e grade
Reverse Linked List, Merge Two Sorted Lists, Maximum Depth of Binary Tree, Invert Binary Tree, Number of Islands. Usa: [[Listas Ligadas]], [[Árvore Binária]], [[DFS (Busca em Profundidade)]], [[BFS (Busca em Largura)]].
**Pronta quando:** os 5 arquivos existem e o último simulado foi feito com um problema Easy que você **nunca viu** (escolha um aleatório no LeetCode).

## Pronto quando

> [!todo] Pronto quando
> - `exercicios/` tem 20 arquivos com o comentário do topo e testes que rodam;
> - `simulados.md` tem 5 linhas, e a última diz que você resolveu um Easy que nunca viu em até 30 minutos, falando, sem consultar;
> - você consegue dizer, sem olhar, os seis passos do roteiro e o sinal de cada padrão da tabela.

Depois disso, **pare de treinar algoritmo todo dia**: um problema por semana mantém o ritmo. O tempo que sobra vai pros projetos do portfólio.

## Como mostrar no portfólio

Não precisa mostrar: este projeto é treino, não vitrine. Se a pasta estiver dentro do [[Estruturas de Dados do Zero]], ela entra no README de lá, na tabela dos exercícios com o Big-O de cada um. Numa entrevista, o que você mostra é o resultado: resolver o problema deles com o roteiro, falando.

## Conexões

**Tópicos usados:** [[Como Funciona um Live Coding]] · [[Roteiro de Live Coding]] · [[Reconhecer o Padrão do Problema]] · [[TypeScript para Live Coding]] · [[Quando Você Trava no Live Coding]] · **Relacionados:** [[Estruturas de Dados do Zero]]
