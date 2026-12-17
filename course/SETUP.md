# Configuración

Los pasos de configuración del día 2 de la semana 1. En un PC, la terminal de VS Code es PowerShell, y los comandos para PC de abajo son para PowerShell.

## Instala las herramientas

1. **VS Code**: descárgalo de https://code.visualstudio.com, instálalo y ábrelo. Abre una terminal desde el menú **Terminal** con **New Terminal**.
   - Mac: abre la paleta de comandos (Cmd+Shift+P) y ejecuta **Shell Command: Install 'code' command in PATH**, para que `code` abra archivos desde la terminal. En un PC el instalador lo hace por ti.

2. **Git**: comprueba si lo tienes con `git --version`. Si no:
   - PC: `winget install --id Git.Git -e --source winget`
   - Mac: `git --version` ofrece instalar las Command Line Tools, que incluyen Git. Haz clic en **Install**.

3. **Node**: compruébalo con `node --version`. Necesitas la v24 o posterior. Si no:
   - PC: `winget install OpenJS.NodeJS.LTS`
   - Mac: descarga el instalador LTS de https://nodejs.org y ejecútalo

4. **uv**:
   - PC: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - Mac: `curl -LsSf https://astral.sh/uv/install.sh | sh`

5. **Google Chrome**: lo usan el servidor MCP de Playwright y las pruebas de navegador del proyecto. Si no lo tienes, instálalo desde https://www.google.com/chrome

Cierra VS Code y ábrelo de nuevo para que la terminal encuentre las herramientas nuevas. Luego comprueba cada una:

```
git --version
node --version
npm --version
uv --version
```

En un PC, si `npm --version` dice que la ejecución de scripts está deshabilitada en este sistema, ejecuta `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y vuelve a intentarlo.

## Instala tu agente de programación

Sigue el paso 1 de la guía de tu agente en [coding_agents/](coding_agents/) para instalarlo e iniciar sesión. Yo uso Claude Code: [coding_agents/claude_code.md](coding_agents/claude_code.md).

## Clona el repositorio

En la terminal de VS Code:

```
mkdir ~/projects
cd ~/projects
git clone https://github.com/ed-donner/accountable
```

Sáltate el `mkdir` si ya tienes una carpeta de proyectos. Mantenla fuera de las carpetas que sincronizan OneDrive o iCloud.

Luego elige **File**, **Open Folder** y selecciona la carpeta `accountable`. Si VS Code te pregunta si confías en los autores, elige que sí.

## Arranca tu agente de programación

Abrir la carpeta recarga VS Code y cierra la terminal, así que abre una nueva desde el menú **Terminal** con **New Terminal**. Se abre en la carpeta `accountable`. Arranca tu agente (`claude` para Claude Code) y acepta su solicitud de confiar en la carpeta. Claude Code ignora la configuración del proyecto hasta que lo hagas. Luego continúa con el resto de la guía de tu agente.
