---
tipo: nota
importancia: media
tempo:
revisao:
pre-requisitos:
proximo:
relacionados:
projeto:
tags:
nivel: escrito
revisado:
---

# [Nome do tópico]

%%
COMO ESCREVER (este bloco some no modo leitura; o guia completo está em .sistema/conteudo/guia.md)
- importancia: alta (usa toda semana ou cai em entrevista) · media (aparece com frequência) · baixa (saiba que existe).
- tempo: estudar do zero, com a prática (ex.: 1h30) · revisao: rever quem já estudou (10 a 25 min).
- Leitura (sem Pratique e Me teste), como TETO: alta até 15 min, media até 10, baixa até 6 (~150 palavras por minuto). Mais curto é melhor se o tema couber.
- Sem emoji. Títulos ## sem número (o plugin numera). Frases curtas, segunda pessoa, exemplo em toda seção.
- Detalhe que não é essencial vai num "> [!info]- Aprofundamento: ...". Termo de outra nota: explique em uma frase e linke.
- Gancho: uma imagem concreta que carrega a ideia central, na primeira seção, e que volta no primeiro item do Resumo.
- Pratique de Programação começa com "**Onde fazer:**": repositório de estudos (praticas/), laboratório (~/lab), repositório próprio do projeto ou na ferramenta. Regra no README, seção "Onde fazer os desafios e projetos".
- Desafio só em tema alta, ou media de uso prático. Tema baixa ou teórico: só "### Exercícios" (4 a 8 itens) com "> [!success]- Gabarito", e "**Onde fazer:** no papel ou de cabeça; não sobra código."
- Me teste: se houver pré-requisito, uma pergunta puxa um conceito dele aplicado ao tema.
- Toda pergunta tem resposta. Pelo menos 1 de múltipla escolha, com a letra certa no começo da explicação.
- Confira com: node .sistema/conteudo/validar.ts "caminho/da/nota.md"
%%

> [!abstract] Por que isso importa
> [2 a 4 frases: uma situação real de trabalho em que isso aparece, e o que você ganha sabendo.]

**Ao final, você consegue:**
- [verbo de ação + resultado concreto]
- [verbo de ação + resultado concreto]
- [verbo de ação + resultado concreto]

## [Título que diz o que se aprende aqui]

[Explicação curta, em segunda pessoa.]

```[linguagem]
// exemplo mínimo, comentado
```

[O que o exemplo mostrou, em uma ou duas frases.]

> [!warning] Erro comum
> [O erro que você cometeria de verdade, por que acontece e como evitar.]

## [Próximo passo do raciocínio]

[Mesmo ritmo: explicação → exemplo comentado → erro comum, quando houver.]

> [!info]- Aprofundamento: [assunto]
> [Detalhe útil, mas que dá pra pular agora.]

## Resumo

- [Se esquecer tudo, lembre disto.]
- [ideia]
- [ideia]

## Pratique

**Onde fazer:** [no repositório de estudos, em `praticas/<pasta>/` · num laboratório descartável, em `~/lab/<pasta>` (se cria repositório Git, instala pacotes ou usa Docker) · no repositório próprio `<nome>` (se é parte de um projeto) · na ferramenta (navegador, app, papel)]

**Desafio ([20-40] min).** [Contexto realista e o que fazer, em texto.]

> [!todo] Pronto quando
> - [critério que dá pra verificar]
> - [critério que dá pra verificar]

> [!tip]- Dica
> [Um empurrão, sem entregar a resposta.]

> [!success]- Solução
> ```[linguagem]
> // solução comentada
> ```
> [Por que essa solução funciona e o erro mais comum.]

## Me teste

> [!question]- [Pergunta aberta: "qual a diferença entre X e Y?"]
> [Resposta]

> [!question]- [Pergunta aberta: "deu o erro Z. O que checar?"]
> [Resposta]

> [!question]+ [Pergunta de múltipla escolha sobre a pegadinha]
> - a) [erro comum]
> - b) [certa]
> - c) [outra confusão comum]
> - d) [outra confusão comum]
>
> > [!check]- Resposta
> > **b)** [Por que a b) está certa e por que a confusão mais comum está errada.]

## Conexões

**Antes:** [[pré-requisito]] · **Depois:** [[próximo]] · **Relacionados:** [[relacionado]]
