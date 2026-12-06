---
tipo: nota
importancia: media
tempo: 25 min
revisao: 5 min
pre-requisitos:
  - "[[VS Code]]"
proximo: "[[Gerenciador de Pacotes]]"
relacionados:
  - "[[Git Básico]]"
  - "[[GitHub e Pull Requests]]"
  - "[[Escrita Técnica]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Markdown

> [!abstract] Por que isso importa
> README, descrição de pull request, issue, comentário de code review, documentação, mensagens no Discord e no Slack, e estas próprias notas do Obsidian: tudo é Markdown. Um README bem formatado é a primeira coisa que um recrutador vê no seu GitHub. Você aprende o essencial em vinte minutos e usa pelo resto da carreira.

**Ao final, você consegue:**
- escrever títulos, listas, links, imagens, tabelas e blocos de código;
- formatar um README e uma descrição de PR que dão gosto de ler;
- usar os extras do GitHub e do Obsidian (checklists, callouts, links entre notas).

## Texto que já parece formatado

O gancho: Markdown é **escrever como se fosse um bilhete bem organizado**, e o computador transforma em página bonita. Um `#` no começo da linha já parece um título; um `-` já parece um item de lista. Mesmo sem renderizar, o texto cru continua legível. Essa é a ideia toda.

```markdown
# Título principal
## Seção
### Subseção

Texto normal, com **negrito**, *itálico*, ~~riscado~~ e `código no meio da frase`.

- item de lista
- outro item
  - item dentro (dois espaços de recuo)

1. primeiro passo
2. segundo passo

[texto do link](https://github.com)
![texto alternativo da imagem](docs/print.png)

> citação, ou um aviso

---   (linha horizontal)
```

## Código: o que mais você vai usar

Blocos de código levam **três crases** e o nome da linguagem, pra ganhar cores:

````markdown
```ts
function somar(a: number, b: number) {
  return a + b;
}
```
````

E crase simples pra código dentro da frase: rode `npm test`.

> [!warning] Erro comum
> Colar código ou saída de terminal sem o bloco de crases numa issue ou num PR. O Markdown come os espaços, transforma `*` em itálico e `_nome_` em ênfase, e o erro fica ilegível. Todo código, comando ou log vai num bloco com crases.

## Tabelas e checklists

```markdown
| Comando     | O que faz              |
|-------------|------------------------|
| `npm test`  | roda os testes         |
| `npm run dev` | sobe em desenvolvimento |

- [x] tarefa feita
- [ ] tarefa pendente
```

As colunas não precisam ficar alinhadas no texto cru; o `|` é o que conta. O checklist vira caixinhas clicáveis no GitHub e no Obsidian.

## Extras de cada lugar

O Markdown básico é igual em todo lugar; cada ferramenta acrescenta o seu:

- **GitHub**: `#123` vira link pra issue ou PR; `Closes #123` na descrição do PR fecha a issue ao mesclar ([[GitHub e Pull Requests]]); alertas como `> [!NOTE]` e `> [!WARNING]`.
- **Obsidian**: `[[Nome da Nota]]` liga notas; `> [!tip]-` cria callouts recolhíveis (como os destas notas); `%% comentário %%` some na leitura.

## Um README que funciona

Um bom README responde, nesta ordem: **o que é**, **como rodar**, **como usar**, e o resto.

```markdown
# Duos

Encontre um parceiro pra jogar ranqueada no seu horário e no seu nível.

## Rodando localmente

```bash
cp .env.example .env
docker compose up -d
npm install && npm run dev
```

## Tecnologias
React, Express, PostgreSQL, Redis.
```

Um print ou GIF da aplicação no topo vale mais que três parágrafos ([[Portfólio e GitHub]]).

## Resumo

- Markdown é texto que já parece formatado: `#` títulos, `-` listas, `**negrito**`, `[link](url)`.
- Código vai entre três crases com o nome da linguagem; na frase, crase simples.
- Tabelas com `|` e checklists com `- [ ]`.
- GitHub e Obsidian têm extras: `#123`, `Closes #123`, `[[links]]`, callouts.
- README: o que é, como rodar, como usar.

## Pratique

**Onde fazer:** no repositório de estudos, em `praticas/markdown/`.

### Exercícios

1. Escreva em Markdown: um título "Instalação", uma lista numerada com três passos e, no segundo passo, o comando `npm install` dentro da frase.
2. Faça uma tabela com duas colunas (Atalho, Ação) e três atalhos do VS Code que você usa.
3. Escreva um bloco de código TypeScript com uma função `dobro`, com cores.
4. Como escrever um link pro seu GitHub com o texto "meu perfil"? E uma imagem `print.png` da pasta `docs`?
5. Numa descrição de PR, como fazer a issue 42 fechar sozinha quando o PR for mesclado?

> [!success]- Gabarito
> 1. Assim:
>    ```markdown
>    ## Instalação
>    1. Clone o repositório
>    2. Rode `npm install`
>    3. Rode `npm run dev`
>    ```
> 2. Assim:
>    ```markdown
>    | Atalho | Ação |
>    |---|---|
>    | Ctrl+P | abrir arquivo pelo nome |
>    | F2 | renomear símbolo |
>    | Ctrl+Shift+P | paleta de comandos |
>    ```
> 3. Três crases seguidas de `ts`, a função, e três crases pra fechar.
> 4. `[meu perfil](https://github.com/seu-usuario)` e `![print](docs/print.png)`.
> 5. Escrevendo `Closes #42` (ou `Fixes #42`) na descrição.

## Me teste

> [!question]- Como se escreve um bloco de código com cores em Markdown?
> Com três crases seguidas do nome da linguagem na linha de abertura, o código, e três crases fechando.

> [!question]- Qual a diferença entre um link e uma imagem em Markdown?
> A imagem tem um `!` antes: `[texto](url)` é link, `![texto](url)` é imagem.

> [!question]- O que um bom README responde primeiro?
> O que é o projeto e como rodá-lo; depois, como usar e os detalhes.

> [!question]- Que atalho do [[VS Code]] mostra a prévia do Markdown ao lado do texto?
> `Ctrl+K V` abre a prévia ao lado (e `Ctrl+Shift+V` abre numa aba).

> [!question]+ Por que colar um log de erro sem bloco de código numa issue é ruim?
> - a) Porque o GitHub não aceita texto longo
> - b) Porque o Markdown interpreta caracteres como `*` e `_` e junta linhas, deixando o log ilegível
> - c) Porque fica com cores erradas
> - d) Não tem problema nenhum
>
> > [!check]- Resposta
> > **b)** Fora do bloco, o texto é interpretado como Markdown: asteriscos viram itálico, quebras somem, e o log perde a forma. Dentro do bloco, ele aparece exatamente como foi colado.

## Conexões

**Antes:** [[VS Code]] · **Depois:** [[Gerenciador de Pacotes]] · **Relacionados:** [[Git Básico]], [[GitHub e Pull Requests]], [[Escrita Técnica]]
