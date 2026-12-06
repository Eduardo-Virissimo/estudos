---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Cloud Computing]]"
  - "[[Docker Compose]]"
proximo: "[[Infraestrutura como Código (IaC)]]"
relacionados:
  - "[[Escalabilidade e Disponibilidade]]"
  - "[[Load Balancer e CDN]]"
  - "[[Monólito e Microsserviços]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Kubernetes

> [!abstract] Por que isso importa
> Em empresas médias e grandes, os containers não rodam com `docker compose up`: rodam num cluster Kubernetes, que distribui a aplicação entre dezenas de máquinas, reinicia o que cai e escala quando o movimento cresce. Pra júnior, ninguém espera que você monte um cluster. O que ajuda é reconhecer o vocabulário (pod, deployment, service), ler um manifesto e saber que, pra um projeto pequeno, Kubernetes é exagero. *(Pode pular pra júnior.)*

**Ao final, você consegue:**
- explicar o que um orquestrador de containers faz;
- reconhecer pod, deployment, service e ingress num manifesto;
- dizer quando Kubernetes vale a pena e quando é exagero.

## O gerente do porto

O gancho: o Docker é o **contêiner de navio**; o Compose arruma alguns contêineres num **barco só** (uma máquina). O Kubernetes é o **gerente do porto inteiro**: dezenas de navios (máquinas), milhares de contêineres. Você não diz "ponha este contêiner naquele navio"; você diz "quero 3 contêineres da API sempre funcionando", e ele decide onde, substitui os que afundam e redistribui quando um navio sai de serviço.

A ideia central é **declarativa**: você descreve o **estado desejado**, e o Kubernetes trabalha sem parar pra que o estado real fique igual.

## O vocabulário

| Objeto | O que é | No porto |
|---|---|---|
| **pod** | um ou mais containers rodando juntos; a menor unidade | um contêiner no navio |
| **deployment** | "mantenha N pods desta imagem", com atualização gradual | a ordem "sempre 3 contêineres da API" |
| **service** | um endereço fixo que distribui pros pods (que nascem e morrem com IPs novos) | o balcão da API, não importa em qual navio ela está |
| **ingress** | a entrada HTTP de fora pro cluster, por domínio e caminho | o portão do porto ([[Nginx e Proxy Reverso]]) |
| **configmap / secret** | configuração e segredos injetados nos pods | a papelada de cada carga |
| **node** | uma máquina do cluster | um navio |

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: duos-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: duos-api } }
  template:
    metadata: { labels: { app: duos-api } }
    spec:
      containers:
        - name: api
          image: ghcr.io/duos/api:1.4.0
          ports: [{ containerPort: 3000 }]
          envFrom: [{ secretRef: { name: duos-api-env } }]
          readinessProbe: { httpGet: { path: /saude, port: 3000 } }
---
apiVersion: v1
kind: Service
metadata: { name: duos-api }
spec:
  selector: { app: duos-api }
  ports: [{ port: 80, targetPort: 3000 }]
```

```bash
kubectl apply -f api.yaml         # "este é o estado que eu quero"
kubectl get pods                  # quem está rodando
kubectl logs -f deploy/duos-api   # logs
kubectl rollout undo deploy/duos-api   # rollback
```

O `readinessProbe` é o health check da nota de [[Deploy]]: o pod só recebe tráfego quando responde. Mudar a `image` pra `1.5.0` e aplicar faz um rolling deploy ([[Rollback e Estratégias de Deploy]]).

## Exagero ou não

Kubernetes resolve problemas de **escala**: muitos serviços, muitas máquinas, muitos times. Ele também traz muita complexidade: rede, armazenamento, permissões, atualizações do próprio cluster.

> [!warning] Erro comum
> Pôr um projeto pessoal ou uma startup de três pessoas num cluster Kubernetes "pra ficar profissional". O time passa mais tempo cuidando do cluster do que do produto. Uma PaaS, ou um Compose numa VPS, atende a esmagadora maioria dos projetos; Kubernetes chega quando a dor de não tê-lo aparece.

Se quiser praticar, rode um cluster local com `kind` ou `minikube`, aplique o manifesto acima e mate um pod com `kubectl delete pod` pra ver outro nascer no lugar.

## Resumo

- O Kubernetes é o gerente do porto: você declara o estado desejado, ele mantém.
- Pod é a unidade; deployment mantém N pods e atualiza aos poucos; service dá um endereço fixo; ingress é a entrada HTTP.
- `kubectl apply` aplica o estado; `get`, `logs` e `rollout undo` no dia a dia.
- Probes são os health checks que decidem se o pod recebe tráfego.
- É ferramenta de escala; pra projetos pequenos, é exagero.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Associe: (a) pod; (b) deployment; (c) service; (d) ingress — a (1) entrada HTTP de fora pelo domínio; (2) endereço fixo que distribui entre os pods; (3) a menor unidade, com um ou mais containers; (4) mantém N cópias e faz atualizações graduais.
2. Um pod da API caiu. O que o Kubernetes faz, e por que os clientes quase não percebem?
3. Por que a API é acessada por um service, e não pelo IP de um pod?
4. O que significa dizer que o Kubernetes é declarativo?
5. Uma startup de 3 devs, com uma API e um front, pergunta se deve usar Kubernetes. O que você responde?

> [!success]- Gabarito
> 1. a-3, b-4, c-2, d-1.
> 2. O deployment percebe que há menos pods que o desejado e cria outro; enquanto isso, o service manda o tráfego só pros pods saudáveis.
> 3. Porque pods são descartáveis: nascem e morrem com IPs diferentes. O service mantém um endereço estável e distribui entre os pods que existem no momento.
> 4. Que você descreve o estado desejado (3 réplicas da imagem X), e não os passos; o Kubernetes compara continuamente com o estado real e corrige as diferenças.
> 5. Provavelmente não: uma PaaS ou um Compose numa VPS resolvem com muito menos trabalho. Kubernetes vale quando houver muitos serviços, muita escala ou um time pra mantê-lo.

## Me teste

> [!question]- O que um orquestrador de containers faz?
> Distribui containers entre várias máquinas, mantém a quantidade desejada rodando, reinicia os que caem, escala e faz atualizações graduais.

> [!question]- Qual a diferença entre um pod e um deployment?
> O pod é a unidade que roda os containers; o deployment é a regra que mantém um número de pods de uma imagem e gerencia as atualizações deles.

> [!question]- Pra que serve o `readinessProbe`?
> Pra o Kubernetes só mandar tráfego a um pod quando ele responde que está pronto, como o health check de uma plataforma de deploy.

> [!question]- Que estratégia de [[Rollback e Estratégias de Deploy]] o deployment aplica por padrão ao trocar a imagem?
> O rolling update: troca os pods aos poucos, criando novos e removendo os antigos, sem derrubar o serviço.

> [!question]+ Qual destas situações justifica mais adotar Kubernetes?
> - a) Um portfólio pessoal com uma API e um front
> - b) Uma empresa com dezenas de serviços, vários times e tráfego variável
> - c) Um site estático
> - d) Um script que roda uma vez por dia
>
> > [!check]- Resposta
> > **b)** Kubernetes resolve problemas de escala e de muitos serviços. Nos outros casos, a complexidade dele custa mais do que resolve.

## Conexões

**Antes:** [[Cloud Computing]], [[Docker Compose]] · **Depois:** [[Infraestrutura como Código (IaC)]] · **Relacionados:** [[Escalabilidade e Disponibilidade]], [[Load Balancer e CDN]], [[Monólito e Microsserviços]]
