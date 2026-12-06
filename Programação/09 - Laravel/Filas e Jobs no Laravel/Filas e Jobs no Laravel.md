---
tipo: nota
importancia: baixa
tempo: 35 min
revisao: 10 min
pre-requisitos:
  - "[[Autenticação com Laravel Sanctum]]"
proximo: "[[API de Tarefas em Laravel]]"
relacionados:
  - "[[Retry, Timeout e Fallback]]"
  - "[[Redis]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Filas e Jobs no Laravel

> [!abstract] Por que isso importa
> O cadastro manda um e-mail de boas-vindas. O servidor de e-mail demora 3 segundos, ou cai, e a pessoa fica olhando um carregando, ou recebe um erro mesmo com a conta criada. Tarefa lenta ou que depende de serviço externo não deve rodar dentro da requisição. No Laravel, ela vira um **job** numa **fila**, e outro processo (o *worker*) executa depois. É comum em vaga pleno, mas aparece cedo em qualquer sistema que manda e-mail ou gera relatório.

**Ao final, você consegue:**
- transformar uma tarefa lenta num job e despachar pra fila com uma linha;
- rodar o worker e explicar por que o job "não roda" quando ele está parado ou com código velho;
- configurar tentativas e achar o job que falhou.

## Job: o trabalho que fica pra depois

```bash
php artisan make:job SendWelcomeEmail
```

```php
// app/Jobs/SendWelcomeEmail.php
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendWelcomeEmail implements ShouldQueue     // ShouldQueue: vai pra fila, não roda na hora
{
    use Queueable;

    public function __construct(public User $user) {}   // guarda só o id; recarrega do banco ao rodar

    public function handle(): void                       // o que o worker executa
    {
        Mail::raw("Bem-vinda, {$this->user->name}!", function ($message) {
            $message->to($this->user->email)->subject('Boas-vindas');
        });
    }
}
```

No cadastro, uma linha despacha e a resposta sai na hora:

```php
$user = User::create($data);
SendWelcomeEmail::dispatch($user);    // grava o job na fila e segue: não espera o e-mail
```

O model passado pro construtor não vai inteiro pra fila: vai só o id, e o worker busca o usuário atualizado no banco quando for rodar.

## O worker: quem executa a fila

O job fica guardado até um **worker** pegar. Onde ele fica guardado é o `QUEUE_CONNECTION` do `.env`:

```ini
QUEUE_CONNECTION=database   # padrão nos projetos recentes: tabela "jobs" no seu banco
# sync     -> roda na hora, dentro da requisição (sem fila de verdade; útil em teste)
# redis    -> fila no Redis, a escolha comum em produção com muito volume
```

```bash
php artisan queue:work          # fica rodando e executa os jobs conforme chegam
php artisan queue:work --once   # executa um job e sai (bom pra testar)
```

Em produção, um programa como o Supervisor mantém o `queue:work` sempre de pé e o reinicia se cair. Com MAIL_MAILER=`log` no `.env` (o padrão em desenvolvimento), o "e-mail" vai pro `storage/logs/laravel.log` em vez de sair de verdade.

> [!warning] Erro comum
> Mudar o código do job e nada mudar. O worker carrega o código quando liga e continua com a versão antiga na memória. Depois de mexer em job, reinicie o worker (Ctrl+C e `queue:work` de novo; no servidor, `php artisan queue:restart` no deploy). E se o job nem roda: confira se o worker está ligado. Sem worker, o job fica parado na tabela `jobs` pra sempre.

## Quando o job falha

Serviço externo cai. Um job pode tentar de novo sozinho, esperando entre as tentativas ([[Retry, Timeout e Fallback|Retry]] com espera, como no [[Retry, Timeout e Fallback|Backoff Exponencial]]):

```php
class SendWelcomeEmail implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;               // até 3 tentativas
    public array $backoff = [10, 60];    // espera 10 s antes da 2ª e 60 s antes da 3ª
    // ...
}
```

Esgotadas as tentativas, o job vai pra tabela `failed_jobs`, com a exceção que o derrubou:

```bash
php artisan queue:failed        # lista os que falharam, com o erro
php artisan queue:retry all     # devolve todos pra fila (depois de corrigir a causa)
```

> [!info]- Aprofundamento: o que mais vai pra fila
> Qualquer coisa lenta ou que não precisa estar pronta na resposta: gerar PDF ou planilha, redimensionar imagem enviada, chamar uma API externa, mandar notificação em lote. A regra é: se o usuário não precisa do resultado pra ver a próxima tela, pode ir pra fila.

## Resumo

- Tarefa lenta ou externa vira job (`implements ShouldQueue`) e vai pra fila com `::dispatch()`; a requisição responde na hora.
- Sem worker (`php artisan queue:work`), o job fica parado; com código novo, reinicie o worker.
- `$tries` e `$backoff` tentam de novo; o que falhar de vez vai pra `failed_jobs` (`queue:failed`, `queue:retry`).
- `QUEUE_CONNECTION=database` pra começar; `sync` roda na hora, sem fila.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (25 min).** No `tarefas-api`, crie o job `SendWelcomeEmail` desta nota e despache no `register` do `AuthController`. Confirme que o cadastro não espera o e-mail e que o worker o envia depois.

> [!todo] Pronto quando
> - depois de um `POST /api/register`, a tabela `jobs` tem uma linha (no `tinker`: `DB::table('jobs')->count()` devolve `1`);
> - `php artisan queue:work --once` processa o job, a tabela fica vazia e o e-mail "Bem-vinda, ..." aparece no `storage/logs/laravel.log`;
> - você explica, em uma frase, o que acontece se o worker estiver desligado.

> [!tip]- Dica
> Confira no `.env` se `QUEUE_CONNECTION=database` e `MAIL_MAILER=log`. Se a tabela `jobs` não existir, rode `php artisan make:queue-table` e `php artisan migrate`.

> [!success]- Solução
> O job é o da primeira seção. No `AuthController::register`, depois do `User::create`:
> ```php
> SendWelcomeEmail::dispatch($user);
> ```
> (com `use App\Jobs\SendWelcomeEmail;` no topo). Verificação:
> ```bash
> php artisan tinker --execute="echo DB::table('jobs')->count();"   # 1
> php artisan queue:work --once
> php artisan tinker --execute="echo DB::table('jobs')->count();"   # 0
> ```
> Com o worker desligado, o cadastro continua funcionando e o e-mail só sai quando alguém ligar o worker: nada se perde, só atrasa. O erro mais comum é esquecer o `implements ShouldQueue`: aí o job roda na hora, dentro da requisição, e a tabela `jobs` fica sempre vazia.

## Me teste

> [!question]- Por que mandar o e-mail de boas-vindas por fila e não direto no cadastro?
> Porque o envio pode demorar ou falhar, e o usuário não precisa dele pra seguir. Na fila, a resposta do cadastro sai na hora, e o envio pode tentar de novo se o serviço de e-mail estiver fora.

> [!question]- Você mudou o `handle()` de um job, mas ele continua fazendo a coisa antiga. Por quê?
> O worker carregou o código quando foi ligado e mantém a versão antiga na memória. É preciso reiniciar o worker (no deploy, `php artisan queue:restart`).

> [!question]+ Com `QUEUE_CONNECTION=sync`, o que acontece num `SendWelcomeEmail::dispatch($user)`?
> - a) O job vai pra tabela `jobs` e espera o worker
> - b) O job roda na hora, dentro da própria requisição
> - c) O job é descartado
> - d) Dá erro, porque `sync` exige Redis
>
> > [!check]- Resposta
> > **b)** O driver `sync` executa o job imediatamente, sem fila. É útil em testes, mas tira a vantagem da fila. A a) é o comportamento do driver `database`.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `php artisan make:job Nome` | cria o job |
| `php artisan queue:work [--once]` | roda o worker (ou um job só) |
| `php artisan queue:restart` | pede pros workers reiniciarem (deploy) |
| `php artisan queue:failed` / `queue:retry all` | lista / reenvia os que falharam |

- [Laravel Docs: Queues](https://laravel.com/docs/queues): drivers, tentativas, jobs em lote e como rodar workers em produção.

## Conexões

**Antes:** [[Autenticação com Laravel Sanctum]] · **Depois:** [[API de Tarefas em Laravel]] · **Relacionados:** [[Retry, Timeout e Fallback|Retry]], [[Retry, Timeout e Fallback|Backoff Exponencial]], [[Redis]] · **Projeto:** [[API de Tarefas em Laravel]]
