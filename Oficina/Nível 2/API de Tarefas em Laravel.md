---
tipo: projeto
importancia: media
tempo: 2 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Composer]]"
  - "[[REST]]"
relacionados:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - oficina/nivel-2
  - linguagens/laravel
---

# API de Tarefas em Laravel

> [!abstract] Por que isso importa
> Este é o projeto do módulo *Laravel* da trilha [[Linguagens]]. O domínio é o mesmo do [[Gerenciador de Tarefas no Terminal]] de propósito: você já sabe as regras, então toda a atenção vai pro jeito Laravel de fazer. Numa vaga de PHP, uma API com login, testes e README claro no GitHub mostra que você não só "fez um curso de Laravel", mas sabe montar o que o time monta todo dia.

## O que você vai construir

Uma API REST em Laravel onde cada pessoa se cadastra, faz login e gerencia as **suas** tarefas. Ninguém vê nem mexe na tarefa de outra pessoa. Quem consome é qualquer cliente HTTP: o Insomnia, um front em React ou o seu CLI do Estágio 1.

```bash
# cadastro e login devolvem um token
curl -X POST localhost:8000/api/login -H "Accept: application/json" \
  -d "email=ana@exemplo.com" -d "password=segredo123"
# {"token":"1|abc..."}

# com o token, CRUD das tarefas
curl localhost:8000/api/tasks -H "Accept: application/json" -H "Authorization: Bearer 1|abc..."
# {"data":[{"id":1,"title":"Estudar Eloquent","priority":"high","done":false}]}
```

Rotas da versão 1.0:

| Método | Rota | O que faz |
|---|---|---|
| POST | `/api/register` | cria a conta e devolve um token |
| POST | `/api/login` | devolve um token |
| POST | `/api/logout` | apaga o token atual |
| GET | `/api/tasks` | lista as tarefas do usuário, paginadas, com filtro `?done=0` |
| POST | `/api/tasks` | cria uma tarefa |
| GET | `/api/tasks/{id}` | mostra uma tarefa |
| PATCH | `/api/tasks/{id}` | edita título, prioridade ou `done` |
| DELETE | `/api/tasks/{id}` | apaga |

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] cadastro, login e logout com token (Sanctum); senha guardada com hash
- [ ] CRUD de tarefas: título obrigatório (até 120 caracteres), prioridade `low|medium|high` (enum), `done` booleano
- [ ] cada tarefa pertence a um usuário; tentar ver ou mexer na de outro devolve 403
- [ ] erros de validação devolvem 422 com os erros por campo; id inexistente devolve 404
- [ ] JSON formatado por API Resource (nada de `password` ou `user_id` vazando)
- [ ] listagem paginada e sem N+1
- [ ] `php artisan migrate --seed` cria o banco com um usuário de teste e 20 tarefas
- [ ] testes de feature cobrindo: criar, listar só as próprias, validação (422), acesso a tarefa alheia (403) e rota sem token (401)

**Extras (se sobrar tempo)**
- [ ] filtro por prioridade e ordenação (`?priority=high&sort=-created_at`)
- [ ] soft delete com rota pra restaurar (1.1.0)
- [ ] job na fila que manda um e-mail de boas-vindas no cadastro (usando o driver `log`)
- [ ] subir com Docker ou Laravel Sail

## Etapas

### Etapa 1: projeto Laravel e banco
Crie o projeto, o model `Task` com migration e factory, a relação com `User` e o seeder. Usa: [[Estrutura de um Projeto Laravel]], [[Migrations, Seeders e Factories no Laravel]], [[Eloquent ORM]].
**Pronta quando:** `php artisan migrate:fresh --seed` roda sem erro e, no `php artisan tinker`, `User::first()->tasks()->count()` devolve 20.

### Etapa 2: o CRUD
Rotas com `apiResource`, controller, Form Requests e API Resource. Ainda sem login: use o primeiro usuário fixo. Usa: [[Rotas e Controllers no Laravel]], [[Validação no Laravel]].
**Pronta quando:** dá pra criar, listar, editar e apagar pelo Insomnia, e um `POST` sem título volta 422 com `errors.title`.

### Etapa 3: login e dono
Instale o Sanctum, crie as rotas de autenticação, proteja as rotas de tarefa e crie a policy. Troque o "usuário fixo" pelo `$request->user()`. Usa: [[Autenticação com Laravel Sanctum]], [[Hash de Senha (bcrypt e Argon2)]], [[Autorização e RBAC|Autorização]].
**Pronta quando:** sem token volta 401, com o token de outro usuário volta 403, e a listagem só traz as tarefas do dono.

### Etapa 4: testes e publicação
Escreva os testes de feature, um README e publique no GitHub com a tag `v1.0.0`. Usa: [[Testes no Laravel]], [[Tags e Versionamento Semântico]].
**Pronta quando:** `php artisan test` passa inteiro num clone novo do repositório, seguindo só o README.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios marcados;
> - `php artisan test` verde, com pelo menos os 5 testes da lista;
> - alguém que nunca viu o projeto clona, segue o README (`composer install`, `.env`, `migrate --seed`) e faz uma requisição autenticada em menos de 10 minutos.

## Como mostrar no portfólio

No README: o que a API faz, a tabela de rotas, como rodar e um exemplo de requisição com `curl`. Cite as decisões: "a policy garante o dono da tarefa", "o `with()` na listagem evita N+1", "o API Resource controla o que sai no JSON". Numa entrevista, compare com a sua API em Node: o que o Laravel te deu pronto (validação, ORM, auth) e o que você teve que montar à mão no Express. Essa comparação mostra que você entende o conceito, não só o framework.

## Conexões

**Tópicos usados:** [[Estrutura de um Projeto Laravel]] · [[Rotas e Controllers no Laravel]] · [[Migrations, Seeders e Factories no Laravel]] · [[Eloquent ORM]] · [[Validação no Laravel]] · [[Autenticação com Laravel Sanctum]] · [[Testes no Laravel]] · **Relacionados:** [[Gerenciador de Tarefas no Terminal]], [[Plataforma de Matchmaking para Duos em Jogos]]
