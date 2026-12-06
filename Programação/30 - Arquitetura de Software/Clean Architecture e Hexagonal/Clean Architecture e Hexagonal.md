---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Event Driven e CQRS]]"
  - "[[Dependency Injection]]"
  - "[[MVC e Arquitetura em Camadas]]"
proximo: "[[DDD]]"
relacionados:
  - "[[SOLID]]"
  - "[[Repository]]"
  - "[[Mocks e Stubs]]"
tags:
  - programacao/arquitetura
nivel: escrito
revisado:
---

# Clean Architecture e Hexagonal

> [!abstract] Por que isso importa
> Na arquitetura em camadas, o service depende do repository, que depende do Prisma: a regra de negócio, no fim, depende do banco. Clean Architecture e Arquitetura Hexagonal invertem isso: a regra fica no centro, sem saber de framework, banco ou HTTP, e as tecnologias se plugam por fora. Você vai encontrar esses nomes em projetos maiores, em entrevistas e em muita discussão online. Pra júnior, entender a ideia central e reconhecer a estrutura basta. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar a regra da dependência: tudo aponta pro centro, a regra de negócio;
- explicar portas e adaptadores com um exemplo;
- avaliar quando essa estrutura compensa e quando é cerimônia demais.

## A tomada e os aparelhos

O gancho: a **tomada** da parede é uma **porta**: um formato padronizado. Qualquer **aparelho** (o adaptador) que siga o formato funciona: o abajur, o carregador, a TV. A instalação elétrica da casa (o centro) não sabe nem quer saber o que você vai ligar. Trocar o abajur não exige quebrar a parede.

A Arquitetura Hexagonal (ou *Ports and Adapters*) é isso:
- **Centro (domínio)**: as regras de negócio, em código puro.
- **Portas**: interfaces que o centro define: "preciso de algo que salve jogadores", "preciso de algo que envie notificações".
- **Adaptadores**: implementações concretas que encaixam nas portas: o repository com Prisma, o envio pelo Discord, o controller do Express.

```ts
// porta: definida PELO domínio, com as palavras do domínio
export interface RepositorioDeMatches {
  existeEntre(a: number, b: number): Promise<boolean>;
  criar(a: number, b: number): Promise<Match>;
}
export interface Notificador {
  avisarMatch(match: Match): Promise<void>;
}

// domínio: só conhece as portas
export function criarCasoDeUsoMatch(repo: RepositorioDeMatches, notificador: Notificador) {
  return async (a: number, b: number) => {
    if (a === b) throw new ErroValidacao("Um jogador não forma match consigo mesmo");
    if (await repo.existeEntre(a, b)) return;
    const match = await repo.criar(a, b);
    await notificador.avisarMatch(match);
  };
}

// adaptadores: por fora, plugados na montagem da aplicação
const repoPrisma: RepositorioDeMatches = { /* consultas com Prisma */ };
const notificadorDiscord: Notificador = { /* chamada à API do Discord */ };
const criarMatch = criarCasoDeUsoMatch(repoPrisma, notificadorDiscord);
```

## A regra da dependência

A Clean Architecture (de Robert Martin) desenha a mesma ideia em círculos: **entidades** no centro, **casos de uso** em volta, **adaptadores de interface** (controllers, repositories) depois, e **frameworks e drivers** (Express, Prisma, Postgres) por fora. A regra única:

> As dependências do código só apontam **pra dentro**. O centro não importa nada de fora.

O domínio não importa `express`, `@prisma/client` nem `node:fs`. Quem conhece o Prisma é o adaptador, que implementa a interface definida pelo domínio. É a inversão de dependência do [[SOLID]], aplicada à arquitetura inteira, com a montagem feita por [[Dependency Injection]].

O que você ganha:
- **Testes sem infraestrutura**: o caso de uso é testado com uma implementação falsa da porta, em memória, em milissegundos ([[Mocks e Stubs]]).
- **Troca de tecnologia sem mexer na regra**: de Prisma pra SQL puro, de Discord pra e-mail, de Express pra Fastify.
- **A regra fica visível**: o centro mostra o que o sistema faz, sem o ruído das bibliotecas.

> [!warning] Erro comum
> Aplicar a estrutura completa num CRUD simples: entidade, caso de uso, porta de entrada, porta de saída, DTO de entrada, DTO de saída, mapper e adaptador, pra salvar um nome num banco. São oito arquivos pra uma regra de uma linha, e cada mudança exige mexer em todos. A estrutura compensa onde há **regra de negócio de verdade** e expectativa de vida longa; num CRUD, camadas simples bastam.

## Na prática

Você não precisa escolher tudo ou nada. Um caminho intermediário, que funciona bem num projeto como o Duos:
- services (os casos de uso) que recebem as dependências por parâmetro, em vez de importá-las direto;
- interfaces pros pontos que mais mudam ou que são externos (notificações, pagamentos, armazenamento de arquivos);
- o Prisma pode continuar sendo usado direto nas partes simples.

## Resumo

- Portas e adaptadores são a tomada e os aparelhos: o centro define o formato, as tecnologias se plugam.
- Regra da dependência: tudo aponta pro centro; o domínio não importa framework, banco nem HTTP.
- O domínio define interfaces (portas); os adaptadores (Prisma, Express, Discord) as implementam.
- Ganha: testes sem infraestrutura, troca de tecnologia sem mexer na regra, regra visível.
- Custa cerimônia: vale onde há regra de verdade; num CRUD simples, é exagero.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. No exemplo, o que é porta, o que é adaptador e o que é domínio: `RepositorioDeMatches`, `repoPrisma`, `criarCasoDeUsoMatch`, `notificadorDiscord`, o controller do Express?
2. Por que a interface `RepositorioDeMatches` é definida pelo domínio, e não pelo módulo do Prisma?
3. Como testar `criarCasoDeUsoMatch` sem banco e sem Discord?
4. Você quer trocar as notificações do Discord pelo Telegram. O que muda no código?
5. Pra uma tela de "editar nome do perfil", você usaria a estrutura completa? Por quê?

> [!success]- Gabarito
> 1. Portas: `RepositorioDeMatches` (e `Notificador`). Adaptadores: `repoPrisma`, `notificadorDiscord` e o controller (adaptador de entrada). Domínio: `criarCasoDeUsoMatch`.
> 2. Porque é o domínio que sabe do que precisa, nas palavras dele; se fosse definida pelo Prisma, o domínio dependeria da tecnologia, invertendo a regra.
> 3. Passando implementações falsas em memória: um repositório com um array e um notificador que guarda as chamadas numa lista, e conferindo o resultado.
> 4. Só um adaptador novo (`notificadorTelegram`) que implementa `Notificador`, e a troca na montagem da aplicação. O domínio não muda.
> 5. Provavelmente não: é um CRUD sem regra relevante; um service simples com o Prisma resolve, e a estrutura completa só acrescentaria arquivos.

## Me teste

> [!question]- O que é a regra da dependência na Clean Architecture?
> As dependências do código só apontam pra dentro, em direção ao domínio; o centro não conhece frameworks, banco nem interfaces de entrada.

> [!question]- O que são portas e adaptadores?
> Portas são interfaces definidas pelo domínio pro que ele precisa; adaptadores são as implementações concretas, com tecnologias específicas, que se encaixam nelas.

> [!question]- Qual o principal ganho de testes dessa arquitetura?
> A regra de negócio pode ser testada com implementações falsas das portas, em memória, rápido e sem infraestrutura.

> [!question]- Que princípio do [[SOLID]] é a base da Clean Architecture?
> O da inversão de dependência: módulos de alto nível (a regra) não dependem de módulos de baixo nível (o banco); os dois dependem de abstrações.

> [!question]+ Num projeto com Clean Architecture, qual destes imports NÃO deveria aparecer num arquivo de caso de uso?
> - a) A interface `RepositorioDeMatches`
> - b) `import { PrismaClient } from "@prisma/client"`
> - c) A classe de erro `ErroValidacao` do domínio
> - d) O tipo `Match` do domínio
>
> > [!check]- Resposta
> > **b)** O caso de uso não pode depender da tecnologia de banco; ele usa a porta, e o adaptador é que conhece o Prisma.

## Conexões

**Antes:** [[Event Driven e CQRS]], [[Dependency Injection]], [[MVC e Arquitetura em Camadas]] · **Depois:** [[DDD]] · **Relacionados:** [[SOLID]], [[Repository]], [[Mocks e Stubs]]
