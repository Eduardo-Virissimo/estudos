---
tipo: nota
importancia: media
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Deploy]]"
  - "[[Variáveis de Ambiente]]"
proximo: "[[Rollback e Estratégias de Deploy]]"
relacionados:
  - "[[Gestão de Secrets]]"
  - "[[Git Flow]]"
  - "[[Migrations e Seeds]]"
tags:
  - programacao/devops
nivel: escrito
revisado:
---

# Ambientes (dev, staging, prod)

> [!abstract] Por que isso importa
> Testar uma migration nova direto no banco onde os usuários estão é como ensaiar uma peça no dia da estreia. Por isso existem ambientes separados: um pra desenvolver, outro pra conferir como se fosse de verdade, e o de verdade. No primeiro emprego, você vai ouvir "sobe em staging antes" e "isso é só em prod" no primeiro dia; entender o que cada um é, e o que nunca pode passar de um pro outro, evita os acidentes mais caros.

**Ao final, você consegue:**
- explicar o papel de desenvolvimento, staging e produção;
- configurar a mesma aplicação pra cada ambiente só por variáveis;
- dizer o que nunca deve ser compartilhado entre ambientes.

## Cozinha de teste, ensaio e restaurante

O gancho: um restaurante não testa receita nova servindo direto aos clientes.
- **Desenvolvimento** é a **cozinha de teste**: bagunçada, cada cozinheiro com a sua, pode queimar à vontade.
- **Staging** é o **ensaio geral**: a mesma cozinha do restaurante, os mesmos fornos, um prato servido a funcionários antes de entrar no cardápio.
- **Produção** é o **restaurante aberto**: clientes reais, sem espaço pra improviso.

| | Desenvolvimento | Staging | Produção |
|---|---|---|---|
| quem usa | você | o time, testes, QA | os usuários |
| dados | seed falso | falsos ou anonimizados | reais |
| onde roda | sua máquina (Compose) | igual a produção, menor | infraestrutura real |
| pode quebrar? | à vontade | deve, antes de produção | não |

## Mesmo código, outra configuração

O princípio: **o mesmo artefato** (a mesma imagem Docker, o mesmo build) passa por todos os ambientes; só muda a **configuração**, que vem de variáveis ([[Variáveis de Ambiente]]).

```text
                 DATABASE_URL          WEB_URL                     LOG_LEVEL
desenvolvimento  postgres local        http://localhost:5173       debug
staging          banco de staging      https://staging.duos.dev    info
produção         banco de produção     https://duos.dev            info
```

```ts
// nada de if (ambiente === "producao") espalhado pelo código
const env = schemaEnv.parse(process.env);   // cada ambiente fornece os seus valores
```

> [!warning] Erro comum
> Código que se comporta diferente por ambiente: `if (process.env.NODE_ENV !== "production") pularValidacao()`. O que você testou em staging não é mais o que roda em produção, e o bug aparece só lá. Diferenças entre ambientes ficam na **configuração** (uma URL, um nível de log, uma flag explícita como `EMAIL_FALSO=true`), nunca em ramos do código.

## O que nunca se compartilha

- **Banco.** Staging com o banco de produção é produção com outro nome: um teste apaga dados reais.
- **Secrets.** Cada ambiente com as suas chaves ([[Gestão de Secrets]]); a chave de pagamento de staging é a de teste do provedor.
- **Efeitos externos.** Staging não manda e-mail pra usuários reais nem cobra cartões de verdade. Use as contas de teste dos provedores e um destino de e-mail falso.
- **Dados pessoais reais em dev.** Copiar o banco de produção pro seu notebook "pra testar um bug" leva dados de pessoas pra um lugar sem proteção. Se precisar, anonimize.

## O caminho de uma mudança

```text
branch → PR (CI) → merge na main → deploy automático em staging → conferência → produção
```

Times menores muitas vezes pulam staging e usam **ambientes de preview**: cada PR ganha uma URL própria, temporária, gerada pela plataforma. Pro portfólio, preview no front e produção já são um ótimo fluxo. O importante é a ideia: **nada chega aos usuários sem ter rodado antes num lugar igual**.

> [!info]- Aprofundamento: por que staging ainda falha
> Staging é "igual a produção, menor", e o "menor" esconde problemas: com 100 linhas na tabela, a consulta sem índice é instantânea; com 10 milhões, trava. Migrations que travam tabelas grandes, filas com muito volume e limites de conexão só aparecem com carga real. Por isso, além de staging, existem as estratégias de lançamento gradual da próxima nota ([[Rollback e Estratégias de Deploy]]).

## Resumo

- Dev é a cozinha de teste, staging é o ensaio geral, produção é o restaurante aberto.
- O mesmo build passa por todos; só a configuração muda, por variáveis.
- Diferenças ficam na configuração, nunca em `if` por ambiente no código.
- Nunca compartilhe banco, secrets ou efeitos externos entre ambientes; nada de dados reais em dev.
- Previews por PR são o staging dos times pequenos.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Em qual ambiente cada coisa deve acontecer primeiro? (a) testar uma migration que renomeia uma coluna; (b) experimentar uma biblioteca nova; (c) conferir o visual de uma tela nova com o time de produto; (d) medir o tempo de resposta com milhões de linhas.
2. O que há de errado em `if (process.env.NODE_ENV === "production") { await enviarEmail() } else { console.log("email fake") }`? Como reescrever?
3. Por que staging não deve usar o mesmo banco de produção, nem "só pra leitura"?
4. Um colega quer baixar um dump do banco de produção pra investigar um bug. Que cuidado tomar?
5. Liste três variáveis que mudam entre staging e produção no Duos.

> [!success]- Gabarito
> 1. (a) dev e depois staging; (b) dev; (c) staging (ou um preview); (d) staging com volume de dados parecido, ou um ambiente de carga.
> 2. O caminho de produção nunca é exercitado fora de produção. Melhor injetar um "enviador de e-mail" escolhido pela configuração (`EMAIL_PROVEDOR=falso|real`), com o mesmo código chamando `enviador.enviar()` em todo ambiente.
> 3. Porque testes e bugs em staging podem alterar ou sobrecarregar dados reais; e "só leitura" ainda expõe dados pessoais a um ambiente menos protegido.
> 4. Anonimizar os dados pessoais antes (ou reproduzir o bug com dados falsos), e apagar a cópia depois.
> 5. `DATABASE_URL`, `WEB_URL` (usada nos links de e-mail e no CORS), `JWT_SECRET`/segredos de sessão, `REDIS_URL`, `LOG_LEVEL`.

## Me teste

> [!question]- Pra que serve o ambiente de staging?
> Pra testar uma versão num ambiente igual ao de produção, com dados de teste, antes de ela chegar aos usuários.

> [!question]- O que deve mudar entre os ambientes, e o que deve ficar igual?
> Muda só a configuração (variáveis como URLs, credenciais e nível de log); o código e o artefato de build ficam iguais.

> [!question]- O que nunca deve ser compartilhado entre staging e produção?
> O banco de dados, os secrets e os efeitos externos reais, como e-mails a usuários e cobranças.

> [!question]- Como a validação de variáveis na inicialização, de [[Variáveis de Ambiente]], ajuda a manter vários ambientes?
> Cada ambiente precisa fornecer as mesmas variáveis; se faltar uma num deles, a aplicação se recusa a subir com uma mensagem clara, em vez de falhar de forma estranha só naquele ambiente.

> [!question]+ Qual destas práticas mais aproxima staging de produção?
> - a) Usar o banco de produção em staging
> - b) Fazer deploy da mesma imagem, mudando só as variáveis de ambiente
> - c) Ter `if (ambiente === "staging")` pra pular a autenticação
> - d) Rodar staging no notebook de um dev
>
> > [!check]- Resposta
> > **b)** O mesmo artefato com outra configuração garante que o que foi testado é o que vai pro ar. O banco compartilhado (a) é perigoso, e o `if` (c) faz staging testar outro código.

## Conexões

**Antes:** [[Deploy]], [[Variáveis de Ambiente]] · **Depois:** [[Rollback e Estratégias de Deploy]] · **Relacionados:** [[Gestão de Secrets]], [[Git Flow]], [[Migrations e Seeds]]
