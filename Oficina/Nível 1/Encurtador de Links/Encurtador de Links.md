---
tipo: projeto
importancia: alta
tempo: 1 semana (1h por dia)
revisao: 30 min
pre-requisitos:
  - "[[REST]]"
  - "[[CRUD em SQL]]"
  - "[[Testes Automatizados]]"
relacionados:
  - "[[Quadro Kanban]]"
  - "[[Monitor de Sites]]"
tags:
  - oficina/nivel-1
  - oficina/encurtador
---

# Encurtador de Links

> [!abstract] Por que isso importa
> Todo mundo entende o que um encurtador faz em cinco segundos, e isso é raro num projeto de portfólio. Por baixo há validação, banco, concorrência, segurança e deploy: assunto de sobra pra uma entrevista inteira de back-end, num código que cabe na cabeça.

## O que você vai construir

Uma API em Node e TypeScript que recebe um endereço comprido e devolve um curto. Quem abre o curto é redirecionado, e cada acesso é contado.

```bash
curl -X POST localhost:3000/api/links -H "Content-Type: application/json" -d '{"url":"https://exemplo.com/pagina"}'
# 201 {"codigo":"fcnJ7C","curto":"http://localhost:3000/fcnJ7C","acessos":0,...}

curl -i localhost:3000/fcnJ7C
# 302, Location: https://exemplo.com/pagina
```

| Método | Rota | O que faz |
|---|---|---|
| POST | `/api/links` | cria um link curto |
| GET | `/api/links/:codigo` | mostra o destino e os acessos |
| GET | `/:codigo` | redireciona e conta |
| GET | `/saude` | diz se o serviço está de pé |

## Requisitos

**Obrigatórios (versão 1.0.0)**
- [ ] código de 6 caracteres, impossível de adivinhar em sequência
- [ ] só aceita `http` e `https`; o resto dá 422 com o motivo
- [ ] acesso contado mesmo com vários pedidos ao mesmo tempo
- [ ] limite de criações por IP, com 429 e `Retry-After`
- [ ] testes das regras e da API inteira
- [ ] roda em contêiner, e o banco sobrevive a uma troca de versão

**Extras**
- [ ] apelido escolhido por quem cria, com 409 se já existir
- [ ] validade: link vencido responde 410
- [ ] uma tela simples, com botão de copiar e QR Code
- [ ] acessos por dia, num gráfico
- [ ] lista de domínios bloqueados

## Etapas

1. [[Encurtador 1 - Regras e Banco]]: código curto, validação e SQLite.
2. [[Encurtador 2 - API HTTP]]: as rotas e o status de cada erro.
3. [[Encurtador 3 - Testes e Limite de Uso]]: a API testada pela rede.
4. [[Encurtador 4 - Docker e Deploy]]: contêiner, volume e desligamento limpo.

## Pronto quando

> [!todo] Pronto quando
> - os requisitos obrigatórios estão marcados;
> - `npm test` e `npm run check` passam num clone novo;
> - o serviço está no ar, num endereço público;
> - pelo menos **dois extras** estão feitos.

## Como mostrar no portfólio

O README abre com o endereço no ar e o `curl` de criação. Depois, uma seção curta de decisões: por que 302 e não 301, por que SQLite, como o código repetido é tratado. São as perguntas que um entrevistador faz, e a resposta já está ali. Prepare também a pergunta seguinte: "e se fossem mil acessos por segundo?".

## Conexões

**Antes:** [[REST]], [[CRUD em SQL]], [[Testes Automatizados]] · **Relacionados:** [[Quadro Kanban]], [[Monitor de Sites]]
