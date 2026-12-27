---
tipo: etapa
importancia: alta
tempo: 2h
revisao: 15 min
pre-requisitos:
  - "[[PHP para Quem Sabe TypeScript]]"
  - "[[Composer]]"
proximo: "[[Home Office 2 - Banco de Dados]]"
relacionados:
  - "[[Estrutura de um Projeto Laravel]]"
  - "[[Variáveis de Ambiente]]"
projeto:
  - "[[Registro de Home Office]]"
tags:
  - oficina/home-office
nivel: escrito
revisado:
---

# Home Office 1 - Ambiente e Projeto

> [!abstract] Por que isso importa
> Num framework interno, alguém já deixou tudo instalado e configurado. Aqui você monta desde o começo e entende cada peça: quem executa o PHP, quem baixa as bibliotecas, de onde vem a senha do banco. É também o que te pedem no primeiro dia de emprego: "clona e sobe na sua máquina".

**Ao final, você consegue:**
- instalar o PHP e criar um projeto Laravel do zero;
- ligar o projeto no MySQL pelo `.env`;
- explicar o caminho entre digitar um endereço e a página aparecer.

## Instalar o PHP e o Composer

São duas ferramentas:
- **PHP**: o programa que lê e executa os arquivos `.php`.
- **[[Composer]]**: baixa bibliotecas de PHP. É o `npm` do PHP: o `composer.json` lista o que o projeto usa e a pasta `vendor/` guarda o que foi baixado.

Abra o **PowerShell como administrador** (menu Iniciar, digite "PowerShell", botão direito, *Executar como administrador*) e rode o instalador da documentação do Laravel:

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://php.new/install/windows/8.4'))
```

O que essa linha faz, em partes:

| Parte | O que faz |
|---|---|
| `Set-ExecutionPolicy Bypass -Scope Process -Force` | deixa rodar scripts **só nesta janela**; ao fechar, volta ao normal |
| `SecurityProtocol ... -bor 3072` | liga o TLS 1.2, a versão de HTTPS que o site exige |
| `DownloadString('https://php.new/...')` | baixa o texto do instalador |
| `iex (...)` | executa o texto baixado |

> [!info]- Aprofundamento: rodar script baixado da internet
> `iex` executa qualquer coisa que vier daquele endereço, então só faça isso com fonte oficial. Se preferir um programa com janela, baixe o **Laravel Herd** em herd.laravel.com: ele instala o PHP e o Composer e dá no mesmo pra este projeto.

**Feche o terminal e abra outro**, agora sem ser administrador. O caminho do PHP só vale em terminais novos. Confira:

```powershell
php -v
composer --version
php -m
```

O `php -v` precisa mostrar 8.3 ou mais. O `php -m` lista as extensões ligadas; procure `pdo_mysql`, que é quem conversa com o MySQL.

> [!warning] Erro comum
> `php : O termo 'php' não é reconhecido`. Quase sempre é o terminal antigo, que não conhece o caminho novo. Feche **todos**, inclusive o do VS Code, e abra de novo.

Você também precisa do Node, que já tem, pro CSS.

## Criar o projeto

Vá até a pasta onde guarda seus projetos e rode:

```powershell
composer create-project laravel/laravel home-office
cd home-office
npm install
```

- `composer create-project` baixa o esqueleto do Laravel pra pasta `home-office`, instala as bibliotecas, cria o `.env` e gera a chave da aplicação.
- `npm install` baixa as ferramentas do front-end: o **Vite**, que junta e serve CSS e JavaScript, e o **Tailwind**.

Abra no VS Code com `code .`. Estas são as pastas que você vai usar; ignore o resto por enquanto:

| Onde | O que fica |
|---|---|
| `app/` | o seu PHP: controllers, models, regras |
| `routes/web.php` | a lista de endereços do site |
| `resources/views/` | as telas |
| `database/` | a estrutura das tabelas e os dados de exemplo |
| `config/` | as configurações |
| `lang/` | as mensagens em português (você cria na etapa 3) |
| `tests/` | os testes |
| `.env` | o que muda de uma máquina pra outra, como a senha do banco |
| `vendor/` e `node_modules/` | bibliotecas baixadas. Nunca edite nem envie pro GitHub |

> [!info]- Aprofundamento: por que o código fica em inglês
> As classes e tabelas deste projeto têm nome em inglês (`Department`, `remote_days`) e as telas ficam em português. O motivo é prático: o Laravel adivinha o nome da tabela pelo plural **em inglês** da classe. `Department` vira `departments`, certo. `Setor` viraria `setors`. Dá pra configurar, mas seria uma linha a mais em cada classe.

## Criar os bancos

Você vai usar dois bancos: um pra trabalhar e outro só pros testes, que é apagado toda hora. Entre no MySQL com o seu usuário administrador:

```powershell
mysql -u root -p
```

O `-u root` diz o usuário e o `-p` faz ele perguntar a senha, que é a que você escolheu ao instalar o MySQL. Dentro dele, rode:

```sql
CREATE DATABASE home_office;
CREATE DATABASE home_office_test;

CREATE USER 'home_office'@'localhost' IDENTIFIED BY 'segredo';

GRANT ALL PRIVILEGES ON home_office.* TO 'home_office'@'localhost';
GRANT ALL PRIVILEGES ON home_office_test.* TO 'home_office'@'localhost';

EXIT;
```

- `CREATE DATABASE` cria um banco vazio.
- `CREATE USER` cria um usuário só deste projeto. O `'localhost'` quer dizer que ele só conecta a partir deste computador.
- `GRANT` dá permissão. O `home_office.*` significa "todas as tabelas do banco home_office", e nenhuma dos outros.

Por que não usar o `root` no projeto? Porque ele manda em **todos** os bancos. Se um dia o sistema tiver uma falha, quem entrar só alcança o que o usuário dele alcança.

> [!warning] Erro comum
> `Can't connect to MySQL server on 'localhost'`: o MySQL está desligado. Abra o aplicativo *Serviços* do Windows, procure `MySQL84` (o número muda com a versão) e clique em *Iniciar*.

## Configurar pelo .env

O `.env` guarda o que é **desta máquina**. Ele fica fora do Git, porque tem senha. Abra e troque só estas linhas; as do banco começam com `#`, que é comentário, então apague o `#` também:

```ini
APP_NAME="Home Office"

APP_LOCALE=pt_BR
APP_FAKER_LOCALE=pt_BR

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=home_office
DB_USERNAME=home_office
DB_PASSWORD=segredo
```

- `APP_NAME` aparece no título das páginas e nos e-mails. Precisa de aspas por causa do espaço.
- `APP_LOCALE` é o idioma das datas e mensagens. `APP_FAKER_LOCALE` é o idioma dos dados inventados, pra ter "Ana Souza" em vez de "John Smith".
- `DB_*` é a conexão. `127.0.0.1` é o seu computador, e `3306` é a porta padrão do MySQL.

**Faça as mesmas trocas no `.env.example`.** Esse vai pro Git e serve de modelo pra quem clonar. A senha `segredo` pode ir nele porque só existe na sua máquina; senha de verdade, nunca.

Agora o fuso horário. Em `config/app.php`, ache a linha do `timezone` e troque:

```php
'timezone' => 'America/Sao_Paulo',
```

O padrão é `UTC`, três horas à frente. Num sistema que registra **dias**, isso é um bug de verdade: às 21h30 de segunda, o Laravel acharia que já é terça.

Ligue tudo criando as tabelas que já vêm prontas:

```powershell
php artisan migrate
```

O **`artisan`** é o programa de linha de comando do Laravel, um arquivo PHP na raiz do projeto. Você vai usá-lo o tempo todo. O `migrate` cria tabelas no banco, assunto da próxima etapa. Se aparecerem três linhas com `DONE`, a conexão funciona.

> [!warning] Erro comum
> `Access denied for user 'home_office'@'localhost'`: usuário ou senha do `.env` diferentes do que você criou no MySQL. `Unknown database 'home_office'`: faltou o `CREATE DATABASE`.

## A primeira página

O Laravel separa **qual endereço existe** (a rota) de **o que aparece** (a view). Troque o conteúdo destes dois arquivos.

**`routes/web.php`**

```php
<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'inicio')->name('home');
```

- `<?php` abre o código. Arquivos só de PHP não fecham com `?>`.
- `use Illuminate\Support\Facades\Route;` traz a classe `Route`, como um `import`. `Illuminate` é o nome interno das peças do Laravel.
- `Route::view('/', 'inicio')` diz: quando alguém abrir `/`, mostre a view `inicio`. Os `::` chamam um método direto na classe, sem `new`.
- `->name('home')` dá um apelido à rota. No resto do sistema você escreve `route('home')` e, se o endereço mudar, muda num lugar só.

Crie a view:

**`resources/views/inicio.blade.php`**

```blade
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ config('app.name') }}</title>
    @vite('resources/css/app.css')
</head>
<body class="grid min-h-screen place-items-center bg-slate-50 text-slate-900">
    <main class="text-center">
        <h1 class="text-3xl font-semibold">{{ config('app.name') }}</h1>
        <p class="mt-2 text-slate-600">Hoje é {{ now()->translatedFormat('l, d \d\e F \d\e Y') }}.</p>
    </main>
</body>
</html>
```

O `.blade.php` no nome faz o arquivo passar pelo [[Blade]], que troca as marcações dele por PHP:
- `{{ ... }}` imprime um valor. Ele já troca `<` por `&lt;`, então texto digitado por alguém não vira HTML na página. É a proteção contra [[XSS e Sanitização|XSS]], sem você lembrar dela.
- `config('app.name')` lê a configuração `name` do arquivo `config/app.php`, que por sua vez lê `APP_NAME` do `.env`.
- `@vite('resources/css/app.css')` põe na página o CSS gerado pelo Vite.
- `now()` é a data e hora atuais. O `translatedFormat` formata no idioma do `APP_LOCALE`: `l` é o dia da semana, `d` o dia, `F` o mês por extenso e `Y` o ano. As letras com `\` na frente saem como estão: `\d\e` é a palavra "de".

As classes como `text-3xl` e `mt-2` são do Tailwind: cada uma aplica um pedaço de CSS. `text-3xl` é um tamanho de letra e `mt-2` é uma margem em cima.

Suba tudo com um comando:

```powershell
composer run dev
```

Ele liga juntos o servidor do PHP, o Vite, que atualiza o CSS quando você salva, e a fila, que vai mandar e-mails mais pra frente. Abra `http://localhost:8000`: aparecem o nome do sistema e a data de hoje, em português. Pra desligar, `Ctrl + C`.

> [!warning] Erro comum
> Página sem estilo, ou o erro `Vite manifest not found`: o Vite não está rodando. O `php artisan serve` sozinho **não** cuida do CSS. Use o `composer run dev`.

**O caminho que acabou de acontecer:**

```text
navegador pede /
  -> public/index.php       a única porta de entrada
  -> routes/web.php         "/" combina com Route::view
  -> inicio.blade.php       vira HTML
  -> navegador mostra
```

Compare com o PHP sem framework, em que cada arquivo é um endereço (`/cadastro.php`). Aqui só a pasta `public/` fica exposta, e ninguém abre `/config/app.php` pelo navegador.

## O primeiro teste

Um teste automático é um código que usa o seu sistema e confere o resultado. Primeiro, faça os testes usarem o banco separado. No `phpunit.xml`, troque estas duas linhas:

```xml
<env name="DB_CONNECTION" value="mysql"/>
<env name="DB_DATABASE" value="home_office_test"/>
```

O que está no `phpunit.xml` ganha do `.env` durante os testes. O padrão ali é o SQLite em memória, mais rápido, mas ele trata datas de um jeito diferente do MySQL. Testando no mesmo banco que você usa, o teste passa pelo motivo certo.

Ainda no `phpunit.xml`, apague o bloco do `Unit`, porque este projeto só vai ter testes que usam o sistema inteiro:

```xml
<testsuite name="Unit">
    <directory>tests/Unit</directory>
</testsuite>
```

Apague os exemplos que vieram prontos e a página antiga:

```powershell
Remove-Item tests/Feature/ExampleTest.php, resources/views/welcome.blade.php
Remove-Item tests/Unit -Recurse
```

E crie o seu:

**`tests/Feature/HomeTest.php`**

```php
<?php

namespace Tests\Feature;

use Tests\TestCase;

class HomeTest extends TestCase
{
    public function test_a_pagina_inicial_abre(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('Home Office');
    }
}
```

- A classe **estende** `TestCase`: ganha de graça os métodos `get`, `assertOk` e companhia.
- Todo método que começa com `test_` é um teste. O nome conta o que se espera, porque é ele que aparece quando falha.
- `$this->get('/')` faz a requisição por dentro, sem navegador nem servidor ligado.
- `assertOk()` exige o código 200, e `assertSee()` exige aquele texto na página. Se um deles não bater, o teste falha.

## Guardar no Git

```powershell
git init
git add .
git status
git commit -m "Cria o projeto com MySQL e a primeira pagina"
```

Olhe o `git status` antes do commit: `.env`, `vendor/` e `node_modules/` **não** podem aparecer na lista. O `.gitignore` que vem com o Laravel já cuida disso. Crie um repositório vazio no GitHub e envie com os dois comandos que ele mostra.

## Confira

- `php artisan test` mostra 1 teste passando.
- Troque `Home Office` por outra palavra no `assertSee` e rode de novo: o teste falha e mostra o que encontrou. Desfaça.
- Troque `'inicio'` por `'inicial'` em `routes/web.php` e abra a página: `View [inicial] not found`. Leia essa tela de erro com calma, porque ela sempre diz o arquivo e a linha. Desfaça.

## Me teste

> [!question]- Por que o `.env` fica fora do Git e o `.env.example` não?
> O `.env` tem senhas e valores desta máquina. O `.env.example` é o modelo, sem segredo de verdade, pra quem clonar saber o que preencher.

> [!question]- O que daria errado com o fuso em UTC?
> A partir das 21h no horário de Brasília, `today()` já seria o dia seguinte. Quem registrasse às 21h30 veria o dia errado, e as regras de prazo contariam um dia a mais.

> [!question]- Qual é a diferença entre a rota e a view?
> A rota liga um endereço a uma ação. A view é o arquivo que vira HTML. Uma rota pode nem ter view, como a que só salva e redireciona.

> [!question]+ A página abriu sem nenhum estilo. O que verificar primeiro?
> - a) a conexão com o MySQL
> - b) se o `.env` está no Git
> - c) se o `composer run dev` está rodando
> - d) a versão do PHP
>
> > [!check]- Resposta
> > **c)** O CSS vem do Vite, que esse comando liga. Erro de banco apareceria como uma tela de erro, não como uma página sem estilo.

## Conexões

**Antes:** [[PHP para Quem Sabe TypeScript]], [[Composer]] · **Depois:** [[Home Office 2 - Banco de Dados]] · **Relacionados:** [[Estrutura de um Projeto Laravel]], [[Variáveis de Ambiente]] · **Projeto:** [[Registro de Home Office]]
