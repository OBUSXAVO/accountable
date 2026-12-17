# Guía de la semana 1 para el agente de programación: preparado para la industria de hoy

Esta guía sigue la vía de Ed. Para un estudiante en la vía para modelos baratos o gratuitos (`course/cheap_llm_instructions/`), lee primero "La vía para modelos baratos o gratuitos" en `course/for_agents/AGENT_COURSE_GUIDE.md`.

## Día 1: el AI SDLC

Sin trabajo en el repositorio. Las diapositivas cubren el curso, cómo los agentes de programación están cambiando el trabajo (ofertas de empleo, los cinco niveles de adopción), los ciclos de vida del AI SDLC de Anthropic, AWS, OpenAI, Google y Atlassian, y el papel humano: intención, criterio, gusto y responsabilidad. La victoria inmediata es una pequeña aplicación construida a partir de un párrafo en el plan gratuito de Claude.

## Día 2: curso intensivo de agentes de programación

**Parte 1, contexto.** Cómo funcionan los LLM, los tokens y la ventana de contexto, inteligencia, velocidad y coste en Artificial Analysis, y qué es un agente: un LLM que llama a herramientas en un bucle dentro de un harness. Los estudiantes que ya saben esto pueden verlo a doble velocidad.

**Parte 2, los agentes.** Un agente de programación es un harness (Claude Code, Copilot, Codex, Cursor, OpenCode, Pi o Antigravity CLI) más un LLM. Las diapositivas cubren las superficies en las que viene cada agente, una cronología de 2024 a 2026 con noviembre de 2025 como punto de inflexión, las cuatro formas de hacer el curso, las instalaciones (VS Code, Git, Node, uv y un agente de programación), clonar este repositorio y los comandos de cada agente (la tabla al principio de cada guía).

**Parte 3, el curso intensivo,** en Claude Code. El estudiante configura su agente paso a paso mientras las diapositivas explican cada pieza. La guía de cada agente, `course/coding_agents/<agent>.md`, tiene las mismas once secciones. Después de "Instalar e iniciar sesión" son:

- **Markdown y AGENTS.md:** leer `AGENTS.md` y `docs/intent.md`.
- **Tu propio archivo de instrucciones:** añadir una preferencia personal al archivo de nivel de usuario.
- **Carpetas de configuración y ámbitos:** echar un vistazo a las carpetas de configuración del agente.
- **Ajustes:** los archivos de ajustes compartidos y personales; nada que cambiar.
- **Permisos:** en Claude Code, permitir `Bash(npm test)`, preguntar antes de `git push`, denegar la lectura de `.env`. El modo automático deja de lado reglas de permiso amplias como `Bash(npm run *)`.
- **MCP:** añadir el servidor de Playwright con ámbito de proyecto.
- **Code Mode:** una explicación, nada que hacer.
- **Una skill:** mover `docs/BRAND.md` a una skill `brand`.
- **Un plugin:** en Claude Code, `frontend-design`.
- **Revisa y haz commit de tu configuración:** revisar el repositorio contra el árbol y la lista de comprobación de la guía, y luego hacer commit con `git add .` y `git commit -m "Day 2 setup"`. El MVP se construye el día 3.

Las diapositivas también cubren la ventana de contexto: qué la llena, `/context` y qué hace `/compact`.

**El folleto.** El día 2 termina con una clase escrita en Udemy: un PDF con una referencia de una página para cada agente de programación. Cada página cubre la instalación, los comandos slash habituales, los archivos y carpetas del repositorio y de la carpeta de inicio, los servidores MCP y los plugins, consejos profesionales y la versión para IDE o aplicación. Cuando el estudiante quiera una referencia rápida de su agente, indícale ese folleto.

**Cuidado con:**

- Claude Code ignora la configuración del proyecto hasta que se confía en la carpeta, y pide al estudiante que apruebe un servidor nuevo en `.mcp.json` la primera vez que arranca. Acepta ambas cosas.
- Después del paso de la skill, `docs/BRAND.md` ya no existe y las directrices de marca viven en la skill. Usa la skill para cualquier trabajo de UI.
- Si el estudiante se saltó la configuración, `git checkout week1day2-end` le da la configuración de Ed. La rama de Ed tiene los archivos de Claude Code; un estudiante con otro agente repite los pasos de su guía que añaden archivos para él, como enumera la sección 11 de la guía. `docs/BRAND.md` no existe en la rama de Ed, así que para la skill de marca copia `.claude/skills/brand/` a `.agents/skills/brand/` (Copilot y OpenCode leen `.claude/skills/` tal cual).

## Día 3: el AI-SDLC de Anthropic

El estudiante construye el MVP de Accountable, un CRM de ventas para una persona, a partir de la intención de nivel de negocio en `docs/intent.md`. Primero el estudiante hace un fork del repositorio en GitHub y añade el fork como segundo remoto, `fork` (paso 1 de "Compartir trabajo en un pull request" en `course/for_agents/AGENT_GIT_GUIDE.md`). Después el MVP pasa por cada etapa del SDLC nativo de IA de Anthropic en una rama llamada `mvp`:

- **Plan:** el agente entrevista al estudiante y actualiza `docs/intent.md` con sus respuestas.
- **Design:** el agente escribe `docs/spec.md` y hace tres mockups en `docs/mockups/`, y el estudiante elige uno.
- **Build:** el agente escribe `docs/plan.md` por fases, el estudiante lo cuestiona, y una sesión nueva construye el MVP a partir de él.
- **Test:** `npm test` ejecuta todas las pruebas unitarias y end-to-end, y el agente compara la aplicación con el mockup elegido usando Playwright. Luego el estudiante ejecuta las comprobaciones y usa la aplicación él mismo. Una vez que `npm test` funciona, Ed sugiere un paso opcional: pedir al agente que lo haga más rápido ejecutando pruebas en paralelo donde sea posible. Si el estudiante lo quiere, da a cada worker end-to-end sus propios servidores y su propia base de datos, y elige el número de workers según los núcleos y la memoria de la máquina, como hacen `scripts/test-plan.mjs` y `scripts/test-servers.mjs` en `week1day3-end`.
- **Deploy:** el estudiante crea `docs/REVIEW.md` a mano a partir de la política de `course/instructions/week1day3.md`, una sesión nueva revisa la rama contra ella, el agente corrige los hallazgos Important, y el estudiante fusiona `mvp` en `main`.
- **Maintain:** el estudiante usa la aplicación y añade ideas a `docs/STATUS.md`.
- **Compartir:** el estudiante copia los documentos del día en una carpeta propia en `community_contributions/` y abre un PR ("Los documentos del día" en `course/for_agents/AGENT_GIT_GUIDE.md`).

Los prompts y los comandos de commit están en `course/instructions/week1day3.md`. El estudiante hace commit al final de cada etapa con `git add .` y `git commit -m` y el mensaje de la diapositiva, como `"Design: spec.md"`. Al final del día, `git log --oneline` muestra un commit por cada etapa.

**Cuidado con:**

- **Límites de uso:** el día 3 es el más pesado de la semana. Con un plan más pequeño, como Claude Pro, usa Sonnet o el equivalente, y si un límite detiene la construcción, espera al restablecimiento y continúa en la misma sesión ("Modelos y límites de uso" en `course/for_agents/AGENT_COURSE_GUIDE.md`).
- **El agente puede hacer commit de su propio trabajo,** por ejemplo después de cada fase cuando `plan.md` llama a cada fase un punto de commit. No pasa nada. "Si el agente ha hecho commit" en `course/for_agents/AGENT_GIT_GUIDE.md` explica qué hacer.
- **La revisión puede encontrar bugs Important que todas las pruebas pasaron por alto.** Para eso está la etapa, y no significa que la construcción haya fallado. El agente los corrige antes de la fusión.

## Día 4: ingeniería del harness

El estudiante añade un harness a Accountable, y luego hace un cambio pasando por las seis etapas con el harness en su sitio. Los prompts están en `course/instructions/week1day4.md`. Cada parte tiene su propia rama, y el estudiante fusiona cada una en su propio `main`.

**Parte 1, el harness,** en una rama llamada `harness`, con un paso para cada práctica:

- **Capacidades compartidas:** el estudiante crea la rama e instala gitleaks.
- **El repositorio como memoria:** el agente mueve `intent.md` y `plan.md` a `docs/changes/mvp/`, y `docs/spec.md` pasa a ser la descripción de todo el producto.
- **Estándares aplicados:** el estudiante escribe `docs/STANDARDS.md` a mano. Luego el agente añade `npm run check`, `npm run check:quick` y `npm run format`.
- **Feedback en el bucle:** el agente añade un hook pre-commit de lefthook, un hook que ejecuta `npm run check:quick` cuando termina un turno, un hook que bloquea las ediciones de `.env` y un workflow de GitHub Actions. El estudiante hace push de la rama a su fork y observa la ejecución.
- **Seguridad:** el estudiante intenta hacer commit de una clave falsa y ve cómo el hook lo detiene, luego se salta el hook y ve cómo falla CI.
- **Disciplina del harness:** el agente añade `docs/IMPROVE.md`, y el estudiante fusiona `harness` en `main`.

**Parte 2, modo oscuro,** en una rama llamada `dark-mode`. Las etapas son las mismas que el día 3. La intención tiene su propia carpeta, `docs/spec.md` se edita en la rama, `npm run check` reemplaza a `npm test`, y `docs/IMPROVE.md` se ejecuta en Deploy. El estudiante hace push de la rama a su fork, espera a CI y fusiona en `main`.

**Cuidado con:**

- **Cobertura:** Ed usa un 80%, y alcanzarlo es el paso más largo del día. El estudiante puede bajar el número en el prompt o dejar fuera la cobertura. Con un plan más pequeño, sugiere un número más bajo.
- **gitleaks:** el hook pre-commit rechaza todos los commits si gitleaks no está instalado, y su mensaje dice cómo instalarlo. La comprobación permite el `.env` ignorado por git, donde van las claves propias del estudiante a partir del día 5.
- **CI es lento:** de 15 a 20 minutos en la construcción de Ed, porque las pruebas end-to-end se ejecutan de una en una en la máquina pequeña de GitHub. Un secreto filtrado falla antes, porque gitleaks se ejecuta como un paso propio antes de instalar nada más.
- **El navegador en CI:** las pruebas end-to-end usan el Google Chrome que ya tiene el runner Ubuntu de GitHub, porque Chrome es el navegador que soporta Accountable. No instales el Chromium de Playwright para ellas.
- **CI falla en "Set up job":** GitHub no pudo encontrar una acción en la versión que indica el workflow. `astral-sh/setup-uv` solo publica versiones exactas desde la v8, así que `@v10` falla. El prompt de CI lo dice, pero un agente aún puede pasarlo por alto. Usa la versión completa de su última release, como `@v10.3.3`. Omite su ajuste `version`, para que instale el uv más reciente.
- **CI falla pero en la máquina del estudiante pasa:** GitHub ejecuta Linux en una máquina pequeña, así que algunos fallos solo aparecen allí. Lee el error en la ejecución, encuentra la causa raíz, corrígelo en la rama y vuelve a hacer push, sin saltarte ni debilitar la prueba.
- **La clave falsa:** `npm run check` sigue en rojo hasta que se elimine `make-it-fail` tanto en la máquina del estudiante como en su fork, porque gitleaks escanea todas las ramas.
- **Hooks en otros agentes:** si el agente del estudiante no soporta un hook, lo dice. El hook pre-commit y CI funcionan con cualquier agente.
- **Empezar desde la versión del día 3 de Ed:** el estudiante mueve primero su `main` a `week1day3-end`, usando los comandos de las instrucciones. Crear una rama desde `week1day3-end` sin mover `main` provoca conflictos en la fusión.

## Día 5: subagentes y Agent Teams

El estudiante añade dos subagentes a Accountable, luego lleva un cambio por las seis etapas y despliega la aplicación en Render. Los prompts están en `course/instructions/week1day5.md`. Cada parte tiene su propia rama, y el estudiante fusiona cada una en su propio `main`.

**Parte 1, subagentes,** en una rama llamada `subagents`. El agente crea dos subagentes de proyecto y prueba cada uno:

- **reviewer:** revisa los cambios de una rama con `docs/REVIEW.md`, informa de los hallazgos por severidad y no cambia nada. Se ejecuta en un modelo distinto al de la sesión del estudiante: Sonnet, o Haiku si la sesión ya usa Sonnet.
- **ui-check:** abre la aplicación en ejecución con el servidor MCP de Playwright, hace una captura de pantalla de cada página y la compara con la skill de marca y la especificación. Se ejecuta en Sonnet.

Luego el agente hace CI más rápido: `.github/workflows/ci.yml` ejecuta `npm run check:quick` en lugar de `npm run check`, de modo que las pruebas end-to-end, que ocupaban la mayor parte de los 15 minutos de cada ejecución, solo se ejecutan en el ordenador del estudiante.

**Parte 2, inicio de sesión, búsqueda y un menú de usuario,** en una rama llamada `multi-user`. Primero el estudiante configura Supabase a mano: un proyecto gratuito, la cadena de conexión del session pooler, la URL del proyecto y la clave publicable, un usuario y los registros desactivados. Escribe él mismo las tres líneas de `.env` y las comprueba con `uv run course/check_supabase.py`. Luego conecta el agente al servidor MCP de Supabase, en solo lectura y limitado a su proyecto. Después, las seis etapas, como el día 4, con estas diferencias: Design empieza dividiendo `docs/spec.md` en un resumen corto y un archivo por área en `docs/specs/`. Test termina con el agente comprobando la base de datos real a través del servidor MCP. Deploy usa el subagente reviewer, luego una segunda revisión opcional con Codex, fusiona en `main`, hace push de `main` al fork y configura Render, que despliega cada vez que CI pasa en `main`.

Ed construye el cambio con un equipo de agentes delante de la cámara como demostración. Los estudiantes lo construyen en una sola sesión.

**Cuidado con:**

- **Subagentes en otros agentes de programación:** usa el tipo de subagente propio de ese agente, guardado en el proyecto, y dilo si no tiene ninguno.
- **Los subagentes nuevos necesitan un reinicio:** Claude Code solo carga una carpeta `.claude/agents/` nueva cuando empieza una sesión, así que después de crear los primeros subagentes el estudiante sale y vuelve a arrancar Claude Code antes de probarlos.
- **El modelo del reviewer:** si la sesión del estudiante ya usa Sonnet, el reviewer usa Haiku, para que un modelo distinto revise el trabajo.
- **El reviewer y los hooks:** Claude Code no puede limitar el Bash de un subagente a algunos comandos mediante su lista de herramientas, así que el agente puede añadir un hook que permita al reviewer ejecutar solo comandos de lectura. El hook aún debe permitirle buscar (`grep`, `git show`, `git grep`), o sus revisiones pasarán cosas por alto. Los hooks de los archivos de agente solo se ejecutan una vez que se confía en la carpeta.
- **Las capturas de ui-check:** van en `.playwright-mcp/`, que git ignora. Las capturas en la raíz del proyecto se incluirían en el siguiente `git add .`.
- **El modelo de ui-check:** su archivo fija Sonnet. Sin un modelo en su archivo se ejecuta con el modelo de la sesión, y revisar todas las páginas en ambos modos puede llevar de 10 a 40 minutos en Opus.
- **CI más rápido:** quita cualquier paso que solo necesitaban las pruebas end-to-end, como instalar el Chromium de Playwright o subir el informe de Playwright, y actualiza los documentos que describen CI (`AGENTS.md`, la especificación, `docs/STATUS.md`). Con CI dejándolas fuera, `npm run check` en el ordenador del estudiante es la única ejecución de las pruebas end-to-end, así que el estudiante lo ejecuta antes de cada fusión, como hacen las instrucciones en Test.
- **`.env`:** los hooks impiden que el agente lea o edite `.env`, así que lo escribe el estudiante. Nunca le pidas que pegue sus valores en el chat.
- **`npm run check` falla en su paso de gitleaks una vez que existe `.env`:** gitleaks interpreta la clave publicable de `.env` como una clave de API. El prompt de comprobaciones del día 4 ahora pide que se permita el `.env` ignorado por git, pero una construcción anterior a ese cambio puede no permitirlo. La solución está en `.gitleaks.toml`: permitir el `.env` ignorado por git y nada más. Pregunta al estudiante antes de cambiarlo, ya que AGENTS.md dice que no se relaje un ajuste sin preguntar.
- **La conexión a la base de datos:** usa la cadena de conexión del session pooler del diálogo Connect de Supabase, puerto 5432. La conexión directa es solo IPv6 en el plan gratuito, y Render no puede alcanzarla. Copia el host del diálogo, ya que la parte `aws-0` o `aws-1` varía.
- **La contraseña de la base de datos:** solo letras y números. Va dentro de `DATABASE_URL`, donde `@ : / ? # %` rompen la dirección a menos que estén codificados con porcentaje. Si la contraseña del estudiante tiene alguno, la solución más sencilla es restablecerla en los ajustes de base de datos de Supabase.
- **Comprobar `.env`:** `uv run course/check_supabase.py` comprueba los tres ajustes, se conecta a la base de datos, prueba la clave publicable y comprueba que los registros están desactivados, sin imprimir ningún secreto. Detecta los errores habituales, como dejar los corchetes de `[YOUR-PASSWORD]`, o pegar delante de un valor el nombre de un framework del diálogo Connect (`VITE_SUPABASE_URL=`). Ayuda al estudiante a corregir las líneas que enumera. Edita `.env` él mismo.
- **El servidor MCP de Supabase:** en solo lectura y limitado al proyecto del estudiante, mediante `read_only=true` y `project_ref` en su dirección. El ámbito local por defecto de Claude Code lo guarda en `~/.claude.json` para esta carpeta, así que la referencia del proyecto queda fuera de git. Necesita un reinicio, luego `/mcp` y Authenticate. Solo lee la base de datos, y los cambios pasan por las migraciones de la aplicación. La base de datos no tiene tablas hasta que `npm start` las ha ejecutado, por eso la comprobación va al final de Test. Para otro agente de programación, la guía de Supabase muestra cómo añadir el servidor: https://supabase.com/docs/guides/getting-started/mcp
- **Registros:** desactivar "Allow new users to sign up" es importante, porque la clave publicable es pública por diseño. Con los registros activados, cualquiera podría crear una cuenta en la aplicación en producción del estudiante.
- **El plan gratuito de Supabase:** dos proyectos gratuitos activos por persona. Un proyecto en pausa no cuenta. El plan puede sugerir un segundo proyecto desechable para comprobaciones a mano; es opcional.
- **La Data API de Supabase:** Supabase sirve las tablas del esquema `public` a cualquiera que tenga la clave publicable a menos que la seguridad a nivel de fila (row-level security) esté activada. Todas las tablas la necesitan, activada en una migración, incluida cualquier tabla que añada un cambio posterior.
- **La región:** `render.yaml` fija la región de Render, que no se puede cambiar una vez que existe el servicio. Debe ser la región de Render más cercana al proyecto de Supabase (`oregon`, `ohio`, `virginia`, `frankfurt` o `singapore`); cada consulta viaja entre ambos.
- **Dos formas de ejecutarlo:** `npm run dev` se ejecuta en este ordenador con los datos de ejemplo y compañeros de equipo inventados, y nunca toca Supabase. `npm start` construye la aplicación y la ejecuta como lo hace Render, contra Supabase, y sus migraciones cambian la base de datos real.
- **La fecha de hoy en Render:** Render funciona en UTC, así que `render.yaml` debe fijar `TZ` a la zona horaria del equipo, como `America/New_York`.
- **El hook de `.env` detiene cualquier comando de shell que nombre `.env`,** incluso un mensaje de ayuda que lo mencione. El agente puede escribir un archivo así con sus herramientas de archivos en su lugar.
- **La versión de Python de Render:** el Python por defecto de Render es más reciente que el 3.12 que requiere `pyproject.toml`, así que `render.yaml` debe fijar `PYTHON_VERSION` a una versión 3.12.
- **El plan gratuito de Render:** la aplicación se duerme tras 15 minutos sin visitas y tarda alrededor de un minuto en despertar. El primer despliegue empieza cuando el estudiante hace clic en Deploy Blueprint. Después, cada push a `main` despliega una vez que CI pasa en él, unos 5 minutos después del push ahora que CI deja fuera las pruebas end-to-end.
- **El botón de Render:** después de New y luego Blueprint, el estudiante hace clic en Connect junto a su fork, pone nombre al Blueprint, elige `main` y pega los tres valores. El último botón es Deploy Blueprint.
- **Render no despliega:** revisa la pestaña Actions del fork. Render solo despliega después de que pase la ejecución de CI en `main`, y nunca si el repositorio no tiene ninguna ejecución de CI.
- **Una segunda revisión con Codex:** opcional, después de `docs/IMPROVE.md`. El estudiante ejecuta `codex` en una segunda ventana de terminal en la carpeta `accountable` y le pide que escriba sus hallazgos en `docs/INDEPENDENT_REVIEW.md` sin cambiar nada más. Luego tú corriges los hallazgos Important de ese archivo, y el estudiante hace commit de las correcciones junto con la revisión. Codex tarda varios minutos y puede ejecutar las pruebas por su cuenta, así que no debe ejecutarse mientras haya otra ejecución de pruebas en marcha (las pruebas end-to-end usan puertos fijos).
- **Render despliega la rama equivocada:** una línea `branch:` en el servicio de `render.yaml` anula la rama elegida al configurar el Blueprint. Omítela, para que el servicio despliegue la rama que elija el estudiante.
- **Desplegar en otro sitio:** si el estudiante prefiere desplegar en otro sitio que no sea Render, como Fly.io o AWS Lambda, trabaja con él para configurarlo. Cualquier host necesita lo mismo: la aplicación construida servida junto con la API, los ajustes de Supabase como variables de entorno, y un despliegue desde `main` que espere a que pase CI.
- **Empezar desde la versión del día 4 de Ed:** el estudiante mueve primero su `main` a `week1day4-end`, usando los comandos de las instrucciones.
