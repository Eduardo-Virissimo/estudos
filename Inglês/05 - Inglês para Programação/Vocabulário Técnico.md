---
tipo: nota
importancia: alta
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Palavras de Alta Frequência]]"
proximo: "[[Siglas Técnicas]]"
relacionados:
  - "[[Sentence Mining]]"
  - "[[Falsos Cognatos]]"
  - "[[Ler Mensagens de Erro]]"
tags:
  - ingles/programacao
nivel: escrito
revisado:
---

# Vocabulário Técnico

> [!abstract] Por que isso importa
> Seu primeiro dia num projeto: o terminal mostra *Failed to fetch*, o TypeScript reclama que algo *is possibly undefined* e a documentação diz *this method parses the input and returns...*. Tudo em inglês, e tudo com as **mesmas palavras** se repetindo. Umas 150 palavras cobrem quase tudo o que você vai ler em código, erro e documentação. Aprendendo essas, você para de traduzir e começa a resolver.

**Ao final, você consegue:**
- ler uma mensagem de erro em inglês e dizer em português o que deu errado, sem tradutor;
- explicar a diferença entre *parse* e *serialize*, e entre *throw* e *catch*, com um exemplo de código;
- reconhecer os falsos amigos que mais enganam dev brasileiro (*actually*, *eventually*, *issue*, *assign*).

## Os verbos do que se faz com os dados

O jeito que funciona é aprender **por grupo**, cada palavra com uma frase real. O primeiro grupo é o do que você faz com os dados: buscar, transformar, guardar.

| Verbo | Quer dizer | Onde aparece |
|---|---|---|
| *fetch* | buscar (geralmente pela rede) | `fetch(url)` |
| *parse* | ler um texto e montar uma estrutura | `JSON.parse(texto)` |
| *serialize* / *stringify* | transformar uma estrutura em texto | `JSON.stringify(obj)` |
| *store* / *persist* | guardar (de forma durável) | *the data is persisted to disk* |
| *load* / *read* | carregar / ler | `readFile` |
| *retrieve* | recuperar algo guardado | *retrieve a user by id* |
| *filter* / *map* / *reduce* / *sort* | filtrar / transformar / juntar / ordenar | métodos de array |
| *append* / *prepend* | adicionar no fim / no começo | `appendFile` |
| *merge* | juntar | Git, objetos |

O par que mais confunde é *parse* e *serialize*, e eles são **caminhos opostos**:

```ts
const texto = '{"titulo":"Estudar Docker"}';
const tarefa = JSON.parse(texto);     // parse: texto -> objeto (ao carregar)
const deVolta = JSON.stringify(tarefa); // serialize: objeto -> texto (ao salvar)
```

Regra prática: você faz *parse* quando **carrega** (de um arquivo, de uma resposta HTTP) e *serialize* quando **salva** ou **envia**.

## Os verbos de quando o programa roda

Este grupo descreve o que o programa faz enquanto executa:

| Verbo | Quer dizer |
|---|---|
| *run* / *execute* | rodar |
| *call* / *invoke* | chamar (uma função) |
| *return* | devolver |
| *throw* | lançar (um erro) |
| *catch* / *handle* | capturar / tratar (um erro) |
| *resolve* / *reject* | cumprir / rejeitar (uma Promise, o valor que chega no futuro: ver [[Promises]]) |
| *trigger* / *fire* | disparar (um evento) |
| *render* | desenhar na tela |
| *hang* / *freeze* | travar |
| *crash* | quebrar e fechar |

Pense no erro como uma **bola**. Um trecho do código lança (*throw*), outro pega (*catch*) pra tratar. Se ninguém pegar, o programa quebra (*crash*):

```ts
try {
  throw new Error("Invalid id");   // lança a bola
} catch (err) {
  console.error("handled:", err);  // alguém pegou e tratou
}
// Sem o try/catch, o Node mostraria "Uncaught Error: Invalid id": ninguém pegou.
```

Por isso *Uncaught* (ou *Unhandled*) nas mensagens quer dizer sempre a mesma coisa: um erro que ninguém tratou.

## Os verbos do trabalho em time

Estes aparecem na daily, nos commits e na documentação de deploy:

| Verbo | Quer dizer |
|---|---|
| *set up* / *configure* | preparar / configurar |
| *build* | gerar a versão final do código |
| *deploy* / *ship* / *release* | colocar no ar / entregar / lançar |
| *roll back* | voltar pra versão anterior |
| *review* / *approve* | revisar / aprovar |
| *debug* / *troubleshoot* | caçar um bug / investigar um problema |
| *refactor* | reorganizar o código sem mudar o comportamento |
| *bump* | subir a versão: *bump version to 1.2.0* |
| *deprecate* | marcar como obsoleto (ainda funciona, mas vai sair) |

Muitos desses termos **não se traduzem**, nem entre brasileiros. Ninguém fala "empurrar" pro *push* nem "galho" pra *branch*: o time diz "faz o push na branch" e "deu rollback". Não perca tempo procurando tradução. Aprenda o termo em inglês e use.

> [!warning] Erro comum
> Ler *deprecated* como "quebrado". Uma função *deprecated* ainda funciona hoje, mas vai ser removida numa versão futura. O aviso quer dizer "troque quando puder", não "seu código parou". O aviso costuma dizer o substituto: *X is deprecated, use Y instead*.

## As palavras das mensagens de erro

Mensagens de erro são o inglês mais útil que existe: dizem exatamente o que está errado, com poucas palavras que se repetem.

| Na mensagem | Quer dizer |
|---|---|
| *cannot read properties of undefined* | tentou ler uma propriedade de algo que está vazio |
| *is not defined* / *is not a function* | não existe / não é uma função |
| *unexpected token* | apareceu um símbolo onde não devia |
| *no such file or directory* | o arquivo ou pasta não existe |
| *permission denied* | sem permissão |
| *timed out* | demorou demais, e desistiu de esperar |
| *failed to ...* | falhou ao ... |
| *expected X but received Y* | esperava X, recebeu Y |
| *is not assignable to* | (TypeScript) o tipo não encaixa |
| *possibly undefined* | (TypeScript) pode estar vazio |

Veja três mensagens reais, lidas com essa tabela:

```text
TypeError: Cannot read properties of undefined (reading 'name')
-> você fez algo.name, e "algo" era undefined.

Error: ENOENT: no such file or directory, open 'tarefas.json'
-> o arquivo tarefas.json não existe nessa pasta.

Type 'string' is not assignable to type 'number'.
-> você passou um texto onde o TypeScript esperava um número.
```

Com umas dez palavras você lê a maioria dos erros do dia a dia. Como achar o arquivo e a linha que quebraram está em [[Ler Mensagens de Erro]].

## Falsos amigos e pronúncia

Algumas palavras parecem português e significam outra coisa. Estas aparecem direto em issue, PR e documentação:

| Palavra | Não é | É |
|---|---|---|
| *actually* | atualmente | na verdade (atualmente é *currently*) |
| *eventually* | eventualmente | no fim das contas, mais cedo ou mais tarde |
| *library* | livraria | biblioteca (de código) |
| *issue* | emissão | problema, tarefa (no GitHub) |
| *assign* | assinar | atribuir (*assigned to you*: ficou com você) |
| *argument* | argumento de discussão | o valor passado pra uma função |

A lista completa está em [[Falsos Cognatos]]. E alguns termos técnicos enganam na pronúncia: *cache* soa igual a *cash* (não "cachê"), *null* é "nâl", *queue* é "kiú". Na dúvida, o site YouGlish mostra vídeos de devs falando a palavra.

> [!warning] Erro comum
> *The build will eventually fail* não é "o build pode falhar de vez em quando". É "**mais cedo ou mais tarde** o build vai falhar". Ler errado muda a urgência do aviso.

Um último conselho: não espere saber todas essas palavras pra começar a ler documentação. É o contrário. Você aprende **lendo** erros e docs de verdade e guardando a frase onde achou cada palavra, como ensina o [[Sentence Mining]].

## Resumo

- O vocabulário técnico é pequeno e repetido: aprenda por grupo, sempre com uma frase real.
- *Parse* transforma texto em estrutura; *serialize* faz o contrário.
- *Throw* lança o erro, *catch* pega; sem *catch*, *crash* (*Uncaught Error*).
- Muitos termos não se traduzem (*push*, *branch*, *deploy*): use em inglês mesmo.
- Cuidado com falsos amigos: *actually* = na verdade, *eventually* = mais cedo ou mais tarde.

## Pratique

### Exercícios

Responda **antes** de abrir o gabarito.

**1. Traduza a mensagem pro português, em uma frase:**
1. *Failed to fetch.*
2. *Request timed out after 5000ms.*
3. *EACCES: permission denied, open '/etc/hosts'*
4. *Expected 2 arguments, but got 1.*
5. *'user' is possibly 'undefined'.*

> [!success]- Gabarito
> 1. Falhou ao buscar (a requisição de rede não completou). · 2. A requisição demorou mais de 5 segundos e o programa desistiu. · 3. Sem permissão pra abrir o arquivo `/etc/hosts`. · 4. A função espera 2 argumentos e recebeu 1. · 5. A variável `user` pode estar vazia (`undefined`); confira antes de usar.

**2. Qual verbo completa?** (parse · deploy · roll back · throw · deprecate)
1. The new version broke the login. Let's ___ to the previous one.
2. We ___ to production every Friday.
3. This function will ___ an error if the id is empty.
4. You need to ___ the response before reading `data.name`.
5. We're going to ___ the old endpoint next month.

> [!success]- Gabarito
> 1. roll back · 2. deploy · 3. throw · 4. parse · 5. deprecate

### Desafio

**Desafio (30 min).** Junte dez mensagens em inglês que você já viu de verdade: erros do terminal, do TypeScript, do Git, do npm. Pra cada uma, escreva em português o que ela diz e o que você faria a respeito. Sublinhe só as palavras que você não sabia e procure **só elas**. Leve as cinco mais úteis pro seu baralho de revisão (Anki ou similar), com a mensagem inteira como frase. Guarde tudo numa nota sua, tipo um glossário (palavra · significado · frase onde achou), e acrescente cinco palavras por semana.

> [!todo] Pronto quando
> - as dez mensagens têm tradução e uma ação ("criar o arquivo", "conferir o tipo"...);
> - você tem cinco cartões novos, cada um com uma frase real, não uma palavra solta;
> - você explica as dez em voz alta sem olhar as anotações.

> [!tip]- Dica
> Não tem dez mensagens guardadas? Provoque: rode `cat arquivo-que-nao-existe`, chame uma função com um argumento a menos num `.ts`, faça `git checkout branch-que-nao-existe`, rode `npm install pacote-que-nao-existe-123`.

> [!success]- Solução
> Exemplo de três linhas do glossário:
> - *pathspec* · caminho/nome que o Git procurou · *error: pathspec 'feat/login' did not match any file(s) known to git* → a branch não existe; conferir o nome com `git branch -a`.
> - *not found* · não encontrado · *npm error 404 Not Found - GET https://registry.npmjs.org/pacote-123* → o pacote não existe no registro; conferir o nome.
> - *got* · recebeu (informal de *received*) · *Expected 2 arguments, but got 1.* → passar o argumento que faltou.
>
> O erro mais comum é anotar a palavra sozinha. Sem a frase, você reconhece a palavra no cartão, mas não no terminal.

## Me teste

> [!question]- Qual a diferença entre *parse* e *serialize*?
> *Parse* lê um texto e monta a estrutura (`JSON.parse`), o que você faz ao carregar. *Serialize* (ou *stringify*) transforma a estrutura em texto (`JSON.stringify`), o que você faz ao salvar ou enviar.

> [!question]- O que quer dizer *Uncaught Error* no console?
> Que um erro foi lançado (*throw*) e nenhum trecho do código o capturou (*catch*). Como ninguém tratou, o programa quebrou ou mostrou o erro no console.

> [!question]- Uma biblioteca avisa: *this method is deprecated*. Seu código parou de funcionar?
> Não. *Deprecated* quer dizer que ainda funciona, mas vai ser removido numa versão futura. Troque pelo substituto que o aviso indica quando puder.

> [!question]- O que significa *assigned to you* numa issue do GitHub?
> Que a issue foi **atribuída** a você: agora a tarefa é sua. *Assign* é atribuir, não assinar.

> [!question]+ Num log, *request timed out* significa:
> - a) A requisição foi recusada por falta de permissão
> - b) O servidor respondeu com erro 500
> - c) A requisição foi enviada duas vezes
> - d) A requisição demorou demais e o programa desistiu de esperar
>
> > [!check]- Resposta
> > **d)** *Time out* é esgotar o tempo. A causa pode ser servidor lento, rede ou endereço errado, mas o sintoma é "não respondeu a tempo". Falta de permissão (a) aparece como *permission denied* ou *forbidden*.

> [!question]+ Um colega escreve na issue: *Actually, the bug is in the parser*. O que ele quis dizer?
> - a) Na verdade, o bug está no parser
> - b) Atualmente, o bug está no parser
> - c) Eventualmente, o bug aparece no parser
> - d) O bug já foi corrigido no parser
>
> > [!check]- Resposta
> > **a)** *Actually* é "na verdade", geralmente corrigindo algo dito antes. A b) é o falso amigo clássico: "atualmente" em inglês é *currently*.

## Consulta rápida

| Grupo | Palavras-chave |
|---|---|
| Dados | fetch, parse, stringify, store, load, retrieve, append, merge |
| Execução | run, call, return, throw, catch, resolve, render, crash |
| Time | build, deploy, ship, roll back, review, refactor, bump, deprecate |
| Erros | not found, denied, timed out, unexpected, expected... received, possibly undefined |
| Falsos amigos | actually, eventually, library, issue, assign, argument |

- [MDN Glossary](https://developer.mozilla.org/en-US/docs/Glossary): definições curtas, em inglês simples, de centenas de termos da web. Ótimo pra treinar lendo direto em inglês.
- [Cambridge Dictionary](https://dictionary.cambridge.org/): significado, pronúncia com áudio e exemplos de cada palavra.

## Conexões

**Antes:** [[Palavras de Alta Frequência]] · **Depois:** [[Siglas Técnicas]] · **Relacionados:** [[Sentence Mining]], [[Falsos Cognatos]], [[Ler Mensagens de Erro]]
