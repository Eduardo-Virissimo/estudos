---
tipo: nota
importancia: alta
tempo: 50 min
revisao: 15 min
pre-requisitos:
  - "[[Vocabulário Técnico]]"
proximo: "[[Inglês em Commits, Issues e PRs]]"
relacionados:
  - "[[Siglas Técnicas]]"
  - "[[Leitura Extensiva]]"
  - "[[Sentence Mining]]"
tags:
  - ingles/programacao
nivel: escrito
revisado:
---

# Ler Documentação

> [!abstract] Por que isso importa
> No primeiro mês de trabalho, alguém te passa uma tarefa com uma biblioteca que você nunca usou, e a única fonte confiável é a documentação oficial, em inglês. Quem resolve pela doc não depende de tutorial desatualizado nem de perguntar tudo pro time. E documentação é o inglês **mais fácil** que existe: frases curtas, vocabulário repetitivo e um assunto que você já entende. O difícil não é o inglês, é saber onde olhar.

**Ao final, você consegue:**
- ir direto à seção certa de uma documentação (Getting Started, Guides, API Reference, Changelog) conforme a sua dúvida;
- ler a entrada de uma função na API Reference: assinatura, parâmetros, valor padrão e retorno;
- reconhecer as palavras que mudam o sentido do texto: *deprecated*, *default*, *e.g.* e *i.e.*

## O mapa de toda documentação

Quase toda documentação tem as mesmas seções, em qualquer ferramenta. Cada uma responde a uma pergunta diferente:

| Seção | Responde | Quando ir |
|---|---|---|
| **Getting Started / Quickstart** | como instalo e rodo o primeiro exemplo? | primeiro contato |
| **Tutorial** | como construo algo do zero, passo a passo? | aprendendo a ferramenta |
| **Guides / How-to** | como faço esta tarefa? ("How to deploy") | você sabe o que quer fazer |
| **Concepts / Explanation** | como isso funciona por dentro? | você quer o porquê |
| **API Reference** | o que esta função recebe e devolve? | você já sabe o nome da coisa |
| **Changelog / Release notes** | o que mudou em cada versão? | algo quebrou depois de atualizar |
| **FAQ / Troubleshooting** | por que deu este erro? | deu erro |

Na prática: sabe o que quer fazer ("como faço login com essa biblioteca?"), vá em **Guides**. Já sabe o nome da função e quer conferir um parâmetro, **API Reference**. Atualizou uma dependência e algo parou, abra o **Changelog** e procure *breaking changes* (mudanças que quebram compatibilidade).

> [!warning] Erro comum
> Ler de cima a baixo, como um livro. Nem quem escreveu a doc faz isso. Use a busca da própria documentação (ou `Ctrl + F` na página) e vá direto ao que precisa. E **confira a versão**: muitas docs têm um seletor de versão no topo, e um exemplo da versão mais nova pode não funcionar na que está instalada no projeto.

## Lendo uma API Reference

A API Reference descreve cada função num formato quase sempre igual. Veja a entrada real do `readFile` na documentação do Node.js (resumida):

```text
fsPromises.readFile(path[, options])

  path     <string> | <Buffer> | <URL> | <FileHandle>  filename or FileHandle
  options  <Object> | <string>
    encoding  <string> | <null>  Default: null
    flag      <string>           Default: 'r'
  Returns: <Promise>  Fulfills with the contents of the file.

If no encoding is specified, the data is returned as a <Buffer> object.
Otherwise, the data will be a string.
```

Lendo por partes:

- A **primeira linha** é a assinatura: o nome e o que a função recebe. Os colchetes em `[, options]` querem dizer **opcional** (em outras docs aparece um `?` ou a palavra *Optional*).
- Cada **parâmetro** vem com os tipos aceitos (`<string> | <URL>`: um ou outro) e, quando existe, o ***Default***: o valor usado se você não passar nada.
- ***Returns*** diz o que volta. *Fulfills with* é o vocabulário de [[Promises]]: "resolve com o conteúdo do arquivo".

E o parágrafo de baixo responde uma dúvida real. Por que `readFile("tarefas.json")` devolve um monte de bytes em vez de texto? Porque o `encoding` tem *Default: null*, e sem encoding vem um `Buffer`. Passando `"utf-8"`, vem string. A resposta estava numa frase de dez palavras.

> [!tip] Leia o exemplo primeiro
> Quase toda entrada termina com um **Example**. Muitas vezes ele responde a sua dúvida inteira em cinco linhas de código; a descrição serve depois, pra conferir os detalhes.

## As palavras que mudam o sentido

| Palavra | Quer dizer |
|---|---|
| *deprecated* | obsoleto: ainda funciona, mas vai ser removido |
| *optional* / *required* | opcional / obrigatório |
| *default* | o valor padrão, se você não passar nada |
| *returns* / *throws* | devolve / lança (um erro) |
| *note* / *warning* / *caveat* | observação / cuidado / ressalva |
| *e.g.* | por exemplo (pode haver outros) |
| *i.e.* | ou seja (é exatamente isso) |
| *under the hood* | por baixo dos panos, internamente |

***Deprecated*** não quer dizer quebrado. A função ainda funciona, mas os autores avisam que ela vai sair numa versão futura, e quase sempre dizem o que usar no lugar. No Node, por exemplo, `new Buffer()` é *deprecated* e a doc indica `Buffer.from()`. Em código novo, use sempre a alternativa.

***e.g.*** e ***i.e.*** confundem até nativo. *Databases, e.g. PostgreSQL* diz que o PostgreSQL é **um** exemplo, e existem outros. *The default branch, i.e. `main`* diz que é exatamente a `main`, e mais nenhuma.

> [!warning] Erro comum
> Jogar a página inteira num tradutor. Você perde o treino de leitura, que é o que deixa a doc mais fácil com o tempo, e o tradutor erra os termos técnicos: *thread* vira "linha", *build* vira "construção". Traduza só a frase que travou, e tente o contexto antes. Cada página lida em inglês é [[Input Compreensível]] num assunto que você domina.

## Resumo

- Não leia de cima a baixo: escolha a seção pela pergunta (Guides pra tarefa, API Reference pra função, Changelog pra "quebrou depois de atualizar").
- Na API Reference: assinatura, parâmetros com *Default*, *Returns*. Leia o exemplo primeiro.
- Colchetes ou `?` na assinatura = parâmetro opcional.
- *Deprecated* = ainda funciona, mas vai sair; use a alternativa indicada.
- *e.g.* = por exemplo; *i.e.* = ou seja. E confira a versão da doc.

## Pratique

**Desafio (35 min).** Resolva três dúvidas reais só com documentação oficial em inglês, sem tradutor e sem tutorial:

1. Node.js (nodejs.org/docs): como listar os arquivos de uma pasta usando a API de Promises do `fs`?
2. Git (git-scm.com/docs): como desfazer o último commit mantendo as mudanças nos arquivos?
3. MDN: o que `Array.prototype.find()` devolve quando nenhum item combina?

Pra cada uma, anote: em que seção achou, quanto tempo levou e as palavras novas (essas vão pro [[Sentence Mining]]).

> [!todo] Pronto quando
> - as três respostas estão anotadas, cada uma com o link da página onde você achou;
> - cada dúvida levou menos de cinco minutos;
> - você tem uma lista com as palavras novas que apareceram.

> [!tip]- Dica
> As três estão na API Reference, não em tutoriais: busque pelo nome da coisa (`readdir`, `git reset`, `find`). Na página do Git, os exemplos ficam no fim, na seção *EXAMPLES*.

> [!success]- Solução
> 1. `fsPromises.readdir(path[, options])` em *File system*: *Returns: <Promise> Fulfills with an array of the names of the files in the directory*. Em código: `const nomes = await readdir("./src");` (com `import { readdir } from "node:fs/promises"`).
> 2. Na página `git-reset`: `git reset --soft HEAD~1` desfaz o commit e deixa as mudanças preparadas (*staged*). Se o commit já foi pro remoto e outras pessoas usam a branch, prefira `git revert HEAD`, que cria um commit desfazendo o anterior sem reescrever o histórico.
> 3. Na MDN, seção *Return value*: *The first element in the array that satisfies the provided testing function. Otherwise, undefined is returned.* Ou seja, `undefined`.
>
> O erro mais comum é parar no primeiro resultado de busca do Google, que costuma ser um blog de outra versão. Comece sempre pelo site oficial.

Pra ir além: construa algo pequeno e novo pra você só com a doc oficial, como um plugin "Hello world" pro Obsidian a partir de docs.obsidian.md, e no fim saiba dizer em que página estava cada coisa que usou.

## Me teste

> [!question]- Você já sabe o nome da função e quer conferir os parâmetros. Qual seção abrir?
> A **API Reference**. Ela tem uma entrada por função, com assinatura, parâmetros, valor padrão e retorno.

> [!question]- Algo quebrou depois de atualizar uma biblioteca. Onde olhar primeiro?
> No **Changelog** (ou *Release notes*), procurando *breaking changes* na versão para a qual você atualizou.

> [!question]- O que querem dizer os colchetes em `readFile(path[, options])`?
> Que `options` é opcional: dá pra chamar só `readFile(path)`. Outras docs marcam isso com `?` ou com a palavra *Optional*.

> [!question]- Por que `readFile("tarefas.json")` sem encoding devolve um `Buffer`, e não texto?
> Porque a doc diz que o `encoding` tem *Default: null*, e sem encoding o retorno é um `Buffer`. Passando `"utf-8"`, vem string.

> [!question]+ Uma função aparece como *deprecated*. O que isso significa?
> - a) Está com bug e não funciona
> - b) Foi removida da biblioteca
> - c) Ainda funciona, mas vai ser removida: use a alternativa indicada
> - d) É experimental e pode mudar
>
> > [!check]- Resposta
> > **c)** *Deprecated* é desencorajada, com remoção prevista numa versão futura, e a doc quase sempre diz o que usar no lugar. A a) é a confusão mais comum: ela ainda funciona hoje.

> [!question]+ Em *Supports SQL databases, e.g. PostgreSQL*, o que o *e.g.* indica?
> - a) Que PostgreSQL é um exemplo, e há outros bancos suportados
> - b) Que PostgreSQL é o único banco suportado
> - c) Que PostgreSQL é o banco padrão
> - d) Que o suporte a PostgreSQL é experimental
>
> > [!check]- Resposta
> > **a)** *e.g.* traz **exemplos**. Se fosse o único, a doc usaria *i.e.* ("ou seja"), que define exatamente o que veio antes.

## Consulta rápida

| Quero... | Vá em |
|---|---|
| Começar do zero | Getting Started |
| Fazer uma tarefa | Guides / How-to |
| Detalhes de uma função | API Reference |
| Entender o porquê | Concepts |
| Atualizei e quebrou | Changelog |
| Deu erro | Troubleshooting / FAQ |

- [MDN Web Docs](https://developer.mozilla.org/): a documentação de JavaScript e web mais bem organizada que existe, ótima pra treinar o mapa.
- [Node.js Docs](https://nodejs.org/docs/latest/api/): a API Reference oficial do Node, no formato do exemplo do `readFile`.

## Conexões

**Antes:** [[Vocabulário Técnico]] · **Depois:** [[Inglês em Commits, Issues e PRs]] · **Relacionados:** [[Siglas Técnicas]], [[Leitura Extensiva]], [[Sentence Mining]]
