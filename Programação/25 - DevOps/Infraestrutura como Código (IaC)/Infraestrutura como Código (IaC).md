---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Kubernetes]]"
  - "[[Cloud Computing]]"
proximo: "[[Observabilidade]]"
relacionados:
  - "[[Git Básico]]"
  - "[[CI e CD com GitHub Actions]]"
  - "[[Migrations e Seeds]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Infraestrutura como Código (IaC)

> [!abstract] Por que isso importa
> Se o servidor, o banco e o bucket foram criados clicando num painel, ninguém sabe exatamente como estão configurados, recriar tudo depois de um desastre leva dias, e criar um ambiente de staging igual é um jogo dos sete erros. Infraestrutura como Código descreve tudo isso em arquivos versionados no Git, revisados em PR e aplicados por uma ferramenta. Pra júnior, basta entender a ideia e ler um arquivo do Terraform. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o que é IaC e os problemas que resolve;
- ler um arquivo simples do Terraform e entender `plan` e `apply`;
- reconhecer o perigo de alterar à mão o que é gerenciado por código.

## A planta da casa

O gancho: montar infraestrutura clicando no painel é **construir uma casa sem planta**, de cabeça. Funciona, mas ninguém consegue construir outra igual, e quando algo quebra, ninguém sabe como era. IaC é **ter a planta**: dá pra construir de novo, construir uma cópia (staging), e cada mudança na planta é discutida antes de virar obra.

É a mesma ideia das [[Migrations e Seeds|migrations]], só que pra infraestrutura: em vez de alterar o banco à mão, você escreve um arquivo que descreve a mudança, versiona, e uma ferramenta aplica.

## O Terraform

A ferramenta mais usada é o **Terraform** (e o OpenTofu, a versão aberta dele). Você descreve o que quer:

```hcl
# main.tf
resource "aws_s3_bucket" "avatares" {
  bucket = "duos-avatares-prod"
}

resource "aws_db_instance" "banco" {
  identifier        = "duos-prod"
  engine            = "postgres"
  engine_version    = "17"
  instance_class    = "db.t4g.micro"
  allocated_storage = 20
  username          = "duos"
  password          = var.senha_banco     # vem de fora, nunca escrita aqui
  backup_retention_period = 7
}
```

E o fluxo tem duas etapas:

```bash
terraform plan    # mostra o que VAI mudar: + criar, ~ alterar, - destruir. Não muda nada.
terraform apply   # aplica, depois de você conferir o plano
```

O `plan` é o coração: num PR, o time vê "isto vai criar um bucket e alterar o banco" antes de qualquer coisa acontecer, igual a um diff de código.

> [!warning] Erro comum
> Ler o `plan` por cima e aprovar um `-/+ destroy and then create replacement` no banco de produção. Algumas mudanças (como trocar certos atributos) fazem o Terraform **apagar e recriar** o recurso, com os dados junto. Toda linha com `destroy` no plano merece parar e entender.

## O estado e o drift

O Terraform guarda um arquivo de **estado** com o que ele criou, pra comparar com o código. Em time, esse estado fica num lugar compartilhado e travado (um bucket remoto), nunca no notebook de alguém, e nunca no Git (ele pode conter segredos).

**Drift** é quando a realidade se afasta do código: alguém mudou algo no painel "só rapidinho". No próximo `apply`, o Terraform desfaz a mudança manual (o código manda) ou, pior, a mudança se perde sem ninguém saber por quê. A regra: **o que é gerenciado por código só se muda pelo código**.

## Outros sabores

- **Ansible**: configura máquinas que já existem (instalar pacotes, copiar arquivos), com arquivos YAML.
- **Pulumi**, **AWS CDK**: IaC escrito em TypeScript ou outra linguagem de programação, em vez de HCL.
- O seu `compose.yaml`, o `Dockerfile` e o workflow do GitHub Actions já são pequenos exemplos da mesma ideia: ambiente descrito em arquivo, versionado.

## Resumo

- IaC é a planta da casa: a infraestrutura descrita em arquivos, versionada, revisada e reproduzível.
- Terraform: recursos em `.tf`; `plan` mostra o que muda, `apply` aplica.
- Leia o plano com atenção: `destroy` em recurso com dados é perigo.
- O estado fica num lugar remoto e travado, nunca no Git.
- Drift: o que é código só muda pelo código.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Cite três problemas de criar a infraestrutura só clicando no painel.
2. O que o `terraform plan` mostra, e por que ele é revisado num PR?
3. Um colega aumentou o tamanho do banco pelo painel da AWS durante um pico de acesso. O que acontece no próximo `terraform apply`, e o que ele deveria ter feito?
4. Por que o arquivo de estado do Terraform não vai pro Git?
5. Que semelhança há entre IaC e as migrations de banco?

> [!success]- Gabarito
> 1. Ninguém sabe exatamente a configuração; recriar depois de um desastre é lento e sujeito a erro; criar um ambiente igual (staging) é difícil; não há histórico nem revisão das mudanças.
> 2. Mostra o que será criado, alterado e destruído, sem aplicar nada; revisar no PR permite pegar mudanças perigosas antes de elas acontecerem.
> 3. O Terraform vê a diferença entre o código e a realidade e tenta voltar o banco ao tamanho do código, desfazendo o aumento. Ele deveria ter mudado o código (num PR, mesmo que rápido) ou, numa emergência, atualizado o código logo depois.
> 4. Porque ele pode conter segredos (senhas, chaves) em texto e precisa ser compartilhado com trava pra duas pessoas não aplicarem ao mesmo tempo; um armazenamento remoto faz isso.
> 5. As duas descrevem mudanças em arquivos versionados, revisados e aplicados por uma ferramenta, em vez de alterações manuais; e as duas permitem recriar o estado a partir do zero.

## Me teste

> [!question]- O que é Infraestrutura como Código?
> Descrever servidores, bancos e outros recursos em arquivos versionados, aplicados por uma ferramenta, em vez de configurá-los manualmente num painel.

> [!question]- Qual a diferença entre `terraform plan` e `terraform apply`?
> O `plan` mostra o que mudaria, sem alterar nada; o `apply` executa as mudanças.

> [!question]- O que é drift?
> A diferença entre a infraestrutura real e o que está descrito no código, normalmente causada por mudanças manuais.

> [!question]- Que cuidado com segredos, visto em [[Gestão de Secrets]], aparece no exemplo do Terraform?
> A senha do banco não é escrita no arquivo: vem de uma variável preenchida de fora, e o estado, que pode conter segredos, fica fora do Git.

> [!question]+ O `terraform plan` mostra `-/+ destroy and then create replacement` no banco de produção. O que fazer?
> - a) Aplicar, o Terraform sabe o que faz
> - b) Parar e entender qual mudança causa a recriação, porque recriar o banco apaga os dados
> - c) Rodar `apply` duas vezes
> - d) Apagar o arquivo de estado
>
> > [!check]- Resposta
> > **b)** Recriar um recurso com dados é destrutivo. É preciso descobrir qual atributo força a troca e achar outro caminho (ou planejar backup e migração).

## Conexões

**Antes:** [[Kubernetes]], [[Cloud Computing]] · **Depois:** [[Observabilidade]] · **Relacionados:** [[Git Básico]], [[CI e CD com GitHub Actions]], [[Migrations e Seeds]]
