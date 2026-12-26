---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[MVC e Arquitetura em Camadas]]"
  - "[[Deploy]]"
proximo: "[[Filas e Background Jobs]]"
relacionados:
  - "[[Escalabilidade e Disponibilidade]]"
  - "[[Event Driven e CQRS]]"
  - "[[Circuit Breaker]]"
  - "[[Kubernetes]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Monólito e Microsserviços

> [!abstract] Por que isso importa
> "Monólito ou microsserviços?" aparece em entrevistas, em reuniões de arquitetura e em todo post de blog sobre escalabilidade. A resposta madura quase sempre é "comece com um monólito bem organizado", e saber explicar por quê (os custos reais dos microsserviços, que os blogs costumam pular) mostra maturidade. Você também vai trabalhar em empresas com um ou outro, e precisa entender o que muda no dia a dia.

**Ao final, você consegue:**
- explicar monólito, monólito modular e microsserviços;
- listar os custos e benefícios reais de cada um;
- explicar o papel de um API Gateway e quando faz sentido separar um serviço.

## A loja de departamentos e o shopping

O gancho:
- **Monólito** é uma **loja de departamentos**: um prédio, uma administração, um caixa. Fácil de gerenciar, mas uma reforma na seção de calçados fecha a loja inteira, e todo mundo depende do mesmo gerente.
- **Microsserviços** são um **shopping**: cada loja independente, com a sua equipe, o seu horário de reforma e o seu caixa. Cada uma muda sem fechar as outras, mas agora é preciso corredores, segurança, estacionamento, regras de convivência: uma administração do shopping.

## Monólito (e o monólito modular)

Uma aplicação, um código, um deploy, normalmente um banco. O Duos é um monólito.

**A favor**: simples de rodar, testar e depurar (uma stack trace mostra tudo); chamar outra parte é chamar uma função; uma transação cobre tudo; um deploy.
**Contra** (quando cresce muito): o deploy de uma parte pequena exige subir tudo; muitos times mexendo no mesmo código se atrapalham; um vazamento de memória num módulo derruba tudo.

O meio-termo que mais funciona é o **monólito modular**: um deploy só, mas organizado em módulos com fronteiras claras (`jogadores/`, `matches/`, `mensagens/`), cada um com a sua interface pública e sem mexer nas tabelas do outro. É fácil de manter, e se um dia um módulo precisar virar serviço, a fronteira já existe.

## Microsserviços

Vários serviços pequenos, cada um com o seu código, o seu deploy, o seu banco, e falando com os outros pela rede (HTTP, gRPC, mensagens).

**A favor**: cada time faz deploy do seu serviço sozinho; cada serviço escala separado (o de matchmaking com 10 instâncias, o de perfil com 2); uma falha pode ficar contida; tecnologias diferentes por serviço.

**Os custos que os blogs pulam**:
- **A rede falha.** Chamar uma função nunca dá timeout; chamar um serviço dá. Agora é preciso retry, timeout e [[Circuit Breaker]].
- **Sem transação entre serviços.** "Criar o match e debitar os créditos" em dois serviços com dois bancos não é mais atômico: precisa de eventos e compensações ([[Event Driven e CQRS]]).
- **Depurar é investigar.** Um erro atravessa cinco serviços: sem traces e logs centralizados, ninguém acha ([[Observabilidade]]).
- **Infraestrutura.** Dezenas de pipelines, deploys, versões de contrato entre serviços, [[Kubernetes]].

> [!warning] Erro comum
> Começar um projeto novo, com um time pequeno, já em microsserviços. Você paga todos os custos de sistema distribuído sem ter o problema que eles resolvem (muitos times, partes com escalas muito diferentes). Pior: as fronteiras desenhadas no começo, sem conhecer o domínio, costumam estar erradas, e mudar fronteira entre serviços é muito mais caro que entre módulos. Comece com um monólito modular; separe quando a dor aparecer.

## API Gateway

Com vários serviços, o front não deveria conhecer o endereço de cada um. O **API Gateway** é a **portaria do shopping**: um único endereço público que recebe tudo e encaminha pro serviço certo, cuidando no caminho de autenticação, rate limiting, CORS e logs.

```text
app → api.duos.dev ─┬─ /jogadores/*   → serviço de perfis
     (gateway)      ├─ /matches/*     → serviço de matchmaking
                    └─ /mensagens/*   → serviço de chat
```

## Quando separar um serviço

Sinais de que um pedaço merece virar serviço: um **time** diferente é dono dele e é atrapalhado pelos deploys dos outros; ele tem uma **escala** muito diferente do resto; ou tem requisitos muito diferentes (outra linguagem, isolamento de segurança). "Porque microsserviço é moderno" não é sinal.

## Resumo

- Monólito é a loja de departamentos; microsserviços, o shopping com lojas independentes e uma administração.
- Monólito: simples de rodar, testar, depurar; transações fáceis. Monólito modular é o meio-termo com fronteiras claras.
- Microsserviços: deploys e escalas independentes, ao custo de rede que falha, sem transação, depuração distribuída e muita infraestrutura.
- API Gateway é a portaria: um endereço, roteamento, auth e limites.
- Comece com monólito modular; separe quando times ou escala pedirem.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Cite três problemas que um sistema ganha ao trocar uma chamada de função por uma chamada HTTP entre serviços.
2. Uma startup de 4 devs quer começar o produto em 8 microsserviços "pra escalar". O que você recomendaria?
3. Como organizar o Duos como monólito modular? Cite os módulos e uma regra entre eles.
4. Que funções um API Gateway assume?
5. Qual parte do Duos seria a melhor candidata a virar um serviço separado no futuro, e por quê?

> [!success]- Gabarito
> 1. A chamada pode falhar ou dar timeout (precisa de retry e circuit breaker); não há transação entre os dois lados; fica mais lenta e mais difícil de depurar (precisa de tracing).
> 2. Um monólito modular, com módulos bem separados; extrair serviços só quando houver um motivo concreto (time, escala, isolamento).
> 3. Módulos `auth`, `jogadores`, `matches`, `mensagens`, `moderacao`. Regra: um módulo não acessa as tabelas do outro diretamente; usa as funções públicas do módulo dono.
> 4. Ponto de entrada único, roteamento pros serviços, autenticação, rate limiting, CORS, logs e às vezes cache.
> 5. O chat em tempo real (mensagens): tem um padrão de carga diferente (conexões abertas, muitas mensagens pequenas) e escala diferente do resto da API.

## Me teste

> [!question]- Qual a diferença entre monólito e microsserviços?
> O monólito é uma única aplicação com um deploy; microsserviços são vários serviços independentes, cada um com seu deploy e normalmente seu banco, comunicando-se pela rede.

> [!question]- O que é um monólito modular?
> Uma aplicação com um único deploy, mas dividida em módulos com fronteiras e interfaces claras, sem acesso direto aos dados uns dos outros.

> [!question]- Quais os principais custos dos microsserviços?
> Falhas de rede, ausência de transações entre serviços, depuração distribuída, contratos entre serviços pra manter e muito mais infraestrutura.

> [!question]- Por que a camada de service, de [[MVC e Arquitetura em Camadas]], facilita extrair um módulo como serviço no futuro?
> Porque a regra já está separada do HTTP e acessada por funções bem definidas; a fronteira do futuro serviço já existe no código.

> [!question]+ Um time de 3 pessoas vai começar um produto novo. Qual a escolha mais sensata?
> - a) Microsserviços desde o primeiro dia
> - b) Um monólito modular, separando serviços só se houver motivo concreto
> - c) Um serviço por tabela do banco
> - d) Kubernetes com 20 serviços
>
> > [!check]- Resposta
> > **b)** Com um time pequeno e o domínio ainda em descoberta, os custos dos microsserviços não se pagam, e as fronteiras iniciais quase sempre mudam.

## Conexões

**Antes:** [[MVC e Arquitetura em Camadas]], [[Deploy]] · **Depois:** [[Filas e Background Jobs]] · **Relacionados:** [[Escalabilidade e Disponibilidade]], [[Event Driven e CQRS]], [[Circuit Breaker]], [[Kubernetes]]
