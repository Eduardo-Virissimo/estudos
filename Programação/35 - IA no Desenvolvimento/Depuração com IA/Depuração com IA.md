---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Revisão de Código Gerado por IA]]"
  - "[[Debugging]]"
proximo: "[[Agentes de Código]]"
relacionados:
  - "[[Ler Mensagens de Erro]]"
  - "[[Logs]]"
  - "[[Como Fazer Boas Perguntas]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Depuração com IA

> [!abstract] Por que isso importa
> A IA é ótima pra depurar: lê stack traces enormes em segundos, conhece as causas comuns de quase todo erro de biblioteca popular e propõe hipóteses que você não tinha pensado. Mas também é ótima em propor um **conserto que esconde o sintoma** sem achar a causa, com toda a confiança. Usada como parceira no método de depuração (e não como uma máquina de "conserta aí"), ela encurta horas de investigação.

**Ao final, você consegue:**
- dar à IA o contexto completo de um bug;
- usar a IA pra gerar hipóteses e experimentos, não só consertos;
- reconhecer um conserto que esconde o sintoma.

## O médico e a dor de cabeça

O gancho: você chega no médico com dor de cabeça. Um médico ruim receita um analgésico e te manda pra casa: a dor passa, a causa continua. Um médico bom pergunta há quanto tempo, se tem febre, o que mudou, pede um exame, e só então trata a **causa**. A IA, se você só disser "dá erro", vai receitar o analgésico: um `try/catch`, um `?.`, um `as any`. Seu papel é fazer ela agir como o médico bom.

## O contexto de um bom pedido de ajuda

É o mesmo de uma boa pergunta pra uma pessoa ([[Como Fazer Boas Perguntas]]):

```text
1. O que você esperava e o que aconteceu
2. A mensagem de erro COMPLETA e o stack trace (não só a última linha)
3. O código relevante (a função, a rota, o teste)
4. Como reproduzir (o comando, a requisição, os dados)
5. O que mudou recentemente (deploy, dependência atualizada, migração)
6. O que você já tentou e o resultado
```

```text
Esperado: POST /curtidas cria a curtida e devolve 201.
Aconteceu: 500 só quando o jogador já tem um match com o outro.
Erro: PrismaClientKnownRequestError P2002, Unique constraint failed on (jogador_a_id, jogador_b_id)
      at criarMatch (src/services/matches.ts:41) ← at curtir (src/services/curtidas.ts:28)
Código: [services/curtidas.ts e matches.ts]
Reproduz: Ana curte Sova, Sova curte Ana (match criado), Ana descurte e curte de novo.
Mudou: ontem adicionamos "descurtir".
Já tentei: nada ainda.
```

Com isso, a IA tem como raciocinar sobre a causa (o "descurtir" não remove o match, e curtir de novo tenta criar outro), não só sobre o sintoma.

## Peça hipóteses, não consertos

```text
Não corrija ainda. Liste as 3 causas mais prováveis, em ordem, e para cada uma
um experimento que confirma ou descarta (um log, uma consulta, um teste).
```

Isso coloca a IA no seu método de depuração: hipótese → experimento → conclusão ([[Debugging]]). Você roda o experimento, traz o resultado, e ela refina. Assim você **aprende** a causa, e o conserto vem com confiança.

Pra bugs difíceis, peça também um **teste que reproduz o bug**: ele falha agora, passa depois do conserto, e impede o bug de voltar.

## Os consertos que escondem o sintoma

Desconfie quando a proposta é:

| "Conserto" | O que pode estar escondendo |
|---|---|
| `try/catch` que engole o erro | a causa continua; agora em silêncio |
| `?.` ou `?? []` num valor que "nunca" deveria ser nulo | o dado chegou errado lá atrás |
| `as any`, `// @ts-ignore` | o tipo estava avisando um bug real |
| `setTimeout` ou aumentar o timeout | uma condição de corrida ou uma espera que não é feita ([[Race Condition]]) |
| desabilitar o teste que falha | o teste estava certo |
| "reinstale as dependências" de primeira | pode ser, mas sem entender por quê, volta |

A pergunta que separa um do outro: **"por que isso acontece?"**. Se você não consegue responder depois do conserto, a causa provavelmente ainda está lá.

## Com agentes

Agentes que rodam comandos podem fazer o ciclo inteiro: reproduzir, adicionar logs, rodar o teste, ler a saída, testar a hipótese ([[Agentes de Código]]). Isso é poderoso, mas o mesmo cuidado vale: peça que ele **explique a causa** antes de corrigir, e revise o diff final ([[Revisão de Código Gerado por IA]]). E retire os logs de investigação depois.

> [!warning] Erro comum
> Colar só a última linha do erro ("TypeError: Cannot read properties of undefined") e aceitar a primeira sugestão. Sem o stack trace e o código, a IA chuta a causa mais comum no mundo, que pode não ter nada a ver com o seu caso. E se a primeira sugestão não funcionou, não peça "tenta de novo" cinco vezes: volte e dê mais contexto, ou investigue um passo você mesmo.

## Resumo

- A IA pode ser o médico que só receita analgésico; faça ela investigar a causa.
- Contexto: esperado × aconteceu, erro completo com stack trace, código, como reproduzir, o que mudou, o que já tentou.
- Peça hipóteses com experimentos, não consertos; peça um teste que reproduz o bug.
- Desconfie de `try/catch` vazio, `?.`, `as any`, timeouts e testes desligados.
- Se você não sabe explicar o porquê depois do conserto, a causa ainda está lá.

## Pratique

**Onde fazer:** no papel ou de cabeça, com um assistente aberto; não sobra código.

### Exercícios

1. Pegue o último erro que você teve e escreva o pedido de ajuda com os 6 itens da nota.
2. A IA sugeriu trocar `jogador.jogos.map(...)` por `jogador.jogos?.map(...) ?? []` pra resolver um "Cannot read properties of undefined". Que pergunta você faz antes de aceitar?
3. Um teste falha às vezes sim, às vezes não. A IA sugere aumentar o timeout dele. O que pode estar sendo escondido?
4. Reescreva o pedido "conserta esse erro" pra que a IA proponha hipóteses e experimentos.
5. Por que pedir um teste que reproduz o bug antes do conserto?

> [!success]- Gabarito
> 1. Resposta pessoal; confira se tem o erro completo com stack trace, o código, como reproduzir, o que mudou e o que já tentou.
> 2. "Por que `jogos` está `undefined` aqui?" Provavelmente a consulta não incluiu a relação (`include`) ou o dado veio de outra fonte; o `?.` esconderia o bug e mostraria um jogador sem jogos.
> 3. Uma condição de corrida ou uma espera que o teste não faz (uma promise sem `await`, dados compartilhados entre testes); aumentar o timeout só torna a falha mais rara.
> 4. "Não corrija ainda. Com base no erro e no código abaixo, liste as 3 causas mais prováveis e, para cada uma, um experimento que confirma ou descarta."
> 5. Pra confirmar que o bug foi entendido (o teste falha pelo motivo certo), provar que o conserto funciona (o teste passa) e impedir que o bug volte.

## Me teste

> [!question]- Que informações dar à IA pra depurar um erro?
> O esperado e o que aconteceu, o erro completo com stack trace, o código relevante, como reproduzir, o que mudou e o que já foi tentado.

> [!question]- Por que pedir hipóteses em vez de um conserto direto?
> Pra encontrar e entender a causa com experimentos, em vez de aceitar uma mudança que pode só esconder o sintoma.

> [!question]- Cite dois "consertos" que costumam esconder o sintoma.
> Um `try/catch` que engole o erro e um `?.` (ou `as any`) num valor que não deveria ser nulo; também aumentar timeouts e desligar testes.

> [!question]- Como o método de [[Debugging]] (hipótese, experimento, conclusão) muda com a IA?
> Não muda: a IA acelera as etapas, sugerindo hipóteses e experimentos, mas você continua conduzindo o método e confirmando cada conclusão.

> [!question]+ A IA propôs envolver a chamada num `try/catch` que registra o erro e segue. Os testes passaram. O que isso indica?
> - a) O bug foi resolvido
> - b) Provavelmente o erro foi escondido; ainda falta entender a causa
> - c) Os testes estão perfeitos
> - d) A IA sempre acerta com try/catch
>
> > [!check]- Resposta
> > **b)** Engolir o erro faz o sintoma sumir, não a causa. Pergunte por que a exceção acontece.

## Conexões

**Antes:** [[Revisão de Código Gerado por IA]], [[Debugging]] · **Depois:** [[Agentes de Código]] · **Relacionados:** [[Ler Mensagens de Erro]], [[Logs]], [[Como Fazer Boas Perguntas]]
