---
tipo: nota
importancia: media
tempo: 1h
revisao: 15 min
pre-requisitos:
  - "[[Async e Await]]"
  - "[[Node.js]]"
proximo: "[[Generics]]"
relacionados:
  - "[[JSON]]"
  - "[[Union Types e Narrowing]]"
  - "[[Datas e Fusos Horários]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
  - "[[Site de Roadmap para o Vault de Estudos]]"
tags:
  - programacao/typescript
nivel: escrito
revisado:
---

# Ler e Escrever Arquivos

> [!abstract] Por que isso importa
> Em produção, os dados costumam ir pro banco. Mas arquivo aparece o tempo todo no trabalho: o script que lê um CSV pra importar clientes, o CLI que guarda configuração, o build que gera páginas, o log de uma tarefa agendada. E o bug clássico de quem está começando é o programa que funciona na própria máquina e dá `ENOENT` no servidor, ou que corrompe o arquivo quando cai no meio de uma gravação.

**Ao final, você consegue:**
- salvar e carregar uma lista em JSON com `node:fs/promises`, conferindo o que voltou do arquivo antes de usar;
- tratar o "arquivo ainda não existe" (`ENOENT`) como caso normal, sem esconder os outros erros;
- montar caminhos com `path.join` e `import.meta.dirname` que funcionam de qualquer pasta e em qualquer sistema.

## Ler, escrever e acrescentar texto

O seu gerenciador de tarefas funciona: você adiciona três tarefas, lista, está tudo lá. Fecha o terminal, abre de novo, e a lista está vazia. Não é bug: variáveis moram na memória, e a memória é apagada quando o programa termina. Pra guardar dados entre uma execução e outra, o jeito mais simples é um **arquivo**.

No Node, quem lê e grava arquivos é o módulo **`node:fs/promises`**:

```ts
import { readFile, writeFile, appendFile } from "node:fs/promises";

const texto = await readFile("notas.txt", "utf-8");                   // lê o arquivo inteiro como texto
await writeFile("saida.txt", "Olá\n");                                 // cria ou SOBRESCREVE
await appendFile("log.txt", `${new Date().toISOString()} iniciou\n`); // acrescenta no fim
```

São três comportamentos bem diferentes. O **`readFile`** lê tudo; o `"utf-8"` diz "me entregue como texto" (sem ele, você recebe um `Buffer`, os bytes crus). O **`writeFile`** escreve e **apaga o que já tinha**. O **`appendFile`** acrescenta no fim, sem apagar nada, o que é perfeito pra log. As três são assíncronas, por isso o `await` ([[Async e Await]]).

> [!warning] Erro comum
> Usar `writeFile` achando que ele acrescenta. Ele substitui o arquivo inteiro, sem avisar. Se você quer garantir que **não** vai sobrescrever um arquivo existente, use `writeFile(caminho, texto, { flag: "wx" })`: ele falha com `EEXIST` se o arquivo já estiver lá.

## Salvar e carregar JSON sem confiar no que voltou

Pra dados estruturados, o caminho é o [[JSON]]: `JSON.stringify` + `writeFile` pra salvar, `readFile` + `JSON.parse` pra carregar.

```ts
interface Tarefa { id: number; titulo: string; concluida: boolean }

await writeFile("tarefas.json", JSON.stringify(tarefas, null, 2)); // o 2 indenta: fica legível

const dados: unknown = JSON.parse(await readFile("tarefas.json", "utf-8"));
```

Repare no `unknown`. O `JSON.parse` devolve `any`, e o TypeScript confia cegamente em `any`. Mas o arquivo pode ter sido editado à mão, ou ser de uma versão antiga do programa, com outro formato. **Não confie no que voltou**: trate como `unknown` e confira antes de usar.

```ts
function ehTarefa(x: unknown): x is Tarefa {
  return typeof x === "object" && x !== null
    && "id" in x && typeof x.id === "number"
    && "titulo" in x && typeof x.titulo === "string"
    && "concluida" in x && typeof x.concluida === "boolean";
}

if (!Array.isArray(dados) || !dados.every(ehTarefa)) {
  throw new Error("O arquivo tarefas.json está num formato inesperado");
}
// daqui pra baixo, o TypeScript sabe que dados é Tarefa[]
```

A `ehTarefa` é um **type guard** ([[Union Types e Narrowing]]): uma função que confere o formato e avisa o TypeScript de que, se ela passou, o valor é mesmo uma `Tarefa`. É bastante código pra pouca coisa; no Estágio 3, o [[Validação com Zod|Zod]] faz isso numa linha. Mas a ideia é esta.

E se o JSON estiver quebrado (uma vírgula sobrando, um arquivo cortado pela metade), o `JSON.parse` lança um **`SyntaxError`**. Capture e mostre algo que a pessoa entenda, como "o arquivo tarefas.json está corrompido", em vez de deixar o programa explodir com um stack trace.

## O arquivo que ainda não existe

Na primeira vez que o programa roda, o arquivo de tarefas não existe, e o `readFile` lança um erro com o código **`ENOENT`**. Isso não é problema: é o primeiro uso, e a resposta certa é começar com uma lista vazia.

```ts
async function lerTexto(caminho: string): Promise<string | null> {
  try {
    return await readFile(caminho, "utf-8");
  } catch (erro) {
    // primeiro uso: o arquivo ainda não existe
    if (erro instanceof Error && "code" in erro && erro.code === "ENOENT") return null;
    throw erro; // qualquer outro erro é problema de verdade
  }
}
```

É a regra de [[Async e Await]]: trate o erro que você **espera** e deixe os outros subirem. Se o `catch` devolvesse lista vazia pra qualquer erro, um arquivo sem permissão viraria "nenhuma tarefa", e o próximo salvamento apagaria tudo. Os códigos que você mais vai ver:

| Código | Significa |
|---|---|
| `ENOENT` | o arquivo ou a pasta não existe |
| `EACCES` / `EPERM` | sem permissão (no Windows, quase sempre o arquivo está aberto em outro programa ou preso pelo antivírus) |
| `EEXIST` | já existe |
| `EISDIR` | é uma pasta, não um arquivo |

## Onde fica o arquivo

Caminhos têm duas armadilhas, e as duas pegam todo mundo.

```ts
import path from "node:path";

path.join("dados", "tarefas.json");      // "dados\tarefas.json" no Windows, "dados/tarefas.json" no Linux
path.basename("dados/tarefas.json");     // "tarefas.json"
path.extname("tarefas.json");            // ".json"
path.join(import.meta.dirname, "dados"); // a pasta "dados" ao lado DESTE arquivo de código
```

A primeira: **monte caminhos com `path.join`, nunca com `+`**. O Windows usa `\` e o Linux usa `/`; o `path.join` escolhe a barra certa. Juntar com `+` funciona no seu computador e quebra no servidor Linux.

A segunda é mais sutil: **um caminho relativo é relativo a quem rodou o programa**. Quando o código lê `"tarefas.json"`, o Node procura na pasta **de onde você rodou o comando** (o `process.cwd()`), não na pasta do arquivo `.ts`. O programa funciona quando você roda de dentro da pasta dele e dá `ENOENT` de qualquer outro lugar.

> [!warning] Erro comum
> "O arquivo existe, mas dá `ENOENT`". Quase sempre é o caminho relativo partindo de outra pasta. Pra um arquivo que deve ficar sempre ao lado do script, use `path.join(import.meta.dirname, "tarefas.json")`. Na dúvida, mostre o caminho completo com `console.log(path.resolve("tarefas.json"))` e veja onde o Node está procurando.

## Não corromper o arquivo

Um cuidado de profissional. Se o programa cair **no meio** de um `writeFile` (falta luz, Ctrl+C, um erro), o arquivo fica pela metade, o JSON fica quebrado, e na próxima execução as tarefas sumiram.

O truque é escrever num **arquivo temporário** na mesma pasta e, só no fim, **renomear** pro nome certo. Renomear não fica pela metade: ou o arquivo novo assume o nome, ou o antigo continua lá.

```ts
import { mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const PASTA = path.join(import.meta.dirname, "dados");
const ARQUIVO = path.join(PASTA, "tarefas.json");

async function salvar(tarefas: Tarefa[]): Promise<void> {
  await mkdir(PASTA, { recursive: true });          // cria a pasta; não falha se já existe
  const temp = `${ARQUIVO}.tmp`;
  await writeFile(temp, JSON.stringify(tarefas, null, 2));
  await rename(temp, ARQUIVO);                       // troca de uma vez só
}
```

Se o programa cair durante o `writeFile`, quem fica pela metade é o `.tmp`, e o `tarefas.json` continua inteiro. Isso se chama **escrita atômica**. Junto com o carregar que confere o formato e trata o `ENOENT`, é praticamente a camada de armazenamento inteira do [[Gerenciador de Tarefas no Terminal]].

> [!info]- Aprofundamento: pastas, `rm` e as versões síncronas
> `readdir(pasta)` lista o conteúdo de uma pasta, e `stat(caminho)` devolve tamanho e datas. `rm(pasta, { recursive: true, force: true })` apaga uma pasta inteira, sem lixeira e sem perguntar: num caminho montado errado, apaga o que não devia, então confira o caminho com um `console.log` antes da primeira vez. Existem também versões síncronas, como `readFileSync`, que travam o programa até terminar: aceitáveis em scripts curtos e na inicialização, mas nunca num servidor atendendo pessoas, porque enquanto ele lê, ninguém mais é atendido.

## Resumo

- `writeFile` sobrescreve, `appendFile` acrescenta; sem `"utf-8"`, você recebe bytes.
- O que volta do `JSON.parse` é `unknown`: confira o formato antes de usar.
- `ENOENT` na primeira execução é normal: trate só ele e deixe os outros erros subirem.
- Caminhos com `path.join`; relativo é relativo a quem rodou; ao lado do script, `import.meta.dirname`.
- Pra não corromper: escreva num `.tmp` e renomeie.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/diario`, fora do repositório de estudos (o programa gera arquivos `.md`, que apareceriam como notas no Obsidian).

**Desafio (40 min).** Construa um diário de estudos de linha de comando em `~/lab/diario/diario.ts`. `npx tsx diario.ts "Hoje estudei Promises"` acrescenta a linha, com a hora, no arquivo `diario/AAAA-MM-DD.md` ao lado do script, um arquivo por dia (com a data **local**, lembrando do bug das 21h em [[Datas e Fusos Horários]]). `--hoje` mostra o arquivo de hoje, e `--lista` mostra todos os dias com a quantidade de linhas de cada um. Crie a pasta se ela não existir e trate o dia sem anotações.

> [!todo] Pronto quando
> - rodando 3 vezes no mesmo dia, o arquivo de hoje tem 3 linhas;
> - `--hoje` num dia sem anotações e `--lista` sem a pasta `diario/` mostram uma mensagem, sem erro;
> - tudo funciona igual rodando o comando de outra pasta (`cd ~ && npx tsx ~/lab/diario/diario.ts --lista`).

> [!tip]- Dica
> Escreva uma função que lê um arquivo e devolve `null` no `ENOENT`, e reuse nas duas leituras. Pra pasta inexistente no `--lista`, o `readdir` também lança `ENOENT`.

> [!success]- Solução
> ```ts
> // diario.ts — rode com: npx tsx diario.ts "texto" | --hoje | --lista
> import { appendFile, mkdir, readFile, readdir } from "node:fs/promises";
> import path from "node:path";
>
> const PASTA = path.join(import.meta.dirname, "diario"); // ao lado do script, rode de onde rodar
>
> function hojeLocal(d = new Date()): string {
>   const p = (n: number) => String(n).padStart(2, "0");
>   return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
> }
>
> function ehENOENT(erro: unknown): boolean {
>   return erro instanceof Error && "code" in erro && erro.code === "ENOENT";
> }
>
> async function lerOuNull(caminho: string): Promise<string | null> {
>   try {
>     return await readFile(caminho, "utf-8");
>   } catch (erro) {
>     if (ehENOENT(erro)) return null;
>     throw erro;
>   }
> }
>
> const arg = process.argv[2];
> const arquivoDeHoje = path.join(PASTA, `${hojeLocal()}.md`);
>
> if (arg === undefined) {
>   console.error('Uso: diario.ts "texto" | --hoje | --lista');
>   process.exitCode = 1;
> } else if (arg === "--hoje") {
>   console.log((await lerOuNull(arquivoDeHoje)) ?? "Nada anotado hoje.");
> } else if (arg === "--lista") {
>   let arquivos: string[] = [];
>   try {
>     arquivos = (await readdir(PASTA)).filter((n) => n.endsWith(".md")).sort();
>   } catch (erro) {
>     if (!ehENOENT(erro)) throw erro; // sem pasta = sem dias
>   }
>   if (arquivos.length === 0) console.log("Nenhum dia anotado ainda.");
>   for (const nome of arquivos) {
>     const texto = (await lerOuNull(path.join(PASTA, nome))) ?? "";
>     const linhas = texto.split("\n").filter((l) => l.trim() !== "").length;
>     console.log(`${path.basename(nome, ".md")}: ${linhas} linha(s)`);
>   }
> } else {
>   await mkdir(PASTA, { recursive: true });
>   const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
>   await appendFile(arquivoDeHoje, `- ${hora} ${arg}\n`);
>   console.log(`Anotado em ${path.basename(arquivoDeHoje)}`);
> }
> ```
> Funciona porque todo caminho parte de `import.meta.dirname`, e o `ENOENT` vira "nada ainda" nos dois lugares onde é esperado. O erro mais comum é usar `"diario"` como caminho relativo: rodando de outra pasta, o programa cria um diário novo onde você estiver.

No [[Gerenciador de Tarefas no Terminal]], a Etapa 3 é o `armazenamento.ts`: `carregar()` com o `ENOENT` e a conferência do formato, e `salvar()` com a escrita atômica (o extra da versão 1.x).

## Me teste

> [!question]- Qual a diferença entre `writeFile` e `appendFile`?
> O `writeFile` cria o arquivo ou substitui o conteúdo inteiro. O `appendFile` acrescenta no fim, sem apagar o que já existe.

> [!question]- Por que tratar o resultado de `JSON.parse` como `unknown`?
> Porque ele devolve `any`, e o arquivo pode ter sido editado à mão ou estar em outro formato. Com `unknown`, o TypeScript obriga a conferir o formato antes de usar.

> [!question]- Por que um `catch` que devolve lista vazia pra qualquer erro é perigoso?
> Porque esconde erros reais, como falta de permissão ou JSON corrompido. O programa acha que não há tarefas, salva uma lista vazia por cima e apaga tudo. O certo é tratar só o `ENOENT` e relançar o resto.

> [!question]- O que é escrita atômica, e por que usar?
> É gravar num arquivo temporário e depois renomear pro nome final. Se o programa cair no meio da gravação, quem fica pela metade é o temporário, e o arquivo original continua inteiro.

> [!question]+ `readFile("dados.json")` deu `ENOENT`, mas o arquivo existe na pasta do script. Causa provável?
> - a) O arquivo está corrompido
> - b) Falta permissão de leitura
> - c) O caminho relativo parte de onde você rodou o comando, não da pasta do script
> - d) Faltou o `"utf-8"`
>
> > [!check]- Resposta
> > **c)** Caminho relativo parte do `process.cwd()`. Pra apontar pra pasta do script, use `path.join(import.meta.dirname, "dados.json")`. A a) é a confusão comum, mas arquivo corrompido daria erro no `JSON.parse`, não `ENOENT`; e falta de permissão seria `EACCES`.

## Consulta rápida

| Sintaxe | O que faz |
|---|---|
| `await readFile(c, "utf-8")` | Lê como texto |
| `await writeFile(c, t)` | Cria ou sobrescreve |
| `await appendFile(c, t)` | Acrescenta no fim |
| `await mkdir(p, { recursive: true })` | Cria a pasta (e as do caminho) |
| `await readdir(p)` | Lista uma pasta |
| `await rename(a, b)` | Renomeia ou move |
| `JSON.stringify(x, null, 2)` | Objeto para JSON legível |
| `path.join(import.meta.dirname, "x")` | Caminho ao lado do script |

- [Node.js: File system, Promises API](https://nodejs.org/api/fs.html#promises-api): a referência de cada função, com as opções e os erros possíveis.
- [Node.js: Path](https://nodejs.org/api/path.html): `join`, `resolve`, `basename` e as diferenças entre Windows e Linux.

## Conexões

**Antes:** [[Async e Await]], [[Node.js]] · **Depois:** [[Generics]] · **Relacionados:** [[JSON]], [[Union Types e Narrowing]], [[Datas e Fusos Horários]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]], [[Site de Roadmap para o Vault de Estudos]]
