# Brief: auditar e melhorar notas que já existem (2026-12-05)

Pasta base: `C:\Users\eduar\Documents\Obsidian Vault\estudos` (todos os caminhos partem dela).
As notas foram reescritas num modelo fixo em 2026-12-01 e passam no validador. O trabalho agora é de **editor técnico**: deixar cada nota correta, completa no que importa e ligada ao resto do vault, **sem reescrever o que já está bom**.

## Leia antes

1. `.sistema/conteudo/guia.md` — as regras do modelo (continuam valendo).
2. `.sistema/conteudo/mapa-topicos.json` — o Roadmap juntou tópicos pequenos em notas maiores (chave = tópico antigo, valor = nota nova). Links antigos já foram trocados por script.
3. `Programação/00 - Roadmap/Roadmap.md` e `Inglês/Inglês.md` — a lista de todos os tópicos. Muitas notas novas estão sendo escritas agora por outros agentes; **todo tópico das trilhas pode ser linkado**, exista o arquivo ou não.

## O que fazer em cada nota (leia a nota inteira antes)

1. **Correção técnica.** Comando, código, flag, versão, número: está certo e atual (TypeScript 5, Node 22+, ESM, Git 2.4x, PHP 8.3/8.4, Laravel 11/12)? O código roda como está escrito? A saída mostrada nos comentários é a que sai de verdade? Corrija o que estiver errado. Se não tiver certeza, não invente: deixe como está e registre no relatório.
2. **Dúvida no ar.** O texto levanta uma pergunta e não responde? Usa um termo sem explicar nem linkar? Deixa um "e se...?" óbvio sem resposta (arquivo não existe, valor vazio, Windows × Linux)? Responda ali, em uma ou duas frases.
3. **O que falta de prático.** Pense: "o que um dev júnior usa disso no dia a dia ou leva de pergunta em entrevista, e a nota não cobre?". Se for importante, acrescente de forma enxuta (um parágrafo, uma linha na Consulta rápida ou um `[!info]- Aprofundamento`). Respeite o teto de tamanho da importância (alta ~2200, media ~1500, baixa ~900 palavras de leitura, do título até antes de `## Pratique`): se passar, corte enrolação em outro lugar.
4. **Ligações.** Na primeira vez que a nota cita um conceito que tem nota própria (agora quase tudo tem: `[[Exceções e try-catch]]`, `[[Event Loop]]`, `[[Closures]]`, `[[HTTP]]`, `[[JSON]]`, `[[Vitest]]`, `[[Debugger no VS Code]]`...), transforme em link com o **nome exato** da trilha. Não encha de link: só a primeira menção de cada um e só quando ajuda. Se a nota for pré-requisito óbvio de uma nota nova, considere colocar a nova em `relacionados` (e na linha de Conexões, mantendo as duas iguais).
5. **Me teste.** Toda resposta está certa? A letra certa das múltiplas escolhas varia? Alguma pergunta exige o que a nota não ensinou? Corrija.
6. **Pratique.** O desafio é realista, cabe em 20-40 min e a solução funciona? Corrija a solução se tiver erro.

## O que não fazer

- Não mude `nivel`, `revisado`, `caixa` nem `projeto` (é o progresso do usuário).
- Não troque o título nem o nome do arquivo. Não mova arquivos.
- Não reescreva parágrafo bom só por estilo. Não acrescente seção `##` fora do modelo. Nada de emoji.
- Não mexa em arquivos fora da sua lista (nem no Roadmap, nem nos scripts). Se achar problema fora, conte no relatório.
- Não faça commit.

## Projetos (`tipo: projeto`, em `Ideias de Projetos/`)

Além do acima: cada etapa linka as notas certas (use os nomes atuais da trilha, ex.: `[[ORM e Prisma]]`, `[[JWT e Refresh Token]]`, `[[CI e CD com GitHub Actions]]`), o escopo é realista pra um júnior terminar, e o "Pronto quando" é verificável. Se o Roadmap diz que o projeto é o do estágio X, as etapas devem usar os tópicos desse estágio.

## Antes de entregar

Rode `node .sistema/conteudo/validar.ts "<caminho>"` em cada nota que mexeu, até 0 problemas. Pra contar palavras da leitura:
`node -e "const t=require('fs').readFileSync(process.argv[1],'utf8');const i=t.indexOf('## Pratique');console.log(t.slice(t.indexOf('\n# '),i).split(/\s+/).length)" "<caminho>"`

## Relatório final (curto)

Por nota: o que mudou, em uma linha (ou "sem mudança"). Depois: dúvidas técnicas que você não resolveu, e problemas vistos em outros arquivos.
