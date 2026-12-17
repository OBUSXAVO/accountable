# Semana 1, día 2 con Codex

Codex es el agente de programación de OpenAI. En la lección uso Claude Code; esta guía cubre el mismo día en la CLI de Codex, ejecutada en la terminal de VS Code, con los mismos pasos en el mismo orden.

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

- Codex no tiene un comando `/effort`: `/model` pregunta por el modelo y luego por el esfuerzo de razonamiento.
- Codex no tiene un comando `/context`. Después de tu primer mensaje, `/status` muestra cuánto queda de la ventana de contexto como una cifra, debajo de tus ajustes y encima de tus límites de uso. Para tenerla siempre a la vista, añade `context-used` al pie con `/statusline`.
- `/plugins` va en plural en Codex. Para añadir un plugin desde la terminal, usa `codex plugin add`.

## 1. Instalar e iniciar sesión

Necesitas ChatGPT Plus o superior, o una clave de API de OpenAI facturada por uso. La [página de precios](https://learn.chatgpt.com/docs/pricing) de OpenAI incluye la CLI de Codex a partir de Plus; los planes Free y Go incluyen Codex solo en la aplicación de escritorio.

Mac:

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

También puedes usar `brew install --cask codex` o `npm install -g @openai/codex`.

Windows (abre una ventana nueva de PowerShell):

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

Una vez que hayas clonado el repositorio ([../SETUP.md](../SETUP.md)), arranca Codex en tu carpeta `accountable`:

```bash
codex
```

Elige "Sign in with ChatGPT" y termina en el navegador. Cuando Codex pregunte si confías en la carpeta, di que sí. Codex carga la carpeta `.codex/` del proyecto solo para proyectos de confianza, y los pasos posteriores ponen configuración allí.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` en VS Code y léelos. Esto es lo que Codex lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

Codex lee `AGENTS.md` de forma nativa. Empieza con tu propio `~/.codex/AGENTS.md`, y luego lee `AGENTS.md` desde la raíz del repositorio hasta la carpeta en la que arrancaste. Ignora `CLAUDE.md` a menos que lo añadas a `project_doc_fallback_filenames` en la configuración. Para comprobar qué cargó, pregunta a Codex qué dicen sus instrucciones sobre este proyecto.

## 3. Tu propio archivo de instrucciones

Tus instrucciones personales para todos los proyectos van en `~/.codex/AGENTS.md`.

Mac:

```bash
code ~/.codex/AGENTS.md
```

Windows:

```powershell
code $HOME\.codex\AGENTS.md
```

Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

Inicia una nueva sesión de Codex para cargarlo.

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** la carpeta `.codex/`, que solo se carga cuando confías en el proyecto.

- `config.toml`: ajustes del proyecto, incluidos los servidores MCP
- `rules/`: reglas para comandos que se ejecutan fuera del sandbox
- `agents/`: agentes personalizados, un archivo TOML cada uno

Las skills del proyecto van en `.agents/skills/`, no en `.codex/`.

**En tu carpeta de inicio:** `~/.codex/` contiene tu `config.toml`, tu `AGENTS.md`, tu inicio de sesión, tus propias reglas en `rules/default.rules`, agentes personalizados y el historial de sesiones. Tus propias skills van en `~/.agents/skills/`.

**Los ámbitos,** de mayor a menor prioridad: opciones en la línea de comandos (incluido `-c key=value`), luego el `.codex/config.toml` del proyecto, luego un perfil que elijas con `--profile`, luego `~/.codex/config.toml`, y luego los ajustes de todo el sistema. Una organización también puede imponer ajustes. No hay un archivo personal para un proyecto, como el `settings.local.json` de Claude Code; tus propios ajustes van en `~/.codex/config.toml`.

## 5. Ajustes

Los ajustes de Codex son archivos TOML en lugar de JSON: `.codex/config.toml` en el proyecto, que comparten todos los que trabajan en el repositorio, y `~/.codex/config.toml`, tus propios ajustes para todos los proyectos. Los pasos 6 y 7 añaden los primeros ajustes del proyecto.

## 6. Permisos

Codex tiene dos capas. El **sandbox** limita lo que pueden tocar los comandos, y la **política de aprobación** decide cuándo te pregunta Codex.

**Modos.** Ejecuta `/permissions` para cambiar entre los dos preajustes:

- **Auto:** el modo por defecto en un repositorio git. Codex lee, edita y ejecuta comandos dentro del proyecto, y pregunta antes de trabajar fuera del proyecto o usar la red.
- **Read Only:** para chatear y planificar sin cambios.

Arrancar Codex con `--approve-for-me` envía las solicitudes de aprobación a un modelo revisor en lugar de a ti. `--dangerously-bypass-approvals-and-sandbox` desactiva ambas capas y está pensado solo para entornos que ya están aislados.

**Permitir uv y npm.** Comandos como `npm install` y `uv sync` necesitan la red, así que Codex pregunta antes de ejecutarlos fuera del sandbox. Las reglas los dejan pasar. Crea `.codex/rules/default.rules`:

```python
prefix_rule(pattern = ["uv"], decision = "allow")
prefix_rule(pattern = ["npm"], decision = "allow")
```

Las reglas están marcadas como experimentales en la documentación de Codex. Reinicia Codex después de añadirlas.

**Denegar la lectura de `.env`.** Codex bloquea la lectura de archivos con un perfil de permisos, una funcionalidad en beta. Añade esto a `.codex/config.toml`:

```toml
default_permissions = "accountable"

[permissions.accountable]
extends = ":workspace"

[permissions.accountable.filesystem]
glob_scan_max_depth = 3

[permissions.accountable.filesystem.":workspace_roots"]
"**/*.env" = "deny"
```

En Windows, WSL y Linux, Codex necesita `glob_scan_max_depth` para aplicar un patrón `**` como este.

`:workspace` es el mismo límite que usa el preajuste Auto. Los perfiles de permisos reemplazan al antiguo ajuste `sandbox_mode`; si `sandbox_mode` está fijado en algún archivo de configuración, o arrancas Codex con `--sandbox`, Codex usa el ajuste antiguo e ignora el perfil.

El sandbox de Codex mantiene `.codex/`, `.agents/` y `.git/` en solo lectura una vez que existen, así que Codex puede pedir aprobación antes de escribir allí. También puedes crear estos archivos tú mismo en VS Code.

## 7. MCP: el servidor de Playwright

`codex mcp add` no tiene opción de ámbito y siempre escribe en tu propio `~/.codex/config.toml`. Para el proyecto, añade tú mismo el servidor a `.codex/config.toml`:

```toml
[mcp_servers.playwright]
command = "npx"
args = ["@playwright/mcp@latest"]
```

Reinicia Codex y ejecuta `/mcp` para comprobar que aparece `playwright`.

## 8. Code Mode

Codex tiene Code Mode, pero aún está en desarrollo y desactivado por defecto. `codex features list` muestra `code_mode` como "under development" y `false`. Déjalo desactivado para este curso.

## 9. Una skill: la skill de marca

Codex lee las skills del proyecto desde `.agents/skills/`. Pide a Codex:

```text
Convierte docs/BRAND.md en una skill de proyecto llamada brand en .agents/skills/brand/SKILL.md. Dale un nombre y una descripción que diga que se use para cualquier trabajo de UI, y mueve todo el contenido de marca a ella. Luego elimina docs/BRAND.md y quita su línea de AGENTS.md.
```

El archivo nuevo empieza así, con las directrices de marca debajo:

```markdown
---
name: brand
description: Las directrices de marca de Accountable para tipografías, colores, superficies y tono. Úsala para cualquier trabajo de UI.
---
```

Ejecuta `/skills` para verla, o escribe `$` para mencionar una skill en un prompt. Hasta que surja trabajo de UI, solo el nombre y la descripción están en el contexto de Codex.

Para instalar una skill que ha publicado otra persona, usa la herramienta de skills de Vercel (Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a codex
```

Se instala en `.agents/skills/`. Hoy no necesitas instalar ninguna.

## 10. Un plugin

El directorio de plugins de Codex, que comparte con ChatGPT, es independiente del de Claude Code: ejecuta `/plugins` para explorarlo, e inicia una sesión nueva después de instalar uno.

El plugin que instalo en Claude Code, `frontend-design` de Anthropic, es un plugin de Claude Code con una sola skill dentro. Anthropic publica la misma skill en su repositorio de skills. Instálala con la herramienta de skills de Vercel:

```bash
npx skills add anthropics/skills --skill frontend-design -a codex
```

Se instala en `.agents/skills/frontend-design/` y registra la instalación en `skills-lock.json`. Haz commit de ambos junto con el resto de la configuración de hoy.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .agents/skills/
│   ├── brand/SKILL.md           añadido hoy
│   └── frontend-design/         añadido hoy
├── .codex/
│   ├── rules/default.rules      añadido hoy
│   └── config.toml              añadido hoy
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

- [ ] `.codex/config.toml` tiene el perfil de permisos `accountable` y el servidor `playwright`
- [ ] `/mcp` lista `playwright`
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

Mi rama tiene la configuración de Claude Code, no la tuya. Después de cambiar:

- Si hiciste los pasos de hoy y les hiciste commit, trae tus archivos desde `main` con `git checkout main -- .agents .codex skills-lock.json`.
- Si no, repite los pasos 6, 7 y 10 de esta guía. Para la skill de marca, copia mi carpeta `.claude/skills/brand/` a `.agents/skills/brand/`, ya que `docs/BRAND.md` no existe en mi rama.
