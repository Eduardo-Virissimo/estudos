---
tipo: projeto
importancia: media
tempo: 3 semanas (1h por dia)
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
  - oficina/nivel-2
---

# App de Estudos com Markdown e Pomodoro

> [!abstract] Por que isso importa
> É um problema seu de verdade: você estuda em arquivos `.md` e precisa de ajuda pra começar e manter o foco. Projeto que resolve uma dor própria rende a melhor resposta de entrevista: "eu fiz porque precisava, e uso todo dia". E dá pra começar pequeno e ir crescendo.

## O que você vai construir

Um app que abre uma pasta de arquivos `.md`, como este vault, mostra as notas renderizadas e tem um **timer Pomodoro** ligado à nota que está sendo estudada. Quando o tempo acaba, ele registra em qual nota foi.

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] escolher uma pasta e listar os arquivos `.md`
- [ ] abrir uma nota e mostrar o Markdown renderizado, sem executar HTML que venha nela
- [ ] timer: 25 min de foco e 5 de pausa, com iniciar e pausar
- [ ] ao terminar um foco, registrar a nota, a data e a duração
- [ ] o registro continua lá depois de fechar o app

**Extras (não antes da 1.0.0)**
- [ ] histórico de focos por dia e por nota
- [ ] ler `tempo` e `revisao` das propriedades e sugerir o que revisar hoje
- [ ] marcar as checklists dentro do app
- [ ] links `[[wiki]]` navegáveis entre notas
- [ ] virar app de desktop (Electron ou Tauri) ou PWA

## Etapas

### Etapa 1: listar e abrir
Escolher a pasta, listar os arquivos e mostrar o texto puro. Usa: [[Ler e Escrever Arquivos]], [[Componentes e Props]].
**Pronta quando:** a lista mostra todas as notas de uma pasta com subpastas, e clicar em uma mostra o conteúdo.

### Etapa 2: renderizar o Markdown
Trocar o texto puro pelo Markdown renderizado, com uma biblioteca, limpando o HTML. Usa: [[Markdown]], [[XSS e Sanitização]].
**Pronta quando:** títulos, listas, tabelas e código aparecem formatados, e uma nota com `<script>` não executa nada.

### Etapa 3: o timer
Foco e pausa. Guarde o **horário em que termina**, não quantos segundos faltam: em aba de fundo, o navegador atrasa os temporizadores. Usa: [[Estado e Hooks]].
**Pronta quando:** deixar o app em segundo plano por 5 minutos não atrasa o relógio.

### Etapa 4: o registro
Ligar o fim do foco à nota aberta e salvar. Usa: [[JSON]], [[Testes Automatizados]].
**Pronta quando:** fechar e abrir o app mantém os registros, e a conta do timer tem testes.

## Pronto quando

> [!todo] Pronto quando
> - os requisitos obrigatórios estão marcados;
> - o app abre este vault inteiro sem travar;
> - foi usado de verdade por uma semana;
> - o README tem um print e explica como rodar.

## Como mostrar no portfólio

Um print com uma nota aberta e o timer correndo já explica tudo. Conte o que mudou depois da semana de uso: é a prova de que o projeto teve um usuário.

## Conexões

**Antes:** [[Ler e Escrever Arquivos]], [[Markdown]], [[Estado e Hooks]] · **Relacionados:** [[Site de Roadmap para o Vault de Estudos]], [[Gerenciador de Tarefas no Terminal]], [[Gestão de Tempo]]
