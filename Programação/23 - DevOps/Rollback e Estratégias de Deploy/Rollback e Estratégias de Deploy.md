---
tipo: nota
importancia: baixa
tempo: 25 min
revisao: 10 min
pre-requisitos:
  - "[[Ambientes (dev, staging, prod)]]"
  - "[[Migrations e Seeds]]"
proximo: "[[Domínio e DNS na Prática]]"
relacionados:
  - "[[Load Balancer e CDN]]"
  - "[[Observabilidade]]"
  - "[[Desfazendo Mudanças (Reset e Revert)]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Rollback e Estratégias de Deploy

> [!abstract] Por que isso importa
> Toda versão nova pode quebrar algo que os testes não pegaram. A pergunta não é "como evitar 100% dos problemas", e sim "quando der errado, quanto tempo e quantos usuários isso custa?". Saber voltar rápido (rollback) e lançar aos poucos (canary, blue-green) é o que transforma um incidente de horas num de minutos. Pra júnior, basta entender as ideias e o cuidado com migrations.

**Ao final, você consegue:**
- fazer rollback de uma versão e explicar por que ele precisa ser rápido;
- distinguir rolling, blue-green e canary;
- planejar uma migration que não impede o rollback (expandir e contrair).

## O desfazer da produção

O gancho: rollback é o **Ctrl+Z da produção**. Nenhum editor de texto sem Ctrl+Z seria usado; nenhum deploy deveria acontecer sem um jeito rápido de voltar. E, como no editor, o desfazer funciona bem com texto, mas não desfaz o e-mail que você já mandou: o que saiu do sistema (dados alterados, mensagens enviadas) não volta junto.

Nas plataformas, cada deploy é guardado, e voltar é um clique ("Rollback" ou "Redeploy" de uma versão anterior). Com imagens Docker com tags por versão, é subir a tag anterior. **Regra: volte primeiro, investigue depois.** Com a versão boa no ar, você tem tempo pra entender o problema com calma (e corrigir com um `git revert`, [[Desfazendo Mudanças (Reset e Revert)]]).

## Três formas de lançar

| Estratégia | Como funciona | Vantagem | Custo |
|---|---|---|---|
| **rolling** | troca as instâncias uma por uma | simples, padrão das plataformas | por um tempo, versões velha e nova convivem |
| **blue-green** | sobe o ambiente novo inteiro (green) ao lado do atual (blue) e vira todo o tráfego de uma vez | rollback instantâneo: vira de volta pro blue | dois ambientes ao mesmo tempo |
| **canary** | manda 5% do tráfego pra versão nova, observa, aumenta aos poucos | um bug atinge poucos usuários | exige boa [[Observabilidade]] pra comparar as versões |

O nome *canary* vem do canário que mineiros levavam pras minas: se o gás aparecesse, o canário sentia primeiro. Os 5% são o canário.

Relacionado: **feature flags**. O código novo vai pro ar **desligado** e é ligado por configuração, pra alguns usuários ou pra todos. Separa "publicar o código" de "lançar a funcionalidade", e o rollback de uma funcionalidade vira desligar uma chave.

## O inimigo do rollback: a migration

O código volta num clique; o banco, não. Se a versão nova **apagou** ou **renomeou** uma coluna, a versão antiga, ao voltar, procura a coluna que não existe mais, e o rollback quebra tudo de novo.

A técnica é **expandir e contrair** (*expand and contract*): toda mudança no banco é feita em passos que funcionam com a versão velha **e** com a nova.

```text
Renomear jogadores.nick → jogadores.apelido:

1. Expandir: migration ADICIONA apelido (nick continua). Código grava nos dois, lê de nick.
2. Migrar:   copia nick → apelido nas linhas antigas. Código passa a ler de apelido.
3. Contrair: quando ninguém mais usa nick (e o rollback pra antes do passo 1 não é mais necessário),
             migration REMOVE nick.
```

Em cada passo, a versão anterior do código ainda funciona com o banco, e o rollback continua possível.

> [!warning] Erro comum
> Uma migration que remove uma coluna no mesmo deploy em que o código para de usá-la. Durante o rolling, as instâncias antigas ainda rodando quebram na hora; e, se der problema, o rollback não tem a coluna. Remover coluna é sempre um deploy **posterior**, separado.

## Resumo

- Rollback é o Ctrl+Z da produção: volte primeiro, investigue depois; dados e e-mails não voltam.
- Rolling troca aos poucos; blue-green vira tudo de uma vez com volta instantânea; canary testa com uma fração dos usuários.
- Feature flags separam publicar o código de lançar a funcionalidade.
- O banco não volta num clique: migrations precisam funcionar com a versão velha e a nova.
- Expandir e contrair: adicionar, migrar, e só depois remover, em deploys separados.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Uma versão nova está dando erro 500 em 20% das requisições. Qual o primeiro passo, e por quê?
2. Que estratégia escolher? (a) uma mudança arriscada num sistema com milhões de usuários e boas métricas; (b) um projeto pequeno numa PaaS; (c) uma mudança que precisa de volta instantânea, com dinheiro pra dois ambientes.
3. Planeje em passos (expandir e contrair) a troca de `jogadores.regiao` (texto) por `jogadores.regiao_id` (referência a uma tabela `regioes`).
4. Por que uma feature flag pode ser mais rápida que um rollback?
5. Durante um rolling deploy, por que a versão nova da API precisa aceitar requisições feitas pelo front antigo?

> [!success]- Gabarito
> 1. Rollback pra versão anterior. Com 20% de erros, cada minuto conta; a investigação pode ser feita com a versão boa no ar.
> 2. (a) canary; (b) rolling (o padrão da plataforma), com rollback de um clique; (c) blue-green.
> 3. Expandir: criar `regioes` e a coluna `regiao_id` (opcional); código grava nas duas, lê de `regiao`. Migrar: preencher `regiao_id` das linhas antigas; código passa a ler de `regiao_id`. Contrair, num deploy posterior: tornar `regiao_id` obrigatória e remover `regiao`.
> 4. Porque desligar a flag só muda uma configuração, sem novo deploy, e afeta só a funcionalidade problemática, mantendo o resto da versão nova.
> 5. Porque, durante a troca, versões diferentes convivem: usuários com o front antigo carregado continuam chamando a API, e quebrar o formato das requisições derruba quem ainda está na versão anterior.

## Me teste

> [!question]- O que é rollback, e o que ele não desfaz?
> É voltar pra versão anterior da aplicação; ele não desfaz efeitos que já saíram do sistema, como dados alterados no banco e e-mails enviados.

> [!question]- Qual a diferença entre blue-green e canary?
> No blue-green, um ambiente novo completo recebe todo o tráfego de uma vez, com volta instantânea pro antigo; no canary, uma pequena parte do tráfego vai pra versão nova, que é observada e ampliada aos poucos.

> [!question]- O que é a técnica de expandir e contrair?
> Fazer mudanças no banco em passos compatíveis com a versão antiga e a nova do código: primeiro adicionar, depois migrar o uso, e só num deploy posterior remover o que ficou velho.

> [!question]- Por que um `git revert`, de [[Desfazendo Mudanças (Reset e Revert)]], é a forma certa de corrigir depois do rollback, e não um `reset` na `main`?
> Porque o revert cria um commit novo que desfaz a mudança, sem reescrever o histórico compartilhado; o reset na `main` reescreveria o histórico que o time e o pipeline já têm.

> [!question]+ Uma versão nova renomeou uma coluna na migration e quebrou em produção. Ao fazer rollback do código, o que acontece?
> - a) Tudo volta ao normal
> - b) O código antigo procura a coluna com o nome antigo, que não existe mais, e continua quebrado
> - c) O banco volta sozinho junto com o código
> - d) A plataforma desfaz a migration automaticamente
>
> > [!check]- Resposta
> > **b)** O rollback volta o código, não o banco. Por isso renomear deve ser feito com expandir e contrair, mantendo a coluna antiga até ninguém mais precisar dela.

## Conexões

**Antes:** [[Ambientes (dev, staging, prod)]], [[Migrations e Seeds]] · **Depois:** [[Domínio e DNS na Prática]] · **Relacionados:** [[Load Balancer e CDN]], [[Observabilidade]], [[Desfazendo Mudanças (Reset e Revert)]]
