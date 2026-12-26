# Painel de Estudos: plugin do Obsidian

Um painel escuro, em preto, branco e pixels, que mostra o andamento dos estudos: nível e XP, cronômetro de sessão, próximos passos por trilha, revisão espaçada com as perguntas das notas, atividade por semana, trilhas e conquistas. Tudo é calculado a partir das suas notas: não existe banco de dados separado que possa dessincronizar.

O id do plugin continua `estudos-rpg`, o nome da primeira versão. Trocar o id faria o Obsidian tratar como outro plugin e perder as configurações.

## Como o plugin descobre o conteúdo (sem nada fixo no código)

| Você cria… | Com a propriedade… | Vira… |
|---|---|---|
| Qualquer nota de estudo | `nivel: escrito` / `praticado` / `projeto` | Entra na revisão espaçada quando o tópico é marcado na trilha. `praticado` e `projeto` dão XP |
| Uma nota de trilha (ex.: Roadmap, Inglês, Matemática) | `tipo: trilha` (e opcional `nome: …`) | Uma **aba** no mapa e uma linha em *Próximos passos*. `#` = estágio (agrupa), `##` = região/módulo, cada `- [ ] [[Nota]] — descrição` = um tópico. Sem `##`, cada `#` vira uma região. |
| A mesma nota com `ordem: 3` | número | A posição da aba |
| A mesma nota com `sequencia: livre` | seções independentes | *Próximos passos* pergunta em qual seção focar, e guarda a escolha em `foco` |
| Uma nota `YYYY-MM-DD.md` na pasta do diário | `minutos` > 0 (o cronômetro preenche sozinho) | Um dia na atividade, na sequência e XP a cada 10 min |
| Um callout `> [!question]- Pergunta` com `> resposta` | em uma nota de estudo | Uma pergunta que aparece quando a nota cai na **revisão** |
| O mesmo callout com linhas `> - a) ...` e, aninhado, `> > [!check]- Resposta` / `> > **b)** explicação` | em uma nota de estudo | Uma pergunta de **múltipla escolha**: você clica na alternativa (ou tecla **A-E**) e o painel diz se acertou |

**Sessão de estudo:** o botão *Iniciar sessão* (topo do painel, ou `Ctrl+P` → *Iniciar/encerrar a sessão de estudo*) cronometra; *Encerrar* soma os minutos no diário do dia. O cronômetro sobrevive a fechar o Obsidian. Abrir o diário sem estudar não conta.

**Conquistas** são calculadas das notas, mas as de sequência usam o **recorde** de dias seguidos: perder a sequência não tira conquista. Clique na próxima conquista, no topo, para ver todas.

E se…
- **…eu criar uma trilha de Inglês?** Nota nova com `tipo: trilha`. Ela aparece no mapa sozinha.
- **…eu renomear ou mover uma nota?** O plugin ouve os eventos do vault e relê tudo (com *debounce*).
- **…uma nota da trilha ainda não existir?** O tópico aparece como "sem nota"; clicar cria a nota.
- **…a propriedade estiver errada** (`caixa: abc`, data inválida)? É ignorada com segurança.
- **…eu editar a trilha enquanto o painel está aberto?** Marcar um tópico confere se a linha ainda é a mesma antes de gravar.
- **…virar o dia com o Obsidian aberto?** A cada minuto o plugin confere a data e recalcula.
- **…tiver dezenas de notas nunca revisadas?** A fila de hoje mostra todas as revisões vencidas, mas só **10 notas novas por dia** (Configurações → *Notas novas por dia*; 0 = sem limite). O resto entra nos próximos dias.
- **…eu quiser revisar só no teclado?** No modo revisão: **Espaço** mostra/esconde a resposta, **→** vai para a próxima pergunta, **1** = Lembrei, **2** = Esqueci, **A-E** escolhem a alternativa nas perguntas de múltipla escolha.
- **…esquecer o cronômetro ligado?** Conta no máximo o limite de sessão (Configurações) e avisa.
- **…o template do diário sumir?** Ele cria o diário com um modelo mínimo.
- **…o vault estiver vazio?** Cada seção mostra o que criar para começar.

- **…eu quiser revisar uma nota que não estudei?** Desligue *Revisar só o que já estudei* nas configurações.
- **…eu preferir o painel claro?** Configurações → *Aparência*: escuro, claro ou junto com o Obsidian.

Tudo que poderia ser "fixo" (pastas, XP, intervalos, títulos) está em **Configurações → Painel de Estudos**.

## Estrutura do código

```
src/
  main.ts            ponto de entrada: eventos, comandos, barra de status, avisos de XP
  settings.ts        configurações + valores padrão
  domain/            AS REGRAS (TypeScript puro, sem Obsidian → testável)
    types.ts           tipos dos dados
    parse.ts           lê trilhas (estágios e regiões), perguntas e o ⏱️ tempo de estudo do Markdown
    dates.ts           datas YYYY-MM-DD no fuso local
    review.ts          revisão espaçada (Leitner)
    progress.ts        XP, nível, sequência, habilidades e conquistas
  vault/             CONVERSA COM O OBSIDIAN
    indexer.ts         descobre as notas e monta o Snapshot
    writer.ts          toda escrita no vault (segura)
  ui/                INTERFACE
    view.ts            a aba "Painel de estudo" e suas ações
    faixa.ts           a faixa de pixels do topo: o preenchimento é o XP do nível
    sections.ts        cada seção do painel (topo + sessão, próximos passos, revisão, atividade, trilhas em abas)
    topicosModal.ts    janela com os tópicos de uma região e a busca
    conquistasModal.ts janela com todas as conquistas e o progresso
    dom.ts             botões, painéis, barras, ícones (Lucide, o conjunto do Obsidian)
    notas.ts           ajuda o visual das notas: números das seções (h2), faixa de importância e tempo, e a pasta marcada na aba
    settingsTab.ts     tela de configurações
test/domain.test.ts  testes das regras
styles.css           visual do painel, escuro e claro (o das notas fica em Configs/obsidian/snippets/estudos-visual.css)
```

Fluxo: **vault muda → `Indexer` monta um `Snapshot` → `progress.ts` calcula XP/conquistas → a view redesenha.**

### Adicionar uma conquista
Uma linha em `CONQUISTAS` (`src/domain/progress.ts`): id, ícone (um nome do [Lucide](https://lucide.dev/icons)), nome, descrição e `progresso` (devolve `[atual, meta]`).

### Adicionar uma seção no painel
Escreva uma função em `src/ui/sections.ts` e chame em `FichaView.desenhar()` (`src/ui/view.ts`).

## Desenvolvimento

Precisa de **Node.js 22+**.

```powershell
cd ".sistema/estudos-rpg"
npm install        # uma vez
npm run dev        # recompila e instala a cada mudança (recarregue o plugin no Obsidian)
npm run build      # typecheck + testes + build + instala em .obsidian/plugins/estudos-rpg
npm test           # só os testes
```

O build instala direto em `<vault>/.obsidian/plugins/estudos-rpg` **e** no backup do repositório (`Configs/obsidian/plugins/estudos-rpg`), então a versão compilada sempre vai pro Git. Vault em outro lugar? `$env:OBSIDIAN_VAULT = "C:\caminho\do\vault"` antes do build.

Depois de recompilar: `Ctrl+P` → *Reload app without saving* (ou desligue e ligue o plugin).

A pasta começa com `.` de propósito: o Obsidian ignora pastas ocultas, então o `node_modules` não aparece no vault.
