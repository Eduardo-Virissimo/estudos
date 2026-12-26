---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Clean Code]]"
proximo: "[[Code Smells e Refatoração]]"
relacionados:
  - "[[Funções]]"
  - "[[SOLID]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/clean-code
nivel: escrito
revisado:
---

# DRY, KISS e YAGNI

> [!abstract] Por que isso importa
> Num code review você vai ouvir "isso não é DRY" ou "YAGNI" como argumento pra mudar o seu código, e vai precisar saber quando o revisor tem razão e quando não tem. Essas três siglas são atalhos pra decisões que você toma o dia inteiro: copiar ou extrair, fazer simples ou flexível, construir agora ou depois. Usadas com critério, deixam o código menor; usadas como dogma, deixam ele pior.

**Ao final, você consegue:**
- extrair uma regra duplicada pra um lugar só, e reconhecer quando duas coisas parecidas **não** devem ser unificadas;
- escolher a solução mais simples que resolve o problema de hoje;
- recusar (com argumento) uma abstração que ninguém pediu.

## DRY: uma regra, um lugar

**DRY** (*Don't Repeat Yourself*) diz: cada **regra de negócio** deve existir em um lugar só. O gancho é o preço do produto escrito à mão em três cartazes da loja: quando o preço muda, alguém esquece de trocar um, e o cliente briga no caixa.

```ts
// A regra "título válido" em três lugares
function adicionar(titulo: string) {
  if (titulo.trim().length < 3) throw new Error("título curto");
}
function editar(id: number, titulo: string) {
  if (titulo.trim().length < 3) throw new Error("título curto");
}
function importar(linhas: string[]) {
  for (const l of linhas) if (l.trim().length < 2) throw new Error("título curto"); // divergiu!
}

// Um lugar só
const TITULO_MINIMO = 3;
function validarTitulo(titulo: string): void {
  if (titulo.trim().length < TITULO_MINIMO) {
    throw new Error(`o título precisa de pelo menos ${TITULO_MINIMO} letras`);
  }
}
```

Repare no `importar`: ele já tinha divergido (`< 2`), que é exatamente o bug que DRY evita. Quando a regra mudar pra 5 letras, você muda uma constante.

> [!warning] Erro comum
> Achar que DRY é sobre **texto** parecido. Duas funções com código igual que representam regras **diferentes** devem ficar separadas. Se "o título de tarefa tem no mínimo 3 letras" e "o nome de projeto tem no mínimo 3 letras", unificar as duas numa função só cria um acoplamento falso: no dia em que projeto passar a exigir 5, você quebra as tarefas. A pergunta é: **se uma mudar, a outra tem que mudar junto?** Só então é duplicação de verdade.

## KISS: a solução mais simples que funciona

**KISS** (*Keep It Simple, Stupid*) diz: entre duas soluções que resolvem o problema, escolha a mais fácil de entender. Simples não é "pouco código": é pouca coisa pra ter na cabeça.

```ts
// "Esperto": uma linha, e ninguém entende sem parar
const status = t.c ? (t.p && new Date(t.p) < hoje ? "atrasada-ok" : "ok") : t.p && new Date(t.p) < hoje ? "atrasada" : "aberta";

// Simples: mais linhas, zero esforço pra ler
function statusDa(tarefa: Tarefa, hoje: Date): Status {
  if (tarefa.concluida) return "concluida";
  if (tarefa.prazo && new Date(tarefa.prazo) < hoje) return "atrasada";
  return "aberta";
}
```

A versão simples ainda revelou que a esperta tinha um estado sem sentido (`"atrasada-ok"`). Complexidade esconde bug.

## YAGNI: não construa o que ninguém pediu

**YAGNI** (*You Aren't Gonna Need It*) diz: não escreva código pra um futuro que você está imaginando. O pedido é salvar tarefas em JSON, e você já está criando um sistema de plugins pra "talvez um dia salvar em banco, nuvem ou CSV".

Cada linha especulativa custa três vezes: pra escrever, pra testar e pra todo mundo ler depois. E quando o futuro chega, ele quase nunca é o que você imaginou: o "talvez CSV" vira "precisa sincronizar com o celular", e a abstração feita no escuro não serve.

```ts
// YAGNI violado: configuração pra um formato que ninguém pediu
interface OpcoesDeArmazenamento {
  formato: "json" | "csv" | "xml" | "yaml";
  compressao?: "gzip" | "brotli";
  criptografia?: { algoritmo: string; chave: string };
}

// O que foi pedido
async function salvarTarefas(tarefas: Tarefa[]): Promise<void> {
  await writeFile(ARQUIVO, JSON.stringify(tarefas, null, 2));
}
```

> [!warning] Erro comum
> Confundir YAGNI com "não pense no futuro". Deixar o código **fácil de mudar** (funções pequenas, regras separadas do disco) não viola YAGNI: é o que permite trocar o JSON por banco depois sem dor. O que YAGNI corta é **construir agora** a funcionalidade especulativa.

## Quando as três brigam

As regras às vezes puxam pra lados opostos. Extrair a duplicação (DRY) pode criar uma abstração difícil de entender (contra KISS). A regra prática que resolve a maioria dos casos é a **regra de três**: na primeira vez, escreva; na segunda, copie e anote; na terceira, extraia. Com três exemplos reais, você sabe o que de fato se repete, e a abstração sai certa.

## Resumo

- DRY é o preço nos três cartazes: uma regra de negócio, um lugar, pra ela não divergir.
- Duplicação só é de verdade se as duas cópias precisam mudar juntas; código parecido com regra diferente fica separado.
- KISS: a melhor solução é a que dá menos coisa pra ter na cabeça, não a com menos linhas.
- YAGNI: não construa o futuro imaginado; deixe o código fácil de mudar, que é diferente.
- Regra de três: extraia uma abstração quando a repetição aparecer pela terceira vez.

## Pratique

**Onde fazer:** no papel ou de cabeça; não sobra código.

### Exercícios

1. Duas funções calculam o desconto: `descontoDoCarrinho` aplica 10% acima de R$ 100 e `descontoDoCupom` aplica 10% em qualquer valor. O código das duas é quase igual. Você unificaria? Por quê?
2. Um colega escreveu `interface Repositorio<T, K, F extends Filtro<T>>` pra um projeto que só salva tarefas em JSON. Que sigla você citaria no review, e o que proporia?
3. Reescreva de forma mais simples: `const ok = lista.length > 0 ? (lista.every(x => x.valido) ? true : false) : false;`
4. A regra "senha com pelo menos 8 caracteres" aparece no cadastro, na troca de senha e no painel de admin, cada uma com o número escrito à mão. O que fazer?
5. Você vai ler um CSV uma única vez pra migrar dados antigos. Vale criar uma classe `LeitorGenericoDeArquivos` com suporte a vários formatos?
6. Pela regra de três, você já tem duas funções parecidas e vai escrever a terceira. O que fazer agora?

> [!success]- Gabarito
> 1. Não. São regras diferentes (uma tem limite, a outra não) e vão mudar por motivos diferentes. Unificar cria um acoplamento falso.
> 2. YAGNI. Propor uma função `salvarTarefas` simples, sem genéricos, até aparecer um segundo tipo de dado real.
> 3. `const ok = lista.length > 0 && lista.every((x) => x.valido);`
> 4. Extrair `const SENHA_MINIMA = 8` e uma função `validarSenha`, usada nos três lugares (DRY: é a mesma regra e tem que mudar junto).
> 5. Não. É código de uso único: um script simples resolve. YAGNI.
> 6. Extrair a abstração, agora que três exemplos reais mostram o que de fato se repete.

## Me teste

> [!question]- O que DRY evita, na prática?
> Que uma mesma regra de negócio, escrita em vários lugares, diverja quando alguém muda uma cópia e esquece as outras.

> [!question]- Quando código duplicado NÃO deve ser unificado?
> Quando as duas cópias representam regras diferentes, que podem mudar por motivos diferentes. Unificar cria acoplamento: mudar uma quebra a outra.

> [!question]- YAGNI quer dizer "não pensar no futuro"?
> Não. Quer dizer não **construir** agora a funcionalidade especulativa. Deixar o código fácil de mudar (funções pequenas, regras separadas) continua sendo bom.

> [!question]- Como o leitor às 3 da manhã, do [[Clean Code]], ajuda a decidir entre duas soluções?
> Ele é o critério do KISS: a solução certa é a que ele entende mais rápido, mesmo que tenha mais linhas.

> [!question]+ Pela regra de três, quando extrair uma função comum?
> - a) Assim que aparecer qualquer código parecido
> - b) Na terceira vez que a mesma lógica aparecer
> - c) Nunca: copiar é mais seguro
> - d) Só quando o arquivo passar de 300 linhas
>
> > [!check]- Resposta
> > **b)** Com três exemplos reais você sabe o que se repete de verdade. Extrair na primeira semelhança (a) costuma gerar abstração errada, que depois é mais difícil de desfazer do que a cópia.

## Conexões

**Antes:** [[Clean Code]] · **Depois:** [[Code Smells e Refatoração]] · **Relacionados:** [[Funções]], [[SOLID]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
