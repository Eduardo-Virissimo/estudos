---
tipo: projeto
status: ideia
importancia: media
tempo: 3 semanas pro MVP (1h por dia)
revisao: 20 min
pre-requisitos:
  - "[[Ler e Escrever Arquivos]]"
  - "[[Markdown]]"
  - "[[Estado e Hooks]]"
relacionados:
  - "[[Site de Roadmap para o Vault de Estudos]]"
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Gestão de Tempo]]"
tags:
  - programacao/projetos
---

# App de Estudos com Markdown e Pomodoro

> [!abstract] Por que isso importa
> É um problema seu de verdade: você estuda em arquivos `.md` e precisa de ajuda pra começar e manter o foco. Projeto que resolve uma dor própria rende a melhor resposta de entrevista: "eu fiz porque precisava, e uso todo dia". E dá pra começar pequeno e ir crescendo.

## A ideia

Um app que abre uma pasta de arquivos `.md` (como este vault), mostra as notas renderizadas e tem ferramentas de estudo integradas, começando por um **timer Pomodoro** ligado à nota que você está estudando.

## MVP (só isso, nada mais)

- [ ] Escolher uma pasta e listar os arquivos `.md`
- [ ] Abrir uma nota e mostrar o Markdown renderizado
- [ ] Timer Pomodoro: 25 min de foco, 5 de pausa, com botão de iniciar e pausar
- [ ] Ao terminar um pomodoro, registrar qual nota você estava estudando

> [!tip] Regra do MVP
> Quando esses quatro itens funcionarem, o projeto está **pronto** e vai pro GitHub. O que vier depois é versão 2.

## Ideias pra depois (não fazer agora)

- Histórico: quantos pomodoros por dia e por nota
- Ler o frontmatter (`tempo`, `revisao`) e sugerir o que revisar hoje
- Checklists das notas marcáveis dentro do app
- Links `[[wiki]]` navegáveis entre notas
- Flashcards gerados a partir de trechos marcados
- Virar app de desktop (Electron ou Tauri) ou PWA

## Conexões

**Tópicos usados:** [[Ler e Escrever Arquivos]] · [[Markdown]] · [[React]] · [[Estado e Hooks]] · **Relacionados:** [[Site de Roadmap para o Vault de Estudos]] · [[Gestão de Tempo]]
