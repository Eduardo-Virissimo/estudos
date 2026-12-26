---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Circuit Breaker]]"
  - "[[Modularização]]"
proximo: "[[Escalabilidade e Disponibilidade]]"
relacionados:
  - "[[SOLID]]"
  - "[[Dependency Injection]]"
  - "[[Code Smells e Refatoração]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Acoplamento e Coesão

> [!abstract] Por que isso importa
> Quase todo conselho de design de software (SOLID, camadas, Clean Architecture, microsserviços) se resume a duas palavras: **baixo acoplamento** e **alta coesão**. São as duas perguntas que você faz a qualquer módulo pra saber se ele vai ser fácil ou doloroso de mudar. Entender as duas deixa você avaliar código sem decorar regras, e explica por que "mudei uma coisa e quebrou outra lá longe" acontece.

**Ao final, você consegue:**
- explicar acoplamento e coesão com exemplos;
- reconhecer acoplamento forte (dependência de detalhes internos, de concretos, de dados globais);
- melhorar um módulo de baixa coesão separando responsabilidades.

## A gaveta da cozinha

O gancho:
- **Coesão** é a **gaveta de talheres**: só talheres, cada um no seu lugar. Você sabe o que tem ali e onde achar. Baixa coesão é a **gaveta da bagunça**: pilha, chave, elástico, garfo, manual da geladeira. Pra achar qualquer coisa, revira tudo.
- **Acoplamento** é o quanto uma gaveta depende da outra. Se pra abrir a gaveta de talheres você precisa antes tirar a de panelas, elas estão **acopladas**. Mexer numa obriga a mexer na outra.

O alvo: **gavetas organizadas (alta coesão) que abrem sozinhas (baixo acoplamento).**

## Coesão: tudo ali pertence junto?

Um módulo é coeso quando as partes dele servem a **um mesmo propósito** e mudam pelos **mesmos motivos**.

```ts
// Baixa coesão: utils.ts, a gaveta da bagunça
export function formatarData() {}
export function calcularAfinidade() {}
export function enviarEmail() {}
export function validarCpf() {}
```

Quatro assuntos sem relação, mudando por quatro motivos diferentes. A versão coesa separa: `datas.ts`, `matchmaking/afinidade.ts`, `notificacoes/email.ts`, `validacoes/documentos.ts`. O sinal clássico de baixa coesão: um nome genérico (`utils`, `helpers`, `manager`, `service` gigante) ou um "e" no meio da descrição ("este módulo cuida das curtidas **e** dos e-mails **e** do ranking"). É a ideia do princípio da responsabilidade única ([[SOLID]]).

## Acoplamento: quanto um sabe do outro?

Acoplamento é inevitável (módulos precisam conversar). O problema é o **acoplamento forte**: depender de **detalhes** que deveriam ser privados.

| Acoplamento forte | Mais fraco |
|---|---|
| ler e alterar campos internos de outro módulo | chamar uma função pública dele |
| o módulo A faz consultas nas tabelas do módulo B | A pede os dados a B por uma função |
| importar a classe concreta (`new PrismaClient()` em todo lugar) | receber a dependência por parâmetro ([[Dependency Injection]]) |
| variável global compartilhada | dados passados explicitamente |
| depender da ordem exata dos campos de uma resposta | depender só dos campos que usa |

```ts
// Forte: o ranking conhece a estrutura interna das curtidas e o banco delas
const qtd = await prisma.curtida.count({ where: { paraId: id, removida: false } });

// Mais fraco: o ranking pede a quem é dono do assunto
const qtd = await curtidas.contarRecebidas(id);
```

Se amanhã as curtidas ganharem "superlike" valendo 2, só o módulo de curtidas muda; com o acoplamento forte, você teria que caçar todo lugar que conta curtidas na mão.

> [!warning] Erro comum
> Achar que zero acoplamento é o objetivo e criar interfaces, eventos e camadas pra tudo. Um sistema sem acoplamento nenhum não faz nada; e cada camada extra tem um custo de leitura. O objetivo é que as dependências sejam **poucas, explícitas e por interfaces estáveis**, não inexistentes.

## As duas juntas

Coesão e acoplamento andam juntas: quando cada módulo é coeso (tudo de curtidas mora em curtidas), os outros **não precisam** mexer nos detalhes dele, e o acoplamento cai. O teste prático pra qualquer mudança:

> "Pra fazer esta mudança, quantos arquivos, em quantos módulos diferentes, eu preciso tocar?"

Muitos e espalhados: baixa coesão ou acoplamento forte. Poucos e no mesmo lugar: bom design.

## Resumo

- Coesão é a gaveta organizada: tudo no módulo serve a um propósito e muda pelo mesmo motivo.
- Acoplamento é o quanto uma gaveta depende da outra; o forte depende de detalhes internos.
- Sinais de baixa coesão: `utils`, nomes genéricos, descrição com "e... e... e...".
- Sinais de acoplamento forte: mexer nos dados ou tabelas de outro módulo, concretos importados em todo lugar, globais.
- Alvo: alta coesão, baixo acoplamento, dependências poucas e explícitas, não zero.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Um arquivo `jogadorService.ts` tem: criar jogador, enviar e-mail de boas-vindas, gerar o PDF de estatísticas, calcular afinidade e moderar denúncias. Que problema ele tem, e como dividir?
2. Por que o módulo de matches fazer `UPDATE jogadores SET ...` direto é acoplamento forte?
3. Classifique como acoplamento forte ou fraco: (a) receber um `Notificador` por parâmetro; (b) importar e usar uma variável global `usuarioAtual`; (c) chamar `perfis.buscarResumo(id)`; (d) ler `jogador._cacheInterno`.
4. Uma mudança no formato do nick exigiu mexer em 9 arquivos de 5 pastas. O que isso indica?
5. Por que "zero acoplamento" não é um objetivo?

> [!success]- Gabarito
> 1. Baixa coesão: muitos assuntos que mudam por motivos diferentes. Dividir em `jogadores` (cadastro), `notificacoes` (e-mail), `estatisticas` (PDF), `matchmaking` (afinidade) e `moderacao` (denúncias).
> 2. Porque o módulo de matches passa a depender da estrutura interna das tabelas de jogadores; qualquer mudança nelas pode quebrá-lo, e as regras de jogadores são puladas.
> 3. (a) fraco; (b) forte; (c) fraco; (d) forte.
> 4. Que a regra do nick está espalhada (baixa coesão) e que vários módulos dependem de um detalhe que deveria morar num lugar só (acoplamento forte). Um value object ou uma função de validação única resolveria.
> 5. Porque os módulos precisam conversar pra o sistema fazer algo; o objetivo é que dependam pouco e só de interfaces estáveis.

## Me teste

> [!question]- O que é coesão?
> O quanto as partes de um módulo servem a um mesmo propósito e mudam pelos mesmos motivos.

> [!question]- O que é acoplamento?
> O quanto um módulo depende de outro; o acoplamento forte é depender de detalhes internos, que mudam com frequência.

> [!question]- Qual o teste prático pra avaliar acoplamento e coesão numa mudança?
> Contar quantos arquivos e módulos diferentes precisam ser alterados; muitos e espalhados indicam problema.

> [!question]- Como a [[Modularização]] se relaciona com coesão e acoplamento?
> Dividir em módulos só ajuda se cada um for coeso e expuser uma interface pequena; senão, você só espalha o mesmo emaranhado em mais arquivos.

> [!question]+ Qual destes é o sinal mais forte de baixa coesão?
> - a) Um módulo `curtidas` com criar, remover e contar curtidas
> - b) Um arquivo `utils.ts` com formatar datas, enviar e-mail e calcular afinidade
> - c) Um módulo que recebe dependências por parâmetro
> - d) Uma função com nome descritivo
>
> > [!check]- Resposta
> > **b)** Assuntos sem relação no mesmo lugar, mudando por motivos diferentes. O módulo de curtidas (a) é um exemplo de alta coesão.

## Conexões

**Antes:** [[Circuit Breaker]], [[Modularização]] · **Depois:** [[Escalabilidade e Disponibilidade]] · **Relacionados:** [[SOLID]], [[Dependency Injection]], [[Code Smells e Refatoração]]
