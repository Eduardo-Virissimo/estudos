---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Ler Mensagens de Erro]]"
  - "[[Ler Código de Outras Pessoas]]"
proximo: "[[Debugger no VS Code]]"
relacionados:
  - "[[Logs]]"
  - "[[Testes Automatizados]]"
  - "[[Rebase e Cherry Pick]]"
projeto:
  - "[[Gerenciador de Tarefas Profissional]]"
tags:
  - programacao/debugging
nivel: escrito
revisado:
---

# Debugging

> [!abstract] Por que isso importa
> "Funcionava ontem e hoje não funciona" é a frase que você mais vai ouvir no trabalho. Quem resolve isso rápido não é quem tem mais sorte chutando: é quem segue um processo. Numa entrevista, "me conta como você resolveu um bug difícil" é pergunta quase certa, e a resposta boa descreve exatamente esse processo, não "fui mexendo até funcionar".

**Ao final, você consegue:**
- transformar um "às vezes dá erro" num passo a passo que reproduz o bug sempre;
- isolar a causa testando uma hipótese de cada vez, em vez de mudar várias coisas juntas;
- usar o `git bisect` pra achar o commit exato que quebrou algo que funcionava.

## Você é o médico, não o curandeiro

O curandeiro vê o sintoma e já receita: "deve ser o cache, limpa o cache". O médico **examina, levanta hipóteses e pede exame** antes de receitar. Esse é o gancho da nota. Debugar no chute (mudar uma linha, rodar, mudar outra) às vezes funciona, mas você não sabe por quê, e o bug volta.

O processo tem quatro passos, e eles sempre valem, de um erro de digitação a um problema em produção:

1. **Reproduzir**: fazer o bug acontecer de propósito, sempre.
2. **Isolar**: diminuir o lugar onde ele pode estar.
3. **Levantar uma hipótese**: uma explicação que dá pra testar.
4. **Confirmar**: testar a hipótese, corrigir e garantir que não volta.

## Reproduzir: sem isso, nada feito

Um bug que você não consegue reproduzir, você não consegue confirmar que consertou. O primeiro trabalho é transformar "às vezes o `list` mostra tarefa repetida" em uma receita:

```text
1. tarefas.json com 2 tarefas (ids 1 e 2)
2. tarefas remove 1
3. tarefas add "Nova"
4. tarefas list  ->  aparecem duas tarefas com id 2
```

Repare como a receita já é meio diagnóstico: o problema aparece **depois de remover**. Anote tudo que muda o resultado: os dados de entrada, a ordem dos comandos, o sistema operacional, a versão do Node, o fuso horário. Bug "às vezes" quase sempre é bug "quando X", e o trabalho é descobrir o X.

> [!warning] Erro comum
> Começar a corrigir antes de reproduzir. Você muda algo, roda uma vez, não vê o erro e acha que consertou, mas ele simplesmente não aconteceu dessa vez. Sem receita, não existe "consertado".

## Isolar e testar uma hipótese por vez

Com o bug reproduzido, corte o espaço de busca pela metade, várias vezes. Se o programa tem quatro etapas (ler o arquivo, interpretar o comando, aplicar a regra, salvar), confira o valor **entre** as etapas: onde o dado ainda estava certo e onde ficou errado?

```ts
const tarefas = await carregarTarefas();
console.log("depois de carregar:", tarefas.map((t) => t.id)); // [2]       certo
const atualizadas = incluirTarefa(tarefas, "Nova");
console.log("depois de incluir:", atualizadas.map((t) => t.id)); // [2, 2]  errado aqui
```

O bug está dentro de `incluirTarefa`. Agora levante uma hipótese que dá pra testar: "o id novo é `tarefas.length + 1`, e depois de remover isso repete um id que já existe". Teste a hipótese, não a solução: com uma lista `[{ id: 2 }]`, `length + 1` dá 2. Confirmado.

O mesmo raciocínio vale pra coisas que não são código: funciona no seu computador e não no do colega? Compare o que é diferente (Node, sistema, variável de ambiente) e troque **uma** coisa por vez.

> [!warning] Erro comum
> Mudar três coisas de uma vez ("atualizei o pacote, limpei o cache e mudei o código") e o bug sumir. Qual das três resolveu? Você não sabe, e as outras duas podem ter criado problemas novos. Uma mudança, um teste.

## Confirmar e travar: o teste de regressão

Corrigido, escreva um teste que **reproduz o bug**: ele falha com o código antigo e passa com o novo. Isso transforma a receita do passo 1 num **teste de regressão**, e garante que o bug nunca volta escondido ([[Testes Automatizados]]).

```ts
it("não repete id depois de remover uma tarefa", () => {
  const tarefas = [{ id: 2, titulo: "B", concluida: false }];
  const novas = incluirTarefa(tarefas, "Nova");
  expect(novas.map((t) => t.id)).toEqual([2, 3]);
});
```

## git bisect: quando funcionava ontem

Se algo funcionava numa versão antiga e quebrou em alguma das últimas 80 mudanças, o Git faz a busca pra você, cortando o histórico ao meio a cada passo (é a [[Busca Binária]] aplicada a commits):

```bash
git bisect start
git bisect bad              # o commit atual está quebrado
git bisect good v1.0.0      # esta versão funcionava
# o Git faz checkout de um commit no meio; você testa e responde:
git bisect good             # ou: git bisect bad
# ... em ~7 passos (80 commits), ele mostra: "a1b2c3d is the first bad commit"
git bisect reset            # volta pra onde você estava
```

Com um teste automático, ele faz tudo sozinho: `git bisect run npm test`. Em vez de ler 80 commits, você lê um, e quase sempre a causa salta aos olhos.

## Resumo

- Seja o médico, não o curandeiro: examine e teste hipóteses antes de receitar uma correção.
- Reproduza primeiro: sem uma receita que faz o bug acontecer sempre, não dá pra confirmar a correção.
- Isole conferindo os valores entre as etapas e corte o espaço de busca pela metade.
- Mude uma coisa de cada vez; várias juntas escondem o que resolveu.
- Trave o bug com um teste de regressão; e use `git bisect` quando algo que funcionava quebrou.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/bisect`, fora do repositório de estudos (você vai criar um repositório Git só pra esse exercício).

**Desafio (35 min).** Crie um repositório com um arquivo `soma.ts` e um teste `soma.test.ts` (com `node:test`). Faça 20 commits pequenos (mudar comentários, nomes, adicionar funções), e em algum commit do meio introduza um bug sutil na soma (por exemplo, um `Math.round` que quebra decimais). Depois, como se fosse outra pessoa, use `git bisect` pra achar o commit quebrado: primeiro na mão, depois com `git bisect run`.

> [!todo] Pronto quando
> - o `git bisect` aponta o commit exato onde o bug entrou;
> - você rodou também o `git bisect run node --test` e ele chegou no mesmo commit sozinho;
> - você escreveu um teste de regressão que falha no commit quebrado e passa depois da correção.

> [!tip]- Dica
> Pra criar os 20 commits rápido, use um laço no Bash: `for i in $(seq 1 20); do echo "// passo $i" >> soma.ts; git commit -qam "chore: passo $i"; done`. Introduza o bug no meio, à mão, num commit próprio.

> [!success]- Solução
> ```bash
> mkdir -p ~/lab/bisect && cd ~/lab/bisect && git init -q
> cat > soma.ts <<'EOF'
> export function soma(a: number, b: number): number { return a + b; }
> EOF
> cat > soma.test.ts <<'EOF'
> import { test } from "node:test";
> import assert from "node:assert/strict";
> import { soma } from "./soma.ts";
> test("soma decimais", () => assert.equal(soma(0.5, 0.25), 0.75));
> EOF
> git add . && git commit -qm "feat: soma"
> for i in $(seq 1 10); do echo "// passo $i" >> soma.ts; git commit -qam "chore: passo $i"; done
> sed -i 's/return a + b;/return Math.round(a + b);/' soma.ts && git commit -qam "refactor: arredonda"
> for i in $(seq 11 20); do echo "// passo $i" >> soma.ts; git commit -qam "chore: passo $i"; done
>
> git bisect start && git bisect bad && git bisect good HEAD~21
> git bisect run node --test soma.test.ts   # aponta "refactor: arredonda"
> git bisect reset
> ```
> O `git bisect run` usa o código de saída do comando: 0 é "good", qualquer outro (1 a 127, menos 125) é "bad". O erro mais comum é marcar como `good` um commit que você não testou de verdade: aí a busca vai pro lado errado e aponta um commit inocente.

## Me teste

> [!question]- Quais são os quatro passos do processo de debugging?
> Reproduzir, isolar, levantar uma hipótese testável e confirmar (corrigir e travar com um teste de regressão).

> [!question]- Por que reproduzir o bug vem antes de tudo?
> Porque sem uma receita que faz o bug acontecer sempre, você não consegue confirmar que corrigiu: ele pode só não ter aparecido daquela vez.

> [!question]- O que é um teste de regressão e quando escrever um?
> Um teste que reproduz um bug: falha com o código antigo e passa com o corrigido. Escreve-se logo depois de corrigir, pra o bug nunca voltar sem ninguém perceber.

> [!question]- Por que o `git bisect` acha o commit quebrado em poucos passos, mesmo com centenas de commits?
> Porque ele faz uma [[Busca Binária]] no histórico: cada resposta "good" ou "bad" descarta metade dos commits que restam. Com 1000 commits, são cerca de 10 passos.

> [!question]+ Um teste passa no seu computador e falha na CI. Qual a melhor primeira ação?
> - a) Rodar o teste de novo na CI até passar
> - b) Listar o que é diferente entre os dois ambientes e testar uma diferença de cada vez
> - c) Desativar o teste, porque no seu computador funciona
> - d) Atualizar todas as dependências e torcer
>
> > [!check]- Resposta
> > **b)** É isolar: versão do Node, sistema, fuso, variáveis de ambiente, ordem dos testes. Testando uma diferença por vez você acha a causa. Rodar de novo (a) esconde um teste instável, que vai falhar de novo na pior hora.

## Conexões

**Antes:** [[Ler Mensagens de Erro]], [[Ler Código de Outras Pessoas]] · **Depois:** [[Debugger no VS Code]] · **Relacionados:** [[Logs]], [[Testes Automatizados]], [[Rebase e Cherry Pick]] · **Projeto:** [[Gerenciador de Tarefas Profissional]]
