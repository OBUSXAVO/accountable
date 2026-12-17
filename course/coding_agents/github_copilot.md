# Semana 1, día 2 con GitHub Copilot

GitHub Copilot es el agente de programación de GitHub. Se ejecuta en el chat de VS Code y como herramienta de línea de comandos, Copilot CLI. En la lección uso Claude Code; esta guía cubre el mismo día en Copilot CLI, ejecutado en la terminal de VS Code, que es lo más parecido a la lección.

Copilot Chat en VS Code lee la mayoría de los mismos archivos del proyecto (`AGENTS.md`, `.agents/skills/` y un `.mcp.json` en la raíz). Donde hay diferencias, hay una nota.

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

- Estos son comandos de Copilot CLI. `/model` también fija el esfuerzo de razonamiento, o arranca Copilot con `copilot --effort high` (o `low`, `medium`, `xhigh`, `max`).
- `/usage` muestra los totales de tokens y los créditos de la sesión, no los límites de tu plan.

## 1. Instalar e iniciar sesión

Todos los planes de Copilot incluyen Copilot CLI. Copilot Free tiene un uso limitado, y los planes de pago y sus precios están en [github.com/features/copilot/plans](https://github.com/features/copilot/plans).

Mac:

```bash
brew install --cask copilot-cli
```

También puedes usar `curl -fsSL https://gh.io/copilot-install | bash`, o `npm install -g @github/copilot` (Node 22 o posterior).

Windows (Copilot CLI necesita PowerShell 6 o posterior, y la terminal por defecto de VS Code es Windows PowerShell 5.1, así que instala primero PowerShell 7):

```powershell
winget install --id Microsoft.PowerShell
winget install GitHub.Copilot
```

Luego elige **PowerShell** (versión 7) en la lista de perfiles de la terminal en VS Code, el desplegable junto al **+**.

Una vez que hayas clonado el repositorio ([../SETUP.md](../SETUP.md)), arranca Copilot en tu carpeta `accountable`:

```bash
copilot
```

Confía en la carpeta cuando te lo pregunte; elige "this and future sessions" para que no vuelva a preguntar. Si no has iniciado sesión, ejecuta `/login` y sigue los pasos.

**En VS Code:** Copilot viene integrado. Haz clic en "Sign in to use Copilot" en la barra de estado. Iniciar sesión sin un plan te da Copilot Free.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` en VS Code y léelos. Esto es lo que Copilot lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

Copilot CLI lee `AGENTS.md` en la raíz del repositorio y en la carpeta en la que arrancaste. También lee `CLAUDE.md`, `.github/copilot-instructions.md` y algunos otros, y los combina todos. Para ver qué archivos encontró, ejecuta esto en la terminal:

```bash
copilot instruction list
```

El chat de VS Code también lee `AGENTS.md`.

## 3. Tu propio archivo de instrucciones

Tus instrucciones personales para todos los proyectos van en `~/.copilot/copilot-instructions.md`.

Mac:

```bash
code ~/.copilot/copilot-instructions.md
```

Windows:

```powershell
code $HOME\.copilot\copilot-instructions.md
```

Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** la carpeta `.github/`.

- `copilot-instructions.md`: instrucciones del proyecto (este repositorio usa `AGENTS.md` en su lugar)
- `agents/` y `skills/`
- `copilot/settings.json`: ajustes compartidos del repositorio; `copilot/settings.local.json` es el tuyo propio

Los servidores MCP del proyecto van en `.mcp.json` en la raíz del repositorio. Copilot CLI también lee varios archivos de proyecto de Claude Code: skills y agentes en `.claude/`, `CLAUDE.md`, y parte de `.claude/settings.json`.

**En tu carpeta de inicio:** `~/.copilot/` contiene tu `settings.json`, `mcp-config.json` (tus propios servidores MCP), `copilot-instructions.md`, tus propios agentes y skills, y `config.json`, que registra las carpetas en las que confías.

**Los ámbitos:** para la mayoría de las claves, tus propios ajustes anulan los que gestiona tu organización. Algunas, como los límites del sandbox, siempre siguen a tu organización. El `.github/copilot/settings.json` del repositorio solo puede fijar una lista corta de claves, como el modelo y los plugins, y cada clave tiene su propia regla sobre cómo se combina con tus ajustes de usuario. Todo lo demás es un ajuste de usuario en `~/.copilot/settings.json`.

## 5. Ajustes

Copilot CLI tiene los mismos dos tipos de archivo de ajustes que Claude Code, en `.github/copilot/`: `settings.json`, que comparten todos los que trabajan en el repositorio, y `settings.local.json`, tus propios ajustes para este proyecto. Como dice el paso 4, estos archivos del repositorio solo pueden fijar unas pocas claves, como el modelo y los plugins; la mayoría de los ajustes van en `~/.copilot/settings.json`. Hoy no hay nada que configurar.

## 6. Permisos

Copilot CLI no lee reglas allow y deny de un archivo del proyecto. Se las das como opciones al arrancarlo:

```bash
copilot --allow-tool='shell(uv:*)' --allow-tool='shell(npm:*)' --deny-tool='read(.env)'
```

El mismo comando funciona en PowerShell. `shell(uv:*)` coincide con `uv` seguido de cualquier cosa. Un deny siempre gana a un allow. Cuando Copilot pide aprobación durante una sesión, ofrece Once, This location o Always.

**Modos.** Cambia con `/permissions`:

- `/permissions default`: pregunta antes de cualquier herramienta que no esté ya permitida
- `/permissions assisted`: un modelo aprueba las solicitudes que considera seguras y te pasa el resto a ti
- `/permissions allow-all` (o `/yolo`): lo aprueba todo

Para elegir el modo en el que empiezan las sesiones nuevas, fija `defaultPermissionMode` en `~/.copilot/settings.json`. Shift+Tab cambia entre los modos standard, plan y autopilot.

**En VS Code:** elige el nivel de permisos (Manual, Assisted o Allow all) en el desplegable de la entrada del chat. Para que los comandos de terminal se ejecuten sin preguntar, añade esto a `.vscode/settings.json` (el `.gitignore` de este repositorio permite hacer commit de ese archivo):

```json
{
  "chat.tools.terminal.autoApprove": {
    "uv": true,
    "npm": true
  }
}
```

## 7. MCP: el servidor de Playwright

`copilot mcp add` escribe en tu propio `~/.copilot/mcp-config.json`. Para el proyecto, crea `.mcp.json` en la raíz del repositorio:

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

Copilot solo carga los servidores MCP del proyecto en una carpeta de confianza. Reinicia Copilot y ejecuta `/mcp` para comprobar que aparece `playwright`.

Es el mismo archivo que usa Claude Code, y el chat de VS Code también lo lee. El propio `.vscode/mcp.json` de VS Code usa `servers` en lugar de `mcpServers`, así que no copies entradas entre ambos sin cambiar esa clave.

## 8. Code Mode

Copilot no tiene Code Mode, ni en la CLI ni en VS Code. En su lugar, Copilot CLI ahorra contexto con la búsqueda de herramientas: cuando hay unas 30 herramientas o más, carga las definiciones de las herramientas MCP solo cuando las necesita. Está activada por defecto.

## 9. Una skill: la skill de marca

Copilot lee las skills del proyecto desde `.github/skills/`, `.agents/skills/` y `.claude/skills/`. Usa `.agents/skills/`, que también leen los otros agentes de este curso. Pide a Copilot:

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

Ejecuta `/skills list` para verla. Hasta que surja trabajo de UI, solo el nombre y la descripción están en el contexto de Copilot.

Para instalar una skill que ha publicado otra persona, usa la herramienta de skills de Vercel (Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a github-copilot
```

Hoy no necesitas instalar ninguna.

## 10. Un plugin

Copilot CLI puede instalar plugins de Claude Code desde un marketplace. Añade el marketplace de Anthropic e instala el mismo plugin que uso yo:

```bash
copilot plugin marketplace add anthropics/claude-plugins-official
copilot plugin install frontend-design@claude-plugins-official
```

Esto lo instala para ti en esta máquina. Un repositorio puede activar plugins para todos con `enabledPlugins` en `.github/copilot/settings.json`. Si la instalación falla, instala la skill del plugin por separado:

```bash
npx skills add anthropics/skills --skill frontend-design -a github-copilot
```

**En VS Code:** los plugins de agente están desactivados hasta que activas el ajuste `chat.plugins.enabled`.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .agents/skills/
│   └── brand/SKILL.md           añadido hoy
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

Si usas Copilot en VS Code, `.vscode/settings.json` también está ahí. El plugin `frontend-design` se instala en tu máquina en lugar de en el repositorio; si usaste la herramienta de skills en su lugar, está en `.agents/skills/frontend-design/`, con `skills-lock.json` en la raíz del repositorio.

Revisa cada pieza:

- [ ] `/mcp` lista `playwright`
- [ ] `/skills list` muestra `brand`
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

Mi rama tiene la configuración de Claude Code. Copilot lee su `.mcp.json` y la skill de marca en `.claude/skills/`, así que ambos funcionan tal cual. Los plugins se instalan en tu máquina, así que si te saltaste el paso 10, hazlo ahora.
