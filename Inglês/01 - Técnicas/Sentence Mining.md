---
tipo: metodo
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Input Compreensível]]"
  - "[[Leitura Extensiva]]"
proximo: "[[Shadowing]]"
relacionados:
  - "[[Rotina de Estudo de Inglês]]"
  - "[[Output com Correção]]"
tags:
  - ingles/tecnicas
nivel: escrito
revisado:
---

# Sentence Mining

> [!abstract] Por que isso importa
> Num code review, o colega escreve: *Can you figure out why the CI is failing?* Você procura *figure out*, entende, segue a vida, e na semana seguinte não lembra mais. Vocabulário que não volta some. O sentence mining é o jeito de guardar as palavras que aparecem no seu trabalho e no seu input, dentro da frase em que apareceram, e de revisar cada uma bem na hora em que você ia esquecer.

**Ao final, você consegue:**
- escolher, no meio do seu input, frases com exatamente uma coisa nova;
- montar um flashcard com a frase inteira e uma definição em inglês simples;
- manter um ritmo de cartões novos que cabe em dez minutos de revisão por dia.

## Só uma coisa nova por frase

Quase todo mundo já fez lista de palavras: *figure out*, descobrir; *achieve*, conseguir; *although*, embora. Na semana seguinte, metade foi embora. As que sobram, você não sabe usar numa frase. Palavra solta, sem ligação com nada, é o que o cérebro joga fora primeiro.

O **sentence mining** ("mineração de frases") troca a lista por outra coisa: você garimpa **frases** do conteúdo que já consome. Quando aparece uma em que você entende **tudo, menos uma coisa**, você salva num flashcard do **Anki**, um programa de revisão espaçada.

A frase boa é a *i+1*, a mesma ideia do [[Input Compreensível]]:

| Frase | Serve? |
|---|---|
| *I need to **figure out** why the build is failing.* (só *figure out* é novo) | sim |
| *The cat is on the table.* (você já entende tudo) | não: nada novo |
| *Notwithstanding the aforementioned caveats, ...* (várias palavras novas) | não: difícil demais |

É o resto da frase que explica a parte nova. Em *I need to figure out why the build is failing* (preciso **descobrir** por que o build está falhando), você entende que o build falha e que alguém precisa fazer algo sobre o porquê. O contexto quase entrega o significado. Com três coisas novas, não sobra contexto pra nenhuma.

## A frase inteira, nunca a palavra solta

Um cartão bom fica assim:

```
FRENTE:  I need to figure out why the build is failing.
         ("figure out" em negrito; o áudio da frase, se tiver)

VERSO:   figure out = to understand or solve something after thinking about it
         (definição em inglês simples; tradução só se não tiver jeito)
```

A frase traz junto uma situação (o build falhando), um jeito de usar (*figure out **why***) e até o ritmo da fala. Quando você ouvir *figure out* de novo, a frase inteira vem junto, e a palavra já chega com uso.

Mais três regras. Use **definição em inglês** sempre que der: os dicionários pra aprendizes, como o Cambridge, são feitos pra isso, e assim você pensa em inglês em vez de traduzir. Ponha **áudio** quando possível, do próprio vídeo ou do YouGlish (um site que mostra a palavra sendo dita em vídeos reais). E **uma novidade por cartão**: frase com duas palavras novas vira dois cartões.

> [!warning] Erro comum
> Baixar um baralho pronto de 5.000 palavras. Parece atalho, mas você revisa palavras que nunca viu em contexto nenhum, sem ligação com a sua vida, e larga em duas semanas. É a lista da escola no celular. Uma frase sua, do seu input, sempre vence.

## Poucos cartões, todo dia

A rotina tem três partes. **Minere** de três a cinco frases por dia: qualidade vale mais que quantidade. **Revise** os cartões do dia, todo dia, de preferência antes do input, como na [[Rotina de Estudo de Inglês]]. E **seja honesto**: esqueceu, aperte *Again*. Marcar "lembrei" num cartão esquecido só te faz esquecer de novo mais tarde.

Por que tão poucos novos por dia? Porque cada cartão novo volta várias vezes nas semanas seguintes. Trinta novos por dia viram, depois de um mês, **centenas** de revisões diárias. Aí a revisão leva uma hora e você desiste. Fique entre cinco e dez novos por dia, e ela continua cabendo em dez minutos.

A revisão funciona porque o Anki mostra cada cartão em intervalos que crescem: amanhã, daqui a alguns dias, uma semana, um mês. Acertou, o intervalo cresce; esqueceu, o cartão volta a aparecer logo. Assim você revisa cada coisa **perto do momento em que ia esquecer**, que é quando a revisão mais fixa.

> [!info]- Aprofundamento: a direção do cartão
> No começo, faça só cartões **inglês → significado**: você vê a frase em inglês e lembra o que ela quer dizer. Isso é **reconhecer**. O caminho contrário, do português pro inglês, é **produzir**, e é bem mais difícil. Ele vem melhor com fala e escrita, no [[Output com Correção]].

## Resumo

- Garimpe frases do seu próprio input, não listas de palavras.
- A frase certa tem uma coisa nova só (*i+1*); o resto dá o contexto.
- Salve a frase inteira, com definição em inglês e áudio se der.
- De 5 a 10 cartões novos por dia. Mais que isso, as revisões explodem.
- Revise todo dia, antes do input, e seja honesto com o *Again*.

## Como aplicar esta semana

**Desafio (20 min hoje, depois 15 min por dia durante 5 dias).** Crie os seus primeiros 15 cartões. Hoje, instale o [Anki](https://apps.ankiweb.net/) e crie um baralho "Inglês". Nos cinco dias seguintes, salve três frases *i+1* do seu input de cada dia: frase inteira na frente, com a novidade em negrito; definição em inglês no verso, tirada do [Cambridge Dictionary](https://dictionary.cambridge.org/). E revise os cartões do dia antes do input, todos os dias.

> [!todo] Pronto quando
> - você tem 15 cartões, cada um com uma frase real e uma única novidade marcada;
> - todos os versos têm definição em inglês;
> - você revisou cinco dias seguidos.

> [!tip]- Dica
> Não ache que precisa caçar frases. Durante o input ativo, a frase certa é a que te faz pensar "quase entendi". Se você entendeu tudo menos uma palavra, ela é a candidata.

> [!success]- Solução
> Três cartões de exemplo, tirados de um tutorial e de uma issue no GitHub:
> - Frente: *This approach doesn't **scale** well.* · Verso: *scale = to work well when it gets much bigger (more users, more data)*
> - Frente: *Feel free to **open a PR** with the fix.* · Verso: *open a PR = to create a pull request so others can review your change*
> - Frente: *The docs are a bit **outdated**.* · Verso: *outdated = old and no longer correct or useful*
>
> O erro mais comum é salvar uma frase com duas novidades ("vou fazer um cartão só pras duas"). Quando você erra o cartão, não sabe qual das duas esqueceu. Separe em dois.

## Me teste

> [!question]- O que é uma frase *i+1* no sentence mining?
> Uma frase em que você entende tudo, menos uma palavra ou estrutura nova. O resto da frase serve de contexto pra parte nova.

> [!question]- Por que salvar a frase inteira em vez da palavra solta?
> Porque a frase traz uma situação, o jeito de usar a palavra e o ritmo. Isso cria conexões na memória que a palavra solta não tem, e você lembra mais e usa melhor.

> [!question]- Por que não ficar acima de uns dez cartões novos por dia?
> Porque cada cartão novo volta várias vezes nas semanas seguintes. Muitos novos por dia viram centenas de revisões depois de um mês, e a revisão vira um peso que faz você desistir.

> [!question]- Você esqueceu um cartão, mas quase lembrou. Qual botão apertar?
> *Again*. O Anki só funciona com honestidade: marcar "lembrei" num cartão esquecido empurra a próxima revisão pra longe, e você esquece de vez.

> [!question]+ Qual destas é a melhor frase pra minerar?
> - a) Uma frase com quatro palavras novas, pra aproveitar
> - b) A palavra solta com a tradução do lado
> - c) Uma frase que você já entende 100%
> - d) Uma frase em que você entende tudo, menos **uma** palavra ou estrutura
>
> > [!check]- Resposta
> > **d)** É a frase *i+1*: uma novidade, com o resto servindo de contexto. A a) parece render mais, mas com tanta coisa nova não sobra contexto pra nenhuma, e o cartão vira decoreba.

## Consulta rápida

| Regra | Como |
|---|---|
| Qual frase salvar | só uma coisa nova (*i+1*) |
| Frente | a frase inteira, a novidade em negrito, áudio se der |
| Verso | definição em inglês simples |
| Novos por dia | 5 a 10 |
| Revisar | todo dia, antes do input |

- [Manual do Anki](https://docs.ankiweb.net/): a documentação oficial, útil pra configurar o limite de cartões novos por dia e entender os botões de resposta.
- [Cambridge Dictionary](https://dictionary.cambridge.org/): definições em inglês simples e áudio, perfeitas pro verso do cartão.

## Conexões

**Antes:** [[Input Compreensível]] · [[Leitura Extensiva]] · **Depois:** [[Shadowing]] · **Relacionados:** [[Rotina de Estudo de Inglês]] · [[Output com Correção]]
