---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Gestão de Secrets]]"
  - "[[Gerenciador de Pacotes]]"
  - "[[Tags e Versionamento Semântico]]"
proximo: "[[Autenticação]]"
relacionados:
  - "[[OWASP Top 10]]"
  - "[[CI e CD com GitHub Actions]]"
  - "[[Débito Técnico]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# Auditoria de Dependências

> [!abstract] Por que isso importa
> Um projeto Node típico tem algumas dezenas de dependências diretas e centenas de indiretas: a maior parte do código que roda na sua API não foi escrita por você. Quando uma delas tem uma vulnerabilidade, a sua aplicação tem também. E já aconteceu de pacotes populares serem comprometidos de propósito. Falhas na cadeia de suprimentos estão no [[OWASP Top 10]], e manter dependências em dia é rotina de qualquer time.

**Ao final, você consegue:**
- encontrar dependências com vulnerabilidades conhecidas com `npm audit`;
- avaliar se um alerta é urgente e corrigir sem quebrar o projeto;
- automatizar a vigilância com o Dependabot e reduzir o risco de pacotes maliciosos.

## Os ingredientes do restaurante

O gancho: as dependências são os **ingredientes que o restaurante compra de fornecedores**. Você não planta o tomate, mas, se o tomate estiver contaminado, quem passa mal é o seu cliente. Auditar dependências é **conferir o lote dos fornecedores**: saber de onde vem cada ingrediente, ficar sabendo dos recalls e trocar o lote ruim.

```bash
npm audit
```

```text
express  <4.20.0
Severity: high
express vulnerable to XSS via response.redirect() - https://github.com/advisories/GHSA-...
fix available via `npm audit fix`
node_modules/express

3 vulnerabilities (1 moderate, 2 high)
```

O `npm audit` compara as versões instaladas (inclusive as indiretas, que vêm dentro das suas dependências) com um banco público de vulnerabilidades conhecidas.

## Avaliar antes de sair corrigindo

Nem todo alerta é urgente. Três perguntas:

1. **Qual a gravidade?** `critical` e `high` primeiro.
2. **Chega em produção?** Uma falha numa ferramenta de desenvolvimento (um plugin do linter, em `devDependencies`) quase nunca é explorável na sua API em produção. `npm audit --omit=dev` mostra só o que vai pra produção.
3. **O código vulnerável é usado?** Uma falha no `redirect()` só importa se você usa `redirect()` com dado do usuário. Leia o alerta.

E então, corrija:

```bash
npm audit fix              # atualiza dentro das faixas permitidas no package.json
npm install express@latest # ou atualiza um pacote específico, lendo o changelog
```

> [!warning] Erro comum
> Rodar `npm audit fix --force` sem olhar. Ele aceita pular versões **major** ([[Tags e Versionamento Semântico]]), que por definição trazem mudanças que quebram, e o projeto amanhece sem compilar. Com `--force`, rode os testes logo depois e leia o que mudou; melhor ainda, atualize o pacote major na mão, um de cada vez.

## Atualizar sempre, aos poucos

A forma mais barata de lidar com vulnerabilidades é **não deixar as dependências envelhecerem**. Pular de uma versão de três anos atrás pra atual dá muito trabalho; atualizar um pouco toda semana não dá quase nenhum. Dependência velha é [[Débito Técnico]].

O **Dependabot** (do GitHub) faz isso automaticamente: abre um pull request pra cada atualização, e o seu CI roda os testes nele ([[CI e CD com GitHub Actions]]):

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: "/api"
    schedule: { interval: weekly }
    groups:
      dependencias-menores:
        update-types: [minor, patch]   # junta as atualizações pequenas num PR só
```

Testes bons são o que torna isso seguro: o PR do Dependabot passou nos testes, você mescla com tranquilidade.

## Pacotes maliciosos

O `npm audit` só conhece falhas **já descobertas**. O risco de um pacote **malicioso** se previne de outro jeito:

- **Confira o nome antes de instalar.** Golpistas publicam pacotes com nomes quase iguais aos populares (`expres`, `reactt`), o *typosquatting*.
- **Antes de adicionar uma dependência**, olhe: downloads semanais, data da última versão, quem mantém, se o repositório existe. Uma função de 5 linhas não precisa de um pacote.
- **Commite o `package-lock.json`** e use `npm ci` no CI e no deploy: instala exatamente as versões testadas, sem surpresas.
- **Desconfie de scripts de instalação** (`postinstall`) em pacotes desconhecidos: eles rodam código na sua máquina no `npm install`.

## Resumo

- Dependências são os ingredientes dos fornecedores: a falha delas é a sua falha.
- `npm audit` lista vulnerabilidades conhecidas; `--omit=dev` mostra o que chega em produção.
- Avalie gravidade, se chega em produção e se o código vulnerável é usado; nada de `--force` às cegas.
- Atualize sempre e aos poucos; o Dependabot abre os PRs e os testes dão a segurança.
- Contra pacotes maliciosos: nome conferido, pacote avaliado, lockfile commitado e `npm ci`.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]).

**Desafio (25 min).** Rode `npm audit` e `npm audit --omit=dev` na `api/` e na `web/` do Duos e anote a diferença. Corrija o que for possível sem `--force`, com os testes passando. Configure o Dependabot pros dois diretórios, com as atualizações menores agrupadas, e um passo no CI que falhe com vulnerabilidades `high` ou `critical` de produção.

> [!todo] Pronto quando
> - `npm audit --omit=dev --audit-level=high` passa nas duas pastas (ou você documentou por que um alerta restante não se aplica);
> - o `.github/dependabot.yml` cobre `api/` e `web/`;
> - o CI tem um passo de auditoria que falha em vulnerabilidade alta;
> - o `package-lock.json` está commitado e o CI usa `npm ci`.

> [!tip]- Dica
> No GitHub Actions, o passo é `- run: npm audit --omit=dev --audit-level=high`, dentro da pasta certa (`working-directory: api`). O `--audit-level` faz o comando só falhar a partir daquela gravidade.

> [!success]- Solução
> ```yaml
> # .github/dependabot.yml
> version: 2
> updates:
>   - package-ecosystem: npm
>     directory: "/api"
>     schedule: { interval: weekly }
>     groups: { menores: { update-types: [minor, patch] } }
>   - package-ecosystem: npm
>     directory: "/web"
>     schedule: { interval: weekly }
>     groups: { menores: { update-types: [minor, patch] } }
>
> # trecho do workflow de CI
> - run: npm ci
>   working-directory: api
> - run: npm audit --omit=dev --audit-level=high
>   working-directory: api
> ```
> O erro mais comum é auditar sem `--omit=dev` no CI: o pipeline vive vermelho por causa de alertas em ferramentas de desenvolvimento que nunca chegam em produção, e o time aprende a ignorar o passo, inclusive quando o alerta é real.

## Me teste

> [!question]- O que o `npm audit` faz?
> Compara as versões das dependências instaladas, diretas e indiretas, com um banco público de vulnerabilidades conhecidas e lista as que estão afetadas.

> [!question]- Por que nem todo alerta do `npm audit` é urgente?
> Porque pode ser de baixa gravidade, estar numa dependência só de desenvolvimento que não vai pra produção, ou afetar uma função que o projeto não usa.

> [!question]- Por que `npm audit fix --force` é arriscado?
> Porque aceita atualizar versões major, que trazem mudanças que quebram, e pode deixar o projeto sem compilar ou com comportamento diferente.

> [!question]- Por que o versionamento semântico, de [[Tags e Versionamento Semântico]], ajuda a decidir o que atualizar sem medo?
> Porque patch e minor prometem não quebrar nada, e podem ser atualizadas com mais tranquilidade; major avisa que há mudanças incompatíveis e pede leitura do changelog e testes.

> [!question]+ Qual destas práticas protege contra um pacote malicioso que ainda não tem nenhum alerta?
> - a) Rodar `npm audit` todo dia
> - b) Conferir nome, mantenedor e popularidade antes de instalar, e commitar o lockfile
> - c) Rodar `npm audit fix --force`
> - d) Atualizar tudo pra última versão assim que sair
>
> > [!check]- Resposta
> > **b)** O `npm audit` (a) só conhece falhas já descobertas. Avaliar o pacote antes e fixar as versões com o lockfile reduz a chance de instalar algo malicioso. Atualizar na hora em que sai (d) pode, ao contrário, trazer uma versão comprometida.

## Conexões

**Antes:** [[Gestão de Secrets]], [[Gerenciador de Pacotes]], [[Tags e Versionamento Semântico]] · **Depois:** [[Autenticação]] · **Relacionados:** [[OWASP Top 10]], [[CI e CD com GitHub Actions]], [[Débito Técnico]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
