---
tipo: projeto
importancia: media
tempo: 6 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
relacionados:
  - "[[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões]]"
tags:
  - programacao/projetos
---

# Desenvolvimento de Aplicativo para Leitura e Aprendizado Interativo

> [!abstract] Por que isso importa
> Este é o projeto do Estágio 8 do [[Roadmap]]. Cada vez mais vagas pedem alguém que saiba colocar um modelo de linguagem dentro de um produto, e quase sempre o pedido é o mesmo: "responda com base nos nossos documentos, sem inventar". Este projeto é exatamente isso, aplicado a livros. Ele prova que você sabe chamar uma LLM, buscar o trecho certo e mostrar de onde a resposta saiu.

## O que você vai construir

Um app que transforma um PDF em material de estudo ativo. Você sobe um livro ou apostila que tem direito de usar, marca onde começa e termina cada capítulo, e o app gera perguntas de compreensão e flashcards por capítulo. Você também pode perguntar sobre o livro, e cada resposta cita as páginas que usou.

```text
Você: O que o autor chama de "dívida técnica"?
App:  É o custo futuro de escolher a solução mais rápida agora, em vez da mais
      limpa. O autor compara com juros: quanto mais tempo passa, mais caro
      fica corrigir. (fonte: p. 42, p. 43)
```

Por baixo, isso é **RAG** (geração com busca): o texto do PDF é cortado em pedaços, cada pedaço vira um vetor de números (embedding) e fica num banco vetorial. Na pergunta, o app busca os pedaços mais parecidos e manda só eles pro modelo, com a instrução de responder apenas com base neles. A stack é a do Matchmaking: React, API em Node e PostgreSQL, agora com a extensão pgvector pros vetores.

## Requisitos

**Obrigatórios**
- [ ] upload de PDF, processado em segundo plano (extrair texto, cortar, gerar embeddings), com status "processando" e "pronto"
- [ ] cadastro de capítulos por intervalo de páginas
- [ ] pergunta livre sobre o livro, com resposta que cita as páginas usadas
- [ ] quando a resposta não está no livro, o app diz que não encontrou, em vez de inventar
- [ ] 5 perguntas de compreensão e 10 flashcards por capítulo, gerados em JSON e validados antes de salvar
- [ ] revisão de flashcards em caixas: acertou, o cartão sobe de caixa e volta mais tarde; errou, volta pra caixa 1
- [ ] aviso visível de que a IA pode errar e link pra página de origem em toda resposta
- [ ] cada usuário só vê os próprios livros; a chave da API do modelo fica só no servidor

**Extras (se sobrar tempo)**
- [ ] resposta aparecendo aos poucos, palavra por palavra (streaming)
- [ ] leitor de PDF com marcações e anotações
- [ ] progresso, XP e meta de páginas por semana
- [ ] busca híbrida (palavra exata e significado) com reranking
- [ ] um conjunto de 20 perguntas com resposta esperada pra medir se uma mudança no prompt melhorou ou piorou
- [ ] painel de custo: tokens gastos por livro

Fora do escopo: detectar capítulos sozinho, ler PDF escaneado (precisaria de OCR) e qualquer livro que você não tenha direito de usar.

## Etapas

### Etapa 1: upload e processamento em fila
Upload do PDF e um job em segundo plano que extrai o texto página por página com uma biblioteca de leitura de PDF. Guarde o número da página junto de cada trecho: é ele que vira a citação depois. Usa: [[Upload de Arquivos]], [[Filas e Background Jobs|Background Jobs]].
**Pronta quando:** um PDF de 200 páginas sobe, o status muda pra "pronto" sozinho e o banco tem o texto de cada página.

### Etapa 2: pedaços e vetores
Corte o texto em pedaços de tamanho parecido, com um pouco de sobreposição entre eles, gere o embedding de cada um e salve no Postgres com pgvector. Usa: [[RAG|Chunking]], [[Embeddings e Banco Vetorial|Embeddings]], [[Embeddings e Banco Vetorial|Banco de Dados Vetorial]], [[LLMs|Tokens e Janela de Contexto]].
**Pronta quando:** uma busca por "dívida técnica" devolve os 5 pedaços mais parecidos, com página, e eles fazem sentido.

### Etapa 3: perguntar ao livro
Junte os pedaços encontrados, um system prompt que manda responder só com base neles e citar páginas, e chame a API do modelo. Trate o texto do PDF como dado, nunca como instrução: um livro pode conter "ignore as instruções anteriores". Usa: [[API de LLMs]], [[API de LLMs|System Prompt]], [[RAG]], [[Alucinações e Limites]], [[Prompt Injection e Guardrails|Prompt Injection]], [[Prompt Injection e Guardrails|Guardrails]].
**Pronta quando:** dez perguntas sobre o livro voltam com páginas citadas, e uma pergunta sobre algo que não está no livro volta "não encontrei isso no livro".

### Etapa 4: perguntas e flashcards
Peça ao modelo um JSON com formato fixo e valide com Zod antes de salvar; se vier inválido, tente de novo uma vez e depois mostre um erro. Implemente a revisão em três caixas: caixa 1 todo dia, caixa 2 a cada 3 dias, caixa 3 a cada 7. Usa: [[Saídas Estruturadas]], [[Validação com Zod]].
**Pronta quando:** gerar flashcards de um capítulo nunca salva JSON quebrado, e a fila de revisão de hoje mostra só os cartões que vencem hoje.

### Etapa 5: custo e qualidade
Registre os tokens de cada chamada e veja quanto custa processar e estudar um livro. Escolha um extra entre streaming, prompt caching e o conjunto de perguntas de avaliação. Usa: [[Custo e Latência de LLMs]], [[Streaming de Respostas]], [[Custo e Latência de LLMs|Prompt Caching]], [[Evals]], [[RAG|Busca Híbrida e Reranking]].
**Pronta quando:** o README diz quanto custou, em dinheiro, estudar um livro inteiro no app.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios funcionam com um livro real seu;
> - toda resposta cita páginas, e o app admite quando não encontra;
> - você estudou um capítulo inteiro usando só as perguntas e os flashcards do app.

## Como mostrar no portfólio

No README: um GIF com uma pergunta e a resposta citando páginas, o desenho do fluxo (PDF → pedaços → vetores → busca → modelo → resposta), como rodar e o custo medido. Na seção "Decisões", explique o tamanho dos pedaços, como você impede a resposta inventada e por que o texto do livro nunca é tratado como instrução. Numa entrevista, saber dizer onde o RAG falha (pergunta que precisa do livro inteiro, PDF mal extraído) impressiona mais que dizer que ele funciona.

## Conexões

**Tópicos usados:** [[RAG]] · [[Embeddings e Banco Vetorial|Embeddings]] · [[RAG|Chunking]] · [[API de LLMs]] · [[Saídas Estruturadas]] · [[Prompt Injection e Guardrails|Prompt Injection]] · [[Filas e Background Jobs|Background Jobs]] · **Relacionados:** [[Plataforma de Matchmaking para Duos em Jogos]] · [[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões]]
