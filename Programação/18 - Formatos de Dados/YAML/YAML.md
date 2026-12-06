---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[JSON]]"
proximo: "[[CSV]]"
relacionados:
  - "[[Docker Compose]]"
  - "[[CI e CD com GitHub Actions]]"
tags:
  - programacao/formatos
nivel: escrito
revisado:
---

# YAML

> [!abstract] Por que isso importa
> O `docker-compose.yml`, o workflow do GitHub Actions, a configuração do Kubernetes, o frontmatter destas notas: tudo é YAML. Você vai editar YAML toda semana, quase sempre copiando um exemplo e ajustando. E um espaço a mais nele não dá erro de compilação: dá um deploy quebrado sem explicação clara. Conhecer as poucas regras e as pegadinhas evita a maioria desses sustos.

**Ao final, você consegue:**
- ler e escrever YAML com mapas, listas e textos de várias linhas;
- traduzir mentalmente YAML pra JSON e vice-versa;
- evitar as pegadinhas de indentação, tabs e valores que mudam de tipo sozinhos.

## JSON sem chaves, com a indentação no lugar

O gancho: **YAML é JSON que tirou as chaves e as aspas e passou a usar a indentação pra dizer o que está dentro do quê**. Como um sumário de livro, em que o recuo mostra o que é capítulo e o que é seção. Tudo que dá pra escrever em JSON dá pra escrever em YAML:

```yaml
# docker-compose.yml (trecho)
services:              # um mapa (chave: valor)
  api:                 # recuado: está dentro de services
    image: node:22
    ports:             # uma lista: cada item começa com "- "
      - "3000:3000"
    environment:
      NODE_ENV: production
      LOG_LEVEL: info
```

O mesmo em JSON:

```json
{ "services": { "api": {
  "image": "node:22",
  "ports": ["3000:3000"],
  "environment": { "NODE_ENV": "production", "LOG_LEVEL": "info" }
} } }
```

Três peças resolvem quase tudo: **mapa** (`chave: valor`), **lista** (`- item`) e o **recuo** com espaços, que diz quem é filho de quem.

## Textos longos e comentários

YAML aceita comentários com `#` (JSON não aceita), o que é um dos motivos de ele ser preferido pra configuração. E tem dois jeitos de escrever texto de várias linhas:

```yaml
script: |        # "|" mantém as quebras de linha (bom pra comandos)
  npm ci
  npm test
descricao: >     # ">" junta as linhas num parágrafo só
  Este texto longo
  vira uma linha.
```

## As pegadinhas

**Indentação com espaço, nunca tab.** Um tab no meio dá erro de leitura ou, pior, uma estrutura diferente da que você quis. Configure o editor pra trocar tab por espaços em arquivos `.yml`.

**O recuo muda o significado.** Um espaço a menos e a chave sai de onde estava:

```yaml
services:
  api:
    image: node:22
  ports:          # dois espaços: virou um SERVIÇO chamado "ports", não uma opção da api
    - "3000:3000"
```

**Valores que mudam de tipo sozinhos.** Sem aspas, o YAML tenta adivinhar o tipo, e às vezes adivinha errado:

```yaml
versao: 1.10      # vira o número 1.1 (o zero some!)
pais: NO          # no YAML 1.1, vira false (o "problema da Noruega")
porta: 08080      # pode virar número em base 8, ou dar erro
horario: 22:30    # alguns leitores entendem como número em base 60
```

A regra que resolve: **na dúvida, coloque entre aspas**. Versões, códigos, horários e portas no formato `"3000:3000"` sempre com aspas.

> [!warning] Erro comum
> Copiar um bloco de YAML de um site e colar no meio do seu arquivo: o recuo do trecho colado quase nunca bate com o do lugar onde você colou. Depois de colar, confira o alinhamento coluna por coluna, ou use a extensão YAML do VS Code, que marca o erro.

## Ler YAML no código

No Node, a biblioteca `yaml` converte nos dois sentidos:

```ts
import { parse, stringify } from "yaml";

const config = parse(await readFile("config.yml", "utf-8")); // vira objeto
await writeFile("saida.yml", stringify({ porta: 3000, hosts: ["a", "b"] }));
```

Depois do `parse`, trate o resultado como dado de fora: valide com Zod antes de confiar ([[Validação com Zod]]).

## Resumo

- YAML é JSON sem chaves nem aspas, com o recuo (só espaços) dizendo o que está dentro do quê.
- Mapa é `chave: valor`, lista é `- item`, comentário é `#`.
- `|` mantém as quebras de linha; `>` junta num parágrafo.
- Um espaço a mais ou a menos muda a estrutura; tab nunca.
- Valores sem aspas mudam de tipo sozinhos (`1.10`, `NO`, `08080`): na dúvida, aspas.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Escreva em YAML: `{"nome": "duos", "portas": [3000, 5173], "banco": {"host": "db", "porta": 5432}}`.
2. Escreva em JSON:
   ```yaml
   jobs:
     teste:
       runs-on: ubuntu-latest
       steps:
         - run: npm ci
         - run: npm test
   ```
3. Que valor cada linha vira, sem aspas? `a: 1.20`, `b: yes`, `c: "1.20"`, `d: 007`.
4. Ache o erro:
   ```yaml
   services:
     db:
       image: postgres:16
       environment:
       POSTGRES_PASSWORD: segredo
   ```
5. Você precisa de um passo do GitHub Actions com três comandos, um por linha. Use `|` ou `>`?

> [!success]- Gabarito
> 1. Assim:
> ```yaml
> nome: duos
> portas:
>   - 3000
>   - 5173
> banco:
>   host: db
>   porta: 5432
> ```
> 2. `{"jobs": {"teste": {"runs-on": "ubuntu-latest", "steps": [{"run": "npm ci"}, {"run": "npm test"}]}}}`
> 3. `a` vira o número 1.2 (o zero some); `b` vira `true` no YAML 1.1 (em leitores que seguem o 1.2 continua texto); `c` fica o texto "1.20"; `d` pode virar 7 ou ser lido em base 8, conforme o leitor. Por isso: aspas.
> 4. `POSTGRES_PASSWORD` está no mesmo recuo de `environment`, então não está dentro dele: precisa de mais dois espaços.
> 5. `|`, que mantém cada comando na sua linha.

## Me teste

> [!question]- Como o YAML sabe que uma chave está dentro de outra?
> Pelo recuo: a chave filha tem mais espaços à esquerda que a mãe. Não há chaves nem colchetes como no JSON.

> [!question]- Por que nunca usar tab em YAML?
> Porque o YAML só aceita espaços pra indentar; um tab gera erro de leitura ou uma estrutura diferente da desejada.

> [!question]- Por que colocar versões e horários entre aspas?
> Porque sem aspas o YAML adivinha o tipo: `1.10` vira o número 1.1 e alguns leitores entendem `22:30` como número. Com aspas, fica o texto exato.

> [!question]- Por que validar com [[Validação com Zod]] o resultado de um `parse` de YAML?
> Porque o arquivo é dado de fora: pode ter campo faltando, tipo errado ou estrutura quebrada por um recuo, e o TypeScript não confere nada disso em tempo de execução.

> [!question]+ O que `versao: 1.10` vale depois de lido, sem aspas?
> - a) O texto "1.10"
> - b) O número 1.1
> - c) Um erro
> - d) A lista [1, 10]
>
> > [!check]- Resposta
> > **b)** Sem aspas, o YAML lê como número decimal, e 1.10 é igual a 1.1: o zero do fim some. Pra guardar a versão como texto (a), escreva `versao: "1.10"`.

## Conexões

**Antes:** [[JSON]] · **Depois:** [[CSV]] · **Relacionados:** [[Docker Compose]], [[CI e CD com GitHub Actions]]
