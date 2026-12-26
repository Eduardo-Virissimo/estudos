---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Acoplamento e Coesão]]"
  - "[[Deploy]]"
proximo: "[[Cache]]"
relacionados:
  - "[[Load Balancer e CDN]]"
  - "[[Replicação, Sharding e CAP]]"
  - "[[Cookies e Sessions]]"
  - "[[Object Storage]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Escalabilidade e Disponibilidade

> [!abstract] Por que isso importa
> "Como o seu sistema aguentaria dez vezes mais usuários?" e "o que acontece se um servidor cair?" são as perguntas centrais de qualquer entrevista de design de sistemas. As respostas começam sempre pelas mesmas ideias: escalar na vertical ou na horizontal, manter os servidores sem estado, remover pontos únicos de falha e entender o que significa prometer "99,9% no ar". Com isso, você também entende por que tantas decisões do Duos foram tomadas como foram.

**Ao final, você consegue:**
- distinguir escala vertical e horizontal, e explicar por que servidores sem estado escalam;
- identificar pontos únicos de falha e como a redundância os elimina;
- traduzir porcentagens de disponibilidade em tempo fora do ar.

## A padaria que bombou

O gancho: a padaria do bairro ficou famosa e a fila dobra o quarteirão. Duas saídas:
- **Vertical**: trocar o forno por um **forno maior**. Simples, nada muda no processo. Mas existe o maior forno do mundo, ele é caro, e se ele quebrar, não sai pão.
- **Horizontal**: colocar **mais fornos iguais**, lado a lado. Dá pra crescer quase sem limite e um forno quebrado não para a padaria. Mas agora é preciso organizar: quem leva a massa pra qual forno (o balanceador), e as receitas não podem ficar anotadas na porta de um forno só.

## Vertical × horizontal

| | Vertical (máquina maior) | Horizontal (mais máquinas) |
|---|---|---|
| como | mais CPU e memória | mais instâncias atrás de um [[Load Balancer e CDN\|load balancer]] |
| mudança no código | nenhuma | o servidor precisa ser sem estado |
| limite | o maior servidor que existe (e o preço) | praticamente nenhum |
| se cair | tudo cai | os outros continuam |

Na prática: comece **vertical** (é simples e barato até certo ponto), e projete pra poder ir **horizontal**. O banco de dados costuma ser o último a escalar e o mais difícil ([[Replicação, Sharding e CAP]]).

## Servidor sem estado

Pra ter várias instâncias da API, qualquer requisição precisa poder ir pra **qualquer** instância. Isso só funciona se a instância não guardar nada que só ela sabe:

| Estado guardado na instância | Onde deve ficar |
|---|---|
| sessão em memória | [[Redis]] ou banco ([[Cookies e Sessions]]) |
| arquivos enviados no disco local | [[Object Storage]] |
| cache em memória que precisa ser igual pra todos | Redis |
| job agendado com `setInterval` | fila com agendamento ([[Filas e Background Jobs]]) |

> [!warning] Erro comum
> Guardar sessões num `Map` em memória e subir uma segunda instância. Metade das requisições cai na instância que não conhece a sessão, e o usuário é deslogado "aleatoriamente". O mesmo com uploads no disco: o avatar existe numa instância e dá 404 na outra. Se a instância puder ser destruída e recriada a qualquer momento sem ninguém perceber, ela está sem estado.

## Disponibilidade e os noves

Disponibilidade é a porcentagem do tempo em que o sistema funciona. Os "noves" parecem parecidos e não são:

| Disponibilidade | Fora do ar por ano | Por mês |
|---|---|---|
| 99% | ~3,65 dias | ~7,3 horas |
| 99,9% | ~8,8 horas | ~44 minutos |
| 99,99% | ~53 minutos | ~4,4 minutos |

Cada nove a mais custa muito mais caro. Um compromisso formal de disponibilidade se chama **SLA**; a meta interna, **SLO**.

E disponibilidade de uma cadeia **se multiplica**: uma API com 99,9% que depende de um banco com 99,9% e de um Redis com 99,9% fica, no máximo, com uns 99,7%.

## Ponto único de falha

Um **ponto único de falha** (*SPOF*) é qualquer peça que, se cair, derruba tudo. A forma de removê-lo é a **redundância**: ter mais de um, com troca automática.

- uma instância da API → várias, atrás de um load balancer, com health check;
- um banco → primário com réplica e failover (os bancos gerenciados fazem isso);
- uma zona de data center → instâncias em zonas diferentes ([[Cloud Computing]]);
- uma pessoa que é a única que sabe fazer o deploy → documentação e automação.

E projete pra **falhar bem**: se o serviço de recomendações cair, a busca continua com uma lista padrão ([[Circuit Breaker]]); uma parte quebrada não precisa derrubar o resto.

## Resumo

- A padaria que bombou: forno maior (vertical, simples, com limite) ou mais fornos (horizontal, sem limite, exige organização).
- Horizontal exige servidor sem estado: sessão no Redis, arquivos no object storage, jobs na fila.
- Disponibilidade em noves: 99,9% são ~44 minutos fora por mês; cada nove custa muito mais; dependências se multiplicam.
- Ponto único de falha se elimina com redundância e troca automática.
- Falhar bem: uma parte quebrada não derruba o resto.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Vertical ou horizontal? (a) a API do Duos está no limite da CPU e roda numa máquina pequena; (b) o tráfego varia de 100 a 100 mil usuários ao longo do dia; (c) precisa continuar no ar mesmo se uma máquina cair.
2. Liste o que precisa mudar no Duos pra rodar com 3 instâncias da API ao mesmo tempo.
3. Uma API tem 99,95% de disponibilidade e depende de um provedor de pagamento com 99,9%. Qual a disponibilidade máxima do fluxo de pagamento?
4. Encontre três pontos únicos de falha numa arquitetura com uma VPS rodando a API, o Postgres e o Redis.
5. O que significa "o servidor deve ser descartável"?

> [!success]- Gabarito
> 1. (a) vertical primeiro, é o mais simples; (b) horizontal, com escala automática; (c) horizontal, com pelo menos duas instâncias.
> 2. Sessões no Redis (não em memória), avatares no object storage (não no disco), jobs agendados na fila (não `setInterval`), rate limit no Redis, e um load balancer com health check na frente.
> 3. Cerca de 0,9995 × 0,999 ≈ 99,85%.
> 4. A própria VPS (uma máquina só), o Postgres (sem réplica) e o Redis (sem réplica). Também o disco, a região do provedor e, muitas vezes, a pessoa que sabe mexer no servidor.
> 5. Que ele pode ser destruído e recriado a qualquer momento sem perda: nenhum dado importante mora só nele.

## Me teste

> [!question]- Qual a diferença entre escalar na vertical e na horizontal?
> Na vertical, a máquina ganha mais recursos; na horizontal, são adicionadas mais máquinas iguais, com a carga dividida entre elas.

> [!question]- Por que a escala horizontal exige servidores sem estado?
> Porque qualquer requisição pode cair em qualquer instância; se uma instância guardar sessão ou arquivos só pra ela, as outras não os encontram.

> [!question]- Quanto tempo fora do ar por mês significa 99,9% de disponibilidade?
> Cerca de 44 minutos por mês (umas 8,8 horas por ano).

> [!question]- Por que a sessão no Redis, como em [[Cookies e Sessions]], é o que permite várias instâncias da API?
> Porque todas as instâncias consultam o mesmo Redis; a sessão não depende da instância que a criou.

> [!question]+ Qual destas mudanças remove um ponto único de falha?
> - a) Trocar a VPS por uma com o dobro de memória
> - b) Rodar duas instâncias da API em zonas diferentes, atrás de um load balancer com health check
> - c) Aumentar o TTL do cache
> - d) Adicionar mais logs
>
> > [!check]- Resposta
> > **b)** Redundância com troca automática: se uma instância ou zona cair, a outra atende. A máquina maior (a) continua sendo uma só.

## Conexões

**Antes:** [[Acoplamento e Coesão]], [[Deploy]] · **Depois:** [[Cache]] · **Relacionados:** [[Load Balancer e CDN]], [[Replicação, Sharding e CAP]], [[Cookies e Sessions]], [[Object Storage]]
