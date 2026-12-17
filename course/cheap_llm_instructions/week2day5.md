# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en las instrucciones principales de [course/instructions/week2day5.md](../instructions/week2day5.md). Son más adecuadas si trabajas con modelos baratos o gratuitos. Llevas el proyecto final por las mismas seis etapas y lo despliegas en Render, como en la clase.

**Qué es diferente respecto a las instrucciones principales:**

- El proyecto final es un tablero de pipeline en lugar del AI Copilot. Un Copilot envía tus registros a un modelo y actúa según sus respuestas. Eso es demasiado arriesgado con un modelo gratuito, y las llamadas al modelo cuestan más.
- Construyes sobre tu propio `main`, de los días anteriores.
- Sin clave de OpenRouter.
- Tu agente construye una fase por sesión.
- Tu tarea es un cambio pequeño propio.

Los consejos de [week1day3.md](week1day3.md) siguen siendo válidos.

# Instrucciones de la semana 2, día 5

Hoy construyes el proyecto final tú mismo: un tablero de pipeline para Accountable, con una columna para cada etapa, donde arrastras un acuerdo a otra columna para cambiar su etapa. Escribes su intención y lo llevas por las mismas etapas que antes, y luego lo despliegas en Render.

## Crea la rama

```
git checkout main
git checkout -b pipeline
```

## Plan

Escribe tu intención con tus propias palabras. Unas pocas líneas de notas bastan, y tu agente las convierte en la intención. Algunas cosas en las que pensar:

- ¿Qué muestra cada tarjeta?
- ¿Qué pasa cuando sueltas una tarjeta en otra columna? ¿Un movimiento a Ganado o Perdido necesita algo más?
- ¿Qué muestra cada columna en la parte superior?
- ¿En qué orden van las tarjetas dentro de una columna?
- ¿Qué librería se encarga del arrastrar y soltar? `docs/TECH_STACK.md` prefiere librerías populares antes que código propio.
- ¿Qué pasa si un movimiento no se guarda?
- ¿Cómo comprueban las pruebas un arrastre?

Luego dale tus notas a tu agente:

```
Crea docs/changes/pipeline/intent.md a partir de mis notas de abajo, con cinco secciones: Problema, Resultado propuesto, Restricciones, Fuera de este cambio y Criterios de éxito. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

Mis notas: (tus notas aquí)
```

Si prefieres empezar desde la mía, está completa al final de estas instrucciones, en "Mi intención completa", con el prompt que la crea.

Responde a sus preguntas, y luego:

```
git add .
git commit -m "Plan: intent.md agreed"
```

## Design

```
Lee la intención de esta rama, en docs/changes/, y actualiza docs/spec.md para que describa el producto con este cambio, tal como será una vez fusionado. Usa la skill brand. Enumera cualquier duda al principio de tu respuesta.
```

Resuelve las dudas, y luego lee los cambios en la vista Source Control de VS Code. Ese diff es tu diseño.

```
git add .
git commit -m "Design: the spec"
```

## Build

```
Lee la intención de esta rama, en docs/changes/, junto con docs/spec.md, y escribe plan.md junto a la intención con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en fases, cada una lo bastante pequeña para construirla en una sesión. Pruebas enumera las pruebas. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Lee el plan.md de esta rama, en docs/changes/, e implementa la primera fase que no esté marcada como hecha, y solo esa fase. Escribe sus pruebas y ejecútalas. Luego marca la fase como hecha en el plan. Déjame los commits a mí.
```

```
git add .
git commit -m "Build: phase 1"
```

Repite para cada fase, en una sesión nueva cada vez, con el número de la fase en el mensaje del commit.

## Test

```
Ejecuta npm run check y corrige los fallos hasta que pase. Muéstrame la salida.
```

Si la prueba end-to-end de un arrastre sigue fallando:

```
Las librerías de arrastrar y soltar a menudo ignoran un arrastre que salta directamente a su destino. Haz que la prueba end-to-end mueva el ratón en pasos pequeños, y luego ejecuta npm run check.
```

Luego pruébalo tú mismo. Ejecuta `npm run dev`, abre el tablero y arrastra un acuerdo a otra columna. Refresca la página y comprueba que se quedó ahí. Luego comprueba que la tabla de acuerdos y el dashboard muestran su nueva etapa. Repasa los criterios de éxito de la intención, y pulsa Ctrl+C para detener la aplicación cuando termines.

```
git add .
git commit -m "Test: checks"
```

Si git dice que no hay nada de lo que hacer commit, continúa.

## Deploy

Inicia una sesión nueva, y luego:

```
Usa el subagente reviewer para revisar esta rama contra main. Solo informa, omite el estilo.
```

Si tu agente no tiene subagentes, usa este prompt en su lugar: "Revisa esta rama contra main con docs/REVIEW.md. Solo informa, omite el estilo."

```
Corrige los hallazgos importantes de la revisión. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: review fixes"
```

```
Sigue docs/IMPROVE.md para este cambio. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: harness improved"
git push fork pipeline
```

Espera a la pestaña **Actions**. Si la ejecución falla, ábrela y copia el error:

```
La ejecución de CI falló con este error: [pega el error]. Encuentra la causa raíz, corrígela y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: CI fix"
git push fork pipeline
```

Cuando la ejecución pase, fusiona en `main` y haz push a tu fork:

```
git checkout main
git merge pipeline
git branch -d pipeline
git push fork main
```

Render despliega `main` una vez que pasan sus comprobaciones de CI. Abre tu aplicación en Render, inicia sesión y prueba el tablero. En el plan gratuito la aplicación se duerme tras 15 minutos sin visitas, y la siguiente visita tarda alrededor de un minuto en despertarla.

## Tu tarea

Haz un cambio pequeño propio y llévalo por las seis etapas en una rama propia. Cualquier cambio pequeño sirve, como una de tus Ideas para más adelante de `docs/STATUS.md`. Por ejemplo, traduce toda la aplicación a otro idioma, y mejor aún, añade un selector de idioma.

```
git checkout main
git checkout -b my-change
```

## Mi intención completa

Esta es mi intención, por si quieres usarla o compararla con la tuya. Este prompt la crea, en lugar del prompt de Plan de arriba.

````
Crea docs/changes/pipeline/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: el tablero de pipeline

## Problema

La tabla de acuerdos muestra la etapa de cada acuerdo, pero no hay una forma rápida de ver todo el pipeline ni de mover un acuerdo a lo largo de él.

## Resultado propuesto

Una página Pipeline en la navegación superior muestra los acuerdos como tarjetas en un tablero, con una columna para cada etapa: Nuevo, Cualificado, Propuesta, Negociación, Ganado y Perdido. Cada tarjeta muestra el nombre del acuerdo, su organización, su valor y su fecha de cierre. Arrastrar una tarjeta a otra columna cambia la etapa del acuerdo. Cada columna muestra cuántos acuerdos tiene y su valor total.

## Restricciones

- El arrastrar y soltar usa una librería popular en lugar de código propio.
- Dentro de una columna, las tarjetas se ordenan por fecha de cierre, la más próxima primero.
- Un movimiento se guarda inmediatamente y sigue ahí después de refrescar.
- Si un movimiento no se guarda, la tarjeta vuelve a su columna y un mensaje lo indica.
- El tablero sigue la marca, en modo claro y oscuro.
- Ninguna otra dependencia nueva a menos que el plan justifique alguna.

## Fuera de este cambio

- Cambiar el orden de las tarjetas dentro de una columna.
- Añadir, editar o eliminar acuerdos desde el tablero.
- Cambiar las etapas.

## Criterios de éxito

1. npm run check pasa.
2. Arrastrar un acuerdo a otra columna cambia su etapa, y se queda ahí después de refrescar.
3. Los totales de las columnas cambian en cuanto se mueve una tarjeta.
4. La tabla de acuerdos y el dashboard muestran la nueva etapa del acuerdo.
````
