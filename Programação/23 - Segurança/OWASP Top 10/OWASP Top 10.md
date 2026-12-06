---
tipo: nota
importancia: media
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Replicação, Sharding e CAP]]"
  - "[[HTTP]]"
proximo: "[[SQL Injection]]"
relacionados:
  - "[[Autorização e RBAC]]"
  - "[[Auditoria de Dependências]]"
  - "[[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]"
tags:
  - programacao/seguranca
nivel: escrito
revisado:
---

# OWASP Top 10

> [!abstract] Por que isso importa
> Segurança parece um mundo infinito, mas a maior parte dos ataques reais explora as mesmas poucas falhas, cometidas por devs que não sabiam delas. A OWASP (uma fundação aberta de segurança) publica a lista das dez categorias mais críticas em aplicações web. Ela é o mapa desta seção, a referência que empresas usam em auditorias, e aparece em entrevista como "cite falhas de segurança comuns e como evitar".

**Ao final, você consegue:**
- citar as principais categorias do OWASP Top 10 e um exemplo de cada;
- ligar cada categoria a uma defesa concreta no seu código;
- usar a lista como checklist ao revisar uma API.

## O mapa dos pontos de assalto

O gancho: o OWASP Top 10 é o **mapa dos pontos onde mais acontecem assaltos** na cidade. Ele não diz que o resto é seguro, mas diz onde reforçar primeiro. A lista mais recente (a edição de 2025) traz, em ordem de importância:

| # | Categoria | O que é, num exemplo | A defesa |
|---|---|---|---|
| 1 | **Controle de acesso quebrado** | o jogador 2 apaga o perfil do jogador 1 só trocando o id na URL | conferir **dono e permissão** em toda rota ([[Autorização e RBAC]]) |
| 2 | **Configuração insegura** | stack trace no erro, CORS liberando qualquer origem, senha padrão | configurar com cuidado, sem padrões de desenvolvimento em produção |
| 3 | **Falhas na cadeia de suprimentos** | um pacote do npm com vulnerabilidade conhecida, ou comprometido | [[Auditoria de Dependências]], lockfile, pacotes confiáveis |
| 4 | **Falhas de criptografia** | senha guardada em MD5, site sem HTTPS | [[Hash de Senha (bcrypt e Argon2)]], [[HTTPS e TLS]] |
| 5 | **Injeção** | `' OR 1=1 --` no campo de login; script na bio | [[SQL Injection]], [[XSS e Sanitização]] |
| 6 | **Design inseguro** | recuperação de senha por "pergunta secreta" | pensar no abuso desde o desenho |
| 7 | **Falhas de autenticação** | login sem limite de tentativas, sessão que nunca expira | [[Autenticação]], [[Rate Limiting]] |
| 8 | **Falhas de integridade** | aceitar um token sem conferir a assinatura | conferir assinaturas e origem do que você recebe |
| 9 | **Falhas de log e alerta** | invasão que ninguém percebe por meses | [[Logs]] de eventos de segurança, alertas |
| 10 | **Tratamento incorreto de condições excepcionais** | erro que deixa o sistema "aberto", ou que vaza detalhes | falhar fechado, [[Tratamento de Erros na API]] |

Os nomes e a ordem mudam um pouco a cada edição; o que importa é reconhecer as famílias de falhas.

## O primeiro lugar, de perto

O número um merece atenção porque é **o erro de lógica** mais comum, e nenhuma biblioteca resolve por você:

```ts
// Vulnerável: confere que está logado, mas não que o pedido é DELE
router.get("/pedidos/:id", exigirLogin, async (req, res) => {
  res.json(await repo.buscarPedido(Number(req.params.id)));
});

// Corrigido: o pedido precisa ser do usuário logado
router.get("/pedidos/:id", exigirLogin, async (req, res) => {
  const pedido = await repo.buscarPedido(Number(req.params.id));
  if (!pedido || pedido.usuarioId !== res.locals.usuario.id) throw new ErroNaoEncontrado("Pedido");
  res.json(pedido);
});
```

Trocar `/pedidos/41` por `/pedidos/42` e ver o pedido de outra pessoa tem até nome: **IDOR** (*Insecure Direct Object Reference*). Repare que a correção responde 404 (e não 403): não confirma pro curioso que o pedido 42 existe.

> [!warning] Erro comum
> Achar que esconder o botão no front é proteção. Se a tela não mostra "Apagar" pra quem não é dono, mas a rota da API não confere, qualquer um apaga com um `curl`. Toda regra de acesso é conferida **no servidor**, em toda rota.

## Pensar como atacante

A pergunta que todo dev deveria fazer em cada funcionalidade: **"como alguém abusaria disto?"**. Não só "funciona pro usuário normal?":
- E se o id na URL for de outra pessoa?
- E se o campo tiver 10 MB? Ou um `<script>`? Ou `'; DROP`?
- E se a mesma requisição for mandada mil vezes por segundo?
- E se o atacante não usar o meu front?

## Resumo

- O OWASP Top 10 é o mapa dos pontos de assalto: as categorias de falhas mais exploradas na web.
- Em primeiro, controle de acesso quebrado: conferir dono e permissão em toda rota, no servidor.
- Injeção, criptografia fraca, autenticação fraca, dependências vulneráveis e configuração insegura completam o núcleo.
- Esconder no front não protege nada: o atacante fala direto com a API.
- Em cada funcionalidade, pergunte "como alguém abusaria disto?".

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Classifique cada falha numa categoria do Top 10: (a) a API devolve a stack trace completa num erro 500; (b) um usuário vê as mensagens de um match do qual não participa trocando o id; (c) as senhas estão em SHA-1 sem salt; (d) o login aceita tentativas infinitas; (e) o projeto usa uma versão de uma biblioteca com falha conhecida.
2. Por que a rota corrigida do exemplo responde 404 em vez de 403 quando o pedido é de outra pessoa?
3. A tela esconde o botão "Banir jogador" de quem não é moderador. Isso basta? Por quê?
4. Faça três perguntas de "como alguém abusaria disto?" pra rota `POST /jogadores/:id/curtidas` do Duos.
5. Por que a falta de logs de segurança está na lista, se ela não permite nenhum ataque?

> [!success]- Gabarito
> 1. (a) configuração insegura (e tratamento de erros); (b) controle de acesso quebrado (IDOR); (c) falhas de criptografia; (d) falhas de autenticação; (e) cadeia de suprimentos.
> 2. Pra não confirmar que o recurso existe. Um 403 diria "esse pedido existe, mas não é seu", e o atacante poderia mapear quais ids existem.
> 3. Não. Qualquer um pode chamar a rota da API direto, sem o front; a permissão precisa ser conferida no servidor.
> 4. Exemplos: e se eu curtir em nome de outro jogador, trocando o `:id`? E se eu mandar mil curtidas por segundo? E se eu curtir a mim mesmo ou um jogador banido?
> 5. Porque, sem logs e alertas, um ataque em andamento passa despercebido por meses, e depois não há como saber o que foi afetado.

## Me teste

> [!question]- O que é o OWASP Top 10?
> Uma lista, mantida pela fundação OWASP, das categorias de falhas de segurança mais críticas e comuns em aplicações web.

> [!question]- O que é IDOR?
> Uma falha de controle de acesso em que trocar o id de um recurso na requisição dá acesso a recursos de outras pessoas, porque o servidor não confere o dono.

> [!question]- Por que esconder um botão no front não é uma medida de segurança?
> Porque o atacante pode chamar a API direto, sem usar o front; toda permissão tem que ser conferida no servidor.

> [!question]- Por que o `exigirDono` da nota de [[Middlewares]] é uma defesa do primeiro lugar do Top 10?
> Porque confere que o usuário logado é o dono do recurso antes de permitir a ação, impedindo que alguém altere dados de outra pessoa trocando o id.

> [!question]+ Uma rota `GET /faturas/:id` confere só se o usuário está logado. Que categoria de falha ela tem?
> - a) Injeção
> - b) Controle de acesso quebrado
> - c) Falhas de criptografia
> - d) Nenhuma, o login basta
>
> > [!check]- Resposta
> > **b)** Estar logado não prova que a fatura é sua: qualquer usuário logado lê faturas alheias trocando o id. Falta conferir o dono.

## Conexões

**Antes:** [[Replicação, Sharding e CAP]], [[HTTP]] · **Depois:** [[SQL Injection]] · **Relacionados:** [[Autorização e RBAC]], [[Auditoria de Dependências]], [[Plataforma de Análise de Vulnerabilidades de Segurança para Websites]]
