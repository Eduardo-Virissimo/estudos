---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Estimativas]]"
  - "[[Code Smells e Refatoração]]"
proximo: "[[Documentação]]"
relacionados:
  - "[[Clean Code]]"
  - "[[Auditoria de Dependências]]"
  - "[[DRY, KISS e YAGNI]]"
tags:
  - programacao/engenharia
nivel: escrito
revisado:
---

# Débito Técnico

> [!abstract] Por que isso importa
> Todo código em produção tem atalhos: o teste que ficou pra depois, a função de 300 linhas, a dependência três versões atrasada. Isso tem nome, débito técnico, e não é pecado: às vezes é a decisão certa. O problema é o débito que ninguém registra e que cresce até cada mudança simples levar uma semana. Saber reconhecer, registrar e argumentar pra pagar o débito é o que separa quem só codifica de quem cuida do produto.

**Ao final, você consegue:**
- explicar débito técnico e por que nem todo débito é ruim;
- classificar débitos (deliberado ou acidental, prudente ou imprudente);
- registrar e priorizar débitos, e pagá-los aos poucos junto com o trabalho normal.

## O cartão de crédito

O gancho: débito técnico funciona como **cartão de crédito**. Você compra hoje e paga depois, e isso pode ser ótimo: lançar antes do concorrente, testar uma ideia, cumprir uma data importante. Mas a fatura vem com **juros**: cada mudança naquele código mal feito leva mais tempo. Se você só paga o mínimo, os juros crescem até consumir todo o salário: o time passa mais tempo lutando com o código que construindo coisas novas.

Os juros aparecem como:
- funcionalidades simples que demoram muito;
- bugs que voltam sempre no mesmo lugar;
- medo de mexer em certas partes ("não encosta nesse arquivo");
- gente nova que leva semanas pra conseguir contribuir.

## Os quatro tipos

Uma classificação útil (o "quadrante do débito técnico", de Martin Fowler):

| | **Prudente** | **Imprudente** |
|---|---|---|
| **Deliberado** | "Vamos lançar sem cache agora e adicionar quando passar de mil usuários." | "Não temos tempo pra testes." |
| **Acidental** | "Agora que construímos, entendemos que o modelo de dados devia ser outro." | "O que é separação em camadas?" |

O deliberado e prudente é uma **decisão de negócio** legítima, se for registrado. O acidental e prudente é inevitável: você só entende o problema construindo. O imprudente é o que dá má fama ao débito.

## Registrar, senão vira esquecimento

Débito que não está escrito em lugar nenhum não é débito: é surpresa futura. Registre no momento em que contrair:

```ts
// DÉBITO: busca filtra no código em vez de no banco; ok até ~1.000 jogadores.
// Issue #87. Mover o filtro pra consulta com índice em (jogo_id, regiao).
const compativeis = todos.filter((j) => j.jogos.includes(jogo) && j.regiao === regiao);
```

E como issue, com um rótulo (`debito-tecnico`), dizendo **o custo** ("cada nova opção de filtro exige mexer em 3 lugares") e **o gatilho** pra pagar ("quando passar de 1.000 jogadores", "antes de adicionar o filtro de rank").

## Pagar aos poucos

Parar o produto por um mês "pra refatorar tudo" raramente é aprovado, e raramente dá certo. O que funciona:

- **Regra do escoteiro**: deixe o código um pouco melhor do que encontrou. Mexeu na função? Melhore o nome, extraia um trecho, adicione o teste que faltava ([[Code Smells e Refatoração]]).
- **Pague onde dói**: priorize o débito no código que muda com frequência. Um código feio que ninguém toca há dois anos não cobra juros.
- **Embuta na estimativa**: "o filtro de rank leva 3 dias, mais 1 pra mover a busca pro banco, senão vai ficar lento". Débito pago junto com a funcionalidade que depende dele ([[Estimativas]]).
- **Reserve uma fatia**: muitos times reservam uns 10% a 20% de cada sprint pra débito.

> [!warning] Erro comum
> Chamar qualquer código de que você não gosta de "débito técnico" e propor reescrever tudo. Código antigo que funciona, é testado e quase não muda não é débito: é só código escrito de outro jeito. Débito técnico é o que **cobra juros** agora, em tempo e bugs. Argumente com o custo, não com o gosto.

Argumentando com quem decide (que normalmente não é técnico), fale de **tempo e risco**, não de "código feio": "cada nova opção de filtro leva 3 dias por causa disso; com 2 dias de ajuste, passa a levar meio dia".

## Resumo

- Débito técnico é o cartão de crédito: compra agora, paga depois, com juros em tempo e bugs.
- Deliberado/acidental e prudente/imprudente; o deliberado e prudente é decisão legítima.
- Registre na hora: comentário com a issue, o custo e o gatilho pra pagar.
- Pague aos poucos: regra do escoteiro, onde o código muda muito, embutido nas estimativas.
- Débito é o que cobra juros agora; argumente com tempo e risco, não com gosto.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código. Se quiser, aplique no `duos`: encontre dois débitos reais e abra as issues.

### Exercícios

1. Classifique no quadrante: (a) "vamos guardar avatares no disco da API por enquanto; quando tiver mais de uma instância, mudamos pro S3"; (b) "sem testes, não dá tempo"; (c) "depois de 6 meses, percebemos que matches deviam ter mais de 2 jogadores".
2. Escreva o comentário e o título de uma issue pra um débito: a validação de senha está duplicada no cadastro e na redefinição.
3. Entre um módulo confuso que ninguém toca há um ano e um módulo confuso alterado toda semana, qual priorizar, e por quê?
4. Como explicar a um gerente não técnico por que gastar 2 dias pagando um débito?
5. Por que "parar tudo um mês pra refatorar" costuma dar errado?

> [!success]- Gabarito
> 1. (a) deliberado e prudente; (b) deliberado e imprudente; (c) acidental e prudente.
> 2. Comentário: `// DÉBITO: regra de senha duplicada em cadastro.ts e redefinir.ts (issue #92).` Issue: "Unificar a validação de senha: hoje mudar a regra exige mexer em 2 lugares, e eles já divergiram uma vez."
> 3. O alterado toda semana: é ele que cobra juros, em cada mudança. O parado não custa nada enquanto ninguém precisar mexer nele.
> 4. Em tempo e risco: "cada mudança nessa área leva 3 dias e causou 2 bugs no último mês; com 2 dias de ajuste, as próximas levam meio dia e o risco de bug cai".
> 5. Porque é difícil de aprovar (nada novo pro usuário durante um mês), o código de produção continua mudando enquanto isso, e uma refatoração gigante sem entregas intermediárias acumula riscos e costuma estourar o prazo.

## Me teste

> [!question]- O que é débito técnico?
> Os atalhos e problemas acumulados no código que tornam as mudanças futuras mais lentas e arriscadas; como uma dívida, cobram juros até serem pagos.

> [!question]- Débito técnico é sempre ruim?
> Não. O deliberado e prudente, registrado, pode ser a decisão certa pra lançar mais rápido ou testar uma ideia; o problema é o débito esquecido ou imprudente.

> [!question]- Como pagar débito técnico sem parar o produto?
> Aos poucos: melhorando o código que você toca (regra do escoteiro), priorizando o que muda com frequência e embutindo a melhoria nas estimativas das funcionalidades.

> [!question]- Que princípio de [[DRY, KISS e YAGNI]] ajuda a não criar débito por excesso, e não por falta?
> O YAGNI: não construir agora o que talvez nunca seja necessário. Complexidade construída "pro futuro" também é débito, porque precisa ser mantida.

> [!question]+ Qual destes é o melhor argumento pra priorizar o pagamento de um débito?
> - a) "O código está feio"
> - b) "Cada nova opção de filtro leva 3 dias por causa disso; com 2 dias de ajuste, passa a levar meio dia"
> - c) "A biblioteca nova é mais moderna"
> - d) "Eu não fui quem escreveu esse código"
>
> > [!check]- Resposta
> > **b)** Mostra o custo em tempo e o ganho concreto. Gosto (a), moda (c) e autoria (d) não justificam gastar tempo do time.

## Conexões

**Antes:** [[Estimativas]], [[Code Smells e Refatoração]] · **Depois:** [[Documentação]] · **Relacionados:** [[Clean Code]], [[Auditoria de Dependências]], [[DRY, KISS e YAGNI]]
