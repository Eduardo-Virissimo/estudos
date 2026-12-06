---
tipo: projeto
importancia: media
tempo: 8 semanas (1h por dia)
revisao: 45 min
pre-requisitos:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
relacionados:
  - "[[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]"
tags:
  - programacao/projetos
---

# Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões

> [!abstract] Por que isso importa
> Este é o projeto do Estágio 6 do [[Roadmap]], o primeiro depois da linha de chegada júnior. Lojas, restaurantes e academias têm TVs mostrando promoções e avisos, e alguém precisa trocar esse conteúdo sem ir de tela em tela com um pendrive. O problema parece simples, mas obriga você a resolver o que aparece em sistemas de verdade: tempo real, arquivos grandes, trabalho em segundo plano e telas que caem da rede. Ele é o assunto perfeito pra responder "me conte uma decisão de arquitetura que você tomou".

## O que você vai construir

Uma plataforma de sinalização digital. O administrador usa um **painel web** pra subir imagens e vídeos, montar playlists e escolher o que cada TV mostra. Cada TV abre um **player**: uma página web em tela cheia, no navegador da Smart TV, num mini PC ou num Chromecast, que toca a playlist em loop.

O uso é assim. A TV abre `/player` e mostra um código de 6 letras. No painel, você digita o código e a TV fica vinculada. Você troca a playlist dela, e em segundos a TV já mostra o conteúdo novo, sem ninguém encostar nela. O painel mostra quais TVs estão online.

A atualização em tempo real usa Server-Sent Events: o player deixa uma conexão aberta e o servidor manda um aviso quando algo muda.

```text
event: playlist-atualizada
data: {"playlistId": 3, "versao": 8}
```

Ao receber o aviso, o player busca a playlist nova pela API. O aviso é pequeno de propósito: quem tem os dados é a API.

## Requisitos

**Obrigatórios**
- [ ] login do administrador no painel
- [ ] pareamento de TV por código, com nome ("TV do caixa")
- [ ] upload de imagens e vídeos pra um object storage (MinIO no Docker, compatível com S3)
- [ ] miniatura de cada imagem gerada em segundo plano, numa fila, sem travar o upload
- [ ] playlists com ordem e duração de cada item; cada TV toca uma playlist
- [ ] troca de playlist chega à TV em até 5 segundos, sem recarregar a página na mão
- [ ] status online/offline de cada TV no painel
- [ ] se a conexão cair, o player continua tocando o que já tem e tenta reconectar sozinho
- [ ] tudo sobe com `docker compose up`

**Extras (se sobrar tempo)**
- [ ] agendamento: playlist do almoço das 11h às 14h
- [ ] grupos de telas ("todas as TVs da loja Centro")
- [ ] upload em partes pra vídeos grandes, que retoma se a internet cair
- [ ] player que funciona offline depois de reiniciar, com os arquivos guardados no navegador
- [ ] papéis de administrador e editor
- [ ] PDFs e avisos em texto como itens da playlist

Fora do escopo: app nativo pra Android TV e conversão de formatos de vídeo. O player web resolve o problema em qualquer tela com navegador.

## Etapas

### Etapa 1: decidir a arquitetura
Escreva um ADR curto: monólito ou microsserviços? A resposta sensata aqui é um monólito em camadas mais um processo separado de worker pra fila; o valor está em escrever o porquê e o que mudaria essa decisão. Desenhe o fluxo: painel → API → banco e storage, API → fila → worker, API → player. Usa: [[MVC e Arquitetura em Camadas|Arquitetura em Camadas]], [[Monólito e Microsserviços|Monólito]], [[Monólito e Microsserviços|Microsserviços]], [[Documentação|ADR (Architecture Decision Record)]].
**Pronta quando:** o ADR e o desenho estão no README e você explica a escolha em dois minutos.

### Etapa 2: API, painel e pareamento
CRUD de playlists e o pareamento: o player pede um código, o painel confirma, o player recebe um token que guarda no navegador. Confirmar o mesmo código duas vezes não pode criar duas TVs. Usa: [[REST]], [[REST|Idempotência]], [[PostgreSQL]], [[ORM e Prisma|Prisma]].
**Pronta quando:** uma TV pareada aparece no painel com nome, e repetir a confirmação devolve a mesma TV.

### Etapa 3: upload e miniaturas
O arquivo vai pro storage, não pro banco; o banco guarda só a chave e os metadados. Depois do upload, a API coloca um job na fila e responde na hora; o worker gera a miniatura. Use BullMQ com Redis, ou uma tabela de jobs no Postgres. Se o worker falhar, o job tenta de novo com espera crescente. Usa: [[Object Storage]], [[Filas e Background Jobs|Background Jobs]], [[Filas e Background Jobs|Filas de Mensagens]], [[Retry, Timeout e Fallback|Retry]], [[Retry, Timeout e Fallback|Backoff Exponencial]], [[Event Driven e CQRS|Event Driven]].
**Pronta quando:** o upload responde antes da miniatura existir, a miniatura aparece segundos depois, e derrubar o worker por um minuto não perde nenhum job.

### Etapa 4: o player e o tempo real
O player toca a playlist em loop e abre um `EventSource` pro endpoint de eventos da TV. O `EventSource` não deixa mandar o header `Authorization`, então o token da TV vai num cookie ou na URL. O servidor mantém a lista de conexões abertas e avisa as TVs certas quando uma playlist muda. Cada TV manda um sinal de vida a cada 30 segundos; quem não manda há mais de 60 fica offline. Usa: [[WebSockets e SSE|Server-Sent Events]], [[WebSockets e SSE|WebSockets]], [[Event Loop]], [[Escalabilidade e Disponibilidade|Disponibilidade]].
**Pronta quando:** com duas abas de player abertas, trocar a playlist no painel muda as duas em até 5 segundos, e fechar uma aba a deixa offline no painel em até um minuto.

### Etapa 5: aguentar a rede ruim
O player guarda a última playlist e continua tocando se a API cair. Trate a corrida de dois administradores editando a mesma playlist: cada playlist tem uma `versao`, e salvar com versão velha devolve `409`. Usa: [[Cache]], [[Cache|Estratégias de Cache]], [[Race Condition]], [[Replicação, Sharding e CAP|Consistência Eventual]].
**Pronta quando:** com a API desligada o player segue tocando, e ao religar ele se atualiza sozinho.

### Etapa 6: extras e o que mudaria com escala
Faça os extras que quiser. Depois, escreva no README como o sistema mudaria com mil TVs: o que fica lento primeiro e o que você faria. Usa: [[Object Storage|Upload em Partes]], [[Escalabilidade e Disponibilidade|Escalabilidade]].
**Pronta quando:** a seção "E com mil telas?" está no README.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios funcionam com `docker compose up`;
> - duas TVs (ou abas) pareadas mudam de conteúdo em até 5 segundos depois de uma troca no painel;
> - o ADR explica a arquitetura e o que faria você mudá-la.

## Como mostrar no portfólio

No README: um vídeo curto com o painel de um lado e duas TVs (podem ser abas) do outro, trocando de conteúdo; o desenho da arquitetura; o ADR; como subir tudo local. Na seção "Decisões", conte por que SSE e não WebSockets (o servidor só precisa falar, a TV só escuta), por que o upload não espera a miniatura e por que a TV continua tocando sem rede. Numa entrevista de pleno, essas três decisões valem mais que a lista de funcionalidades.

## Conexões

**Tópicos usados:** [[WebSockets e SSE|Server-Sent Events]] · [[Filas e Background Jobs|Background Jobs]] · [[Filas e Background Jobs|Filas de Mensagens]] · [[Object Storage]] · [[Monólito e Microsserviços|Monólito]] · [[Race Condition]] · [[Cache]] · **Relacionados:** [[Plataforma de Matchmaking para Duos em Jogos]] · [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]
