
# 📚 Estudo e Revisões

Este repositório é onde eu guardo meus estudos e revisões. 😁  
_Um Roadmap em ordem, do primeiro terminal até IA, e áreas soltas pro que não cabe numa ordem só: idiomas, outras linguagens e aplicativos._

## 🗂️ Como está organizado

| Área | O que tem | Comece por |
|---|---|---|
| 💻 **Programação** | Roadmap em 8 estágios, do primeiro terminal até IA, mais Matemática, Soft Skills e Carreira em paralelo | [[Roadmap]] |
| 🇺🇸 **Inglês** | Método, técnicas, níveis A1–A2, B1 e B2+ e inglês para programação (reuniões, entrevistas) | [[Inglês]] |
| 🧬 **Linguagens** | As outras linguagens e os frameworks delas: Java, Spring Boot, PHP, Laravel e C. Sem ordem entre elas | [[Linguagens]] |
| 🔧 **Oficina** | Projetos em três níveis, do primeiro app ao sistema com várias partes; três deles com uma nota por etapa | [[Oficina]] |
| 📓 **Diário** | Um dia por nota (`YYYY-MM-DD.md`): o que estudei e quanto tempo | botão *Iniciar sessão* do painel |
| 🧩 **Templates** | Os modelos de nota, projeto, etapa e diário | [Template](Templates/Template.md) |
| 🧰 **Configs** | Backup do Obsidian e do plugin, pra restaurar ao formatar o PC | [[Configs/README\|Configs]] |
| ⚙️ **.sistema** | Código do plugin *Painel de Estudos*, do site e do validador das notas | `.sistema/estudos-rpg/README.md` |
| 🕸️ **graphify-out** | Mapa de conhecimento do vault gerado pelo graphify | `graphify-out/graph.html` |

Cada área tem uma **trilha** (uma nota com `tipo: trilha`) que vira uma aba no painel. O Roadmap e o Inglês seguem uma ordem; em Linguagens e Oficina, a trilha tem `sequencia: livre` e cada seção é independente. As notas ficam em `Programação/NN - Seção/<Tópico>/<Tópico>.md`, `Inglês/NN - Seção/<Tópico>.md`, `Linguagens/<Linguagem>/<Tópico>/<Tópico>.md` e `Oficina/<App>/<Etapa>.md`.

## 🔁 Como eu estudo aqui

O método segue o que a pesquisa sobre aprendizagem mostra que funciona:

1. **Abro o painel** (plugin *Painel de Estudos*, abre sozinho) e clico em **Iniciar sessão**: o cronômetro registra o tempo no diário.
2. **Pego o próximo tópico** no painel *Próximos passos*. No Roadmap, cada um usa o anterior; em Linguagens e Oficina, escolho uma seção e sigo só ela.
3. **Leio a nota de cima a baixo.** O quadro **Por que isso importa** diz pra que serve, o **Ao final, você consegue** diz onde quero chegar, e o **Resumo** fecha em 5 itens.
4. **Faço o Pratique** (*aprender fazendo*): desafio nos temas que pedem mão na massa, exercícios com gabarito nos mais simples. Em Programação, ele costuma construir uma peça do projeto do estágio. Travou? Volto no trecho e tento de novo.
5. **Me testo sem olhar** (*recuperação ativa*): as perguntas do **🧠 Me teste** aparecem em **Revisar** depois que marco o tópico como estudado, uma nota por vez.
6. **Revejo no tempo certo** (*repetição espaçada*): "Lembrei" afasta a próxima revisão (3 → 7 → 14 → 30 → 60 dias); "Esqueci" traz de volta amanhã. Entram no máximo 10 notas novas por dia, pra fila não virar uma parede.
7. **Explico com as minhas palavras** (*técnica Feynman*): conto o gancho da nota em voz alta, ou escrevo no diário o que entendi e onde travei.
8. **Intercalo**: um tópico de Programação e um de Inglês na mesma semana fixam mais que um bloco só.
9. **Subo o nível**: 📝 escrito → 🔨 praticado → 🚀 usado em projeto (propriedade `nivel`).

### 📖 Como é uma nota

Toda nota começa por um **gancho**: uma analogia do dia a dia que faz o assunto grudar (a câmera da voz passiva, o hambúrguer do parágrafo, o narrador do live coding). Os títulos contam o raciocínio, os exemplos vêm do mercado (o Duos, o gerenciador de tarefas, uma API de verdade) e o **erro comum** aparece onde eu o cometeria. O modelo está em [Template](Templates/Template.md), e uma boa nota pra copiar o tom é [[Bash]].

O que toda nota tem, nesta ordem:

| Parte | Pra quê |
|---|---|
| **Por que isso importa** | Pra que serve, em 3 a 4 linhas. As de importância baixa avisam que dá pra pular pra júnior. |
| **Ao final, você consegue** | 3 coisas que vou saber fazer |
| Texto, com o gancho e o **Erro comum** | Explicar, com o porquê antes do como |
| **Resumo** | 5 ideias pra guardar |
| **Pratique** | Desafio (com *Pronto quando*, dica e solução escondida) nos temas relevantes; exercícios com gabarito escondido nos simples. Em Programação, começa por **Onde fazer**. |
| **Me teste** | Perguntas abertas (uma sempre liga a um pré-requisito) + 1 ou 2 de múltipla escolha. O painel lê daqui. |
| **Consulta rápida** | Tabela pra consultar depois, quando o assunto tem sintaxe |
| **Conexões** | Antes, depois e relacionados |

A propriedade `importancia` (alta, media, baixa) diz onde pôr energia, e `proximo` segue a ordem da trilha.

## ➕ Como adicionar conteúdo

| Quero… | Faço… |
|---|---|
| Uma nota de estudo nova | Crio a partir do [Template](Templates/Template.md) (já vem com `nivel: escrito` e as instruções de escrita num comentário `%% %%`, que some no modo leitura). O nome do arquivo é o nome do tópico (ex.: `Git Básico.md`), pra os links `[[Git Básico]]` funcionarem. |
| Um app novo na Oficina | A nota do projeto ([Projeto](Templates/Projeto.md)) na pasta do nível, e a linha dela em [[Oficina]]. Com passo a passo, vira uma pasta com uma nota por etapa ([Etapa](Templates/Etapa.md)) e ganha seção própria. |
| Uma linguagem nova | Uma pasta em `Linguagens/` e uma seção `#` em [[Linguagens]] com os tópicos. |
| Uma trilha nova (Matemática, Design…) | Nota com `tipo: trilha`, e `sequencia: livre` se as seções forem independentes. Títulos `#` viram estágios, `##` viram módulos, e cada `- [ ] [[Nota]] — descrição` vira um tópico. |
| Uma pergunta pra revisão | Callout `> [!question]- Pergunta` com a resposta na linha `> …` de baixo, dentro do 🧠 Me teste. |
| Uma pergunta de múltipla escolha | Callout `> [!question]+` com as alternativas `> - a) …` e a resposta num callout aninhado `> > [!check]- Resposta` começando pela letra (`> > **b)** …`). Só 1 ou 2 por nota, nas pegadinhas, com a letra certa variando: ver o template. |
| Exercícios com gabarito | Dentro do **Pratique**, em `### Exercícios`, com o gabarito em `> [!success]- Gabarito`. Nunca `[!question]`, que o painel leria como pergunta de revisão. |
| Um desafio ou projeto | No **Pratique**, logo abaixo do título, uma linha `**Onde fazer:**` com um dos quatro lugares da regra abaixo. O validador (`node .sistema/conteudo/validar.ts`) acusa nota de Programação ou Linguagens sem essa linha. |

## 📍 Onde fazer os desafios e projetos

Nem todo exercício cabe no repositório de estudos, e nem todo merece um repositório próprio no GitHub. Todo **Pratique** de Programação e de Linguagens começa com uma linha `**Onde fazer:**` dizendo um destes quatro lugares:

| Onde | Quando | Exemplos |
|---|---|---|
| 📁 **No repositório de estudos**: `praticas/<pasta>/` | Exercício de 1 sessão, poucos arquivos, que roda com o TypeScript que o [`praticas/`](praticas/README.md) já tem (`npx tsx arquivo.ts`). Fica versionado junto com as notas. | funções de texto, Jogo da Vida, algoritmos, script de Bash |
| 🧪 **Laboratório**: `~/lab/<pasta>` (fora do repositório, sem GitHub) | O exercício cria um **repositório Git próprio**, instala **pacotes só dele** (`npm install`, Composer, Maven), usa **Docker**, ou é pra quebrar de propósito. Apague quando terminar. | conflitos de merge, `reset --hard`, ESLint do zero, Docker |
| 📦 **Repositório próprio no GitHub** | Faz parte de um **projeto**: algo que você vai **usar** ou **evoluir** em várias sessões, que **outras notas continuam**, ou que entra no **portfólio**. README, `.gitignore` e commits no padrão desde o primeiro arquivo. | `modelo-ts`, [[Estruturas de Dados do Zero\|estruturas-do-zero]], [[API de Tarefas em Laravel\|tarefas-api]], tudo da [[Oficina]] |
| 🧰 **Na própria ferramenta** | Não gera código pra guardar: navegador, app, papel, configuração do sistema. | Postman, Insomnia, `$PROFILE`, `~/.ssh`, pseudocódigo no papel |

**Por que não tudo no repositório de estudos:** um `git init` lá dentro cria um repositório dentro de outro, e o Git e o backup automático do Obsidian se perdem; `node_modules` de cada exercício incharia o vault. **Por que não um repo pra cada exercício:** 50 repositórios de 20 minutos poluem o GitHub e escondem os projetos que importam.

**Na dúvida:** comece no 📁 repositório de estudos. Se crescer (ganhou dependências próprias, você quer usar no dia a dia, outra nota vai continuar dele), **promova** pra 📦 repo próprio: crie o repositório e leve o código. É o caminho do núcleo do gerenciador: as regras nascem como funções puras no desafio de [[Funções]] e viram o repo `tarefas` em [[Configurando um Projeto TypeScript]].

Detalhes e o código do plugin: `.sistema/estudos-rpg/README.md`.

## 📈 Objetivo

Organizar e documentar o meu progresso nos estudos. Com o tempo, a ideia é que este repositório seja uma referência tanto para mim quanto para outras pessoas que compartilham dos mesmos interesses.
