---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Hierarquia de Memória]]"
  - "[[CPU e Execução de Instruções]]"
proximo: "[[Lexer, Parser e AST]]"
relacionados:
  - "[[Configurando um Projeto TypeScript]]"
  - "[[Node.js]]"
  - "[[C para Quem Sabe TypeScript]]"
tags:
  - programacao/compiladores
nivel: escrito
revisado:
---

# Compilação e Interpretação

> [!abstract] Por que isso importa
> A CPU só entende instruções de máquina ([[CPU e Execução de Instruções]]), mas você escreve TypeScript. Alguém precisa traduzir, e há jeitos bem diferentes de fazer isso: tudo antes (C, Go, Rust), na hora (Python, PHP clássico), ou um meio-termo esperto que aprende enquanto roda (o JavaScript do V8). Entender isso explica por que o `tsc` não deixa o código mais rápido, o que um "aquecimento" faz com a performance do Node e por que um binário de Go roda sem instalar nada.

**Ao final, você consegue:**
- distinguir compilação antecipada, interpretação e bytecode com máquina virtual;
- explicar o JIT e por que o JavaScript é rápido apesar de "interpretado";
- situar o que o `tsc`, o `esbuild` e o V8 fazem com o seu código.

## O tradutor de livro e o intérprete simultâneo

O gancho:
- **Compilar** é contratar um **tradutor de livro**: ele traduz a obra inteira antes, com calma, revisando. Depois, qualquer pessoa lê a tradução rapidinho, sem o tradutor por perto. Mas se mudar uma vírgula do original, traduz de novo.
- **Interpretar** é um **intérprete simultâneo** numa palestra: traduz frase por frase enquanto o palestrante fala. Começa na hora e se adapta, mas cada frase passa pelo intérprete, sempre.
- O **JIT** é um intérprete simultâneo que **percebe** que o palestrante repete muito certas frases, e escreve a tradução delas num papel pra ler direto da próxima vez.

## Os três modelos

**Compilação antecipada (AOT)**: o compilador traduz todo o código-fonte pra código de máquina **antes** de rodar, gerando um executável. C, C++, Go, Rust.
- Prós: execução rápida; o compilador pode otimizar com calma; o executável roda sem o compilador instalado.
- Contras: compilar leva tempo; o binário é pra uma arquitetura e um sistema específicos (x86 Linux, ARM macOS).

**Interpretação**: um programa (o interpretador) lê o código e executa cada parte **na hora**. Shell scripts, Python e PHP, de forma simplificada.
- Prós: roda imediatamente; o mesmo código roda onde houver interpretador.
- Contras: mais lento; erros só aparecem quando a linha é executada.

**Bytecode e máquina virtual**: o código é compilado pra uma linguagem intermediária, o **bytecode**, que uma **máquina virtual** executa. Java (JVM), C# (.NET), e por dentro também o Python e o PHP.
- Compila uma vez e roda em qualquer lugar com a máquina virtual.

## O JIT: como o JavaScript ficou rápido

O V8 (motor do Chrome e do Node) combina tudo isso:

```text
código JS ─▶ parser ─▶ AST ─▶ bytecode ─▶ interpretador (Ignition): começa a rodar na hora
                                              │ observa: "esta função roda milhares de vezes,
                                              │           sempre com números inteiros"
                                              ▼
                                  compilador otimizador (TurboFan): gera código de máquina
                                  especializado pra esse caso → muito mais rápido
                                              │ se a suposição quebrar (chegou uma string!)
                                              ▼
                                  "desotimiza" e volta pro bytecode
```

Isso é **compilação just-in-time (JIT)**: compilar durante a execução, só o que vale a pena, usando informações reais de como o código está sendo usado. Consequências práticas:
- O Node fica mais rápido depois de rodar um pouco: o **aquecimento**. Por isso, ao medir performance, descarte as primeiras execuções ([[Profiling]]).
- Funções chamadas sempre com os **mesmos tipos** são otimizadas melhor. Uma função que recebe às vezes número, às vezes texto, às vezes objeto, impede a otimização.

## E o TypeScript?

O `tsc` é um **transpilador**: traduz TypeScript pra **JavaScript**, outra linguagem de alto nível, não pra código de máquina. Ele confere os tipos e os **apaga** ([[Configurando um Projeto TypeScript]]):

```ts
function dobro(n: number): number { return n * 2; }   // TypeScript
function dobro(n) { return n * 2; }                   // o que o Node recebe
```

Os tipos não chegam ao V8 e não deixam o código mais rápido; servem pra pegar erros antes. Ferramentas como o `esbuild` e o `tsx` (e o próprio Node mais recente) só **removem** os tipos, sem conferir, e por isso são tão mais rápidas que o `tsc`: a conferência fica pro editor e pro CI.

> [!warning] Erro comum
> Achar que "linguagem compilada" e "linguagem interpretada" são propriedades da linguagem. São propriedades da **implementação**: o JavaScript já foi puramente interpretado e hoje é compilado por JIT; o Python tem o CPython (bytecode interpretado) e o PyPy (JIT); o PHP ganhou um JIT na versão 8. Responda pela implementação: "o V8 compila JavaScript com JIT".

## Resumo

- Compilar é o tradutor do livro (tudo antes, rápido depois); interpretar é o intérprete simultâneo.
- AOT (C, Go, Rust) gera executáveis por arquitetura; interpretadores rodam na hora, mais devagar.
- Bytecode + máquina virtual (JVM, .NET) compila uma vez pra uma linguagem intermediária.
- O V8 faz JIT: interpreta bytecode, observa e compila o código quente; aquece com o uso; tipos estáveis ajudam.
- O `tsc` transpila TS pra JS e apaga os tipos; compilado ou interpretado é da implementação, não da linguagem.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Classifique como compilação antecipada, interpretação ou bytecode com máquina virtual: (a) um programa em Go; (b) um script Bash; (c) um programa em Java; (d) um programa em C.
2. Por que um binário de Go pode ser copiado pra um servidor Linux e rodar sem instalar nada, mas um app Node precisa do Node instalado?
3. Você mede uma função no Node: a primeira execução leva 8 ms; da centésima em diante, 0,2 ms. Por quê?
4. Por que os tipos do TypeScript não deixam o código mais rápido?
5. Por que o `tsx` roda arquivos TypeScript tão mais rápido que o `tsc` compila o projeto inteiro?

> [!success]- Gabarito
> 1. (a) compilação antecipada; (b) interpretação; (c) bytecode com máquina virtual (com JIT); (d) compilação antecipada.
> 2. Porque o Go gera código de máquina pro sistema e a arquitetura do servidor, com o necessário embutido; o código JavaScript precisa do V8 (dentro do Node) pra ser traduzido e executado.
> 3. É o aquecimento do JIT: no começo, a função roda no interpretador; depois de muitas chamadas, o compilador otimizador gera código de máquina especializado.
> 4. Porque o `tsc` os apaga; o V8 recebe JavaScript puro e não sabe que os tipos existiram.
> 5. Porque o `tsx` só remove os tipos, arquivo por arquivo, sem conferi-los; o `tsc` analisa o projeto inteiro pra checar os tipos.

## Me teste

> [!question]- Qual a diferença entre compilar e interpretar?
> Compilar traduz o programa inteiro pra outra forma (como código de máquina) antes de rodar; interpretar executa o código-fonte (ou bytecode) parte por parte, na hora.

> [!question]- O que é compilação JIT?
> Compilar pra código de máquina durante a execução, só as partes mais usadas, com base no comportamento observado.

> [!question]- O que o `tsc` produz?
> JavaScript, com as anotações de tipo removidas, depois de conferir os tipos.

> [!question]- Relacionando com [[CPU e Execução de Instruções]]: por que um executável compilado pra x86-64 não roda num processador ARM?
> Porque o código de máquina é feito das instruções de uma arquitetura específica; o ARM não entende as instruções do x86.

> [!question]+ Por que uma função JavaScript chamada sempre com números é otimizada melhor do que uma chamada com números, textos e objetos misturados?
> - a) Porque números ocupam menos memória
> - b) Porque o JIT gera código especializado pros tipos que observa; tipos variados impedem a especialização
> - c) Porque o TypeScript otimiza números
> - d) Porque o garbage collector ignora números
>
> > [!check]- Resposta
> > **b)** O compilador otimizador do V8 aposta no que viu; quando os tipos mudam, ele precisa de código genérico ou desotimiza.

## Conexões

**Antes:** [[Hierarquia de Memória]], [[CPU e Execução de Instruções]] · **Depois:** [[Lexer, Parser e AST]] · **Relacionados:** [[Configurando um Projeto TypeScript]], [[Node.js]], [[C para Quem Sabe TypeScript]]
