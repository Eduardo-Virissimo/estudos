---
tipo: projeto
importancia: media
tempo: 6 semanas (1h por dia)
revisao: 45 min
pre-requisitos:
  - "[[Docker]]"
  - "[[Filas e Background Jobs]]"
  - "[[Linux para Servidores]]"
  - "[[Estruturas de Dados do Zero]]"
relacionados:
  - "[[Treino de Live Coding]]"
  - "[[Chat em Tempo Real]]"
tags:
  - oficina/nivel-3
  - oficina/node
---

# Corretor de Código

> [!abstract] Por que isso importa
> Rodar código que veio de um estranho é um dos problemas mais delicados que existem. O projeto junta fila, contêiner e segurança num produto que qualquer dev entende na hora, porque já usou um.

## O que você vai construir

Um site de desafios em TypeScript: a pessoa lê o problema, escreve no editor e envia. O código entra numa fila, roda num contêiner isolado contra os casos de teste e o resultado volta ao vivo: *certo, errado no caso 3, tempo esgotado, memória estourada*.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] desafios com enunciado, exemplos visíveis e casos escondidos
- [ ] envio responde na hora; a execução acontece na fila
- [ ] contêiner sem rede, com limite de tempo, memória, processos e disco
- [ ] laço infinito e estouro de memória viram resultado, não queda
- [ ] resultado ao vivo, caso a caso
- [ ] histórico de envios e progresso por assunto
- [ ] um executor que cai no meio não perde o envio

**Extras**
- [ ] mais linguagens: PHP e Java
- [ ] comparar tempo com o das outras soluções
- [ ] torneio com horário e placar

## A parte difícil

O isolamento. Contêiner ajuda, mas não é uma barreira perfeita contra código mal-intencionado. Pra demonstração pública, use uma máquina só pra isso, sem nenhum segredo dentro, ou libere envio apenas pra convidados, e escreva no README até onde a proteção vai.

## Etapas

### Etapa 1: executar com limite
Rodar um arquivo num contêiner e classificar o que aconteceu. Usa: [[Docker]], [[Linux para Servidores]].
**Pronta quando:** uma coleção de códigos hostis termina sempre com um resultado.

### Etapa 2: fila e casos
Envio, fila, executor e comparação da saída. Usa: [[Filas e Background Jobs]], [[Redis]].
**Pronta quando:** matar o executor no meio devolve o envio pra fila.

### Etapa 3: o site
Editor, resultado ao vivo e histórico. Usa: [[WebSockets e SSE]], [[Next.js]].
**Pronta quando:** do botão ao primeiro resultado leva poucos segundos.

### Etapa 4: segurança e operação
Tentar escapar, limitar uso e medir a fila. Usa: [[OWASP Top 10]], [[Rate Limiting]], [[Observabilidade]].
**Pronta quando:** o README lista os ataques tentados e o que aconteceu.

## Pronto quando

> [!todo] Pronto quando
> - a coleção de códigos hostis roda na CI;
> - os casos escondidos não vazam pela API nem pela mensagem de erro;
> - há pelo menos quinze desafios, com a solução de referência passando em todos.

## Como mostrar no portfólio

A lista de ataques tentados é a melhor parte do README. Seja honesto sobre o que ainda falta: reconhecer o limite do isolamento passa mais confiança que dizer que é seguro.

## Conexões

**Tópicos usados:** [[Docker]] · [[Filas e Background Jobs]] · [[Linux para Servidores]] · [[Estruturas de Dados do Zero]] · [[Redis]] · [[WebSockets e SSE]] · [[Next.js]] · [[OWASP Top 10]] · [[Rate Limiting]] · [[Observabilidade]] · **Relacionados:** [[Treino de Live Coding]], [[Chat em Tempo Real]]
