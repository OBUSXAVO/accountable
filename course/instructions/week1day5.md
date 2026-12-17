# Instrucciones de la semana 1, día 5

Todos los prompts para crear tus subagentes y construir el cambio de hoy, y luego desplegarlo en Render.

## Parte 1: subagentes

### Crea la rama

Desde tu propio `main`:

```
git checkout main
git checkout -b subagents
```

O para continuar desde mi versión del día 4. Esto guarda tu propio trabajo en una rama llamada `my-day4` y mueve tu `main` a mi rama:

```
git branch my-day4
git checkout --no-track -B main origin/week1day4-end
git checkout -b subagents
```

### Crea dos subagentes

El reviewer se ejecuta en Sonnet, para que un modelo distinto al de tu sesión revise el trabajo. Si tu sesión ya usa Sonnet, cambia el "Sonnet" del reviewer por "Haiku" en el prompt. ui-check también se ejecuta en Sonnet. En un modelo más grande, revisar todas las páginas puede llevar hasta 40 minutos.

```
Crea dos subagentes de proyecto para este agente de programación:
- reviewer: revisa los cambios de una rama con docs/REVIEW.md e informa de sus hallazgos por severidad. Lee archivos y ejecuta comandos que solo leen, como git diff, git log, git show y grep, y nunca cambia nada. Se ejecuta en Sonnet.
- ui-check: revisa la aplicación en ejecución en el navegador con el servidor MCP de Playwright. Abre cada página, hace una captura de pantalla, la compara con la skill brand y con docs/spec.md, e informa de cualquier cosa que no siga la marca o esté rota. Guarda sus capturas en .playwright-mcp/, que git ignora, y no cambia ningún código. Se ejecuta en Sonnet.
Déjame los commits a mí.
```

Tu agente de programación carga los subagentes nuevos al arrancar, así que reinícialo (en Claude Code, escribe `/exit` y luego `claude`). Luego pruébalos:

```
Arranca la aplicación, pide a ui-check que mire el dashboard y el pipeline, y pide a reviewer que revise el commit "Deploy: harness improved". Luego detén la aplicación.
```

```
git add .
git commit -m "Subagents: reviewer and ui-check"
```

### CI más rápido

Las pruebas end-to-end ocupan la mayor parte de los 15 minutos de cada ejecución de CI. A partir de hoy, CI las deja fuera. Siguen ejecutándose en tu ordenador con `npm run check`:

```
Cambia .github/workflows/ci.yml para que ejecute npm run check:quick en lugar de npm run check, de modo que CI deje fuera las pruebas end-to-end. Quita cualquier paso que solo necesiten las pruebas end-to-end, y actualiza los documentos que describen CI. Déjame los commits a mí.
```

```
git add .
git commit -m "CI: leave out the end-to-end tests"
git checkout main
git merge subagents
git branch -d subagents
```

## Parte 2: inicio de sesión, búsqueda y un menú de usuario

```
git checkout -b multi-user
```

### Configura Supabase

Supabase contiene la base de datos y el inicio de sesión. Su plan gratuito es suficiente.

1. Regístrate en https://supabase.com y crea un proyecto nuevo. Usa solo letras y números en la contraseña de la base de datos, ya que símbolos como `@` y `#` rompen la cadena de conexión. Guarda la contraseña. Elige la región más cercana a ti. Yo elegí East US (North Virginia). Deja las **Security options** como están.
2. Haz clic en **Connect** en la parte superior del proyecto, elige **Session pooler** y copia la cadena de conexión. Pon tu contraseña de la base de datos en lugar de `[YOUR-PASSWORD]`, corchetes incluidos.
3. En el mismo diálogo **Connect**, elige tu framework en **App Frameworks** para ver la **Project URL** y la **publishable key**, que empieza por `sb_publishable_`, y copia ambas. La clave también está en **Settings**, en **API Keys**. Copia solo los valores. Los nombres que el diálogo pone delante, como `VITE_SUPABASE_URL`, no son los que usa `.env`.
4. En **Authentication**, abre **Users**, haz clic en **Add user** y luego en **Create new user**. Introduce tu email y una contraseña, deja marcado **Auto confirm user?** y haz clic en **Create user**.
5. Desactiva los registros, para que nadie más pueda crear una cuenta: en **Authentication**, abre **Sign In / Providers** y desactiva **Allow new users to sign up**. Haz clic en **Save changes**.
6. Crea un archivo llamado `.env` en la carpeta `accountable` con estas tres líneas, usando tus propios valores. El hook de tu agente le impide tocar `.env`, así que este archivo lo escribes tú. Git lo ignora.

```
DATABASE_URL=postgresql://postgres.abcdefghijklmnopqrst:your-database-password@aws-1-us-east-1.pooler.supabase.com:5432/postgres
SUPABASE_URL=https://abcdefghijklmnopqrst.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
```

7. Comprueba tu `.env` con este script. Prueba los tres ajustes, se conecta a la base de datos y se asegura de que los registros están desactivados. No imprime tu contraseña ni tu clave.

```
uv run course/check_supabase.py
```

Termina con "All good. Your .env is ready." o enumera lo que hay que corregir.

### Conecta tu agente a Supabase, en solo lectura

El servidor MCP de Supabase permite a tu agente ver tu proyecto. Conéctalo en solo lectura y a este único proyecto, para que tu agente pueda leer la base de datos pero no cambiarla. Los cambios en la base de datos pasan por las migraciones de la aplicación, que están en git.

1. Busca la referencia (ref) de tu proyecto, la parte de `SUPABASE_URL` antes de `.supabase.co`.
2. En la terminal, en la carpeta `accountable`, ejecuta esto con tu propia ref en lugar de `abcdefghijklmnopqrst`. Claude Code guarda el servidor para esta carpeta solo en tu ordenador, así que la ref de tu proyecto queda fuera de git.

```
claude mcp add --transport http supabase "https://mcp.supabase.com/mcp?project_ref=abcdefghijklmnopqrst&read_only=true"
```

3. Reinicia Claude Code (`/exit` y luego `claude`). Escribe `/mcp`, elige **supabase**, luego **Authenticate**, e inicia sesión en Supabase en el navegador.

Con otro agente de programación, usa la misma dirección. La guía de Supabase muestra cómo añadirlo a cada uno: https://supabase.com/docs/guides/getting-started/mcp

### Plan

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

````
Crea docs/changes/multi-user/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: inicio de sesión, búsqueda y un menú de usuario

## Problema

Accountable se ejecuta en un ordenador para una persona. Un equipo no puede compartirlo, nadie inicia sesión y no hay una forma rápida de encontrar un registro.

## Resultado propuesto

Un equipo pequeño comparte un mismo Accountable en la web. Todos inician sesión y trabajan sobre las mismas organizaciones, contactos y acuerdos, y cada registro muestra quién lo añadió. Un cuadro de búsqueda en la barra superior encuentra cualquier organización, contacto o acuerdo. Un menú bajo tus iniciales contiene el tema, claro, oscuro o sistema, y el cierre de sesión.

## Restricciones

- Los datos viven en Postgres en Supabase, todavía a través de SQLAlchemy Core. Las pruebas mantienen sus propias bases de datos SQLite.
- El inicio de sesión usa Supabase Auth con email y contraseña. El navegador solo tiene la clave publicable. El backend comprueba el token en cada petición y obtiene el usuario de él, nunca de la petición.
- No hay página de registro. Las personas se añaden en el dashboard de Supabase.
- Los ajustes viven en .env como DATABASE_URL, SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY.
- Cada organización, contacto, acuerdo y actividad registra quién lo añadió y quién lo cambió por última vez.
- Las pruebas end-to-end y ui-check inician sesión sin la contraseña real de nadie y nunca tocan Supabase. CI no necesita secretos.
- La búsqueda ignora mayúsculas y minúsculas y funciona igual en SQLite y en Postgres.
- El tema pasa del botón de modo oscuro al menú. Sistema sigue el ajuste del dispositivo.
- Accountable ahora necesita conexión a internet, por Supabase. Las pruebas siguen ejecutándose sin ella.
- La aplicación se despliega en el plan gratuito de Render como un único servicio web: FastAPI sirve el frontend construido y la API, las migraciones se ejecutan al arrancar, y responde en su dirección onrender.com. Un render.yaml la describe, con los ajustes de Supabase introducidos en Render, no escritos en el archivo.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Roles y permisos: todos pueden hacer de todo.
- Mover los datos del archivo SQLite local a Supabase. Supabase empieza con los datos de ejemplo.
- Iniciar sesión con Google, enlaces mágicos o restablecimiento de contraseña.

## Criterios de éxito

1. npm run check pasa y nunca toca Supabase, con o sin los ajustes en .env.
2. Sin sesión iniciada, todas las páginas muestran la pantalla de inicio de sesión y todas las rutas de la API rechazan. Con sesión iniciada, todo funciona como antes.
3. Cada registro y actividad muestra quién lo añadió.
4. La búsqueda encuentra una organización, un contacto y un acuerdo por parte de un nombre, en mayúsculas o minúsculas.
5. La elección de tema del menú se recuerda, y Sistema sigue el ajuste del dispositivo.
6. La aplicación construida se ejecuta en este ordenador como la ejecuta Render, con sesión iniciada contra Supabase.
````

```
git add .
git commit -m "Plan: intent.md agreed"
```

### Design

La especificación ha crecido a más de 800 líneas, así que primero divídela por área de producto. Así tu agente solo lee las partes que necesita cada cambio.

```
Divide docs/spec.md por área de producto. Mantén docs/spec.md en la misma ruta como un resumen corto de todo el producto con un índice, y mueve el detalle a un archivo por área en docs/specs/, como docs/specs/deals.md. No cambies lo que dice la especificación, solo dónde vive. Actualiza AGENTS.md: leer primero docs/spec.md, luego solo los archivos de área que toca el cambio actual, y mantener al día en el mismo cambio los archivos a los que afecta un cambio. Actualiza docs/REVIEW.md para que sus comprobaciones de la especificación cubran los archivos de área. No cambies ningún código.
```

```
git add .
git commit -m "Design: split the spec"
```

Ahora el diseño del cambio:

```
Lee docs/changes/multi-user/intent.md y actualiza docs/spec.md y los archivos de área de docs/specs/ para que describan el producto con este cambio, tal como será una vez fusionado. Añade un archivo de área si el cambio lo necesita. Usa la skill brand. Enumera cualquier duda al principio de tu respuesta.
```

Resuelve las dudas, y luego lee los cambios en la vista Source Control de VS Code. Ese diff es tu diseño.

```
git add .
git commit -m "Design: the spec"
```

### Build

```
Lee docs/changes/multi-user/intent.md y docs/spec.md y escribe docs/changes/multi-user/plan.md con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en fases: primero el inicio de sesión y la base de datos, luego la búsqueda, luego el menú de usuario. En Archivos que cambian, agrupa los archivos por parte, de modo que cada parte pudiera construirla un agente distinto sin que dos de ellos editen el mismo archivo. Pruebas enumera las pruebas unitarias y end-to-end. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Implementa docs/changes/multi-user/plan.md, siguiendo su orden de trabajo. Escribe las pruebas de su sección de Pruebas y ejecútalas sobre la marcha. Déjame los commits a mí.
```

```
git add .
git commit -m "Build: sign-in, search and the user menu"
```

### Test

```
Ejecuta npm run check y corrige los fallos hasta que pase. Luego usa el subagente ui-check para revisar todas las páginas con sesión iniciada, y muéstrame su informe y las capturas.
```

Si ui-check encontró problemas causados por este cambio, haz que tu agente los corrija:

```
Corrige los problemas que encontró ui-check causados por este cambio, y luego ejecuta npm run check.
```

Ejecuta `npm run check` tú mismo. Luego prueba la aplicación de dos formas:

- `npm run dev` la ejecuta en este ordenador con los datos de ejemplo, e inicias sesión como uno de los compañeros de equipo inventados.
- `npm start` la ejecuta como lo hará Render, contra tu proyecto de Supabase. Inicia sesión como el usuario que añadiste y repasa los criterios de éxito de la intención. Pulsa Ctrl+C para detenerla.

Una vez que se ha ejecutado `npm start`, tus tablas están en Supabase. Haz que tu agente las revise:

```
Usa el servidor MCP de Supabase para revisar la base de datos real: lista sus tablas, confirma que la seguridad a nivel de fila está activada en todas las tablas y ejecuta los security advisors de Supabase. Solo informa.
```

```
git add .
git commit -m "Test: checks and ui-check"
```

Si git dice que no hay nada de lo que hacer commit, continúa.

### Deploy

Inicia una sesión nueva, y luego:

```
Usa el subagente reviewer para revisar esta rama contra main. Solo informa, omite el estilo.
```

Luego, en la misma sesión, haz que tu agente corrija los hallazgos importantes:

```
Corrige los hallazgos importantes de la revisión. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

Luego abre `render.yaml` y comprueba que su `region` es la región de Render más cercana a tu proyecto de Supabase: `oregon`, `ohio`, `virginia`, `frankfurt` o `singapore`. Render no puede cambiarla después.

```
git add .
git commit -m "Deploy: review fixes"
```

En la misma sesión:

```
Sigue docs/IMPROVE.md para este cambio. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: harness improved"
```

Si también tienes Codex, una segunda revisión con el modelo de otra empresa puede detectar lo que se le escapó a la primera. Abre una segunda ventana de terminal en la carpeta `accountable` y ejecuta `codex`. Luego dale este prompt, en un momento en que nada más esté ejecutando las pruebas. Tarda varios minutos:

```
Revisa esta rama contra main con docs/REVIEW.md. Escribe tus hallazgos en docs/INDEPENDENT_REVIEW.md y no cambies nada más. Omite el estilo.
```

Luego, de vuelta en la sesión de tu agente de programación:

```
Corrige los hallazgos importantes de docs/INDEPENDENT_REVIEW.md. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: independent review"
```

Luego haz push de la rama a tu fork:

```
git push fork multi-user
```

Espera a la pestaña **Actions**. Si la ejecución falla, ábrela y copia el error:

```
La ejecución de CI falló con este error: [pega el error]. Encuentra la causa raíz, corrígela y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: CI fix"
git push fork multi-user
```

Cuando la ejecución pase, fusiona en `main` y haz push a tu fork. Render despliega el `main` de tu fork, y CI se ejecuta primero en él:

```
git checkout main
git merge multi-user
git branch -d multi-user
git push fork main
```

### Configura Render

1. Regístrate en https://render.com con tu cuenta de GitHub. El plan gratuito es suficiente.
2. Haz clic en **New**, luego en **Blueprint**, y conecta GitHub. Cuando GitHub pregunte qué repositorios puede ver Render, elige **Only select repositories** y selecciona tu fork de `accountable`.
3. Haz clic en **Connect** junto a tu fork, ponle un nombre al Blueprint y elige la rama `main`. Render lee `render.yaml` y pide los tres valores de Supabase: pega los mismos que en tu `.env`.
4. Haz clic en **Deploy Blueprint**. Render construye la aplicación y la despliega. A partir de ahora, cada push al `main` de tu fork despliega una vez que pasa CI.

### En producción en Render

Abre la dirección que muestra Render, terminada en `onrender.com`, e inicia sesión como tu usuario de Supabase. En el plan gratuito la aplicación se duerme tras 15 minutos sin visitas, y la siguiente visita tarda alrededor de un minuto en despertarla.

### Maintain

Usa la aplicación en producción durante un tiempo. Luego:

```
Esto es lo que noté usando la aplicación: [tus notas]. Añádelo a docs/STATUS.md en Ideas para más adelante, una línea cada una.
```

```
git add .
git commit -m "Maintain: ideas for later"
```
