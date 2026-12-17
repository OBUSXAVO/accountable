# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en las instrucciones principales de [course/instructions/week1day5.md](../instructions/week1day5.md). Son más adecuadas si trabajas con modelos baratos o gratuitos. Añades un subagente reviewer, luego inicio de sesión y una base de datos compartida en Supabase, y despliegas la aplicación en Render, pasando por las mismas seis etapas.

**Qué es diferente respecto a las instrucciones principales:**

- Un subagente, el reviewer. No hay ui-check, ya que depende de capturas de pantalla que muchos modelos gratuitos no pueden leer.
- Sin el paso de CI más rápido, porque tu CI ya deja fuera las pruebas end-to-end.
- El cambio es solo inicio de sesión y una base de datos compartida. No hay búsqueda, menú de usuario ni registro de quién añadió cada registro.
- La especificación se queda en un solo archivo.
- Revisas la base de datos real en el propio dashboard de Supabase, sin servidor MCP de Supabase.
- Sin segunda revisión con Codex.
- Tu agente construye una fase por sesión.
- Continúas desde tu propia construcción del día 4. Mis ramas contienen mi construcción completa, así que quédate en la tuya.

Los consejos de [week1day3.md](week1day3.md) siguen siendo válidos.

# Instrucciones de la semana 1, día 5

Todos los prompts para crear tu subagente y construir el cambio de hoy, y luego desplegarlo en Render.

## Parte 1: un subagente

Si tu agente de programación no tiene subagentes, sáltate la parte 1. En Deploy, revisas entonces la rama en una sesión nueva con docs/REVIEW.md, como el día 4.

### Crea la rama

Desde tu propio `main`:

```
git checkout main
git checkout -b subagents
```

### Crea el reviewer

```
Crea un subagente de proyecto para este agente de programación llamado reviewer. Revisa los cambios de una rama con docs/REVIEW.md e informa de sus hallazgos por severidad. Lee archivos y ejecuta comandos que solo leen, como git diff, git log, git show y grep, y nunca cambia nada. Si este agente de programación no tiene subagentes, dímelo. Déjame los commits a mí.
```

Si tu agente permite que un subagente use un modelo distinto al de tu sesión, elige otro para el reviewer. Un segundo modelo puede detectar lo que se le escapó al primero.

Tu agente de programación carga los subagentes nuevos al arrancar, así que reinícialo (en Claude Code, escribe `/exit` y luego `claude`). Luego pruébalo:

```
Pide a reviewer que revise el commit "Deploy: harness improved".
```

```
git add .
git commit -m "Subagents: reviewer"
git checkout main
git merge subagents
git branch -d subagents
```

## Parte 2: inicio de sesión y una base de datos compartida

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
6. Crea un archivo llamado `.env` en la carpeta `accountable` con estas tres líneas, usando tus propios valores. Este archivo lo escribes tú, y nunca pegues sus valores en el chat de tu agente. Git lo ignora.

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

### Plan

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

````
Crea docs/changes/multi-user/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: inicio de sesión y una base de datos compartida

## Problema

Accountable se ejecuta en un ordenador para una persona. Un equipo no puede compartirlo, y nadie inicia sesión.

## Resultado propuesto

Un equipo pequeño comparte un mismo Accountable en la web. Todos inician sesión con email y contraseña y trabajan sobre las mismas organizaciones, contactos y acuerdos. Un botón Cerrar sesión está en la barra superior.

## Restricciones

- Los datos viven en Postgres en Supabase, todavía a través de SQLAlchemy Core.
- El inicio de sesión usa Supabase Auth con email y contraseña. El navegador solo tiene la clave publicable. El backend comprueba el token en cada petición.
- No hay página de registro. Las personas se añaden en el dashboard de Supabase.
- Los ajustes viven en .env como DATABASE_URL, SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY.
- La seguridad a nivel de fila está activada en todas las tablas.
- npm run dev y las pruebas siguen ejecutándose en este ordenador con SQLite y un usuario inventado con sesión iniciada, y nunca tocan Supabase. El usuario inventado solo funciona en este ordenador, nunca en Render. CI no necesita secretos.
- npm start construye el frontend y ejecuta la aplicación como lo hace Render, contra Supabase.
- La aplicación se despliega en el plan gratuito de Render como un único servicio web: FastAPI sirve el frontend construido y la API, las tablas se crean al arrancar, y responde en su dirección onrender.com. Un render.yaml la describe, con los ajustes de Supabase introducidos en Render, no escritos en el archivo. Fija PYTHON_VERSION a una versión 3.12, y Render solo despliega una vez que pasa CI.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Roles y permisos: todos pueden hacer de todo.
- Mover los datos del archivo SQLite local a Supabase. Supabase empieza con los datos de ejemplo.
- Iniciar sesión con Google, enlaces mágicos o restablecimiento de contraseña.

## Criterios de éxito

1. npm run check pasa y nunca toca Supabase.
2. Sin sesión iniciada, todas las páginas muestran la pantalla de inicio de sesión y todas las rutas de la API rechazan. Con sesión iniciada, todo funciona como antes.
3. npm start ejecuta la aplicación en este ordenador como la ejecuta Render, con sesión iniciada contra Supabase.
````

```
git add .
git commit -m "Plan: intent.md agreed"
```

### Design

```
Lee docs/changes/multi-user/intent.md y actualiza docs/spec.md para que describa el producto con este cambio, tal como será una vez fusionado. Usa la skill brand. Enumera cualquier duda al principio de tu respuesta.
```

Resuelve las dudas, y luego lee los cambios en la vista Source Control de VS Code. Ese diff es tu diseño.

```
git add .
git commit -m "Design: the spec"
```

### Build

```
Lee docs/changes/multi-user/intent.md y docs/spec.md y escribe docs/changes/multi-user/plan.md con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en fases, cada una lo bastante pequeña para construirla en una sesión: primero la base de datos, luego el inicio de sesión, luego el despliegue en Render. Pruebas enumera las pruebas. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Lee docs/changes/multi-user/plan.md e implementa la primera fase que no esté marcada como hecha, y solo esa fase. Escribe sus pruebas y ejecútalas. Luego marca la fase como hecha en el plan. Déjame los commits a mí.
```

```
git add .
git commit -m "Build: phase 1"
```

Repite para cada fase, en una sesión nueva cada vez, con el número de la fase en el mensaje del commit.

### Test

```
Ejecuta npm run check y corrige los fallos hasta que pase. Muéstrame la salida.
```

Ejecuta `npm run check` tú mismo. Luego prueba la aplicación de dos formas:

- `npm run dev` la ejecuta en este ordenador con los datos de ejemplo, con sesión iniciada como el usuario inventado.
- `npm start` la ejecuta como lo hará Render, contra tu proyecto de Supabase. Inicia sesión como el usuario que añadiste y repasa los criterios de éxito de la intención. Pulsa Ctrl+C para detenerla.

Una vez que se ha ejecutado `npm start`, tus tablas están en Supabase. Revísalas en el dashboard de Supabase: abre **Advisors**, luego **Security Advisor**, y comprueba que no lista ninguna tabla con la seguridad a nivel de fila desactivada. Si lista un problema, cópialo a tu agente:

```
El Security Advisor de Supabase informa de esto: [pega el hallazgo]. Encuentra la causa raíz y corrígela en la aplicación, para que quede corregido cada vez que arranque la aplicación. Ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Test: checks"
```

Si git dice que no hay nada de lo que hacer commit, continúa.

### Deploy

Inicia una sesión nueva, y luego:

```
Usa el subagente reviewer para revisar esta rama contra main. Solo informa, omite el estilo.
```

Si tu agente no tiene subagentes, usa este prompt en su lugar: "Revisa esta rama contra main con docs/REVIEW.md. Solo informa, omite el estilo."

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

Cuando la ejecución pase, fusiona en `main` y haz push a tu fork. Render despliega el `main` de tu fork:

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
