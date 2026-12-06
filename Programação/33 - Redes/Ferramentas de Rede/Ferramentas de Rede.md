---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Load Balancer e CDN]]"
  - "[[Terminal]]"
proximo: "[[O que Acontece ao Digitar uma URL]]"
relacionados:
  - "[[DNS]]"
  - "[[HTTPS e TLS]]"
  - "[[Debugging]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# Ferramentas de Rede

> [!abstract] Por que isso importa
> "A API não responde" pode ser DNS, firewall, porta fechada, certificado, proxy ou o próprio código. Sem ferramentas, você chuta. Com meia dúzia de comandos, você descobre em minutos em qual camada está o problema. Esta é a nota mais prática do bloco de redes: ela transforma a teoria das anteriores num checklist de investigação que você vai usar a vida toda.

**Ao final, você consegue:**
- usar `curl` pra ver tudo que acontece numa requisição HTTP;
- investigar DNS (`dig`), alcance (`ping`, `traceroute`) e portas (`nc`, `ss`, `nmap`);
- seguir um roteiro de diagnóstico de baixo pra cima.

## A caixa de ferramentas do eletricista

O gancho: um eletricista chamado porque "a luz não acende" não troca a fiação inteira. Ele testa em ordem: tem energia no quadro? O disjuntor está ligado? Chega tensão na tomada? A lâmpada está boa? Cada ferramenta (o multímetro, o testador de tomada) responde uma pergunta. Na rede é igual: cada comando responde a pergunta de uma camada ([[Camadas de Rede (TCP-IP e OSI)]]).

## As ferramentas

| Pergunta | Ferramenta | Exemplo |
|---|---|---|
| O nome resolve? Pra qual IP? | `dig`, `nslookup` | `dig api.duos.app +short` |
| A máquina responde? | `ping` | `ping -c 4 1.1.1.1` |
| Por onde passa o caminho? Onde trava? | `traceroute` (`tracert` no Windows), `mtr` | `traceroute api.duos.app` |
| A porta está aberta? | `nc` | `nc -zv api.duos.app 443` |
| Quem está escutando na minha máquina? | `ss` (Linux), `netstat`, `lsof` | `ss -tlnp` |
| Quais portas um host meu expõe? | `nmap` | `nmap -p 1-1000 meu-servidor` |
| O que o HTTP responde, com tudo? | `curl` | `curl -v https://api.duos.app/saude` |

Algumas observações:
- `ping` usa ICMP, que muitos servidores e nuvens bloqueiam. Sem resposta ao ping **não** prova que a máquina está fora; teste a porta.
- `ss -tlnp` (TCP, *listening*, numérico, com o processo) responde "por que a porta 3000 está ocupada?" e "a API está escutando em `127.0.0.1` ou em `0.0.0.0`?" ([[Endereços IP e Sub-redes]]).
- `nmap` só em máquinas **suas** ou com autorização: varrer portas de terceiros pode ser visto como ataque.

## curl: o canivete

```bash
curl -v https://api.duos.app/saude              # tudo: DNS, conexão, TLS, headers de ida e volta
curl -I https://duos.app                        # só os headers da resposta (HEAD)
curl -i https://api.duos.app/jogos              # headers + corpo
curl -X POST https://api.duos.app/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@ex.com","senha":"..."}'     # requisição com corpo
curl -L http://duos.app                         # segue redirecionamentos
curl -o /dev/null -s -w "dns %{time_namelookup}s | conexão %{time_connect}s | tls %{time_appconnect}s | primeiro byte %{time_starttransfer}s | total %{time_total}s\n" https://duos.app
curl --resolve api.duos.app:443:76.76.21.21 https://api.duos.app/saude   # força um IP (testar antes de mudar o DNS)
```

O `-w` com os tempos é ouro: ele diz **onde** o tempo está sendo gasto. DNS lento? Conexão lenta (distância)? TLS? Ou o servidor demorando pra processar (o tempo até o primeiro byte)?

Nas DevTools, aba Network, o botão direito numa requisição tem **"Copy as cURL"**: você reproduz no terminal exatamente o que o navegador mandou ([[DevTools]]).

## O roteiro: "a API não responde"

```text
1. DNS        dig api.duos.app +short             → resolve pro IP certo?
2. Alcance    ping / traceroute                   → chega na máquina? (ping pode estar bloqueado)
3. Porta      nc -zv api.duos.app 443             → a porta abre? (não: firewall, serviço parado)
4. No servidor ss -tlnp | grep 3000                → o processo está escutando? em 0.0.0.0?
5. TLS        curl -v https://...                 → o certificado é aceito?
6. HTTP       curl -i https://.../saude           → qual status e corpo? (agora sim: logs da API)
```

> [!warning] Erro comum
> Pular direto pro passo 6 e ficar horas olhando o código, quando o `nc` mostraria em dois segundos que a porta nem abre. Ou o contrário: ver `Connection refused` e achar que é bug na API. *Refused* quer dizer que a máquina respondeu, mas **ninguém escuta naquela porta** (serviço parado ou escutando em outra interface); *timeout* costuma ser firewall descartando os pacotes. Cada erro aponta uma camada.

## Resumo

- Cada ferramenta responde a pergunta de uma camada, como o multímetro do eletricista.
- `dig` (nome), `ping` e `traceroute` (alcance), `nc` e `ss` (portas), `curl -v` (TLS e HTTP).
- `curl -w` mostra onde o tempo é gasto: DNS, conexão, TLS ou servidor.
- *Connection refused*: ninguém escutando; *timeout*: firewall ou rota.
- Investigue de baixo pra cima; `nmap` só em máquinas suas.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/redes` (no WSL), porque você vai subir servidores de teste e abrir portas na sua máquina.

**Desafio (30 min).** Monte e resolva três "panes" de propósito, usando só as ferramentas da nota pra diagnosticar: (1) suba um servidor com `python3 -m http.server 8000 --bind 127.0.0.1` e tente acessá-lo pelo IP da sua máquina na rede; (2) tente `nc -zv localhost 8001`, onde nada escuta; (3) meça com `curl -w` os tempos de três sites (um nacional, um de outro continente e um atrás de CDN) e explique as diferenças.

> [!todo] Pronto quando
> - você explicou, com a saída do `ss -tlnp`, por que a pane 1 acontece e a corrigiu;
> - você sabe a diferença entre *refused* e *timeout* e mostrou um *refused* na pane 2;
> - a tabela de tempos da pane 3 mostra em qual etapa cada site gasta mais;
> - o roteiro de 6 passos está anotado em `~/lab/redes/roteiro.md`, com o comando de cada passo.

> [!tip]- Dica
> Pra achar o IP da sua máquina na rede, use `ip addr` no WSL (procure o `inet` da interface `eth0`). Na pane 3, rode o mesmo `curl -w` duas ou três vezes: a primeira inclui o DNS sem cache.

> [!success]- Solução
> ```bash
> # Pane 1: só escuta no loopback
> ss -tlnp | grep 8000         # LISTEN 127.0.0.1:8000 → só aceita da própria máquina
> python3 -m http.server 8000 --bind 0.0.0.0   # agora escuta em todas as interfaces
>
> # Pane 2
> nc -zv localhost 8001        # Connection refused: a máquina respondeu, mas ninguém escuta na 8001
>
> # Pane 3
> for s in https://www.gov.br https://www.bbc.co.uk https://github.com; do
>   curl -o /dev/null -s -w "$s  dns %{time_namelookup}  conn %{time_connect}  tls %{time_appconnect}  ttfb %{time_starttransfer}\n" "$s"
> done
> ```
> O site de outro continente mostra conexão e TLS bem maiores (cada ida e volta atravessa o oceano); o que tem CDN responde de uma borda próxima, com tempos parecidos com os nacionais. O erro mais comum é concluir que "o site é lento" sem separar as etapas: um tempo até o primeiro byte alto com conexão rápida é o servidor processando, não a rede.

## Me teste

> [!question]- O que o `curl -v` mostra que o `curl` sozinho não mostra?
> O processo inteiro: resolução, conexão, aperto de mão TLS com o certificado, e os headers enviados e recebidos.

> [!question]- Qual a diferença entre "Connection refused" e um timeout?
> No *refused*, a máquina respondeu recusando porque nada escuta na porta; no timeout, não veio resposta nenhuma, normalmente por firewall ou rota.

> [!question]- Por que a falta de resposta ao `ping` não prova que um servidor está fora?
> Porque muitos servidores e nuvens bloqueiam o ICMP; o certo é testar a porta do serviço.

> [!question]- Como o `ss -tlnp` ajuda no problema do `0.0.0.0` visto em [[Endereços IP e Sub-redes]]?
> Ele mostra em qual endereço o processo escuta; se aparecer `127.0.0.1:3000`, o serviço só aceita conexões da própria máquina.

> [!question]+ O site está lento, e o `curl -w` mostra DNS 0,01 s, conexão 0,02 s, TLS 0,05 s e primeiro byte 3,8 s. Onde está o problema?
> - a) No DNS
> - b) Na rede
> - c) No servidor, processando a requisição (aplicação ou banco)
> - d) No certificado
>
> > [!check]- Resposta
> > **c)** Rede e TLS foram rápidos; o tempo foi gasto entre enviar a requisição e receber o primeiro byte, ou seja, no processamento.

## Conexões

**Antes:** [[Load Balancer e CDN]], [[Terminal]] · **Depois:** [[O que Acontece ao Digitar uma URL]] · **Relacionados:** [[DNS]], [[HTTPS e TLS]], [[Debugging]]
