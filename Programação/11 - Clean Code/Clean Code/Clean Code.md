---
tipo: nota
importancia: alta
tempo: 1h30
revisao: 15 min
pre-requisitos:
  - "[[Nomes e Comentários]]"
  - "[[Funções]]"
  - "[[Modularização]]"
proximo: "[[DRY, KISS e YAGNI]]"
relacionados:
  - "[[Code Smells e Refatoração]]"
  - "[[Quando Você Trava no Live Coding]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/clean-code
nivel: escrito
revisado:
---

# Clean Code

> [!abstract] Por que isso importa
> No seu primeiro emprego, o seu código vai passar por code review antes de entrar. O revisor não pergunta se funciona (os testes dizem isso): pergunta se ele **entende** em um minuto. Código que funciona mas que ninguém entende vira bug no próximo mês, quando alguém mexer nele sem saber o que fazia. Clean Code é o conjunto de hábitos que faz o seu PR ser aprovado de primeira.

**Ao final, você consegue:**
- trocar nomes genéricos por nomes que dizem a intenção, sem precisar de comentário;
- quebrar uma função que faz três coisas em três funções que fazem uma;
- reconhecer quando um comentário está tapando um código confuso, e consertar o código.

## O leitor às 3 da manhã

Imagine quem vai ler o seu código: uma pessoa cansada, às 3 da manhã, com o sistema fora do ar, que nunca viu esse arquivo. Ela não tem tempo de decifrar `d`, `tmp2` ou uma função de 80 linhas. Esse leitor é o **gancho** desta nota, e na maioria das vezes ele é você mesmo daqui a três meses.

Código é lido muitas vezes mais do que escrito. Por isso Clean Code mede uma coisa só: **quanto esforço alguém precisa pra entender o que esse trecho faz**. Olhe a mesma função, antes e depois:

```ts
// Antes: funciona, e ninguém entende sem ler tudo
function proc(l: any[], f: boolean) {
  const r = [];
  for (const x of l) {
    if (f ? x.d : !x.d) r.push(x);
  }
  return r;
}

// Depois: o nome conta a história
function filtrarPorStatus(tarefas: Tarefa[], concluidas: boolean): Tarefa[] {
  return tarefas.filter((tarefa) => tarefa.concluida === concluidas);
}
```

O comportamento é o mesmo. A diferença é que, na segunda, quem chama `filtrarPorStatus(tarefas, false)` sabe o que vai receber sem abrir a função. E o `any` sumiu: o tipo também é documentação.

## Nomes que revelam a intenção

Um bom nome responde três perguntas: **por que existe, o que faz e como se usa**. Se o nome precisa de um comentário do lado, ele ainda não está bom.

```ts
const d = 7;                       // ruim: 7 o quê?
const diasAteVencer = 7;           // bom: a unidade e o sentido estão no nome

function check(t: Tarefa) { ... }  // ruim: checa o quê? devolve o quê?
function estaAtrasada(t: Tarefa): boolean { ... } // bom: pergunta de sim ou não
```

As regras práticas que você já viu em [[Nomes e Comentários]] valem aqui com mais força: booleano soa como pergunta (`estaAtrasada`, `temPermissao`), função começa com verbo (`calcularTotal`, `salvarTarefa`), coleção no plural (`tarefas`), e o tamanho do nome acompanha o alcance (um `i` num laço de três linhas é ok; uma variável que atravessa o arquivo precisa de nome completo).

> [!warning] Erro comum
> Nome que mente. Uma função `buscarUsuario()` que, além de buscar, também atualiza o "último acesso" no banco. Quem chama pra só ler dispara uma escrita sem saber. Se a função faz duas coisas, ou o nome diz as duas (`buscarERegistrarAcesso`) ou, melhor, ela vira duas funções.

## Funções que fazem uma coisa só

A regra mais útil do Clean Code: **cada função faz uma coisa, e faz bem**. Como saber se ela faz uma coisa só? Tente descrevê-la sem usar "e". Se precisar do "e", são duas.

```ts
// Faz quatro coisas: lê, valida, adiciona e salva
async function adicionarTarefa(titulo: string) {
  const texto = await readFile("tarefas.json", "utf-8");
  const tarefas = JSON.parse(texto);
  if (titulo.trim() === "") throw new Error("vazio");
  if (tarefas.some((t: any) => t.titulo === titulo)) throw new Error("repetida");
  tarefas.push({ id: tarefas.length + 1, titulo, concluida: false });
  await writeFile("tarefas.json", JSON.stringify(tarefas));
}

// Cada função com uma responsabilidade; a de cima só orquestra
async function adicionarTarefa(titulo: string): Promise<void> {
  const tarefas = await carregarTarefas();
  validarTitulo(titulo, tarefas);
  const atualizadas = incluir(tarefas, titulo);
  await salvarTarefas(atualizadas);
}
```

A versão de baixo lê como uma lista de passos. Se o bug for na validação, você abre `validarTitulo` e só ela. E `incluir` virou uma **função pura** (recebe a lista, devolve outra), que é testável sem disco nenhum. É isso que a etapa 2 do [[Gerenciador de Tarefas Profissional]] pede.

Dois sinais de função grande demais: ela tem blocos separados por linha em branco com um comentário em cima de cada um (cada bloco quer virar uma função), ou recebe um booleano que muda o comportamento inteiro (`salvar(tarefa, true)`: são duas funções disfarçadas).

> [!warning] Erro comum
> Quebrar demais. Uma função de uma linha que só chama outra de uma linha não ajuda ninguém: espalha a lógica e obriga o leitor a pular entre dez arquivos. Extraia quando o pedaço tem um **nome melhor** que o código dele, não por regra de tamanho.

## Comentário bom e comentário que pede desculpa

Comentário bom explica **por que**, coisa que o código não consegue dizer. Comentário ruim explica **o que**, coisa que o código deveria dizer sozinho.

```ts
// Ruim: repete o código
// incrementa o contador
contador++;

// Ruim: pede desculpa por um código confuso
// verifica se a tarefa está atrasada (prazo antes de hoje e não concluída)
if (t.p && new Date(t.p) < new Date() && !t.c) { ... }

// Melhor: o código diz o "o que", sem comentário
if (estaAtrasada(tarefa)) { ... }

// Bom: o "por que" que o código não mostra
// O tarefas.json antigo não tinha "prioridade"; tratamos como "media"
// pra não quebrar arquivos de quem já usava a versão 1.
const prioridade = bruta.prioridade ?? "media";
```

Quando você sentir vontade de escrever um comentário explicando o que um trecho faz, pare e pergunte: dá pra extrair esse trecho numa função cujo nome é o comentário? Quase sempre dá.

> [!info]- Aprofundamento: de onde vêm essas ideias
> O termo ficou famoso com o livro *Clean Code* (Robert C. Martin, 2008). Use as ideias, não as regras ao pé da letra: alguns exemplos do livro (funções de 2 a 4 linhas, muita herança) não envelheceram bem. O critério que nunca envelhece é o do leitor cansado.

## Resumo

- Escreva pro leitor às 3 da manhã: o código bom é o que se entende rápido, sem você do lado explicando.
- Nome bom diz por que existe, o que faz e como se usa; se precisa de comentário do lado, ainda não está bom.
- Cada função faz uma coisa: se a descrição precisa de "e", são duas funções.
- Comentário explica o porquê; o "o quê" deve estar no nome da função.
- Extraia quando o pedaço ganha um nome melhor que o próprio código, não por regra de tamanho.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (40 min).** Abra o código do gerenciador do Estágio 1 e faça uma revisão como se o PR fosse de outra pessoa. Escolha as **três funções mais longas** e o **arquivo com os piores nomes**. Para cada função, divida em funções que fazem uma coisa só; para o arquivo, renomeie tudo que for genérico (`data`, `aux`, `tmp`, `x`, `item` sem contexto). Antes de começar, rode o programa com três comandos e anote a saída; depois de terminar, rode de novo e compare.

> [!todo] Pronto quando
> - as três funções escolhidas viraram funções que dá pra descrever sem "e";
> - nenhum nome genérico sobrou no arquivo escolhido;
> - os três comandos produzem exatamente a mesma saída de antes;
> - cada mudança está num commit separado, no padrão `refactor: ...`.

> [!tip]- Dica
> Use o "Renomear símbolo" do VS Code (F2) em vez de buscar e substituir: ele troca o nome em todos os lugares certos e não mexe em texto parecido. Pra extrair função, selecione o trecho e use a lâmpada (Ctrl+.) → "Extract to function".

> [!success]- Solução
> ```ts
> // Antes (exemplo típico do Estágio 1)
> function handle(args: string[]) {
>   const data = JSON.parse(readFileSync("tarefas.json", "utf-8"));
>   if (args[0] === "add") {
>     if (!args[1]) { console.log("erro"); process.exit(1); }
>     data.push({ id: data.length + 1, titulo: args[1], concluida: false });
>   }
>   writeFileSync("tarefas.json", JSON.stringify(data));
> }
>
> // Depois: cada função tem um nome que vale pelo comentário
> function executarComando(argumentos: string[]): void {
>   const tarefas = carregarTarefas();
>   const comando = interpretar(argumentos);
>   const atualizadas = aplicar(comando, tarefas);
>   salvarTarefas(atualizadas);
> }
>
> function incluirTarefa(tarefas: Tarefa[], titulo: string): Tarefa[] {
>   const proximoId = Math.max(0, ...tarefas.map((t) => t.id)) + 1;
>   return [...tarefas, { id: proximoId, titulo, concluida: false }];
> }
> ```
> Repare no `proximoId`: o `data.length + 1` antigo gerava id repetido depois de remover uma tarefa. Refatorar com atenção costuma revelar bugs assim. O erro mais comum neste desafio é mudar o comportamento junto com a refatoração: arrume o bug num commit `fix:` separado.

## Me teste

> [!question]- Qual é o critério que resume o que é "código limpo"?
> O esforço que alguém que nunca viu o código precisa pra entender o que ele faz. Quanto menos esforço, mais limpo.

> [!question]- Como saber se uma função faz uma coisa só?
> Tente descrevê-la numa frase sem usar "e". Se precisar do "e", ela faz duas coisas e pode virar duas funções.

> [!question]- Você escreveu um comentário "verifica se o usuário pode editar a tarefa" em cima de um `if` com três condições. O que fazer?
> Extrair as três condições numa função `podeEditar(usuario, tarefa)`. O nome da função substitui o comentário e o `if` passa a se explicar sozinho.

> [!question]- Por que uma função pura (que recebe dados e devolve dados) é mais fácil de manter que uma que lê e grava arquivo?
> Porque dá pra entender e testar só olhando entrada e saída, sem disco, rede ou estado escondido. É a mesma separação de [[Modularização]]: as regras ficam puras e o efeito colateral fica nas bordas.

> [!question]+ Qual destes comentários vale a pena manter?
> - a) `// soma 1 no total`
> - b) `// loop pelas tarefas`
> - c) `// usamos UTC aqui porque o servidor roda em outro fuso que o usuário`
> - d) `// função que salva a tarefa`
>
> > [!check]- Resposta
> > **c)** É o único que explica um **porquê** que o código não mostra. Os outros repetem o que o código já diz, e ficam mentindo quando alguém muda o código e esquece o comentário.

## Conexões

**Antes:** [[Nomes e Comentários]], [[Funções]], [[Modularização]] · **Depois:** [[DRY, KISS e YAGNI]] · **Relacionados:** [[Code Smells e Refatoração]], [[Quando Você Trava no Live Coding]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
