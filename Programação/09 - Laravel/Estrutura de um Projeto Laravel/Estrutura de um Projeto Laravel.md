---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Composer]]"
  - "[[HTTP]]"
proximo: "[[Migrations, Seeders e Factories no Laravel]]"
relacionados:
  - "[[Variáveis de Ambiente]]"
  - "[[Organização de Pastas de um Projeto]]"
  - "[[MVC e Arquitetura em Camadas]]"
projeto:
  - "[[API de Tarefas em Laravel]]"
tags:
  - programacao/laravel
nivel: escrito
revisado:
---

# Estrutura de um Projeto Laravel

> [!abstract] Por que isso importa
> Numa API em Express, você decide onde fica cada coisa. No Laravel, já está decidido: toda empresa que usa Laravel tem as mesmas pastas, os mesmos comandos e o mesmo `.env`. Isso é ótimo pra quem chega no time, desde que você saiba o mapa. Esta nota é esse mapa, mais o caminho que uma requisição faz até virar resposta.

**Ao final, você consegue:**
- criar um projeto Laravel, subir o servidor e achar em qual pasta mora cada tipo de arquivo;
- configurar o projeto pelo `.env` e ler a configuração no código com `config()`, do jeito certo;
- usar o `artisan` pra listar rotas, gerar arquivos e testar código no `tinker`, e achar o erro no `laravel.log`.

## Criar e rodar

Com PHP e [[Composer]] instalados (o Laravel Herd traz os dois e o instalador `laravel`), há dois jeitos de criar o projeto:

```bash
laravel new tarefas-api
# pergunta: starter kit (escolha "None" pra uma API), framework de testes
# (escolha Pest) e banco (SQLite pra começar)

# ou, sem o instalador:
composer create-project laravel/laravel tarefas-api

cd tarefas-api
php artisan serve        # http://127.0.0.1:8000 mostra a página inicial
```

Nas versões recentes (Laravel 11 em diante), o banco padrão é **SQLite**, um arquivo em `database/database.sqlite`: não precisa instalar nem configurar servidor de banco pra começar. Trocar pra [[PostgreSQL]] depois é mudar o `.env`.

## O mapa das pastas

Você vai passar 90% do tempo em cinco lugares: `app/`, `routes/`, `database/`, `tests/` e o `.env`.

| Pasta / arquivo | O que tem |
|---|---|
| `app/Http/Controllers/` | os controllers: recebem a requisição e devolvem a resposta |
| `app/Models/` | os models do Eloquent, um por tabela (`User`, `Task`) |
| `app/Providers/` | configuração da aplicação na inicialização (ex.: `AppServiceProvider`) |
| `bootstrap/app.php` | liga rotas, middlewares e tratamento de exceções |
| `config/` | arquivos de configuração, que leem o `.env` |
| `database/` | `migrations/`, `factories/` e `seeders/` |
| `public/index.php` | a porta de entrada: toda requisição começa aqui |
| `resources/views/` | os templates [[Blade]] (se o projeto tiver páginas) |
| `routes/` | `web.php` (páginas), `api.php` (API, quando instalada), `console.php` |
| `storage/logs/laravel.log` | o log de erros |
| `tests/` | `Feature/` (testes por HTTP) e `Unit/` |
| `.env` | configuração deste ambiente: banco, chaves, debug |

O `app/` segue o PSR-4 que você viu no [[Composer]]: `App\Models\Task` está em `app/Models/Task.php`. A divisão entre controller, model e view é o padrão [[MVC e Arquitetura em Camadas|MVC]].

## `.env` e `config()`: configuração do jeito certo

O `.env` guarda o que muda entre ambientes, como as [[Variáveis de Ambiente]] no Node. Os arquivos de `config/` leem o `.env` e dão valores padrão. No resto do código, você lê **sempre** pelo `config()`:

```ini
# .env (fora do Git; o .env.example, sem segredos, vai pro Git)
APP_NAME="Tarefas API"      # com espaço, precisa de aspas
APP_ENV=local
APP_KEY=base64:...          # gerada na criação; criptografa sessões e cookies
APP_DEBUG=true              # página de erro detalhada; NUNCA true em produção
DB_CONNECTION=sqlite
```

```php
// config/app.php (já vem assim)
'name' => env('APP_NAME', 'Laravel'),

// no seu código: controller, service, onde for
$nome = config('app.name');     // "Tarefas API"
```

Por que não chamar `env('APP_NAME')` direto no controller? Em produção, o deploy roda `php artisan config:cache`, que junta tudo num arquivo só e **para de ler o `.env`**. A partir daí, `env()` fora de `config/` devolve `null`. O `config()` funciona nos dois casos.

> [!warning] Erro comum
> Clonar um projeto Laravel, rodar `composer install` e ver `No application encryption key has been specified`. O `.env` não vem no clone. Copie o `.env.example` pra `.env` e rode `php artisan key:generate`. Esses passos devem estar no README de qualquer projeto Laravel.

## O caminho de uma requisição e o `artisan`

Uma requisição para `GET /ping` percorre sempre o mesmo caminho:

```text
public/index.php            porta de entrada
  -> bootstrap/app.php      monta a aplicação
  -> middlewares            sessão, autenticação, CORS... (podem barrar aqui)
  -> routes/*.php           qual rota bate com o método e a URL?
  -> controller (ou closure) a sua lógica
  -> resposta               array vira JSON, view vira HTML
```

A rota mais simples possível, em `routes/web.php`:

```php
use Illuminate\Support\Facades\Route;

Route::get('/ping', function () {
    return ['ok' => true, 'app' => config('app.name')];   // array -> JSON automático
});
```

O `artisan` é o canivete do Laravel. Os comandos que você vai usar toda semana:

```bash
php artisan route:list            # todas as rotas, com método, URL e controller
php artisan make:controller ...   # gera arquivos (make:model, make:migration, make:test...)
php artisan migrate               # aplica as migrations no banco
php artisan tinker                # console interativo com o projeto carregado
php artisan about                 # versão, ambiente, banco, cache: o raio-x do projeto
```

O `tinker` vale ouro: dentro dele, `App\Models\User::count()` consulta o banco de verdade, sem precisar criar rota pra testar.

> [!info]- Aprofundamento: e o Kernel.php dos tutoriais?
> Tutoriais de Laravel 10 ou mais antigo mostram `app/Http/Kernel.php`, `app/Console/Kernel.php` e vários providers. A partir do Laravel 11, a estrutura ficou mais enxuta: middlewares, rotas e exceções são configurados em `bootstrap/app.php`, e o `routes/api.php` só aparece quando você roda `php artisan install:api`. Se o tutorial mandar editar o `Kernel.php`, procure o equivalente no `bootstrap/app.php`.

## Resumo

- `app/` (controllers e models), `routes/`, `database/`, `tests/` e `.env` são 90% do trabalho.
- Configuração mora no `.env`; no código, leia com `config()`, nunca com `env()` (que para de funcionar com `config:cache`).
- `.env` fora do Git; ao clonar, copie o `.env.example` e rode `php artisan key:generate`.
- Requisição: `public/index.php` → middlewares → rota → controller → resposta. Array devolvido vira JSON.
- `artisan`: `route:list`, `make:*`, `migrate`, `tinker`. Erro? Olhe `storage/logs/laravel.log`.

## Pratique

**Onde fazer:** no repositório próprio `tarefas-api` (projeto [[API de Tarefas em Laravel]]).

**Desafio (30 min).** Crie o projeto `tarefas-api` (o mesmo que vira a [[API de Tarefas em Laravel]]). Mude o nome da aplicação pra "Tarefas API" pelo `.env` e crie duas rotas em `routes/web.php`: `GET /ping`, que devolve o nome lido com `config()`, e `GET /quebra`, que lança uma exceção com a mensagem "teste de log". Ache essa mensagem no log.

> [!todo] Pronto quando
> - `curl localhost:8000/ping` devolve `{"ok":true,"app":"Tarefas API"}`;
> - `php artisan route:list` mostra as duas rotas;
> - abrir `/quebra` mostra a página de erro (com `APP_DEBUG=true`), e a mensagem "teste de log" aparece em `storage/logs/laravel.log`;
> - `.env` está no `.gitignore` (já vem assim; confira).

> [!tip]- Dica
> A rota de erro é uma linha: `Route::get('/quebra', fn () => throw new RuntimeException('teste de log'));`. Pra ver o fim do log no PowerShell: `Get-Content storage/logs/laravel.log -Tail 20`.

> [!success]- Solução
> `.env`: `APP_NAME="Tarefas API"`. `routes/web.php`:
> ```php
> <?php
>
> use Illuminate\Support\Facades\Route;
>
> Route::get('/ping', fn () => ['ok' => true, 'app' => config('app.name')]);
>
> Route::get('/quebra', fn () => throw new RuntimeException('teste de log'));
> ```
> Se o `/ping` continuar mostrando "Laravel", o servidor pode ter lido o `.env` antigo: pare e rode `php artisan serve` de novo. E se alguém rodou `config:cache`, limpe com `php artisan config:clear`. O erro mais comum é esquecer as aspas no `APP_NAME` com espaço, o que quebra a leitura do `.env`.

## Me teste

> [!question]- Por que usar `config('app.name')` em vez de `env('APP_NAME')` num controller?
> Porque em produção o `php artisan config:cache` faz o Laravel parar de ler o `.env`; a partir daí, `env()` fora dos arquivos de `config/` devolve `null`. O `config()` lê da configuração em cache e funciona sempre.

> [!question]- Você clonou um projeto Laravel e aparece "No application encryption key has been specified". O que fazer?
> Copiar o `.env.example` pra `.env` (o `.env` não vai pro Git) e rodar `php artisan key:generate`, que gera a `APP_KEY`.

> [!question]- Em que pasta ficam os models, os controllers e as migrations?
> Models em `app/Models/`, controllers em `app/Http/Controllers/` e migrations em `database/migrations/`.

> [!question]+ Uma rota devolve `['ok' => true]`. O que o cliente recebe?
> - a) Um erro, porque rota precisa devolver uma view ou `response()`
> - b) O texto `Array`
> - c) Uma página HTML com `ok`
> - d) JSON `{"ok":true}` com `Content-Type: application/json`
>
> > [!check]- Resposta
> > **d)** O Laravel converte array (e model, e coleção) em resposta JSON automaticamente. A b) é o que o `echo` de um array faz no PHP puro, mas aqui quem monta a resposta é o framework.

## Consulta rápida

- [Laravel Docs: Directory Structure](https://laravel.com/docs/structure): o que vai em cada pasta, na versão que você estiver usando (escolha a versão no topo da página).
- [Laravel Docs: Configuration](https://laravel.com/docs/configuration): `.env`, `config()` e o cache de configuração.

## Conexões

**Antes:** [[Composer]], [[HTTP]] · **Depois:** [[Migrations, Seeders e Factories no Laravel]] · **Relacionados:** [[Variáveis de Ambiente]], [[Organização de Pastas de um Projeto]], [[MVC e Arquitetura em Camadas|MVC]] · **Projeto:** [[API de Tarefas em Laravel]]
