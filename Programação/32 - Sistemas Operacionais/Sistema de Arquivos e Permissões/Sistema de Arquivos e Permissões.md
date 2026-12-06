---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Garbage Collector]]"
  - "[[Bash]]"
proximo: "[[Virtualização]]"
relacionados:
  - "[[Linux para Servidores]]"
  - "[[SSH]]"
  - "[[Docker]]"
tags:
  - programacao/sistemas-operacionais
nivel: escrito
revisado:
---

# Sistema de Arquivos e Permissões

> [!abstract] Por que isso importa
> "Permission denied" é um dos erros mais comuns quando você começa a mexer em servidor, Docker e scripts. O SSH se recusa a usar a sua chave porque ela está "aberta demais"; o script não roda porque não é executável; o container não consegue gravar no volume. Todos se resolvem entendendo como o Linux organiza os arquivos e o que o `chmod 755` quer dizer.

**Ao final, você consegue:**
- navegar a árvore de diretórios do Linux e saber o que mora em cada pasta principal;
- ler e alterar permissões (`rwx`, `chmod`, `chown`) em letras e em números;
- resolver os "Permission denied" mais comuns.

## O prédio com crachás

O gancho: o sistema de arquivos é um **prédio**. Cada sala (arquivo ou pasta) tem uma placa na porta com três listas: o que o **dono** da sala pode fazer, o que o **pessoal do mesmo departamento** (o grupo) pode fazer, e o que **qualquer visitante** (os outros) pode fazer. Pra cada um: **ler** o que tem lá, **escrever** (mudar), e **entrar/executar**. O porteiro (o kernel) confere o crachá a cada tentativa.

## A árvore

No Linux, tudo começa na raiz `/`: não há `C:` nem `D:`. Discos e pendrives são "montados" em alguma pasta.

| Pasta | O que mora lá |
|---|---|
| `/home/ana` | os arquivos de cada usuário (o `~`) |
| `/etc` | configurações (`/etc/nginx`, `/etc/ssh`) |
| `/var` | dados que mudam: logs (`/var/log`), bancos, sites |
| `/tmp` | temporários, apagados no reboot |
| `/usr` | programas instalados e bibliotecas |
| `/root` | a casa do superusuário |
| `/proc`, `/dev` | arquivos "de mentira" que expõem processos e dispositivos |

A filosofia Unix: **quase tudo é arquivo**. Um disco é `/dev/sda`; informações de um processo ficam em `/proc/1234/`. Ler e escrever arquivos é a forma universal de conversar com o sistema.

## Lendo as permissões

```bash
$ ls -l
-rwxr-xr-x  1 ana  devs  2048 dez  6 10:00 deploy.sh
drwxr-x---  2 ana  devs  4096 dez  6 10:00 segredos
-rw-------  1 ana  ana    411 dez  6 10:00 id_ed25519
```

```text
-  rwx  r-x  r-x
│   │    │    └── outros:  ler, executar
│   │    └─────── grupo:   ler, executar
│   └──────────── dono:    ler, escrever, executar
└──────────────── tipo: - arquivo, d diretório, l link
```

Em **pastas**, o significado muda um pouco: `r` é listar o conteúdo, `w` é criar e apagar arquivos dentro, e `x` é **entrar** na pasta (sem `x`, nem o `cd` funciona).

## Os números: por que 755

Cada permissão vale um número, e você soma: **r = 4, w = 2, x = 1**.

| Número | Letras | Significado |
|---|---|---|
| 7 | `rwx` | tudo (4+2+1) |
| 6 | `rw-` | ler e escrever (4+2) |
| 5 | `r-x` | ler e executar (4+1) |
| 4 | `r--` | só ler |
| 0 | `---` | nada |

Três dígitos: dono, grupo, outros. Os de sempre:
- `755`: programas e pastas (dono faz tudo; os outros leem e entram).
- `644`: arquivos comuns (dono lê e escreve; os outros leem).
- `600`: segredos (só o dono lê e escreve): chaves SSH, `.env` no servidor.
- `700`: pasta privada (`~/.ssh`).

```bash
chmod +x deploy.sh            # dá permissão de execução (forma em letras)
chmod 600 ~/.ssh/id_ed25519   # chave privada só pro dono
chmod -R 755 /var/www/site    # recursivo
chown ana:devs relatorio.txt  # muda dono e grupo (precisa de sudo)
```

> [!warning] Erro comum
> Resolver "Permission denied" com `chmod 777` (ou `chmod -R 777 /`). Isso dá escrita a **qualquer** usuário e processo da máquina: um invasor que entrar pelo serviço web pode alterar os seus scripts e configurações. O conserto certo é descobrir **quem** precisa de acesso (qual usuário roda o processo) e dar só aquilo, com `chown` pro dono certo e a permissão mínima. O SSH, inclusive, se **recusa** a usar uma chave com permissão aberta demais.

## Usuários, root e sudo

Cada processo roda como algum usuário, e é com o crachá dele que o kernel decide. O **root** é o superusuário: passa por cima de todas as permissões. Por isso:
- você trabalha como usuário comum e usa `sudo` só pro comando que precisa;
- serviços rodam com usuários próprios sem privilégio (o Nginx como `www-data`, a sua API como um usuário `duos`) ([[Linux para Servidores]]);
- containers não deveriam rodar como root (`USER node` no Dockerfile) ([[Docker]]).

Um problema comum com Docker: o container grava num volume como root, e depois o seu usuário no host não consegue apagar os arquivos. A causa é a mesma: o dono dos arquivos é o usuário que os criou.

## Resumo

- O sistema de arquivos é o prédio com crachás: dono, grupo e outros; ler, escrever, executar.
- Tudo parte de `/`: configurações em `/etc`, logs em `/var/log`, usuários em `/home`.
- `rwx` = 4+2+1; `755` pra programas e pastas, `644` pra arquivos, `600` pra segredos.
- Em pastas, `x` é entrar; sem ele, nem o `cd` funciona.
- Nunca `777`: descubra quem precisa de acesso e dê o mínimo; serviços rodam sem root.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/permissoes` (no WSL ou num container `ubuntu`), porque mudar permissões e donos de arquivos reais pode quebrar o seu ambiente.

### Exercícios

1. Traduza pra números: (a) `rwxr-xr-x`; (b) `rw-r--r--`; (c) `rw-------`; (d) `rwxr-x---`.
2. Traduza pra letras: (a) `700`; (b) `640`; (c) `555`.
3. Crie um script `ola.sh` com `echo ola` e tente rodar com `./ola.sh`. Qual erro aparece, e qual comando resolve?
4. Crie uma pasta `cofre`, coloque um arquivo dentro e rode `chmod 600 cofre`. Tente `ls cofre` e `cat cofre/arquivo`. O que acontece, e por quê?
5. O SSH diz `UNPROTECTED PRIVATE KEY FILE! Permissions 0644 are too open`. O que fazer?

> [!success]- Gabarito
> 1. (a) 755; (b) 644; (c) 600; (d) 750.
> 2. (a) `rwx------`; (b) `rw-r-----`; (c) `r-xr-xr-x`.
> 3. `Permission denied`, porque o arquivo não tem permissão de execução; `chmod +x ola.sh` resolve.
> 4. Sem o `x`, a pasta não pode ser "atravessada": o `cat cofre/arquivo` falha com permissão negada, e o `ls` não consegue ler os detalhes dos arquivos. Pastas precisam de `x` (normalmente `700` pra privadas).
> 5. `chmod 600 ~/.ssh/id_ed25519` (só o dono lê e escreve); a pasta `~/.ssh` com `700`.

## Me teste

> [!question]- O que significam as três partes de `rwxr-xr--`?
> Dono: ler, escrever e executar; grupo: ler e executar; outros: só ler.

> [!question]- Por que `chmod 755` é comum em scripts e pastas?
> Porque o dono pode tudo e os outros podem ler e executar (ou entrar, no caso de pastas), sem poder alterar.

> [!question]- Qual a diferença do `x` num arquivo e numa pasta?
> No arquivo, é poder executá-lo como programa; na pasta, é poder entrar nela e acessar o que tem dentro.

> [!question]- Por que, como visto em [[Linux para Servidores]], os serviços devem rodar com usuários próprios e não como root?
> Pra limitar o estrago: se o serviço for invadido, o invasor só tem as permissões daquele usuário, e não o controle da máquina inteira.

> [!question]+ Uma chave SSH privada deve ter qual permissão?
> - a) `777`
> - b) `644`
> - c) `600`
> - d) `755`
>
> > [!check]- Resposta
> > **c)** Só o dono lê e escreve. Com `644` (b), qualquer usuário da máquina poderia ler a chave, e o SSH se recusa a usá-la.

## Conexões

**Antes:** [[Garbage Collector]], [[Bash]] · **Depois:** [[Virtualização]] · **Relacionados:** [[Linux para Servidores]], [[SSH]], [[Docker]]
