---
tipo: projeto
importancia: media
tempo: 4 semanas (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Async e Await]]"
relacionados:
  - "[[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões]]"
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/projetos
---

# Plataforma de Análise de Vulnerabilidades de Segurança para Websites

> [!abstract] Por que isso importa
> Este é o projeto do Estágio 7 do [[Roadmap]]. A pergunta "o que acontece quando você digita uma URL?" cai em muita entrevista, e quem já escreveu um programa que resolve o DNS, abre a conexão TLS e lê os cabeçalhos responde com segurança, porque viu cada passo acontecer. De quebra, a ferramenta acha problemas reais nos seus próprios sites, como o Matchmaking no ar.

## O que você vai construir

Uma ferramenta de linha de comando, em TypeScript, que analisa um site **seu** e entrega um relatório com cada problema, a evidência, a gravidade e como corrigir. O foco é traduzir o problema técnico em linguagem simples e dizer o que corrigir primeiro.

```bash
checar-site meusite.com.br
#  DNS     ok     A 203.0.113.10
#  TLS     ok     TLSv1.3 · certificado vence em 61 dias
#  HTTPS   ok     http redireciona pra https (301)
#  Header  ALTA   falta Content-Security-Policy
#  Cookie  MEDIA  cookie "sessao" sem HttpOnly
#  Porta   ALTA   5432 (PostgreSQL) aberta pra internet
#
#  Relatório completo em relatorio-meusite.com.br.md
```

Quase tudo sai do que já vem no Node: `node:dns` pra resolver o domínio, `node:tls` pra abrir a conexão e ler o certificado, `node:net` pra testar portas e o `fetch` pra ver redirecionamento, cabeçalhos e cookies.

> [!warning] Erro comum
> Testar portas e arquivos de um site que não é seu pode ser tratado como tentativa de invasão, e o provedor pode bloquear você ou coisa pior. Por isso a ferramenta só analisa domínios com a prova de posse descrita abaixo. Use seus próprios sites ou o domínio de teste que você mesmo subir.

## Requisitos

**Obrigatórios**
- [ ] prova de posse: a análise só roda se o domínio tiver um registro DNS TXT com um código que a ferramenta gerou
- [ ] DNS: endereços IPv4 e IPv6 do domínio
- [ ] TLS: versão do protocolo, emissor do certificado, dias até vencer e se ele é válido pro domínio
- [ ] HTTP redireciona pra HTTPS
- [ ] cabeçalhos de segurança: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, proteção contra iframe (`X-Frame-Options` ou `frame-ancestors`) e `Referrer-Policy`
- [ ] cookies com `Secure`, `HttpOnly` e `SameSite`
- [ ] uma lista curta de portas sensíveis (22, 3306, 5432, 6379, 27017), com tempo limite e uma de cada vez
- [ ] relatório em Markdown com gravidade (alta, média, baixa), evidência e recomendação de cada item, ordenado do mais grave pro menos
- [ ] código de saída `1` se houver algum problema de gravidade alta

**Extras (se sobrar tempo)**
- [ ] arquivos expostos por engano: `/.env` e `/.git/HEAD` respondendo `200`
- [ ] histórico: comparar com a análise anterior e dizer o que melhorou e o que piorou
- [ ] rodar no GitHub Actions uma vez por semana contra o seu site
- [ ] versão web com painel, bloqueando endereços internos (`127.0.0.1`, `10.x`, `192.168.x`, `169.254.169.254`) pra ninguém usar o seu servidor pra sondar a rede dele

Fora do escopo: dependências vulneráveis (exige acesso ao código do site, e o `npm audit` já faz isso) e qualquer teste de ataque, como injeção ou força bruta.

## Etapas

### Etapa 1: o caminho de uma URL
Antes de codar, escreva no README, com as suas palavras, o que acontece entre digitar a URL e a página aparecer. Cada parágrafo vai virar uma verificação. Usa: [[O que Acontece ao Digitar uma URL]], [[Camadas de Rede (TCP-IP e OSI)|Modelo TCP/IP]], [[Endereços IP e Sub-redes|IP]], [[Versões do HTTP]].
**Pronta quando:** o README tem o caminho em até 10 passos e cada passo diz qual verificação da ferramenta olha pra ele.

### Etapa 2: DNS e prova de posse
Resolva os endereços com `dns.promises.resolve4` e `resolve6`. Gere um código aleatório, peça pra pessoa criar o registro TXT e confira com `resolveTxt`. Usa: [[DNS]], [[Ferramentas de Rede]].
**Pronta quando:** sem o registro TXT a ferramenta se recusa a continuar, e com ele mostra os endereços.

### Etapa 3: TLS e HTTPS
Abra a conexão com `tls.connect` (passando `servername`), leia o certificado e a versão do protocolo. Depois, peça `http://` com `fetch` e `redirect: "manual"` pra ver se volta um 301 ou 308 pra `https://`. Usa: [[HTTPS e TLS|TLS]], [[HTTPS e TLS|Certificados Digitais]], [[HTTPS e TLS|HTTPS]], [[TCP e UDP|TCP]].
**Pronta quando:** um certificado vencido ou de outro domínio aparece como gravidade alta, com a data ou o nome na evidência.

### Etapa 4: cabeçalhos e cookies
Leia os cabeçalhos da resposta e os cookies com `headers.getSetCookie()`. Pra cada ausência, escreva a recomendação em uma frase que alguém não técnico entenda. Usa: [[Cabeçalhos de Segurança]], [[OWASP Top 10]].
**Pronta quando:** analisar um site sem nenhum cabeçalho de segurança gera um item por cabeçalho, cada um com recomendação.

### Etapa 5: portas e o relatório
Teste cada porta com `net.connect` e um tempo limite de 3 segundos, uma de cada vez. Junte tudo no relatório em Markdown. Usa: [[TCP e UDP|Portas]], [[NAT, DHCP e Firewall|Firewall]], [[TCP e UDP|TCP]].
**Pronta quando:** uma porta fechada não trava a ferramenta, e o relatório final abre bonito no GitHub.

## Pronto quando

> [!todo] Pronto quando
> - todos os requisitos obrigatórios funcionam contra um site seu;
> - você corrigiu pelo menos um problema real que a ferramenta achou e a nova análise mostra a correção;
> - você explica, sem olhar, cada linha do resultado.

## Como mostrar no portfólio

No README: o que a ferramenta faz em uma frase, um aviso claro de que ela só analisa domínios com prova de posse, um exemplo de relatório e o "antes e depois" do problema que você corrigiu no seu site. Na seção "Decisões", explique a prova de posse, por que as portas são testadas uma de cada vez e por que testes de ataque ficaram de fora. Numa entrevista, use o projeto pra responder "o que acontece quando você digita uma URL", mostrando a saída da ferramenta passo a passo.

## Conexões

**Tópicos usados:** [[DNS]] · [[HTTPS e TLS|TLS]] · [[HTTPS e TLS|HTTPS]] · [[HTTPS e TLS|Certificados Digitais]] · [[Cabeçalhos de Segurança]] · [[TCP e UDP|Portas]] · [[O que Acontece ao Digitar uma URL]] · **Relacionados:** [[Desenvolvimento de Aplicativo para Gerenciamento de Conteúdo em Televisões]] · [[Plataforma de Matchmaking para Duos em Jogos]]
