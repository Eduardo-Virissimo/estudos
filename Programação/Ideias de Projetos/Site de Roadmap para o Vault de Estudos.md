---
tipo: projeto
importancia: alta
tempo: 3 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Ler e Escrever Arquivos]]"
  - "[[Regex]]"
relacionados:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/projetos
---

# Site de Roadmap para o Vault de Estudos

> [!abstract] Por que isso importa
> Este é o segundo projeto do Estágio 5 do [[Roadmap]], ao lado de colocar o Matchmaking no ar. Ele é pequeno, mas tem o ciclo inteiro que todo time usa: um script transforma dados em site, um pipeline roda sozinho e publica. De quebra, você ganha uma página pública que mostra o seu progresso de verdade, atualizada sem esforço, e que você pode colocar no LinkedIn.

## O que você vai construir

Um site estático que lê o `Roadmap.md` do vault e mostra, de um jeito visual, o que você já estudou e o que vem a seguir. Nada de manter uma segunda lista à mão: marcar `- [x]` num tópico do Roadmap é o bastante pra o site mudar na próxima publicação.

São duas peças separadas. Um **script de build** em TypeScript lê o Markdown e gera um `roadmap.json`. Uma **página** em HTML, CSS e JavaScript puros lê esse JSON e desenha os estágios. O JSON é o contrato entre as duas:

```json
{
  "atualizadoEm": "2026-12-01",
  "feitos": 23,
  "total": 410,
  "estagios": [
    {
      "nome": "Estágio 1 · Primeiros passos",
      "feitos": 18,
      "total": 52,
      "modulos": [
        {
          "nome": "Git",
          "topicos": [
            { "nome": "Git Básico", "feito": true, "nota": "Programação/04 - Git/Git Básico/Git Básico.md" }
          ]
        }
      ]
    }
  ]
}
```

O build entende o formato que o Roadmap já usa. O primeiro título `#` é o nome da trilha; os outros `#` são estágios (o "Em paralelo" também conta como um). Cada `##` é um módulo, e cada linha `- [ ]` ou `- [x]` com um `[[link]]` é um tópico:

```markdown
## Ferramentas

- [x] [[Terminal]] — alta · interface de linha de comando pra interagir com o sistema.
- [ ] [[Bash]] — media · shell padrão em sistemas Linux/macOS.
```

O campo `nota` só aparece quando o tópico já tem nota escrita, e vira um link na página.

O vault já publica o site de leitura das notas no GitHub Pages do próprio repositório, e cada repositório tem um site só. Por isso este projeto mora num **repositório próprio**, que busca o vault na hora do build.

## Requisitos

**Obrigatórios**
- [ ] `build.ts` lê o `Roadmap.md` e gera `dist/roadmap.json` no formato acima
- [ ] checklists dentro de blocos de código (entre crases triplas) são ignorados
- [ ] o build falha com uma mensagem clara se não achar nenhum estágio, em vez de publicar um site vazio
- [ ] o JSON não leva nada privado: nenhum caminho do seu computador, nenhum texto de nota, só nome, status e caminho relativo
- [ ] a página mostra o progresso geral, o de cada estágio e a lista de tópicos de cada módulo, com feito e não feito bem diferentes
- [ ] tópico com nota vira link pra nota no GitHub
- [ ] tema claro, feito primeiro pro celular, legível no desktop
- [ ] publicado no GitHub Pages por GitHub Actions, a cada push no repositório do site, uma vez por dia e pelo botão "Run workflow"

**Extras (se sobrar tempo)**
- [ ] status "em andamento" lido do `nivel` das notas (`escrito`, `praticado`, `projeto`)
- [ ] a importância de cada tópico (`alta`, `media`, `baixa`, que já está na linha do Roadmap) como etiqueta e filtro
- [ ] busca por tópico e filtro por estágio
- [ ] estágio que abre e fecha sem sair da página (`<details>` resolve sem JavaScript)
- [ ] histórico: um gráfico simples de tópicos feitos por semana
- [ ] a trilha de Inglês na mesma página

## Etapas

### Etapa 1: protótipo com dados de mentira
Escreva um `roadmap.json` à mão, com dois estágios, e a página que lê esse arquivo com `fetch` e desenha os cards. Comece pelo celular e só depois ajuste pra tela grande. Usa: [[HTML Semântico]], [[CSS Básico]], [[Design Responsivo]], [[JSON]], [[Fetch API]].
**Pronta quando:** a página abre no celular, mostra os dois estágios com barra de progresso e nada vaza pra fora da tela.

### Etapa 2: o parser do Roadmap
Ache o `Roadmap.md` pelo nome, não por um caminho fixo (a pasta dele pode mudar de nome), e leia linha por linha. Uma variável diz se você está dentro de um bloco de código; fora dele, uma expressão regular reconhece estágio, módulo e tópico. Separe a função pura `interpretar(texto: string)` da parte que lê e grava arquivos, pra conseguir testar. Usa: [[Ler e Escrever Arquivos]], [[Regex]], [[Strings]], [[Testes Automatizados|Testes Unitários]].
**Pronta quando:** a contagem de feitos e total de um estágio no JSON bate com a sua contagem manual, e um teste prova que um checklist dentro de bloco de código não entra.

### Etapa 3: ligar os tópicos às notas
Percorra as pastas do vault, monte um `Map` de nome da nota pro caminho relativo e preencha o campo `nota` dos tópicos que têm nota. Usa: [[Map e Set no JavaScript]], [[Async e Await]].
**Pronta quando:** os tópicos com nota viram links que abrem a nota certa no GitHub, e os sem nota aparecem como texto.

### Etapa 4: publicar sozinho
Crie o workflow: um checkout do repositório do site, um segundo checkout do vault (o `actions/checkout` aceita `repository` e `path`), o build e o deploy no Pages. Os gatilhos são `push`, `schedule` (uma vez por dia) e `workflow_dispatch`. O workflow que publica o site de leitura do vault, em `.sistema/site/deploy.yml`, é um bom modelo pras partes de upload e deploy. Usa: [[CI e CD com GitHub Actions|CI/CD]], [[CI e CD com GitHub Actions|GitHub Actions]], [[CI e CD com GitHub Actions|Pipelines]], [[Deploy]].
**Pronta quando:** você marca um tópico como feito no vault, faz o push, roda o workflow pelo botão e o número muda no site.

> [!warning] Erro comum
> Se o `git push` do arquivo em `.github/workflows/` for recusado por falta da permissão `workflow`, é o token que você usa no Git que não tem esse escopo. Crie ou edite o arquivo pela página do GitHub, ou gere um token com o escopo `workflow`. Lembre também de deixar o Pages em **Settings → Pages → Source: GitHub Actions**.

### Etapa 5: acabamento
Passe o Lighthouse do DevTools e corrija o que ele apontar: contraste, textos alternativos, navegação pelo teclado, tamanho dos arquivos. Usa: [[Acessibilidade (a11y)]], [[Performance Web]], [[DevTools]].
**Pronta quando:** o Lighthouse dá 90 ou mais em acessibilidade e performance no modo celular.

### Etapa 6: extras
Comece pelo `nivel` das notas: ler o frontmatter de cada uma é o mesmo trabalho da Etapa 3 com uma biblioteca de YAML. Usa: [[YAML]].
**Pronta quando:** cada extra feito está no ar e citado no README.

## Pronto quando

> [!todo] Pronto quando
> - o site está no ar e mostra o progresso real do Roadmap;
> - marcar um tópico no vault muda o site sem você editar nada no repositório do site;
> - o build quebra com mensagem clara se o Roadmap vier num formato que ele não entende.

## Como mostrar no portfólio

No README, coloque: o link do site, um print no celular, um desenho simples do fluxo (`Roadmap.md` → `build.ts` → `roadmap.json` → página → GitHub Pages) e como rodar o build local. Na seção "Decisões", explique por que separar o JSON da página, por que a função `interpretar` é pura e por que o site roda uma vez por dia em vez de reagir ao vault. Numa entrevista, este projeto é a sua resposta pra "você já configurou um pipeline?": sim, e você sabe explicar cada passo dele.

## Conexões

**Tópicos usados:** [[Regex]] · [[Ler e Escrever Arquivos]] · [[JSON]] · [[HTML Semântico]] · [[Design Responsivo]] · [[CI e CD com GitHub Actions|GitHub Actions]] · [[Deploy]] · **Relacionados:** [[Plataforma de Matchmaking para Duos em Jogos]] · [[Gerenciador de Tarefas no Terminal]]
