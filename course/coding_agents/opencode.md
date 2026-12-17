# Semana 1, día 2 con OpenCode

OpenCode es un agente de programación de código abierto que funciona con muchos proveedores de modelos, incluidos modelos gratuitos a través del servicio propio de OpenCode, OpenCode Zen (su documentación ahora lo llama OpenCode Console). En la lección uso Claude Code; esta guía cubre el mismo día en OpenCode V2, ejecutado en la terminal de VS Code. Con sus modelos gratuitos, OpenCode es una de las vías gratuitas para el curso. Ten en cuenta que necesitarás paciencia: los modelos gratuitos son más lentos y menos capaces que los de pago.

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

- OpenCode usa plurales: `/models`, `/mcps` y `/plugins`.
- `/variants` fija el esfuerzo de razonamiento (`/thinking` y `/effort` también lo abren), y Ctrl+T recorre las variantes.
- OpenCode no tiene un comando `/context`: la barra lateral de la sesión muestra los tokens, la parte de la ventana de contexto usada y el coste.
- `/compact` solo aparece en la lista una vez que la conversación ha empezado.

## 1. Instalar e iniciar sesión

Mac:

```bash
curl -fsSL https://opencode.ai/v2/install | bash
```

También puedes usar `brew install anomalyco/tap/opencode-v2` o `npm install -g @opencode/cli`.

Windows (OpenCode no soporta los gestores de paquetes de Windows; npm funciona):

```powershell
npm install -g @opencode/cli
```

También hay un binario independiente para Windows en [opencode.ai](https://opencode.ai/docs/).

Cuidado con las instrucciones antiguas: `curl https://opencode.ai/install`, sin `v2`, instala OpenCode 1, que usa claves de configuración distintas. Si instalaste OpenCode 1 con un gestor de paquetes, elimínalo primero. Ambas versiones usan el comando `opencode`.

Una vez que hayas clonado el repositorio ([../SETUP.md](../SETUP.md)), arranca OpenCode en tu carpeta `accountable`:

```bash
opencode
```

**Modelos gratuitos:** ejecuta `/models` y elige uno marcado como Free. Son gratuitos por tiempo limitado y la lista cambia, así que ten en mente una segunda opción. Algunos proveedores de los modelos gratuitos usan tus prompts para mejorar sus modelos; las [notas de privacidad](https://opencode.ai/docs/console/models/#privacy) de OpenCode dicen cuáles.

**Opciones de pago:** OpenCode Go es una suscripción mensual ([opencode.ai/go](https://opencode.ai/go)), y OpenCode Console también vende crédito de pago por uso. También puedes usar tu propia cuenta de un proveedor. Conecta cualquiera de ellas con `/connect`.

## 2. Markdown y AGENTS.md

Abre `AGENTS.md` y `docs/intent.md` en VS Code y léelos. Esto es lo que OpenCode lee antes de empezar a trabajar. `AGENTS.md` es corto y apunta a los archivos de `docs/`, que el agente abre cuando los necesita.

OpenCode V2 solo lee `AGENTS.md`: primero tu propio archivo global, y luego cada `AGENTS.md` desde la carpeta en la que arrancaste subiendo hacia tu carpeta de inicio. No lee `CLAUDE.md` (OpenCode 1 sí lo hacía).

## 3. Tu propio archivo de instrucciones

Tus instrucciones personales para todos los proyectos van en `~/.config/opencode/AGENTS.md`. Crea la carpeta si no existe.

Mac:

```bash
mkdir -p ~/.config/opencode
code ~/.config/opencode/AGENTS.md
```

Windows:

```powershell
mkdir $HOME\.config\opencode
code $HOME\.config\opencode\AGENTS.md
```

Añade una preferencia tuya, por ejemplo:

```markdown
- Usa uv para Python: `uv run` y `uv add`, nunca `pip install`.
```

## 4. Carpetas de configuración y ámbitos

**En el proyecto:** `opencode.jsonc` (u `opencode.json`) en la raíz del repositorio contiene los ajustes. La carpeta `.opencode/` contiene `agents/`, `commands/`, `skills/` y `plugins/`, y puede contener su propio `opencode.jsonc`.

**En tu carpeta de inicio:** `~/.config/opencode/` tiene la misma estructura, para todos tus proyectos.

**Los ámbitos,** de menor a mayor prioridad: tu configuración global, luego las configuraciones del proyecto (gana una configuración más cercana a la carpeta en la que arrancaste, y una configuración dentro de `.opencode/` gana a una que esté a su lado), y luego la carpeta del sistema y los ajustes gestionados, que una organización puede usar para bloquear valores. Los ajustes que no entran en conflicto se conservan. OpenCode también lee skills desde `.claude/skills/` de Claude Code y desde el compartido `.agents/skills/`.

## 5. Ajustes

Los ajustes de OpenCode viven en `opencode.jsonc`. El de la raíz del repositorio se comparte con todos los que trabajan en el repositorio, y el de `~/.config/opencode/` es el tuyo, para todos los proyectos. El paso 6 crea el archivo del proyecto.

## 6. Permisos

El comportamiento por defecto de OpenCode es permisivo. Su agente `build` edita archivos y ejecuta comandos sin preguntar; solo pregunta antes de leer archivos `.env`.

Crea `opencode.jsonc` en la raíz del repositorio con estas reglas:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "shell", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "uv *", "effect": "allow" },
    { "action": "shell", "resource": "npm *", "effect": "allow" },
    { "action": "read", "resource": "*.env", "effect": "deny" }
  ]
}
```

Gana la última regla que coincide, así que la regla amplia va primero. La primera regla hace que OpenCode pregunte antes de comandos de shell distintos de `uv` y `npm`; omítela si prefieres que los ejecute sin preguntar. OpenCode 1 usaba `permission` y `bash`; V2 usa `permissions` y `shell`.

Cuando OpenCode pregunta, puedes permitir una vez, permitir siempre (guardado como regla para este proyecto) o rechazar.

**Modos.** Pulsa Shift+Tab para cambiar entre los dos agentes principales: `build`, el predeterminado, que hace cambios, y `plan`, que explora y planifica sin editar los archivos de tu proyecto.

## 7. MCP: el servidor de Playwright

Ejecuta:

```bash
opencode mcp add playwright -- npx @playwright/mcp@latest
opencode mcp list
```

`opencode mcp add` escribe en la configuración del proyecto por defecto (`--global` lo añadiría para todos los proyectos). La entrada tiene este aspecto; fíjate en que el comando es una lista:

```jsonc
"mcp": {
  "servers": {
    "playwright": {
      "type": "local",
      "command": ["npx", "@playwright/mcp@latest"]
    }
  }
}
```

Dentro de OpenCode, `/mcps` muestra los servidores. El propio README de Playwright muestra el formato de OpenCode 1, así que no copies su ejemplo en una configuración de V2.

## 8. Code Mode

OpenCode V2 tiene Code Mode, y está activado por defecto para los servidores MCP. El modelo accede a las herramientas de Playwright a través de la herramienta `execute` de OpenCode, que ejecuta un programa corto de JavaScript en un sandbox; solo lo que devuelve el programa vuelve al contexto. Para que las herramientas de un servidor se llamen directamente, añade `"codemode": false` a la entrada de ese servidor.

## 9. Una skill: la skill de marca

OpenCode lee las skills del proyecto desde `.opencode/skills/`, `.claude/skills/` y `.agents/skills/`. Usa `.agents/skills/`, que también leen los otros agentes de este curso. Pide a OpenCode:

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

Ejecuta `/skills` para verla. OpenCode le dice al modelo qué skills existen, y el modelo carga una cuando la tarea lo requiere. También puedes pedir la skill por su nombre.

Para instalar una skill que ha publicado otra persona, usa la herramienta de skills de Vercel (Node 22.20 o posterior), por ejemplo:

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a opencode
```

Hoy no necesitas instalar ninguna.

## 10. Un plugin

Los plugins de OpenCode son código JavaScript o TypeScript: paquetes de npm listados en `plugins` en la configuración, o archivos en `.opencode/plugins/`. El plugin que instalo en Claude Code, `frontend-design` de Anthropic, es un plugin de Claude Code con una sola skill dentro. Anthropic publica la misma skill en su repositorio de skills. Instálala con la herramienta de skills de Vercel:

```bash
npx skills add anthropics/skills --skill frontend-design -a opencode
```

Se instala en `.agents/skills/frontend-design/` y registra la instalación en `skills-lock.json`. Haz commit de ambos junto con el resto de la configuración de hoy.

## 11. Revisa y haz commit de tu configuración

Tu repositorio debería tener ahora este aspecto:

```text
accountable/
├── .agents/skills/
│   ├── brand/SKILL.md           añadido hoy
│   └── frontend-design/         añadido hoy
├── assets/
├── community_contributions/
├── course/
├── docs/
│   ├── intent.md
│   ├── STATUS.md
│   └── TECH_STACK.md
├── .gitignore
├── AGENTS.md                    modificado hoy
├── opencode.jsonc               añadido hoy
├── README.md
└── skills-lock.json             añadido hoy
```

Revisa cada pieza:

- [ ] `opencode.jsonc` tiene las cuatro reglas de permisos y el servidor `playwright`
- [ ] `/mcps` lista `playwright` (o ejecuta `opencode mcp list` en la terminal)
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

- Si hiciste los pasos de hoy y les hiciste commit, trae tus archivos desde `main` con `git checkout main -- .agents opencode.jsonc skills-lock.json`.
- Si no, repite los pasos 6, 7 y 10 de esta guía. La skill de marca funciona tal cual, ya que OpenCode lee `.claude/skills/`.
