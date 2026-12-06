# Material completo: Roadmap consolidado + todas as notas escritas (2026-12-05)

## Pedido
O usuário pediu, sem perguntas no meio do caminho: avaliar **todo** o material, organizar melhor, escrever **todas** as notas que faltam (pode criar subnotas), tirar todas as dúvidas, com prática nos temas de dia a dia e perguntas nos temas teóricos, mantendo o modelo fixo de nota (podia mudar o modelo se fosse pra melhorar a usabilidade).

## Diagnóstico
- 153 notas no modelo de 2026-12-01, todas passando no validador; 10 projetos.
- O Roadmap listava **516 tópicos**; ~360 sem nota. Muitos eram fragmentos que não sustentam uma nota sozinhos (SELECT, INSERT, UPDATE e DELETE separados; Bits e Bytes; IP, IPv4 e IPv6; Breakpoints, Watch e Debugger) e alguns nem viram nome de arquivo (`try/catch`, `CI/CD`, `Modelo TCP/IP`).
- Inglês: B1 e B2+ sem nenhuma nota; dois tópicos de "Falar no trabalho" sem nota; nenhum projeto.
- Estágio 3 sem nota de projeto (o projeto estava só descrito no Roadmap).

## Decisões
1. **Roadmap consolidado: 516 → 326 tópicos.** Cada tópico = uma nota do tamanho de uma sessão de estudo. Tópicos fragmentados viraram uma nota que cobre todos (ex.: `CRUD em SQL`, `Debugger no VS Code`, `Exceções e try-catch`). Nenhuma nota existente foi apagada; o progresso `[x]` foi mantido. O mapa antigo → novo está em `.sistema/conteudo/mapa-topicos.json` e o script `remapear-links.ts` trocou os links das notas existentes (no texto o nome antigo vira apelido: `[[Docker Compose|Volumes]]`).
2. **Regiões novas:** React separado de Front-end; Autenticação e Autorização separado de Segurança; Carreira separado de Soft Skills; Serialização virou Formatos de Dados; Conceitos Gerais virou Conceitos de Sistemas.
3. **Acréscimos práticos:** Markdown (Ferramentas), CTEs (em Subconsultas), Express 5 como framework da API, React Hook Form + Zod, LGPD e licenças (Ética Profissional), currículo/LinkedIn (Gestão de Carreira).
4. **Testes no lugar certo:** Supertest foi pra Construindo uma API (`Testes de Integração`), Testing Library pra React, Playwright pra Front-end; Testes de Software ficou com os fundamentos (Testes Automatizados, Vitest, Mocks, TDD).
5. **Pastas novas** numeradas na ordem do Roadmap (11 a 42), encaixando a `25 - DevOps` que já existia. Inglês: `03 - Independente (B1)` e `04 - Fluência (B2+)`.
6. **Projetos novos:** `Gerenciador de Tarefas Profissional` (Estágio 3) e `Apresentar um Projeto em Inglês` (trilha de Inglês).
7. **Modelo de nota mantido** (funciona e o validador garante). Nenhuma mudança drástica foi necessária.
8. **Processo:** manifesto gerado do Roadmap (`gerar-manifesto.ts` → `manifesto.json`: caminho, importância, tag, vizinhos); agentes em paralelo com `brief-notas-novas.md` (notas novas) e `brief-auditoria.md` (notas existentes); validador em tudo; grafo do graphify reconstruído no fim pra achar notas isoladas.
9. **Sem commit:** o usuário faz commit-and-sync pelo Obsidian Git.

## Scripts novos em `.sistema/conteudo/`
- `mapa-topicos.json` + `remapear-links.ts` — troca links de tópicos absorvidos.
- `gerar-manifesto.ts` — lista as notas que faltam a partir das trilhas.
- `conferir-proximo.ts` — compara `proximo` das notas com a ordem da trilha.
