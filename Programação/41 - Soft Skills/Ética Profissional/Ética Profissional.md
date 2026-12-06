---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Gestão de Tempo]]"
  - "[[Gestão de Secrets]]"
proximo: "[[Portfólio e GitHub]]"
relacionados:
  - "[[IA no Fluxo do Time]]"
  - "[[Soft Delete]]"
  - "[[Gerenciador de Pacotes]]"
tags:
  - programacao/soft-skills
nivel: escrito
revisado:
---

# Ética Profissional

> [!abstract] Por que isso importa
> O código que você escreve mexe com dados de pessoas reais, decide o que elas veem e, às vezes, quanto pagam. Isso vem com responsabilidades: legais (a **LGPD**, as licenças do software que você usa) e profissionais (não esconder erros, não entregar o que sabe que está inseguro, não usar o que não é seu). Um júnior não decide as regras da empresa, mas é responsável pelo que faz, e saber o básico evita desde um pacote com licença proibida até um vazamento de dados.

**Ao final, você consegue:**
- aplicar os princípios básicos da LGPD no código (mínimo de dados, finalidade, direito de apagar);
- reconhecer os tipos de licença de software e o que cada uma permite;
- agir de forma responsável diante de erros, pressões e dados de usuários.

## O síndico com a chave de todos os apartamentos

O gancho: o **síndico** tem a chave de todos os apartamentos, pra emergências. Isso não dá a ele o direito de entrar pra olhar como os vizinhos vivem. Quem programa tem algo parecido: acesso ao banco, aos logs, às mensagens dos usuários. **Poder ver não é poder usar**: o acesso existe pra manter o sistema funcionando, e a confiança dos usuários depende de você tratar esses dados como trataria a chave da casa de alguém.

## LGPD no código

A Lei Geral de Proteção de Dados (LGPD) regula o uso de **dados pessoais** (qualquer coisa que identifique alguém: nome, e-mail, IP, foto) no Brasil. Os princípios que viram decisões de código:

| Princípio | No Duos |
|---|---|
| **finalidade**: usar os dados só pro motivo informado | o e-mail é pra login e avisos, não pra vender a terceiros |
| **necessidade** (mínimo): coletar só o necessário | precisa da data de nascimento completa ou só confirmar que é maior de idade? |
| **transparência**: o usuário sabe o que é coletado e por quê | política de privacidade clara |
| **segurança**: proteger contra vazamento | senhas com hash, HTTPS, permissões ([[Gestão de Secrets]]) |
| **direitos do titular**: acessar, corrigir, **apagar** | "excluir minha conta" apaga ou anonimiza de verdade, não só esconde ([[Soft Delete]]) |

Hábitos práticos:
- **Não registre dados pessoais em logs** (e-mail, CPF, mensagens); use ids.
- **Não use dados de produção no seu computador** pra testar; use dados falsos (seeds).
- **Dados sensíveis** (saúde, religião, orientação, biometria) exigem cuidado extra; evite coletar.
- **Não mande dados pessoais pra ferramentas externas** (inclusive de IA) sem autorização da empresa ([[IA no Fluxo do Time]]).

## Licenças de software

Todo pacote que você instala tem uma licença dizendo o que pode ser feito com ele ([[Gerenciador de Pacotes]]):

| Tipo | Exemplos | Na prática |
|---|---|---|
| **permissiva** | MIT, Apache 2.0, BSD | pode usar em projetos fechados e comerciais, mantendo o aviso de copyright |
| **copyleft fraca** | LGPL, MPL | pode usar; mudanças **no próprio componente** precisam ser abertas |
| **copyleft forte** | GPL, AGPL | quem distribui (ou, na AGPL, oferece pela rede) um software derivado precisa abrir o código dele também |
| **sem licença** | repositório público sem arquivo LICENSE | por padrão, **todos os direitos reservados**: não dá pra usar legalmente |

Em empresa, use pacotes com licenças que o time aprovou (muitas proíbem AGPL em produtos fechados). Copiar código de um repositório ou de uma resposta da internet também traz a licença junto. E nos **seus** projetos, escolha uma licença (MIT é o padrão comum pra portfólio) pra que outros saibam o que podem fazer.

## Responsabilidade pelo que você entrega

- **Assuma os erros cedo e com fatos.** Esconder um bug que você causou é muito pior que o bug ([[Comunicação]]).
- **Não entregue o que você sabe que está inseguro** sem avisar. Se pedirem pra "pular a validação pra entregar hoje", diga o risco por escrito e deixe quem decide decidir.
- **Não use o trabalho dos outros como seu**: dê crédito, respeite licenças, não leve código da empresa ao sair dela.
- **Pense em quem usa**: padrões que enganam o usuário (cancelamento escondido, consentimento pré-marcado, cobrança disfarçada) são escolhas de produto, mas você pode e deve questioná-las.
- **Acesso privilegiado é pra trabalho**: não consulte dados de pessoas por curiosidade.

> [!warning] Erro comum
> Copiar o banco de produção pro computador "só pra testar um bug com dados reais". Agora há milhares de e-mails, senhas com hash e conversas privadas num notebook que pode ser perdido, roubado ou ter um backup na nuvem pessoal. Isso pode ser um incidente de segurança sob a LGPD. Reproduza o bug com dados falsos; se for mesmo necessário usar dados reais, siga o processo da empresa, com anonimização.

## Resumo

- O síndico com a chave de todos: poder ver não é poder usar.
- LGPD: finalidade, necessidade, transparência, segurança e direitos do titular (inclusive apagar de verdade).
- Sem dados pessoais em logs, sem produção no seu computador, sem enviar dados a ferramentas externas sem autorização.
- Licenças: permissivas (MIT, Apache), copyleft (GPL, AGPL), e sem licença não dá pra usar.
- Assuma erros, avise riscos por escrito, dê crédito, questione padrões que enganam o usuário.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Quais destes são dados pessoais? (a) o e-mail do jogador; (b) o total de partidas da plataforma; (c) o IP de acesso; (d) o nick público.
2. O cadastro do Duos pede nome completo, CPF, data de nascimento, endereço e telefone. Aplicando o princípio da necessidade, o que você questionaria?
3. Você encontrou uma biblioteca perfeita, mas com licença AGPL, pra um produto fechado da empresa. O que fazer?
4. O líder pede pra subir hoje uma rota sem a checagem de permissão, "depois a gente coloca". Como agir?
5. Por que "excluir conta" não pode ser só um `deletedAt` em todos os dados?

> [!success]- Gabarito
> 1. (a), (c) e (d) (o nick, por identificar alguém, também pode ser); (b) não.
> 2. CPF, endereço e telefone não são necessários pra formar duplas; a data de nascimento talvez só precise confirmar a idade mínima.
> 3. Não usar sem aprovação: consultar a política de licenças do time, e procurar uma alternativa com licença permissiva.
> 4. Registrar o risco por escrito ("sem a checagem, qualquer usuário logado acessa os dados de moderação"), propor uma alternativa (adiar a rota, ou desligar por feature flag) e deixar quem decide decidir de forma consciente.
> 5. Porque a LGPD garante o direito de apagar: os dados pessoais precisam ser realmente removidos ou anonimizados, não só escondidos.

## Me teste

> [!question]- O que diz o princípio da necessidade da LGPD?
> Que só se deve coletar e tratar os dados pessoais necessários para a finalidade informada.

> [!question]- Qual a diferença entre uma licença permissiva e uma copyleft?
> A permissiva permite uso até em software fechado, mantendo o aviso; a copyleft exige que derivados (distribuídos, ou oferecidos pela rede na AGPL) também tenham o código aberto.

> [!question]- O que significa um repositório público sem arquivo de licença?
> Que, por padrão, todos os direitos são reservados ao autor; não há permissão legal pra usar o código.

> [!question]- Como a [[Gestão de Secrets]] se relaciona com a ética profissional?
> Proteger credenciais é parte da responsabilidade de proteger os dados dos usuários e da empresa contra vazamentos.

> [!question]+ Pra investigar um bug, qual a conduta correta com os dados?
> - a) Copiar o banco de produção pro notebook
> - b) Reproduzir com dados falsos (seeds) e, se precisar de dados reais, seguir o processo da empresa com anonimização
> - c) Mandar o dump pro colega por e-mail
> - d) Colar as mensagens dos usuários num chat de IA pessoal
>
> > [!check]- Resposta
> > **b)** Minimiza a exposição dos dados pessoais. As outras espalham dados de usuários por lugares sem controle.

## Conexões

**Antes:** [[Gestão de Tempo]], [[Gestão de Secrets]] · **Depois:** [[Portfólio e GitHub]] · **Relacionados:** [[IA no Fluxo do Time]], [[Soft Delete]], [[Gerenciador de Pacotes]]
