---
tipo: projeto
importancia: alta
tempo: 4 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Eloquent ORM]]"
  - "[[Transações e ACID]]"
  - "[[Datas e Fusos Horários]]"
relacionados:
  - "[[API de Tarefas em Laravel]]"
  - "[[Central de Chamados]]"
tags:
  - oficina/nivel-2
  - oficina/laravel
---

# Agenda de Horários

> [!abstract] Por que isso importa
> Barbearia, dentista, aula particular: todo negócio pequeno precisa disso, e é um pedido comum de freela. Por baixo do calendário bonito tem um problema sério, dois clientes no mesmo horário, e a sua solução pra ele é o que vale na entrevista.

## O que você vai construir

Um sistema de agendamento em Laravel e MySQL. O cliente escolhe o serviço, vê só os horários livres e marca sem criar conta, recebendo um link pra cancelar. O profissional tem um painel com o dia, a jornada de trabalho e os bloqueios.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] jornada por dia da semana, com intervalo e folgas
- [ ] serviços com durações diferentes; os horários livres respeitam a duração
- [ ] dois pedidos simultâneos pro mesmo horário: só um é aceito
- [ ] cancelar pelo link recebido, até um prazo definido
- [ ] confirmação e lembrete por e-mail, enviados por uma fila
- [ ] painel do profissional protegido por login

**Extras**
- [ ] vários profissionais no mesmo estabelecimento
- [ ] lista de espera que avisa quando abre vaga
- [ ] exportar o dia no formato de calendário (.ics)

## A parte difícil

O horário duplo. Conferir se está livre e depois gravar deixa uma brecha entre os dois passos. Trave a linha do profissional dentro da transação antes de conferir: travar os agendamentos não ajuda quando ainda não existe nenhum.

## Etapas

### Etapa 1: horários livres
Uma função que recebe jornada, bloqueios e agendamentos e devolve os horários possíveis. Usa: [[Datas e Fusos Horários]], [[Two Pointers]].
**Pronta quando:** os testes cobrem intervalo de almoço, serviço longo e dia lotado.

### Etapa 2: marcar e cancelar
Transação com trava, link assinado e prazo. Usa: [[Transações e ACID]], [[Race Condition]], [[Validação no Laravel]].
**Pronta quando:** um teste com dois pedidos ao mesmo tempo aceita só um.

### Etapa 3: e-mails na fila
Confirmação e lembrete, com nova tentativa quando falha. Usa: [[Filas e Jobs no Laravel]], [[Retry, Timeout e Fallback]].
**Pronta quando:** marcar responde rápido mesmo com o servidor de e-mail fora.

### Etapa 4: painel e publicação
Visão do dia, jornada e deploy. Usa: [[Blade]], [[Autorização e RBAC]], [[Deploy]].
**Pronta quando:** alguém de fora marca um horário pelo celular sem ajuda.

## Pronto quando

> [!todo] Pronto quando
> - a disputa pelo mesmo horário tem teste automatizado;
> - horários aparecem certos no fuso do estabelecimento;
> - está no ar com um estabelecimento fictício e acesso de demonstração.

## Como mostrar no portfólio

Deixe um usuário de demonstração do painel no README e zere os dados toda noite. Conte a história do horário duplo: como reproduziu, por que a primeira correção não bastou e o que resolveu.

## Conexões

**Tópicos usados:** [[Eloquent ORM]] · [[Transações e ACID]] · [[Datas e Fusos Horários]] · [[Two Pointers]] · [[Race Condition]] · [[Validação no Laravel]] · [[Filas e Jobs no Laravel]] · [[Retry, Timeout e Fallback]] · [[Blade]] · [[Autorização e RBAC]] · [[Deploy]] · **Relacionados:** [[API de Tarefas em Laravel]], [[Central de Chamados]]
