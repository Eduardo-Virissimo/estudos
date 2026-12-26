---
tipo: projeto
importancia: media
tempo: 6 semanas (1h por dia)
revisao: 45 min
pre-requisitos:
  - "[[Agenda de Horários]]"
  - "[[Filas e Jobs no Laravel]]"
  - "[[Autorização e RBAC]]"
relacionados:
  - "[[Loja com Pagamento]]"
  - "[[API de Tarefas em Laravel]]"
tags:
  - oficina/nivel-3
  - oficina/laravel
---

# Central de Chamados

> [!abstract] Por que isso importa
> É um sistema de empresa completo, com o que ele tem de chato e valioso: várias empresas no mesmo banco, papéis diferentes, prazos e histórico. Um vazamento entre clientes seria o pior defeito possível, e o projeto é construído em volta disso.

## O que você vai construir

Um sistema de atendimento em Laravel usado por várias empresas. O cliente abre um chamado e acompanha; o atendente responde, transfere e deixa notas internas; o gestor vê prazos e fila. Cada empresa enxerga só o que é dela.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] várias empresas no mesmo sistema, isoladas em toda consulta
- [ ] papéis de cliente, atendente e gestor, com policies
- [ ] chamado com prioridade, responsável, anexos e linha do tempo
- [ ] nota interna nunca aparece pro cliente, nem na API nem no e-mail
- [ ] prazo de resposta que conta só o horário de atendimento
- [ ] aviso antes de estourar o prazo, por tarefa agendada
- [ ] painel do gestor com volume, tempo médio e atrasos

**Extras**
- [ ] abrir chamado respondendo um e-mail
- [ ] sugestão de resposta com um modelo de linguagem, sempre revisada por gente
- [ ] pesquisa de satisfação ao fechar

## A parte difícil

Garantir o isolamento sem depender de memória. Um `where` esquecido vaza dados. Use um escopo global por empresa e um teste que percorre todas as rotas com um usuário de outra empresa, esperando 404.

## Etapas

### Etapa 1: empresas e papéis
Isolamento, convites e policies. Usa: [[Eloquent ORM]], [[Autorização e RBAC]], [[OWASP Top 10]].
**Pronta quando:** o teste de isolamento roda em todas as rotas e falha se surgir uma sem proteção.

### Etapa 2: o chamado
Linha do tempo, notas internas, anexos. Usa: [[Modelagem e Diagrama ER]], [[Upload de Arquivos]].
**Pronta quando:** a linha do tempo conta tudo o que houve, na ordem.

### Etapa 3: prazos
Cálculo em horário útil, agendamento e avisos. Usa: [[Datas e Fusos Horários]], [[Filas e Jobs no Laravel]].
**Pronta quando:** um chamado aberto na sexta às 17h30 vence na segunda, no horário certo.

### Etapa 4: gestão e desempenho
Painel, consultas agregadas e dados em volume. Usa: [[Problema N+1]], [[Índices e EXPLAIN]], [[Cache]].
**Pronta quando:** o painel abre rápido com cem mil chamados gerados.

## Pronto quando

> [!todo] Pronto quando
> - nenhuma rota responde a usuário de outra empresa, com teste;
> - o cálculo de prazo tem casos de feriado, fim de semana e virada de mês;
> - a demonstração tem três acessos prontos, um por papel.

## Como mostrar no portfólio

Ponha os três acessos de demonstração no alto do README. Na entrevista, comece pelo teste de isolamento: mostra que você pensa no pior erro antes de ele acontecer.

## Conexões

**Tópicos usados:** [[Agenda de Horários]] · [[Filas e Jobs no Laravel]] · [[Autorização e RBAC]] · [[Eloquent ORM]] · [[OWASP Top 10]] · [[Modelagem e Diagrama ER]] · [[Upload de Arquivos]] · [[Datas e Fusos Horários]] · [[Problema N+1]] · [[Índices e EXPLAIN]] · [[Cache]] · **Relacionados:** [[Loja com Pagamento]], [[API de Tarefas em Laravel]]
