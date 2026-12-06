---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Endereços IP e Sub-redes]]"
proximo: "[[DNS]]"
relacionados:
  - "[[Linux para Servidores]]"
  - "[[Cloud Computing]]"
  - "[[WebSockets e SSE]]"
tags:
  - programacao/redes
nivel: escrito
revisado:
---

# NAT, DHCP e Firewall

> [!abstract] Por que isso importa
> O roteador da sua casa faz três trabalhos que você nunca vê: dá um IP pra cada aparelho que conecta (DHCP), faz todos eles saírem pra internet com um único IP público (NAT) e bloqueia o que tenta entrar sem ter sido chamado (firewall). As mesmas três peças existem na nuvem e no seu servidor, e explicam por que ninguém da internet consegue acessar o `localhost:3000` do seu PC e por que o banco não deveria ter porta aberta. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar como o DHCP entrega endereços automaticamente;
- explicar o NAT e por que ele impede conexões de fora pra dentro;
- explicar o papel do firewall e configurar regras básicas no servidor.

## A portaria do condomínio

O gancho: o roteador é a **portaria de um condomínio**.
- Quando um morador novo chega, a portaria **dá um número de apartamento** pra ele (DHCP).
- Toda carta que sai leva o **endereço do condomínio**, não o do apartamento; a portaria anota quem mandou, e quando a resposta chega, sabe pra quem entregar (NAT).
- Um desconhecido que aparece querendo entrar sem ninguém ter chamado é **barrado** (firewall).

## DHCP: o número automático

Quando o celular entra no Wi-Fi, ele grita na rede: "alguém me dá um endereço?". O servidor DHCP (no roteador) responde com:
- um IP livre (`192.168.0.23`), emprestado por um tempo (o *lease*);
- a máscara da rede (`/24`);
- o **gateway** (o roteador, por onde se sai pra internet);
- os servidores de **DNS** a usar ([[DNS]]).

Por isso o IP do seu PC pode mudar de um dia pro outro. Pra um aparelho com IP fixo na rede (uma impressora, um servidor caseiro), você reserva o endereço no roteador.

## NAT: muitos aparelhos, um IP

A sua casa tem um IP público (do provedor) e vários aparelhos com IPs privados ([[Endereços IP e Sub-redes]]). Quando o PC acessa um site, o roteador **troca** o IP de origem pelo público e anota numa tabela:

```text
saída:   192.168.0.23:52344 → site:443   vira   200.150.10.5:40001 → site:443
tabela:  40001 ↔ 192.168.0.23:52344
volta:   site:443 → 200.150.10.5:40001   vira   site:443 → 192.168.0.23:52344
```

A consequência importante: **conexões de fora pra dentro não funcionam** sem configuração. Se alguém da internet manda algo pro seu IP público sem uma entrada na tabela, o roteador não sabe pra qual aparelho entregar e descarta. É por isso que o `localhost:3000` do seu PC não está "na internet", e por que pra expor algo você precisa de **redirecionamento de porta** no roteador ou de um túnel (como o `cloudflared` ou o `ngrok`).

Também é por isso que, em tempo real, é sempre o cliente que abre a conexão com o servidor, e não o contrário ([[WebSockets e SSE]]).

Na nuvem, o mesmo existe: servidores numa sub-rede privada saem pra internet por um *NAT gateway*, mas não podem ser alcançados de fora.

## Firewall: a lista de quem entra

O firewall filtra o tráfego por regras: origem, destino, porta e protocolo. A regra de ouro num servidor: **bloquear tudo que entra, e liberar só o necessário**.

```bash
# ufw, no Ubuntu
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp          # SSH (melhor ainda: só do seu IP)
sudo ufw allow 80,443/tcp      # web
sudo ufw enable
```

Na nuvem, o mesmo papel é dos *security groups*, regras ligadas a cada máquina ([[Cloud Computing]]).

> [!warning] Erro comum
> Publicar a porta do banco "pra acessar do meu PC": Postgres na 5432 ou Redis na 6379 abertos pra `0.0.0.0/0`. Robôs varrem a internet o tempo todo atrás dessas portas, e um Redis sem senha exposto é invadido em minutos. Banco e cache ficam em rede privada; pra acessar do seu PC, use um túnel SSH (`ssh -L 5432:localhost:5432 servidor`) ([[Linux para Servidores]]).

## Resumo

- O roteador é a portaria: DHCP dá o número, NAT troca o endereço na saída, firewall barra estranhos.
- DHCP entrega IP, máscara, gateway e DNS automaticamente, por um tempo.
- NAT faz muitos IPs privados saírem por um público; conexões de fora pra dentro não entram sem configuração.
- Firewall: bloquear tudo que entra e liberar só o necessário; na nuvem, security groups.
- Banco e cache nunca abertos pra internet; use rede privada e túnel SSH.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Que serviço explica cada situação: (a) o seu PC ganhou um IP sozinho ao entrar no Wi-Fi; (b) cinco aparelhos da casa aparecem com o mesmo IP pros sites; (c) o servidor não responde na porta 8080 mesmo com a API rodando.
2. Por que um amigo não consegue acessar o `http://192.168.0.23:3000` que roda no seu PC, de outra cidade?
3. Escreva as regras de firewall mínimas pra um servidor que roda Nginx (web) e é administrado por SSH.
4. Por que o modelo de "o cliente abre a conexão" combina com o NAT?
5. Como acessar o Postgres de um servidor a partir do seu PC sem abrir a porta 5432 pra internet?

> [!success]- Gabarito
> 1. (a) DHCP; (b) NAT; (c) firewall (a porta não foi liberada).
> 2. Porque `192.168.0.23` é um IP privado, válido só na sua rede, e o NAT do seu roteador descarta conexões de fora que não têm entrada na tabela. Seria preciso redirecionamento de porta ou um túnel.
> 3. Negar tudo que entra; liberar 22/tcp (de preferência só do seu IP) e 80 e 443/tcp; permitir tudo que sai.
> 4. Porque, ao sair, a conexão cria a entrada na tabela do NAT, e as respostas conseguem voltar; conexões iniciadas de fora não teriam pra onde ir.
> 5. Com um túnel SSH: `ssh -L 5432:localhost:5432 usuario@servidor`, e conectar no `localhost:5432` do seu PC.

## Me teste

> [!question]- O que o DHCP entrega a um aparelho que entra na rede?
> Um IP, a máscara da rede, o gateway padrão e os servidores de DNS, por um tempo determinado.

> [!question]- Como o NAT funciona?
> O roteador troca o IP privado de origem pelo IP público ao sair, anota a troca numa tabela e usa essa tabela pra devolver as respostas ao aparelho certo.

> [!question]- Qual a regra de ouro de um firewall de servidor?
> Bloquear todo o tráfego de entrada por padrão e liberar só as portas e origens necessárias.

> [!question]- Pela classificação de [[Endereços IP e Sub-redes]], por que os IPs da sua casa precisam de NAT pra acessar a internet?
> Porque são de faixas privadas, que não são roteadas na internet; o NAT os troca pelo IP público do roteador.

> [!question]+ Qual a forma mais segura de administrar o banco de produção a partir do seu PC?
> - a) Abrir a porta 5432 pra `0.0.0.0/0` com uma senha forte
> - b) Manter o banco em rede privada e acessar por um túnel SSH
> - c) Desligar o firewall durante o acesso
> - d) Trocar a porta pra 15432
>
> > [!check]- Resposta
> > **b)** O banco nunca fica exposto, e o acesso passa pela autenticação do SSH. Trocar a porta (d) não impede as varreduras.

## Conexões

**Antes:** [[Endereços IP e Sub-redes]] · **Depois:** [[DNS]] · **Relacionados:** [[Linux para Servidores]], [[Cloud Computing]], [[WebSockets e SSE]]
