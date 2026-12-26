---
tipo: nota
importancia: alta
tempo: 1h15
revisao: 15 min
pre-requisitos:
  - "[[Componentes e Props]]"
  - "[[Async e Await]]"
  - "[[Closures]]"
proximo: "[[Formulários no React]]"
relacionados:
  - "[[TanStack Query]]"
  - "[[Funções Puras e Imutabilidade]]"
  - "[[Objetos e Arrays no JavaScript]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Estado e Hooks

> [!abstract] Por que isso importa
> `useState` e `useEffect` aparecem em quase todo componente React, e são a origem dos bugs mais comuns: o estado que "não atualiza", a lista que não redesenha porque foi alterada no lugar, o `useEffect` que entra em loop infinito chamando a API mil vezes. Entender as poucas regras por trás deles é o que separa o "funciona às vezes" do "sei por que funciona".

**Ao final, você consegue:**
- guardar e atualizar estado com `useState`, inclusive arrays e objetos, sem alterar no lugar;
- usar `useEffect` pra sincronizar com o mundo de fora, com as dependências certas e limpeza;
- seguir as regras dos hooks e reconhecer quando um efeito nem é necessário.

## useState: a memória entre as renderizações

O gancho: cada renderização é uma **foto** do componente. A função roda do zero, e variáveis comuns nascem de novo a cada foto. O **estado** é a memória que o React guarda **entre** as fotos; mudar o estado pede uma foto nova.

```tsx
const [busca, setBusca] = useState("");          // valor inicial
const [curtidos, setCurtidos] = useState<number[]>([]);

setBusca("sova");  // agenda uma nova renderização com busca = "sova"
```

Dentro de uma foto, o valor **não muda**. Isso explica o bug clássico:

```tsx
function curtirDuasVezes() {
  setContador(contador + 1);  // contador vale 0 nesta foto: agenda 1
  setContador(contador + 1);  // contador AINDA vale 0: agenda 1 de novo
  console.log(contador);      // 0: o valor novo só existe na próxima foto
}
```

Quando o valor novo depende do anterior, passe uma **função**: o React entrega o valor mais recente.

```tsx
setContador((atual) => atual + 1);
setContador((atual) => atual + 1); // agora sim: 2
```

## Nunca altere o estado no lugar

O React descobre que o estado mudou comparando a **referência**: é o mesmo array ou um novo? Se você altera o array existente, a referência é a mesma, e o React acha que nada mudou ([[Funções Puras e Imutabilidade]]).

```tsx
// Errado: altera o array que já está no estado; a tela não atualiza
curtidos.push(id);
setCurtidos(curtidos);

// Certo: cria um array novo
setCurtidos((a) => [...a, id]);                  // adicionar
setCurtidos((a) => a.filter((x) => x !== id));   // remover
setPerfil((p) => ({ ...p, rank: "Ouro 3" }));    // mudar um campo de objeto
```

> [!warning] Erro comum
> `push`, `splice`, `sort` e `reverse` alteram o array no lugar. Em estado, use as versões que criam um novo: spread (`[...a, x]`), `filter`, `map` e `[...a].sort()` ([[Objetos e Arrays no JavaScript]]).

## useEffect: sincronizar com o mundo de fora

O componente deve ser puro: só calcular o JSX. Quando você precisa **sair** do React (buscar dados, ligar um timer, escutar um evento da janela, abrir uma conexão de WebSocket), usa o `useEffect`. Ele roda **depois** que a tela foi desenhada.

```tsx
useEffect(() => {
  const controle = new AbortController();
  fetch(`/api/jogadores?jogo=${jogo}`, { signal: controle.signal })
    .then((r) => r.json())
    .then(setJogadores)
    .catch(() => {});

  return () => controle.abort();   // limpeza: roda antes do próximo efeito e ao desmontar
}, [jogo]);                         // dependências: roda de novo quando jogo mudar
```

O array de **dependências** diz quando o efeito roda de novo:

| Dependências | Roda |
|---|---|
| `[jogo]` | depois da primeira renderização e sempre que `jogo` mudar |
| `[]` | só depois da primeira renderização |
| (sem array) | depois de **toda** renderização (raramente o que você quer) |

A **função de limpeza** desfaz o que o efeito fez: cancela o fetch, para o timer, remove o ouvinte. Sem ela, um fetch antigo pode chegar depois de um novo e sobrescrever o resultado.

> [!warning] Erro comum
> O loop infinito: um efeito que muda um estado que está nas próprias dependências, ou um efeito sem array que chama `setAlgo`. O efeito muda o estado, o estado gera renderização, a renderização roda o efeito... A API recebe centenas de chamadas por segundo. Toda dependência que o efeito usa vai no array (o ESLint do React avisa), e o efeito não deve mudar o que ele mesmo observa.

## Talvez você não precise de um efeito

O `useEffect` é pra sincronizar com o **lado de fora**. Pra calcular algo a partir de props ou estado, basta calcular durante a renderização:

```tsx
// Desnecessário: estado extra e um efeito pra mantê-lo em dia
const [visiveis, setVisiveis] = useState([]);
useEffect(() => setVisiveis(jogadores.filter((j) => j.jogo === jogo)), [jogadores, jogo]);

// Simples: calcula na hora
const visiveis = jogadores.filter((j) => j.jogo === jogo);
```

E pra buscar dados de API no dia a dia, a [[TanStack Query]] substitui esse `useEffect` com fetch, cuidando de cache, carregamento e erro. Escrever na mão uma vez, como no desafio, é o que faz você entender o que ela resolve.

## As regras dos hooks

Hooks são as funções que começam com `use` (`useState`, `useEffect` e os que você criar). Duas regras:

1. Chame hooks **só no nível de cima** do componente: nunca dentro de `if`, `for` ou depois de um `return` antecipado. O React identifica cada estado pela **ordem** das chamadas; se a ordem muda entre renderizações, os estados trocam de lugar.
2. Chame hooks **só em componentes ou em outros hooks**, não em funções comuns.

Um **hook próprio** é uma função `useAlgo` que junta hooks pra reaproveitar lógica:

```tsx
function useDebounce<T>(valor: T, ms: number) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const id = setTimeout(() => setAtrasado(valor), ms);
    return () => clearTimeout(id);
  }, [valor, ms]);
  return atrasado;
}
```

## Resumo

- Cada renderização é uma foto; o estado é a memória entre as fotos, e o valor não muda dentro de uma foto.
- Valor novo que depende do anterior: `setX((atual) => ...)`.
- Nunca altere estado no lugar: crie arrays e objetos novos (spread, `filter`, `map`).
- `useEffect` sincroniza com o lado de fora, com dependências certas e limpeza; o que pode ser calculado, calcule na renderização.
- Hooks só no nível de cima de componentes ou de outros hooks.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/src/`.

**Desafio (40 min).** Na tela de busca, troque os dados fixos por uma busca de verdade: um campo de texto pelo nick, que busca na API (ou, se a API do Duos ainda não existir, em `https://api.github.com/search/users?q=`) só depois de 300 ms sem digitar. Mostre carregando, vazio e erro. Escreva o hook `useDebounce` e use `useEffect` com cancelamento.

> [!todo] Pronto quando
> - digitar "sova" rápido faz uma requisição só (confira na aba Network);
> - apagar e redigitar rápido nunca mostra o resultado de uma busca antiga;
> - não existe estado guardando algo que poderia ser calculado;
> - o ESLint (regra `react-hooks/exhaustive-deps`) não acusa nenhuma dependência faltando.

> [!tip]- Dica
> Separe as duas coisas: `const termo = useDebounce(texto, 300)` e um `useEffect` que depende de `[termo]`. O efeito cria um `AbortController` e a limpeza chama `abort()`: isso resolve o "resultado antigo" sem nenhum código extra.

> [!success]- Solução
> ```tsx
> export function BuscaJogadores() {
>   const [texto, setTexto] = useState("");
>   const termo = useDebounce(texto.trim(), 300);
>   const [estado, setEstado] = useState<
>     { tipo: "ocioso" } | { tipo: "carregando" } | { tipo: "erro" } | { tipo: "ok"; jogadores: Jogador[] }
>   >({ tipo: "ocioso" });
>
>   useEffect(() => {
>     if (!termo) { setEstado({ tipo: "ocioso" }); return; }
>     const controle = new AbortController();
>     setEstado({ tipo: "carregando" });
>     fetch(`/api/jogadores?${new URLSearchParams({ nick: termo })}`, { signal: controle.signal })
>       .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
>       .then((jogadores: Jogador[]) => setEstado({ tipo: "ok", jogadores }))
>       .catch((e) => { if (e.name !== "AbortError") setEstado({ tipo: "erro" }); });
>     return () => controle.abort();
>   }, [termo]);
>
>   return (
>     <>
>       <label>Nick <input value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
>       {estado.tipo === "carregando" && <p>Carregando...</p>}
>       {estado.tipo === "erro" && <p>Não deu pra buscar.</p>}
>       {estado.tipo === "ok" && (estado.jogadores.length === 0
>         ? <p>Nenhum jogador encontrado.</p>
>         : <ul>{estado.jogadores.map((j) => <li key={j.id}>{j.nick}</li>)}</ul>)}
>     </>
>   );
> }
> ```
> O estado como **union** ([[Union Types e Narrowing]]) impede combinações impossíveis, como "carregando e com erro ao mesmo tempo". O erro mais comum é usar três estados soltos (`carregando`, `erro`, `dados`) e esquecer de zerar um deles.

## Me teste

> [!question]- Por que `console.log(contador)` logo depois de `setContador(contador + 1)` mostra o valor antigo?
> Porque o `set` agenda uma nova renderização; dentro da renderização atual, `contador` continua com o valor daquela foto.

> [!question]- Por que `curtidos.push(id); setCurtidos(curtidos)` não atualiza a tela?
> Porque o array é o mesmo (mesma referência), e o React compara referências pra saber se o estado mudou. É preciso criar um array novo.

> [!question]- Pra que serve a função de limpeza do `useEffect`?
> Pra desfazer o que o efeito fez (cancelar fetch, parar timer, remover ouvinte) antes de o efeito rodar de novo e quando o componente sai da tela.

> [!question]- Por que um hook não pode ser chamado dentro de um `if`?
> Porque o React identifica cada estado pela ordem das chamadas de hooks; um `if` pode mudar essa ordem entre renderizações e trocar os estados de lugar.

> [!question]- O que a função de limpeza do `useDebounce` tem a ver com [[Closures]]?
> O `setTimeout` guarda, por closure, o `valor` daquela renderização. A limpeza cancela o timer antigo, então só o timer criado com o valor mais recente chega a rodar.

> [!question]+ Qual destes `useEffect` entra em loop infinito?
> - a) `useEffect(() => { document.title = nick; }, [nick]);`
> - b) `useEffect(() => { setContador(contador + 1); }, [contador]);`
> - c) `useEffect(() => { const id = setInterval(tick, 1000); return () => clearInterval(id); }, []);`
> - d) `useEffect(() => { buscar(jogo); }, [jogo]);`
>
> > [!check]- Resposta
> > **b)** O efeito muda `contador`, que está nas dependências, o que dispara o efeito de novo, sem fim. Nos outros, o efeito não muda o que observa.

## Conexões

**Antes:** [[Componentes e Props]], [[Async e Await]], [[Closures]] · **Depois:** [[Formulários no React]] · **Relacionados:** [[TanStack Query]], [[Funções Puras e Imutabilidade]], [[Objetos e Arrays no JavaScript]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
