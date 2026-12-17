# Semana 1, día 2 con Antigravity CLI

Antigravity CLI (`agy`) es el agente de programación de Google para la terminal. Sustituyó a Gemini CLI para las cuentas personales de Google en junio de 2026, y funciona con una cuenta gratuita de Google, lo que lo convierte en una de las vías gratuitas para el curso. En la lección uso Claude Code; esta guía cubre el mismo día en Antigravity CLI, ejecutado en la terminal de VS Code.

Ejecuta los comandos en la terminal de VS Code, en tu carpeta `accountable`. En Windows esa terminal es PowerShell. `~` significa tu carpeta de inicio; en PowerShell la misma carpeta es `$HOME`.

## Los comandos de cada agente

Estos son los comandos de Claude Code que uso en las lecciones, con el equivalente más cercano en cada uno de los otros agentes. Escríbelos en el prompt del agente; `pi install` se ejecuta en la terminal.

| Qué hace | Claude Code | Codex | Copilot CLI | Cursor CLI | OpenCode | Pi | Antigravity |
|---|---|---|---|---|---|---|---|
| Elegir el modelo | `/model` | `/model` | `/model` | `/model` | `/models` | `/model` | `/model` |
| Fijar el esfuerzo de razonamiento | `/effort` | en `/model` | en `/model` | en `/model` | `/variants` | `/thinking` | `/effort` |
| Ver tu uso | `/usage` | `/usage` | `/usage` | `/usage` | `/usage` | `/session` | `/usage` |
| Ver qué llena la ventana de contexto | `/context` | `/status` | `/context` | `/context` | la barra lateral | el pie | `/context` |
| Resumir la conversación para liberar contexto | `/compact` | `/compact` | `/compact` | `/compact` | `/compact` | `/compact` | `/compact` |
| Listar tus skills | `/skills` | `/skills` | `/skills` | `/skills` | `/skills` | `/skill:` | `/skills` |
| Gestionar servidores MCP | `/mcp` | `/mcp` | `/mcp` | `/mcp` | `/mcps` | `/mcp` | `/mcp` |
| Gestionar plugins | `/plugin` | `/plugins` | `/plugin` | `/plugin` | `/plugins` | `pi install` | `/plugin` |

- `/usage` muestra cuánto queda de los límites de tu plan. `/quota` también lo abre.
- Shift+Tab recorre los modos de Antigravity, igual que recorre los modos de permisos en Claude Code (paso 6).

## 1. Instalar e iniciar sesión

Una cuenta personal de Google funciona con cualquier plan, incluido el gratuito, que tiene una cuota semanal. Google AI Pro y Ultra añaden más cuota y más modelos. Los planes están en [antigravity.google/pricing](https://antigravity.google/pricing).

Mac:

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://antigravity.google/cli/install.ps1 | iex
```

El instalador puede imprimir líneas que empiezan por `ERROR: logging before google.Init`. Son inofensivas: cada una informa de un paso que funcionó. Si después no se encuentra `agy`, abre una terminal nueva. `agy --version` comprueba la instalación.

Una vez que hayas clonado el repositorio ([../SETUP.md](../SETUP.md)), arranca Antigravity CLI en tu carpeta `accountable`:

```bash
agy
```

La primera ejecución te pide que elijas un esquema de colores y cómo dibujar la pantalla, pregunta si confías en la carpeta (di que sí) y abre tu navegador para iniciar sesión con tu cuenta de Google. Si ya usas la aplicación de Antigravity, puede iniciar sesión sin preguntar. `/logout` cierra la sesión.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` en VS Code y léelos. Esto es lo que Antigravity lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

Antigravity lee `AGENTS.md` de forma nativa. También lee `GEMINI.md` y cualquier regla en `.agents/rules/`, en la carpeta en la que arrancaste y en cada carpeta por encima hasta la raíz del repositorio. Los carga todos; ninguno reemplaza a otro. Este repositorio solo tiene `AGENTS.md`. `/context` muestra qué archivos de instrucciones están cargados.

## 3. Tu propio archivo de instrucciones

Tus instrucciones personales para todos los proyectos van en `~/.gemini/AGENTS.md`. La aplicación y el IDE de Antigravity también lo leen.

Mac:

```bash
mkdir -p ~/.gemini
code ~/.gemini/AGENTS.md
```

Windows:

```powershell
mkdir $HOME\.gemini
code $HOME\.gemini\AGENTS.md
```

Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

Si usaste Gemini CLI antes, tu `~/.gemini/GEMINI.md` también se sigue cargando.

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** la carpeta `.agents/`, de la que haces commit. Contiene `skills/`, `rules/`, `agents/` y `plugins/`, y `mcp_config.json` para los servidores MCP del proyecto.

**En tu carpeta de inicio:** `~/.gemini/config/` tiene la misma estructura, para todos tus proyectos, y la comparten la aplicación y el IDE de Antigravity. Los ajustes propios de la CLI están en `~/.gemini/antigravity-cli/settings.json`.

**Los ámbitos:** Antigravity no tiene un archivo de ajustes en el repositorio. Los ajustes y las reglas de permisos viven en tu carpeta de inicio, y la carpeta `.agents/` del proyecto añade skills, reglas y servidores MCP por encima. Los archivos de instrucciones y las reglas se suman en lugar de reemplazarse.

## 5. Ajustes

Antigravity CLI guarda sus ajustes en un solo archivo, `~/.gemini/antigravity-cli/settings.json`, que se aplica a todos los proyectos. `/config` cambia los ajustes y los guarda inmediatamente, al igual que `/model`, `/effort` y `/permissions`. Hoy no hay nada que configurar.

## 6. Permisos

Ejecuta `/permissions`. Ofrece tres ámbitos: **Project**, **Shared** (compartido con la aplicación y el IDE de Antigravity) y **Global** (tu `settings.json`). Los tres viven en tu carpeta de inicio, así que estas reglas no se incluyen en el commit del repositorio. Elige **Global** y añade estas tres reglas (pulsa A para añadir una):

- Allow `command(npm test)`
- Ask `command(git push)`
- Deny `read_file(.env)`

Tu `settings.json` incluye ahora esto:

```json
"permissions": {
  "allow": ["command(npm test)"],
  "ask": ["command(git push)"],
  "deny": ["read_file(.env)"]
}
```

Deny gana a ask, y ask gana a allow. Las reglas deny se aplican en todos los modos. `command(git push)` coincide con cualquier comando que empiece por esas palabras, como `git push origin main`.

**Modos.** Pulsa Shift+Tab para recorrerlos.

- **default:** muestra cada cambio de archivo como un diff para que lo revises, y pregunta antes de ejecutar comandos.
- **accept-edits:** hace cambios en archivos sin preguntar, y sigue preguntando antes de los comandos.
- **auto:** hace cambios en archivos, ejecuta comandos en un sandbox y revisa los comandos que necesitan salir de él. Es lo más parecido al modo Auto de Claude Code, que uso en las lecciones. Necesita una cuenta personal de Google y, en Windows, Windows 11 24H2 o posterior; donde no está disponible, Shift+Tab lo salta.
- **plan:** planifica los pasos antes de escribir código.

## 7. MCP: el servidor de Playwright

`agy mcp add` guarda los servidores solo para ti, en `~/.gemini/config/mcp_config.json`. Para el proyecto, crea `.agents/mcp_config.json`:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

Vuelve a arrancar `agy` y ejecuta `/mcp` para comprobar que `playwright` está conectado. Antigravity pregunta antes de cada llamada a una herramienta MCP; una regla allow, `mcp(playwright/*)`, hace que deje de preguntar.

## 8. Code Mode

Antigravity no tiene Code Mode. Ahorra contexto de otra forma: al principio el modelo solo ve los nombres de las herramientas MCP, y lee la definición completa de una herramienta cuando la necesita. Fijar `"eager": true` en una herramienta carga su definición desde el principio.

## 9. Una skill: la skill de marca

Antigravity lee las skills del proyecto desde `.agents/skills/`, que también leen los otros agentes de este curso. Pide a Antigravity:

```text
Convierte docs/BRAND.md en una skill de proyecto llamada brand en .agents/skills/brand/SKILL.md. Dale un nombre y una descripción que diga que se use para cualquier trabajo de UI, y mueve todo el contenido de marca a ella. Luego elimina docs/BRAND.md y quita su línea de AGENTS.md.
```

Pregunta antes de ejecutar el comando que elimina `docs/BRAND.md`; apruébalo. El archivo nuevo empieza así, con las directrices de marca debajo:

```markdown
---
name: brand
description: Las directrices de marca de Accountable para tipografías, colores, superficies y tono. Úsala para cualquier trabajo de UI.
---
```

Ejecuta `/skills` para verla junto a las skills integradas de Antigravity. Hasta que surja trabajo de UI, solo el nombre y la descripción están en el contexto del modelo. Cada skill también se convierte en un comando slash, como `/brand`. Si añades una skill durante una sesión, ejecuta `/skills reload`.

Para instalar una skill que ha publicado otra persona, usa la herramienta de skills de Vercel (Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a antigravity-cli
```

Hoy no necesitas instalar ninguna.

## 10. Un plugin

Antigravity tiene su propio marketplace de plugins, `antigravity-plugins-official`. Ejecuta `/plugin` y abre la pestaña Discover para explorarlo, o instala desde la terminal con `agy plugin install <name>`. `agy plugin import claude` trae los plugins que has instalado en Claude Code.

El plugin que instalo en Claude Code, `frontend-design` de Anthropic, es un plugin de Claude Code con una sola skill dentro. Anthropic publica la misma skill en su repositorio de skills. Instálala con la herramienta de skills de Vercel:

```bash
npx skills add anthropics/skills --skill frontend-design -a antigravity-cli
```

Se instala en `.agents/skills/frontend-design/` y registra la instalación en `skills-lock.json`. Haz commit de ambos junto con el resto de la configuración de hoy.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .agents/
│   ├── mcp_config.json          añadido hoy
│   └── skills/
│       ├── brand/SKILL.md       añadido hoy
│       └── frontend-design/     añadido hoy
├── assets/
├── community_contributions/
├── course/
├── docs/
│   ├── intent.md
│   ├── STATUS.md
│   └── TECH_STACK.md
├── .gitignore
├── AGENTS.md                    modificado hoy
├── README.md
└── skills-lock.json             añadido hoy
```

Revisa cada pieza:

- [ ] `/permissions` muestra las tres reglas en el ámbito Global
- [ ] `/mcp` muestra `playwright` conectado
- [ ] `/skills` lista `brand` y `frontend-design`
- [ ] `docs/BRAND.md` ya no existe, y `AGENTS.md` ya no lo menciona

Luego haz commit de los cambios de hoy:

```bash
git add .
git commit -m "Day 2 setup"
```

`.gitignore` deja `.env` fuera del commit.

Para saltar a mi punto final en su lugar, haz commit o stash de tus propios cambios y ejecuta:

```bash
git checkout week1day2-end
```

Mi rama tiene la configuración de Claude Code, no la tuya. Tus reglas de permisos viven en tu carpeta de inicio, así que siguen aplicándose. Después de cambiar:

- Si hiciste los pasos de hoy y les hiciste commit, trae tus archivos desde `main` con `git checkout main -- .agents skills-lock.json`.
- Si no, repite los pasos 7 y 10 de esta guía. Para la skill de marca, copia mi carpeta `.claude/skills/brand/` a `.agents/skills/brand/`, ya que `docs/BRAND.md` no existe en mi rama.
