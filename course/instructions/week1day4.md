# Instrucciones de la semana 1, día 4

Todos los prompts para construir tu harness e implementar la funcionalidad de hoy.

## Parte 1: el harness

### Crea la rama

Desde tu propio `main`:

```
git checkout main
git checkout -b harness
```

O para continuar desde mi versión del día 3. Esto guarda tu propio trabajo en una rama llamada `my-version` y mueve tu `main` a mi rama:

```
git branch my-version
git checkout --no-track -B main origin/week1day3-end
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

Este es el paso más largo del día. El prompt pide un 80% de cobertura de pruebas unitarias, que es lo que uso yo, y alcanzarlo puede suponer escribir muchas pruebas nuevas. Puedes cambiar el 80% por un número más bajo, o eliminar `, con una cobertura de pruebas unitarias de al menos el 80%` para dejar fuera la cobertura.

Opcional, solo en Claude Code: empieza el prompt con "Usa un workflow dinámico para" y pon en minúscula el "Añade" que sigue. Claude Code reparte entonces el trabajo entre varios agentes a la vez, lo que puede ser más rápido pero consume más de los límites de tu plan.

```
Añade npm run check, que ejecuta todo esto y falla si cualquiera de ellos falla:
- Prettier y ESLint para el frontend, usando las reglas recomendadas de TypeScript, React Hooks y accesibilidad
- ruff format y ruff check para el backend
- Una complejidad ciclomática máxima de 15 por función, usando la regla complexity de ESLint y la regla C901 de ruff
- tsc para el frontend y ty para el backend
- gitleaks en todo el repositorio, permitiendo el .env ignorado por git
- npm test, con una cobertura de pruebas unitarias de al menos el 80%
Añade npm run check:quick, que ejecuta las mismas comprobaciones sin las pruebas end-to-end. Añade npm run format para corregir el formato. Corrige lo que encuentren las comprobaciones, sin debilitar ninguna regla. Si una regla no encaja con este proyecto, pregúntame primero. Añade npm run check a AGENTS.md, ejecútalo y muéstrame la salida.
```

```
git add .
git commit -m "Harness: npm run check"
```

### Feedback en el bucle: añade los hooks

```
Añade tres hooks:
- Un hook pre-commit de lefthook que formatee los archivos preparados (staged), y luego ejecute lint, tipos y gitleaks. Omite las pruebas, para que siga siendo rápido.
- Un hook para este agente de programación que ejecute npm run check:quick cuando termines un turno y te devuelva cualquier fallo para que lo corrijas. Debe bloquear una vez y luego dejarte parar, para que no pueda entrar en un bucle infinito.
- Un hook para este agente de programación que bloquee cualquier edición de .env.
Prueba cada uno y dime cómo lo probaste. Si este agente de programación no soporta alguno de estos hooks, dímelo.
```

```
git add .
git commit -m "Harness: hooks"
```

### Feedback en el bucle: añade CI

Abre tu fork en GitHub y haz clic en la pestaña **Actions**. Si GitHub te lo pide, habilita los workflows. Luego:

```
Añade .github/workflows/ci.yml con un job llamado check que se ejecute en cada push a cualquier rama. Primero instala gitleaks y lo ejecuta en todo el repositorio, para que un secreto filtrado haga fallar la ejecución de inmediato. Luego instala Node y uv, y ejecuta npm run check con el Google Chrome que ya tiene el runner de GitHub. Si falla, sube el informe de Playwright. No añadas secretos. astral-sh/setup-uv no tiene etiquetas de versión mayor como v10, así que usa el número de versión completo de su última release, y deja que instale el uv más reciente.
```

```
git add .
git commit -m "Harness: CI"
git push fork harness
```

Después de cada push a tu fork, GitHub ofrece abrir un pull request, con un botón **Compare & pull request** en la página de tu fork y un enlace en la salida de git. Puedes ignorar ambos: las fusiones se hacen en tu propia máquina, y un pull request iría a mi repositorio.

Observa la ejecución en la pestaña **Actions** hasta que pase. La mía tardó unos 15 minutos. Si falla, abre la ejecución, copia el error y pide a tu agente que encuentre la causa raíz y la corrija. Luego haz commit y push de nuevo.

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

Un modo oscuro con un interruptor en todas las páginas, en todas las secciones.

## Restricciones

- El modo claro sigue siendo el predeterminado, y la aplicación recuerda la elección.
- El modo claro se ve exactamente como hoy, aparte del interruptor.
- Los colores siguen en un solo lugar, como tokens, sin anulaciones dispersas.
- El texto en modo oscuro cumple las mismas reglas de contraste que spec.md.
- Los gráficos, los diálogos y los mensajes también siguen el modo.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Seguir el ajuste de modo oscuro propio del dispositivo.
- Un diseño para móviles.

## Criterios de éxito

1. npm run check pasa.
2. Una nueva prueba end-to-end demuestra que el interruptor funciona y se recuerda después de recargar.
3. Las capturas de pantalla del dashboard y del pipeline en ambos modos se guardan en docs/changes/dark-mode/.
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
Lee docs/changes/dark-mode/intent.md y docs/spec.md y escribe docs/changes/dark-mode/plan.md con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en fases. Pruebas enumera las pruebas unitarias y end-to-end. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Implementa docs/changes/dark-mode/plan.md, siguiendo su orden de trabajo. Escribe las pruebas de su sección de Pruebas y ejecútalas sobre la marcha. Déjame los commits a mí.
```

```
git add .
git commit -m "Build: dark mode"
```

### Test

```
Ejecuta npm run check y corrige los fallos hasta que pase. Luego haz con Playwright las capturas de pantalla de los criterios de éxito de la intención, y muéstrame la salida y las capturas.
```

Ejecuta `npm run check` tú mismo, abre la aplicación y repasa los criterios de éxito de la intención.

```
git add .
git commit -m "Test: checks and screenshots"
```

Si git dice que no hay nada de lo que hacer commit, tu agente hizo las capturas durante Build, así que continúa.

### Deploy

Inicia una sesión nueva, y luego:

```
Revisa esta rama contra main con docs/REVIEW.md. Solo informa, omite el estilo.
```

Corrige los hallazgos importantes, y luego:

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

Espera a la pestaña **Actions**. Esta ejecución tarda unos 20 minutos. GitHub ejecuta Linux, así que puede fallar por algo que tu propia máquina no muestra. Si falla, abre la ejecución y copia el error:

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
