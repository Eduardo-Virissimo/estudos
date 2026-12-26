---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Feedback e Trabalho em Equipe]]"
  - "[[Debugging]]"
proximo: "[[Gestão de Tempo]]"
relacionados:
  - "[[Lógica de Programação]]"
  - "[[Reconhecer o Padrão do Problema]]"
  - "[[Divide and Conquer]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Resolução de Problemas

> [!abstract] Por que isso importa
> Linguagens e frameworks mudam; a habilidade de pegar um problema mal definido, entender o que realmente está sendo pedido, quebrar em partes e resolver com método não muda. É o que entrevistadores testam no live coding, o que separa quem "se vira" de quem trava, e o que faz alguém crescer de júnior pra pleno. E a parte mais subestimada: **questionar a primeira conclusão**, porque a primeira ideia é muitas vezes a errada.

**Ao final, você consegue:**
- entender o problema antes de resolver: o que é pedido, entradas, saídas, restrições;
- quebrar um problema grande em partes pequenas e resolvê-las em ordem;
- desconfiar das próprias conclusões e testá-las antes de agir.

## O detetive

O gancho: um bom **detetive** não prende o primeiro suspeito que aparece. Ele junta as pistas, levanta hipóteses, procura o que **contradiz** cada uma, e só então conclui. O detetive ruim decide quem é o culpado no começo e passa o resto do tempo procurando provas de que estava certo. Em programação, o "primeiro suspeito" é a primeira explicação que surge na sua cabeça, e é tentador parar nela.

## As quatro etapas

Um método clássico (de George Pólya, pra problemas de matemática) funciona igualmente bem pra bugs, features e exercícios:

**1. Entender o problema**
- O que exatamente é pedido? Reescreva com as suas palavras.
- Quais são as entradas, as saídas e as restrições?
- Faça um exemplo à mão, e um caso de borda (vazio, um só, muito grande).
- O que eu **não** sei? Pergunte agora ([[Como Fazer Boas Perguntas]]).

**2. Planejar**
- Já vi um problema parecido? ([[Reconhecer o Padrão do Problema]])
- Dá pra **quebrar** em partes menores e independentes? ([[Divide and Conquer]])
- Dá pra resolver uma **versão mais simples** primeiro (sem o filtro, com dados fixos, com 2 jogadores)?

**3. Executar**
- Uma parte de cada vez, verificando cada uma antes da próxima.
- Se travar numa parte, volte ao plano: talvez a quebra estava errada.

**4. Revisar**
- Funciona nos exemplos e nos casos de borda?
- Dá pra simplificar? Aprendi algo que serve pra próxima vez?

## Quebrar o problema

"Fazer o sistema de recomendação de duplas" é grande demais pra começar. Quebrado:

```text
recomendar duplas
├── buscar candidatos (mesmo jogo, mesma região)          ← dá pra fazer hoje
├── calcular a afinidade entre dois jogadores
│   ├── afinidade de rank
│   ├── afinidade de horários
│   └── afinidade de jogos em comum
├── ordenar os candidatos pela afinidade
└── excluir bloqueados e já curtidos
```

Cada folha é pequena, testável e tem um "pronto" claro. Quando a árvore está boa, o problema grande vira uma lista de tarefas pequenas ([[Lógica de Programação]]).

## Desconfiar da primeira conclusão

Armadilhas comuns do raciocínio:
- **Viés de confirmação**: procurar só o que confirma a hipótese. Pergunte: "o que eu esperaria ver se eu estivesse **errado**?", e procure isso.
- **Correlação não é causa**: "o erro começou depois do deploy de terça" não prova que foi o deploy; algo mais pode ter mudado na terça.
- **"Funcionou uma vez"**: um teste manual que passou não prova que o problema acabou. Reproduza o caso que falhava.
- **Ancoragem**: a primeira estimativa ou explicação "gruda". Force-se a listar pelo menos duas alternativas.

E um hábito: **explique o problema em voz alta** (pra um colega, pra um patinho de borracha). Ao verbalizar cada passo, você nota a suposição que estava escondida ([[Debugging]]).

> [!warning] Erro comum
> Começar a codar no segundo em que lê o problema. Vinte minutos depois, você percebe que resolveu outra coisa, ou que a abordagem não serve pros casos de borda, e recomeça. Cinco minutos entendendo e planejando (exemplos à mão, partes, caso simples) economizam muito mais do que custam, e é exatamente o que o entrevistador quer ver no live coding.

## Resumo

- Seja o detetive: junte pistas, levante hipóteses, procure o que contradiz cada uma.
- Entender, planejar, executar, revisar; entender inclui exemplos à mão e casos de borda.
- Quebre o problema numa árvore até cada folha ser pequena e testável; resolva uma versão simples primeiro.
- Cuidado com viés de confirmação, correlação × causa, "funcionou uma vez" e ancoragem.
- Explique em voz alta; não comece a codar antes de entender.

## Pratique

**Onde fazer:** no papel, ou num arquivo `problemas.md` em `~/lab/soft-skills`.

**Desafio (40 min).** Aplique o método completo a um problema de verdade: "jogadores reclamam que a busca de duplas às vezes mostra gente que eles já bloquearam". Sem código: escreva o entendimento (o que é pedido, exemplos, bordas, perguntas), pelo menos três hipóteses de causa com o experimento que confirmaria ou descartaria cada uma, e a árvore de tarefas pra resolver.

> [!todo] Pronto quando
> - o entendimento tem um exemplo concreto (quem bloqueou quem, o que apareceu) e pelo menos dois casos de borda;
> - há três hipóteses diferentes, cada uma com "o que eu veria se fosse isso" e um experimento;
> - a árvore de tarefas tem folhas pequenas, cada uma com um "pronto" verificável;
> - você listou o que precisaria perguntar antes de começar.

> [!tip]- Dica
> Pense em todos os lugares por onde um bloqueio precisa passar: a busca, o cache da busca, o bloqueio nos dois sentidos (quem bloqueou e quem foi bloqueado), e o "às vezes" do relato. "Às vezes" é uma pista forte.

> [!success]- Solução
> ```md
> ## Entendimento
> Ana bloqueou Mid_or_Feed ontem; hoje ele apareceu na busca dela. Bordas: bloqueio feito há segundos;
> bloqueio no sentido contrário (ele bloqueou Ana: ela deveria vê-lo?). Pergunta: o bloqueio deve valer nos dois sentidos?
>
> ## Hipóteses
> 1. Cache da busca (Redis, 10 min) não é invalidado ao bloquear → o "às vezes" bate.
>    Veria: o bloqueado some depois de 10 min. Experimento: bloquear e buscar de novo antes e depois de 10 min.
> 2. A consulta filtra só "eu bloqueei", não "me bloquearam". Experimento: ler a query e testar o sentido contrário.
> 3. Paginação: a página 2 vem de outra consulta sem o filtro. Experimento: buscar com muitos resultados.
>
> ## Tarefas
> - teste que reproduz (bloquear → buscar → não pode aparecer), nos dois sentidos
> - corrigir o filtro na consulta · invalidar o cache ao bloquear · teste da paginação
> ```
> O erro mais comum é parar na primeira hipótese ("é o cache") e corrigir só ela, deixando o problema do sentido contrário para o próximo relato.

## Me teste

> [!question]- Quais as quatro etapas do método de resolução de problemas?
> Entender o problema, planejar, executar e revisar.

> [!question]- O que fazer na etapa de entender, antes de qualquer código?
> Reescrever o problema com as próprias palavras, identificar entradas, saídas e restrições, fazer exemplos à mão e casos de borda, e listar o que não se sabe.

> [!question]- O que é viés de confirmação, e como combatê-lo?
> A tendência de procurar só o que confirma a hipótese; combate-se perguntando o que se veria se ela estivesse errada e procurando isso.

> [!question]- Como [[Divide and Conquer]] aparece na resolução de problemas do dia a dia?
> Quebrando um problema grande em partes menores e independentes, resolvendo cada uma e juntando os resultados.

> [!question]+ Um erro começou a aparecer logo depois do deploy de terça. O que concluir?
> - a) Com certeza foi o deploy; reverta e pronto
> - b) O deploy é um bom suspeito, mas é preciso confirmar: o que mais mudou na terça, e o erro some ao reverter num ambiente de teste?
> - c) Não tem relação nenhuma
> - d) Esperar o erro sumir sozinho
>
> > [!check]- Resposta
> > **b)** Correlação no tempo não prova causa. A hipótese é boa, mas precisa de um experimento antes de virar conclusão.

## Conexões

**Antes:** [[Feedback e Trabalho em Equipe]], [[Debugging]] · **Depois:** [[Gestão de Tempo]] · **Relacionados:** [[Lógica de Programação]], [[Reconhecer o Padrão do Problema]], [[Divide and Conquer]]
