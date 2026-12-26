---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Camadas de Rede (TCP-IP e OSI)]]"
  - "[[Binário e Hexadecimal]]"
proximo: "[[NAT, DHCP e Firewall]]"
relacionados:
  - "[[Docker Compose]]"
  - "[[Cloud Computing]]"
  - "[[Domínio e DNS na Prática]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# Endereços IP e Sub-redes

> [!abstract] Por que isso importa
> `localhost`, `127.0.0.1`, `0.0.0.0`, `192.168.0.10`, `10.0.0.0/16`, `::1`. Esses endereços aparecem em configuração de Docker, de banco, de nuvem e de firewall, e confundi-los gera os erros mais frustrantes ("funciona na minha máquina, mas o container não acessa"). Esta nota dá o mínimo pra ler qualquer um deles com segurança.

**Ao final, você consegue:**
- ler endereços IPv4 e IPv6 e distinguir públicos, privados e especiais;
- ler a notação CIDR (`/24`, `/16`) e saber quantos endereços uma faixa tem;
- explicar `localhost`, `127.0.0.1` e `0.0.0.0` e quando usar cada um.

## O CEP e o número da casa

O gancho: um endereço IP é como **CEP + número da casa**. A primeira parte diz a **rua** (a rede); a segunda, a **casa** nessa rua (a máquina). O carteiro (o roteador) olha só o CEP pra decidir pra onde mandar; o número da casa só importa quando chega na rua certa. A notação `/24` diz quanto do endereço é o "CEP".

## IPv4

Um endereço IPv4 tem 32 bits, escritos como quatro números de 0 a 255 separados por pontos: `192.168.0.10`. São cerca de 4,3 bilhões de endereços, que **acabaram** faz tempo; o que sustenta a internet hoje é o NAT ([[NAT, DHCP e Firewall]]) e, cada vez mais, o IPv6.

**Faixas privadas**: não são roteadas na internet, e podem ser repetidas em redes diferentes. A sua casa, a empresa e a rede do Docker usam estas:

| Faixa | Onde aparece |
|---|---|
| `10.0.0.0/8` | redes de empresas, VPCs da nuvem |
| `172.16.0.0/12` | redes do Docker (`172.17.x.x`, `172.18.x.x`) |
| `192.168.0.0/16` | roteadores de casa |

**Endereços especiais**:
- `127.0.0.1` (*loopback*, o `localhost`): a própria máquina. Nunca sai pra rede.
- `0.0.0.0`: num servidor, significa "**todas** as interfaces da máquina". Não é um destino pra onde se conecta.

## CIDR: quanto é rede, quanto é máquina

Na notação CIDR, o número depois da barra diz **quantos bits** são da rede. O resto identifica as máquinas.

| CIDR | Bits pra máquinas | Endereços | Exemplo |
|---|---|---|---|
| `/32` | 0 | 1 | um IP só (em regras de firewall) |
| `/24` | 8 | 256 | `192.168.0.0/24` = `192.168.0.0` a `192.168.0.255` |
| `/16` | 16 | 65.536 | `10.0.0.0/16`, uma VPC inteira |
| `/8` | 24 | ~16,7 milhões | `10.0.0.0/8` |
| `/0` | 32 | todos | `0.0.0.0/0`, "qualquer lugar" |

A conta: `2^(32 - número)`. Cada número a menos dobra o tamanho. Pra ver a parte da rede, é só olhar os bits ([[Binário e Hexadecimal]]): em `/24`, os três primeiros números são a rede, e o último é a máquina.

Na nuvem, você desenha a rede assim: uma VPC `10.0.0.0/16`, uma sub-rede pública `10.0.1.0/24` pro load balancer e uma privada `10.0.2.0/24` pro banco ([[Cloud Computing]]). Uma regra de firewall `0.0.0.0/0 → porta 5432` significa "o banco aberto pro mundo inteiro".

## IPv6

128 bits, escritos em hexadecimal, em 8 grupos: `2001:0db8:0000:0000:0000:0000:0000:0001`. Zeros à esquerda podem sumir, e uma sequência de grupos zerados vira `::` uma vez: `2001:db8::1`. O loopback é `::1`. São endereços suficientes pra dar um IP público a cada aparelho, sem NAT.

## localhost, 127.0.0.1 e 0.0.0.0 na prática

```ts
app.listen(3000, "127.0.0.1");   // só aceita conexões da própria máquina
app.listen(3000, "0.0.0.0");     // aceita de qualquer interface (rede, container, outros PCs)
```

> [!warning] Erro comum
> A API dentro de um container escuta em `127.0.0.1` e, de fora, nada conecta. Dentro do container, `127.0.0.1` é **o próprio container**, não a sua máquina. Pra ser acessível pela porta publicada, o servidor precisa escutar em `0.0.0.0`. O inverso também pega: dentro de um container, `localhost:5432` não é o Postgres do outro container; use o nome do serviço no Compose (`db:5432`) ([[Docker Compose]]).

## Resumo

- IP é CEP + número da casa: a parte da rede e a parte da máquina; o `/N` diz quantos bits são da rede.
- IPv4 tem 32 bits e esgotou; faixas privadas (`10.x`, `172.16-31.x`, `192.168.x`) não saem pra internet.
- Tamanho de uma faixa: `2^(32 − N)`; `/24` = 256, `/16` = 65.536, `/32` = um IP, `/0` = todos.
- `127.0.0.1` é a própria máquina; `0.0.0.0` num servidor é "todas as interfaces".
- Em containers, escute em `0.0.0.0` e acesse os outros serviços pelo nome, não por `localhost`.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Público ou privado? (a) `192.168.1.40`; (b) `8.8.8.8`; (c) `10.20.30.40`; (d) `172.18.0.3`; (e) `172.32.0.1`.
2. Quantos endereços têm: (a) `/24`; (b) `/28`; (c) `/30`; (d) `/16`?
3. O endereço `10.0.2.77` está dentro de `10.0.2.0/24`? E de `10.0.0.0/16`?
4. Uma regra de firewall libera a porta 22 pra `0.0.0.0/0`. O que isso significa, e como deixar mais segura?
5. O Postgres roda no container `db` e a API, no container `api`, no mesmo Compose. A API usa `localhost:5432` e não conecta. Por quê, e qual o certo?

> [!success]- Gabarito
> 1. (a) privado; (b) público; (c) privado; (d) privado (está em `172.16.0.0/12`); (e) público (a faixa privada vai só até `172.31`).
> 2. (a) 256; (b) 16; (c) 4; (d) 65.536.
> 3. Sim nos dois: os três primeiros números batem com `10.0.2` (no `/24`), e os dois primeiros com `10.0` (no `/16`).
> 4. SSH aberto pra qualquer IP da internet. Mais seguro: liberar só o seu IP (`203.0.113.5/32`) ou uma VPN, e usar só chaves.
> 5. Dentro do container `api`, `localhost` é o próprio container. O certo é usar o nome do serviço: `db:5432`.

## Me teste

> [!question]- O que significa o `/24` em `192.168.0.0/24`?
> Que os primeiros 24 bits (os três primeiros números) identificam a rede, sobrando 8 bits pras máquinas: 256 endereços.

> [!question]- Qual a diferença entre `127.0.0.1` e `0.0.0.0` num servidor?
> `127.0.0.1` aceita conexões só da própria máquina; `0.0.0.0` faz o servidor escutar em todas as interfaces, aceitando conexões de fora.

> [!question]- Por que existem faixas de IP privadas?
> Porque os IPv4 públicos são escassos; as faixas privadas podem ser reutilizadas em qualquer rede interna, e saem pra internet por NAT.

> [!question]- Como a base 2 vista em [[Binário e Hexadecimal]] explica o tamanho de uma faixa CIDR?
> Cada bit livre pra máquinas dobra a quantidade de endereços; com `32 − N` bits livres, a faixa tem `2^(32 − N)` endereços.

> [!question]+ A sua API roda num container e escuta em `127.0.0.1:3000`. O `docker run -p 3000:3000` não funciona. Por quê?
> - a) A porta 3000 é reservada
> - b) Dentro do container, `127.0.0.1` é o próprio container; a API precisa escutar em `0.0.0.0`
> - c) Falta instalar o Node no host
> - d) O Docker não aceita a porta 3000
>
> > [!check]- Resposta
> > **b)** A conexão chega pela interface de rede do container, e uma API que só escuta no loopback não a aceita.

## Conexões

**Antes:** [[Camadas de Rede (TCP-IP e OSI)]], [[Binário e Hexadecimal]] · **Depois:** [[NAT, DHCP e Firewall]] · **Relacionados:** [[Docker Compose]], [[Cloud Computing]], [[Domínio e DNS na Prática]]
