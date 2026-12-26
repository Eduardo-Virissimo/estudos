---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Exceções e try-catch]]"
  - "[[Interfaces e Type Aliases]]"
  - "[[JSON]]"
proximo: "[[Retry, Timeout e Fallback]]"
relacionados:
  - "[[Utility Types]]"
  - "[[Ler e Escrever Arquivos]]"
  - "[[JavaScript e TypeScript]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/erros
nivel: escrito
revisado:
---

# Validação com Zod

> [!abstract] Por que isso importa
> O TypeScript confere o **seu** código, mas some quando o programa roda. Um JSON editado à mão, o corpo de uma requisição, a resposta de uma API externa: nada disso passa pelo compilador. Se você faz `JSON.parse(texto) as Tarefa`, está só prometendo, e a mentira estoura três funções depois, longe da causa. Zod é a biblioteca que o mercado usa pra conferir de verdade, na hora em que o dado entra, e ainda gera o tipo TypeScript de graça.

**Ao final, você consegue:**
- descrever o formato de um dado com um esquema Zod e validar com `parse` e `safeParse`;
- derivar o tipo TypeScript do esquema com `z.infer`, sem escrever o tipo duas vezes;
- transformar os erros do Zod em mensagens que dizem qual campo está errado.

## O segurança na porta da balada

Pense no Zod como o **segurança na porta**: ninguém entra sem mostrar o documento, e quem entrou pode andar à vontade lá dentro. Esse é o gancho. Você valida **uma vez, na borda** (onde o dado chega), e o resto do programa confia no tipo sem ficar conferindo de novo.

```bash
npm install zod
```

```ts
import { z } from "zod";

const EsquemaTarefa = z.object({
  id: z.number().int().positive(),
  titulo: z.string().trim().min(3, "o título precisa de pelo menos 3 letras"),
  concluida: z.boolean(),
  prioridade: z.enum(["baixa", "media", "alta"]).default("media"),
  prazo: z.iso.date().optional(), // "2026-03-10"
});

// O tipo sai do esquema: uma fonte de verdade só
type Tarefa = z.infer<typeof EsquemaTarefa>;
```

O `z.infer` é o pulo do gato. Sem ele, você escreveria a `interface Tarefa` **e** o esquema, e um dia eles divergiriam (alguém adiciona um campo no tipo e esquece da validação). Com ele, mudou o esquema, o tipo muda junto.

## parse e safeParse

São duas formas de validar, pra duas situações:

```ts
const bruto: unknown = JSON.parse(texto);

// parse: devolve o dado tipado ou LANÇA um ZodError
const tarefa = EsquemaTarefa.parse(bruto);

// safeParse: nunca lança; devolve um resultado que você confere
const resultado = EsquemaTarefa.safeParse(bruto);
if (!resultado.success) {
  console.error(resultado.error.issues); // a lista de problemas
} else {
  const tarefa = resultado.data;          // aqui já é Tarefa
}
```

Use `parse` quando um dado inválido é **excepcional** e deve interromper (o arquivo de configuração do programa). Use `safeParse` quando inválido é **esperado** e você quer reagir com calma (o formulário que o usuário preencheu, um campo de cada vez).

Repare que o dado bruto é `unknown`, não `any`. Isso obriga a passar pelo segurança antes de usar ([[Tipos Básicos do TypeScript]]).

> [!warning] Erro comum
> `JSON.parse(texto) as Tarefa[]`. O `as` não confere nada: ele diz ao TypeScript "confia em mim". Se o arquivo tiver `"concluida": "sim"` em vez de `true`, o programa segue achando que é booleano, e um `if (tarefa.concluida)` dá verdadeiro pra `"não"`. Troque todo `as` em dado de fora por um esquema.

## Erros que dizem onde está o problema

O erro do Zod traz uma lista de **issues**, cada uma com o caminho do campo e a mensagem. Dá pra transformar em algo que o usuário entende:

```ts
const EsquemaArquivo = z.array(EsquemaTarefa);

function carregar(texto: string): Tarefa[] {
  const resultado = EsquemaArquivo.safeParse(JSON.parse(texto));
  if (resultado.success) return resultado.data;

  const primeiro = resultado.error.issues[0]!;
  // path: [3, "prioridade"] -> "item 4, campo prioridade"
  const [indice, campo] = primeiro.path;
  throw new ArquivoCorrompido(
    `tarefas.json, item ${Number(indice) + 1}, campo "${String(campo)}": ${primeiro.message}`,
  );
}
// Erro: tarefas.json, item 4, campo "prioridade": Invalid option: expected one of "baixa"|"media"|"alta"
```

Isso liga o Zod às classes de erro de [[Exceções e try-catch]]: a validação acontece na borda, e o erro já sai com a mensagem que o `main` mostra.

## Transformar e compor

O esquema também **ajusta** o dado enquanto valida, o que limpa a entrada num lugar só:

```ts
// Valores padrão e limpeza
const Entrada = z.object({
  titulo: z.string().trim(),                 // tira espaços das pontas
  prioridade: z.enum(["baixa", "media", "alta"]).default("media"),
});

// Texto que vira número (útil pra argumento de CLI e query string)
const Id = z.coerce.number().int().positive();
Id.parse("37"); // 37

// Derivar esquemas, como os Utility Types fazem com tipos
const NovaTarefa = EsquemaTarefa.omit({ id: true });       // sem id: quem cria não informa
const EdicaoTarefa = EsquemaTarefa.partial();               // tudo opcional
```

O `omit` e o `partial` funcionam como os [[Utility Types]] do TypeScript, mas no esquema: você deriva as variações (criar, editar) de uma definição só.

> [!info]- Aprofundamento: versão do Zod
> Esta nota usa o Zod 4 (`z.iso.date()`, mensagens no formato "Invalid option"). No Zod 3, que você ainda vai ver em projetos, o equivalente é `z.string().date()`, e o resto (`object`, `infer`, `parse`, `safeParse`, `omit`, `partial`) é igual. Confira a versão no `package.json` antes de copiar um exemplo da internet.

## Resumo

- Zod é o segurança na porta: valida uma vez, na borda, e o resto do programa confia no tipo.
- `z.infer<typeof Esquema>` gera o tipo do esquema: uma fonte de verdade, sem divergência.
- `parse` lança quando inválido é excepcional; `safeParse` devolve resultado quando inválido é esperado.
- Dado de fora é `unknown` até passar pelo esquema; `as` em dado de fora é uma promessa sem garantia.
- As issues trazem o caminho do campo: use-as pra mensagens que dizem exatamente o que está errado.

## Pratique

**Onde fazer:** no repositório próprio `tarefas` (projeto [[Gerenciador de Tarefas Profissional]]).

**Desafio (35 min).** Crie `src/dominio/tarefa.ts` com o esquema da tarefa e o `type Tarefa = z.infer<...>`, e apague a `interface Tarefa` antiga. Faça o `carregarTarefas` validar o arquivo com `safeParse` e lançar `ArquivoCorrompido` com item e campo do problema. Valide também os argumentos do CLI: o id de `done` e `remove` passa por `z.coerce.number().int().positive()`.

> [!todo] Pronto quando
> - não existe mais nenhum `as Tarefa` nem `interface Tarefa` escrita à mão no projeto;
> - um `tarefas.json` com `"concluida": "sim"` mostra a mensagem com o item e o campo;
> - `tarefas done abc` mostra um erro claro em vez de procurar a tarefa `NaN`;
> - um arquivo antigo sem `prioridade` carrega normalmente, com `media`.

> [!tip]- Dica
> O `.default("media")` só vale quando o campo está **ausente** (`undefined`). Pra garantir compatibilidade com arquivos da versão 1, teste com um JSON que não tem a chave `prioridade`.

> [!success]- Solução
> ```ts
> // src/dominio/tarefa.ts
> import { z } from "zod";
>
> export const EsquemaTarefa = z.object({
>   id: z.number().int().positive(),
>   titulo: z.string().trim().min(3, "o título precisa de pelo menos 3 letras"),
>   concluida: z.boolean(),
>   prioridade: z.enum(["baixa", "media", "alta"]).default("media"),
> });
> export const EsquemaArquivo = z.array(EsquemaTarefa);
> export type Tarefa = z.infer<typeof EsquemaTarefa>;
> export const IdDeTarefa = z.coerce.number().int().positive();
>
> // src/dados/repositorio-json.ts (trecho)
> const resultado = EsquemaArquivo.safeParse(JSON.parse(texto));
> if (!resultado.success) {
>   const problema = resultado.error.issues[0]!;
>   const [indice, campo] = problema.path;
>   throw new ArquivoCorrompido(
>     `item ${Number(indice) + 1}, campo "${String(campo)}": ${problema.message}`,
>   );
> }
> return resultado.data;
> ```
> O erro mais comum é validar o arquivo mas esquecer o `JSON.parse` dentro do `try`: um JSON com vírgula sobrando lança `SyntaxError` antes de chegar no Zod. Capture os dois e converta ambos em `ArquivoCorrompido`.

## Me teste

> [!question]- Por que o TypeScript sozinho não protege contra um JSON inválido?
> Porque os tipos só existem na compilação e somem quando o programa roda. Um dado que chega de fora (arquivo, requisição) nunca passou pelo compilador, então precisa ser conferido em tempo de execução.

> [!question]- O que o `z.infer` resolve?
> Evita escrever o tipo e a validação separados: o tipo é gerado do esquema, então os dois nunca divergem.

> [!question]- Quando usar `parse` e quando usar `safeParse`?
> `parse` quando um dado inválido é excepcional e deve interromper (lança um erro). `safeParse` quando inválido é esperado e você quer tratar com calma (devolve `success` e os problemas).

> [!question]- Como o Zod se encaixa com as classes de erro de [[Exceções e try-catch]]?
> A validação acontece na borda; se falhar, você converte as issues num erro do domínio (como `ArquivoCorrompido`), com mensagem clara, e quem trata é o mesmo lugar central do `main`.

> [!question]+ O que `JSON.parse(texto) as Tarefa` garante?
> - a) Que o dado tem o formato de `Tarefa`, ou lança erro
> - b) Nada: só diz ao TypeScript pra confiar, sem conferir
> - c) Que os campos obrigatórios existem
> - d) Que o JSON é válido e os tipos foram convertidos
>
> > [!check]- Resposta
> > **b)** O `as` é uma afirmação sem verificação: se o dado estiver errado, o problema aparece depois, longe da causa. A conferência real (a) é o que o `parse` do Zod faz.

## Consulta rápida

| Zod | O que faz |
|---|---|
| `z.object({...})` | objeto com campos |
| `z.string().trim().min(3)` | texto limpo com tamanho mínimo |
| `z.enum(["a", "b"])` | um dos valores |
| `.optional()` · `.default(x)` | pode faltar · valor se faltar |
| `z.coerce.number()` | converte texto em número |
| `z.infer<typeof E>` | o tipo TypeScript do esquema |
| `E.parse(x)` · `E.safeParse(x)` | valida e lança · valida e devolve resultado |
| `E.omit({...})` · `E.partial()` | variações do esquema |

- [Documentação do Zod](https://zod.dev): todos os tipos, as mensagens de erro e o guia de migração entre versões.

## Conexões

**Antes:** [[Exceções e try-catch]], [[Interfaces e Type Aliases]], [[JSON]] · **Depois:** [[Retry, Timeout e Fallback]] · **Relacionados:** [[Utility Types]], [[Ler e Escrever Arquivos]], [[JavaScript e TypeScript]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
