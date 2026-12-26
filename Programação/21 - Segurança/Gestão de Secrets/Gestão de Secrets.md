---
tipo: nota
importancia: alta
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Criptografia]]"
  - "[[Variáveis de Ambiente]]"
proximo: "[[Auditoria de Dependências]]"
relacionados:
  - "[[CI e CD com GitHub Actions]]"
  - "[[Git Hooks]]"
  - "[[Segurança com Agentes]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Gestão de Secrets

> [!abstract] Por que isso importa
> Uma chave da AWS commitada num repositório público é encontrada por robôs em minutos, e a conta amanhece com milhares de reais em máquinas de mineração. Isso acontece todos os dias, com devs de todos os níveis. Senhas, chaves de API e tokens (os *secrets*) precisam de um tratamento à parte: onde ficam, quem acessa, como trocar, e o que fazer quando um vaza.

**Ao final, você consegue:**
- dizer onde um secret deve ficar em cada ambiente: dev, CI e produção;
- prevenir vazamentos com `.gitignore`, varredura e um hook antes do commit;
- reagir a um vazamento na ordem certa, começando por revogar.

## A chave da casa

O gancho: um secret é a **chave da sua casa**. Você não deixa embaixo do tapete (no código), não tira foto e posta (commit em repositório público), não faz uma cópia pra cada pessoa que passa (o mesmo secret em todo lugar). E se perder, você **troca a fechadura**, não sai procurando a chave na rua.

O que é secret: senhas de banco, chaves de API (pagamento, e-mail, IA), o segredo do JWT, tokens de acesso (GitHub, nuvem), chaves privadas. Tudo que, nas mãos de outra pessoa, deixa ela agir como você.

## Onde cada secret mora

| Ambiente | Onde fica |
|---|---|
| desenvolvimento | `.env` local, no `.gitignore` ([[Variáveis de Ambiente]]) |
| CI (GitHub Actions) | **Secrets do repositório** (Settings → Secrets), usados como `${{ secrets.NOME }}` ([[CI e CD com GitHub Actions]]) |
| produção | o painel de variáveis da plataforma de deploy, ou um cofre (Vault, AWS Secrets Manager, Doppler) |

Três regras valem pra todos:
- **Um secret por ambiente.** A senha do banco de produção não é a mesma do desenvolvimento. Se o `.env` do seu notebook vazar, produção continua segura.
- **Menor privilégio.** Um token que só precisa ler um repositório não tem permissão de apagar repositórios. A chave da API de e-mail só envia e-mail.
- **Nunca em log.** Cuidado com `console.log(process.env)` ou `logger.info(config)`.

> [!warning] Erro comum
> Pôr um secret no front-end, achando que está escondido numa variável `VITE_` ou `NEXT_PUBLIC_`. Tudo que vai pro navegador é público ([[Vite]]). Chave de API paga usada pelo front vira de todo mundo: a chamada precisa passar pela sua API, que guarda a chave.

## Prevenir o vazamento

Camadas, da mais simples à mais forte:

1. **`.gitignore`** com `.env`, `*.pem`, `*.key` desde o primeiro commit.
2. **`.env.example`** com os nomes e valores falsos, pra ninguém precisar commitar o real.
3. **Varredura antes do commit**: uma ferramenta como o `gitleaks` num [[Git Hooks|hook de pre-commit]] procura padrões de chaves (AWS, GitHub, Stripe...) e bloqueia o commit.
4. **Varredura no GitHub**: o *secret scanning* e o *push protection* do GitHub recusam o push quando detectam uma chave conhecida.

## Quando vaza: a ordem importa

Vazou (commitou, colou num chat, apareceu num print, foi parar num log)? A ordem:

1. **Revogue e gere outro.** Na hora. No painel do serviço, invalide a chave vazada e crie uma nova. Isso é trocar a fechadura: a chave vazada para de funcionar.
2. **Atualize** onde ela é usada (produção, CI, `.env` de quem precisa).
3. **Investigue**: os logs do serviço mostram uso da chave vazada? O que foi acessado?
4. **Só então** limpe o histórico, se quiser. Apagar o arquivo, ou até reescrever o histórico do Git, **não desfaz** o vazamento: o repositório pode já ter sido clonado, e os robôs que varrem o GitHub leem os commits em minutos.

> [!warning] Erro comum
> Achar que "apaguei no commit seguinte, então resolveu". O secret continua no histórico do Git, legível pra qualquer um com acesso ao repositório. A única correção é o passo 1: revogar. Tudo o mais é complemento.

E um cuidado moderno: agentes de IA com acesso ao terminal e aos arquivos também podem ler e enviar o seu `.env` pra onde não deviam. Limite o que eles acessam ([[Segurança com Agentes]]).

## Resumo

- Secret é a chave da casa: nada de tapete (código), nada de foto postada (commit), e perdeu, troca a fechadura.
- Dev no `.env` ignorado; CI nos Secrets do repositório; produção na plataforma ou num cofre.
- Um secret por ambiente, com o menor privilégio, e nunca em log nem no front.
- Prevenção em camadas: `.gitignore`, `.env.example`, varredura no pre-commit e no GitHub.
- Vazou: revogue primeiro, atualize, investigue; apagar do Git não desfaz nada.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (25 min).** Blinde o repositório do Duos: confira o `.gitignore` (`.env`, `*.pem`, `backups/`, `uploads/`); instale o `gitleaks` num hook de pre-commit; ative o *secret scanning* e o *push protection* nas configurações do repositório no GitHub; e escreva no README uma seção "Variáveis de ambiente" explicando de onde cada secret vem em cada ambiente. Por fim, teste: tente commitar um arquivo com uma chave falsa no formato de um token do GitHub (`ghp_` seguido de 36 caracteres).

> [!todo] Pronto quando
> - o commit com a chave falsa é bloqueado pelo hook;
> - `git log -p | grep -i "senha\|secret\|token"` não mostra nenhum secret de verdade no histórico;
> - o README diz onde configurar cada variável em dev, CI e produção;
> - você sabe dizer, de cabeça, os quatro passos se o `JWT_SECRET` vazar.

> [!tip]- Dica
> Um jeito simples de rodar o gitleaks no pre-commit sem instalar nada global: `npx husky init` e, no `.husky/pre-commit`, a linha `docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest protect --staged --source /repo`. Ou instale o binário do gitleaks e use `gitleaks protect --staged`.

> [!success]- Solução
> ```gitignore
> .env
> .env.*
> !.env.example
> *.pem
> *.key
> backups/
> uploads/
> ```
> ```bash
> # .husky/pre-commit
> gitleaks protect --staged --redact -v
> ```
> Se o `JWT_SECRET` vazar: (1) gerar um novo e trocar em produção (isso desloga todo mundo, já que os tokens antigos deixam de valer, e é o comportamento desejado); (2) atualizar CI e os `.env` locais; (3) olhar os logs atrás de tokens forjados; (4) limpar o histórico se o segredo estava no Git. O erro mais comum é inverter a ordem e gastar uma hora reescrevendo o histórico enquanto o segredo vazado continua válido.

## Me teste

> [!question]- Onde um secret deve ficar no desenvolvimento, no CI e em produção?
> No desenvolvimento, num `.env` fora do Git; no CI, nos Secrets do repositório; em produção, no painel de variáveis da plataforma ou num cofre de secrets.

> [!question]- Qual o primeiro passo quando um secret vaza?
> Revogar o secret vazado e gerar um novo, pra que o antigo pare de funcionar; o resto vem depois.

> [!question]- Por que usar um secret diferente em cada ambiente?
> Pra que o vazamento de um ambiente (como o `.env` do notebook) não comprometa os outros, principalmente produção.

> [!question]- Por que a validação na inicialização, vista em [[Variáveis de Ambiente]], não deve dar valor padrão a um secret?
> Porque, se alguém esquecer de configurá-lo em produção, a aplicação subiria com um valor conhecido (como "segredo"), que qualquer um poderia usar; sem padrão, ela se recusa a subir.

> [!question]+ Você commitou uma chave de API e deu push num repositório público. O que fazer primeiro?
> - a) Apagar o arquivo e fazer outro commit
> - b) Reescrever o histórico do Git com força
> - c) Revogar a chave no painel do serviço e gerar outra
> - d) Tornar o repositório privado
>
> > [!check]- Resposta
> > **c)** Só revogar faz a chave vazada parar de funcionar. Apagar (a), reescrever (b) ou esconder o repositório (d) não desfaz cópias que já podem ter sido feitas, e robôs varrem o GitHub em minutos.

## Conexões

**Antes:** [[Criptografia]], [[Variáveis de Ambiente]] · **Depois:** [[Auditoria de Dependências]] · **Relacionados:** [[CI e CD com GitHub Actions]], [[Git Hooks]], [[Segurança com Agentes]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
