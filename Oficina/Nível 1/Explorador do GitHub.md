---
tipo: projeto
importancia: media
tempo: 1 semana (1h por dia)
revisao: 15 min
pre-requisitos:
  - "[[Fetch API]]"
  - "[[Estado e Hooks]]"
  - "[[Roteamento no Front-end]]"
relacionados:
  - "[[Extrato Organizado]]"
  - "[[Livro de Receitas]]"
tags:
  - oficina/nivel-1
  - oficina/react
---

# Explorador do GitHub

> [!abstract] Por que isso importa
> Quase todo front-end consome uma API que não é sua, e é aí que aparecem os problemas de verdade: resposta fora de ordem, limite de uso, lista vazia, rede caindo. O app é pequeno de propósito, pra caber o cuidado com cada um desses casos.

## O que você vai construir

Uma busca de repositórios do GitHub com filtro por linguagem, ordenação e página de detalhes. A busca acontece enquanto a pessoa digita e fica na URL, então dá pra mandar o link do resultado pra alguém.

A API pública funciona sem login, mas com limite baixo. Isso não é obstáculo: é o exercício.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] buscar enquanto digita, com espera curta entre uma tecla e outra
- [ ] cancelar a busca anterior quando começa uma nova
- [ ] texto, filtro e página na URL; voltar e recarregar funcionam
- [ ] telas próprias pra carregando, vazio, erro e limite atingido
- [ ] no limite, dizer em quanto tempo dá pra tentar de novo
- [ ] resultado já visto volta na hora, sem outra requisição

**Extras**
- [ ] comparar dois repositórios lado a lado
- [ ] favoritos salvos no navegador
- [ ] rolagem infinita, sem perder a posição ao voltar

## A parte difícil

A corrida entre buscas. Quem digita *rea* e depois *react* dispara duas requisições, e a primeira pode chegar por último e cobrir o resultado certo. Reproduza o defeito com a rede lenta no DevTools antes de corrigir.

## Etapas

### Etapa 1: uma busca que funciona
Chamar a API, tipar a resposta e validar o que chega. Usa: [[Fetch API]], [[Validação com Zod]].
**Pronta quando:** uma resposta fora do formato vira erro tratado, não tela branca.

### Etapa 2: digitação e corrida
Espera entre teclas, cancelamento e cache. Usa: [[Promises]], [[TanStack Query]], [[Race Condition]].
**Pronta quando:** com a rede lenta, o resultado sempre corresponde ao texto digitado.

### Etapa 3: URL e estados
Levar a busca pra URL e desenhar cada estado. Usa: [[Roteamento no Front-end]], [[Rate Limiting]].
**Pronta quando:** copiar o link em outra aba mostra a mesma lista.

## Pronto quando

> [!todo] Pronto quando
> - nenhuma sequência de digitação mostra o resultado errado;
> - desligar a rede no meio da busca mostra um erro com *tentar de novo*;
> - os quatro estados têm teste.

## Como mostrar no portfólio

O README pode ter um GIF com a rede lenta: a versão ingênua errando ao lado da corrigida. É uma boa resposta pronta pra "conte um bug que você resolveu".

## Conexões

**Tópicos usados:** [[Fetch API]] · [[Estado e Hooks]] · [[Roteamento no Front-end]] · [[Validação com Zod]] · [[Promises]] · [[TanStack Query]] · [[Race Condition]] · [[Rate Limiting]] · **Relacionados:** [[Extrato Organizado]], [[Livro de Receitas]]
