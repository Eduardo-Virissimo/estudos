---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[NAT, DHCP e Firewall]]"
  - "[[Domínio e DNS na Prática]]"
proximo: "[[TCP e UDP]]"
relacionados:
  - "[[Cache]]"
  - "[[Ferramentas de Rede]]"
  - "[[O que Acontece ao Digitar uma URL]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# DNS

> [!abstract] Por que isso importa
> Em [[Domínio e DNS na Prática]] você configurou registros pra colocar o Duos no ar. Esta nota abre o capô: como o seu computador descobre o IP de `duos.app` consultando servidores no mundo todo em milissegundos, onde as respostas ficam guardadas e por que uma mudança "já feita" ainda não aparece pra todo mundo. Entre quem trabalha com infraestrutura, há um ditado: "não é DNS; não tem como ser DNS; foi DNS".

**Ao final, você consegue:**
- explicar a resolução de um nome, do resolvedor até o servidor autoritativo;
- explicar onde as respostas ficam em cache e o papel do TTL;
- investigar problemas de DNS com `dig` e `nslookup`.

## Perguntando o caminho

O gancho: você está numa cidade desconhecida e quer achar a "Rua das Flores, 120, bairro Jardim". Você pergunta a um **taxista** (o resolvedor). Ele não sabe tudo, mas sabe a quem perguntar: vai à **prefeitura** (os servidores raiz), que diz "pergunte na subprefeitura da zona sul" (o servidor do `.app`), que diz "pergunte na associação do bairro Jardim" (o servidor autoritativo do `duos.app`), que finalmente dá o endereço exato. O taxista **anota** a resposta: na próxima vez que alguém perguntar, ele já sabe, até a anotação vencer.

## A resolução passo a passo

```text
você (navegador) ──"duos.app?"──▶ resolvedor recursivo (do provedor, 1.1.1.1, 8.8.8.8)
                                    │
                                    ├─▶ servidor raiz:        "não sei; o .app fica com estes servidores"
                                    ├─▶ servidor do .app:      "não sei; o duos.app fica com estes (Cloudflare)"
                                    └─▶ servidor autoritativo: "duos.app → 76.76.21.21, válido por 300 s"
você ◀──────────── 76.76.21.21 ────┘   (e o resolvedor guarda no cache por 300 s)
```

- O **resolvedor recursivo** faz o trabalho pesado de perguntar em cadeia. É o que o DHCP configurou no seu aparelho ([[NAT, DHCP e Firewall]]).
- Os **servidores raiz** e de **TLD** (`.com`, `.app`, `.br`) só apontam pro próximo nível.
- O **servidor autoritativo** é o que tem os registros de verdade do domínio: o painel onde você cadastrou o `A` e o `CNAME`.

Na prática, quase tudo vem de cache e a resolução leva poucos milissegundos. As consultas são normalmente feitas por UDP, na porta 53 ([[TCP e UDP]]).

## Caches por todo lado

A resposta fica guardada em várias camadas, cada uma pelo TTL do registro ([[Cache]]):
1. no **navegador**;
2. no **sistema operacional**;
3. no **resolvedor** do provedor ou público;

Daí vem a "propagação": não é a mudança viajando pela internet, é cada cache **expirando** no seu tempo. Por isso, antes de uma migração, baixe o TTL do registro (de 1 dia pra 5 minutos) com antecedência, e só depois troque o IP.

Mais uma pegadinha: o cache também guarda **respostas negativas**. Se você consultou o `api.duos.app` antes de criar o registro, o "não existe" fica guardado por um tempo.

## Por que "é sempre DNS"

Muitos problemas se disfarçam de outra coisa:
- "o site está fora pra alguns usuários e não pra outros": caches diferentes, com respostas diferentes;
- "o certificado HTTPS não é emitido": o registro ainda aponta pro lugar antigo;
- "os e-mails do domínio caem no spam": faltam os registros `TXT` de SPF e DKIM;
- "a API não acha o banco no Compose": é o DNS interno do Docker resolvendo o nome do serviço ([[Docker Compose]]).

## Investigando

```bash
dig duos.app                 # a resposta, o TTL restante e qual servidor respondeu
dig duos.app +short          # só o IP
dig @1.1.1.1 duos.app        # perguntar a um resolvedor específico (fugindo do cache local)
dig duos.app +trace          # fazer a cadeia completa: raiz → .app → autoritativo
dig duos.app NS              # quem é o autoritativo
nslookup duos.app            # alternativa que existe também no Windows
```

> [!warning] Erro comum
> Mudar o registro, testar no seu navegador, ver o site antigo e concluir que "não funcionou", mudando de novo (e de novo). O seu navegador e o seu sistema estão com a resposta antiga em cache. Confira direto no autoritativo ou num resolvedor público com `dig @1.1.1.1`; se lá já está certo, é só esperar o TTL ([[Ferramentas de Rede]]).

## Resumo

- DNS é perguntar o caminho: o resolvedor consulta raiz, TLD e autoritativo, e anota a resposta.
- O autoritativo é o servidor que tem os registros do seu domínio.
- Respostas ficam em cache no navegador, no SO e no resolvedor, pelo TTL; "propagação" é cache expirando.
- Baixe o TTL antes de migrar; respostas negativas também ficam em cache.
- Investigue com `dig` (`+short`, `@1.1.1.1`, `+trace`) e confira no autoritativo antes de mexer de novo.

## Pratique

**Onde fazer:** no terminal da sua máquina, com `dig` (no WSL ou Git Bash) ou `nslookup`; nada é alterado.

### Exercícios

1. Rode `dig github.com` e encontre na resposta: o IP, o TTL restante e o servidor que respondeu.
2. Rode `dig github.com +trace` e descreva os três níveis de servidores que aparecem.
3. Rode `dig github.com` duas vezes seguidas e compare o TTL. O que mudou, e por quê?
4. Você trocou o IP do `duos.app` há 10 minutos. O TTL antigo era de 1 dia. Por quanto tempo alguns usuários podem continuar indo pro servidor antigo?
5. Descubra quem são os servidores autoritativos de um domínio que você usa todo dia (`dig dominio NS`).

> [!success]- Gabarito
> 1. O IP aparece na *ANSWER SECTION* (registro `A`); o número antes de `IN A` é o TTL restante; o servidor aparece em `SERVER:` no fim.
> 2. Primeiro os servidores raiz (`.`), depois os do TLD (`com.`), e por fim os autoritativos do `github.com`, que respondem o registro.
> 3. O TTL diminuiu: a segunda resposta veio do cache do resolvedor, que conta o tempo restante até expirar.
> 4. Até 1 dia, porque caches que guardaram a resposta antiga antes da mudança só a descartam quando o TTL antigo vence.
> 5. A resposta lista os registros `NS`, com os nomes dos servidores autoritativos (por exemplo, de Cloudflare ou da AWS).

## Me teste

> [!question]- O que faz o resolvedor recursivo?
> Recebe a pergunta do seu aparelho e consulta, em cadeia, os servidores raiz, do TLD e o autoritativo até achar a resposta, guardando-a em cache.

> [!question]- O que é o servidor autoritativo de um domínio?
> O servidor que guarda os registros oficiais daquele domínio, configurados pelo dono.

> [!question]- O que é a "propagação" de DNS, de verdade?
> Os caches espalhados (navegador, sistema, resolvedores) expirando no tempo do TTL e buscando a resposta nova.

> [!question]- Por que, como visto em [[Domínio e DNS na Prática]], é bom baixar o TTL antes de trocar o IP de um domínio?
> Pra que os caches guardem a resposta por pouco tempo; assim, quando o IP mudar, a troca chega a todos rapidamente.

> [!question]+ Você mudou um registro, e o seu navegador ainda mostra o site antigo. Qual o melhor próximo passo?
> - a) Mudar o registro de novo
> - b) Conferir a resposta com `dig @1.1.1.1 dominio` (ou no autoritativo) e, se estiver certa, esperar o TTL
> - c) Apagar o domínio e criar de novo
> - d) Reiniciar o servidor
>
> > [!check]- Resposta
> > **b)** Se o autoritativo já responde certo, o problema é cache. Mudar de novo (a) só reinicia a confusão.

## Conexões

**Antes:** [[NAT, DHCP e Firewall]], [[Domínio e DNS na Prática]] · **Depois:** [[TCP e UDP]] · **Relacionados:** [[Cache]], [[Ferramentas de Rede]], [[O que Acontece ao Digitar uma URL]]
