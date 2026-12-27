---
tipo: projeto
importancia: alta
tempo: 3 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[PHP para Quem Sabe TypeScript]]"
  - "[[Orientação a Objetos no PHP]]"
relacionados:
  - "[[API de Tarefas em Laravel]]"
  - "[[Autorização e RBAC]]"
tags:
  - oficina/nivel-2
  - oficina/laravel
  - oficina/home-office
---

# Registro de Home Office

> [!abstract] Por que isso importa
> O seu currículo diz que você fez um sistema de cadastro de home office usado de verdade, mas o código ficou na universidade. Este projeto refaz a **ideia** do zero, em Laravel, com dados inventados e no seu GitHub. Numa entrevista, você deixa de contar que fez e passa a mostrar.

## O que você vai construir

Um sistema interno de empresa. Quem trabalha registra os dias em que vai ficar em casa, o gestor aprova ou recusa, e o RH cuida das contas e tira o relatório do mês.

```text
Ana (colaboradora)   registra: quinta, 05/03 · "Revisar relatórios"      Aguardando
Gustavo (gestor)     vê o pedido da Ana e aprova                         Aprovado
Ana                  recebe um e-mail com a resposta
Rita (RH)            abre o relatório de março e baixa o CSV
```

**O que cada papel pode fazer:**

| | Colaborador | Gestor | RH |
|---|---|---|---|
| registrar os próprios dias | sim | sim | sim |
| avaliar dias | não | só colaboradores do próprio setor | todos, menos os próprios |
| ver relatório | não | do próprio setor | de todos |
| cadastrar e desativar pessoas | não | não | sim |

**Com o que ele é feito:** PHP 8.3 ou mais novo, Laravel 13, Blade (as telas), Tailwind (o visual), MySQL (o banco) e PHPUnit (os testes). O código foi escrito e testado com o Laravel 13.49 e o PHP 8.4, no Windows.

> [!warning] Faça do zero, sem nada da universidade
> Não use código, telas, nomes de sistemas nem dados reais de onde você trabalhou. No README, diga que é um projeto pessoal inspirado num problema que você resolveu no estágio.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] login com limite de tentativas, e conta desativada não entra
- [ ] registrar, editar e apagar os próprios dias
- [ ] regras de data: dia útil, sem repetir, até 3 por semana, dentro do prazo
- [ ] gestor aprova ou recusa com motivo, e a pessoa recebe um e-mail
- [ ] RH cadastra pessoas, que criam a própria senha por um link
- [ ] recuperação de senha
- [ ] relatório do mês, na tela e em CSV
- [ ] testes automáticos rodando a cada push

**Extras (depois de pronto, sem passo a passo)**
- [ ] calendário da semana mostrando quem está em casa
- [ ] feriados, que não podem ser registrados
- [ ] cadastro de setores pela tela
- [ ] limite de dias diferente por setor

## Etapas

Faça na ordem. Cada etapa termina com o sistema funcionando, e a seção *Confira* diz como saber que deu certo.

1. [[Home Office 1 - Ambiente e Projeto]]: instalar o PHP, criar o projeto, ligar no MySQL e abrir a primeira página.
2. [[Home Office 2 - Banco de Dados]]: tabelas, models, relações e dados de exemplo.
3. [[Home Office 3 - Login]]: entrar, sair, travar quem tenta demais e montar o layout.
4. [[Home Office 4 - Registrar os Dias]]: o cadastro completo, com todas as regras.
5. [[Home Office 5 - Avaliação do Gestor]]: permissões, aprovar, recusar e avisar por e-mail.
6. [[Home Office 6 - Pessoas e Senhas]]: o RH cria contas, e cada um define a própria senha.
7. [[Home Office 7 - Relatório e CSV]]: contar tudo com poucas consultas e exportar.
8. [[Home Office 8 - README, CI e Deploy]]: deixar com cara de projeto profissional.

**Como usar o passo a passo:**
- **Digite o código em vez de colar**, pelo menos nos controllers e nas regras. É digitando que as dúvidas aparecem.
- Cada arquivo vem com o caminho em cima. Se ele já existe, troque o conteúdo inteiro pelo que está na nota.
- Leia a explicação **depois** de ver o código rodar. Fica mais fácil.
- Faça um commit no fim de cada etapa. A nota sugere a mensagem.

## Pronto quando

> [!todo] Pronto quando
> - os requisitos obrigatórios estão marcados;
> - `php artisan test` passa num clone novo;
> - você explica, sem olhar, o caminho de um clique em "Registrar" até a linha no banco;
> - pelo menos **um extra** está feito, sem ajuda do passo a passo.

## Como mostrar no portfólio

Dê um login de teste pra cada papel no README e ponha uma captura da tela de avaliações. Na entrevista, a melhor história é a dos dois gestores que avaliam o mesmo dia ao mesmo tempo (etapa 5): ela mostra que você pensa no que acontece quando mais de uma pessoa usa o sistema.

O extra feito sozinho vale muito: é a parte que prova que você entendeu o resto.

## Conexões

**Antes:** [[PHP para Quem Sabe TypeScript]], [[Orientação a Objetos no PHP]] · **Relacionados:** [[API de Tarefas em Laravel]], [[Autorização e RBAC]]
