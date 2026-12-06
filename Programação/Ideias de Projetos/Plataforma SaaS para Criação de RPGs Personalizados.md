---
tipo: projeto
importancia: baixa
tempo: 4 semanas (1h por dia)
revisao: 20 min
pre-requisitos:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
  - "[[Grafos]]"
relacionados:
  - "[[Estruturas de Dados do Zero]]"
tags:
  - programacao/projetos
---

# Plataforma SaaS para Criação de RPGs Personalizados

> [!abstract] Por que isso importa
> Esta é uma ideia solta, fora dos estágios do [[Roadmap]]: faça se o tema te animar, depois do Matchmaking. O que ela tem de bom é juntar uma aplicação web comum com uma estrutura de dados de verdade, porque uma história com escolhas é um grafo. Numa entrevista, mostrar que você usou BFS pra resolver um problema do produto, e não só num exercício, chama atenção.

## O que você vai construir

Um editor de histórias interativas no estilo livro-jogo, pra mestres de RPG, escritores e professores criarem sem programar. O autor escreve **cenas** e liga uma à outra por **escolhas**. Depois publica, e qualquer pessoa joga pelo link, escolhendo o caminho até um dos finais.

```text
Cena "Portão da cidade"
  O guarda bloqueia a passagem e pede um documento.
  [Mostrar o selo do rei]      → Cena "Dentro da muralha"
  [Tentar subornar o guarda]   → Cena "Prisão" (final)
```

A ideia antiga tinha duas direções: RPG narrativo ou mesa online. Este projeto escolhe a **narrativa**, porque cabe num escopo fechado. Mapas, combate e mesa ao vivo viram extras ou outro projeto.

## Requisitos

**Obrigatórios**
- [ ] login do autor; cada autor vê e edita só as próprias histórias
- [ ] criar, editar e apagar cenas, cada uma com título e texto
- [ ] escolhas que ligam uma cena a outra; cena sem escolha é um final
- [ ] validação antes de publicar: toda cena é alcançável a partir do início e toda cena leva a algum final
- [ ] publicar gera um link público, e quem abre joga sem precisar de conta
- [ ] o texto do autor aparece como texto, nunca como HTML

**Extras (se sobrar tempo)**
- [ ] personagem com atributos e inventário, e escolha que só aparece com um item ("usar a chave")
- [ ] rolagem de dados numa escolha: "role um d20; 12 ou mais, você passa"
- [ ] o grafo da história desenhado na tela do editor
- [ ] histórias-modelo pra começar mais rápido
- [ ] histórico de versões e colaboração entre autores

## Etapas

### Etapa 1: o modelo dos dados
Três tabelas: `historias`, `cenas` e `escolhas` (cena de origem, cena de destino, texto). Suba a API com o mesmo esqueleto do Matchmaking. Usa: [[Modelagem e Diagrama ER]], [[PostgreSQL]], [[ORM e Prisma|Prisma]], [[REST]], [[Autenticação]].
**Pronta quando:** dá pra criar pela API uma história com 5 cenas e as escolhas entre elas.

### Etapa 2: o editor
Telas pra listar histórias, editar uma cena e adicionar escolhas apontando pra outra cena. Usa: [[React]], [[Formulários no React]], [[Validação com Zod]].
**Pronta quando:** você escreve uma história de 10 cenas só pela interface.

### Etapa 3: validar com o grafo
Trate as cenas como vértices e as escolhas como arestas. Uma BFS a partir da cena inicial acha as cenas inalcançáveis. Outra BFS, seguindo as arestas ao contrário a partir dos finais, acha as cenas que nunca terminam. Mostre as duas listas pro autor. Usa: [[Grafos]], [[BFS (Busca em Largura)]].
**Pronta quando:** uma cena solta e um laço sem saída aparecem como erro e impedem a publicação.

### Etapa 4: publicar e jogar
Publicar gera um identificador curto e uma rota pública de leitura. A tela de jogo mostra a cena e as escolhas; o texto entra como texto puro, então um `<script>` escrito por um autor não roda no navegador de quem joga. Usa: [[Roteamento no Front-end]], [[XSS e Sanitização|XSS]], [[Deploy|Deploy em PaaS]].
**Pronta quando:** alguém sem conta joga do início a um final pelo link, no celular.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios funcionam no ar;
> - uma história com pelo menos 15 cenas e 3 finais está publicada;
> - uma pessoa jogou do começo ao fim pelo link sem a sua ajuda.

## Como mostrar no portfólio

No README: o link de uma história publicada pra jogar, um GIF do editor, o diagrama das três tabelas e uma seção "Decisões" explicando como a BFS valida a história. Numa entrevista, essa validação é a melhor parte: um problema de produto ("o autor esqueceu uma cena") resolvido com um algoritmo que você sabe explicar.

## Conexões

**Tópicos usados:** [[Grafos]] · [[BFS (Busca em Largura)]] · [[React]] · [[REST]] · [[PostgreSQL]] · [[XSS e Sanitização|XSS]] · **Relacionados:** [[Estruturas de Dados do Zero]] · [[Plataforma de Matchmaking para Duos em Jogos]]
