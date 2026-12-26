---
tipo: projeto
importancia: media
tempo: 1 semana (1h por dia)
revisao: 20 min
pre-requisitos:
  - "[[PHP para Quem Sabe TypeScript]]"
  - "[[CRUD em SQL]]"
  - "[[Cookies e Sessions]]"
relacionados:
  - "[[API de Tarefas em Laravel]]"
  - "[[Agenda de Horários]]"
tags:
  - oficina/nivel-1
  - oficina/php
---

# Mural de Recados em PHP

> [!abstract] Por que isso importa
> Antes de usar o que o Laravel dá pronto, vale montar uma vez à mão. Um formulário público é o alvo mais comum da web: aqui você sofre os ataques, conserta, e depois sabe do que o framework está te protegendo.

## O que você vai construir

Um mural em PHP sem framework, com SQLite: qualquer pessoa deixa um recado, e quem administra entra com senha pra aprovar ou apagar. São poucas páginas, e cada uma tem um cuidado de segurança que dá pra demonstrar.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] publicar recado, listar os aprovados com paginação e moderar com login
- [ ] toda consulta por PDO com parâmetros
- [ ] todo texto escapado na saída
- [ ] token contra CSRF em todo formulário
- [ ] senha guardada com `password_hash` e sessão renovada no login
- [ ] recarregar a página depois de enviar não publica de novo

**Extras**
- [ ] limite de recados por minuto
- [ ] resposta do administrador
- [ ] rodar com Docker

## A parte difícil

Lembrar de escapar em todo lugar. Fazer isso na mão, em cada `echo`, uma hora falha. Uma função curta de saída e uma regra só, *nada vai pra tela sem passar por ela*, é o que o Blade faz por você depois.

## Etapas

### Etapa 1: recados no banco
Conexão, tabela, publicar e listar, com o redirecionamento depois do envio. Usa: [[PHP para Quem Sabe TypeScript]], [[SQL Injection]].
**Pronta quando:** um recado com aspas é salvo e aparece igual.

### Etapa 2: login e moderação
Sessão, senha com hash e fila de aprovação. Usa: [[Hash de Senha (bcrypt e Argon2)]], [[Cookies e Sessions]].
**Pronta quando:** recado novo não aparece até ser aprovado.

### Etapa 3: atacar e defender
Tentar script no recado, formulário vindo de outro site e SQL no campo. Usa: [[XSS e Sanitização]], [[CSRF]].
**Pronta quando:** os três ataques falham, com o teste de cada um descrito no README.

## Pronto quando

> [!todo] Pronto quando
> - roda com `php -S localhost:8000 -t public`, seguindo só o README;
> - os três ataques estão documentados com o resultado;
> - nenhum arquivo fora de `public/` é acessível pelo navegador.

## Como mostrar no portfólio

A seção *Tentei quebrar assim* no README é o que diferencia este projeto. Se for refazer em Laravel depois, compare as duas versões: o que sumiu do seu código e quem passou a cuidar daquilo.

## Conexões

**Tópicos usados:** [[PHP para Quem Sabe TypeScript]] · [[CRUD em SQL]] · [[Cookies e Sessions]] · [[SQL Injection]] · [[Hash de Senha (bcrypt e Argon2)]] · [[XSS e Sanitização]] · [[CSRF]] · **Relacionados:** [[API de Tarefas em Laravel]], [[Agenda de Horários]]
