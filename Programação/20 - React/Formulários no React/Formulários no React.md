---
tipo: nota
importancia: media
tempo: 50 min
revisao: 10 min
pre-requisitos:
  - "[[Estado e Hooks]]"
  - "[[Validação com Zod]]"
  - "[[HTML Semântico]]"
proximo: "[[Estado Global no React]]"
relacionados:
  - "[[Acessibilidade (a11y)]]"
  - "[[Fetch API]]"
projeto:
  - "[[Plataforma de Matchmaking para Duos em Jogos]]"
tags:
  - programacao/react
nivel: escrito
revisado:
---

# Formulários no React

> [!abstract] Por que isso importa
> Cadastro, login, criar perfil, filtrar busca: quase toda tela que faz algo tem um formulário. Feito na mão, cada campo precisa de estado, validação, mensagem de erro e controle de envio, e um formulário de dez campos vira cem linhas repetitivas. React Hook Form com Zod é a combinação mais usada no mercado pra isso, e o esquema de validação pode ser o mesmo da API.

**Ao final, você consegue:**
- explicar a diferença entre campo controlado e não controlado;
- montar um formulário com React Hook Form, validado por um esquema Zod;
- mostrar erros por campo, bloquear envio duplo e tratar o erro que vem da API.

## O campo controlado

O gancho: num campo **controlado**, o React é o **dono da caneta**. O valor do campo vem do estado, e cada tecla passa pelo React antes de aparecer:

```tsx
const [nick, setNick] = useState("");
<input value={nick} onChange={(e) => setNick(e.target.value)} />
```

Isso permite transformar na hora (tirar espaços, forçar maiúsculas) e reagir a cada letra. Pra um campo de busca, é o ideal. Pra um formulário de cadastro com dez campos, vira dez estados, dez `onChange` e uma renderização do formulário inteiro a cada tecla.

> [!warning] Erro comum
> Passar `value` sem `onChange`: o campo fica travado, e você digita sem nada aparecer. O React avisa no console. Se o campo é controlado, precisa dos dois; se não precisa controlar, use `defaultValue`.

## React Hook Form + Zod

O **React Hook Form** deixa os campos não controlados (o navegador guarda o valor) e só lê tudo na hora de validar e enviar. Com o **Zod**, as regras ficam num esquema, o mesmo jeito de [[Validação com Zod]]:

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const EsquemaPerfil = z.object({
  nick: z.string().trim().min(3, "Mínimo de 3 letras").max(20, "Máximo de 20"),
  jogo: z.enum(["valorant", "lol"], { message: "Escolha um jogo" }),
  bio: z.string().max(200, "Máximo de 200 caracteres").optional(),
});
type Perfil = z.infer<typeof EsquemaPerfil>;

export function FormPerfil({ onSalvar }: { onSalvar: (p: Perfil) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Perfil>({
    resolver: zodResolver(EsquemaPerfil),
  });

  return (
    <form onSubmit={handleSubmit(onSalvar)} noValidate>
      <label htmlFor="nick">Nick</label>
      <input id="nick" {...register("nick")} aria-invalid={!!errors.nick} aria-describedby="erro-nick" />
      {errors.nick && <p id="erro-nick" role="alert">{errors.nick.message}</p>}

      <label htmlFor="jogo">Jogo</label>
      <select id="jogo" {...register("jogo")}>
        <option value="">Escolha</option>
        <option value="valorant">Valorant</option>
        <option value="lol">League of Legends</option>
      </select>
      {errors.jogo && <p role="alert">{errors.jogo.message}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
```

O que cada peça faz:
- `register("nick")` liga o campo ao formulário (nome, `onChange`, `ref`).
- `handleSubmit(onSalvar)` faz o `preventDefault`, valida com o esquema e só chama `onSalvar` se estiver tudo certo, já com os dados tipados.
- `errors.nick.message` é a mensagem do Zod.
- `isSubmitting` fica `true` enquanto o `onSalvar` (assíncrono) não termina: é o que bloqueia o clique duplo.

O tipo `Perfil` sai do esquema, então formulário, validação e tipo nunca ficam diferentes. E se a API usa o mesmo esquema, as regras do front e do back são as mesmas.

## Erros que vêm da API

A validação do front é **conforto**, não segurança: qualquer pessoa manda uma requisição direto pra API. A API valida de novo, e às vezes recusa algo que o front não tem como saber ("esse nick já existe"). O `setError` põe esse erro no campo certo:

```tsx
const { setError } = useForm<Perfil>(...);

async function salvar(dados: Perfil) {
  const r = await fetch("/api/perfil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
  if (r.status === 409) {
    setError("nick", { message: "Esse nick já está em uso" });
    return;
  }
  if (!r.ok) setError("root", { message: "Não deu pra salvar. Tente de novo." });
}
```

> [!warning] Erro comum
> Mostrar o erro só com cor (borda vermelha) ou só num alerta no topo. A mensagem tem que estar **junto do campo**, em texto, ligada a ele por `aria-describedby`, e o campo marcado com `aria-invalid` ([[Acessibilidade (a11y)]]). Senão, quem usa leitor de tela não sabe o que corrigir.

## Resumo

- Controlado: o React é dono do valor (`value` + `onChange`); bom pra busca e campos que reagem a cada letra.
- React Hook Form deixa os campos não controlados e valida no envio, sem um estado por campo.
- O esquema Zod (via `zodResolver`) é a fonte das regras e do tipo dos dados.
- `isSubmitting` bloqueia o envio duplo; `setError` mostra no campo o erro que veio da API.
- Validação no front é conforto; a API valida de novo. Erros em texto, junto do campo, com `aria-invalid`.

## Pratique

**Onde fazer:** no repositório próprio `duos` (projeto [[Plataforma de Matchmaking para Duos em Jogos]]), na pasta `web/src/`.

**Desafio (35 min).** Faça o formulário de criar perfil do Duos com React Hook Form e Zod: nick (3 a 20 caracteres, só letras, números e `_`), jogo, região, estilo (casual ou competitivo) e bio opcional. Simule a API com uma função que espera 1 segundo e recusa o nick "admin" com 409.

> [!todo] Pronto quando
> - enviar vazio mostra a mensagem de cada campo, junto dele;
> - o botão fica desabilitado e com "Salvando..." durante o segundo de espera;
> - o nick "admin" mostra "Esse nick já está em uso" no campo nick;
> - o tipo dos dados do formulário vem do esquema (`z.infer`), sem um `type` escrito à mão.

> [!tip]- Dica
> Pra só letras, números e `_`: `z.string().regex(/^\w+$/, "Use só letras, números e _")` ([[Regex]]). A API falsa pode ser `const salvarPerfil = (p: Perfil) => new Promise<number>((ok) => setTimeout(() => ok(p.nick === "admin" ? 409 : 201), 1000))`.

> [!success]- Solução
> ```tsx
> const EsquemaPerfil = z.object({
>   nick: z.string().trim().min(3, "Mínimo de 3").max(20, "Máximo de 20").regex(/^\w+$/, "Use só letras, números e _"),
>   jogo: z.enum(["valorant", "lol"], { message: "Escolha um jogo" }),
>   regiao: z.enum(["br", "na", "eu"], { message: "Escolha uma região" }),
>   estilo: z.enum(["casual", "competitivo"], { message: "Escolha um estilo" }),
>   bio: z.string().max(200, "Máximo de 200").optional(),
> });
> type Perfil = z.infer<typeof EsquemaPerfil>;
>
> export function CriarPerfil() {
>   const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
>     useForm<Perfil>({ resolver: zodResolver(EsquemaPerfil) });
>
>   async function enviar(dados: Perfil) {
>     const status = await salvarPerfil(dados);
>     if (status === 409) setError("nick", { message: "Esse nick já está em uso" });
>   }
>
>   return (
>     <form onSubmit={handleSubmit(enviar)} noValidate>
>       <Campo id="nick" rotulo="Nick" erro={errors.nick?.message}>
>         <input id="nick" {...register("nick")} aria-invalid={!!errors.nick} aria-describedby="nick-erro" />
>       </Campo>
>       {/* jogo, região e estilo com <select> do mesmo jeito; bio com <textarea> */}
>       <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Salvando..." : "Criar perfil"}</button>
>     </form>
>   );
> }
>
> function Campo({ id, rotulo, erro, children }: { id: string; rotulo: string; erro?: string; children: React.ReactNode }) {
>   return (
>     <div>
>       <label htmlFor={id}>{rotulo}</label>
>       {children}
>       {erro && <p id={`${id}-erro`} role="alert">{erro}</p>}
>     </div>
>   );
> }
> ```
> O componente `Campo` evita repetir label e erro em todo campo. O erro mais comum é esquecer o `noValidate` no `form`: a validação nativa do navegador (de `required`, por exemplo) aparece antes da sua, com outro visual e outro texto.

## Me teste

> [!question]- O que é um campo controlado?
> Um campo cujo valor vem do estado do React (`value`) e é atualizado a cada tecla pelo `onChange`; o React é a fonte da verdade.

> [!question]- O que o `handleSubmit` do React Hook Form faz antes de chamar a sua função?
> Impede o envio padrão, valida todos os campos com o esquema e só chama a função se estiver tudo válido, passando os dados tipados.

> [!question]- Se o front já valida, por que a API precisa validar de novo?
> Porque qualquer pessoa pode mandar uma requisição direto pra API, sem passar pelo front. A validação do front é só pra dar retorno rápido ao usuário.

> [!question]- Que vantagem o `z.infer` de [[Validação com Zod]] traz pro formulário?
> O tipo dos dados sai do mesmo esquema que valida, então regra e tipo nunca ficam diferentes, e o esquema pode ser compartilhado com a API.

> [!question]+ Como evitar que um clique duplo no "Salvar" crie dois perfis?
> - a) Mostrar um alerta pedindo pra clicar uma vez só
> - b) Desabilitar o botão enquanto `isSubmitting` for verdadeiro
> - c) Validar o nick com Zod
> - d) Usar campo controlado
>
> > [!check]- Resposta
> > **b)** Enquanto o envio não termina, o botão fica desabilitado e um segundo clique não faz nada. A validação (c) não impede que dois envios válidos saiam. (A API também deve se proteger, com uma restrição de nick único no banco.)

## Conexões

**Antes:** [[Estado e Hooks]], [[Validação com Zod]], [[HTML Semântico]] · **Depois:** [[Estado Global no React]] · **Relacionados:** [[Acessibilidade (a11y)]], [[Fetch API]] · **Projeto:** [[Plataforma de Matchmaking para Duos em Jogos]]
