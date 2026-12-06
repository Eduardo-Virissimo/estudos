---
tipo: nota
importancia: media
tempo: 45 min
revisao: 10 min
pre-requisitos:
  - "[[Orientação a Objetos no PHP]]"
  - "[[Gerenciador de Pacotes]]"
proximo: "[[Estrutura de um Projeto Laravel]]"
relacionados:
  - "[[Tags e Versionamento Semântico]]"
  - "[[Auditoria de Dependências]]"
projeto:
  - "[[Gerenciador de Tarefas no Terminal]]"
tags:
  - programacao/php
nivel: escrito
revisado:
---

# Composer

> [!abstract] Por que isso importa
> No primeiro dia num time PHP, o README manda rodar `composer install`. Se você rodar `composer update` no lugar, sobe a versão de dezenas de pacotes e abre um PR que ninguém pediu. O Composer é o npm do PHP e também quem carrega as suas classes sozinho: entender os dois papéis evita o "Class not found" que só aparece no servidor.

**Ao final, você consegue:**
- instalar, atualizar e remover pacotes sabendo o que vai pro Git (`composer.lock` sim, `vendor/` não);
- escolher entre `composer install` e `composer update` em cada situação;
- configurar o autoload PSR-4 pra que suas classes carreguem sem nenhum `require` manual.

## O npm do PHP

Se você conhece o [[Gerenciador de Pacotes]] do Node, já conhece 90% do Composer. Os pacotes vêm do Packagist (o "npmjs.com" do PHP) e são instalados na pasta `vendor/`.

| npm | Composer |
|---|---|
| `package.json` | `composer.json` |
| `package-lock.json` | `composer.lock` |
| `node_modules/` | `vendor/` |
| `dependencies` / `devDependencies` | `require` / `require-dev` |
| `npm install pacote` | `composer require vendor/pacote` |
| `npm install -D pacote` | `composer require --dev vendor/pacote` |
| `npm ci` | `composer install` |

```bash
composer require nesbot/carbon             # biblioteca de datas (o Laravel usa)
composer require --dev pestphp/pest        # só pra desenvolvimento: testes
composer remove nesbot/carbon              # remove e atualiza o lock
```

Todo pacote tem nome `fornecedor/pacote`. A versão no `composer.json` segue o [[Tags e Versionamento Semântico|SemVer]], com os mesmos operadores do npm: `^3.0` aceita qualquer `3.x`, mas não `4.0`.

## `install` ou `update`: a diferença que importa

O `composer.lock` guarda a versão **exata** de cada pacote instalado. Os dois comandos usam ele de formas opostas:

```bash
composer install   # instala EXATAMENTE o que está no composer.lock
                   # use: ao clonar, no CI, no deploy, depois de um git pull

composer update    # procura versões novas dentro das regras do composer.json
                   # e REESCREVE o composer.lock
                   # use: quando você decidiu atualizar (e vai testar e commitar o lock)
```

Por isso o `composer.lock` vai pro Git e o `vendor/` não (fica no `.gitignore`). Com o lock commitado, você, o colega e o servidor rodam as mesmas versões, byte a byte.

> [!warning] Erro comum
> Rodar `composer update` pra "consertar" um `composer install` que falhou. Normalmente o install falha porque falta uma extensão do PHP ou a versão do PHP é antiga, e a mensagem diz qual (`requires ext-...` ou `requires php ^8.2`). Leia a mensagem: o `update` muda versões de pacotes sem resolver o problema real.

## Autoload: nunca mais `require`

Sem o Composer, cada arquivo PHP precisaria de `require 'Task.php'` pra usar outra classe. O **autoload** resolve isso: quando o código usa uma classe que ainda não foi carregada, o Composer calcula o arquivo pelo namespace e carrega. A regra mais usada é a **PSR-4**: um prefixo de namespace aponta pra uma pasta, e o resto do nome vira o caminho.

```json
{
    "require": {
        "php": "^8.3"
    },
    "autoload": {
        "psr-4": {
            "App\\": "src/"
        }
    }
}
```

Com isso, `App\Models\Task` está em `src/Models/Task.php`, e `App\Enums\Priority` em `src/Enums/Priority.php`. No seu script, uma linha basta:

```php
<?php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';   // a ÚNICA linha de require do projeto

use App\Models\Task;

$task = new Task('Estudar Composer');          // o Composer acha src/Models/Task.php sozinho
```

Mudou a seção `autoload` do `composer.json`? Rode `composer dump-autoload` pra regenerar o mapa. Criar classes novas dentro da regra que já existe não precisa de nada. No Laravel, tudo isso já vem configurado: `App\` aponta pra pasta `app/`.

> [!warning] Erro comum
> Arquivo `src/models/Task.php` (minúsculo) com namespace `App\Models`. No Windows funciona, porque o sistema de arquivos não diferencia maiúsculas. No servidor Linux, o mesmo código quebra com `Class "App\Models\Task" not found`. O nome da pasta e do arquivo tem que bater **exatamente** com o namespace e a classe.

> [!info]- Aprofundamento: scripts, segurança e o instalador do Laravel
> `composer audit` lista pacotes instalados com vulnerabilidades conhecidas (o `npm audit` do PHP; veja [[Auditoria de Dependências]]). `composer outdated` mostra o que tem versão nova. A seção `scripts` do `composer.json` funciona como os `scripts` do `package.json`: `composer test` roda o que você definir. E `composer global require laravel/installer` instala o comando `laravel` pra criar projetos (o Herd já traz).

## Resumo

- Composer é o npm do PHP: `composer.json`, `composer.lock`, `vendor/`.
- `composer install` instala o que está no lock (clonar, CI, deploy); `composer update` muda versões e reescreve o lock (só quando você decidir atualizar).
- `composer.lock` vai pro Git; `vendor/` não.
- PSR-4 liga namespace a pasta: `App\` → `src/`, e um `require 'vendor/autoload.php'` carrega tudo.
- Pasta e arquivo com maiúsculas **iguais** ao namespace, ou quebra no Linux.

## Pratique

**Onde fazer:** num laboratório descartável, em `~/lab/php-base`, fora do repositório de estudos (o desafio instala pacotes com o Composer).

**Desafio (30 min).** Transforme o `~/lab/php-base` num projeto Composer. Mova o enum `Prioridade` e a classe `Tarefa` da nota [[Recursos do PHP 8]] pra `src/Prioridade.php` e `src/Tarefa.php`, no namespace `Lab`. Crie `bin/tarefa.php`, que usa as duas classes sem nenhum `require` além do autoload. Instale o `nesbot/carbon` e imprima a data de hoje no fim.

> [!todo] Pronto quando
> - `php bin/tarefa.php "Estudar Composer" alta` imprime `[ ] Estudar Composer (alta)` e, na linha seguinte, `Criada em ` com a data de hoje no formato `dd/mm/aaaa`;
> - o único `require` do projeto é o do `vendor/autoload.php`;
> - existe um `.gitignore` com `vendor/`, e o `composer.lock` não está nele.

> [!tip]- Dica
> Comece com `composer init` (pode aceitar os padrões) e depois ajuste a seção `autoload` à mão. Cada arquivo em `src/` começa com `namespace Lab;`. Carbon: `use Carbon\Carbon;` e `Carbon::now()->format('d/m/Y')`.

> [!success]- Solução
> `composer.json` (a parte que importa):
> ```json
> {
>     "require": {
>         "php": "^8.3",
>         "nesbot/carbon": "^3.0"
>     },
>     "autoload": {
>         "psr-4": { "Lab\\": "src/" }
>     }
> }
> ```
> `src/Tarefa.php` começa com `<?php`, `declare(strict_types=1);` e `namespace Lab;`, e o resto é a classe. O mesmo pra `src/Prioridade.php`. `bin/tarefa.php`:
> ```php
> <?php
> declare(strict_types=1);
>
> require __DIR__ . '/../vendor/autoload.php';
>
> use Carbon\Carbon;
> use Lab\Prioridade;
> use Lab\Tarefa;
>
> $prioridade = Prioridade::tryFrom($argv[2] ?? 'media') ?? Prioridade::Media;
> $tarefa = new Tarefa(titulo: $argv[1] ?? 'Sem título', prioridade: $prioridade);
>
> echo $tarefa->formatar() . PHP_EOL;
> echo 'Criada em ' . Carbon::now()->format('d/m/Y') . PHP_EOL;
> ```
> O `__DIR__` faz o caminho funcionar de qualquer pasta. O erro mais comum é mudar o `autoload` e esquecer o `composer dump-autoload`, o que dá `Class "Lab\Tarefa" not found`.

## Me teste

> [!question]- Você clonou um projeto PHP. Qual comando roda primeiro: `composer install` ou `composer update`? Por quê?
> `composer install`: ele instala as versões exatas do `composer.lock`, as mesmas que o time usa. O `update` buscaria versões novas e reescreveria o lock.

> [!question]- O que vai pro Git: `composer.lock`, `vendor/` ou os dois?
> Só o `composer.lock` (junto com o `composer.json`). O `vendor/` é gerado pelo `composer install` e fica no `.gitignore`.

> [!question]- Com `"App\\": "src/"` no PSR-4, onde fica a classe `App\Http\Controllers\TaskController`?
> Em `src/Http/Controllers/TaskController.php`: o prefixo `App\` vira `src/` e o resto do namespace vira o caminho, com as mesmas maiúsculas.

> [!question]+ O projeto roda no seu Windows, mas no servidor Linux dá `Class "App\Models\Task" not found`. Qual a causa mais provável?
> - a) Falta rodar `composer update` no servidor
> - b) O Linux não suporta PSR-4
> - c) Esqueceram o `require` do arquivo da classe
> - d) A pasta ou o arquivo estão com maiúsculas diferentes do namespace (ex.: `models/` em vez de `Models/`)
>
> > [!check]- Resposta
> > **d)** O Windows ignora maiúsculas nos nomes de arquivo; o Linux não. A a) é o reflexo errado: mudar versões de pacotes não resolve um caminho de arquivo. A c) não se aplica, porque com autoload não há `require` por classe.

## Consulta rápida

| Comando | O que faz |
|---|---|
| `composer require vendor/pacote` | instala e adiciona ao `composer.json` |
| `composer require --dev vendor/pacote` | idem, só pra desenvolvimento |
| `composer install` | instala o que está no lock |
| `composer update [vendor/pacote]` | atualiza (tudo ou um pacote) e reescreve o lock |
| `composer remove vendor/pacote` | remove |
| `composer dump-autoload` | regenera o autoload |
| `composer audit` / `composer outdated` | vulnerabilidades / versões novas |

- [Composer: Basic usage](https://getcomposer.org/doc/01-basic-usage.md): `require`, lock, install e autoload, direto da documentação oficial.

## Conexões

**Antes:** [[Orientação a Objetos no PHP]], [[Gerenciador de Pacotes]] · **Depois:** [[Estrutura de um Projeto Laravel]] · **Relacionados:** [[Tags e Versionamento Semântico]], [[Auditoria de Dependências]] · **Projeto:** [[Gerenciador de Tarefas no Terminal]]
