---
tipo: metodo
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Input Compreensível]]"
  - "[[Shadowing]]"
proximo: "[[Sons do Inglês e IPA]]"
relacionados:
  - "[[Inglês em Commits, Issues e PRs]]"
  - "[[Sentence Mining]]"
  - "[[Conversação]]"
  - "[[Inglês em Reuniões e Daily]]"
tags:
  - ingles/tecnicas
nivel: escrito
revisado:
---

# Output com Correção

> [!abstract] Por que isso importa
> Na daily, alguém pergunta *What did you do yesterday?* e você entende perfeitamente, mas a resposta não sai. Você reconhece todas as palavras quando ouve; o que falta é treino de **produzir**. Esta nota mostra como praticar fala e escrita todo dia, sozinho, e como usar correção pra atacar os erros que se repetem em vez de repetir os mesmos erros pra sempre.

**Ao final, você consegue:**
- fazer cinco minutos de output por dia sem depender de ninguém;
- pedir correção a uma IA de um jeito que mostra o erro, a forma certa e o porquê;
- manter um caderno de erros e escolher os três que vão sumir na próxima semana.

## Falar mostra o que falta

Ouvindo e lendo, você **reconhece**: as palavras chegam prontas, e você só precisa entender. Falando, você precisa **produzir**: escolher cada palavra, montar a ordem, conjugar. É aí que aparecem as lacunas. A palavra que você entende, mas não lembra. A frase que sabe que existe, mas não sabe montar.

Essas lacunas são valiosas. Depois de travar tentando dizer "eu estava pensando em...", você passa a **notar** essa estrutura quando ela aparece num vídeo:

- *I was thinking about switching to TypeScript.* (Eu estava pensando em migrar pra TypeScript.)

E ela gruda, porque agora tem um lugar pra ela na sua cabeça. **O output dá direção pro input**: você passa a ouvir procurando as respostas que te faltaram.

Dá pra fazer output todo dia, sozinho, em cinco minutos. Um **diário de três frases** sobre o seu dia. Um **áudio de um minuto** explicando algo que você estudou. Ou **narrar o que está fazendo**: *Now I'm opening VS Code... I'm running the tests...* Parece estranho, e treina muito.

> [!warning] Erro comum
> Esperar o nível ficar bom pra começar a falar. O nível sobe **porque** você fala, não o contrário. E o medo de errar na frente dos outros pesa menos do que parece: há muito mais gente que fala inglês como segunda língua do que nativos, e quem trabalha em time internacional está acostumado a ouvir erro.

## Pedindo correção do jeito certo

Output sozinho repete os mesmos erros todo dia, até virarem hábito. Ele melhora com **correção**. Uma IA corrige texto muito bem, mas o pedido faz toda a diferença. Se você pedir só "corrija meu texto", ela reescreve tudo mais bonito, e você não sabe o que estava errado nem por quê.

Peça assim:

```
Corrija meu texto em inglês. Regras:
1. Mantenha o que estiver certo, mesmo que não seja o jeito mais elegante.
2. Liste cada erro: original → corrigido → explicação de 1 linha em português.
3. No fim, diga qual tipo de erro eu mais repeti.

Texto: ...
```

A regra 1 é a mais importante: sem ela, a IA troca frases corretas por outras "melhores", e você não distingue erro de estilo. A regra 2 é a que ensina. A regra 3 alimenta o caderno de erros. Veja uma resposta típica:

- *Yesterday I fix a bug* → *Yesterday I **fixed** a bug* (passado leva -ed).
- *She don't use Git* → *She **doesn't** use Git* (terceira pessoa usa *doesn't*).
- Erro mais repetido: verbo sem a marca do tempo ou da pessoa.

Pra frases curtas do dia a dia, o LanguageTool, um corretor gramatical que roda no navegador, também resolve.

## O caderno de erros

Anote cada erro corrigido num arquivo seu: original, corrigido, motivo. Toda semana, olhe a lista e escolha **os três que mais se repetem**. Na semana seguinte, preste atenção **só neles**.

Por que só três, se você tem vinte anotados? Porque ninguém presta atenção em vinte coisas no meio de uma conversa. Com três, você nota cada vez que quase erra ("opa, de novo o *doesn't*"), e em algumas semanas eles somem. Aí escolhe os próximos três.

> [!warning] Erro comum
> Pedir pra ser corrigido a cada frase na conversa falada. Ser interrompido o tempo todo trava a fala, e você para de tentar. Na conversa, peça correção só do que **atrapalha o entendimento**; a correção detalhada fica pra escrita, onde dá tempo de pensar.

## Uma vez por semana, com gente

O output sozinho é ótimo, mas conversar com alguém tem algo que nenhum diário substitui: o tempo real, a resposta inesperada, o *sorry, can you repeat that?*

| Opção | Bom pra |
|---|---|
| Professor (italki, Preply) | correção direta, principalmente no começo |
| Tandem (HelloTalk, Tandem) | grátis: você ensina português e aprende inglês |
| Comunidades (Discord, open source) | inglês real sobre algo que você gosta |

Pra quem programa, existe um output com correção que ainda conta pro portfólio: **contribuir em open source**. Você escreve issues e PRs em inglês, e as pessoas respondem e discutem. A nota [[Inglês em Commits, Issues e PRs]] é sobre isso.

## Resumo

- Falar e escrever mostram o que você não sabe, e isso direciona a sua atenção no input.
- Output sem correção repete erros; com correção, eles somem.
- Peça à IA: mantenha o que está certo, liste cada erro com o motivo, aponte o mais repetido.
- Caderno de erros: toda semana, os três mais frequentes, e foco só neles.
- Comece a falar agora, errando. O nível sobe porque você fala.

## Como aplicar esta semana

**Desafio (10 min por dia durante 5 dias, mais 15 min no fim).** Monte o seu caderno de erros. Durante cinco dias, escreva três frases sobre o seu dia, em inglês, sem tradutor. Passe cada texto pelo prompt de correção da nota e anote os erros (original, corrigido, motivo). No fim da semana, leia a lista inteira e circule os três **tipos** de erro que mais apareceram.

> [!todo] Pronto quando
> - você tem cinco dias de diário, cada um corrigido com o prompt;
> - todos os erros estão anotados com original, corrigido e motivo;
> - você sabe dizer quais são os seus três tipos de erro mais comuns.

> [!tip]- Dica
> Agrupe os erros pelo **tipo**, não pela frase: *I fix*, *she go* e *it work* parecem três erros, mas são um só (verbo sem marca de tempo ou de pessoa). É o tipo que vai pra lista dos três.

> [!success]- Solução
> Um exemplo de caderno no fim da semana:
> - *I fix a bug yesterday* → *I fixed a bug yesterday* (passado leva -ed)
> - *He work in a startup* → *He works at a startup* (terceira pessoa leva -s; empresa usa *at*)
> - *I have 25 years* → *I'm 25 years old* (idade usa *to be*)
> - *Is a good tool* → *It's a good tool* (inglês não omite o sujeito)
> - *She don't like meetings* → *She doesn't like meetings* (terceira pessoa usa *doesn't*)
>
> Os três tipos da semana: verbo sem marca de tempo ou pessoa, sujeito omitido, preposição (*in*/*at*). O erro mais comum é escolher os três mais "vergonhosos" em vez dos três mais **frequentes**: o que muda o seu inglês é o que aparece todo dia.

**Depois da semana:** um texto que vai existir de verdade. Escreva em inglês, do zero e sem traduzir do português, o README de um projeto seu: o que ele é, como instalar e como usar, em seções curtas e frases simples. Passe cada seção pelo prompt e leve os erros pro caderno. Está pronto quando alguém que só fala inglês conseguir instalar e usar o projeto lendo só o README.

## Me teste

> [!question]- Por que o output ajuda a aprender, além de "usar" a língua?
> Porque, ao falar e escrever, você descobre o que não sabe. Isso faz você notar essas estruturas no input depois, e elas fixam.

> [!question]- O que é o caderno de erros e como usar?
> Uma lista dos erros corrigidos, com original, forma certa e motivo. Toda semana você escolhe os três tipos mais frequentes e presta atenção só neles.

> [!question]- Por que focar só em três erros por semana?
> Porque ninguém presta atenção em muitos erros ao mesmo tempo. Com três, dá pra notar cada vez que quase erra, e eles somem em algumas semanas.

> [!question]- Na conversa falada, o que pedir pra pessoa corrigir?
> Só o que atrapalha o entendimento. Interrupção a cada frase trava a fala; a correção detalhada fica pra escrita.

> [!question]+ Qual o pedido mais útil pra uma IA corrigir o seu texto?
> - a) "Corrija meu texto"
> - b) "Reescreva em inglês avançado"
> - c) "Mantenha o que está certo, liste cada erro com a correção e o motivo, e diga o que eu mais repeti"
> - d) "Traduza pro português pra eu conferir"
>
> > [!check]- Resposta
> > **c)** A lista com o motivo é o que ensina, e o erro mais repetido vai pro caderno. A a) é o pedido mais comum: a IA devolve um texto melhor, mas você não vê o que errou nem por quê.

## Consulta rápida

| Frequência | Faça |
|---|---|
| Todo dia | 3 frases de diário ou um áudio de 1 min |
| Uma vez por semana | conversa (aula, tandem, comunidade) |
| Uma vez por semana | revisar o caderno de erros e escolher 3 |

## Conexões

**Antes:** [[Input Compreensível]] · [[Shadowing]] · **Depois:** [[Sons do Inglês e IPA]] · **Relacionados:** [[Inglês em Commits, Issues e PRs]], [[Sentence Mining]], [[Conversação]], [[Inglês em Reuniões e Daily]]
