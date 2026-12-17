# Semana 1, día 2 con Pi

Pi es un agente de programación pequeño y de código abierto que amplías tú mismo. Funciona con muchos proveedores de modelos, incluidos modelos gratuitos en OpenRouter, lo que lo convierte en una de las vías gratuitas para el curso. En la lección uso Claude Code; esta guía cubre el mismo día en Pi, ejecutado en la terminal de VS Code.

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

- `/thinking` fija el nivel de razonamiento, y Shift+Tab recorre los niveles. (En Claude Code, Shift+Tab cambia los modos de permisos.)
- Pi muestra el uso del contexto y el coste en el pie, y `/session` muestra el uso de tokens de la sesión.
- Pi no tiene comandos `/skills` ni `/plugin`. Lista tus skills al arrancar, escribir `/skill:` las muestra en el menú de comandos, `/skill:name` ejecuta una, y `pi install` añade un paquete desde la terminal.

## 1. Instalar e iniciar sesión

Pi es gratuito. Solo pagas por los modelos que usas, y la vía gratuita de abajo no cuesta nada.

Mac:

```bash
curl -fsSL https://pi.dev/install.sh | sh
```

Windows:

```powershell
powershell -c "irm https://pi.dev/install.ps1 | iex"
```

También puedes instalarlo con npm (Node 22.19 o posterior): `npm install -g --ignore-scripts @earendil-works/pi-coding-agent`. El nombre de paquete antiguo, `@mariozechner/pi-coding-agent`, está obsoleto.

En Windows, Pi ejecuta sus comandos de shell en Git Bash, que vino con Git cuando seguiste [../SETUP.md](../SETUP.md).

Una vez que hayas clonado el repositorio ([../SETUP.md](../SETUP.md)), arranca Pi en tu carpeta `accountable`:

```bash
pi
```

**La vía gratuita: OpenRouter.**

1. Crea una cuenta en [openrouter.ai](https://openrouter.ai) y crea una clave de API.
2. En Pi, ejecuta `/login openrouter` y pega la clave. (Fijar `OPENROUTER_API_KEY` también funciona.)
3. Ejecuta `/model` y elige un modelo cuyo ID termine en `:free`.

OpenRouter permite 20 peticiones por minuto en los modelos gratuitos y 50 al día en una cuenta que nunca ha comprado crédito, con un límite diario mayor una vez que lo has hecho. Los modelos gratuitos pueden usar tus prompts para entrenamiento. También son más lentos y menos capaces que los de pago, así que ten en cuenta que necesitarás paciencia.

**Opciones de pago:** `/login` lista los demás proveedores que soporta Pi, por suscripción o clave de API.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` en VS Code y léelos. Esto es lo que Pi lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

Pi lee `AGENTS.md` (o `CLAUDE.md`) en la carpeta en la que arrancaste y en cada carpeta por encima, junto con tu propio archivo del paso 3. Estos archivos se cargan tanto si confías en el proyecto como si no.

## 3. Tu propio archivo de instrucciones

Tus instrucciones personales para todos los proyectos van en `~/.pi/agent/AGENTS.md`.

Mac:

```bash
code ~/.pi/agent/AGENTS.md
```

Windows:

```powershell
code $HOME\.pi\agent\AGENTS.md
```

Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

Ejecuta `/reload` en Pi para que lo cargue.

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** la carpeta `.pi/`, que solo se carga después de que confíes en el proyecto. Pi pregunta cuando encuentra una, y también cuando encuentra skills en `.agents/skills/` (paso 9). También puedes ejecutar `/trust`.

- `settings.json`: ajustes del proyecto y paquetes de Pi
- `mcp.json`: los servidores MCP del proyecto
- `skills/`, `extensions/` y `prompts/`
- `SYSTEM.md` reemplaza el prompt de sistema de Pi; `APPEND_SYSTEM.md` añade a él

**En tu carpeta de inicio:** `~/.pi/agent/` contiene tu `settings.json`, `mcp.json`, `AGENTS.md`, tus inicios de sesión (`auth.json`), y tus propias skills, extensiones y prompts.

**Los ámbitos:** los ajustes del proyecto anulan tus ajustes de usuario, y las listas de recursos de ambos se combinan. Ejecuta `/settings` para cambiar las preferencias comunes, y `/reload` después de editar a mano cualquiera de estos archivos.

## 5. Ajustes

Los ajustes de Pi viven en `.pi/settings.json` para el proyecto y en `~/.pi/agent/settings.json` para ti en todos los proyectos, y `/settings` cambia los comunes. Hoy no hay nada que configurar.

## 6. Permisos

Pi no tiene reglas de permisos ni modos de permisos. No pide aprobación antes de ejecutar una herramienta, y no tiene sandbox: los comandos se ejecutan con los accesos de tu cuenta de usuario. La documentación de Pi recomienda ejecutarlo en un contenedor si lo quieres aislado.

Así que no hay reglas allow para `uv` y `npm` que añadir, ni una regla deny para `.env`. Lo que puedes hacer:

- **Limitar sus herramientas** para una sesión. Las predeterminadas son `read`, `bash`, `edit` y `write`; arrancar Pi con `--tools` fija cuáles recibe, y `--exclude-tools` quita algunas.
- **Añadir solicitudes de aprobación con una extensión.** El repositorio de Pi tiene extensiones de ejemplo que puedes copiar en `.pi/extensions/`: `permission-gate.ts` pregunta antes de comandos como `rm -rf` y `sudo`, y `protected-paths.ts` bloquea las ediciones de `.env`, `.git/` y `node_modules/`. Ninguna impide que Pi lea `.env`.

El propio consejo de Pi es pedirle a Pi que construya la extensión que necesites.

## 7. MCP: el servidor de Playwright

Ejecuta:

```bash
pi mcp add -l playwright -- npx @playwright/mcp@latest
pi mcp list
```

`-l` (forma corta de `--local`) escribe el servidor en el `.pi/mcp.json` del proyecto; sin él, Pi añade el servidor para ti en todos los proyectos. Pi solo lee el archivo del proyecto después de que confíes en el proyecto.

Dentro de Pi, `/mcp` muestra los servidores. Ejecuta `/reload` si Pi ya estaba abierto.

## 8. Code Mode

Pi tiene Code Mode, como su herramienta `codemode`: el modelo escribe un programa corto de JavaScript que llama a las herramientas de Pi en un sandbox, y solo la salida del programa vuelve al contexto. Se activa solo cuando se conecta un servidor MCP, así que después del paso 7 Pi accede a las herramientas de Playwright de esta forma. Para evitarlo, fija `"autoEnableCodemode": false` junto a `mcpServers` en `.pi/mcp.json`.

## 9. Una skill: la skill de marca

Pi lee las skills del proyecto desde `.pi/skills/` y `.agents/skills/`, pero no desde `.claude/skills/` de Claude Code. Usa `.agents/skills/`, que también leen los otros agentes de este curso. Pide a Pi:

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

Ejecuta `/reload`. Pi le dice al modelo el nombre y la descripción de cada skill y solo carga el contenido completo cuando la tarea lo requiere. Para cargarla tú mismo, escribe `/skill:brand`.

Para instalar una skill que ha publicado otra persona, usa la herramienta de skills de Vercel (Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a pi
```

Hoy no necesitas instalar ninguna.

## 10. Un plugin

La versión de Pi de los plugins son los paquetes: conjuntos de extensiones, skills, prompts y temas, que se instalan con `pi install` desde npm o git (por ejemplo `pi install npm:<package>`) y aparecen en [pi.dev/packages](https://pi.dev/packages).

El plugin que instalo en Claude Code, `frontend-design` de Anthropic, es un plugin de Claude Code con una sola skill dentro. Anthropic publica la misma skill en su repositorio de skills. Instálala con la herramienta de skills de Vercel:

```bash
npx skills add anthropics/skills --skill frontend-design -a pi
```

Se instala en `.agents/skills/frontend-design/` y registra la instalación en `skills-lock.json`. Haz commit de ambos junto con el resto de la configuración de hoy.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .agents/skills/
│   ├── brand/SKILL.md           añadido hoy
│   └── frontend-design/         añadido hoy
├── .pi/
│   └── mcp.json                 añadido hoy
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

- [ ] `/mcp` lista `playwright`
- [ ] Escribir `/skill:` muestra `brand` y `frontend-design`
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

- Si hiciste los pasos de hoy y les hiciste commit, trae tus archivos desde `main` con `git checkout main -- .agents .pi skills-lock.json`.
- Si no, repite los pasos 7 y 10 de esta guía. Para la skill de marca, copia mi carpeta `.claude/skills/brand/` a `.agents/skills/brand/`, ya que `docs/BRAND.md` no existe en mi rama.
