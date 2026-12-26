---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Autorização e RBAC]]"
  - "[[Bash]]"
  - "[[SSH]]"
proximo: "[[Docker]]"
relacionados:
  - "[[Sistema de Arquivos e Permissões]]"
  - "[[Nginx e Proxy Reverso]]"
  - "[[Logs]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Linux para Servidores

> [!abstract] Por que isso importa
> Quase todo servidor na internet roda Linux, e um dia você vai entrar por SSH numa máquina onde a API caiu, com o chefe perguntando o que houve. Não precisa ser administrador de sistemas: precisa saber se mover, ver o que está rodando, ler os logs, reiniciar um serviço e não deixar a porta aberta pra qualquer um. É o mesmo princípio do menor privilégio da nota anterior, agora aplicado à máquina.

**Ao final, você consegue:**
- criar um usuário sem privilégios e proteger o acesso por SSH num servidor novo;
- gerenciar serviços com `systemctl` e ler logs com `journalctl`;
- investigar processos, portas, disco e memória quando algo dá errado.

## O apartamento alugado

O gancho: um servidor (uma VPS) é **um apartamento alugado, vazio, numa cidade distante**. Você só entra pela porta da frente (SSH). Se deixar a porta destrancada (login de root com senha), alguém entra. Os moradores (processos) precisam de um síndico (`systemd`) que os acorde quando caem. E quando algo dá errado, você olha o **livro de ocorrências** do prédio (os logs).

Os primeiros minutos num servidor novo:

```bash
ssh root@203.0.113.10                         # primeiro acesso

apt update && apt upgrade -y                  # atualiza tudo (Debian/Ubuntu)
adduser deploy                                # usuário seu, sem ser root
usermod -aG sudo deploy                       # pode usar sudo quando precisar
mkdir -p /home/deploy/.ssh
cp ~/.ssh/authorized_keys /home/deploy/.ssh/  # mesma chave SSH
chown -R deploy:deploy /home/deploy/.ssh
```

Depois, em `/etc/ssh/sshd_config`, desligue o login de root e o login por senha:

```text
PermitRootLogin no
PasswordAuthentication no
```

```bash
sudo systemctl restart ssh
sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable   # firewall: só SSH e web
```

> [!warning] Erro comum
> Desligar o login por senha **antes** de testar o login por chave com o usuário novo, e ficar trancado do lado de fora. Teste `ssh deploy@...` numa **outra** janela do terminal, sem fechar a sessão atual, e só então reinicie o SSH.

Robôs tentam logar como `root` em todo IP público, o dia inteiro. Com chave SSH e sem senha, essas tentativas não dão em nada.

## systemd: o síndico

O `systemd` sobe os serviços na inicialização, reinicia os que caem e guarda os logs. Você o comanda com `systemctl`:

```bash
sudo systemctl status nginx       # está rodando? desde quando? últimas linhas de log
sudo systemctl restart nginx
sudo systemctl enable nginx       # sobe sozinho quando o servidor liga
```

Pra a sua API virar um serviço, um arquivo de unidade:

```ini
# /etc/systemd/system/duos-api.service
[Unit]
Description=API do Duos
After=network.target

[Service]
User=deploy
WorkingDirectory=/home/deploy/duos/api
EnvironmentFile=/home/deploy/duos/api/.env
ExecStart=/usr/bin/node dist/server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now duos-api
```

Repare: `User=deploy`, não root. Se alguém explorar a API, ganha só o que o usuário `deploy` pode fazer. (Na prática, muita gente roda a API em [[Docker]], e o Docker é o serviço que o systemd mantém de pé.)

## O livro de ocorrências

```bash
journalctl -u duos-api -f            # logs do serviço, ao vivo
journalctl -u duos-api --since "1 hour ago"
sudo tail -f /var/log/nginx/error.log   # alguns programas escrevem em /var/log
```

## Quando algo dá errado

Um roteiro de investigação, do mais comum ao menos:

```bash
systemctl status duos-api      # 1. o serviço está de pé?
journalctl -u duos-api -n 100  # 2. o que ele disse antes de cair?
ss -tlnp                       # 3. quem está escutando em qual porta?
df -h                          # 4. o disco encheu? (causa clássica: logs e backups)
free -h                        # 5. acabou a memória?
htop                           # 6. quem está comendo CPU e memória?
```

> [!warning] Erro comum
> Disco cheio por logs que nunca são apagados. Quando o disco chega a 100%, o banco para de gravar, e a aplicação cai de formas estranhas. O `journald` limita o próprio tamanho, mas logs de aplicação em arquivo precisam de rotação (`logrotate`) e backups precisam de retenção ([[Backup e Restore]]).

As permissões de arquivo (`chmod`, `chown`, o `rwx`) são assunto da nota [[Sistema de Arquivos e Permissões]]; aqui, basta lembrar que o `.env` deve ser legível só pelo dono: `chmod 600 .env`.

## Resumo

- Servidor é um apartamento alugado: só se entra por SSH, então tranque a porta.
- Servidor novo: atualizar, criar usuário com sudo, chave SSH, desligar root e senha, firewall.
- O systemd é o síndico: `systemctl status/restart/enable`; sua API vira uma unidade com `Restart=always` e `User` sem privilégio.
- Logs com `journalctl -u serviço -f` e em `/var/log`.
- Investigação: status, logs, portas (`ss`), disco (`df`), memória (`free`), processos (`htop`).

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/servidor`: uma máquina virtual local (Multipass ou WSL) ou uma VPS barata que você apaga no fim.

**Desafio (45 min).** Numa máquina Linux limpa, faça o roteiro do servidor novo (usuário `deploy`, chave SSH, root e senha desligados, firewall) e coloque uma API Node mínima (um `GET /saude` que responde `ok`) como serviço do systemd. Depois, mate o processo com `kill` e veja o systemd trazê-lo de volta.

> [!todo] Pronto quando
> - `ssh root@...` é recusado e `ssh deploy@...` entra só com a chave;
> - `sudo ufw status` mostra só SSH, 80 e 443 liberadas;
> - `curl localhost:3000/saude` responde, e a API sobe sozinha depois de um `sudo reboot`;
> - depois de um `kill` no processo, `journalctl -u` mostra o reinício automático.

> [!tip]- Dica
> No Windows, o jeito mais rápido de ter um Linux limpo é `multipass launch --name lab` (ou uma distribuição nova no WSL). Pra achar o processo que vai matar: `systemctl status minha-api` mostra o PID na linha "Main PID".

> [!success]- Solução
> ```bash
> # /etc/systemd/system/minha-api.service
> [Unit]
> Description=API de teste
> After=network.target
>
> [Service]
> User=deploy
> WorkingDirectory=/home/deploy/api
> ExecStart=/usr/bin/node server.js
> Restart=always
> RestartSec=2
>
> [Install]
> WantedBy=multi-user.target
>
> sudo systemctl daemon-reload
> sudo systemctl enable --now minha-api
> sudo kill $(systemctl show -p MainPID --value minha-api)
> journalctl -u minha-api -n 20     # mostra "Scheduled restart job" e o novo início
> ```
> O erro mais comum é editar a unidade e esquecer o `daemon-reload`: o systemd continua usando a versão antiga do arquivo, e a mudança "não funciona".

## Me teste

> [!question]- Quais os primeiros passos de segurança num servidor novo?
> Atualizar os pacotes, criar um usuário sem ser root com sudo, configurar login por chave SSH, desligar o login de root e por senha, e ligar um firewall liberando só o necessário.

> [!question]- O que o `systemd` faz por uma aplicação?
> Sobe a aplicação quando o servidor liga, reinicia quando ela cai e guarda os logs dela, consultáveis com `journalctl`.

> [!question]- Que comandos você usaria pra descobrir por que a API parou de responder?
> `systemctl status` pra ver se está de pé, `journalctl -u` pros logs, `ss -tlnp` pras portas, `df -h` pro disco e `free -h`/`htop` pra memória e CPU.

> [!question]- Por que rodar a API com um usuário sem privilégios aplica o princípio visto em [[Autorização e RBAC]]?
> Porque é o menor privilégio aplicado ao processo: se alguém explorar uma falha na API, só consegue fazer o que aquele usuário pode, e não o que o root pode.

> [!question]+ Você editou o arquivo `.service` da API e reiniciou o serviço, mas nada mudou. O que faltou?
> - a) Reiniciar o servidor inteiro
> - b) Rodar `sudo systemctl daemon-reload` antes do restart
> - c) Rodar `apt upgrade`
> - d) Dar `chmod 777` no arquivo
>
> > [!check]- Resposta
> > **b)** O systemd guarda as unidades em memória; o `daemon-reload` faz ele reler os arquivos. Reiniciar o servidor (a) funciona, mas é exagero; `chmod 777` (d) nunca é a resposta.

## Conexões

**Antes:** [[Autorização e RBAC]], [[Bash]], [[SSH]] · **Depois:** [[Docker]] · **Relacionados:** [[Sistema de Arquivos e Permissões]], [[Nginx e Proxy Reverso]], [[Logs]]
