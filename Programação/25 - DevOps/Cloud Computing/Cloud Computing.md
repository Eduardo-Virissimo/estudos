---
tipo: nota
importancia: media
tempo: 40 min
revisao: 10 min
pre-requisitos:
  - "[[Nginx e Proxy Reverso]]"
  - "[[Deploy]]"
proximo: "[[Kubernetes]]"
relacionados:
  - "[[Object Storage]]"
  - "[[Escalabilidade e Disponibilidade]]"
  - "[[Virtualização]]"
  - "[[Infraestrutura como Código (IaC)]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Cloud Computing

> [!abstract] Por que isso importa
> Quase toda empresa roda em nuvem (AWS, Google Cloud, Azure), e vagas pedem "conhecimento em AWS" mesmo pra júnior. Ninguém espera que você saiba os mais de 200 serviços; esperam que você entenda os modelos (IaaS, PaaS, SaaS), reconheça os serviços básicos que aparecem em todo projeto e, principalmente, não deixe uma conta aberta gerando uma fatura de milhares de reais por engano.

**Ao final, você consegue:**
- explicar IaaS, PaaS e SaaS e onde cada ferramenta que você usou se encaixa;
- reconhecer os serviços básicos da AWS e os equivalentes nos outros provedores;
- proteger a sua conta de sustos na fatura e de acessos indevidos.

## Morar: comprar, alugar ou hotel

O gancho: ter onde rodar a aplicação é como ter onde morar.
- **Servidor próprio** (*on-premises*): **comprar uma casa**. Tudo é seu: o telhado que vaza também.
- **IaaS** (*Infrastructure as a Service*): **alugar um apartamento vazio**. As paredes e a luz são do dono; móveis, limpeza e conserto da torneira são seus. É a máquina virtual: você cuida do sistema operacional pra cima ([[Linux para Servidores]]).
- **PaaS** (*Platform as a Service*): **apartamento mobiliado com serviço**. Você só traz a mala (o código). Render, Railway, Heroku ([[Deploy]]).
- **SaaS** (*Software as a Service*): **hotel**. Você só usa: Gmail, GitHub, Slack.

Quanto mais pra baixo na lista, menos você controla e menos você administra. E existe o *serverless* (funções que rodam só quando chamadas, cobradas por execução, como o AWS Lambda), que é o PaaS levado ao extremo.

## Os serviços que aparecem em todo projeto

| Pra quê | AWS | Google Cloud | Azure |
|---|---|---|---|
| máquina virtual | EC2 | Compute Engine | Virtual Machines |
| arquivos (avatares, backups) | S3 | Cloud Storage | Blob Storage |
| banco relacional gerenciado | RDS | Cloud SQL | Azure SQL / PostgreSQL |
| funções serverless | Lambda | Cloud Functions/Run | Functions |
| containers gerenciados | ECS / EKS | Cloud Run / GKE | Container Apps / AKS |
| CDN | CloudFront | Cloud CDN | Front Door |
| permissões | IAM | IAM | Entra ID / RBAC |

Os nomes mudam, as ideias são as mesmas. O **S3** merece destaque: é o [[Object Storage]] que quase todo projeto usa pra guardar arquivos fora do servidor, e virou um padrão que outros provedores imitam.

**Regiões e zonas**: os provedores têm data centers no mundo todo. Escolha a região perto dos usuários (São Paulo, `sa-east-1`, pro Brasil) e espalhe por **zonas de disponibilidade** (data centers separados na mesma região) quando precisar de alta disponibilidade ([[Escalabilidade e Disponibilidade]]).

## Como não tomar um susto na fatura

Na nuvem, você paga pelo que fica ligado, e é fácil esquecer algo ligado.

1. **Alerta de orçamento** no primeiro dia: "me avise quando passar de US$ 5". Na AWS, em *Billing → Budgets*.
2. **Desligue e apague** o que criou pra estudar. Uma máquina "pequena" esquecida por meses, um banco de teste, um IP fixo não usado: tudo cobra.
3. **Cuidado com o que não parece servidor**: transferência de dados pra fora, NAT Gateway, snapshots, logs guardados pra sempre.
4. **Nível gratuito tem limite e prazo**: muitos serviços são grátis só nos primeiros 12 meses, ou até certo uso.

> [!warning] Erro comum
> Criar chaves de acesso do usuário root da AWS e colocá-las num projeto. Se vazarem ([[Gestão de Secrets]]), quem as tiver pode fazer qualquer coisa na conta, inclusive subir centenas de máquinas de mineração na sua fatura. Proteja o root com MFA e nunca o use no dia a dia; crie usuários ou papéis com o mínimo de permissão no **IAM**, o mesmo princípio de [[Autorização e RBAC]].

## Quando usar o quê

Pra portfólio e projetos pequenos, **PaaS** (com banco gerenciado) é o melhor custo-benefício: você aprende o produto, não a infraestrutura. A nuvem grande faz sentido quando o projeto cresce, quando a empresa já está nela, ou pra aprender os serviços que as vagas pedem, com o alerta de orçamento ligado.

## Resumo

- Casa própria, apartamento vazio (IaaS), mobiliado com serviço (PaaS), hotel (SaaS): menos controle, menos trabalho.
- Serviços básicos: máquinas (EC2), arquivos (S3), banco gerenciado (RDS), funções (Lambda), CDN, IAM; cada provedor tem o seu nome.
- Região perto dos usuários; zonas diferentes pra disponibilidade.
- Fatura: alerta de orçamento no primeiro dia, apague o que não usa, cuidado com cobranças escondidas.
- Root com MFA e sem chaves; permissões mínimas no IAM.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. IaaS, PaaS ou SaaS? (a) uma máquina EC2 onde você instala o Nginx; (b) o Render rodando a API do Duos; (c) o GitHub; (d) o Neon, Postgres gerenciado.
2. O Duos precisa guardar os avatares dos jogadores. Por que não no disco da própria API, e que serviço usar?
3. Cite três coisas que podem gerar cobrança mesmo sem nenhuma máquina "ligada".
4. Por que nunca criar chaves de acesso pro usuário root da AWS?
5. Pra um portfólio com API, banco e front, você escolheria a AWS ou uma PaaS? Justifique.

> [!success]- Gabarito
> 1. (a) IaaS; (b) PaaS; (c) SaaS; (d) PaaS (ou "DBaaS", banco como serviço).
> 2. Porque o disco da instância some num novo deploy e não é compartilhado entre várias instâncias. Use object storage (S3, Cloudflare R2, Cloud Storage).
> 3. Discos e snapshots guardados, IPs fixos não associados, transferência de dados pra fora, NAT Gateway, logs retidos sem limite, bancos parados que ainda cobram armazenamento.
> 4. Porque o root pode tudo na conta, inclusive coisas que nenhuma permissão restringe; se a chave vazar, o estrago não tem limite. O root se usa raramente, com MFA, e o dia a dia vai em identidades do IAM com permissão mínima.
> 5. Uma PaaS: menos trabalho e custo previsível, e o foco fica no produto. A AWS vale pra aprender os serviços, com alerta de orçamento.

## Me teste

> [!question]- Qual a diferença entre IaaS, PaaS e SaaS?
> No IaaS, você recebe a infraestrutura (máquinas virtuais) e cuida do sistema pra cima; no PaaS, entrega só o código e a plataforma roda; no SaaS, só usa um software pronto.

> [!question]- Pra que serve o S3, e por que quase todo projeto usa um serviço assim?
> Pra guardar arquivos (imagens, backups, documentos) fora dos servidores da aplicação, com durabilidade alta e acesso por URL; os servidores ficam descartáveis.

> [!question]- Qual a primeira coisa a configurar numa conta nova de nuvem?
> MFA no usuário root e um alerta de orçamento, pra ser avisado antes de qualquer cobrança inesperada.

> [!question]- Como o princípio do menor privilégio, de [[Autorização e RBAC]], aparece na nuvem?
> No IAM: cada usuário, serviço ou aplicação recebe só as permissões de que precisa (por exemplo, a API só pode ler e gravar num bucket específico), em vez de acesso total à conta.

> [!question]+ Você terminou um estudo na AWS. O que fazer pra não ter surpresa na fatura?
> - a) Só desligar a máquina virtual
> - b) Apagar todos os recursos criados (máquinas, discos, snapshots, IPs, bancos) e manter o alerta de orçamento
> - c) Fechar o navegador
> - d) Trocar a senha
>
> > [!check]- Resposta
> > **b)** Máquina desligada (a) ainda cobra o disco, e outros recursos (IPs, snapshots, bancos) cobram sozinhos. Apagar tudo e manter o alerta é o seguro.

## Conexões

**Antes:** [[Nginx e Proxy Reverso]], [[Deploy]] · **Depois:** [[Kubernetes]] · **Relacionados:** [[Object Storage]], [[Escalabilidade e Disponibilidade]], [[Virtualização]], [[Infraestrutura como Código (IaC)]]
