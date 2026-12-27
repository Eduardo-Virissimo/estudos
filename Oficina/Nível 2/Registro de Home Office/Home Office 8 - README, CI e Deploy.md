---
tipo: etapa
importancia: alta
tempo: 2h30
revisao: 15 min
pre-requisitos:
  - "[[Home Office 7 - Relatório e CSV]]"
  - "[[CI e CD com GitHub Actions]]"
relacionados:
  - "[[Nginx e Proxy Reverso]]"
  - "[[Gestão de Secrets]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 8 - README, CI e Deploy

> [!abstract] Por que isso importa
> Quem avalia o seu GitHub passa poucos minutos ali. Um README claro, um selo verde de testes e um endereço que abre dizem mais que mil linhas de código. Esta etapa transforma "um projeto que roda na minha máquina" em algo que você manda junto com o currículo.

**Ao final, você consegue:**
- rodar os testes sozinhos a cada push;
- criar a primeira conta num servidor vazio;
- listar o que muda entre a sua máquina e a produção.

## A primeira conta

Em produção o banco começa vazio. Só o RH cria contas, e não existe nenhum RH. O seeder não serve: ele cria gente inventada com a senha `password`, e o `fake()` nem é instalado no servidor.

A saída é um comando seu, que só quem tem acesso ao servidor consegue rodar:

```powershell
php artisan make:command CreateHr
```

**`app/Console/Commands/CreateHr.php`**

```php
<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\Department;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

#[Signature('app:create-hr {name} {email}')]
#[Description('Cria uma conta do RH e mostra o link para definir a senha')]
class CreateHr extends Command
{
    public function handle(): int
    {
        $validator = Validator::make($this->arguments(), [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users'],
        ]);

        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }

        $person = new User($validator->validated());
        $person->department_id = Department::firstOrCreate(['name' => 'Recursos Humanos'])->id;
        $person->role = Role::Hr;
        $person->password = Str::random(40);
        $person->save();

        $this->info('Conta criada. Abra este link para definir a senha:');
        $this->line(route('password.reset', ['token' => Password::createToken($person), 'email' => $person->email]));

        return self::SUCCESS;
    }
}
```

- `#[Signature('app:create-hr {name} {email}')]` é o nome do comando e o que ele recebe.
- Num comando não há Form Request, então o `Validator` é chamado na mão. As regras são as mesmas.
- `$validator->validated()` devolve só `name` e `email`. O `$this->arguments()` traz também o nome do comando, e o modo rigoroso recusaria esse campo a mais.
- `firstOrCreate` busca o setor e só cria se não existir. Rodar duas vezes não duplica.
- O link sai na tela em vez de ir por e-mail, porque no primeiro dia o e-mail pode nem estar configurado.
- `SUCCESS` e `FAILURE` viram o código de saída, que é como outro programa sabe se deu certo.

**`tests/Feature/CreateHrTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreateHrTest extends TestCase
{
    use RefreshDatabase;

    public function test_cria_a_primeira_conta_do_rh(): void
    {
        $this->artisan('app:create-hr', ['name' => 'Rita', 'email' => 'rita@example.com'])
            ->expectsOutputToContain('/senha/')
            ->assertSuccessful();

        $this->assertSame(Role::Hr, User::sole()->role);
    }

    public function test_recusa_email_que_ja_existe(): void
    {
        $ana = User::factory()->create();

        $this->artisan('app:create-hr', ['name' => 'Rita', 'email' => $ana->email])->assertFailed();
    }
}
```

Experimente:

```powershell
php artisan app:create-hr "Rita Nova" rita.nova@example.com
```

## Os testes a cada push

**CI** é um computador do GitHub que baixa o seu código e roda os testes a cada envio. Se algo quebrar, aparece um X vermelho antes de alguém usar. Crie o arquivo com este caminho exato:

**`.github/workflows/ci.yml`**

```yml
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  testes:
    runs-on: ubuntu-latest

    services:
      mysql:
        image: mysql:8.4
        env:
          MYSQL_DATABASE: home_office_test
          MYSQL_USER: home_office
          MYSQL_PASSWORD: segredo
          MYSQL_ROOT_PASSWORD: segredo
        ports: ['3306:3306']
        options: >-
          --health-cmd="mysqladmin ping -h 127.0.0.1 -uroot -psegredo"
          --health-interval=5s
          --health-timeout=5s
          --health-retries=20

    steps:
      - uses: actions/checkout@v4

      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.4'
          coverage: none

      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm

      - run: composer install --no-interaction --prefer-dist
      - run: cp .env.example .env
      - run: php artisan key:generate
      - run: npm ci
      - run: npm run build
      - run: ./vendor/bin/pint --test
      - run: php artisan test
```

- `on` diz quando roda: envio na `main` e todo pull request.
- `permissions: contents: read` deixa o robô só ler. É o mínimo de que ele precisa.
- `services: mysql` sobe um MySQL só pra esse trabalho, com o banco de testes. O `health-cmd` faz esperar até ele responder; sem isso, os testes começariam antes de o banco estar pronto.
- `composer install` instala as versões **exatas** do `composer.lock`. O `npm ci` faz o mesmo com o `package-lock.json`. Por isso os dois arquivos vão pro Git.
- `key:generate` cria a chave que cifra cookies e sessões. Cada ambiente tem a sua.
- `npm run build` gera o CSS. As páginas usam `@vite` e dariam erro nos testes sem ele.
- `pint --test` confere a formatação sem mudar nada. Na sua máquina, rode `./vendor/bin/pint` sem o `--test` pra arrumar tudo.

Envie e abra a aba **Actions** do repositório pra acompanhar.

> [!warning] Erro comum
> Passa na sua máquina e falha no CI. Quase sempre falta algo no Git: um arquivo que você esqueceu de adicionar, ou uma variável que está no seu `.env` e não no `.env.example`. Clone o repositório em outra pasta e siga o seu próprio README. O erro aparece ali também.

## O README

Ele responde, nesta ordem: o que é, como é, como rodo, por que foi feito assim. Um modelo pra você preencher com as **suas** palavras:

````markdown
# Home Office

Sistema interno para registrar e aprovar dias de home office.
Projeto pessoal, inspirado num problema que resolvi durante o estágio. Todos os dados são fictícios.

![Tela de avaliações](docs/avaliacoes.png)

**Teste aqui:** (seu endereço)

| Papel | E-mail | Senha |
|---|---|---|
| Colaborador | ana@example.com | password |
| Gestor | gestor@example.com | password |
| RH | rh@example.com | password |

## Tecnologias

PHP 8.4, Laravel 13, Blade, Tailwind, MySQL, PHPUnit e GitHub Actions.

## Rodar na sua máquina

Precisa de PHP 8.3+, Composer, Node e MySQL, com os bancos `home_office` e `home_office_test` criados.

```bash
composer install
cp .env.example .env        # preencha os dados do MySQL
php artisan key:generate
php artisan migrate --seed
npm install
composer run dev
```

Testes: `php artisan test`

## Decisões

- **Avaliação com um UPDATE condicional:** (explique o caso dos dois gestores)
- **Regra de dia repetido no banco:** (explique o clique duplo)
- **Link em vez de senha provisória:** (explique)
````

A seção *Decisões* é a que faz diferença. Escreva como contaria pra um colega.

## O que muda em produção

Qualquer hospedagem com PHP 8.3+, MySQL e acesso ao terminal serve, e a documentação do Laravel tem uma página sobre isso. Os passos de cada uma mudam, mas **esta lista não**. No `.env` do servidor:

| Variável | Valor | Por quê |
|---|---|---|
| `APP_ENV` | `production` | desliga os confortos de desenvolvimento |
| `APP_DEBUG` | `false` | com `true`, a tela de erro mostra código e configuração pra qualquer um |
| `APP_URL` | o endereço com `https://` | os links dos e-mails saem dele |
| `APP_KEY` | gerada lá, com `key:generate` | se vazar ou for repetida, dá pra forjar sessões |
| `SESSION_SECURE_COOKIE` | `true` | o cookie só viaja por HTTPS |
| `MAIL_*` | os dados do serviço de e-mail | com `log`, ninguém recebe o link |

Os comandos a cada publicação:

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize
php artisan queue:restart
```

- `--no-dev` deixa de fora o que só serve pra testar.
- `migrate --force` é preciso porque, em produção, ele pergunta antes de rodar.
- `optimize` guarda configuração, rotas e telas em cache. Depois dele, mudar o `.env` só vale rodando `optimize` de novo.
- `queue:restart` faz o worker ligar com o código novo.

E três coisas pra configurar uma vez:
- **O servidor aponta pra pasta `public/`**, nunca pra raiz. Senão, `seusite.com/.env` mostra as suas senhas.
- **O worker precisa ficar ligado**: `php artisan queue:work`, com um programa que o religue se cair. Sem ele, os e-mails ficam parados na fila.
- **Se houver um [[Nginx e Proxy Reverso|proxy]] na frente cuidando do HTTPS**, o Laravel precisa confiar nele, ou monta links com `http://`. É a configuração `trustProxies`, em `bootstrap/app.php`.

> [!warning] Demonstração pública é outro ambiente
> O login de teste do README vale pra todo mundo. Use um banco só da demonstração, com os dados do seeder e nada real, e mantenha `MAIL_MAILER=log` nela: senão, qualquer visitante logado como RH manda e-mail pra quem quiser em nome do seu site. Lá, o `composer install` vai sem o `--no-dev`, porque o seeder precisa do `fake()`.

## Confira

- `php artisan test` mostra 46 testes passando.
- A aba *Actions* do GitHub está verde.
- Num clone novo, em outra pasta, seguindo só o README, o sistema sobe.
- `git log --oneline` conta a história do projeto, uma etapa por vez.
- Crie a versão: `git tag v1.0.0` e `git push --tags`.

Terminou? Escolha um dos extras em [[Registro de Home Office]] e faça **sem** passo a passo. É nele que você descobre o que já sabe.

## Me teste

> [!question]- Por que não usar o seeder pra criar o primeiro RH em produção?
> Ele cria pessoas inventadas com uma senha que está escrita no repositório público. Além disso, depende do `fake()`, que não é instalado com `--no-dev`.

> [!question]- O que acontece se `APP_DEBUG` ficar ligado em produção?
> Qualquer erro mostra trechos do código, caminhos e configuração pra quem estiver na página.

> [!question]- Por que o `composer.lock` vai pro Git?
> Ele registra a versão exata de cada biblioteca. Sem ele, o servidor poderia instalar versões diferentes das que você testou.

> [!question]+ O site está no ar, mas ninguém recebe o e-mail de primeiro acesso. A avaliação dos dias funciona. O que olhar primeiro?
> - a) o `APP_KEY`
> - b) as migrations
> - c) se o worker da fila está rodando
> - d) o `npm run build`
>
> > [!check]- Resposta
> > **c)** O envio vai pra fila, então o resto funciona normalmente sem ele. Se o worker estiver ligado, o próximo suspeito é o `MAIL_*`.

## Conexões

**Antes:** [[Home Office 7 - Relatório e CSV]], [[CI e CD com GitHub Actions]] · **Relacionados:** [[Nginx e Proxy Reverso]], [[Gestão de Secrets]] · **Projeto:** [[Registro de Home Office]]
