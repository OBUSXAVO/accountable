# Semana 1, día 2 con Claude Code

Claude Code es el agente de programación de Anthropic, y es el que uso en cámara, en la terminal de VS Code. Esta guía es la versión escrita de lo que hago en la lección del día 2 de la semana 1, con una sección por paso.

Las otras guías de esta carpeta cubren los mismos pasos en Codex, GitHub Copilot, Cursor, OpenCode, Pi y Antigravity CLI, con los mismos títulos.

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

- En el selector de `/model`, las flechas izquierda y derecha también fijan el esfuerzo.
- `/usage` muestra el coste de la sesión y los límites de uso de tu plan. `/cost` y `/stats` también lo abren.
- `/compact` acepta instrucciones opcionales sobre en qué debe centrarse el resumen.

## 1. Instalar e iniciar sesión

Necesitas un plan Claude Pro o superior. Los planes y sus precios están en [claude.com/pricing](https://claude.com/pricing). También sirve una cuenta de Claude Console con créditos de API prepago. Claude Code no tiene una opción gratuita; si no quieres gastar nada, usa la guía de OpenCode, Pi o Antigravity.

Mac:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://claude.ai/install.ps1 | iex
```

Arráncalo una vez con `claude` para iniciar sesión. Luego, una vez que hayas clonado el repositorio ([../SETUP.md](../SETUP.md)), arranca Claude Code en tu carpeta `accountable`:

```bash
claude
```

La primera ejecución abre tu navegador para iniciar sesión; `/login` hace lo mismo si no has iniciado sesión, o para cambiar de cuenta. Claude Code también pregunta si confías en la carpeta. Di que sí: hasta que lo hagas, ignora la configuración del proyecto.

Luego ejecuta `/memory` y desactiva la memoria automática. Cuando está activada, Claude Code guarda sus propias notas mientras trabajas y las carga en sesiones posteriores. El interruptor de `/memory` la desactiva para todos los proyectos.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` en VS Code y léelos. Esto es lo que Claude Code lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

Claude Code solo lee `AGENTS.md` cuando el repositorio no tiene `CLAUDE.md` (ni `.claude/CLAUDE.md` ni `CLAUDE.local.md`). Este repositorio no tiene `CLAUDE.md` a propósito, para que todos los agentes de programación lean el mismo archivo. Cuando empieza una sesión, verás una línea que dice que no se encontró `CLAUDE.md` y que se cargó `AGENTS.md`.

Claude Code lee `AGENTS.md` a partir de la versión 2.1.277 (2.1.281 en Amazon Bedrock). Si tu empresa fija una versión anterior, añade un `CLAUDE.md` en la raíz del repositorio que contenga esta única línea:

```text
@AGENTS.md
```

## 3. Tu propio archivo de instrucciones

Tus instrucciones personales para todos los proyectos van en `~/.claude/CLAUDE.md`. Claude Code lo carga junto con el `AGENTS.md` del proyecto.

Ejecuta `/memory` y elige tu archivo de usuario, o ábrelo en VS Code.

Mac:

```bash
code ~/.claude/CLAUDE.md
```

Windows:

```powershell
code $HOME\.claude\CLAUDE.md
```

Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** la carpeta `.claude/`. Haz commit de todo excepto `settings.local.json`.

- `settings.json`: ajustes compartidos, como permisos y plugins
- `settings.local.json`: tus propios ajustes para este proyecto, fuera de git
- `skills/`, `agents/`, `rules/` y `commands/`

En la raíz del repositorio, `.mcp.json` contiene los servidores MCP del proyecto.

Para echar un vistazo a la copia de tu carpeta de inicio, ejecuta `ls ~/.claude` en la terminal (Finder oculta las carpetas cuyo nombre empieza por un punto).

**En tu carpeta de inicio:** `~/.claude/` contiene tu `settings.json`, tu `CLAUDE.md`, tus propias skills y agentes, los plugins instalados y las transcripciones de las sesiones. Un archivo aparte, `~/.claude.json`, contiene tu cuenta, las carpetas en las que has confiado y los servidores MCP que añadiste para ti. No necesitas editarlo.

**Los cuatro ámbitos:**

| Ámbito | Archivo | A quién afecta |
|---|---|---|
| Managed (gestionado) | Lo fija el departamento de TI de tu organización | A todos a los que se despliega |
| Local | `.claude/settings.local.json` | A ti, solo en este proyecto (sin commit) |
| Project (proyecto) | `.claude/settings.json` | A todos los que trabajan en el repositorio (haz commit) |
| User (usuario) | `~/.claude/settings.json` | A ti, en todos los proyectos |

Una fila superior gana cuando dos fijan lo mismo (y cualquier `--settings` que pases en la línea de comandos va justo debajo de managed). Las listas, como las reglas de permisos, se combinan entre los archivos en lugar de reemplazarse.

## 5. Ajustes

Claude Code guarda los ajustes del proyecto en dos archivos dentro de `.claude/`:

- `settings.json`: ajustes compartidos para todos los que trabajan en el repositorio. Haz commit de él.
- `settings.local.json`: tus propios ajustes para este proyecto. Se queda fuera de git, y el `.gitignore` de este repositorio ya lo incluye.

Ambos archivos contienen el mismo tipo de ajustes, como los permisos. Rara vez necesitas editarlos a mano: comandos como `/permissions` y `/plugin` preguntan qué ámbito usar y escriben el archivo por ti. Cuando respondes "Yes, and don't ask again" a una solicitud, Claude Code guarda esa regla en `settings.local.json`.

El paso 6 añade las primeras reglas a `settings.json`.

## 6. Permisos

Ejecuta `/permissions` y añade estas tres reglas, guardando cada una en los ajustes del proyecto:

- Allow `Bash(npm test)`
- Ask `Bash(git push *)`
- Deny `Read(./.env)`

`.claude/settings.json` queda ahora así:

```json
{
  "permissions": {
    "allow": ["Bash(npm test)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)"]
  }
}
```

Claude Code comprueba primero las reglas deny, luego las ask y luego las allow. Las reglas deny se aplican en todos los modos, y las reglas ask siguen preguntando en Auto. En modo Auto, Claude Code deja de lado las reglas allow amplias que permitirían al agente ejecutar cualquier código, como `Bash(npm run *)` o `Bash(uv run *)`, y mantiene las estrechas como `Bash(npm test)`.

**Modos de permisos.** Pulsa Shift+Tab para recorrerlos.

- **Auto:** el modo inicial. Claude trabaja sin preguntar, y un modelo en segundo plano revisa acciones como comandos de shell y peticiones de red.
- **Manual:** pregunta antes de ediciones y comandos. El material antiguo lo llama "default mode".
- **Accept edits:** las ediciones de archivos y los comandos de archivos sencillos se ejecutan; los demás comandos preguntan.
- **Plan:** Claude lee y planifica, y no hace ninguna edición hasta que apruebes el plan.

Hay dos modos más, Don't ask y Bypass permissions, pensados para automatización y para contenedores. Ninguno está por defecto en el ciclo de Shift+Tab: Bypass se une a él, después de Plan, solo cuando arrancas Claude Code con una opción como `--allow-dangerously-skip-permissions`.

## 7. MCP: el servidor de Playwright

En una terminal en el repositorio (fuera de Claude Code), ejecuta:

```bash
claude mcp add -s project playwright -- npx @playwright/mcp@latest
```

Esto escribe `.mcp.json` en la raíz del repositorio. `-s` es la forma corta de `--scope`. Sin `-s project`, el servidor se guardaría de forma privada en `~/.claude.json` solo para ti, y no habría nada de lo que hacer commit.

Vuelve a arrancar `claude`. Cuando diga que ha encontrado un servidor MCP nuevo en este proyecto, elige "Use this MCP server" (pulsar Enter directamente elige "Continue without using this MCP server"). Tu respuesta se guarda en `.claude/settings.local.json`, así que a todo el que clone el repositorio se le pregunta una vez. Luego ejecuta `/mcp` para comprobar que `playwright` está conectado. Si lo rechazaste por error, ejecuta `claude mcp reset-project-choices` en la terminal y vuelve a arrancar `claude`.

## 8. Code Mode

Claude Code no tiene Code Mode. Ahorra contexto de otra forma: la búsqueda de herramientas MCP está activada por defecto, así que al principio solo se cargan los nombres de las herramientas MCP y sus definiciones completas se cargan cuando Claude las necesita.

## 9. Una skill: la skill de marca

Pide a Claude:

```text
Mueve docs/BRAND.md a una skill de proyecto llamada brand en .claude/skills/brand/SKILL.md. Dale un nombre y una descripción que diga que se use para cualquier trabajo de UI, y mueve todo el contenido de marca a ella. Luego elimina docs/BRAND.md y quita su línea de AGENTS.md.
```

El archivo nuevo empieza así, con las directrices de marca debajo:

```markdown
---
name: brand
description: Las directrices de marca de Accountable para tipografías, colores, superficies y tono. Úsala para cualquier trabajo de UI.
---
```

Ejecuta `/skills` para verla. Hasta que surja trabajo de UI, solo el nombre y la descripción están en el contexto de Claude. El contenido completo se carga cuando Claude lo necesita.

Para instalar una skill que ha publicado otra persona, la herramienta de skills de Vercel funciona con todos los agentes de este curso (necesita Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code
```

`npx skills find` busca skills. Hoy no necesitas instalar ninguna.

## 10. Un plugin

En Claude Code, ejecuta `/plugin`. En la pestaña Discover, escribe `frontend-design`, pulsa Enter sobre él y elige "Install for all collaborators on this repository (project scope)". El plugin queda registrado en `.claude/settings.json` como `frontend-design@anthropic-plugin-directory`; cualquier otra persona que trabaje en el repositorio lo instala una vez en su propia máquina. Contiene una skill, `frontend-design`, que Claude usa para el trabajo de front-end. Si Claude Code te lo pide, ejecuta `/reload-plugins`.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .claude/
│   ├── skills/brand/SKILL.md    añadido hoy
│   ├── settings.json            añadido hoy
│   └── settings.local.json      ignorado por git
├── assets/
├── community_contributions/
├── course/
├── docs/
│   ├── intent.md
│   ├── STATUS.md
│   └── TECH_STACK.md
├── .gitignore
├── .mcp.json                    añadido hoy
├── AGENTS.md                    modificado hoy
└── README.md
```

Revisa cada pieza:

- [ ] `/permissions` muestra las tres reglas
- [ ] `/mcp` muestra `playwright` conectado
- [ ] `/skills` lista `brand`
- [ ] `/plugin` lista `frontend-design` en su pestaña Installed
- [ ] `docs/BRAND.md` ya no existe, y `AGENTS.md` ya no lo menciona

Luego haz commit de los cambios de hoy:

```bash
git add .
git commit -m "Day 2 setup"
```

`.gitignore` deja `.claude/settings.local.json` y `.env` fuera del commit.

Para saltar a mi punto final en su lugar, haz commit o stash de tus propios cambios y ejecuta:

```bash
git checkout week1day2-end
```
