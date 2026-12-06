---
tipo: nota
importancia: baixa
tempo: 30 min
revisao: 10 min
pre-requisitos:
  - "[[Postman]]"
proximo: "[[Lógica de Programação]]"
relacionados:
  - "[[HTTP]]"
  - "[[GraphQL e gRPC]]"
  - "[[Variáveis de Ambiente]]"
  - "[[Gestão de Secrets]]"
tags:
  - programacao/ferramentas
nivel: escrito
revisado:
---

# Insomnia

> [!abstract] Por que isso importa
> Você entra num time e a coleção de requisições da API está no Insomnia, não no Postman. Ele faz a mesma coisa com outra interface, mais enxuta, e é forte em GraphQL. Não precisa estudar os dois a fundo: sabendo o Postman, esta nota mostra o que muda pra você não travar no primeiro dia.

**Ao final, você consegue:**
- montar um ambiente e trocar a URL de todas as requisições com um clique, usando a sintaxe `{{ _.nome }}`;
- puxar um valor da resposta de uma requisição pra dentro de outra com uma Response tag;
- abrir a Timeline pra ver o que foi enviado de verdade quando um erro não faz sentido.

## Mesma ideia, outra sintaxe

O básico é igual ao do [[Postman]]: método, URL, headers, body, **Send**, e a resposta ao lado (abas Preview, Headers e Timeline). Faça a primeira: **New Request**, `GET`, `https://jsonplaceholder.typicode.com/posts/1`, **Send**. Versões recentes oferecem conta e sincronização na nuvem; pra estudar, o uso local sem conta basta.

O que muda de verdade é a sintaxe das variáveis. Um **ambiente** é um JSON com os valores que mudam entre lugares (seu computador, testes, produção):

```json
{
  "base_url": "http://localhost:3000",
  "token": "token-de-teste"
}
```

Nas requisições, você usa com `_.` antes do nome, que é o detalhe esquisito do Insomnia:

```text
{{ _.base_url }}/usuarios
Authorization: Bearer {{ _.token }}
```

Crie um ambiente por lugar e troque no seletor do topo: todas as requisições mudam juntas. Digitar `_.` num campo mostra as variáveis disponíveis.

> [!warning] Erro comum
> Variável aparecendo vazia. Quase sempre é o ambiente certo que não está selecionado no topo, ou uma vírgula sobrando no último item do JSON do ambiente. Confira os dois antes de procurar outra causa.

## Encadear: o token que se renova sozinho

Você faz login, a API devolve um token, e todas as outras requisições precisam dele. Copiar e colar o token a cada expiração cansa. A **Response tag** resolve: uma requisição lê um valor direto da resposta de outra.

1. Crie `POST {{ _.base_url }}/login` com e-mail e senha no body.
2. Na próxima requisição, vá em **Auth** → **Bearer Token**.
3. No campo do token, insira a tag **Response → Body Attribute**, aponte pra requisição de login e filtre o campo com `$.token`.

Agora o token vem sempre do último login. O `$.token` é um caminho no JSON da resposta: `$` é a raiz, `.token` é o campo.

## Timeline: o que aconteceu de verdade

Quando o erro não faz sentido, abra a **Timeline**. Ela mostra a requisição crua: cada header enviado, redirecionamentos, a conexão segura e a resposta sem enfeite. O caso típico: o servidor redireciona pra outro endereço sem você perceber e a resposta que chega não é a esperada.

> [!warning] Erro comum
> Erro de certificado SSL ao testar a API no seu computador. Em desenvolvimento, use `http://localhost`. Desligar a validação de certificado nas preferências só vale pra teste local: com API real, é ela que garante que você fala com o servidor certo.

> [!info]- Aprofundamento: GraphQL e importação
> No [[GraphQL e gRPC|GraphQL]], a API tem uma URL só e você escreve quais campos quer receber. O Insomnia lê o schema da API e autocompleta os campos enquanto você digita, o que facilita explorar uma API desconhecida. Ele também importa coleções do Postman e especificações OpenAPI.

## Resumo

- É o Postman com outra interface: se você sabe um, usa o outro em minutos.
- Variável de ambiente se escreve `{{ _.nome }}`; vazia, confira o ambiente selecionado e o JSON.
- Response tag puxa um valor (como o token) da resposta de outra requisição.
- Erro estranho: olhe a Timeline, que mostra a requisição crua.

## Pratique

**Onde fazer:** no Insomnia; não sobra código pra guardar.

**Desafio (20 min).** Monte no Insomnia uma coleção "Estudo API" com um ambiente `base_url = https://jsonplaceholder.typicode.com`. Crie `GET {{ _.base_url }}/posts/1`. Depois crie uma segunda requisição que busca o **autor** desse post, `GET {{ _.base_url }}/users/<id>`, onde o id vem do campo `userId` da resposta da primeira, por Response tag, sem digitar o número.

> [!todo] Pronto quando
> - nenhuma requisição tem a URL base escrita à mão;
> - a requisição do autor devolve o usuário `Leanne Graham`;
> - trocando a primeira pra `/posts/11`, a do autor passa a devolver outro usuário sem você mexer nela;
> - na Timeline da segunda, você aponta a linha com a URL que foi enviada.

> [!tip]- Dica
> A tag vai no lugar do `<id>`, dentro da própria URL. O filtro do Body Attribute segue o mesmo formato do `$.token` da nota.

> [!success]- Solução
> Na URL da segunda requisição, escreva `{{ _.base_url }}/users/` e, logo depois, insira a tag **Response → Body Attribute**: requisição `GET /posts/1`, filtro `$.userId`. O post 1 tem `userId: 1`, então a URL final vira `/users/1`. O erro mais comum é rodar a segunda sem ter enviado a primeira nenhuma vez: a tag não tem resposta pra ler. Nas opções da tag dá pra pedir que ela reenvie a requisição de origem quando precisar.

## Me teste

> [!question]- Pra que servem os ambientes no Insomnia?
> Pra guardar os valores que mudam entre lugares (URL base, token) e trocar todos de uma vez no seletor, em vez de editar requisição por requisição.

> [!question]- Como reaproveitar o token do login nas outras requisições sem copiar e colar?
> Com uma Response tag (Body Attribute) que lê o campo do token na resposta da requisição de login, usada no campo Bearer Token da aba Auth.

> [!question]- O erro da API não faz sentido. Qual aba você abre, e o que ela mostra?
> A Timeline. Ela mostra a requisição crua: headers enviados, redirecionamentos e a resposta sem formatação.

> [!question]+ Qual a sintaxe de uma variável de ambiente no Insomnia?
> - a) `{{base_url}}`
> - b) `${base_url}`
> - c) `{{ _.base_url }}`
> - d) `$base_url`
>
> > [!check]- Resposta
> > **c)** O Insomnia usa o `_.` antes do nome. A a) é a confusão mais comum: é a sintaxe do Postman, que no Insomnia não encontra a variável.

## Consulta rápida

| Recurso | O que faz |
|---|---|
| `{{ _.variavel }}` | Usa uma variável do ambiente |
| Seletor de ambiente (topo) | Troca todos os valores de uma vez |
| Response → Body Attribute | Lê um campo da resposta de outra requisição |
| Timeline | Mostra a requisição e a resposta cruas |
| Import / Export | Traz coleções do Postman e OpenAPI |

- [Documentação do Insomnia](https://docs.insomnia.rest): as partes de Environments e Template tags são as que mais valem.

## Conexões

**Antes:** [[Postman]] · **Depois:** [[Lógica de Programação]] · **Relacionados:** [[HTTP]], [[GraphQL e gRPC|GraphQL]], [[Variáveis de Ambiente]], [[Gestão de Secrets]]
