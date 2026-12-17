# Instrucciones de la semana 2, día 2

Hoy un equipo construye dos funcionalidades al mismo tiempo. El líder prepara `main` primero, luego dos desarrolladores construyen cada uno una funcionalidad con su propio agente de programación, en su propio worktree, y la persona que fusiona junta ambas. En lugar de repetir exactamente las mismas ejecuciones del agente de programación que yo, te recomiendo que simplemente sigas mis puntos de control. Al final he detallado cada paso intermedio por si prefieres construirlo tú mismo.

## Sigue mis puntos de control

Mis puntos de control son ramas, como mis versiones de los días de la semana 1. En la carpeta `accountable`:

### Las dos intenciones

```
git checkout week2day2-intents
```

Lee las dos intenciones que los desarrolladores acordaron con sus agentes: `docs/changes/products/intent.md` y `docs/changes/company-settings/intent.md`. Para ver lo que preparó el líder antes de que empezaran, lista los commits de Prepare main del líder:

```
git log --oneline --grep "^Prepare:"
```

`git show --stat` seguido del id de un commit muestra los archivos que cambió.

### Los resultados

```
git checkout week2day2-end
npm run seed
npm run dev
```

`npm run seed` instala lo que necesite de nuevo la aplicación, actualiza tu base de datos local y vuelve a poner los datos de ejemplo, con los productos de ejemplo de hoy y la empresa de ejemplo. Pide confirmación primero, porque reemplaza lo que hay en tu copia local: escribe `yes`.

Abre la aplicación, y luego mira Products en la barra superior y Company settings en el menú bajo tus iniciales. Luego mira cómo llegó ahí cada funcionalidad, en `docs/changes/products/` y `docs/changes/company-settings/`: la intención, el plan y la revisión independiente. `docs/STATUS.md` cuenta la historia de cada etapa. Detén la aplicación con Ctrl+C cuando termines.

## Extra opcional: AWS AI-DLC

En la última clase opcional del día, uso Claude Code y el AI-DLC v2 de AWS para construir Accountable Status, una página de estado para Accountable. Tiene su propio repositorio: [ed-donner/accountable-status](https://github.com/ed-donner/accountable-status). Todos los pasos y prompts están en su [course/instructions.md](https://github.com/ed-donner/accountable-status/blob/main/course/instructions.md).

## Si prefieres construirlo tú mismo

Estos son los pasos y los prompts detrás de mis puntos de control. Llevan varias horas de tiempo de agente: mi ejecución de estas dos funcionalidades llevó unas siete.

### Empieza desde main

Construye sobre tu propio `main` del día 5, o sobre mi versión del día 5. Para usar la mía, esto guarda tu propio trabajo en una rama llamada `my-day5` y mueve tu `main` a mi rama:

```
git checkout main
git branch my-day5
git checkout --no-track -B main origin/week1day5-end
```

### Prepara main para dos desarrolladores

Dos cambios que necesita cada funcionalidad de hoy en adelante, hechos primero, en su propia rama, para que los dos desarrolladores no los hagan cada uno a su manera:

```
git checkout -b prepare
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Las funcionalidades de hoy en adelante añaden áreas de negocio junto al CRM, como productos, configuración y facturas. Cada una necesita código que hoy vive en crm/, como quién añadió y cambió por última vez un registro, las comprobaciones de lo que se envía y mostrar los errores de un guardado junto a sus campos. Mueve el código que necesitaría cualquier área fuera de crm/ al nivel superior del backend y del frontend, para que un área nueva nunca importe crm/. No cambies lo que hace la aplicación. Actualiza la especificación y las pruebas de estructura para que coincidan, y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Prepare: shared code out of crm"
```

Inicia una sesión nueva, y luego:

```
Cada agente ejecuta npm run check cuando termina una parte del trabajo, y las pruebas end-to-end usan los mismos puertos en todos los worktrees, así que dos worktrees ejecutándolo a la vez se hacen fallar mutuamente. Cambia la configuración de las pruebas para que las pruebas de cada worktree usen puertos que ningún otro worktree esté usando, sin nada que configurar a mano, y dos worktrees en este ordenador puedan ejecutar npm run check a la vez y ambos pasen. Comparten sus núcleos y su memoria, así que mantén fiables las pruebas de velocidad cuando eso ocurra. Demuéstralo ejecutando npm run check en dos worktrees a la vez. Déjame los commits a mí.
```

```
git add .
git commit -m "Prepare: tests that run side by side"
git checkout main
git merge prepare
git branch -d prepare
```

### Dos desarrolladores, dos worktrees

Hoy haces el papel de dos desarrolladores, cada uno construyendo una funcionalidad en su propia carpeta con su propio agente de programación, y luego el de la persona que fusiona ambas.

Desde la carpeta `accountable`, en `main`:

```
git worktree add ../accountable-products -b products
git worktree add ../accountable-company-settings -b company-settings
```

Abre cada carpeta nueva en su propia ventana de VS Code (File > New Window, luego File > Open Folder). Un worktree nuevo tiene todos los archivos que sigue git, pero nada de lo que git ignora, así que en la terminal de cada ventana instala lo que necesita la aplicación:

```
npm install
uv sync
```

Tu `.env` se queda en `accountable`. Los worktrees no lo necesitan, porque `npm run dev` y las pruebas usan la copia local.

Arranca Claude Code en cada ventana (`claude`). Claude Code trata un worktree como parte del mismo proyecto, así que mantiene tus elecciones de la semana 1: no vuelve a preguntar si confías en la carpeta, y el servidor MCP de Playwright y el plugin frontend-design ya están activos.

**Ambos agentes pueden ejecutar las pruebas a la vez,** después del cambio de arriba. `npm run dev` sigue usando puertos fijos, así que en una segunda carpeta se detiene con "Port 5173 is in use"; `ACCOUNTABLE_WEB_PORT` y `ACCOUNTABLE_API_PORT` lo cambian.

### Productos

En la ventana `accountable-products`.

#### Plan

````
Crea docs/changes/products/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: productos

## Problema

Accountable conoce nuestros acuerdos pero no lo que vendemos. Los precios viven en la cabeza de la gente y en emails antiguos, así que lo mismo se presupuesta a precios distintos.

## Resultado propuesto

Una sección de Productos lista lo que vende el negocio. Cada producto tiene un nombre, una descripción, un precio unitario y si está activo. Cualquiera del equipo puede añadir, editar, buscar y archivar productos. Esta es la lista de precios que usarán más adelante los presupuestos y las facturas.

## Restricciones

- Los precios están en dólares estadounidenses y centavos, como 49,50 $, y se guardan como centavos enteros, nunca como decimales.
- El nombre de un producto es obligatorio y único, sin distinguir mayúsculas y minúsculas.
- Los productos se archivan en lugar de eliminarse. Los productos archivados se ocultan a menos que elijas verlos, y el archivado se puede deshacer.
- Cada producto registra quién lo añadió y quién lo cambió por última vez, como cualquier otro registro.
- Los datos de ejemplo incluyen alrededor de una docena de productos con precios realistas que encajan con los acuerdos de ejemplo, como licencias, planes de soporte y días de formación, con uno o dos archivados, para que la sección se vea llena desde la primera visita.
- El cuadro de búsqueda de la barra superior también encuentra productos.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Usar productos en acuerdos, presupuestos o facturas.
- Niveles de stock, categorías, unidades de medida o variantes.
- Listas de precios por cliente, o descuentos.

## Criterios de éxito

1. npm run check pasa.
2. Un producto se puede añadir, editar, encontrar con el cuadro de búsqueda, archivar y restaurar.
3. Los precios se muestran en dólares y centavos en todos los lugares donde aparecen.
4. Dos productos no pueden compartir nombre, sea cual sea el uso de mayúsculas, ni a través de la página ni de la API.
5. Los datos de ejemplo tienen productos, y npm run empty los borra.
````

```
git add .
git commit -m "Plan: intent.md agreed"
```

#### Design

```
Lee la intención de esta rama, en docs/changes/, y actualiza docs/spec.md y los archivos de área de docs/specs/ para que describan el producto con este cambio, tal como será una vez fusionado. Añade un archivo de área si el cambio lo necesita. Usa la skill brand. Enumera cualquier duda al principio de tu respuesta.
```

Resuelve las dudas, y luego lee los cambios en la vista Source Control de VS Code. Ese diff es tu diseño.

```
git add .
git commit -m "Design: the spec"
```

#### Build

```
Lee la intención de esta rama, en docs/changes/, junto con docs/spec.md, y escribe plan.md junto a la intención con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Pruebas enumera las pruebas unitarias y end-to-end. El plan termina con la construcción, ya que ui-check, la revisión y docs/IMPROVE.md vienen después. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Implementa el plan.md de esta rama, en docs/changes/, siguiendo su orden de trabajo. Escribe las pruebas de su sección de Pruebas y ejecútalas sobre la marcha. Déjame los commits a mí.
```

```
git add .
git commit -m "Build: products"
```

#### Test

```
Ejecuta npm run check y corrige los fallos hasta que pase. Luego usa el subagente ui-check para revisar las páginas que añade o cambia este cambio, con sesión iniciada, y muéstrame su informe y las capturas.
```

Si ui-check encontró problemas causados por este cambio, haz que tu agente los corrija:

```
Corrige los problemas que encontró ui-check causados por este cambio, y luego ejecuta npm run check.
```

Ejecuta `npm run check` tú mismo, luego `npm run dev`, y repasa los criterios de éxito de la intención. Pulsa Ctrl+C para detenerla.

```
git add .
git commit -m "Test: checks and ui-check"
```

Si git dice que no hay nada de lo que hacer commit, continúa.

#### Deploy

Inicia una sesión nueva, y luego:

```
Usa el subagente reviewer para revisar esta rama contra main. Solo informa, omite el estilo.
```

Luego, en la misma sesión:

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
```

Si también tienes Codex, abre una segunda terminal en la misma carpeta, ejecuta `codex` y dale este prompt, en un momento en que nada más esté ejecutando las pruebas:

```
Revisa esta rama contra main con docs/REVIEW.md. Escribe tus hallazgos en independent-review.md en la carpeta de esta rama en docs/changes/, y no cambies nada más. Omite el estilo.
```

Luego, de vuelta en la sesión de tu agente de programación:

```
Corrige los hallazgos importantes del independent-review.md de esta rama, en docs/changes/. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: independent review"
```

### Configuración de la empresa

En la ventana `accountable-company-settings`, al mismo tiempo que productos.

#### Plan

````
Crea docs/changes/company-settings/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: configuración de la empresa

## Problema

Los presupuestos y las facturas necesitarán los datos propios del negocio: su nombre y dirección, su impuesto sobre las ventas, cuánto tiempo tienen los clientes para pagar y cómo se numeran los documentos. Accountable no tiene dónde guardarlos.

## Resultado propuesto

Una página de Configuración, que se abre desde el menú bajo tus iniciales, contiene los datos de la empresa para sus documentos: el nombre de la empresa, la dirección, el email y el teléfono, una etiqueta y un tipo de impuesto, las condiciones de pago en días, y los prefijos de los números de presupuesto y de factura. Cualquiera del equipo puede cambiarlos, y la página muestra quién los cambió por última vez y cuándo.

## Restricciones

- Hay un único conjunto de ajustes para todo el equipo, guardado en la base de datos, no en .env.
- El tipo de impuesto es un porcentaje con hasta tres decimales, como 8,875%, y puede ser cero. La etiqueta del impuesto es texto libre, como Sales tax o VAT.
- Las condiciones de pago son un número entero de días de 0 a 365.
- Los prefijos de numeración son cortos, como QT- e INV-, y solo usan letras, dígitos y guiones.
- El nombre de la empresa es obligatorio. Los demás datos pueden estar en blanco.
- Una base de datos nueva empieza con los ajustes rellenados para una empresa inventada que encaja con los acuerdos de ejemplo.
- El backend comprueba cada valor, además de la página.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Usar los ajustes en documentos. Los presupuestos y las facturas vienen después.
- Monedas distintas del dólar estadounidense, o más de un tipo de impuesto.
- Un logotipo.
- Preferencias personales. El tema se queda donde está.

## Criterios de éxito

1. npm run check pasa.
2. Los ajustes se pueden cambiar y guardar, y todos los que inician sesión ven los mismos.
3. Los valores fuera de rango, como un tipo de impuesto del 150% o unas condiciones de pago de 400 días, se rechazan con un mensaje claro, a través de la página o de la API.
4. La página muestra quién cambió los ajustes por última vez y cuándo.
````

```
git add .
git commit -m "Plan: intent.md agreed"
```

#### Design, Build, Test y Deploy

Los mismos prompts y commits que para productos, en esta ventana. La única diferencia es el commit de la construcción:

```
git add .
git commit -m "Build: company settings"
```

### Fusiona ambas

Ahora eres la persona que fusiona. Productos va primero.

#### Fusiona productos

En la ventana `accountable`:

```
git merge --no-ff products
```

#### Actualiza configuración de la empresa

Configuración de la empresa se construyó antes de que se fusionara productos, así que actualízala primero. En la ventana `accountable-company-settings`:

```
git merge main
```

Git se detiene y lista los archivos en los que ambas ramas cambiaron las mismas líneas. Inicia una sesión nueva (`/clear`), y luego haz que tu agente los resuelva:

```
La fusión de main en esta rama se detuvo con conflictos. Resuelve cada uno de forma que ambos cambios sigan funcionando, conservando lo que añadió cada lado. Déjame los commits a mí.
```

Lee lo que cambió, y luego termina la fusión:

```
git add .
git commit --no-edit
```

Git encontró todos los conflictos en el texto. Ahora comprueba que el código fusionado funciona:

```
npm run check:quick
```

Si falla, haz que tu agente lo corrija:

```
npm run check:quick falló después de fusionar main con este error: [pega el error]. Encuentra la causa raíz, corrígela y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Merge: fix after merging main"
```

Ejecuta `npm run check`, y luego fusiónala, en la ventana `accountable`:

```
git merge --no-ff company-settings
```

#### Limpia

En la ventana `accountable`, una vez fusionadas ambas. Cierra primero las dos ventanas de los worktrees.

```
git worktree remove ../accountable-products
git worktree remove ../accountable-company-settings
git branch -d products
git branch -d company-settings
```

Luego ejecuta `npm run check` una vez más en `main`.
