---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Clean Architecture e Hexagonal]]"
  - "[[Requisitos e User Stories]]"
proximo: "[[Circuit Breaker]]"
relacionados:
  - "[[Monólito e Microsserviços]]"
  - "[[Classes no TypeScript]]"
  - "[[Nomes e Comentários]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# DDD

> [!abstract] Por que isso importa
> DDD (*Domain-Driven Design*) é uma forma de modelar software complexo usando a linguagem e as regras do negócio, e não a do banco de dados. Muitas das suas ideias são úteis em qualquer projeto: dar nomes iguais aos que o negócio usa, proteger as regras dentro dos objetos, dividir um sistema grande em contextos com fronteiras. O vocabulário completo (agregados, value objects, contextos delimitados) aparece em projetos grandes e em entrevistas de nível mais alto. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar a linguagem ubíqua e por que os nomes do código devem ser os do negócio;
- distinguir entidade, value object e agregado, com exemplos do Duos;
- explicar contextos delimitados e como eles ajudam a dividir um sistema.

## O idioma do cliente

O gancho: um tradutor ruim traduz palavra por palavra; um bom aprende **o idioma de quem fala**. Muitos sistemas são escritos na língua do banco ("tabela `tb_usr_rel`, campo `flg_st`"), e os devs vivem traduzindo pro que o negócio fala ("jogador bloqueado"). Cada tradução é uma chance de erro. DDD propõe que o código fale **o idioma do negócio**.

## Linguagem ubíqua

A **linguagem ubíqua** é o vocabulário combinado entre devs e especialistas do negócio, usado **igual** nas conversas, nas histórias, no código e no banco ([[Nomes e Comentários]]).

No Duos: um "match" só existe quando as **duas** curtidas são mútuas; um jogador "banido" é diferente de um "bloqueado" (banido é pela moderação, pra todos; bloqueado é por outro jogador, só pra ele). Se no código o banido se chama `status = 2` e a moderação fala "banido", alguém vai confundir com "bloqueado" um dia. Com a linguagem ubíqua: `jogador.estaBanido()`, `bloqueios.entre(a, b)`.

## Os blocos de construção

**Entidade**: algo com **identidade** que continua a mesma ao longo do tempo, mesmo que os dados mudem. Um jogador que troca de nick continua sendo o jogador 7.

**Value object**: algo definido **só pelo valor**, sem identidade, e imutável. Dois ranks "Ouro 2" são iguais; não faz sentido perguntar "qual Ouro 2?". Um bom value object carrega as próprias regras:

```ts
class Rank {
  private static ORDEM = ["Ferro", "Bronze", "Prata", "Ouro", "Platina", "Diamante"] as const;
  private constructor(readonly tier: (typeof Rank.ORDEM)[number], readonly divisao: 1 | 2 | 3) {}

  static de(texto: string): Rank { /* valida "Ouro 2" e cria; lança se inválido */ }
  diferenca(outro: Rank) { /* quantas divisões separam os dois */ }
  compativelCom(outro: Rank) { return Math.abs(this.diferenca(outro)) <= 3; }
}
```

Em vez de strings soltas validadas em vários lugares, um `Rank` inválido nem chega a existir.

**Agregado**: um grupo de objetos tratado como **uma unidade** pra mudanças, com uma **raiz** que é a única porta de entrada e que garante as regras do grupo ([[Classes no TypeScript]]).

```ts
class Match {                                   // raiz do agregado
  private mensagens: Mensagem[] = [];
  enviarMensagem(autorId: number, texto: string) {
    if (!this.participa(autorId)) throw new ErroDominio("Só participantes enviam mensagens");
    if (this.encerrado) throw new ErroDominio("Match encerrado");
    this.mensagens.push(new Mensagem(autorId, texto));
  }
}
```

Ninguém adiciona uma mensagem direto na lista: tudo passa pela raiz, que confere as regras. E uma transação muda **um** agregado de cada vez.

## Contextos delimitados

Num sistema grande, a mesma palavra significa coisas diferentes em partes diferentes. "Jogador" no **matchmaking** é rank, jogos e horários; na **moderação**, é histórico de denúncias e banimentos; no **pagamento**, é um cliente com plano e cartão. Um único modelo "Jogador" com tudo isso vira um monstro.

Um **contexto delimitado** (*bounded context*) é uma fronteira dentro da qual um modelo e a linguagem têm um significado só. Cada contexto tem o seu modelo de "jogador", e eles se comunicam por ids e eventos. Esses contextos são, muitas vezes, os melhores candidatos a módulos de um monólito modular, ou a serviços separados, se um dia for preciso ([[Monólito e Microsserviços]]).

> [!warning] Erro comum
> Achar que DDD é criar as pastas `entities/`, `value-objects/` e `aggregates/`. A parte mais valiosa do DDD não é técnica: é **conversar com quem entende do negócio** e modelar o que ele explica. Os padrões táticos sem a linguagem ubíqua são só cerimônia; a linguagem ubíqua, mesmo sem os padrões, já melhora qualquer projeto.

## Resumo

- DDD é aprender o idioma do cliente: o código fala a língua do negócio.
- Linguagem ubíqua: os mesmos termos nas conversas, histórias, código e banco.
- Entidade tem identidade; value object é definido pelo valor e é imutável, com as próprias regras.
- Agregado: um grupo mudado como unidade, sempre pela raiz, que garante as regras.
- Contextos delimitados: o mesmo termo, modelos diferentes por área; boas fronteiras pra módulos.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Entidade ou value object? (a) um jogador; (b) um horário de disponibilidade "noite"; (c) um match; (d) um endereço de e-mail; (e) uma região "br".
2. Reescreva com a linguagem do negócio: `if (u.st === 2) throw new Error("x")`, sabendo que o status 2 significa "banido".
3. Por que mensagens deveriam ser adicionadas por `match.enviarMensagem(...)` e não com `match.mensagens.push(...)`?
4. Como o "jogador" muda entre os contextos de matchmaking e moderação no Duos?
5. Qual a parte mais importante do DDD, segundo a nota?

> [!success]- Gabarito
> 1. (a) entidade; (b) value object; (c) entidade; (d) value object; (e) value object.
> 2. `if (jogador.estaBanido()) throw new ErroDominio("Jogador banido não pode fazer isso");`
> 3. Porque a raiz do agregado confere as regras (participa do match? está encerrado?); o `push` direto pularia as regras.
> 4. No matchmaking, importam jogos, rank, região e horários; na moderação, importam denúncias, avisos e banimentos. Cada contexto tem o seu modelo, ligados pelo id.
> 5. A linguagem ubíqua e a conversa com quem entende do negócio; os padrões táticos vêm depois.

## Me teste

> [!question]- O que é linguagem ubíqua?
> O vocabulário comum entre o negócio e os devs, usado da mesma forma nas conversas, na documentação e no código.

> [!question]- Qual a diferença entre entidade e value object?
> A entidade tem uma identidade que persiste mesmo quando os dados mudam; o value object é definido só pelos valores, sem identidade, e é imutável.

> [!question]- O que é um agregado e qual o papel da raiz?
> Um conjunto de objetos alterados como uma unidade; a raiz é a única porta de entrada pra mudanças e garante as regras do conjunto.

> [!question]- Como os contextos delimitados se ligam às fronteiras de módulos vistas em [[Monólito e Microsserviços]]?
> Cada contexto, com o seu modelo e a sua linguagem, é um candidato natural a módulo num monólito modular, ou a serviço separado, se for preciso.

> [!question]+ Qual destes é um bom value object?
> - a) `Jogador`, com id e nick
> - b) `Rank`, que valida "Ouro 2" e sabe se dois ranks são compatíveis
> - c) `Match`, com a lista de mensagens
> - d) `RepositorioDeJogadores`
>
> > [!check]- Resposta
> > **b)** É definido só pelo valor, imutável, e carrega regras próprias. Jogador (a) e Match (c) são entidades com identidade; o repositório (d) não é um objeto do domínio.

## Conexões

**Antes:** [[Clean Architecture e Hexagonal]], [[Requisitos e User Stories]] · **Depois:** [[Circuit Breaker]] · **Relacionados:** [[Monólito e Microsserviços]], [[Classes no TypeScript]], [[Nomes e Comentários]]
