# Semana 1, día 2 con Cursor

Cursor es un editor de código con IA construido sobre VS Code, con su propio agente de programación. En la lección uso Claude Code en VS Code; esta guía cubre el mismo día en el agente de Cursor, con la carpeta `accountable` abierta en Cursor en lugar de VS Code. Cursor también tiene un agente de línea de comandos, `agent`, y la guía indica dónde difiere.

Ejecuta los comandos en la terminal de Cursor, en tu carpeta `accountable`. En Windows esa terminal es PowerShell. `~` significa tu carpeta de inicio; en PowerShell la misma carpeta es `$HOME`.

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

- Estos son los comandos del agente de línea de comandos de Cursor, `agent`. `/model` también fija el esfuerzo de razonamiento.
- La página de referencia de Cursor lista el comando de compactar como `/summarize`; `/compact` y `/compress` hacen lo mismo.

## 1. Instalar e iniciar sesión

Descarga Cursor desde [cursor.com/download](https://cursor.com/download), instálalo e inicia sesión con una cuenta de Cursor en la aplicación.

El plan Free ofrece un uso limitado del agente con los modelos propios de Cursor. Plus solo te da los modelos propios de Cursor (Grok y Composer). Los modelos de Claude, GPT y Gemini empiezan en Premium, facturados al precio de lista de la API con crédito prepago. Los precios están en [cursor.com/pricing](https://cursor.com/pricing). Puedes seguir el curso con los modelos propios de Cursor, aunque tus resultados serán distintos de los míos.

El agente de línea de comandos es opcional. Mac:

```bash
curl https://cursor.com/install -fsS | bash
```

Windows (PowerShell):

```powershell
irm 'https://cursor.com/install?win32=true' | iex
```

Inicia sesión con `agent login`. Las guías más antiguas llaman a este comando `cursor-agent`.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` y léelos. Esto es lo que el agente de Cursor lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

Cursor lee `AGENTS.md` en la raíz del proyecto y en las subcarpetas. Cursor también tiene reglas de proyecto en `.cursor/rules/`, escritas como archivos `.mdc` con su propio frontmatter (los archivos `.md` normales que haya allí se ignoran). Este curso no las necesita.

## 3. Tu propio archivo de instrucciones

Cursor guarda tus instrucciones personales en la aplicación en lugar de en un archivo. Abre **Customize** en la barra lateral, ve a **Rules** y añade una User Rule. Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

Las User Rules se aplican en todos los proyectos. Cuando las reglas entran en conflicto, las reglas del equipo ganan a las del proyecto, y las del proyecto ganan a las del usuario.

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** la carpeta `.cursor/`.

- `mcp.json`: los servidores MCP del proyecto
- `permissions.json`: indicaciones para Auto-review (paso 6)
- `cli.json`: permisos para el agente de línea de comandos
- `sandbox.json`: a qué pueden acceder los comandos en el sandbox
- `rules/`, `skills/` y `agents/`

**En tu carpeta de inicio:** `~/.cursor/` tiene los mismos tipos de archivo para todos los proyectos (`mcp.json`, `permissions.json`, `cli-config.json`, `sandbox.json`, `skills/`, `agents/`).

**Los ámbitos:** los archivos del proyecto se aplican a este repositorio, y los archivos de `~/.cursor/` se aplican a todos tus proyectos. Donde existen ambos, Cursor los combina. Un plan de equipo puede añadir ajustes desde el dashboard de Cursor que tienen prioridad. Cursor también lee skills y agentes de las carpetas de Claude Code y de Codex (`.claude/` y `.codex/`).

## 5. Ajustes

Cursor no tiene un único archivo de ajustes para el proyecto. Cada tipo de ajuste tiene su propio archivo en `.cursor/` (paso 4), y los demás ajustes del editor están en **Cursor Settings**. Hoy no hay nada que configurar; el paso 6 añade los archivos de permisos.

## 6. Permisos

**Modos.** En **Settings > Agents > Approvals & Execution**, elige un modo de ejecución:

- **Auto-review:** el modo por defecto. Las llamadas conocidas como seguras se ejecutan, los demás comandos de shell se ejecutan en un sandbox cuando es posible, y un modelo clasificador revisa el resto.
- **Allowlist:** solo las acciones de tu lista de permitidos se ejecutan sin aprobación.
- **Run Everything:** todas las llamadas a herramientas se ejecutan automáticamente.

**Permitir uv y npm.** Auto-review acepta indicaciones en lenguaje natural. Crea `.cursor/permissions.json` (o pide al agente que lo escriba por ti):

```json
{
  "autoRun": {
    "allow_instructions": [
      "Running uv and npm commands in this project is fine."
    ],
    "block_instructions": [
      "Any command that reads or prints the .env file should go through approval first."
    ]
  }
}
```

**Ocultar `.env`.** Cursor ya ignora los archivos `.env` por defecto. Para hacerlo explícito, crea un archivo `.cursorignore` en la raíz del repositorio con esta línea. Bloquea las herramientas de archivos del agente, aunque los comandos de terminal y las herramientas MCP aún pueden leer el archivo:

```text
.env
```

**El agente de línea de comandos** usa reglas muy parecidas a las de Claude Code. Ponlas en `.cursor/cli.json`:

```json
{
  "permissions": {
    "allow": ["Shell(uv)", "Shell(npm)"],
    "deny": ["Read(.env*)"]
  }
}
```

Un deny siempre gana. En el agente de línea de comandos, Shift+Tab recorre los modos Agent, Plan y Ask.

## 7. MCP: el servidor de Playwright

Cursor no tiene un comando para añadir un servidor. Crea `.cursor/mcp.json`:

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

Abre **Customize** en la barra lateral para comprobar que `playwright` aparece y está activado. En la terminal, `agent mcp list` muestra los mismos servidores.

El agente de línea de comandos solo carga los servidores de un proyecto después de que los apruebes. Ejecuta esto una vez en la terminal:

```bash
agent mcp enable playwright
```

## 8. Code Mode

Cursor no tiene Code Mode. Ahorra contexto de otra forma: Cursor escribe las descripciones de las herramientas MCP en archivos y solo las carga cuando se necesitan, y el agente sigue llamando a las herramientas directamente.

## 9. Una skill: la skill de marca

Cursor lee las skills del proyecto desde `.agents/skills/` y `.cursor/skills/`. Usa `.agents/skills/`, que también leen los otros agentes de este curso. Pide al agente:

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

Abre **Customize > Skills** para verla, o escribe `/` en el chat del agente y busca `brand`. Hasta que surja trabajo de UI, solo el nombre y la descripción están en el contexto del agente.

Para instalar una skill que ha publicado otra persona, usa la herramienta de skills de Vercel (Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a cursor
```

Hoy no necesitas instalar ninguna.

## 10. Un plugin

Cursor tiene plugins, que se instalan desde el Cursor Marketplace en **Customize**. El plugin que instalo en Claude Code, `frontend-design` de Anthropic, no aparece allí. Tiene una sola skill dentro, y Anthropic publica la misma skill en su repositorio de skills. Instálala con la herramienta de skills de Vercel:

```bash
npx skills add anthropics/skills --skill frontend-design -a cursor
```

Se instala en `.agents/skills/frontend-design/` y registra la instalación en `skills-lock.json`. Haz commit de ambos junto con el resto de la configuración de hoy.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .agents/skills/
│   ├── brand/SKILL.md           añadido hoy
│   └── frontend-design/         añadido hoy
├── .cursor/
│   ├── cli.json                 añadido hoy
│   ├── mcp.json                 añadido hoy
│   └── permissions.json         añadido hoy
├── assets/
├── community_contributions/
├── course/
├── docs/
│   ├── intent.md
│   ├── STATUS.md
│   └── TECH_STACK.md
├── .cursorignore                añadido hoy
├── .gitignore
├── AGENTS.md                    modificado hoy
├── README.md
└── skills-lock.json             añadido hoy
```

Revisa cada pieza:

- [ ] **Customize** lista `playwright`, activado (o ejecuta `agent mcp list` en la terminal)
- [ ] **Customize > Skills** muestra `brand` y `frontend-design`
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

- Si hiciste los pasos de hoy y les hiciste commit, trae tus archivos desde `main` con `git checkout main -- .agents .cursor .cursorignore skills-lock.json`.
- Si no, repite los pasos 6, 7 y 10 de esta guía. Para la skill de marca, copia mi carpeta `.claude/skills/brand/` a `.agents/skills/brand/`, ya que `docs/BRAND.md` no existe en mi rama.
