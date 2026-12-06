---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Terminal]]"
proximo: "[[DevTools]]"
relacionados:
  - "[[GitHub e Pull Requests]]"
  - "[[Git Básico]]"
  - "[[Bash]]"
  - "[[Docker]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# SSH

> [!abstract] Por que isso importa
> No primeiro dia no time, o onboarding pede: "gere uma chave SSH e cadastre no GitHub da empresa". Meses depois, alguém pede pra você olhar o log da API no servidor de homologação. Nos dois casos é SSH. Quem entende o par de chaves resolve um `Permission denied (publickey)` sozinho e sabe que nunca deve colar a chave privada no chat do time.

**Ao final, você consegue:**
- gerar um par de chaves e dizer qual vai pro GitHub ou pro servidor e qual nunca sai do seu computador;
- conectar num servidor e criar apelidos no `~/.ssh/config` pra não digitar usuário, endereço e porta toda vez;
- diagnosticar `Permission denied (publickey)` e reagir certo ao aviso `REMOTE HOST IDENTIFICATION HAS CHANGED`.

## O cadeado e a chave

O **SSH** (*Secure Shell*) abre um terminal em outro computador pela rede, com tudo **criptografado**: ninguém no Wi-Fi do café ou no provedor consegue ler o que passa. E em vez de senha, ele usa um **par de chaves** que você gera no seu computador:

```bash
ssh-keygen -t ed25519 -C "seu@email.com"
# -t ed25519 → o tipo de chave moderno e recomendado
# -C         → só um comentário, pra você reconhecer a chave depois
```

O comando cria dois arquivos em `~/.ssh/` (no Windows, `C:\Users\voce\.ssh\`): `id_ed25519`, a chave **privada**, e `id_ed25519.pub`, a chave **pública**.

Pense num **cadeado e na sua chave**. A pública é o cadeado: você faz quantas cópias quiser e entrega pro GitHub e pros servidores, que o instalam na porta. A privada é a única chave que abre esses cadeados, e ela nunca sai do seu bolso. Qualquer um pode ver o cadeado; só você abre.

Daí sai a resposta da pergunta clássica "qual vai pro servidor?": a **pública**, o `.pub`. Ela entra nas configurações de SSH do GitHub ou no arquivo `~/.ssh/authorized_keys` do servidor. No Linux e no macOS, `ssh-copy-id ana@192.168.0.10` faz isso por você; no Windows esse comando não vem instalado, então copie o conteúdo do `.pub` e cole numa linha nova do `authorized_keys` do servidor.

> [!warning] Erro comum
> Colar a chave **privada** no GitHub, num chat ou num ticket. Quem tem esse arquivo entra em tudo como se fosse você. Se isso acontecer, apague a chave de todos os lugares onde ela estava cadastrada e gere outra. O que se compartilha é sempre o arquivo que termina em `.pub`.

Na geração, o `ssh-keygen` pede uma **passphrase** (frase-senha). Coloque: se alguém copiar sua chave privada, ainda vai precisar da frase. Pra não digitá-la a cada conexão, o **ssh-agent** guarda a chave destravada enquanto você está logado (o desafio mostra como ligar no Windows).

## Conectar, e o arquivo que poupa digitação

Com a chave instalada no servidor, entrar é um comando:

```bash
ssh ana@192.168.0.10           # usuário@endereço
ssh -p 2222 ana@192.168.0.10   # numa porta diferente (o padrão é a 22)
```

Se der certo, o prompt muda, e tudo o que você digitar roda **lá**. Pra sair, `exit`.

Digitar usuário, endereço e porta toda vez cansa. O arquivo `~/.ssh/config` cria **apelidos**:

```text
Host homolog
    HostName 192.168.0.10
    User ana
    Port 2222
    IdentityFile ~/.ssh/id_ed25519
```

A partir daí, `ssh homolog` basta. E o mesmo apelido vale pro `scp`, que copia arquivos pela mesma conexão segura:

```bash
scp relatorio.pdf homolog:/home/ana/   # envia
scp -r homolog:/var/log/app ./logs     # baixa uma pasta inteira (-r)
```

Pro GitHub, o teste é este:

```bash
ssh -T git@github.com
# Hi seu-usuario! You've successfully authenticated, but GitHub does not provide shell access.
```

Com a chave cadastrada, o repositório precisa usar a URL SSH (`git@github.com:usuario/repo.git`), não a HTTPS. `git remote -v` mostra qual está em uso.

> [!warning] Erro comum
> `Permission denied (publickey)`: o servidor não aceitou nenhuma das suas chaves. Suspeitas, em ordem: a pública não está no `authorized_keys` (ou não foi cadastrada no GitHub); no Linux e no macOS, as permissões estão abertas demais, e o SSH se recusa a usar uma chave que outros usuários conseguem ler (`chmod 700 ~/.ssh` e `chmod 600 ~/.ssh/id_ed25519` resolvem); ou o SSH está oferecendo outra chave. Rode `ssh -v` no mesmo comando: ele mostra cada chave tentada e onde falhou.

## O aviso que você nunca ignora

Na primeira conexão com um servidor, o SSH mostra a **impressão digital** dele (o *fingerprint*, um código único daquela máquina) e pergunta se você confia. Respondendo `yes`, ela vai pro `~/.ssh/known_hosts`, e nas próximas vezes o SSH confere em silêncio se é o mesmo servidor. Até que um dia aparece:

```text
WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!
```

A impressão digital mudou. Pode ser inofensivo (o servidor foi reinstalado e ganhou identidade nova) ou pode ser alguém se passando pelo servidor pra interceptar a conexão, o ataque *man-in-the-middle*. O SSH não sabe qual dos dois é, então para tudo.

A tentação é achar no Google o comando que faz o aviso sumir. **Não faça isso às cegas.** Confirme com quem cuida do servidor que ele foi reinstalado e só então remova a entrada antiga:

```bash
ssh-keygen -R 192.168.0.10   # apaga a impressão antiga desse servidor do known_hosts
```

No caso do GitHub, as impressões digitais oficiais estão publicadas na documentação dele: compare antes de responder `yes`.

> [!info]- Aprofundamento: túnel e servidor sem senha
> `ssh -L 5433:localhost:5432 homolog` cria um **túnel**: enquanto o comando roda, conectar em `localhost:5433` no seu computador é o mesmo que conectar no Postgres da porta 5432 do servidor, com tudo criptografado. É assim que se acessa um banco sem expô-lo na internet.
> Num servidor seu, depois de confirmar que a chave funciona, dá pra desligar o login por senha com `PasswordAuthentication no` no `/etc/ssh/sshd_config`. Quem não tem chave cadastrada não entra, nem tentando milhões de senhas.

## Resumo

- A chave privada nunca sai do seu computador; a pública (`.pub`) vai pro GitHub e pro `authorized_keys` do servidor.
- `ssh usuario@endereco` conecta; o `~/.ssh/config` cria apelidos que valem pro `ssh` e pro `scp`.
- `Permission denied (publickey)`: chave não cadastrada, permissões abertas ou chave errada. `ssh -v` mostra qual.
- `REMOTE HOST IDENTIFICATION HAS CHANGED` é um alarme: confirme antes de rodar `ssh-keygen -R`.
- Passphrase na chave e ssh-agent pra não digitá-la toda hora.

## Pratique

**Onde fazer:** na sua máquina (`~/.ssh`) e no GitHub; a chave privada nunca entra em repositório nenhum.

**Desafio (35 min).** Passe um repositório seu do GitHub (o do vault serve) a usar SSH no Windows. Gere uma chave `ed25519` **com passphrase**, deixe o ssh-agent do Windows guardando ela, cadastre a pública no GitHub (Settings > SSH and GPG keys > New SSH key) e troque o remote do repositório de HTTPS pra SSH. Por fim, faça um commit e um push.

> [!todo] Pronto quando
> - `ssh -T git@github.com` responde `Hi seu-usuario!`;
> - `git remote -v` mostra uma URL começando com `git@github.com:`;
> - o `git push` sai sem pedir usuário, senha nem a passphrase (ela foi pedida uma vez só, no `ssh-add`).

> [!tip]- Dica
> No Windows, o serviço `ssh-agent` vem **desligado**: ele precisa ser ligado uma vez num PowerShell de administrador. E o Git for Windows usa o SSH que vem com ele, não o do Windows; se o push continuar pedindo a passphrase, é porque ele não está falando com o agente que você ligou.

> [!success]- Solução
> ```powershell
> # 1. Gerar a chave (aceite o caminho padrão e digite uma passphrase)
> ssh-keygen -t ed25519 -C "seu@email.com"
>
> # 2. Ligar o agente (PowerShell como administrador, só uma vez)
> Get-Service ssh-agent | Set-Service -StartupType Automatic
> Start-Service ssh-agent
>
> # 3. Num PowerShell comum: guardar a chave no agente (pede a passphrase uma vez)
> ssh-add $env:USERPROFILE\.ssh\id_ed25519
>
> # 4. Fazer o Git usar o SSH do Windows, que fala com esse agente
> git config --global core.sshCommand "C:/Windows/System32/OpenSSH/ssh.exe"
>
> # 5. Copiar a pública e colar no GitHub (Settings > SSH and GPG keys)
> Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub | Set-Clipboard
> ssh -T git@github.com
>
> # 6. Trocar o remote (na pasta do repositório)
> git remote set-url origin git@github.com:seu-usuario/seu-repo.git
> git remote -v
> ```
> Funciona porque o GitHub confere a sua chave privada contra a pública cadastrada, e o agente entrega a chave já destravada. O erro mais comum é pular o passo 4: o Git usa o próprio SSH, que não enxerga o agente do Windows, e a passphrase volta a ser pedida a cada push. Se quiser o selo "Verified" nos commits, o GitHub aceita a mesma chave pra assinar; a documentação de SSH dele mostra o passo a passo.

## Me teste

> [!question]- Por que a chave pública pode ser compartilhada e a privada não?
> A pública é o "cadeado": só serve pra conferir quem tem a chave certa, então pode estar em qualquer servidor. A privada é a "chave" que abre todos esses cadeados; quem tem o arquivo entra como você.

> [!question]- Deu `Permission denied (publickey)`. O que checar?
> Se a pública está no `authorized_keys` do servidor (ou cadastrada no GitHub), se as permissões estão certas no Linux/macOS (700 na pasta `~/.ssh`, 600 na chave privada) e, com `ssh -v`, qual chave o SSH está oferecendo.

> [!question]- Pra que serve o `~/.ssh/config`?
> Pra criar apelidos com usuário, endereço, porta e chave de cada servidor. Com um `Host homolog` configurado, `ssh homolog` e `scp arq homolog:/caminho` funcionam sem repetir os dados.

> [!question]- Apareceu `REMOTE HOST IDENTIFICATION HAS CHANGED`. O que fazer?
> Parar e confirmar com quem cuida do servidor se ele foi reinstalado, porque também pode ser um ataque *man-in-the-middle*. Só depois de confirmado, remover a entrada antiga com `ssh-keygen -R endereco`.

> [!question]+ Pra acessar um servidor sem senha, qual arquivo vai pra ele?
> - a) `~/.ssh/id_ed25519`
> - b) `~/.ssh/known_hosts`
> - c) `~/.ssh/config`
> - d) `~/.ssh/id_ed25519.pub`
>
> > [!check]- Resposta
> > **d)** Vai a pública (`.pub`), que entra no `authorized_keys` do servidor. A a) é o erro perigoso: a privada nunca sai do seu computador.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `ssh-keygen -t ed25519 -C "email"` | Gera um par de chaves |
| `ssh usuario@host` / `ssh -p 2222 ...` | Conecta / numa porta diferente |
| `ssh-copy-id usuario@host` | Instala a pública no servidor (Linux/macOS) |
| `ssh-add caminho/da/chave` | Guarda a chave no ssh-agent |
| `ssh -T git@github.com` | Testa a autenticação no GitHub |
| `ssh -v ...` | Mostra os detalhes, pra depurar |
| `scp origem destino` / `scp -r` | Copia arquivo / pasta pelo SSH |
| `ssh-keygen -R host` | Remove um servidor do `known_hosts` |
| `ssh -L local:localhost:remota host` | Cria um túnel |

- [GitHub Docs: conectar com SSH](https://docs.github.com/pt/authentication/connecting-to-github-with-ssh): em português, do gerar a chave ao testar, com abas pra Windows, macOS e Linux.
- [Manuais do OpenSSH](https://www.openssh.com/manual.html): a referência oficial de cada comando e opção.

## Conexões

**Antes:** [[Terminal]] · **Depois:** [[DevTools]] · **Relacionados:** [[GitHub e Pull Requests]], [[Git Básico]], [[Bash]], [[Docker]]
