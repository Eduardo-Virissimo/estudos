---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Filas e Jobs no Laravel]]"
proximo: "[[Alucinações e Limites]]"
relacionados:
  - "[[Probabilidade e Estatística]]"
  - "[[Assistentes de Código]]"
  - "[[Context Engineering]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# LLMs

> [!abstract] Por que isso importa
> Você vai usar modelos de linguagem (LLMs) todo dia: no editor, no terminal, na revisão de PR. Quem entende **como** eles funcionam usa muito melhor: sabe por que a IA acerta um padrão comum de primeira e inventa uma função que não existe, por que "esquece" o começo de uma conversa longa, e por que dar contexto muda tudo. Não é preciso saber a matemática; é preciso o modelo mental certo.

**Ao final, você consegue:**
- explicar o que um LLM faz: prever o próximo token;
- explicar tokens, janela de contexto e por que o modelo "não lembra" entre conversas;
- prever onde a IA tende a acertar e onde tende a errar.

## O autocompletar que leu a internet

O gancho: o teclado do celular sugere a próxima palavra com base no que você costuma escrever. Um LLM é esse **autocompletar**, só que treinado com uma quantidade absurda de texto (livros, sites, código de repositórios públicos) e com um "cérebro" enorme pra perceber padrões. Ele não consulta um banco de fatos: ele continua o texto da forma **mais provável**, dado tudo que leu. Quando o padrão é comum ("como fazer um `map` em JavaScript"), a continuação provável é a certa. Quando é raro ou não existe, a continuação provável **soa** certa, mas pode ser inventada.

## Tokens: as peças do texto

O modelo não lê letras nem palavras: lê **tokens**, pedaços de texto de tamanho variável. Em inglês, um token tem em média uns 4 caracteres; em português, palavras se partem mais. `function` pode ser um token; `desestruturação` pode virar três ou quatro.

Tokens importam porque:
- o **preço** das APIs é por token (de entrada e de saída) ([[API de LLMs]]);
- o **limite** do que cabe numa conversa é medido em tokens;
- o modelo gera **um token por vez**, cada um escolhido olhando tudo que veio antes.

## Como uma resposta nasce

```text
entrada: "export function somar(a: number, b: number) {"
o modelo calcula a probabilidade de cada próximo token possível:
   "\n  return"  → 0,91
   "\n  const"   → 0,05
   ...
escolhe um, acrescenta ao texto, e repete, token por token, até decidir parar
```

Daí vêm três propriedades práticas:
1. **A resposta é gerada, não recuperada.** O modelo não "procura" a resposta; ele a escreve. Fatos raros, versões recentes de bibliotecas e detalhes exatos (o nome de um parâmetro) são onde ele mais erra ([[Alucinações e Limites]]).
2. **Há variação.** A escolha do próximo token tem um componente de sorteio: a mesma pergunta pode ter respostas diferentes.
3. **O texto anterior guia tudo.** Tudo que está na conversa influencia cada token: as suas instruções, os arquivos colados, os exemplos. Mude o contexto e a resposta muda ([[Prompt Engineering]]).

Os modelos atuais também "pensam" antes de responder: geram um raciocínio interno, que não aparece (ou aparece resumido), e só então a resposta. Isso melhora muito tarefas de várias etapas, como depurar ou planejar.

## Janela de contexto: a memória de trabalho

A **janela de contexto** é o quanto de texto o modelo enxerga de uma vez: as instruções, a conversa inteira, os arquivos lidos e a própria resposta. Os modelos atuais aceitam centenas de milhares (até milhões) de tokens, o que cabe um projeto pequeno inteiro.

Mas:
- **O modelo não tem memória entre conversas.** Cada conversa começa do zero. A "memória" de um assistente é texto que a ferramenta coloca de volta no contexto (um arquivo de regras, um resumo).
- **Mais contexto não é sempre melhor.** Muito texto irrelevante dilui a atenção, e informações importantes no meio de um contexto enorme podem ser menos aproveitadas. Escolher o que entra é uma habilidade ([[Context Engineering]]).
- **O modelo sabe até uma data.** O treino tem uma data de corte; o que saiu depois (uma versão nova de biblioteca, uma API que mudou), ele não sabe, a não ser que você coloque no contexto.

> [!warning] Erro comum
> Tratar a IA como um **buscador** ou uma **calculadora**: perguntar "qual a assinatura do método X na versão 5 da biblioteca Y" e confiar. O LLM é ótimo em entender, explicar, transformar e escrever código em padrões conhecidos; é fraco em fatos exatos e raros. Pra fatos, use a documentação oficial (ou coloque a documentação no contexto); pra contas exatas, peça que ele escreva e rode código.

## Onde acerta e onde erra

| Tende a acertar | Tende a errar |
|---|---|
| padrões comuns (CRUD, testes, regex conhecida, SQL comum) | APIs raras, versões recentes, detalhes exatos |
| explicar código e mensagens de erro | contas longas "de cabeça" |
| transformar (traduzir, refatorar, converter formatos) | regras do **seu** projeto que ele não viu |
| rascunhos, nomes, variações | saber quando não sabe (ele raramente diz "não sei" sozinho) |

## Resumo

- Um LLM é o autocompletar que leu a internet: continua o texto da forma mais provável, token por token.
- Tokens são as peças do texto; preço e limite são medidos em tokens.
- A resposta é gerada, não recuperada: padrões comuns saem certos, fatos raros podem ser inventados.
- A janela de contexto é a memória de trabalho; entre conversas, não há memória; o treino tem data de corte.
- Use a IA pra entender, transformar e rascunhar; confira fatos na fonte.

## Pratique

**Onde fazer:** no papel ou de cabeça, com um assistente de IA aberto pra testar; não sobra código.

### Exercícios

1. Peça a um assistente a mesma pergunta aberta três vezes ("sugira um nome pra uma função que agrupa jogadores por rank"). As respostas foram iguais? Por quê?
2. Pergunte sobre uma biblioteca muito popular e sobre uma bem obscura (com poucos usuários). Compare a confiança das respostas com o que diz a documentação.
3. Por que um assistente não lembra, numa conversa nova, o que você combinou ontem? Como as ferramentas contornam isso?
4. Classifique como "boa tarefa" ou "cuidado" pra um LLM: (a) explicar um stack trace; (b) dizer a versão exata mais recente de um pacote; (c) converter um JSON em interface TypeScript; (d) somar 300 valores de uma planilha de cabeça.
5. Explique, com o modelo de "próximo token mais provável", por que a IA às vezes inventa uma função com um nome plausível.

> [!success]- Gabarito
> 1. Provavelmente não: a escolha do próximo token tem um componente de sorteio, então perguntas abertas variam.
> 2. Na popular, a resposta tende a bater com a documentação; na obscura, pode vir com a mesma confiança, mas com detalhes inventados ou desatualizados.
> 3. Porque cada conversa começa com o contexto vazio; as ferramentas colocam de volta no contexto arquivos de regras, memórias salvas ou resumos.
> 4. (a) boa; (b) cuidado (data de corte e fato exato); (c) boa; (d) cuidado (peça pra escrever e rodar código).
> 5. Porque o modelo gera o nome que mais "parece" certo pelo padrão (por exemplo, `getUserById` existindo, `getUserByEmail` soa plausível); ele não confere se a função existe.

## Me teste

> [!question]- O que um LLM faz, em uma frase?
> Gera texto prevendo, a cada passo, o próximo token mais provável dado tudo que veio antes.

> [!question]- O que é a janela de contexto?
> O limite de tokens que o modelo consegue considerar de uma vez: instruções, conversa, arquivos e a própria resposta.

> [!question]- Por que a IA erra mais em versões recentes de bibliotecas?
> Porque o treino tem uma data de corte; o que mudou depois não está no que ela aprendeu, a não ser que esteja no contexto.

> [!question]- Por que o modelo mental de "gerar" (e não "buscar") importa pra usar IA no dia a dia?
> Porque explica por que respostas sobre padrões comuns são confiáveis e fatos raros precisam ser conferidos na documentação.

> [!question]+ Qual destas tarefas é a menos confiável pra pedir a um LLM sem conferir?
> - a) Explicar o que um trecho de código faz
> - b) Dizer o nome exato de um parâmetro de uma biblioteca lançada no mês passado
> - c) Converter um objeto JavaScript em JSON
> - d) Sugerir nomes de variáveis
>
> > [!check]- Resposta
> > **b)** É um fato exato e provavelmente posterior ao treino; a resposta pode soar certa e estar inventada.

## Conexões

**Antes:** [[Filas e Jobs no Laravel]] · **Depois:** [[Alucinações e Limites]] · **Relacionados:** [[Probabilidade e Estatística]], [[Assistentes de Código]], [[Context Engineering]]
