# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en las instrucciones principales de [course/instructions/week1day4.md](../instructions/week1day4.md). Son más adecuadas si trabajas con modelos baratos o gratuitos. Construyes el mismo harness y añades el modo oscuro pasando por las mismas seis etapas, con pasos más pequeños y menos comprobaciones.

**Qué es diferente respecto a las instrucciones principales:**

- Las comprobaciones dejan fuera la cobertura de pruebas, el límite de complejidad y ty, y las añades en dos pasos.
- CI deja fuera las pruebas end-to-end desde el principio, así que cada ejecución tarda unos pocos minutos.
- El hook de git se mantiene, y el hook para tu agente de programación es opcional, ya que no todos los agentes tienen hooks.
- El modo oscuro tiene una intención más corta, y tu agente lo construye una fase cada vez.
- Sin capturas de pantalla.
- Continúas desde tu propia construcción del día 3. Mis ramas contienen mi construcción completa, así que quédate en la tuya.

Los consejos de [week1day3.md](week1day3.md) siguen siendo válidos.

# Instrucciones de la semana 1, día 4

Todos los prompts para construir tu harness e implementar la funcionalidad de hoy.

## Parte 1: el harness

### Crea la rama

Desde tu propio `main`:

```
git checkout main
git checkout -b harness
```

Instala gitleaks una vez.

Mac:

```
brew install gitleaks
```

Windows:

```
winget install -e --id Gitleaks.Gitleaks
```

### El repositorio como memoria: reorganiza la documentación

```
Reorganiza la documentación, preparada para cambios futuros. Mueve docs/intent.md y docs/plan.md a docs/changes/mvp/. Reescribe docs/spec.md para que describa todo el producto tal como está hoy, incorporando la descripción del problema de la intención y quitando cualquier cosa que haga de la intención la autoridad. Actualiza AGENTS.md: spec.md es lo primero que hay que leer, cada cambio tiene una carpeta docs/changes/<nombre de la rama>/ con su intent.md y su plan.md, y solo se lee la carpeta del cambio actual. Añade una línea a docs/REVIEW.md para señalar el código que spec.md no describe. No cambies ningún código.
```

```
git add .
git commit -m "Harness: reorganize the docs"
```

### Estándares aplicados: escribe tus estándares

Escribe `docs/STANDARDS.md` tú mismo. Di cómo quieres que se escriba el código en este repositorio: qué te gusta, qué no aceptarás y qué es para ti un buen código. Un archivo corto con tus propias palabras está bien.

Luego:

```
Apunta a docs/STANDARDS.md desde AGENTS.md, y añade una línea a docs/REVIEW.md para revisar los cambios contra él. No cambies docs/STANDARDS.md.
```

```
git add .
git commit -m "Harness: coding standards"
```

### Estándares aplicados: añade las comprobaciones

Primero el formato, el lint y los tipos:

```
Añade npm run check, que ejecuta todo esto y falla si cualquiera de ellos falla:
- Prettier y ESLint para el frontend, con las reglas recomendadas de ESLint para TypeScript y React Hooks
- ruff format y ruff check para el backend
- tsc para el frontend
Añade npm run format para corregir el formato. Corrige lo que encuentren las comprobaciones, sin debilitar ninguna regla. Ejecuta npm run check y muéstrame la salida.
```

Luego el escaneo de secretos y las pruebas:

```
Añade dos pasos más al final de npm run check: gitleaks en todo el repositorio, permitiendo el .env ignorado por git, y luego npm test. Añade npm run check:quick, que ejecuta las mismas comprobaciones sin las pruebas end-to-end. Añade npm run check a AGENTS.md, ejecútalo y muéstrame la salida.
```

```
git add .
git commit -m "Harness: npm run check"
```

### Feedback en el bucle: añade los hooks

```
Añade un hook pre-commit de lefthook que formatee los archivos preparados (staged), y luego ejecute lint, tipos y gitleaks. Omite las pruebas, para que siga siendo rápido. Pruébalo y dime cómo lo probaste.
```

Opcional, si tu agente de programación tiene hooks:

```
Añade un hook para este agente de programación que bloquee cualquier edición de .env. Pruébalo y dime cómo lo probaste. Si este agente de programación no soporta hooks, dímelo.
```

```
git add .
git commit -m "Harness: hooks"
```

### Feedback en el bucle: añade CI

Abre tu fork en GitHub y haz clic en la pestaña **Actions**. Si GitHub te lo pide, habilita los workflows. Luego:

```
Añade .github/workflows/ci.yml con un job llamado check que se ejecute en cada push a cualquier rama. Primero instala gitleaks y lo ejecuta en todo el repositorio, para que un secreto filtrado haga fallar la ejecución de inmediato. Luego instala Node y uv, y ejecuta npm run check:quick. No añadas secretos. astral-sh/setup-uv no tiene etiquetas de versión mayor como v10, así que usa el número de versión completo de su última release, y deja que instale el uv más reciente.
```

```
git add .
git commit -m "Harness: CI"
git push fork harness
```

Después de cada push a tu fork, GitHub ofrece abrir un pull request, con un botón **Compare & pull request** en la página de tu fork y un enlace en la salida de git. Puedes ignorar ambos: las fusiones se hacen en tu propia máquina, y un pull request iría a mi repositorio.

Observa la ejecución en la pestaña **Actions** hasta que pase. Si falla, abre la ejecución, copia el error y pide a tu agente que encuentre la causa raíz y la corrija. Luego haz commit y push de nuevo.

### Seguridad: hazlo fallar

Crea una rama que vas a desechar:

```
git checkout -b make-it-fail
```

Añade esta línea al principio de `frontend/src/main.tsx`, sustituyendo los ángulos por 32 letras y dígitos aleatorios que te inventes:

```
// const apiKey = "<32 random letters and digits>";
```

Intenta hacer commit. El hook pre-commit debería detenerte:

```
git add .
git commit -m "Fake key"
```

Ahora sáltate el hook, cosa que cualquiera puede hacer, y haz push:

```
git commit --no-verify -m "Fake key"
git push fork make-it-fail
```

La pestaña **Actions** muestra la ejecución fallando en menos de un minuto, en el escaneo de secretos. Limpia:

```
git checkout harness
git branch -D make-it-fail
git push fork --delete make-it-fail
```

### Disciplina del harness: añade el paso de mejora

````
Crea docs/IMPROVE.md con exactamente este texto, y añade una línea a AGENTS.md para seguirlo en Deploy, después de las correcciones de la revisión y antes de la fusión.

# Mejorar el harness

Ejecuta esto en Deploy, después de las correcciones de la revisión y antes de la fusión.

1. Mira qué salió mal en este cambio: los hallazgos de la revisión, lo que corrigió la persona y lo que detectaron las comprobaciones.
2. Para un error que ha ocurrido dos veces, añade la corrección a AGENTS.md o a docs/REVIEW.md, o sugiere un cambio en docs/STANDARDS.md para que lo haga la persona. Si una herramienta puede detectarlo, añádela a las comprobaciones en su lugar.
3. Elimina cualquier cosa desactualizada.
4. Mejora este archivo, para que la siguiente ronda produzca un cambio mejor. Mantén esto como último paso.
````

```
git add .
git commit -m "Harness: improve"
```

Fusiona el harness en `main`:

```
git checkout main
git merge harness
git branch -d harness
```

## Parte 2: modo oscuro

```
git checkout -b dark-mode
```

### Plan

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

````
Crea docs/changes/dark-mode/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: modo oscuro

## Problema

Accountable solo tiene modo claro, y algunas personas prefieren una pantalla oscura.

## Resultado propuesto

Un interruptor en la barra superior cambia todas las páginas entre modo claro y oscuro.

## Restricciones

- El modo claro sigue siendo el predeterminado, y la aplicación recuerda la elección después de recargar.
- El modo claro se ve exactamente como hoy, aparte del interruptor.
- Los colores siguen en un solo lugar, como tokens, sin anulaciones dispersas.
- Los gráficos también siguen el modo.
- Sin dependencias nuevas.

## Fuera de este cambio

- Seguir el ajuste de modo oscuro propio del dispositivo.

## Criterios de éxito

1. npm run check pasa.
2. El interruptor funciona en todas las páginas, y la elección se recuerda después de recargar.
3. Una prueba comprueba que la elección se recuerda.
4. El texto es fácil de leer en ambos modos.
````

```
git add .
git commit -m "Plan: intent.md agreed"
```

### Design

```
Lee docs/changes/dark-mode/intent.md y actualiza docs/spec.md para que describa el producto con modo oscuro, tal como será una vez fusionado este cambio. Usa la skill brand. Enumera cualquier duda al principio de tu respuesta.
```

Resuelve las dudas, y luego lee los cambios en `docs/spec.md` en la vista Source Control de VS Code. Ese diff es tu diseño.

```
git add .
git commit -m "Design: spec.md"
```

### Build

```
Lee docs/changes/dark-mode/intent.md y docs/spec.md y escribe docs/changes/dark-mode/plan.md con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en fases, cada una lo bastante pequeña para construirla en una sesión. Pruebas enumera las pruebas. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Lee docs/changes/dark-mode/plan.md e implementa la primera fase que no esté marcada como hecha, y solo esa fase. Escribe sus pruebas y ejecútalas. Luego marca la fase como hecha en el plan. Déjame los commits a mí.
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

Ejecuta `npm run check` tú mismo, abre la aplicación y repasa los criterios de éxito de la intención, en todas las páginas y en ambos modos.

```
git add .
git commit -m "Test: checks"
```

Si git dice que no hay nada de lo que hacer commit, continúa.

### Deploy

Inicia una sesión nueva, y luego:

```
Revisa esta rama contra main con docs/REVIEW.md. Solo informa, omite el estilo.
```

Corrige los hallazgos importantes:

```
Corrige los hallazgos importantes de la revisión. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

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
git push fork dark-mode
```

Espera a la pestaña **Actions**. Si la ejecución falla, ábrela y copia el error:

```
La ejecución de CI falló con este error: [pega el error]. Encuentra la causa raíz, corrígela y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: CI fix"
git push fork dark-mode
```

Cuando la ejecución pase, lee la diapositiva "Would you merge it?", y si lo harías:

```
git checkout main
git merge dark-mode
git branch -d dark-mode
```

### Maintain

Arranca la aplicación y pruébala en ambos modos. Luego:

```
Esto es lo que noté usando la aplicación: [tus notas]. Añádelo a docs/STATUS.md en Ideas para más adelante, una línea cada una.
```

```
git add .
git commit -m "Maintain: ideas for later"
```
