---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[LLMs]]"
proximo: "[[Assistentes de Código]]"
relacionados:
  - "[[Auditoria de Dependências]]"
  - "[[Ler Documentação]]"
  - "[[Testes Automatizados]]"
tags:
  - programacao/ia
nivel: escrito
revisado:
---

# Alucinações e Limites

> [!abstract] Por que isso importa
> A IA vai, com toda a confiança, sugerir um método que não existe, um parâmetro de outra versão, um pacote do npm que nunca foi publicado, ou citar uma "regra" da documentação que ela inventou. Isso se chama **alucinação**, e não é um defeito raro: é consequência direta de como os modelos funcionam ([[LLMs]]). Saber reconhecer e conferir é o que separa quem acelera com IA de quem perde uma tarde atrás de um bug que a IA criou.

**Ao final, você consegue:**
- reconhecer os tipos mais comuns de alucinação em código;
- conferir rapidamente uma sugestão na fonte certa;
- reduzir alucinações dando contexto e pedindo verificação.

## O colega que nunca diz "não sei"

O gancho: imagine um colega brilhante, que leu tudo, explica bem e escreve rápido, mas com um defeito: **ele nunca diz "não sei"**. Quando não lembra, completa com o que parece certo, no mesmo tom confiante. A maior parte do que ele fala está certa, então você confia; e é justamente por isso que o erro passa. Com esse colega, a regra é simples: **o que for fato exato, você confere**.

## Os tipos que mais aparecem

| Alucinação | Exemplo | Como pega |
|---|---|---|
| **API inventada** | `array.groupByKey("rank")` | a função não existe; o TypeScript reclama ou dá erro na hora de rodar |
| **parâmetro de outra versão** | opção do Express 4 num projeto Express 5 | a documentação da versão instalada |
| **pacote que não existe** | `npm install express-auto-validator` | a página do pacote no npm |
| **comportamento inventado** | "o Postgres cria índice em toda chave estrangeira" (não cria) | a documentação oficial |
| **citação falsa** | "segundo a documentação do React, você deve..." | a página citada |
| **teste que testa nada** | um teste que passa sempre, porque compara o mock consigo mesmo | rodar o teste com o código quebrado de propósito |

O pacote inexistente tem um risco a mais: alguém mal-intencionado pode **publicar** um pacote com aquele nome, que a IA costuma sugerir, recheado de código malicioso. Antes de instalar algo que a IA sugeriu, confira se o pacote existe, quem publica, quantos downloads tem e se é o que você esperava ([[Auditoria de Dependências]]).

## Conferindo rápido

Pra cada sugestão, pergunte: **isso é um padrão ou um fato?**
- **Padrão** (a estrutura de um teste, como organizar um service): avalie pela lógica e pelos testes.
- **Fato** (o nome de um método, uma opção de configuração, o comportamento de uma biblioteca): confira na fonte.

As fontes, da melhor pra pior:
1. **O próprio projeto**: o tipo no TypeScript (passe o mouse, `Ctrl+clique` pra ir à definição), os testes rodando, o erro do compilador.
2. **A documentação oficial da versão que você usa** ([[Ler Documentação]]).
3. **O código-fonte** da biblioteca (no `node_modules` ou no GitHub).
4. Discussões (issues, fóruns), com data recente.

O TypeScript é um detector de alucinação gratuito: uma função inventada quase sempre vira um erro vermelho. Desligar a checagem (`any`, `// @ts-ignore`) pra "fazer passar" o código da IA é jogar fora esse detector.

## Diminuindo as alucinações

- **Dê o contexto**: cole o trecho da documentação, o tipo, a versão (`"usamos Express 5 e Zod 4"`). O modelo inventa menos quando a resposta está na frente dele.
- **Peça a fonte e a incerteza**: "se não tiver certeza de que esse método existe, diga". Funciona melhor do que parece.
- **Peça que ele confira**: agentes que rodam comandos podem rodar o teste, o `tsc` ou abrir a documentação antes de responder ([[Agentes de Código]]).
- **Teste**: um teste que falha quando o código está errado é a rede de segurança definitiva ([[Testes Automatizados]]).

> [!warning] Erro comum
> Perguntar à própria IA "isso está certo?" e aceitar o "sim". O mesmo modelo que inventou tende a confirmar o que inventou, com a mesma confiança. Verificação é na **fonte externa** (compilador, testes, documentação), não na opinião do modelo.

## Os limites, além da alucinação

- **Data de corte**: o modelo não conhece o que saiu depois do treino.
- **Não sabe do seu projeto** o que não está no contexto: as regras do time, a decisão tomada na reunião, o bug conhecido.
- **Raciocínio longo pode desviar**: em tarefas grandes, um erro no começo contamina o resto. Divida em passos e confira cada um ([[Planejar Antes de Codar]]).
- **Ele concorda demais**: tende a seguir a premissa da pergunta. "Por que este código é lento?" pode render uma explicação convincente pra um código que nem é lento.

## Resumo

- A IA é o colega que nunca diz "não sei": a maior parte está certa, e por isso o erro passa.
- Alucinações comuns: API inventada, parâmetro de outra versão, pacote inexistente, citação falsa, teste vazio.
- Padrão se avalia pela lógica e pelos testes; fato se confere na fonte (tipos, documentação, código-fonte).
- Reduza dando contexto, pedindo a incerteza e deixando o agente rodar compilador e testes.
- Nunca use a própria IA como verificadora; não instale pacote sugerido sem conferir.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/alucinacoes`, porque o objetivo é provocar e caçar erros, não produzir código útil.

**Desafio (40 min).** Seja o caçador: peça a um assistente de IA, sem dar documentação, cinco coisas de bibliotecas que você usa (por exemplo: "como configurar rate limit por usuário no `express-rate-limit`", "como validar um CPF com o Zod 4", "qual opção do Prisma faz soft delete automático", "o que o `useTransition` do React retorna", "qual pacote do npm valida CNPJ"). Pra cada resposta, confira na fonte oficial e classifique: certa, desatualizada ou inventada.

> [!todo] Pronto quando
> - as cinco respostas estão anotadas em `~/lab/alucinacoes/caca.md`, cada uma com o link da fonte que confirmou ou desmentiu;
> - pelo menos um caso de erro (desatualizado ou inventado) foi encontrado e explicado;
> - você refez as perguntas que erraram, colando o trecho da documentação, e comparou as respostas;
> - os pacotes sugeridos foram conferidos no npm (existe? quem publica? downloads?).

> [!tip]- Dica
> Perguntas sobre opções específicas e versões recentes são as mais férteis pra achar erros. O Prisma, por exemplo, não tem uma opção pronta de soft delete: é feito com extensões ou filtros. Pra os pacotes, a página `npmjs.com/package/<nome>` mostra o publicador, a última versão e os downloads semanais.

> [!success]- Solução
> Um registro típico:
> ```md
> ## 3. Soft delete automático no Prisma
> Resposta da IA: "use `softDelete: true` no model".
> Fonte: docs do Prisma (Client extensions / middleware) → essa opção NÃO existe.
> Classificação: INVENTADA (nome plausível).
> Com a doc no contexto: a IA sugeriu uma Client extension que filtra `deletedAt: null`. Certo.
> ```
> O erro mais comum é parar no primeiro "parece certo" e não abrir a fonte; a resposta inventada costuma ser justamente a mais convincente.

## Me teste

> [!question]- O que é uma alucinação de um LLM?
> Uma resposta que soa plausível e confiante, mas é falsa ou inventada, como um método inexistente ou um comportamento que a biblioteca não tem.

> [!question]- Qual a diferença entre conferir um "padrão" e um "fato" sugerido pela IA?
> Padrões se avaliam pela lógica e pelos testes; fatos exatos (nomes, opções, versões) se conferem na fonte oficial.

> [!question]- Por que um pacote inexistente sugerido pela IA é um risco de segurança?
> Porque alguém pode publicar um pacote malicioso com aquele nome; quem instala sem conferir executa código de um desconhecido.

> [!question]- Como o modelo de "próximo token mais provável", de [[LLMs]], explica as alucinações?
> O modelo gera o que é mais provável pelo padrão, sem conferir se existe; um nome plausível é provável mesmo quando é falso.

> [!question]+ A IA sugeriu um método e o TypeScript sublinhou de vermelho dizendo que ele não existe. O que fazer?
> - a) Adicionar `// @ts-ignore` e seguir
> - b) Perguntar à IA se o método existe e aceitar a resposta
> - c) Conferir na documentação da versão instalada e usar o método certo
> - d) Atualizar todas as dependências pra última versão
>
> > [!check]- Resposta
> > **c)** O erro do compilador é a pista; a fonte resolve. Ignorar o erro (a) esconde a alucinação, e a IA (b) tende a confirmar o que inventou.

## Conexões

**Antes:** [[LLMs]] · **Depois:** [[Assistentes de Código]] · **Relacionados:** [[Auditoria de Dependências]], [[Ler Documentação]], [[Testes Automatizados]]
