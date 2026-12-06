# praticas

Aqui ficam os **desafios curtos** das notas de Programação: os que dizem `**Onde fazer:** no repositório de estudos, em praticas/<pasta>/`. Cada nota usa a pasta que ela indica (ex.: `praticas/funcoes/`), e tudo fica versionado junto com as notas.

A regra completa (quando é aqui, quando é laboratório `~/lab`, quando é repositório próprio) está no [README do repositório](../README.md#-onde-fazer-os-desafios-e-projetos).

## Primeira vez

```bash
cd praticas
npm install          # instala TypeScript, tsx e os tipos do Node (uma vez só)
```

## No dia a dia

```bash
cd praticas/funcoes
npx tsx texto.ts     # roda o desafio
cd .. && npm run check   # confere os tipos de todos os desafios (strict ligado)
```

- O `node_modules` não vai pro Git (está no `.gitignore` da raiz).
- Desafio que provoca erro de tipo de propósito (ex.: [[Ler Mensagens de Erro]]) faz o `npm run check` reclamar enquanto o erro estiver lá: comente a linha quando terminar.
- Se o desafio pedir `npm init`, `npm install` de outra biblioteca, `git init` ou Docker, ele **não** é daqui: a nota manda pro `~/lab`.
