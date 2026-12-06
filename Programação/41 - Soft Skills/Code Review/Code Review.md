---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Escrita Técnica]]"
  - "[[GitHub e Pull Requests]]"
proximo: "[[Feedback e Trabalho em Equipe]]"
relacionados:
  - "[[Revisão de Código Gerado por IA]]"
  - "[[Code Smells e Refatoração]]"
  - "[[Ler Código de Outras Pessoas]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Code Review

> [!abstract] Por que isso importa
> Em quase todo time, nenhum código vai pra produção sem que outra pessoa revise. A revisão pega bugs, espalha o conhecimento (mais de uma pessoa entende cada parte) e mantém o código consistente. Pra um júnior, ela tem dois lados: **receber** revisões, que é a forma mais rápida de aprender, e **fazer** revisões, que é esperado desde cedo e ensina a ler código. Os dois têm técnica, e a parte humana pesa tanto quanto a técnica.

**Ao final, você consegue:**
- revisar um PR com um roteiro, priorizando o que importa;
- escrever comentários claros, gentis e acionáveis, sinalizando o que é obrigatório e o que é sugestão;
- receber revisão sem levar pro pessoal e responder de forma produtiva.

## O revisor do livro

O gancho: um bom **revisor de livro** não reescreve o livro do autor no estilo dele. Ele aponta o erro de fato na página 40, a contradição entre os capítulos 3 e 7 e o parágrafo que ninguém vai entender, e sugere, sem impor, uma frase mais clara. O autor continua dono do livro. E um bom autor não se ofende: agradece, porque o livro fica melhor. Code review é essa relação, com código.

## Fazendo uma revisão

Primeiro **entenda o objetivo**: leia a descrição do PR e a issue. Depois, olhe em ordem de importância:

1. **Funciona?** Faz o que promete, inclusive nos casos de erro e de borda? Os testes cobrem isso?
2. **É seguro?** Validação, autorização, dados sensíveis, segredos.
3. **O desenho faz sentido?** Está no lugar certo, segue a arquitetura do projeto, não duplica algo que já existe?
4. **Dá pra entender e manter?** Nomes, tamanho das funções, complexidade desnecessária ([[Code Smells e Refatoração]]).
5. **Detalhes de estilo**: só os que o linter e o formatter não pegam; o resto, automatize.

Se for grande demais pra revisar bem, diga: "esse PR está difícil de revisar inteiro; dá pra separar a migração da mudança na interface?". Rode o código quando necessário. E revise **rápido**: um PR parado bloqueia o colega; responder no mesmo dia é uma cortesia que o time sente.

## Escrevendo comentários

Um bom comentário é **específico**, explica o **porquê** e diz **o quanto é importante**:

```text
RUIM:   isso tá errado
BOM:    [bloqueante] O `bloqueadorId` vem do `req.body`, então qualquer usuário
        consegue bloquear em nome de outro. Sugiro usar `res.locals.usuario.id`.

RUIM:   não gostei desse nome
BOM:    [sugestão] `dados` não diz o que tem dentro; `jogadoresCompativeis` deixaria claro. Fica a seu critério.

BOM:    [pergunta] Por que o `limite` padrão é 100 aqui? Nas outras rotas usamos 20.
BOM:    Boa ideia extrair a validação pro schema, ficou bem mais fácil de ler.
```

Práticas que fazem diferença:
- **Rotule a importância**: bloqueante (precisa mudar), sugestão (opcional), pergunta, detalhe (*nit*).
- **Comente o código, não a pessoa**: "essa função faz três coisas" em vez de "você fez uma função confusa".
- **Pergunte em vez de afirmar** quando não tem certeza: "isso não roda duas vezes se o usuário clicar rápido?".
- **Elogie o que está bom**, de verdade; revisão não é só lista de defeitos.
- **Discussões longas**: depois de duas idas e voltas, converse ao vivo e registre a conclusão no PR.

## Recebendo uma revisão

- **O comentário é sobre o código**, não sobre você. Todo mundo recebe revisões, inclusive os seniores.
- **Agradeça e entenda** antes de defender. Se não entendeu, pergunte.
- **Discorde com argumentos** quando tiver um motivo ("usei `Map` porque a ordem de inserção importa aqui"), e aceite quando o argumento do outro for melhor.
- **Responda a cada comentário**: "feito", "corrigi em abc123", ou a explicação. Nada de resolver em silêncio.
- **Aprenda o padrão**: se o mesmo tipo de comentário aparece em vários PRs, é algo pra praticar (ou pra virar regra do linter).

E, antes de pedir revisão, revise você mesmo o próprio diff: metade dos comentários óbvios morre aí ([[Revisão de Código Gerado por IA]]).

> [!warning] Erro comum
> Encher o PR de comentários de estilo pessoal ("eu usaria `forEach` aqui", "prefiro aspas simples") com o mesmo peso dos problemas reais. O autor não sabe o que é importante, se frustra, e o bug de autorização se perde no meio de 30 comentários sobre vírgula. Estilo vai pro linter; nos comentários, priorize e rotule.

## Resumo

- O revisor do livro: aponta erros e confusões, sugere sem impor; o autor segue dono.
- Ordem: funciona, é seguro, o desenho faz sentido, dá pra manter, e só então estilo.
- Comentários específicos, com o porquê e rotulados (bloqueante, sugestão, pergunta, detalhe); código, não pessoa.
- Receber: não é pessoal; agradecer, entender, argumentar quando houver motivo, responder a cada comentário.
- Revise o próprio diff antes; revise o dos outros rápido.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Reescreva como um bom comentário de revisão: "isso vai dar problema".
2. Classifique cada comentário como bloqueante, sugestão ou detalhe: (a) a senha está sendo registrada no log; (b) a variável `x` poderia ter um nome melhor; (c) falta uma linha em branco entre as funções.
3. Num PR seu, o revisor escreveu "por que não usou o `ErroApp` aqui, como no resto do projeto?". Escreva uma resposta (você não sabia do padrão).
4. Você discorda de uma sugestão de revisão porque tem um motivo técnico. Como responder?
5. Por que um PR pequeno recebe uma revisão melhor?

> [!success]- Gabarito
> 1. Algo como: "[bloqueante] Se `jogos` vier vazio, o `jogos[0].nome` lança erro e a rota devolve 500. Sugiro tratar a lista vazia antes, ou validar no schema que vem pelo menos um jogo."
> 2. (a) bloqueante; (b) sugestão; (c) detalhe (e deveria ser resolvido pelo formatter).
> 3. "Não sabia desse padrão, obrigado! Troquei pelo `ErroApp` em a1b2c3 e vi que o mesmo acontecia em `curtidas.ts`, corrigi lá também."
> 4. Explicar o motivo com respeito e abertura: "Pensei nisso, mas usei X porque Y. Se você vê algum problema que eu não considerei, troco sem problema."
> 5. Porque o revisor consegue entender tudo, prestar atenção nos detalhes e responder rápido; PRs grandes cansam e são aprovados sem leitura de verdade.

## Me teste

> [!question]- Em que ordem de importância olhar um PR?
> Se funciona (incluindo erros e bordas), se é seguro, se o desenho faz sentido, se é fácil de manter e, por último, estilo.

> [!question]- O que torna um comentário de revisão útil?
> Ser específico, explicar o porquê, sugerir um caminho e indicar a importância (bloqueante, sugestão, pergunta, detalhe).

> [!question]- Como receber uma revisão de forma profissional?
> Entendendo que é sobre o código, agradecendo, perguntando o que não entendeu, argumentando quando houver motivo e respondendo a cada comentário.

> [!question]- Por que revisar o próprio diff antes de pedir revisão, como em [[Revisão de Código Gerado por IA]]?
> Pra pegar os problemas óbvios você mesmo, poupando o tempo do revisor e deixando a revisão focar no que importa.

> [!question]+ Qual destes comentários de revisão é o melhor?
> - a) "Código confuso."
> - b) "Você não sabe usar async?"
> - c) "[bloqueante] Falta `await` no `prisma.bloqueio.create`, então o erro P2002 escapa do try/catch. Sugiro adicionar o await e um teste do caso repetido."
> - d) "Eu faria tudo diferente."
>
> > [!check]- Resposta
> > **c)** É específico, explica o problema, sugere o conserto e indica a importância, sem atacar a pessoa.

## Conexões

**Antes:** [[Escrita Técnica]], [[GitHub e Pull Requests]] · **Depois:** [[Feedback e Trabalho em Equipe]] · **Relacionados:** [[Revisão de Código Gerado por IA]], [[Code Smells e Refatoração]], [[Ler Código de Outras Pessoas]]
