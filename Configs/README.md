# 🧰 Configs: backup e restauração do Obsidian

Tudo que preciso pra deixar o Obsidian igual num PC novo (ou depois de um problema): **os plugins que eu fiz**, meus snippets CSS, atalhos e preferências do Obsidian. Plugins e temas da loja **não** ficam guardados aqui: só a lista em [[Extensões]], com o link pra instalar.

> [!tip] Resumo
> - **Fazer backup:** `backup.ps1`
> - **Restaurar:** feche o Obsidian e rode `restaurar.ps1`
> - **A lista do que está instalado:** [[Extensões]] (gerada pelo script)

---

## 📁 O que tem aqui

| Item | O que é |
|---|---|
| `obsidian/` | Cópia do que importa da pasta `.obsidian` do vault (veja abaixo). |
| `backup.ps1` | Atualiza a cópia, apaga senhas/tokens e gera o `Extensões.md`. Os ids dos plugins feitos por mim ficam na variável `$PluginsProprios` no topo. |
| `restaurar.ps1` | Coloca o espelho de volta no vault (guarda o `.obsidian` atual antes, por segurança). |
| `Extensões.md` | Lista gerada automaticamente: plugins, versões, temas, snippets e plugins nativos ativos. |

Dentro de `obsidian/`:

| Caminho | Conteúdo |
|---|---|
| `plugins/estudos-rpg/` | **Plugin feito por mim, completo** (não existe na loja: só dá pra recuperar daqui!) |
| `snippets/` | Meus CSS: visual das notas, cursor... |
| `appearance.json` | Tema e snippets ativos (o tema em si é reinstalado pela loja) |
| `community-plugins.json` | Quais plugins da comunidade estão ligados |
| `core-plugins.json` | Quais plugins nativos estão ligados |
| `hotkeys.json` | Meus atalhos |
| `app.json`, `graph.json` | Preferências do editor e do grafo |

**Fica de fora de propósito:** tudo dos plugins e temas da loja (só ficam anotados no `Extensões.md`), `workspace.json` (só lembra abas abertas) e caches.

---

## 💾 Fazer backup

Rode sempre que instalar/configurar um plugin, mudar tema ou mexer em CSS:

```powershell
cd "$HOME\Documents\Vaults\Estudos\Configs"
powershell -ExecutionPolicy Bypass -File .\backup.ps1
```

Depois o plugin **Git** faz o commit e envia pro GitHub junto com as notas (ou `Ctrl + S`, que está configurado pra dar push).

> [!warning] Senhas e tokens
> O script procura campos como `token`, `password`, `secret` e `apiKey` nos `data.json` e **apaga o valor na cópia** (o original continua no seu PC). Depois de restaurar, reconfigure o que tinha senha. Ele avisa no terminal quais arquivos mexeu.

---

## ♻️ Restaurar (PC novo ou deu problema)

1. **Instale** o [Obsidian](https://obsidian.md/download) e o [Git](https://git-scm.com/download/win).
2. **Baixe o vault**: clone o repositório na pasta `Vaults`, com o nome `Estudos`:
   ```powershell
   mkdir "$HOME\Documents\Vaults" -Force
   cd "$HOME\Documents\Vaults"
   git clone https://github.com/Eduardo-Virissimo/estudos.git Estudos
   ```
3. **Com o Obsidian fechado**, rode:
   ```powershell
   cd "$HOME\Documents\Vaults\Estudos\Configs"
   powershell -ExecutionPolicy Bypass -File .\restaurar.ps1
   ```
4. Abra o Obsidian → **Open folder as vault** → escolha a pasta `Estudos`.
5. Clique em **Trust author and enable plugins**.
6. Instale os plugins da loja listados em [[Extensões]] (cada um tem o link) e configure do seu jeito. Em **Aparência**, instale o tema.
7. Reinicie o Obsidian uma vez e reconfigure senhas/tokens (ex.: autenticação do Git, veja abaixo).

> [!info] O vault é o próprio repositório
> A pasta `Estudos` é ao mesmo tempo o vault do Obsidian e o repositório. O `.obsidian` fica dentro dela, mas no `.gitignore`: o que vai pro GitHub é só a cópia limpa (sem senhas) que o `backup.ps1` grava em `Configs/obsidian`.

### Restaurar sem o script (manual)

Feche o Obsidian, copie a pasta `Configs/obsidian` para `Estudos/.obsidian` (renomeando), abra o Obsidian e habilite os plugins. Restaurar com o Obsidian **aberto** não funciona: ele sobrescreve as configs ao fechar.

---

## 🔐 Git e GitHub

Não coloque o token na URL do repositório (fica em texto puro no `.git/config`). Prefira o **Git Credential Manager**, que vem com o Git para Windows e guarda o login no cofre do Windows:

```powershell
git remote set-url origin https://github.com/Eduardo-Virissimo/estudos.git
git push   # abre o navegador para logar uma vez
```

---

## 🧩 O painel (plugin Painel de Estudos)

O painel é um plugin feito por mim. O id continua sendo **`estudos-rpg`**, o nome antigo, pra não perder as configurações de quem já usava. O código-fonte fica no repositório (`.sistema/estudos-rpg/`) e a versão compilada fica em `obsidian/plugins/estudos-rpg/` deste backup.

- **Num PC novo, não precisa compilar nada:** o `restaurar.ps1` já coloca o plugin pronto.
- **Para mexer no código:** instale o [Node.js](https://nodejs.org) (versão 22+) e siga o `README.md` do plugin (`npm install` e `npm run build`).
- Não depende de Dataview nem de snippet CSS. As fontes (Geist, Geist Mono e Instrument Serif) vêm do Google Fonts; sem internet, usa a fonte do sistema.
- **Mexer no visual do plugin:** edite o `styles.css` do código-fonte (`.sistema/estudos-rpg/`), não o instalado. O build copia o de lá por cima dos outros dois.
- As notas e o resto do Obsidian têm o mesmo visual do painel, escuro, pelo snippet `estudos-visual.css`. Prefere claro? *Configurações → Aparência → Tema base*: o snippet tem as duas versões. Desligado, o Obsidian volta ao visual normal.
